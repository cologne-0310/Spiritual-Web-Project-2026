// =========================================================================
// 🧩 CRM 跨合夥老師共享：客戶上課與服務履歷暨課後引導交接卡
// (modules/crm-service-passport.js)
// 原則：Zero-PII（僅綁定 token_id）、非醫療身心靈用語、CrmBus 鬆耦合連動
// =========================================================================

const PASSPORT_NON_MEDICAL_FORBIDDEN = /處方|診斷|治療|療程|診所|病症|開藥|用藥|看診|門診|復健|心理諮商|憂鬱症|焦慮症|失眠症|高血壓|糖尿病|治癒|療效|病患/g;

window.DEFAULT_SERVICE_RECORDS = [
    {
        id: 'SRV-DEMO-001',
        tokenId: 'Token_C001',
        clientCode: 'C001',
        tenantId: 'B1',
        tenantName: 'B1 源點身心靈管理中心',
        practitionerName: '榮引導師',
        serviceType: 'course',
        courseId: 'CRS01',
        serviceTitle: '528Hz 水晶缽深層靜心與好眠放鬆工作坊',
        serviceDate: '2026-12-08',
        afterFeeling: 'green',
        clientPreferences: '偏好低頻溫柔音頻、喜歡洋甘菊草本茶、對強光較敏感',
        postObservation: '體驗約 20 分鐘後呼吸明顯放慢，結束時自述肩頸緊繃舒緩、當晚較容易放鬆。',
        nextGuidance: '後續老師安排一對一活動時可先預留 3 分鐘靜心呼吸暖身，並調暗空間燈光。',
        orderId: '',
        tags: ['#頌缽靜心', '#夜眠放鬆']
    },
    {
        id: 'SRV-DEMO-002',
        tokenId: 'Token_C001',
        clientCode: 'C001',
        tenantId: 'B2',
        tenantName: 'B2 暖光苑身心靈靜心館',
        practitionerName: '張館長',
        serviceType: 'one_on_one',
        courseId: 'CRS02',
        serviceTitle: '溫熱芳療與肩頸筋膜輕柔舒緩體驗',
        serviceDate: '2026-12-16',
        afterFeeling: 'green',
        clientPreferences: '偏好真正薰衣草與甜橙複方香氣、不習慣強力按壓',
        postObservation: '整體放鬆度佳，左肩張力感較初訪緩解，情緒回饋正向且願意持續安排保養。',
        nextGuidance: '建議下次銜接輕量伸展茶席或複測 HRV，觀察放鬆切換穩定度。',
        orderId: '',
        tags: ['#芳療舒緩', '#輕柔手法']
    },
    {
        id: 'SRV-DEMO-003',
        tokenId: 'Token_C002',
        clientCode: 'C002',
        tenantId: 'B2',
        tenantName: 'B2 暖光苑身心靈靜心館',
        practitionerName: '張館長',
        serviceType: 'workshop',
        courseId: 'CRS03',
        serviceTitle: '樂齡草本養生茶席與太極活力伸展班',
        serviceDate: '2026-12-12',
        afterFeeling: 'yellow',
        clientPreferences: '喜歡小班制互動陪伴、活動速度偏好循序漸進',
        postObservation: '過程專注參與度高，後半段略有疲態，建議穿插短暫坐姿調息。',
        nextGuidance: '下次合夥據點接待時可多給予口語肯定與坐姿伸展替代動作。',
        orderId: '',
        tags: ['#小班陪伴', '#溫和伸展']
    }
];

window.SERVICE_RECORDS = window.SERVICE_RECORDS || JSON.parse(JSON.stringify(window.DEFAULT_SERVICE_RECORDS));
window.spFormExpanded = false;

function spStripPii(text) {
    return String(text || '')
        .replace(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/g, '[已遮蔽電話]')
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[已遮蔽信箱]')
        .replace(/\b[A-Z][12]\d{8}\b/g, '[已遮蔽證號]')
        .trim();
}

function spSanitizeText(text) {
    return spStripPii(String(text || '').replace(PASSPORT_NON_MEDICAL_FORBIDDEN, '身心靈保養'));
}

