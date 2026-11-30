/* =========================================================================
   SITI V3.5 雙層解耦雲端同步模組 (crm-cloud-sync.js)
   - 第 1 層：中央大平台去識別化中轉池 (crm_hub_profiles / crm_client_timelines)
   - 第 2 層：B 端據點私有真實個資隔離庫 (crm_private_identities, RLS 嚴格保護)
   - Google OAuth 免密登入 & 解耦式 Google Sheets 專家對策同步
   ========================================================================= */

(function() {
    const CRM_SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
    const CRM_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';

    const DEFAULT_EXPERT_RULES = [
        {
            rule_code: 'R-RED-01',
            light_level: 'red',
            match_tags: ['夜眠淺眠', '心緒緊繃', '肌力需保養', '頭部緊繃疲勞'],
            essential_oil: '暫停常態體驗；僅供溫和植萃薰香輔助情緒安撫',
            sound_therapy: '528Hz 深度靜心與平靜共振音頻（非醫療輔助）',
            community_action: '【紅燈深度關懷】鎖定商業推銷派單，優先提供特約合作醫療／長照 1966 外部轉介協助',
            expert_author: '黃孔良博士 & 侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-YEL-01',
            light_level: 'yellow',
            match_tags: ['夜眠淺眠', '作息偏晚'],
            essential_oil: '木行舒心解鬱精油（佛手柑＋真正薰衣草）睡前嗅吸',
            sound_therapy: '432Hz 安定節奏手盤與夜間靜心聲波',
            community_action: '安排引導師電話關懷與晚間草本舒心茶飲體驗',
            expert_author: '黃孔良博士 & 侯富霞'
        },
        {
            rule_code: 'R-YEL-02',
            light_level: 'yellow',
            match_tags: ['心緒緊繃', '職場步調緊湊', '渴望同儕陪伴'],
            essential_oil: '水行安神靜心精油（岩蘭草＋檀香）空間擴香平衡',
            sound_therapy: '432Hz 呼吸同步手盤放鬆練習',
            community_action: '引導參與社區時間銀行互助換工與同儕茶聚',
            expert_author: '侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-YEL-03',
            light_level: 'yellow',
            match_tags: ['久坐僵硬', '肩頸緊繃', '運動後需舒緩'],
            essential_oil: '土金行溫熱艾草／甜馬鬱蘭舒緩精油塗抹放鬆',
            sound_therapy: '432Hz 身心律動伸展引導',
            community_action: '邀請參與低衝擊樂齡伸展班與日常補水提醒打卡',
            expert_author: '黃孔良博士 & 羅芝華'
        },
        {
            rule_code: 'R-GRN-01',
            light_level: 'green',
            match_tags: ['花草茶席', '規律運動', '手盤音頻'],
            essential_oil: '日常清心薄荷／甜橙精油空間擴香',
            sound_therapy: '432Hz／528Hz 自我靜心脈輪共振保養',
            community_action: '持續參與社區花草茶席、綠色園藝與志工培訓',
            expert_author: '羅芝華 & 侯富霞'
        },
        {
            rule_code: 'R-DEFAULT',
            light_level: 'yellow',
            match_tags: ['身心靈保養', '日常關懷追蹤'],
            essential_oil: '依五核心弱項搭配天然植萃芳香保養',
            sound_therapy: '432Hz 輕度音頻平衡練習',
            community_action: '建立社區互助連結並每兩週追蹤一次生活自評小卡',
            expert_author: 'SITI 專家顧問團'
        }
    ];

    let crmSupabase = null;
    if (typeof window.supabase !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
        try {
            crmSupabase = window.supabase.createClient(CRM_SUPABASE_URL, CRM_SUPABASE_ANON_KEY);
        } catch (err) {
            console.warn('Supabase 初始化警告，將使用本機沙盒模式:', err);
        }
    }

    const CRM_LINE_SESSION_KEY = 'CRM_LINE_SESSION_V1';
    const CRM_PENDING_INTENT_KEY = 'CRM_PENDING_LOGIN_INTENT';

    window.crmSupabaseClient = crmSupabase;
    window.crmExpertRules = JSON.parse(JSON.stringify(DEFAULT_EXPERT_RULES));
    window.crmExpertRulesMeta = {
        source: 'builtin',
        syncedAt: null,
        sheetUrl: ''
    };
    window.CRM_TENANT_MEMBERS = [];
    window.crmAuthState = {
        isAuthenticated: false,
        provider: '',
        user: null,
        email: '',
        lineUserId: '',
        lineSessionSig: '',
        avatarUrl: '',
        displayName: '',
        member: null,
        role: 'demo_viewer',
        status: 'demo',
        tenantId: 'HQ',
        cloudConnected: false
    };

    function notify(msg, type) {
        if (typeof window.showToast === 'function') {
            window.showToast(msg, type || 'info');
        }
    }

    function escapeSafe(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function mapLightEmojiToLevel(text) {
        const s = String(text || '');
        if (s.includes('🔴') || s.toLowerCase().includes('red')) return 'red';
        if (s.includes('🟡') || s.toLowerCase().includes('yellow')) return 'yellow';
        return 'green';
    }

    function getStoredLineSession() {
        try {
            const raw = localStorage.getItem(CRM_LINE_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setStoredLineSession(sessionObj) {
        try {
            if (sessionObj) {
                localStorage.setItem(CRM_LINE_SESSION_KEY, JSON.stringify(sessionObj));
            } else {
                localStorage.removeItem(CRM_LINE_SESSION_KEY);
            }
        } catch (_) {}
    }

    function getPendingLoginIntent() {
        try {
            const raw = sessionStorage.getItem(CRM_PENDING_INTENT_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setPendingLoginIntent(intentObj) {
        try {
            if (intentObj) {
                sessionStorage.setItem(CRM_PENDING_INTENT_KEY, JSON.stringify(intentObj));
            } else {
                sessionStorage.removeItem(CRM_PENDING_INTENT_KEY);
            }
        } catch (_) {}
    }

    function setSharedOAuthReturnCookie(targetUrl) {
        try {
            const host = String(window.location.hostname || '').toLowerCase();
            const isHttps = window.location.protocol === 'https:';
            const domainAttr = (host === 'source31.com' || host.endsWith('.source31.com')) ? '; domain=.source31.com' : '';
            const secureAttr = isHttps ? '; Secure' : '';
            document.cookie = `s31_oauth_return=${encodeURIComponent(targetUrl)}${domainAttr}; path=/; max-age=300; SameSite=Lax${secureAttr}`;
        } catch (_) {}
    }

    function clearSharedOAuthReturnCookie() {
        try {
            const host = String(window.location.hostname || '').toLowerCase();
            if (host === 'source31.com' || host.endsWith('.source31.com')) {
                document.cookie = 's31_oauth_return=; domain=.source31.com; path=/; max-age=0; SameSite=Lax; Secure';
            }
            document.cookie = 's31_oauth_return=; path=/; max-age=0; SameSite=Lax';
        } catch (_) {}
    }

    function getRoleLabel(role, tenantId, status) {
        if (status === 'pending') return '審核中';
        if (status === 'disabled') return '已停用';
        if (role === 'hq_admin') return 'HQ總控';
        if (role === 'store_owner') return `${tenantId || '據點'} 店家`;
        if (role === 'teacher') return `${tenantId || '據點'} 老師`;
        return '待綁定';
    }

    window.updateCloudAndAuthBadges = function() {
        const cloudDot = document.getElementById('cloudStatusDot');
        const cloudText = document.getElementById('cloudStatusText');
        const cloudPill = document.getElementById('cloudStatusBadge');
        const sandboxBadge = document.getElementById('sandboxModeLabel');
        const sandboxSub = document.getElementById('sandboxSubBadge');
        const authArea = document.getElementById('crmAuthActionArea');
        const userAvatar = document.getElementById('userAvatar');
        const userName = document.getElementById('userName');

        if (cloudPill && cloudText && cloudDot) {
            if (window.crmAuthState.cloudConnected) {
                cloudPill.className = 'px-2.5 py-1 bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-bold rounded-full border border-[#C8E6C9] hidden xl:flex items-center space-x-1.5 shrink-0';
                cloudDot.className = 'w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse';
                cloudText.innerText = window.crmAuthState.isAuthenticated ? '☁️ 雙軌帳號已連線' : '☁️ Supabase 去識別化連線';
            } else {
                cloudPill.className = 'px-2.5 py-1 bg-[#FFF8E1] text-[#E65100] text-[11px] font-bold rounded-full border border-[#FFE082] hidden xl:flex items-center space-x-1.5 shrink-0';
                cloudDot.className = 'w-2 h-2 rounded-full bg-[#E65100]';
                cloudText.innerText = '⚡ 本機離線沙盒模式';
            }
        }

        if (sandboxBadge) {
            sandboxBadge.innerText = window.crmAuthState.cloudConnected
                ? '☁️ 雙層解耦雲端連線模式 (Privacy-by-Design)'
                : '⚡ 本地獨立運作模式 (Local Sandbox)';
        }
        if (sandboxSub) {
            sandboxSub.innerText = window.crmAuthState.isAuthenticated
                ? `已授權 (${window.crmAuthState.tenantId})`
                : (window.crmAuthState.cloudConnected ? '去識別化中轉池同步' : '離線持久化已啟用');
        }

        if (window.crmAuthState.isAuthenticated) {
            const display = window.crmAuthState.displayName || window.crmAuthState.member?.display_name || window.crmAuthState.email || '已登入夥伴';
            const roleTag = getRoleLabel(window.crmAuthState.role, window.crmAuthState.tenantId, window.crmAuthState.status);
            if (userAvatar) {
                if (window.crmAuthState.avatarUrl) {
                    userAvatar.innerHTML = `<img src="${escapeSafe(window.crmAuthState.avatarUrl)}" alt="${escapeSafe(display)}" class="w-full h-full object-cover rounded-full">`;
                } else {
                    userAvatar.innerText = String(display).slice(0, 1) || '師';
                }
            }
            if (userName) {
                userName.innerText = `${display} · ${roleTag}`;
            }
        }

        if (authArea) {
            if (window.crmAuthState.isAuthenticated) {
                const display = window.crmAuthState.displayName || window.crmAuthState.member?.display_name || window.crmAuthState.email || '已登入';
                const roleTag = getRoleLabel(window.crmAuthState.role, window.crmAuthState.tenantId, window.crmAuthState.status);
                const provLabel = window.crmAuthState.member?.auth_provider === 'both'
                    ? 'Google+LINE'
                    : (window.crmAuthState.provider === 'line' ? 'LINE' : 'Google');
                const provBadgeClass = window.crmAuthState.provider === 'line'
                    ? 'bg-[#06C755] text-white'
                    : 'bg-white text-[#3D3531] border border-[#EAE4DC]';
                const statusTone = window.crmAuthState.status === 'active'
                    ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#2E7D32]'
                    : 'bg-[#FFF8E1] border-[#FFE082] text-[#E65100]';

                authArea.innerHTML = `
                    <div class="flex items-center gap-1.5 ${statusTone} border px-2.5 py-1 rounded-2xl">
                        <span class="px-1.5 py-0.5 rounded-md text-[10px] font-black ${provBadgeClass}">${escapeSafe(provLabel)}</span>
                        <span class="text-[11px] font-extrabold whitespace-nowrap">${escapeSafe(display)} (${escapeSafe(roleTag)})</span>
                        <button type="button" onclick="openCrmLoginModal()" class="px-2 py-0.5 bg-white/90 border border-black/10 text-[#3D3531] hover:bg-white rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap">綁定/切換</button>
                        <button type="button" onclick="crmSignOut()" class="px-2 py-0.5 bg-white/90 border border-black/10 text-[#7C726A] hover:bg-[#FFEBEE] hover:text-[#C62828] rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap">登出</button>
                    </div>
                `;
            } else {
                authArea.innerHTML = `
                    <button type="button" onclick="openCrmLoginModal()"
                        class="px-3 py-1.5 bg-white hover:bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531] font-extrabold text-xs rounded-2xl shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer whitespace-nowrap">
                        <span>🔐</span>
                        <span>店家／老師登入</span>
                        <span class="px-1.5 py-0.5 rounded-md bg-[#FAF8F5] border border-[#EAE4DC] text-[10px] text-[#7C726A]">G / LINE</span>
                    </button>
                `;
            }
        }
    };

    window.selectedLoginRole = 'store_owner';

    window.selectCrmLoginRole = function(role) {
        const nextRole = ['store_owner', 'teacher', 'hq_admin'].includes(role) ? role : 'store_owner';
        window.selectedLoginRole = nextRole;
        const buttons = document.querySelectorAll('[data-crm-login-role]');
        buttons.forEach(btn => {
            const active = btn.getAttribute('data-crm-login-role') === nextRole;
            btn.className = active
                ? 'px-3 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#D86979] to-[#8C76A6] text-white shadow-xs cursor-pointer transition-all'
                : 'px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] border border-[#F0EBE1] text-[#7C726A] hover:bg-white cursor-pointer transition-all';
        });

        const regRoleSel = document.getElementById('crmRegRoleSelect');
        if (regRoleSel && (nextRole === 'store_owner' || nextRole === 'teacher')) {
            regRoleSel.value = nextRole;
        }
        const tenantWrap = document.getElementById('crmLoginTenantWrap');
        if (tenantWrap) {
            tenantWrap.classList.toggle('hidden', nextRole === 'hq_admin');
        }
    };

    function syncLoginModalUI() {
        const guestPanel = document.getElementById('crmLoginGuestPanel');
        const boundPanel = document.getElementById('crmLoginBoundPanel');
        const summaryEl = document.getElementById('crmLoginBoundSummary');
        const regCard = document.getElementById('crmPartnerRegisterCard');
        const noticeEl = document.getElementById('crmLoginModalNotice');
        const bindBtnWrap = document.getElementById('crmBindSecondProviderWrap');
        const bindGoogleBtn = document.getElementById('crmBindGoogleBtn');
        const bindLineBtn = document.getElementById('crmBindLineBtn');

        if (!guestPanel || !boundPanel) return;

        if (!window.crmAuthState.isAuthenticated) {
            guestPanel.classList.remove('hidden');
            boundPanel.classList.add('hidden');
            return;
        }

        guestPanel.classList.add('hidden');
        boundPanel.classList.remove('hidden');

        const st = window.crmAuthState;
        const m = st.member;
        const statusMap = {
            active: '🟢 已開通授權使用中',
            pending: '🟡 已送出申請，待總部審核開通',
            disabled: '🔴 此帳號目前停用中，請聯繫總部',
            unregistered: '⚪ 尚未綁定所屬據點或老師身分'
        };
        const hasGoogle = Boolean(st.email || m?.has_email);
        const hasLine = Boolean(st.lineUserId || m?.has_line);

        if (summaryEl) {
            summaryEl.innerHTML = `
                <div class="flex items-center justify-between gap-3 flex-wrap">
                    <div class="flex items-center gap-3">
                        <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D86979] to-[#8C76A6] text-white font-black flex items-center justify-center overflow-hidden shrink-0">
                            ${st.avatarUrl ? `<img src="${escapeSafe(st.avatarUrl)}" alt="${escapeSafe(st.displayName)}" class="w-full h-full object-cover">` : escapeSafe((st.displayName || '師').slice(0, 1))}
                        </div>
                        <div>
                            <div class="text-sm font-black text-[#3D3531]">${escapeSafe(st.displayName || '夥伴帳號')}</div>
                            <div class="text-[11px] font-bold text-[#7C726A]">${escapeSafe(statusMap[st.status] || statusMap.unregistered)}</div>
                        </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white border border-[#EAE4DC] text-[#8C76A6]">
                        ${escapeSafe(getRoleLabel(st.role, st.tenantId, st.status))}
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                    <div class="p-2 rounded-xl bg-white border border-[#F0EBE1]">
                        <span class="text-[#8C827A] block">Google (Gmail)</span>
                        <strong class="text-[#3D3531]">${hasGoogle ? escapeSafe(st.email || '已綁定 Gmail') : '尚未綁定'}</strong>
                    </div>
                    <div class="p-2 rounded-xl bg-white border border-[#F0EBE1]">
                        <span class="text-[#8C827A] block">LINE 帳號</span>
                        <strong class="text-[#3D3531]">${hasLine ? '🟢 已綁定 LINE' : '尚未綁定'}</strong>
                    </div>
                </div>
            `;
        }

        if (bindBtnWrap && bindGoogleBtn && bindLineBtn) {
            bindGoogleBtn.classList.toggle('hidden', Boolean(st.email));
            bindLineBtn.classList.toggle('hidden', Boolean(st.lineUserId));
            bindBtnWrap.classList.toggle('hidden', Boolean(st.email && st.lineUserId));
        }

        if (regCard) {
            const needReg = !m || st.status === 'unregistered' || st.status === 'pending';
            regCard.classList.toggle('hidden', !needReg);
            const nameInput = document.getElementById('crmRegDisplayName');
            if (nameInput && !nameInput.value && st.displayName) {
                nameInput.value = st.displayName;
            }
            const intent = getPendingLoginIntent();
            const tenantSel = document.getElementById('crmRegTenantSelect');
            const roleSel = document.getElementById('crmRegRoleSelect');
            if (intent?.tenantId && tenantSel) tenantSel.value = intent.tenantId;
            if ((intent?.role === 'store_owner' || intent?.role === 'teacher') && roleSel) roleSel.value = intent.role;
            if (m?.tenant_id && tenantSel) tenantSel.value = m.tenant_id;
            if ((m?.role === 'store_owner' || m?.role === 'teacher') && roleSel) roleSel.value = m.role;
        }

        if (noticeEl) {
            noticeEl.classList.add('hidden');
            noticeEl.innerText = '';
        }
    }

    function showLoginModalNotice(msg) {
        const el = document.getElementById('crmLoginModalNotice');
        if (!el) return;
        el.innerText = msg;
        el.classList.remove('hidden');
    }

    window.openCrmLoginModal = function(presetRole, presetTenant) {
        if (typeof window.syncTenantSelects === 'function') {
            window.syncTenantSelects();
        }
        if (presetRole) {
            window.selectCrmLoginRole(presetRole);
        } else {
            window.selectCrmLoginRole(window.selectedLoginRole || 'store_owner');
        }
        const tenantSel = document.getElementById('crmLoginTenantSelect');
        if (tenantSel && presetTenant) {
            tenantSel.value = presetTenant;
        }
        syncLoginModalUI();
        const modal = document.getElementById('crmLoginModal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.setAttribute('style', 'display: flex !important;');
        }
    };

    window.closeCrmLoginModal = function() {
        const modal = document.getElementById('crmLoginModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.setAttribute('style', 'display: none !important;');
        }
    };

    window.crmSignInGoogle = async function(selectedRole, selectedTenant) {
        if (!crmSupabase) {
            notify('Supabase SDK 尚未就緒，目前僅能使用本機展示模式。', 'warning');
            return;
        }
        const role = selectedRole || window.selectedLoginRole || 'store_owner';
        const tenantId = selectedTenant || document.getElementById('crmLoginTenantSelect')?.value || 'B1';
        setPendingLoginIntent({ role, tenantId, ts: Date.now() });

        try {
            const redirectTo = window.location.origin + window.location.pathname;
            setSharedOAuthReturnCookie(redirectTo);
            const { error } = await crmSupabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'select_account'
                    }
                }
            });
            if (error) throw error;
        } catch (err) {
            const msg = `Google OAuth 登入啟動失敗：${err.message || err}`;
            showLoginModalNotice(msg);
            notify(msg, 'error');
        }
    };

    window.crmSignInLine = function(selectedRole, selectedTenant) {
        if (window.location.protocol === 'file:') {
            showLoginModalNotice('LINE 登入需於部署網址（https://crm.source31.com）或本地 HTTP 伺服器執行。');
            return;
        }
        const role = selectedRole || window.selectedLoginRole || 'store_owner';
        const tenantId = selectedTenant || document.getElementById('crmLoginTenantSelect')?.value || 'B1';
        setPendingLoginIntent({ role, tenantId, ts: Date.now() });

        const returnTo = window.location.pathname || '/';
        const returnOrigin = window.location.origin;
        const authUrl = `/api/auth/line?returnTo=${encodeURIComponent(returnTo)}&returnOrigin=${encodeURIComponent(returnOrigin)}&loginRole=${encodeURIComponent(role)}&tenantId=${encodeURIComponent(tenantId)}`;
        window.location.href = authUrl;
    };

    window.crmSubmitPartnerRegistration = async function() {
        if (!crmSupabase) {
            notify('目前為離線模式，無法送出雲端帳號綁定。', 'warning');
            return;
        }
        const st = window.crmAuthState;
        if (!st.isAuthenticated) {
            notify('請先透過 Google 或 LINE 登入，再綁定據點與老師身分。', 'warning');
            return;
        }
        const displayName = (document.getElementById('crmRegDisplayName')?.value || st.displayName || '').trim();
        const tenantId = document.getElementById('crmRegTenantSelect')?.value || 'B1';
        const role = document.getElementById('crmRegRoleSelect')?.value || 'teacher';
        const roleTitle = (document.getElementById('crmRegTitleInput')?.value || '').trim();
        const specialty = (document.getElementById('crmRegSpecialtyInput')?.value || '').trim();

        try {
            const { data, error } = await crmSupabase.rpc('crm_register_partner_account', {
                p_provider: st.provider || 'google',
                p_email: st.email || null,
                p_line_user_id: st.lineUserId || null,
                p_display_name: displayName,
                p_avatar_url: st.avatarUrl || null,
                p_tenant_id: tenantId,
                p_role: role,
                p_role_title: roleTitle,
                p_specialty: specialty
            });
            if (error) throw error;

            setPendingLoginIntent(null);
            await syncAuthenticatedMember();
            await window.crmLoadTenantMembers();
            syncLoginModalUI();
            if (data?.status === 'active') {
                notify('已完成帳號雙軌綁定與資料更新！', 'success');
                window.closeCrmLoginModal();
            } else {
                notify('已送出店家／老師帳號開通申請！請聯繫總管理者於「SaaS 租戶夥伴管理」核准啟用。', 'success', 5500);
            }
        } catch (err) {
            showLoginModalNotice(`送出申請失敗：${err.message || err}`);
            notify(`送出申請失敗：${err.message || err}`, 'error');
        }
    };

    window.crmLoadTenantMembers = async function(tenantId) {
        if (!crmSupabase) return window.CRM_TENANT_MEMBERS || [];
        try {
            const { data, error } = await crmSupabase.rpc('crm_list_tenant_members', {
                p_tenant_id: tenantId || null
            });
            if (!error && Array.isArray(data)) {
                window.CRM_TENANT_MEMBERS = data;
                if (typeof window.renderTenantMembersSection === 'function') {
                    window.renderTenantMembersSection();
                }
                return data;
            }
        } catch (err) {
            console.warn('讀取授權夥伴清單略過:', err);
        }
        return window.CRM_TENANT_MEMBERS || [];
    };

    window.crmAdminSaveMember = async function(payload) {
        if (!crmSupabase) {
            return { ok: false, error: '目前為離線展示模式，請先連線雲端。' };
        }
        if (!window.crmAuthState.isAuthenticated || window.crmAuthState.role !== 'hq_admin' || window.crmAuthState.provider !== 'google') {
            return { ok: false, error: '帳號核准與新增授權需由總管理者 (HQ) 透過 Google 雲端登入後操作。' };
        }
        try {
            const { data, error } = await crmSupabase.rpc('crm_admin_upsert_member', {
                p_id: payload.id || null,
                p_tenant_id: payload.tenant_id || 'B1',
                p_role: payload.role || 'teacher',
                p_display_name: payload.display_name || '',
                p_role_title: payload.role_title || '',
                p_specialty: payload.specialty || '',
                p_email: payload.email || null,
                p_line_user_id: payload.line_user_id || null,
                p_status: payload.status || 'active'
            });
            if (error) return { ok: false, error: error.message };
            await window.crmLoadTenantMembers();
            return { ok: true, data };
        } catch (err) {
            return { ok: false, error: err.message || String(err) };
        }
    };

    window.crmSignOut = async function() {
        try {
            if (crmSupabase) await crmSupabase.auth.signOut();
        } catch (_) {}
        setStoredLineSession(null);
        setPendingLoginIntent(null);
        clearSharedOAuthReturnCookie();
        window.crmAuthState.isAuthenticated = false;
        window.crmAuthState.provider = '';
        window.crmAuthState.user = null;
        window.crmAuthState.email = '';
        window.crmAuthState.lineUserId = '';
        window.crmAuthState.lineSessionSig = '';
        window.crmAuthState.avatarUrl = '';
        window.crmAuthState.displayName = '';
        window.crmAuthState.member = null;
        window.crmAuthState.role = 'demo_viewer';
        window.crmAuthState.status = 'demo';
        const selectEl = document.getElementById('currentTenantSelect');
        if (selectEl) selectEl.disabled = false;
        window.updateCloudAndAuthBadges();
        syncLoginModalUI();
        if (typeof window.renderTenantMembersSection === 'function') {
            window.renderTenantMembersSection();
        }
        notify('已登出帳號，回到去識別化展示視角。', 'info');
    };

    async function handleCrmLineCallback() {
        const url = new URL(window.location.href);
        const lineUserParam = url.searchParams.get('line_user');
        const lineSigParam = url.searchParams.get('line_sig');
        const lineErrParam = url.searchParams.get('line_auth_error');
        const wantLoginModal = url.searchParams.get('login') === '1';
        const presetRole = url.searchParams.get('role') || '';
        const presetTenant = url.searchParams.get('tenant') || '';

        if (lineUserParam && lineSigParam) {
            try {
                const verifyRes = await fetch('/api/auth/line-verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ line_user: lineUserParam, line_sig: lineSigParam })
                });
                const verifyData = await verifyRes.json().catch(() => null);
                if (verifyRes.ok && verifyData?.valid && verifyData.user) {
                    setStoredLineSession({
                        user: verifyData.user,
                        line_user: lineUserParam,
                        line_sig: lineSigParam,
                        verified: true,
                        savedAt: Date.now()
                    });
                    notify(`已透過 LINE 登入（${verifyData.user.name}）！`, 'success');
                } else {
                    notify('LINE 登入驗簽失敗或已過期，請重新登入。', 'warning');
                }
            } catch (_) {
                notify('LINE 驗簽端點目前無法連線（請確認於 Vercel 部署環境執行）。', 'warning');
            }
            url.searchParams.delete('line_user');
            url.searchParams.delete('line_sig');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        } else if (lineErrParam) {
            const msg = lineErrParam === 'not_configured'
                ? 'LINE Login 尚未於 Vercel 設定 Channel ID／Secret，請先改用 Google 登入或請管理員設定。'
                : 'LINE 登入已取消或未完成，請再試一次。';
            notify(msg, 'warning', 5000);
            url.searchParams.delete('line_auth_error');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        }

        if (wantLoginModal) {
            url.searchParams.delete('login');
            url.searchParams.delete('role');
            url.searchParams.delete('tenant');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
            setTimeout(() => window.openCrmLoginModal(presetRole, presetTenant), 80);
        }
    }

    async function syncAuthenticatedMember() {
        if (!crmSupabase) return;
        try {
            const { data: sessionRes } = await crmSupabase.auth.getSession();
            const googleUser = sessionRes?.session?.user || null;
            const lineSession = getStoredLineSession();
            const lineUser = (lineSession && lineSession.verified && lineSession.user && lineSession.user.id)
                ? lineSession.user
                : null;

            if (!googleUser && !lineUser) {
                window.crmAuthState.isAuthenticated = false;
                window.crmAuthState.provider = '';
                window.crmAuthState.user = null;
                window.crmAuthState.email = '';
                window.crmAuthState.lineUserId = '';
                window.crmAuthState.avatarUrl = '';
                window.crmAuthState.displayName = '';
                window.crmAuthState.member = null;
                window.crmAuthState.role = 'demo_viewer';
                window.crmAuthState.status = 'demo';
                const selectEl = document.getElementById('currentTenantSelect');
                if (selectEl) selectEl.disabled = false;
                window.updateCloudAndAuthBadges();
                syncLoginModalUI();
                return;
            }

            const email = String(googleUser?.email || lineUser?.email || '').toLowerCase();
            const lineUserId = String(lineUser?.id || '');
            const displayName = googleUser?.user_metadata?.full_name
                || googleUser?.user_metadata?.name
                || lineUser?.name
                || (email ? email.split('@')[0] : '合作夥伴');
            const avatarUrl = googleUser?.user_metadata?.avatar_url
                || googleUser?.user_metadata?.picture
                || lineUser?.avatar
                || '';

            window.crmAuthState.isAuthenticated = true;
            window.crmAuthState.provider = googleUser ? 'google' : 'line';
            window.crmAuthState.user = googleUser || lineUser;
            window.crmAuthState.email = email;
            window.crmAuthState.lineUserId = lineUserId;
            window.crmAuthState.avatarUrl = avatarUrl;
            window.crmAuthState.displayName = displayName;

            const { data: lookup } = await crmSupabase.rpc('crm_lookup_member_by_identity', {
                p_email: email || null,
                p_line_user_id: lineUserId || null
            });

            const member = lookup && lookup.found ? lookup : null;
            window.crmAuthState.member = member;
            window.crmAuthState.status = member ? member.status : 'unregistered';
            window.crmAuthState.role = member ? member.role : 'unregistered_partner';
            window.crmAuthState.tenantId = member ? member.tenant_id : (getPendingLoginIntent()?.tenantId || 'HQ');
            if (member?.display_name) {
                window.crmAuthState.displayName = member.display_name;
            }

            const selectEl = document.getElementById('currentTenantSelect');
            if (member && member.status === 'active' && member.tenant_id && typeof window.changeTenantContext === 'function') {
                if (selectEl && (member.tenant_id === 'HQ' || Array.from(selectEl.options).some(o => o.value === member.tenant_id))) {
                    selectEl.value = member.tenant_id;
                    window.changeTenantContext(member.tenant_id);
                }
                if (selectEl) {
                    selectEl.disabled = member.role !== 'hq_admin';
                }
            } else if (selectEl) {
                selectEl.disabled = false;
            }

            // 若剛透過 OAuth 登入但尚未綁定/尚在審核，主動開啟引導綁定視窗
            const intent = getPendingLoginIntent();
            if ((!member || member.status !== 'active') && intent) {
                setTimeout(() => window.openCrmLoginModal(intent.role, intent.tenantId), 120);
            }

            window.updateCloudAndAuthBadges();
            syncLoginModalUI();
        } catch (err) {
            console.warn('成員身分檢查略過:', err);
        }
    }

    if (crmSupabase) {
        crmSupabase.auth.onAuthStateChange((_event, _session) => {
            syncAuthenticatedMember();
        });
    }

    window.crmCloudBootstrap = async function() {
        clearSharedOAuthReturnCookie();
        window.updateCloudAndAuthBadges();
        await handleCrmLineCallback();
        if (!crmSupabase) return false;

        try {
            await syncAuthenticatedMember();

            const [
                tenantsRes,
                profilesRes,
                timelinesRes,
                rulesRes,
                coursesRes,
                ordersRes,
                medRes
            ] = await Promise.all([
                crmSupabase.from('crm_tenants').select('*').order('id', { ascending: true }),
                crmSupabase.from('crm_hub_profiles').select('*').order('client_code', { ascending: true }),
                crmSupabase.from('crm_client_timelines').select('*').order('recorded_at', { ascending: true }),
                crmSupabase.from('crm_expert_rules').select('*').order('rule_code', { ascending: true }),
                crmSupabase.from('crm_courses').select('*').order('id', { ascending: true }),
                crmSupabase.from('crm_referral_orders').select('*').order('created_at', { ascending: false }),
                crmSupabase.from('crm_medical_referrals').select('*').order('created_at', { ascending: false })
            ]);
            await window.crmLoadTenantMembers();

            if (profilesRes.error) {
                throw profilesRes.error;
            }

            window.crmAuthState.cloudConnected = true;

            if (Array.isArray(tenantsRes.data) && tenantsRes.data.length > 0) {
                window.TENANTS_DATABASE = tenantsRes.data.map(t => ({
                    id: t.id,
                    name: t.name,
                    leader: t.leader,
                    region: t.region,
                    specialty: t.specialty,
                    desc: t.description || '',
                    status: t.status || '🟢 正常營運'
                }));
            }

            const timelineByToken = {};
            (timelinesRes.data || []).forEach(row => {
                if (!timelineByToken[row.token_id]) timelineByToken[row.token_id] = [];
                const d = row.recorded_at ? new Date(row.recorded_at) : new Date();
                const dateStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
                timelineByToken[row.token_id].push({
                    id: row.id,
                    date: dateStr,
                    recordedAt: row.recorded_at,
                    source: row.source_channel,
                    riskIndex: row.risk_index,
                    nervousness: row.nervousness,
                    sadness: row.sadness,
                    anger: row.anger,
                    bodyLevel: row.body_level,
                    mindLevel: row.mind_level,
                    structuredCard: row.structured_card || null,
                    note: row.note,
                    recommendedAction: row.recommended_action
                });
            });

            if (Array.isArray(profilesRes.data) && profilesRes.data.length > 0) {
                window.clientsData = profilesRes.data.map(p => {
                    const client = {
                        id: p.client_code,
                        tokenId: p.token_id,
                        tenantId: p.tenant_id,
                        tenantName: p.tenant_name,
                        gender: p.gender,
                        ageGroup: p.age_group,
                        region: p.region,
                        bodyLight: p.body_light,
                        mindLight: p.mind_light,
                        isRedLocked: Boolean(p.is_red_locked),
                        tags: Array.isArray(p.tags) ? p.tags : [],
                        radar: p.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 },
                        history: p.history_summary || '',
                        consentAccepted: p.consent_accepted !== false,
                        consentAt: p.consent_at,
                        consentVersion: p.consent_version || 'v3.5-2026',
                        timeline: timelineByToken[p.token_id] || []
                    };
                    if (typeof window.rebuildClientPrescription === 'function') {
                        window.rebuildClientPrescription(client);
                    }
                    return client;
                });
            }

            if (Array.isArray(rulesRes.data) && rulesRes.data.length > 0) {
                window.crmExpertRules = rulesRes.data;
                window.crmExpertRulesMeta = {
                    source: 'supabase_cache',
                    syncedAt: new Date().toISOString(),
                    sheetUrl: rulesRes.data[0]?.sheet_source_url || ''
                };
            }

            if (Array.isArray(coursesRes.data) && coursesRes.data.length > 0) {
                window.COURSES_DATABASE = coursesRes.data.map(c => ({
                    id: c.id,
                    tenantId: c.tenant_id,
                    title: c.title,
                    provider: c.provider,
                    price: c.price,
                    referralRate: c.referral_rate,
                    supportRate: c.support_rate,
                    platformRate: c.platform_rate,
                    hostRate: c.host_rate,
                    tags: Array.isArray(c.tags) ? c.tags : [],
                    desc: c.description || '',
                    url: c.url || ''
                }));
            }

            if (Array.isArray(ordersRes.data) && ordersRes.data.length > 0) {
                window.REFERRAL_ORDERS = ordersRes.data.map(o => ({
                    id: o.id,
                    tokenId: o.token_id,
                    clientId: o.client_code,
                    clientName: o.client_label,
                    fromTenant: o.from_tenant,
                    toTenant: o.to_tenant,
                    courseId: o.course_id,
                    courseTitle: o.course_title,
                    price: o.price,
                    referralCommission: o.referral_commission,
                    supportCommission: o.support_commission,
                    platformFee: o.platform_fee,
                    hostRevenue: o.host_revenue,
                    status: o.status,
                    date: o.order_date,
                    fitScore: o.fit_score
                }));
            }

            if (Array.isArray(medRes.data)) {
                window.MEDICAL_REFERRALS = medRes.data;
            }

            window.updateCloudAndAuthBadges();
            if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
            if (typeof window.syncTenantSelects === 'function') window.syncTenantSelects();
            if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
            if (typeof window.renderClientTable === 'function') window.renderClientTable();
            if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
            if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
            if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
            if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
            if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
            if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView();
            if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
            if (typeof window.renderExpertRulesList === 'function') window.renderExpertRulesList();

            return true;
        } catch (err) {
            console.warn('Supabase 雲端讀取降級至本機沙盒模式:', err);
            window.crmAuthState.cloudConnected = false;
            window.updateCloudAndAuthBadges();
            return false;
        }
    };

    window.crmCloudLogAudit = async function(action, targetTokenId, detail) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated) return;
        try {
            await crmSupabase.from('crm_audit_logs').insert({
                actor_email: window.crmAuthState.email || 'anonymous',
                tenant_id: window.crmAuthState.tenantId || 'HQ',
                action,
                target_token_id: targetTokenId || null,
                detail: detail || {}
            });
        } catch (_) {}
    };

    window.crmCloudSaveProfile = async function(client) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated || !client) return false;
        const tokenId = client.tokenId || `Token_${client.id}`;
        const isRed = `${client.bodyLight || ''} ${client.mindLight || ''}`.includes('🔴');
        try {
            const { error } = await crmSupabase.from('crm_hub_profiles').upsert({
                token_id: tokenId,
                client_code: client.id,
                tenant_id: client.tenantId || 'B1',
                tenant_name: client.tenantName || 'B1 源點',
                gender: client.gender || '女',
                age_group: client.ageGroup || '40~60歲',
                region: client.region || '大安',
                body_light: client.bodyLight || '🟡 身:黃',
                mind_light: client.mindLight || '🟢 心:綠',
                is_red_locked: isRed,
                tags: Array.isArray(client.tags) ? client.tags : [],
                radar: client.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 },
                history_summary: client.history || '',
                consent_accepted: client.consentAccepted !== false,
                consent_version: client.consentVersion || 'v3.5-2026',
                updated_at: new Date().toISOString()
            }, { onConflict: 'token_id' });
            if (!error) {
                window.crmCloudLogAudit('upsert_hub_profile', tokenId, { isRedLocked: isRed });
                return true;
            }
        } catch (_) {}
        return false;
    };

    window.crmCloudAppendTimeline = async function(tokenId, tenantId, entry) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated || !tokenId || !entry) return false;
        try {
            const { error } = await crmSupabase.from('crm_client_timelines').insert({
                token_id: tokenId,
                tenant_id: tenantId || 'B1',
                source_channel: entry.source || 'AI 追蹤',
                risk_index: Math.max(0, Math.min(100, Math.round(entry.riskIndex ?? 50))),
                nervousness: Math.max(0, Math.min(100, Math.round(entry.nervousness ?? 40))),
                sadness: Math.max(0, Math.min(100, Math.round(entry.sadness ?? 30))),
                anger: Math.max(0, Math.min(100, Math.round(entry.anger ?? 20))),
                body_level: entry.bodyLevel || 'yellow',
                mind_level: entry.mindLevel || 'green',
                structured_card: entry.structuredCard || null,
                note: entry.note || '',
                recommended_action: entry.recommendedAction || ''
            });
            if (!error) {
                window.crmCloudLogAudit('append_timeline', tokenId, { source: entry.source, riskIndex: entry.riskIndex });
                return true;
            }
        } catch (_) {}
        return false;
    };

    window.crmCloudSaveMedicalReferral = async function(record) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated || !record) return false;
        try {
            const { error } = await crmSupabase.from('crm_medical_referrals').insert({
                id: record.id,
                token_id: record.token_id,
                tenant_id: record.tenant_id,
                target_institution: record.target_institution,
                referral_type: record.referral_type,
                reason: record.reason,
                status: record.status || '已轉介追蹤中',
                created_by: window.crmAuthState.email || record.created_by || 'crm-user'
            });
            if (!error) {
                window.crmCloudLogAudit('create_medical_referral', record.token_id, { id: record.id, target: record.target_institution });
                return true;
            }
        } catch (_) {}
        return false;
    };

    window.crmCloudLoadPrivateIdentity = async function(tokenId) {
        if (!crmSupabase) {
            return { authorized: false, data: null, reason: 'offline' };
        }
        if (!window.crmAuthState.isAuthenticated) {
            return { authorized: false, data: null, reason: 'unauthenticated' };
        }
        try {
            const { data, error } = await crmSupabase
                .from('crm_private_identities')
                .select('*')
                .eq('token_id', tokenId)
                .maybeSingle();
            if (error) {
                return { authorized: false, data: null, reason: error.message };
            }
            return { authorized: true, data: data || null };
        } catch (err) {
            return { authorized: false, data: null, reason: err.message };
        }
    };

    window.crmCloudSavePrivateIdentity = async function(tokenId, tenantId, payload) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated) {
            return { ok: false, reason: '請先完成 Google 或 LINE 登入並具備該據點授權。' };
        }
        if (window.crmAuthState.provider !== 'google') {
            return { ok: false, reason: '儲存據點加密個資需於「綁定/切換」中完成 Google 帳號授權，以通過 RLS 安全驗證。' };
        }
        try {
            const { error } = await crmSupabase.from('crm_private_identities').upsert({
                token_id: tokenId,
                tenant_id: tenantId,
                real_name: payload.real_name || '',
                phone: payload.phone || '',
                line_user_id: payload.line_user_id || '',
                private_notes: payload.private_notes || '',
                updated_at: new Date().toISOString()
            }, { onConflict: 'token_id' });

            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('update_private_identity', tokenId, { tenantId });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    // ===== 解耦式專家對策資料庫比對與 Google Sheets 同步 =====
    window.matchDecoupledExpertRule = function(lightLevel, tags) {
        const rules = Array.isArray(window.crmExpertRules) && window.crmExpertRules.length
            ? window.crmExpertRules
            : DEFAULT_EXPERT_RULES;
        const level = String(lightLevel || 'yellow').toLowerCase();
        const normalizedTags = (tags || []).map(t => String(t).replace('#', '').trim());

        if (level === 'red') {
            const redRule = rules.find(r => r.light_level === 'red');
            if (redRule) return redRule;
        }

        let bestRule = null;
        let bestScore = -1;

        rules.forEach(rule => {
            if (rule.rule_code === 'R-DEFAULT') return;
            let score = rule.light_level === level ? 2 : 0;
            const ruleTags = Array.isArray(rule.match_tags) ? rule.match_tags : [];
            ruleTags.forEach(rt => {
                if (normalizedTags.some(nt => nt.includes(rt) || rt.includes(nt))) {
                    score += 3;
                }
            });
            if (score > bestScore) {
                bestScore = score;
                bestRule = rule;
            }
        });

        if (bestRule && bestScore >= 2) return bestRule;
        return rules.find(r => r.rule_code === 'R-DEFAULT') || DEFAULT_EXPERT_RULES[DEFAULT_EXPERT_RULES.length - 1];
    };

    window.syncExpertRulesFromGoogleSheet = async function(sheetUrl) {
        const cleanUrl = String(sheetUrl || '').trim();
        const query = cleanUrl ? `?sheetUrl=${encodeURIComponent(cleanUrl)}` : '';

        let payload = null;
        try {
            const res = await fetch(`/api/crm-expert-rules${query}`, { method: 'GET' });
            if (res.ok) {
                const ct = res.headers.get('content-type') || '';
                if (ct.includes('application/json')) {
                    payload = await res.json();
                }
            }
        } catch (_) {}

        // 若為純靜態預覽環境無 Serverless API，直接嘗試讀取 Supabase 快取
        if (!payload && crmSupabase) {
            try {
                const { data, error } = await crmSupabase.from('crm_expert_rules').select('*').order('rule_code', { ascending: true });
                if (!error && Array.isArray(data) && data.length > 0) {
                    payload = {
                        source: 'supabase_cache',
                        sheetUrl: cleanUrl || null,
                        syncedAt: new Date().toISOString(),
                        count: data.length,
                        rules: data
                    };
                }
            } catch (_) {}
        }

        if (!payload) {
            payload = {
                source: 'fallback',
                sheetUrl: cleanUrl || null,
                syncedAt: new Date().toISOString(),
                count: DEFAULT_EXPERT_RULES.length,
                rules: JSON.parse(JSON.stringify(DEFAULT_EXPERT_RULES))
            };
        }

        if (Array.isArray(payload.rules) && payload.rules.length > 0) {
            window.crmExpertRules = payload.rules;
            window.crmExpertRulesMeta = {
                source: payload.source,
                syncedAt: payload.syncedAt,
                sheetUrl: payload.sheetUrl || cleanUrl
            };

            // 若來自 Google Sheets 且已授權登入，同步快取回寫 Supabase
            if (payload.source === 'google_sheets' && crmSupabase && window.crmAuthState.isAuthenticated) {
                try {
                    await crmSupabase.from('crm_expert_rules').upsert(
                        payload.rules.map(r => ({
                            ...r,
                            updated_at: new Date().toISOString()
                        })),
                        { onConflict: 'rule_code' }
                    );
                } catch (_) {}
            }

            if (Array.isArray(window.clientsData) && typeof window.rebuildClientPrescription === 'function') {
                window.clientsData.forEach(c => window.rebuildClientPrescription(c));
            }
            if (typeof window.renderExpertRulesList === 'function') {
                window.renderExpertRulesList();
            }

            const srcLabel = payload.source === 'google_sheets'
                ? 'Google Sheets 試算表'
                : (payload.source === 'supabase_cache' ? 'Supabase 專家快取庫' : '內建標準專家對策庫');
            notify(`已從【${srcLabel}】同步 ${payload.count} 條解耦式專家對策規則！`, 'success');
        }
        return payload;
    };

    window.downloadExpertRulesCsvTemplate = function() {
        const headers = ['rule_code', 'light_level', 'match_tags', 'essential_oil', 'sound_therapy', 'community_action', 'expert_author'];
        const rules = Array.isArray(window.crmExpertRules) && window.crmExpertRules.length ? window.crmExpertRules : DEFAULT_EXPERT_RULES;
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.join(',')];
        rules.forEach(r => {
            lines.push([
                escapeCsv(r.rule_code),
                escapeCsv(r.light_level),
                escapeCsv(Array.isArray(r.match_tags) ? r.match_tags.join('|') : ''),
                escapeCsv(r.essential_oil),
                escapeCsv(r.sound_therapy),
                escapeCsv(r.community_action),
                escapeCsv(r.expert_author)
            ].join(','));
        });
        const csvContent = '\uFEFF' + lines.join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'siti-v35-expert-rules-template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        notify('已下載 SITI V3.5 Google Sheets 專家對策標準 CSV 範本！', 'success');
    };
})();
