/**
 * Source31 合作講師專屬多頁 DM 上傳與 AI 自動辨識模組
 */

(function () {
    const SESSION_KEY = 'source31_instructor_code';
    const INST_LINE_SESSION_KEY = 'source31_inst_line_session';
    const INST_OAUTH_INVITE_PREFIX = 'source31_inst_bound_code_';
    const MAX_DM_PAGES = 8;

    let verifiedInviteCode = '';
    let oauthProfile = null;
    let currentSection = 'courses';
    let categoriesCache = [];
    let regionsCache = [];
    let dmPages = []; // [{ file: File, previewUrl: string }]
    let tesseractPromise = null;

    function getClient() {
        return window.supabaseClient;
    }

    function getStoredInstLineSession() {
        try {
            const raw = localStorage.getItem(INST_LINE_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setStoredInstLineSession(data) {
        try {
            if (data) localStorage.setItem(INST_LINE_SESSION_KEY, JSON.stringify(data));
            else localStorage.removeItem(INST_LINE_SESSION_KEY);
        } catch (_) {}
    }

    function saveBoundInviteForOAuth(code) {
        if (!oauthProfile || !code || code === 'OAUTH_AUTHORIZED') return;
        try {
            const key = `${INST_OAUTH_INVITE_PREFIX}${oauthProfile.provider}_${oauthProfile.id}`;
            localStorage.setItem(key, code);
        } catch (_) {}
    }

    function getBoundInviteForOAuth() {
        if (!oauthProfile) return '';
        try {
            const key = `${INST_OAUTH_INVITE_PREFIX}${oauthProfile.provider}_${oauthProfile.id}`;
            return localStorage.getItem(key) || '';
        } catch (_) {
            return '';
        }
    }

    function renderOAuthUserBar(extraHint = '') {
        const bar = document.getElementById('inst-oauth-user-bar');
        if (!bar) return;
        if (!oauthProfile) {
            bar.style.display = 'none';
            bar.innerHTML = '';
            return;
        }
        const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const provLabel = oauthProfile.provider === 'line' ? 'LINE 帳號' : 'Google 帳號';
        bar.style.display = 'flex';
        bar.innerHTML = `
            <div>
                <strong>👤 已登入：${esc(oauthProfile.name)}（${provLabel}）</strong>
                <div style="font-size:0.78rem;color:#475569;margin-top:2px;">${esc(extraHint || '首次登入請輸入一次講師邀請碼完成綁定，之後免重複輸入。')}</div>
            </div>
            <button type="button" id="btn-inst-oauth-signout" class="inst-btn" style="padding:0.35rem 0.7rem;font-size:0.78rem;">登出帳號</button>
        `;
        const signOutBtn = document.getElementById('btn-inst-oauth-signout');
        if (signOutBtn) {
            signOutBtn.addEventListener('click', () => signOutInstOAuth());
        }
    }

    async function signInInstGoogle() {
        showGateError('');
        const sb = getClient();
        if (!sb || !sb.auth) {
            showGateError('無法連線驗證服務，請重新整理頁面後再試。');
            return;
        }
        try {
            const redirectTo = window.location.origin + window.location.pathname;
            const { error } = await sb.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo,
                    queryParams: { access_type: 'offline', prompt: 'select_account' }
                }
            });
            if (error) throw error;
        } catch (err) {
            showGateError(`Google 登入失敗：${err.message || err}`);
        }
    }

    function signInInstLine() {
        showGateError('');
        if (window.location.protocol === 'file:') {
            showGateError('LINE 登入需於部署網址執行 OAuth 驗證。');
            return;
        }
        const authUrl = `/api/auth/line?returnTo=${encodeURIComponent(window.location.pathname || '/instructor-upload.html')}&returnOrigin=${encodeURIComponent(window.location.origin)}&loginRole=teacher`;
        window.location.href = authUrl;
    }

    async function signOutInstOAuth() {
        const sb = getClient();
        try {
            if (sb && sb.auth) await sb.auth.signOut();
        } catch (_) {}
        setStoredInstLineSession(null);
        oauthProfile = null;
        renderOAuthUserBar();
    }

    async function handleInstLineCallback() {
        const url = new URL(window.location.href);
        const lineUserParam = url.searchParams.get('line_user');
        const lineSigParam = url.searchParams.get('line_sig');
        const lineErr = url.searchParams.get('line_auth_error');

        if (lineUserParam && lineSigParam) {
            try {
                const res = await fetch('/api/auth/line-verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ line_user: lineUserParam, line_sig: lineSigParam })
                });
                const data = await res.json().catch(() => null);
                if (res.ok && data?.valid && data.user) {
                    setStoredInstLineSession({ user: data.user, verified: true, savedAt: Date.now() });
                } else {
                    showGateError('LINE 登入驗簽失敗或已逾時，請重新登入。');
                }
            } catch (_) {
                showGateError('LINE 登入驗證服務目前無法連線，請確認於部署網址執行或改用邀請碼。');
            }
            url.searchParams.delete('line_user');
            url.searchParams.delete('line_sig');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        } else if (lineErr) {
            showGateError(lineErr === 'not_configured'
                ? 'LINE 登入尚未於伺服器完成設定，請先改用 Google 登入或輸入邀請碼。'
                : 'LINE 登入未完成，請再試一次。');
            url.searchParams.delete('line_auth_error');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        }
    }

    async function verifyInviteCode(rawCode) {
        const cleanCode = String(rawCode || '').trim();
        const sb = getClient();
        if (!cleanCode || !sb) return { valid: false, error: '無法連線驗證服務，請重新整理後再試。' };

        const { data, error } = await sb.rpc('verify_instructor_invite', { p_code: cleanCode });
        if (error) {
            return { valid: false, error: error.message };
        }
        if (!data || data.valid !== true) {
            return { valid: false, error: '邀請碼無效或已停用，請向源點工作坊確認最新邀請碼。' };
        }
        return { valid: true, label: data.label || '合作講師' };
    }

    function showGateError(msg) {
        const el = document.getElementById('invite-gate-error');
        if (!el) return;
        if (msg) {
            el.textContent = msg;
            el.style.display = 'block';
        } else {
            el.style.display = 'none';
        }
    }

    async function enterWorkspace(code, label) {
        verifiedInviteCode = code;
        saveBoundInviteForOAuth(code);
        try {
            if (code !== 'OAUTH_AUTHORIZED') sessionStorage.setItem(SESSION_KEY, code);
        } catch (_) { /* ignore */ }

        const gate = document.getElementById('instructor-gate');
        const ws = document.getElementById('instructor-workspace');
        const badge = document.getElementById('verified-invite-label');

        if (gate) gate.style.display = 'none';
        if (ws) ws.style.display = 'block';
        if (badge) {
            const provText = oauthProfile
                ? ` · ${oauthProfile.provider === 'line' ? 'LINE' : 'Google'}: ${oauthProfile.name}`
                : '';
            badge.textContent = `✅ 已通過講師驗證（${label || '合作講師'}${provText}）`;
        }

        await loadMetadataOptions();
        resetForm();

        if (oauthProfile) {
            const nameEl = document.getElementById('inst-instructor-name');
            const contactEl = document.getElementById('inst-instructor-contact');
            if (nameEl && !nameEl.value) nameEl.value = oauthProfile.name || '';
            if (contactEl && !contactEl.value && oauthProfile.email) contactEl.value = oauthProfile.email;
        }
    }

    async function leaveWorkspace() {
        verifiedInviteCode = '';
        try {
            sessionStorage.removeItem(SESSION_KEY);
        } catch (_) { /* ignore */ }
        await signOutInstOAuth();
        document.getElementById('instructor-workspace').style.display = 'none';
        document.getElementById('instructor-gate').style.display = 'flex';
        document.getElementById('invite-code-input').value = '';
        showGateError('');
    }

    async function loadMetadataOptions() {
        if (window.Source31Courses) {
            const [{ categories }, { regions }] = await Promise.all([
                window.Source31Courses.fetchCategories(),
                window.Source31Courses.fetchRegions()
            ]);
            categoriesCache = categories || [];
            regionsCache = regions || [];
        }
        populateCategorySelect();
        populateRegionSelect();
    }

    function populateCategorySelect() {
        const selectEl = document.getElementById('inst-category');
        if (!selectEl) return;

        const labelMap = {
            courses: '📚 多元課程分類',
            services: '🌿 療癒服務分類',
            events: '🤝 交流會活動分類'
        };
        const orderedSections = [
            currentSection,
            ...['courses', 'services', 'events'].filter(s => s !== currentSection)
        ];
        const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

        selectEl.innerHTML = orderedSections.map((sec, idx) => {
            const list = categoriesCache.filter(c => c.section === sec);
            if (list.length === 0) return '';
            const lbl = idx === 0 ? labelMap[sec] : `${labelMap[sec]}（其他）`;
            return `<optgroup label="${lbl}">${list.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('')}</optgroup>`;
        }).join('');

        const primaryCats = categoriesCache.filter(c => c.section === currentSection);
        if (primaryCats[0]) {
            selectEl.value = primaryCats[0].name;
        }
    }

    function populateRegionSelect() {
        const selectEl = document.getElementById('inst-region');
        if (!selectEl) return;
        const list = regionsCache.length > 0
            ? regionsCache
            : [{ name: '台北' }, { name: '新北' }, { name: '桃園' }, { name: '中壢' }, { name: '新竹' }, { name: '台中' }, { name: '線上課程' }];
        const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        selectEl.innerHTML = list.map(r => `<option value="${esc(r.name)}">${esc(r.name)}</option>`).join('');
    }

    function addOptionRow(label = '', price = 0) {
        const container = document.getElementById('inst-options-container');
        if (!container) return;
        const row = document.createElement('div');
        row.className = 'option-row';
        row.innerHTML = `
            <input type="text" class="form-control opt-label" style="padding: 0.65rem;" placeholder="方案名稱（例：單堂體驗 / 一期6堂）" value="${String(label).replace(/"/g, '&quot;')}" required>
            <input type="number" class="form-control opt-price" style="padding: 0.65rem;" placeholder="價格(0=諮詢)" min="0" value="${Number(price) || 0}" required>
            <button type="button" class="inst-btn" style="padding: 0.5rem 0.75rem; color: #ef4444;" onclick="this.parentElement.remove()">✕</button>
        `;
        container.appendChild(row);
    }

    function resetOptionRows(options) {
        const container = document.getElementById('inst-options-container');
        if (!container) return;
        container.innerHTML = '';
        (options && options.length ? options : [{ label: '標準方案', price: 1500 }]).forEach(opt => {
            addOptionRow(opt.label, opt.price);
        });
    }

    function collectOptionRows() {
        const rows = document.querySelectorAll('#inst-options-container .option-row');
        const list = [];
        rows.forEach(row => {
            const label = row.querySelector('.opt-label').value.trim();
            const price = Math.max(0, parseInt(row.querySelector('.opt-price').value || '0', 10) || 0);
            if (label) list.push({ label, price });
        });
        return list.length > 0 ? list : [{ label: '標準方案', price: 0 }];
    }

    function fileToPreviewDataUrl(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = reject;
            reader.onload = ev => resolve(ev.target.result);
            reader.readAsDataURL(file);
        });
    }

    function compressImage(file, maxW, quality) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = reject;
            reader.onload = ev => {
                const img = new Image();
                img.onerror = reject;
                img.onload = () => {
                    const scale = Math.min(1, maxW / img.width);
                    const w = Math.round(img.width * scale);
                    const h = Math.round(img.height * scale);
                    const canvas = document.createElement('canvas');
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, w, h);
                    ctx.drawImage(img, 0, 0, w, h);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function loadTesseractScript() {
        if (window.Tesseract) return Promise.resolve(window.Tesseract);
        if (tesseractPromise) return tesseractPromise;
        tesseractPromise = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
            script.onload = () => resolve(window.Tesseract);
            script.onerror = () => reject(new Error('無法載入 OCR 元件'));
            document.head.appendChild(script);
        });
        return tesseractPromise;
    }

    function syncPagesUi() {
        const preview = document.getElementById('inst-dm-preview');
        const countEl = document.getElementById('inst-pages-count');
        const strip = document.getElementById('inst-pages-strip');
        const runOcrBtn = document.getElementById('btn-inst-run-ocr');

        const defaultPreviewMap = {
            services: 'assets/services.jpg',
            events: 'assets/event-women-scalp-meridian.jpg',
            courses: 'assets/總課程表.jpg'
        };
        const defaultPreview = defaultPreviewMap[currentSection] || 'assets/總課程表.jpg';
        if (preview) {
            preview.src = dmPages[0] ? dmPages[0].previewUrl : defaultPreview;
        }
        if (countEl) {
            countEl.textContent = dmPages.length;
        }
        if (runOcrBtn) {
            runOcrBtn.disabled = dmPages.length === 0;
        }
        if (!strip) return;

        if (dmPages.length === 0) {
            strip.innerHTML = '<div style="grid-column:1/-1;font-size:0.78rem;color:#64748b;padding:0.25rem 0;">尚未選擇 DM 圖檔；可一次選取多張圖片，或先選封面後點右側「新增補充頁」。</div>';
            return;
        }

        strip.innerHTML = dmPages.map((p, idx) => `
            <div class="dm-page-chip ${idx === 0 ? 'is-cover' : ''}">
                <span class="dm-page-chip-badge">${idx === 0 ? '第 1 頁 (封面)' : `第 ${idx + 1} 頁`}</span>
                <img src="${p.previewUrl}" alt="第 ${idx + 1} 頁">
                <div class="dm-page-chip-actions">
                    <button type="button" class="dm-page-mini-btn" title="往前移一頁" ${idx === 0 ? 'disabled' : ''} data-inst-move="${idx}" data-dir="-1">◀</button>
                    <button type="button" class="dm-page-mini-btn" title="往後移一頁" ${idx === dmPages.length - 1 ? 'disabled' : ''} data-inst-move="${idx}" data-dir="1">▶</button>
                    <button type="button" class="dm-page-mini-btn" title="AI 辨識此頁文字" data-inst-extract="${idx}">✨</button>
                    <button type="button" class="dm-page-mini-btn is-del" title="移除此頁" data-inst-del="${idx}">✕</button>
                </div>
            </div>
        `).join('');
    }

    function applyExtractedToForm(data, engineLabel) {
        const fieldMap = {
            title: { id: 'inst-title', label: '課程／服務名稱' },
            category: { id: 'inst-category', label: '所屬分類' },
            region: { id: 'inst-region', label: '開課／服務區域' },
            duration: { id: 'inst-duration', label: '上課時長／堂數' },
            tag: { id: 'inst-tag', label: '特色標籤' },
            description: { id: 'inst-desc', label: '課程介紹說明' },
            price: { id: 'inst-options-container', label: '預約方案與金額' }
        };

        Object.values(fieldMap).forEach(({ id }) => {
            const el = document.getElementById(id);
            if (el) el.classList.remove('field-needs-review');
        });

        if (data.title) document.getElementById('inst-title').value = data.title;
        if (data.category) {
            const catSelect = document.getElementById('inst-category');
            if (Array.from(catSelect.options).some(o => o.value === data.category)) {
                catSelect.value = data.category;
            }
        }
        if (data.region) {
            const regSelect = document.getElementById('inst-region');
            if (Array.from(regSelect.options).some(o => o.value === data.region)) {
                regSelect.value = data.region;
            }
        }
        if (data.instructor_name && !document.getElementById('inst-instructor-name').value.trim()) {
            document.getElementById('inst-instructor-name').value = data.instructor_name;
        }
        if (data.duration !== undefined) document.getElementById('inst-duration').value = data.duration || '';
        if (data.tag !== undefined) document.getElementById('inst-tag').value = data.tag || '';
        if (data.description) document.getElementById('inst-desc').value = data.description;
        if (Array.isArray(data.options) && data.options.length > 0) {
            resetOptionRows(data.options);
        }

        document.getElementById('inst-ocr-raw-text').value = data.raw_text || '';

        const uncertainLabels = [];
        const uncertainList = Array.isArray(data.uncertain_fields) ? data.uncertain_fields : [];
        uncertainList.forEach(key => {
            const item = fieldMap[key];
            if (!item) return;
            const el = document.getElementById(item.id);
            if (el) el.classList.add('field-needs-review');
            uncertainLabels.push(item.label);
        });

        document.getElementById('inst-ocr-status').textContent =
            `✅ 已完成「${engineLabel}」，請確認右側欄位與區域無誤後點擊上架！`;

        const uncertainBox = document.getElementById('inst-ocr-uncertain');
        if (uncertainLabels.length > 0) {
            uncertainBox.style.display = 'block';
            uncertainBox.textContent = `⚠️ 以下黃框欄位海報未明寫或較不確定，請手動確認：${uncertainLabels.join('、')}`;
        } else {
            uncertainBox.style.display = 'none';
        }
    }

    async function runDmExtraction(file) {
        if (!file) return;
        const statusEl = document.getElementById('inst-ocr-status');
        const uncertainBox = document.getElementById('inst-ocr-uncertain');
        const btn = document.getElementById('btn-inst-run-ocr');

        uncertainBox.style.display = 'none';
        btn.disabled = true;
        statusEl.textContent = '⏳ 正在透過 Gemini AI 分析 DM 海報文字、區域與價格，請稍候...';

        try {
            const dataUrl = await compressImage(file, 1400, 0.86);
            let fallbackReason = '';

            if (verifiedInviteCode && window.location.protocol !== 'file:') {
                try {
                    const apiRes = await fetch('/api/parse-dm', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'x-instructor-code': verifiedInviteCode
                        },
                        body: JSON.stringify({
                            imageBase64: dataUrl,
                            mimeType: 'image/jpeg',
                            catalogMode: currentSection,
                            categories: categoriesCache.map(c => ({ name: c.name, section: c.section })),
                            regions: regionsCache.map(r => r.name)
                        })
                    });
                    if (apiRes.ok) {
                        const json = await apiRes.json();
                        if (json.mode === 'gemini' && json.extracted) {
                            applyExtractedToForm(json.extracted, `Gemini AI 視覺精準辨識（${json.model || 'Gemini'}）`);
                            return;
                        }
                        fallbackReason = json.reason || 'gemini_fallback';
                    } else {
                        fallbackReason = `HTTP ${apiRes.status}`;
                    }
                } catch (err) {
                    fallbackReason = err.message || 'network_error';
                }
            }

            statusEl.textContent = '⏳ 正在進行瀏覽器端繁中文字辨識...';
            const Tesseract = await loadTesseractScript();
            const ocr = await Tesseract.recognize(dataUrl, 'chi_tra+eng');
            const rawText = (ocr && ocr.data && ocr.data.text ? ocr.data.text : '').trim();
            const firstLine = rawText.split(/\r?\n/).map(s => s.trim()).find(s => s.length >= 3) || '';
            applyExtractedToForm({
                title: firstLine.slice(0, 36),
                description: rawText.slice(0, 160),
                raw_text: rawText,
                options: [{ label: '標準方案', price: 0 }],
                uncertain_fields: ['title', 'category', 'region', 'price']
            }, fallbackReason ? `離線 OCR 備援（${fallbackReason}）` : '離線 OCR 備援');
        } catch (err) {
            statusEl.textContent = `⚠️ 自動辨識失敗（${err.message}），您仍可直接手動填寫右側欄位送出。`;
        } finally {
            btn.disabled = dmPages.length === 0;
        }
    }

    async function handleChosenFiles(fileList, isPrimary) {
        const files = Array.from(fileList || []).filter(f => f && f.type.startsWith('image/'));
        if (files.length === 0) {
            alert('請選擇 JPG、PNG 或 WebP 圖檔');
            return;
        }

        const entries = await Promise.all(
            files.map(async f => ({
                file: f,
                previewUrl: await fileToPreviewDataUrl(f)
            }))
        );

        let truncated = false;
        const wasEmpty = dmPages.length === 0;
        if (isPrimary) {
            if (entries.length === 1) {
                dmPages = dmPages.length === 0 ? [entries[0]] : [entries[0], ...dmPages.slice(1)];
            } else {
                if (entries.length > MAX_DM_PAGES) truncated = true;
                dmPages = entries.slice(0, MAX_DM_PAGES);
            }
        } else {
            const available = MAX_DM_PAGES - dmPages.length;
            if (entries.length > available) truncated = true;
            dmPages = [...dmPages, ...entries.slice(0, Math.max(0, available))];
        }

        syncPagesUi();

        if (truncated) {
            alert(`每個項目最多上傳 ${MAX_DM_PAGES} 頁 DM／補充頁，超出部分已略過。`);
        }

        if ((isPrimary || wasEmpty) && dmPages[0] && dmPages[0].file) {
            runDmExtraction(dmPages[0].file);
        }
    }

    function resetForm() {
        const form = document.getElementById('instructor-dm-form');
        if (form) form.reset();
        dmPages = [];
        document.getElementById('inst-ocr-raw-text').value = '';
        document.getElementById('inst-ocr-uncertain').style.display = 'none';
        document.getElementById('inst-ocr-status').textContent = '請先在上方選擇您要上架的 DM 圖檔，系統會自動辨識課程名稱、區域、時間、介紹與價格方案。';
        document.querySelectorAll('.field-needs-review').forEach(el => el.classList.remove('field-needs-review'));
        populateCategorySelect();
        populateRegionSelect();
        resetOptionRows([{ label: '標準方案', price: 1500 }]);
        syncPagesUi();
    }

    async function handlePublishSubmit(e) {
        e.preventDefault();
        if (dmPages.length === 0) {
            alert('請先選擇至少 1 張要上傳的 DM 圖片檔案！');
            return;
        }
        const btn = document.getElementById('btn-inst-submit');
        const origText = btn.textContent;
        btn.disabled = true;
        btn.textContent = `⏳ 正在處理 ${dmPages.length} 頁 DM 並公開上架...`;

        try {
            const sb = getClient();
            if (!sb) throw new Error('無法連線至雲端資料庫');

            const compressedUrls = await Promise.all(
                dmPages.slice(0, MAX_DM_PAGES).map(p => compressImage(p.file, 900, 0.76))
            );
            const options = collectOptionRows();
            const basePrice = Number(options[0].price) || 0;
            const title = document.getElementById('inst-title').value.trim();
            const category = document.getElementById('inst-category').value;
            const region = document.getElementById('inst-region').value;
            const tag = document.getElementById('inst-tag').value.trim() || category;
            const duration = document.getElementById('inst-duration').value.trim();
            const description = document.getElementById('inst-desc').value.trim();
            const instructorName = document.getElementById('inst-instructor-name').value.trim();
            const instructorContact = document.getElementById('inst-instructor-contact').value.trim();

            const { data, error } = await sb.rpc('publish_instructor_course_v2', {
                p_code: verifiedInviteCode,
                p_title: title,
                p_category: category,
                p_region: region,
                p_tag: tag,
                p_duration: duration,
                p_base_price: basePrice,
                p_price_label: basePrice > 0 ? `NT$ ${basePrice.toLocaleString()}` : '諮詢報價',
                p_options: options,
                p_description: description,
                p_dm_image_url: compressedUrls[0],
                p_dm_images: compressedUrls,
                p_instructor_name: instructorName,
                p_instructor_contact: instructorContact
            });

            if (error) throw error;

            if (window.Source31Courses) {
                try {
                    localStorage.removeItem(window.Source31Courses.LOCAL_CACHE_KEY);
                } catch (_) { /* ignore */ }
            }

            const targetSection = data && data.section ? data.section : currentSection;
            const pageCount = (data && data.page_count) || compressedUrls.length;
            const urlMap = { services: 'shop.html', events: 'events.html', courses: 'academy.html' };
            const nameMap = {
                services: '療癒服務 (shop.html)',
                events: '交流會活動 (events.html)',
                courses: '多元課程 DM (academy.html)'
            };
            const targetUrl = urlMap[targetSection] || 'academy.html';
            const targetName = nameMap[targetSection] || '多元課程 DM (academy.html)';

            const banner = document.getElementById('inst-success-banner');
            document.getElementById('inst-success-title').textContent = `✅ 「${title}」（📍${region}）已成功公開上架並同步至 CRM！`;
            document.getElementById('inst-success-sub').textContent = `共上傳 ${pageCount} 頁 DM，已同步發布至「${targetName}」，並自動進入 Source 31 跨據點 AI CRM 課程池參與媒合！`;
            document.getElementById('inst-success-preview-link').href = targetUrl;
            banner.style.display = 'flex';

            resetForm();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (err) {
            alert('❌ 上架失敗：' + err.message);
        } finally {
            btn.disabled = false;
            btn.textContent = origText;
        }
    }

    document.addEventListener('DOMContentLoaded', async () => {
        const verifyForm = document.getElementById('invite-verify-form');
        const codeInput = document.getElementById('invite-code-input');
        const verifyBtn = document.getElementById('btn-verify-invite');

        verifyForm.addEventListener('submit', async e => {
            e.preventDefault();
            showGateError('');
            const code = codeInput.value.trim();
            if (!code) {
                showGateError('請輸入邀請碼');
                return;
            }
            verifyBtn.disabled = true;
            verifyBtn.textContent = '⏳ 正在驗證邀請碼...';
            const res = await verifyInviteCode(code);
            verifyBtn.disabled = false;
            verifyBtn.textContent = '🔓 驗證並進入上傳頁';

            if (!res.valid) {
                showGateError(res.error);
                return;
            }
            await enterWorkspace(code, res.label);
        });

        document.getElementById('btn-instructor-logout').addEventListener('click', leaveWorkspace);

        document.querySelectorAll('.inst-section-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentSection = ['services', 'events'].includes(btn.dataset.section) ? btn.dataset.section : 'courses';
                document.querySelectorAll('.inst-section-btn').forEach(b => b.classList.toggle('active', b === btn));
                populateCategorySelect();
                syncPagesUi();
            });
        });

        const dropzone = document.getElementById('inst-dropzone');
        const fileInput = document.getElementById('inst-file-input');
        dropzone.addEventListener('click', () => fileInput.click());
        dropzone.addEventListener('dragover', e => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        });
        dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
        dropzone.addEventListener('drop', e => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleChosenFiles(e.dataTransfer.files, true);
            }
        });
        fileInput.addEventListener('change', e => {
            if (e.target.files && e.target.files.length > 0) {
                handleChosenFiles(e.target.files, true);
                e.target.value = '';
            }
        });

        const addExtraBtn = document.getElementById('btn-inst-add-extra');
        const extraInput = document.getElementById('inst-extra-file-input');
        addExtraBtn.addEventListener('click', () => {
            if (dmPages.length >= MAX_DM_PAGES) {
                alert(`每個項目最多上傳 ${MAX_DM_PAGES} 頁補充 DM！`);
                return;
            }
            extraInput.click();
        });
        extraInput.addEventListener('change', e => {
            if (e.target.files && e.target.files.length > 0) {
                handleChosenFiles(e.target.files, false);
                e.target.value = '';
            }
        });

        document.getElementById('inst-pages-strip').addEventListener('click', e => {
            const moveBtn = e.target.closest('[data-inst-move]');
            if (moveBtn) {
                const idx = Number(moveBtn.dataset.instMove);
                const dir = Number(moveBtn.dataset.dir);
                const target = idx + dir;
                if (idx >= 0 && target >= 0 && target < dmPages.length) {
                    const [item] = dmPages.splice(idx, 1);
                    dmPages.splice(target, 0, item);
                    syncPagesUi();
                }
                return;
            }
            const extBtn = e.target.closest('[data-inst-extract]');
            if (extBtn) {
                const idx = Number(extBtn.dataset.instExtract);
                if (dmPages[idx] && dmPages[idx].file) {
                    runDmExtraction(dmPages[idx].file);
                }
                return;
            }
            const delBtn = e.target.closest('[data-inst-del]');
            if (delBtn) {
                const idx = Number(delBtn.dataset.instDel);
                dmPages.splice(idx, 1);
                syncPagesUi();
            }
        });

        document.getElementById('btn-inst-run-ocr').addEventListener('click', () => {
            if (dmPages[0] && dmPages[0].file) runDmExtraction(dmPages[0].file);
        });
        document.getElementById('btn-inst-add-opt').addEventListener('click', () => addOptionRow('', 1500));
        document.getElementById('btn-inst-reset').addEventListener('click', () => resetForm());
        document.getElementById('btn-upload-another').addEventListener('click', () => {
            document.getElementById('inst-success-banner').style.display = 'none';
            resetForm();
        });
        document.getElementById('instructor-dm-form').addEventListener('submit', handlePublishSubmit);

        document.getElementById('btn-inst-google-login')?.addEventListener('click', signInInstGoogle);
        document.getElementById('btn-inst-line-login')?.addEventListener('click', signInInstLine);

        await handleInstLineCallback();

        const sb = getClient();
        if (sb) {
            try {
                const { data: sessionData } = await sb.auth.getSession();
                const gUser = sessionData?.session?.user;
                const lSess = getStoredInstLineSession();
                if (gUser) {
                    oauthProfile = {
                        provider: 'google',
                        id: gUser.id,
                        name: gUser.user_metadata?.full_name || gUser.user_metadata?.name || (gUser.email ? gUser.email.split('@')[0] : 'Google 老師'),
                        email: (gUser.email || '').toLowerCase(),
                        avatar: gUser.user_metadata?.avatar_url || gUser.user_metadata?.picture || ''
                    };
                } else if (lSess && lSess.verified && lSess.user?.id) {
                    oauthProfile = {
                        provider: 'line',
                        id: lSess.user.id,
                        name: lSess.user.name || 'LINE 老師',
                        email: (lSess.user.email || '').toLowerCase(),
                        avatar: lSess.user.avatar || ''
                    };
                }
            } catch (_) {}
        }

        if (oauthProfile && sb) {
            try {
                const { data: member } = await sb.rpc('crm_lookup_member_by_identity', {
                    p_email: oauthProfile.email || null,
                    p_line_user_id: oauthProfile.provider === 'line' ? oauthProfile.id : null
                });
                if (member?.found && member.status === 'active' && oauthProfile.provider === 'google') {
                    await enterWorkspace('OAUTH_AUTHORIZED', member.display_name || oauthProfile.name);
                    return;
                }
                const boundCode = getBoundInviteForOAuth();
                if (boundCode) {
                    const bRes = await verifyInviteCode(boundCode);
                    if (bRes.valid) {
                        await enterWorkspace(boundCode, bRes.label);
                        return;
                    }
                }
                renderOAuthUserBar(member?.found && member.status === 'pending'
                    ? '帳號審核中，或請先輸入一次講師邀請碼即可立即開通上傳。'
                    : '首次登入請輸入一次合作講師邀請碼完成綁定，之後免重輸！');
            } catch (_) {
                renderOAuthUserBar();
            }
        }

        const urlCode = new URLSearchParams(window.location.search).get('code');
        let savedCode = '';
        try {
            savedCode = sessionStorage.getItem(SESSION_KEY) || '';
        } catch (_) { /* ignore */ }
        const initialCode = (urlCode || savedCode || '').trim();
        if (initialCode) {
            codeInput.value = initialCode;
            const res = await verifyInviteCode(initialCode);
            if (res.valid) {
                await enterWorkspace(initialCode, res.label);
            } else if (urlCode) {
                showGateError(res.error);
            }
        }
    });
})();