function spEnsureDefaults() {
    if (!Array.isArray(window.SERVICE_RECORDS)) {
        window.SERVICE_RECORDS = JSON.parse(JSON.stringify(window.DEFAULT_SERVICE_RECORDS));
    }
}

function spTypeLabel(t) {
    if (t === 'one_on_one') return '一對一引導';
    if (t === 'workshop') return '社區工作坊';
    if (t === 'instrument_care') return '儀器檢測陪伴';
    return '體驗課程';
}

function spFeelingMeta(feeling) {
    if (feeling === 'red') return { label: '🔴 需溫和關注', cls: 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]' };
    if (feeling === 'yellow') return { label: '🟡 穩定觀察', cls: 'bg-[#FFF8E1] text-[#B76E00] border-[#FFE082]' };
    return { label: '🟢 明顯放鬆', cls: 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' };
}

function spActivePractitionerDefaults() {
    const st = window.crmAuthState || {};
    const tid = (st.isAuthenticated && st.status === 'active' && st.tenantId && st.tenantId !== 'HQ')
        ? st.tenantId
        : (window.currentTenantId && window.currentTenantId !== 'HQ' ? window.currentTenantId : 'B1');
    const tenant = (window.TENANTS_DATABASE || []).find(t => t.id === tid);
    return {
        tenantId: tid,
        tenantName: tenant ? `${tenant.id} ${tenant.name}` : `${tid} 據點`,
        practitionerName: (st.isAuthenticated && st.displayName) ? st.displayName : (tenant?.leader || '合夥引導師')
    };
}

function spGetMergedClientData(clientId) {
    spEnsureDefaults();
    const records = (window.SERVICE_RECORDS || [])
        .filter(r => r.clientCode === clientId)
        .sort((a, b) => String(b.serviceDate || '').localeCompare(String(a.serviceDate || '')));
    const linkedOrderIds = new Set(records.map(r => r.orderId).filter(Boolean));
    const unloggedOrders = (window.REFERRAL_ORDERS || []).filter(o =>
        o.clientId === clientId &&
        !linkedOrderIds.has(o.id) &&
        (o.status === '🟢 進行中' || o.status === '🔵 服務完成' || o.status === '💰 已結算')
    );
    return { records, unloggedOrders };
}

window.getClientServiceBadgeHtml = function(clientId) {
    const { records, unloggedOrders } = spGetMergedClientData(clientId);
    const total = records.length + unloggedOrders.length;
    if (total === 0) return '';
    const latestTitle = records[0]?.serviceTitle || unloggedOrders[0]?.courseTitle || '';
    const shortTitle = latestTitle.length > 10 ? `${latestTitle.slice(0, 10)}…` : latestTitle;
    return `<div class="mt-1"><span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#F5F0FA] border border-[#DDD2EB] text-[#684E8A] text-[10px] font-bold whitespace-nowrap" title="最近體驗：${escapeHtml(latestTitle)}">🎓 已體驗 ${total} 次${shortTitle ? `｜${escapeHtml(shortTitle)}` : ''}</span></div>`;
};

window.toggleServicePassportForm = function() {
    window.spFormExpanded = !window.spFormExpanded;
    const form = document.getElementById('spQuickAddForm');
    if (form) form.classList.toggle('hidden', !window.spFormExpanded);
};

window.onSpCourseSelectChange = function() {
    const sel = document.getElementById('spCourseSelect');
    const customWrap = document.getElementById('spCustomTitleWrap');
    if (customWrap) customWrap.classList.toggle('hidden', sel?.value !== 'CUSTOM');
};

window.buildClientHandoverSummaryText = function(clientId) {
    const { records, unloggedOrders } = spGetMergedClientData(clientId);
    const client = (window.clientsData || []).find(c => c.id === clientId);
    const tokenId = client?.tokenId || `Token_${clientId}`;
    const latestUwms = (window.UNIFIED_ASSESSMENTS || [])
        .filter(a => a.clientCode === clientId)
        .sort((a, b) => String(b.measuredAt || '').localeCompare(String(a.measuredAt || '')))[0];
    const prefs = Array.from(new Set(records.map(r => r.clientPreferences).filter(Boolean))).slice(0, 3).join('；');
    const lines = [
        `【Source 31 合夥老師交接摘要｜零個資】`,
        `個案代碼：${clientId}（${tokenId}）`,
        `目前燈號：${client?.bodyLight || '—'} / ${client?.mindLight || '—'}`,
        latestUwms ? `最新 UWMS 指標：${latestUwms.instrumentName} D6=${latestUwms.d6} 分（${latestUwms.overallLight}）` : '最新 UWMS 指標：尚未登錄',
        `累計體驗：${records.length + unloggedOrders.length} 次（含 ${records.length} 筆課後交接紀錄）`,
        prefs ? `客戶偏好與留意事項：${spSanitizeText(prefs)}` : '客戶偏好與留意事項：暫無特別備註'
    ];
    if (records[0]) {
        lines.push(`最近一次課後：${records[0].serviceDate} ${records[0].serviceTitle}（${records[0].practitionerName}）`);
        if (records[0].nextGuidance) lines.push(`接棒引導建議：${spSanitizeText(records[0].nextGuidance)}`);
    }
    return spStripPii(lines.join('\n'));
};

window.copyClientHandoverSummary = async function(clientId) {
    const text = window.buildClientHandoverSummaryText(clientId);
    try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(text);
        } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
        }
    } catch (_) {}
    window.showToast('已複製去識別化交接摘要，可直接傳給合夥老師對接！', 'success');
};

window.prefillServiceFromOrder = function(orderId) {
    const order = (window.REFERRAL_ORDERS || []).find(o => o.id === orderId);
    if (!order) return;
    window.spFormExpanded = true;
    const form = document.getElementById('spQuickAddForm');
    if (form) form.classList.remove('hidden');

    const sel = document.getElementById('spCourseSelect');
    const customInput = document.getElementById('spCustomTitleInput');
    const customWrap = document.getElementById('spCustomTitleWrap');
    const orderHidden = document.getElementById('spOrderIdInput');
    if (orderHidden) orderHidden.value = order.id;

    if (sel && Array.from(sel.options).some(o => o.value === order.courseId)) {
        sel.value = order.courseId;
        if (customWrap) customWrap.classList.add('hidden');
    } else if (sel) {
        sel.value = 'CUSTOM';
        if (customWrap) customWrap.classList.remove('hidden');
        if (customInput) customInput.value = order.courseTitle || '';
    }
    document.getElementById('spObservationInput')?.focus();
    window.showToast(`已帶入工單 ${order.id}（${order.courseTitle}），請補寫課後觀察與引導建議！`, 'info');
};

window.saveClientServiceRecord = function(clientId) {
    spEnsureDefaults();
    const editId = (document.getElementById('spEditRecordIdInput')?.value || '').trim();
    const sel = document.getElementById('spCourseSelect');
    const courseVal = sel?.value || 'CUSTOM';
    const customTitle = (document.getElementById('spCustomTitleInput')?.value || '').trim();
    const serviceType = document.getElementById('spServiceType')?.value || 'course';
    const serviceDate = document.getElementById('spServiceDate')?.value || new Date().toISOString().slice(0, 10);
    const afterFeeling = document.getElementById('spAfterFeeling')?.value || 'green';
    const pracDef = spActivePractitionerDefaults();
    const practitionerName = spSanitizeText((document.getElementById('spPractitionerInput')?.value || '').trim() || pracDef.practitionerName);
    const clientPreferences = spSanitizeText(document.getElementById('spPreferencesInput')?.value || '');
    const postObservation = spSanitizeText(document.getElementById('spObservationInput')?.value || '');
    const nextGuidance = spSanitizeText(document.getElementById('spNextGuidanceInput')?.value || '');
    const orderId = (document.getElementById('spOrderIdInput')?.value || '').trim();

    let courseId = '';
    let serviceTitle = '';
    if (courseVal === 'CUSTOM') {
        serviceTitle = spSanitizeText(customTitle);
    } else {
        const found = (window.COURSES_DATABASE || []).find(c => c.id === courseVal);
        courseId = found?.id || courseVal;
        serviceTitle = spSanitizeText(found?.title || customTitle || '身心靈體驗服務');
    }

    if (!serviceTitle) {
        window.showToast('請選擇課程或填寫服務名稱！', 'warning');
        return false;
    }

    const client = (window.clientsData || []).find(c => c.id === clientId);
    let rec = null;
    if (editId) {
        rec = window.SERVICE_RECORDS.find(r => r.id === editId);
        if (rec) {
            rec.serviceType = serviceType;
            rec.courseId = courseId;
            rec.serviceTitle = serviceTitle;
            rec.serviceDate = serviceDate;
            rec.afterFeeling = afterFeeling;
            rec.practitionerName = practitionerName;
            rec.clientPreferences = clientPreferences;
            rec.postObservation = postObservation;
            rec.nextGuidance = nextGuidance;
            rec.orderId = orderId;
            rec.tags = [`#${spTypeLabel(serviceType)}`, afterFeeling === 'green' ? '#課後放鬆' : (afterFeeling === 'yellow' ? '#穩定觀察' : '#需溫和關注')];
        }
    }
    if (!rec) {
        rec = {
            id: `SRV-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 90 + 10)}`,
            tokenId: client?.tokenId || `Token_${clientId}`,
            clientCode: clientId,
            tenantId: pracDef.tenantId,
            tenantName: pracDef.tenantName,
            practitionerName,
            serviceType,
            courseId,
            serviceTitle,
            serviceDate,
            afterFeeling,
            clientPreferences,
            postObservation,
            nextGuidance,
            orderId,
            tags: [`#${spTypeLabel(serviceType)}`, afterFeeling === 'green' ? '#課後放鬆' : (afterFeeling === 'yellow' ? '#穩定觀察' : '#需溫和關注')]
        };
        window.SERVICE_RECORDS.unshift(rec);
        if (client && Array.isArray(client.timeline)) {
            const risk = afterFeeling === 'green' ? 30 : (afterFeeling === 'yellow' ? 52 : 75);
            client.timeline.push({
                date: serviceDate.slice(5, 10).replace('-', '/'),
                source: `課後紀錄 (${pracDef.tenantId})`,
                riskIndex: risk,
                note: `${serviceTitle}｜${postObservation || '已完成體驗與交接'}`
            });
        }
    }

    if (typeof window.crmCloudSaveServiceRecord === 'function') {
        window.crmCloudSaveServiceRecord(rec);
    }

    window.spFormExpanded = false;
    const editEl = document.getElementById('spEditRecordIdInput');
    if (editEl) editEl.value = '';
    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    if (window.CrmBus) {
        window.CrmBus.emit('services:changed', { id: rec.id, clientCode: clientId });
        window.CrmBus.emit('clients:changed', { source: 'service-passport' });
    } else {
        window.renderClientServicePassport(clientId);
    }
    window.showToast(editId ? `已更新【${serviceTitle}】課後交接紀錄！` : `已新增【${serviceTitle}】課後履歷，所有合夥老師皆可即時檢視引導！`, 'success');
    return true;
};

window.editClientServiceRecord = function(recordId) {
    spEnsureDefaults();
    const rec = window.SERVICE_RECORDS.find(r => r.id === recordId);
    if (!rec) return false;
    window.spFormExpanded = true;
    const form = document.getElementById('spQuickAddForm');
    if (form) form.classList.remove('hidden');

    const editEl = document.getElementById('spEditRecordIdInput');
    if (editEl) editEl.value = rec.id;
    const orderHidden = document.getElementById('spOrderIdInput');
    if (orderHidden) orderHidden.value = rec.orderId || '';
    const sel = document.getElementById('spCourseSelect');
    const customWrap = document.getElementById('spCustomTitleWrap');
    const customInput = document.getElementById('spCustomTitleInput');
    if (sel && rec.courseId && Array.from(sel.options).some(o => o.value === rec.courseId)) {
        sel.value = rec.courseId;
        if (customWrap) customWrap.classList.add('hidden');
    } else if (sel) {
        sel.value = 'CUSTOM';
        if (customWrap) customWrap.classList.remove('hidden');
        if (customInput) customInput.value = rec.serviceTitle || '';
    }
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    setVal('spServiceType', rec.serviceType || 'course');
    setVal('spServiceDate', rec.serviceDate || new Date().toISOString().slice(0, 10));
    setVal('spPractitionerInput', rec.practitionerName || '');
    setVal('spAfterFeeling', rec.afterFeeling || 'green');
    setVal('spPreferencesInput', rec.clientPreferences || '');
    setVal('spObservationInput', rec.postObservation || '');
    setVal('spNextGuidanceInput', rec.nextGuidance || '');
    window.showToast(`正在編輯課後紀錄【${rec.serviceTitle}】，修改後按儲存即可更新。`, 'info');
    return true;
};

window.deleteClientServiceRecord = function(recordId) {
    spEnsureDefaults();
    const target = window.SERVICE_RECORDS.find(r => r.id === recordId);
    if (!target) return false;
    window.SERVICE_RECORDS = window.SERVICE_RECORDS.filter(r => r.id !== recordId);
    if (typeof window.crmCloudDeleteServiceRecord === 'function') window.crmCloudDeleteServiceRecord(recordId);
    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    if (window.CrmBus) {
        window.CrmBus.emit('services:changed', { id: recordId, clientCode: target.clientCode, deleted: true });
    } else {
        window.renderClientServicePassport(target.clientCode);
    }
    window.showToast(`已刪除課後紀錄【${target.serviceTitle}】。`, 'info');
    return true;
};

window.renderClientServicePassport = function(clientId) {
    const container = document.getElementById('modalServicePassportSection');
    if (!container || !clientId) return;

    const { records, unloggedOrders } = spGetMergedClientData(clientId);
    const totalCount = records.length + unloggedOrders.length;
    const pracDef = spActivePractitionerDefaults();
    const today = new Date().toISOString().slice(0, 10);

    const latestUwms = (window.UNIFIED_ASSESSMENTS || [])
        .filter(a => a.clientCode === clientId)
        .sort((a, b) => String(b.measuredAt || '').localeCompare(String(a.measuredAt || '')))[0];

    const prefList = Array.from(new Set(
        records.flatMap(r => String(r.clientPreferences || '').split(/[、,，；;]/)).map(s => s.trim()).filter(Boolean)
    )).slice(0, 6);

    const courseOpts = (window.COURSES_DATABASE || [])
        .map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.title)}（${escapeHtml(c.provider)}）</option>`)
        .join('') + '<option value="CUSTOM">＋ 自訂一對一／客製服務</option>';

    const recordsHtml = records.map(r => {
        const feel = spFeelingMeta(r.afterFeeling);
        return `
            <div class="p-3 rounded-xl bg-white border border-[#EAE4DC] space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="px-2 py-0.5 rounded-md bg-[#F5F0FA] text-[#684E8A] text-[10px] font-black">${escapeHtml(spTypeLabel(r.serviceType))}</span>
                        <span class="font-extrabold text-xs text-[#3D3531]">${escapeHtml(r.serviceTitle)}</span>
                    </div>
                    <div class="flex items-center gap-1">
                        <span class="px-2 py-0.5 rounded-full border text-[10px] font-black ${feel.cls}">${feel.label}</span>
                        <button type="button" onclick="editClientServiceRecord('${escapeHtml(r.id)}')" class="px-1.5 py-0.5 bg-[#FAF8F5] border border-[#EAE4DC] hover:bg-[#F5F0FA] text-[#684E8A] text-[10px] font-bold rounded-md cursor-pointer" title="修改紀錄">✏️</button>
                        <button type="button" onclick="deleteClientServiceRecord('${escapeHtml(r.id)}')" class="px-1.5 py-0.5 bg-white border border-[#FFCDD2] hover:bg-[#FFEBEE] text-[#C62828] text-[10px] font-bold rounded-md cursor-pointer" title="刪除誤填">🗑️</button>
                    </div>
                </div>
                <div class="text-[11px] text-[#7C726A] flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>📅 ${escapeHtml(r.serviceDate)}</span>
                    <span>🏪 ${escapeHtml(r.tenantName)}</span>
                    <span>👤 ${escapeHtml(r.practitionerName)}</span>
                    ${r.orderId ? `<span class="font-mono text-[#684E8A]">單號 ${escapeHtml(r.orderId)}</span>` : ''}
                </div>
                ${r.clientPreferences ? `<p class="text-[11px] text-[#5A4F48]"><strong>偏好與留意：</strong>${escapeHtml(r.clientPreferences)}</p>` : ''}
                ${r.postObservation ? `<p class="text-[11px] text-[#3D3531]"><strong>課後觀察：</strong>${escapeHtml(r.postObservation)}</p>` : ''}
                ${r.nextGuidance ? `<div class="p-2 rounded-lg bg-[#E8F5E9]/70 border border-[#C8E6C9] text-[11px] text-[#1B5E20] font-bold">💡 給下一位合夥老師的引導建議：${escapeHtml(r.nextGuidance)}</div>` : ''}
            </div>
        `;
    }).join('');

    const unloggedHtml = unloggedOrders.map(o => `
        <div class="p-2.5 rounded-xl bg-[#FFF8E1]/70 border border-[#FFE082] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div>
                <span class="font-black text-[#8D4E00]">⏳ 待補交接：${escapeHtml(o.courseTitle)}</span>
                <span class="text-[#7C726A] ml-1">(${escapeHtml(o.toTenant)}｜${escapeHtml(o.status)})</span>
            </div>
            <button type="button" onclick="prefillServiceFromOrder('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-white border border-[#FFE082] hover:bg-[#FFF8E1] text-[#8D4E00] font-bold rounded-lg cursor-pointer whitespace-nowrap">✍️ 帶入補寫課後引導</button>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
                <div class="flex flex-wrap items-center gap-2">
                    <span class="text-xs font-extrabold text-[#684E8A]">🎓 跨合夥老師共享：上課與服務履歷（累計 ${totalCount} 次）</span>
                    ${latestUwms ? `<span class="px-2 py-0.5 rounded-full bg-white border border-[#DDD2EB] text-[10px] font-bold text-[#3D3531]">最新 ${escapeHtml(latestUwms.instrumentCode)} D6=${latestUwms.d6}</span>` : ''}
                </div>
                <p class="text-[10px] text-[#7C726A] mt-0.5">僅共享去識別化課程體驗、偏好與課後引導建議（不含姓名／電話／地址）</p>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                <button type="button" onclick="copyClientHandoverSummary('${escapeHtml(clientId)}')" class="px-2.5 py-1.5 bg-white hover:bg-[#F5F0FA] border border-[#DDD2EB] text-[#684E8A] text-[11px] font-bold rounded-xl cursor-pointer whitespace-nowrap">📋 複製交接摘要</button>
                <button type="button" onclick="toggleServicePassportForm()" class="px-2.5 py-1.5 bg-[#684E8A] hover:opacity-90 text-white text-[11px] font-bold rounded-xl cursor-pointer whitespace-nowrap">＋ 新增課後交接紀錄</button>
            </div>
        </div>

        ${prefList.length > 0 ? `<div class="flex flex-wrap items-center gap-1.5"><span class="text-[10px] font-extrabold text-[#7C726A]">⭐ 累積偏好：</span>${prefList.map(p => `<span class="px-2 py-0.5 rounded-full bg-white border border-[#EAE4DC] text-[10px] font-bold text-[#5A4F48]">${escapeHtml(p)}</span>`).join('')}</div>` : ''}

        <div id="spQuickAddForm" class="${window.spFormExpanded ? '' : 'hidden'} p-3.5 rounded-2xl bg-white border border-[#DDD2EB] space-y-2.5">
            <input type="hidden" id="spEditRecordIdInput" value="">
            <input type="hidden" id="spOrderIdInput" value="">
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <select id="spCourseSelect" onchange="onSpCourseSelectChange()" class="sm:col-span-6 bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#3D3531] min-w-0">${courseOpts}</select>
                <select id="spServiceType" class="sm:col-span-3 bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#3D3531]">
                    <option value="course">體驗課程</option>
                    <option value="one_on_one">一對一引導</option>
                    <option value="workshop">社區工作坊</option>
                    <option value="instrument_care">儀器檢測陪伴</option>
                </select>
                <input id="spServiceDate" type="date" value="${today}" class="sm:col-span-3 bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#3D3531]">
            </div>
            <div id="spCustomTitleWrap" class="hidden">
                <input id="spCustomTitleInput" type="text" placeholder="請輸入自訂課程或服務名稱（例：精油呼吸一對一陪伴）" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-3 py-1.5 text-xs font-bold text-[#3D3531]">
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input id="spPractitionerInput" type="text" value="${escapeHtml(pracDef.practitionerName)}" placeholder="執行引導師／老師名稱" class="bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#3D3531]">
                <select id="spAfterFeeling" class="bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#3D3531]">
                    <option value="green">🟢 課後明顯放鬆</option>
                    <option value="yellow">🟡 穩定觀察</option>
                    <option value="red">🔴 需溫和關注</option>
                </select>
            </div>
            <input id="spPreferencesInput" type="text" placeholder="客戶偏好與留意事項（例：喜歡頌缽、偏好低光與溫熱茶飲）" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-3 py-1.5 text-xs text-[#3D3531]">
            <textarea id="spObservationInput" rows="2" placeholder="課後身心狀態觀察（自動剝離電話/信箱/證號，非醫療生活化語彙）" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl p-2.5 text-xs text-[#3D3531]"></textarea>
            <textarea id="spNextGuidanceInput" rows="2" placeholder="💡 給下一位合夥老師的引導銜接建議" class="w-full bg-[#FAF8F5] border border-[#C8E6C9] rounded-xl p-2.5 text-xs text-[#1B5E20]"></textarea>
            <div class="flex justify-end gap-2">
                <button type="button" onclick="toggleServicePassportForm()" class="px-3 py-1.5 bg-[#FAF8F5] border border-[#EAE4DC] text-[#7C726A] text-xs font-bold rounded-xl cursor-pointer">取消</button>
                <button type="button" onclick="saveClientServiceRecord('${escapeHtml(clientId)}')" class="px-4 py-1.5 bg-[#2E7D32] text-white text-xs font-bold rounded-xl cursor-pointer">💾 儲存並共享給合夥老師</button>
            </div>
        </div>

        <div class="space-y-2 max-h-64 overflow-y-auto">
            ${unloggedHtml}
            ${recordsHtml || '<p class="text-[11px] text-[#8C827A] py-2">尚無課後服務紀錄，點擊上方「＋ 新增課後交接紀錄」即可建立。</p>'}
        </div>
    `;
};

if (window.CrmBus) {
    window.CrmBus.on('client:detail-opened', (p) => {
        window.spFormExpanded = false;
        if (p && p.clientId) window.renderClientServicePassport(p.clientId);
    });
    window.CrmBus.on('service:completed', (p) => {
        const order = p && p.order;
        if (!order || !order.clientId || !order.id) return;
        spEnsureDefaults();
        if (window.SERVICE_RECORDS.some(r => r.orderId === order.id)) return;
        const pracDef = spActivePractitionerDefaults();
        const matchTenant = String(order.toTenant || '').match(/^([A-Za-z0-9_-]+)/);
        const rec = {
            id: `SRV-ORD-${order.id}`,
            tokenId: order.tokenId || `Token_${order.clientId}`,
            clientCode: order.clientId,
            tenantId: matchTenant ? matchTenant[1] : pracDef.tenantId,
            tenantName: order.toTenant || pracDef.tenantName,
            practitionerName: pracDef.practitionerName,
            serviceType: 'course',
            courseId: order.courseId || '',
            serviceTitle: spSanitizeText(order.courseTitle || '跨據點體驗課程'),
            serviceDate: new Date().toISOString().slice(0, 10),
            afterFeeling: 'green',
            clientPreferences: '',
            postObservation: `由轉介工單 ${order.id} 完課自動建立，歡迎老師點擊詳情補寫課後觀察。`,
            nextGuidance: '',
            orderId: order.id,
            tags: ['#跨店完課', '#待補引導筆記']
        };
        window.SERVICE_RECORDS.unshift(rec);
        if (typeof window.crmCloudSaveServiceRecord === 'function') window.crmCloudSaveServiceRecord(rec);
        if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
        window.CrmBus.emit('services:changed', { id: rec.id, clientCode: order.clientId });
    });
    const refreshIfOpen = () => {
        const modal = document.getElementById('clientDetailModal');
        if (modal && !modal.classList.contains('hidden') && window.currentDetailClientId) {
            window.renderClientServicePassport(window.currentDetailClientId);
        }
    };
    window.CrmBus.on('services:changed', refreshIfOpen);
    window.CrmBus.on('cloud:synced', refreshIfOpen);
    window.CrmBus.on('orders:changed', refreshIfOpen);
}

window.CRM_MODULES = window.CRM_MODULES || {};
window.CRM_MODULES.servicePassport = true;
