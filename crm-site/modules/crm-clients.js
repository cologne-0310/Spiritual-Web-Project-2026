// 🧩 CRM 個案與五核心模組 (modules/crm-clients.js)
// ===== 五核心動力評估與打分控制器 =====
window.openEvalFiveCoreModal = function(clientId) {
    window.syncAllClientSelects();
    const modal = document.getElementById('evalFiveCoreModal');
    const select = document.getElementById('evalClientIdSelect');

    if (clientId && select) select.value = clientId;
    const targetId = select ? select.value : 'C001';
    window.loadFiveCoreForClient(targetId);

    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeEvalFiveCoreModal = function() {
    const modal = document.getElementById('evalFiveCoreModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.loadFiveCoreForClient = function(clientId) {
    const client = (window.clientsData || []).find(c => c.id === clientId) || (window.clientsData || [])[0];
    if (!client) return;
    const r = client.radar || { health: 80, wealth: 25, love: 85, family: 50, work: 15 };

    const map = [
        ['healthSlider', r.health],
        ['wealthSlider', r.wealth],
        ['loveSlider', r.love],
        ['familySlider', r.family],
        ['workSlider', r.work]
    ];
    map.forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
    });

    window.updateFiveCoreSliderUI();
};

window.updateFiveCoreSliderUI = function() {
    const h = parseInt(document.getElementById('healthSlider')?.value ?? 80, 10);
    const w = parseInt(document.getElementById('wealthSlider')?.value ?? 25, 10);
    const l = parseInt(document.getElementById('loveSlider')?.value ?? 85, 10);
    const f = parseInt(document.getElementById('familySlider')?.value ?? 50, 10);
    const k = parseInt(document.getElementById('workSlider')?.value ?? 15, 10);

    const pairs = [
        ['healthVal', 'healthBar', h],
        ['wealthVal', 'wealthBar', w],
        ['loveVal', 'loveBar', l],
        ['familyVal', 'familyBar', f],
        ['workVal', 'workBar', k]
    ];
    pairs.forEach(([vId, bId, val]) => {
        const vEl = document.getElementById(vId);
        const bEl = document.getElementById(bId);
        if (vEl) vEl.innerText = `${val}%`;
        if (bEl) bEl.style.width = `${val}%`;
    });

    const scores = [
        { name: '❤️ 身心活力', val: h },
        { name: '🪙 財富動力', val: w },
        { name: '🌸 感情動力', val: l },
        { name: '🏡 家庭動力', val: f },
        { name: '💼 事業動力', val: k }
    ].sort((a, b) => a.val - b.val);
    const minScore = scores[0];

    const warnEl = document.getElementById('evalAiWarningText');
    if (warnEl) {
        if (minScore.val < 30) {
            warnEl.innerText = `⚠️ 關注到【${minScore.name}】顯著偏低 (${minScore.val}%)，專家建議溫和引導舒壓與生活陪伴。`;
            warnEl.className = 'text-xs text-[#C62828] font-bold';
        } else if (minScore.val < 60) {
            warnEl.innerText = `🟡 關注到【${minScore.name}】待提升 (${minScore.val}%)，建議搭配相關非醫療身心靈活動加強平衡。`;
            warnEl.className = 'text-xs text-[#E65100] font-bold';
        } else {
            warnEl.innerText = '🟢 五核心動力比重均衡良好，失衡指數 < 15%。';
            warnEl.className = 'text-xs text-[#2E7D32] font-bold';
        }
    }
};

window.submitFiveCoreEval = function() {
    const select = document.getElementById('evalClientIdSelect');
    const clientId = select ? select.value : 'C001';

    const h = parseInt(document.getElementById('healthSlider')?.value ?? 80, 10);
    const w = parseInt(document.getElementById('wealthSlider')?.value ?? 25, 10);
    const l = parseInt(document.getElementById('loveSlider')?.value ?? 85, 10);
    const f = parseInt(document.getElementById('familySlider')?.value ?? 50, 10);
    const k = parseInt(document.getElementById('workSlider')?.value ?? 15, 10);

    const client = (window.clientsData || []).find(c => c.id === clientId);
    if (client) {
        client.radar = { health: h, wealth: w, love: l, family: f, work: k };
        rebuildClientPrescription(client);
    }

    window.saveAllToLocalStorage();
    window.renderClientTable();
    window.renderPractitionerReferralEarnings();
    window.renderIncentiveView();
    window.renderAnalyticsView();

    if (window.currentDetailClientId === clientId) {
        const detailModal = document.getElementById('clientDetailModal');
        if (detailModal && !detailModal.classList.contains('hidden')) {
            window.openClientDetailModal(clientId);
        }
    }

    window.showToast(`已更新個案 ${clientId} 五核心比重並重算身心靈對策！\n❤️身心活力:${h}% | 🪙財富:${w}% | 🌸感情:${l}% | 🏡家庭:${f}% | 💼事業:${k}%`, 'success');
    window.closeEvalFiveCoreModal();
};

// ===== 雙軌 4 大身心靈自評表系統 =====
const SURVEY_TEMPLATES = {
    bsrs: {
        title: '📋 BSRS-5 心情溫度計（情緒覺察自評）',
        subtitle: '請依近一週實際生活感受評分（0:完全沒有 ～ 4:非常明顯，僅作身心靈關懷參考）',
        reverseScore: false,
        labels: ['0分(無)', '1分(輕微)', '2分(中等)', '3分(明顯)', '4分(極強)'],
        questions: [
            '1. 感到心緒緊繃、坐立難安？',
            '2. 感到容易煩躁、心浮氣躁？',
            '3. 感到心情低潮、提不起勁？',
            '4. 對自己缺乏自信或感到落差？',
            '5. 夜間較難放鬆入睡或半夜易醒？'
        ]
    },
    eap: {
        title: '💼 EAP 職場身心靈平衡覺察自評',
        subtitle: '覺察近期職場節奏負荷、心緒疲憊與專注狀態（0:從未 ～ 4:總是）',
        reverseScore: false,
        labels: ['0分(從未)', '1分(偶爾)', '2分(有時)', '3分(經常)', '4分(總是)'],
        questions: [
            '1. 下班後仍覺得心神消耗、難以切換放鬆？',
            '2. 對日常工作任務感到缺乏動力與倦怠？',
            '3. 因步調緊湊而出現肩頸或太陽穴緊繃？',
            '4. 白天專注力較不易集中？',
            '5. 感到缺乏同儕支持或難以安心休憩？'
        ]
    },
    perception: {
        title: '🌸 身心靈體驗前後感受回饋問卷',
        subtitle: '記錄參與 432Hz/528Hz 音頻或活力伸展後的放鬆感受（分數越高代表舒緩越明顯）',
        reverseScore: true,
        labels: ['0分(無感)', '1分(略緩)', '2分(有感)', '3分(明顯)', '4分(極佳)'],
        questions: [
            '1. 體驗結束後，緊繃身體的舒緩放鬆程度？',
            '2. 呼吸節奏與內在安定感之提升程度？',
            '3. 當晚入睡速度與休憩深層感提升？',
            '4. 煩躁思緒與緊繃壓力的釋放程度？',
            '5. 對此非醫療舒壓體驗與引導師的整體滿意度？'
        ]
    },
    satisfaction: {
        title: '🌙 夜間休眠節奏自評表 (ISI 參考)',
        subtitle: '自我檢視近兩週夜間作息節奏（0:完全沒有 ～ 4:非常明顯）',
        reverseScore: false,
        labels: ['0分(無)', '1分(輕微)', '2分(中等)', '3分(明顯)', '4分(極強)'],
        questions: [
            '1. 躺床後需要較長時間才能放鬆入睡？',
            '2. 夜間半途易醒或醒來後不易再入睡？',
            '3. 清晨比預期過早醒來？',
            '4. 對目前夜間休憩品質的整體滿意度？',
            '5. 夜間休眠不足對隔日精神與專注的干擾？'
        ]
    }
};

window.openSurveyModal = function(surveyType) {
    window.syncAllClientSelects();
    const key = (surveyType === 'bsrs5') ? 'bsrs' : (surveyType === 'rx' ? 'perception' : (surveyType === 'isi' ? 'satisfaction' : surveyType));
    const tpl = SURVEY_TEMPLATES[key] || SURVEY_TEMPLATES.bsrs;
    window.currentSurveyType = SURVEY_TEMPLATES[key] ? key : 'bsrs';

    const modal = document.getElementById('surveyModal');
    const titleEl = document.getElementById('modalSurveyTitle');
    const subEl = document.getElementById('modalSurveySubtitle');
    const container = document.getElementById('surveyQuestionsContainer');

    if (titleEl) titleEl.innerText = tpl.title;
    if (subEl) subEl.innerText = tpl.subtitle;

    if (container) {
        container.innerHTML = tpl.questions.map((q, idx) => {
            const qNum = idx + 1;
            const defaultVal = tpl.reverseScore ? 3 : (idx === 0 ? 1 : 0);
            const radiosHtml = tpl.labels.map((lbl, val) => `
                <label class="cursor-pointer flex items-center space-x-1 bg-white px-2 py-1 rounded-lg border border-[#F0EBE1] hover:border-[#8C76A6]/50">
                    <input type="radio" name="q${qNum}" value="${val}" ${val === defaultVal ? 'checked' : ''} class="accent-[#8C76A6]">
                    <span>${lbl}</span>
                </label>
            `).join('');
            return `
                <div class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-2.5">
                    <p class="font-bold text-[#3D3531]">${q}</p>
                    <div class="flex flex-wrap items-center gap-2 text-[11px]">
                        ${radiosHtml}
                    </div>
                </div>
            `;
        }).join('');
    }

    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeSurveyModal = function() {
    const modal = document.getElementById('surveyModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitSurveyModal = function() {
    const consentEl = document.getElementById('surveyConsentCheck');
    if (consentEl && !consentEl.checked) {
        window.showToast('請先勾選「前置授權與免責確認」條款再提交量表！', 'warning');
        return;
    }

    const tpl = SURVEY_TEMPLATES[window.currentSurveyType] || SURVEY_TEMPLATES.bsrs;
    let totalScore = 0;
    for (let i = 1; i <= 5; i++) {
        const radios = document.getElementsByName(`q${i}`);
        for (const r of radios) {
            if (r.checked) {
                totalScore += parseInt(r.value || 0, 10);
                break;
            }
        }
    }

    let statusText = '';
    let suggestText = '';
    let newMindLight = '';
    let newBodyLight = '';
    let extraTag = '';

    if (tpl.reverseScore) {
        if (totalScore >= 14) {
            statusText = '🟢 體驗回饋極佳 (身心靈舒緩明顯)';
            suggestText = '個案身心回饋顯著好轉，可持續安排日常樂活交流課程。';
            newMindLight = '🟢 心:綠 (平靜穩定)';
            extraTag = '#體驗回饋佳';
        } else if (totalScore >= 8) {
            statusText = '🟡 穩步調養改善中';
            suggestText = '建議持續 2 週音頻靜心與芳療保養以鞏固放鬆效益。';
            newMindLight = '🟡 心:黃 (持續調養)';
        } else {
            statusText = '🔴 感受幅度有限 (需深化關懷)';
            suggestText = '建議啟動一對一引導師深度關懷並評估是否需對接外部專業資源。';
            newMindLight = '🔴 心:紅 (深度關懷)';
        }
    } else {
        if (totalScore >= 10) {
            statusText = '🔴 紅燈 (深度關懷・鎖定商業派單)';
            suggestText = '身心負荷指數偏高，已觸發紅燈資源隔離，請優先對接外部特約專業資源／長照 1966 轉介！';
            newBodyLight = '🔴 身:紅 (作息極需休息)';
            newMindLight = '🔴 心:紅 (心緒高度緊繃)';
            extraTag = window.currentSurveyType === 'satisfaction' ? '#狀態:夜眠淺眠' : '#狀態:心緒緊繃';
        } else if (totalScore >= 6) {
            statusText = '🟡 黃燈 (節奏微調・溫和陪伴)';
            suggestText = '建議每週安排兩次 432Hz 手盤音頻與樂齡草本茶席舒緩緊繃。';
            newMindLight = '🟡 心:黃 (步調微調)';
        } else {
            statusText = '🟢 綠燈 (身心靈和諧穩定)';
            suggestText = '建議維持當前規律作息與動態休閒活動。';
            newBodyLight = '🟢 身:綠 (活力順暢)';
            newMindLight = '🟢 心:綠 (平靜穩定)';
        }
    }

    const clientId = document.getElementById('surveyClientSelect')?.value || (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId);
    if (client) {
        if (newBodyLight) client.bodyLight = newBodyLight;
        if (newMindLight) client.mindLight = newMindLight;
        if (extraTag && !(client.tags || []).includes(extraTag)) {
            client.tags = client.tags || [];
            client.tags.push(extraTag);
        }
        const now = new Date();
        const stamp = now.toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
        const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
        const riskIndex = tpl.reverseScore ? Math.max(15, 100 - totalScore * 4) : Math.min(96, Math.round((totalScore / 20) * 100));
        const tlEntry = {
            date: dateStr,
            source: tpl.title.replace(/^[^\u4e00-\u9fa5A-Za-z0-9]+/, '').slice(0, 14),
            riskIndex,
            nervousness: Math.min(95, Math.round(riskIndex * 0.92)),
            sadness: Math.min(90, Math.round(riskIndex * 0.68)),
            anger: Math.min(85, Math.round(riskIndex * 0.45)),
            bodyLevel: (client.bodyLight || '').includes('🔴') ? 'red' : ((client.bodyLight || '').includes('🟡') ? 'yellow' : 'green'),
            mindLevel: (client.mindLight || '').includes('🔴') ? 'red' : ((client.mindLight || '').includes('🟡') ? 'yellow' : 'green'),
            note: `${tpl.title} 總分 ${totalScore}/20 (${statusText})`,
            recommendedAction: suggestText
        };
        client.timeline = Array.isArray(client.timeline) ? client.timeline : [];
        client.timeline.push(tlEntry);
        client.history = `[${stamp} ${tpl.title}] 總分 ${totalScore}/20 分 (${statusText})。\n` + (client.history || '');
        rebuildClientPrescription(client);

        if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(client);
        if (typeof window.crmCloudAppendTimeline === 'function') window.crmCloudAppendTimeline(client.tokenId || `Token_${client.id}`, client.tenantId, tlEntry);
    }

    window.saveAllToLocalStorage();
    window.renderClientTable();
    window.renderAnalyticsView();
    if (window.CrmBus) {
        window.CrmBus.emit('survey:submitted', {
            clientId,
            surveyType: window.currentSurveyType,
            surveyTitle: tpl.title,
            totalScore,
            reverseScore: Boolean(tpl.reverseScore),
            extraTag
        });
    }

    const toastType = statusText.includes('🔴') ? 'warning' : 'success';
    window.showToast(`${clientId || ''} 問卷完成（總分 ${totalScore}/20）：${statusText}\n${suggestText}`, toastType, 5000);
    window.closeSurveyModal();
};

// ===== 個案篩選、搜尋與表格渲染 =====
window.filterClientByTag = function(tag) {
    window.currentTagFilter = tag || 'ALL';

    const labelEl = document.getElementById('activeTagLabel');
    if (labelEl) {
        labelEl.innerText = window.currentTagFilter === 'ALL' ? '顯示: 全部個案' : `篩選標籤: #${window.currentTagFilter}`;
    }

    const group = document.getElementById('tagFilterGroup');
    if (group) {
        group.querySelectorAll('button[data-tag]').forEach(btn => {
            const isMatch = btn.getAttribute('data-tag') === window.currentTagFilter;
            if (isMatch) {
                btn.className = 'px-3 py-1.5 bg-gradient-to-r from-[#C97A75] to-[#8C76A6] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer';
            } else {
                btn.className = 'px-3 py-1.5 bg-[#FAF8F5] border border-[#EAE4DC] hover:bg-[#F0EBE1] text-[#6B615B] font-bold text-xs rounded-xl transition-all cursor-pointer';
            }
        });
    }

    window.renderClientTable();
};

window.handleSearchSort = function() {
    window.renderClientTable();
};


window.renderClientTable = function() {
    window.updateCrmKpis();
    const body = document.getElementById('crmTableBody');
    if (!body) return;
    body.innerHTML = '';

    let list = [...(window.clientsData || [])];

    if (window.currentTagFilter && window.currentTagFilter !== 'ALL') {
        list = list.filter(c => (c.tags || []).some(t => t.includes(window.currentTagFilter)));
    }

    const searchQuery = (document.getElementById('crmSearchInput')?.value || '').trim().toLowerCase();
    if (searchQuery) {
        list = list.filter(c => {
            const localId = window.CrmLocalVault?.getIdentity?.(c.tokenId, c.id);
            const haystack = [
                c.id, c.tokenId, c.tenantId, c.tenantName, c.gender, c.ageGroup, c.region,
                c.bodyLight, c.mindLight, c.history, ...(c.tags || []),
                localId?.realName || '', localId?.phone || '', localId?.lineName || ''
            ].join(' ').toLowerCase();
            return haystack.includes(searchQuery);
        });
    }

    const sortMode = document.getElementById('crmSortSelect')?.value || 'default';
    if (sortMode === 'risk') {
        list.sort((a, b) => getRiskWeight(b) - getRiskWeight(a));
    } else if (sortMode === 'health_asc') {
        list.sort((a, b) => (a.radar?.health ?? 0) - (b.radar?.health ?? 0));
    }

    if (list.length === 0) {
        body.innerHTML = `
            <tr>
                <td colspan="5" class="py-10 text-center space-y-3">
                    <p class="text-sm font-bold text-[#8C827A]">🔍 找不到符合條件的個案資料</p>
                    <button onclick="document.getElementById('crmSearchInput').value=''; filterClientByTag('ALL');" class="px-4 py-1.5 bg-[#FAF8F5] border border-[#F0EBE1] hover:bg-[#F0EBE1] text-[#3D3531] text-xs font-bold rounded-xl cursor-pointer">
                        🔄 清除搜尋與標籤篩選
                    </button>
                </td>
            </tr>
        `;
        return;
    }

    const currTenant = window.currentTenantId || 'HQ';

    list.forEach(c => {
        const isMyTenant = (currTenant === 'HQ' || c.tenantId === currTenant);

        let tenantBadge = `<span class="px-1.5 py-0.5 bg-[#8C827A] text-white rounded text-[10px] font-black whitespace-nowrap">${escapeHtml(c.tenantName || c.tenantId)}</span>`;
        if (c.tenantId === 'B1') tenantBadge = '<span class="px-1.5 py-0.5 bg-[#8C76A6] text-white rounded text-[10px] font-black whitespace-nowrap">B1 源點</span>';
        else if (c.tenantId === 'B2') tenantBadge = '<span class="px-1.5 py-0.5 bg-[#D99B4E] text-white rounded text-[10px] font-black whitespace-nowrap">B2 暖光苑</span>';
        else if (c.tenantId === 'B3') tenantBadge = '<span class="px-1.5 py-0.5 bg-[#2E7D32] text-white rounded text-[10px] font-black whitespace-nowrap">B3 綠野</span>';

        const rowBgClass = isMyTenant ? 'bg-white hover:bg-[#FAF8F5]' : 'bg-[#FAF8F5]/65 hover:bg-[#FAF8F5] opacity-90';

        const tagsHtml = (c.tags || []).map(t => {
            let bgClass = 'bg-[#FAF8F5] text-[#8C76A6] border-[#EAE4DC]';
            if (t.includes('紅') || t.includes('淺眠') || t.includes('緊繃') || t.includes('保養') || t.includes('失眠') || t.includes('焦慮') || t.includes('退化')) bgClass = 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]';
            else if (t.includes('生活') || t.includes('習慣') || t.includes('回饋佳') || t.includes('成效佳')) bgClass = 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]';
            const cleanTag = t.replace('#', '');
            return `<span onclick="event.stopPropagation(); filterClientByTag('${escapeHtml(cleanTag)}')" class="crm-tag-pill whitespace-nowrap inline-flex items-center px-2.5 py-1 border rounded-lg text-[11px] font-bold cursor-pointer hover:opacity-80 transition-all ${bgClass}">${escapeHtml(t)}</span>`;
        }).join('');

        const svgRadar = window.buildPreciseSvgRadar(c.radar);
        const simpleMeta = `${escapeHtml(c.gender)} · ${escapeHtml(c.ageGroup)} · ${escapeHtml(c.region)}`;
        const servicePill = typeof window.getClientServiceBadgeHtml === 'function' ? window.getClientServiceBadgeHtml(c.id) : '';
        const localIdentity = window.CrmLocalVault?.getIdentity?.(c.tokenId, c.id);
        const localNamePill = localIdentity?.realName
            ? `<span class="px-1.5 py-0.5 bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] rounded text-[10px] font-extrabold whitespace-nowrap" title="僅存本機記憶體，未上傳中央">🔓 ${escapeHtml(localIdentity.realName)}</span>`
            : '';
        const isRedClient = getLightLevel(c) === 'red';
        const redLockPill = isRedClient
            ? `<span class="px-2 py-0.5 bg-[#C62828] text-white rounded-md block text-center text-[10px] font-black whitespace-nowrap">🔒 外部專業轉介優先</span>`
            : '';

        body.innerHTML += `
            <tr class="${rowBgClass} transition-all cursor-pointer border-b border-[#F0EBE1]" onclick="openClientDetailModal('${escapeHtml(c.id)}')">
                <td class="py-3 px-4">
                    <div class="flex items-center space-x-1.5 whitespace-nowrap">
                        <span class="font-black text-[#3D3531] text-sm">${escapeHtml(c.id)}</span>
                        ${tenantBadge}
                        ${localNamePill}
                    </div>
                    <div class="text-[11px] text-[#7C726A] font-semibold mt-1 whitespace-nowrap">
                        ${simpleMeta}
                    </div>
                    ${servicePill}
                </td>
                <td class="py-3 px-4 font-bold text-xs">
                    <div class="space-y-1.5 min-w-[140px]">
                        <span class="px-2.5 py-0.5 ${getLightBadgeClass(c.bodyLight)} rounded-md block text-center whitespace-nowrap">${escapeHtml(c.bodyLight)}</span>
                        <span class="px-2.5 py-0.5 ${getLightBadgeClass(c.mindLight)} rounded-md block text-center whitespace-nowrap">${escapeHtml(c.mindLight)}</span>
                        ${redLockPill}
                    </div>
                </td>
                <td class="py-3 px-4 text-center">
                    ${svgRadar}
                </td>
                <td class="py-3 px-4">
                    <div class="flex flex-wrap gap-1.5">${tagsHtml}</div>
                </td>
                <td class="py-3 px-4 text-right whitespace-nowrap" onclick="event.stopPropagation()">
                    <button onclick="openClientDetailModal('${escapeHtml(c.id)}')" class="px-3 py-2 bg-gradient-to-r from-[#8C827A] to-[#8C76A6] text-white font-bold rounded-xl text-xs shadow-xs hover:opacity-90 transition-all cursor-pointer whitespace-nowrap">
                        📋 詳情與歷程
                    </button>
                </td>
            </tr>
        `;
    });
};

// ===== 個人歷史身心波動折線圖渲染器 =====
window.renderClientTrendChart = function(client) {
    const canvas = document.getElementById('clientTrendLineChart');
    const metaEl = document.getElementById('modalTrendMetaText');
    const listEl = document.getElementById('modalTimelineList');
    if (!client) return;

    const timeline = Array.isArray(client.timeline) && client.timeline.length > 0
        ? client.timeline
        : [{
            date: '近期',
            source: '基線建檔',
            riskIndex: getLightLevel(client) === 'red' ? 80 : (getLightLevel(client) === 'yellow' ? 50 : 22),
            nervousness: 45,
            sadness: 30,
            anger: 20,
            note: '初階身心狀態建檔',
            recommendedAction: '持續追蹤'
        }];

    if (metaEl) {
        metaEl.innerText = `共 ${timeline.length} 筆去識別化時序紀錄 (${client.tokenId || `Token_${client.id}`})`;
    }

    if (listEl) {
        listEl.innerHTML = [...timeline].reverse().slice(0, 5).map(item => `
            <div class="p-2 rounded-xl bg-white border border-[#F0EBE1] flex flex-wrap items-center justify-between gap-2">
                <div class="min-w-0">
                    <span class="font-extrabold text-[#8C76A6] mr-1.5">[${escapeHtml(item.date)}] ${escapeHtml(item.source)}</span>
                    <span class="text-[#3D3531]">${escapeHtml(item.note || '')}</span>
                </div>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${item.riskIndex >= 75 ? 'bg-[#FFEBEE] text-[#C62828]' : (item.riskIndex >= 35 ? 'bg-[#FFF8E1] text-[#E65100]' : 'bg-[#E8F5E9] text-[#2E7D32]')}">
                    負荷 ${item.riskIndex}%
                </span>
            </div>
        `).join('');
    }

    if (!canvas || typeof window.Chart === 'undefined') return;
    if (window.clientTrendChartInstance) {
        window.clientTrendChartInstance.destroy();
    }

    window.clientTrendChartInstance = new window.Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
            labels: timeline.map(t => `${t.date}`),
            datasets: [
                {
                    label: '綜合身心負荷指數 (%)',
                    data: timeline.map(t => t.riskIndex),
                    borderColor: '#D86979',
                    backgroundColor: 'rgba(216, 105, 121, 0.14)',
                    fill: true,
                    tension: 0.32,
                    borderWidth: 2.5,
                    pointRadius: 3.5
                },
                {
                    label: '心緒緊繃度',
                    data: timeline.map(t => t.nervousness),
                    borderColor: '#D99B4E',
                    tension: 0.32,
                    borderWidth: 2,
                    pointRadius: 3
                },
                {
                    label: '情緒低潮度',
                    data: timeline.map(t => t.sadness),
                    borderColor: '#8C76A6',
                    tension: 0.32,
                    borderWidth: 2,
                    borderDash: [4, 3],
                    pointRadius: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { min: 0, max: 100, ticks: { stepSize: 25, font: { size: 10 } } },
                x: { ticks: { font: { size: 10 } }, grid: { display: false } }
            },
            plugins: {
                legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } }
            }
        }
    });
};

window.saveModalPrivateIdentity = async function(tokenId, tenantId) {
    const realName = (document.getElementById('piiRealNameInput')?.value || '').trim();
    const phone = (document.getElementById('piiPhoneInput')?.value || '').trim();
    const notes = (document.getElementById('piiNotesInput')?.value || '').trim();
    if (typeof window.crmCloudSavePrivateIdentity !== 'function') return;

    const res = await window.crmCloudSavePrivateIdentity(tokenId, tenantId, {
        real_name: realName,
        phone,
        private_notes: notes
    });
    if (res && res.ok) {
        window.showToast(`已加密保存【${tokenId}】B 端據點私有個資（未傳送至中央中轉池）。`, 'success');
    } else {
        window.showToast(`私有個資儲存未授權或失敗：${res?.reason || '請先登入據點帳號'}`, 'warning');
    }
};

// ===== 個案詳情與新增個案 =====
window.openClientDetailModal = function(clientId) {
    window.currentDetailClientId = clientId;
    const modal = document.getElementById('clientDetailModal');
    const title = document.getElementById('modalClientTitle');
    const sub = document.getElementById('modalClientSub');
    const avatar = document.getElementById('modalAvatar');
    const tagsContainer = document.getElementById('modalTagsContainer');
    const historyText = document.getElementById('modalClientHistoryText');
    const aiContainer = document.getElementById('modalAiPrescriptionText');
    const redBanner = document.getElementById('modalRedLockBanner');
    const medBtn = document.getElementById('modalMedicalReferralBtn');
    const pushBtn = document.getElementById('modalPushLineBtn');
    const piiBadge = document.getElementById('modalPrivatePiiBadge');
    const piiContent = document.getElementById('modalPrivatePiiContent');

    const client = (window.clientsData || []).find(c => c.id === clientId) || window.clientsData[0];
    if (!client) return;
    if (!client.aiPrescription) rebuildClientPrescription(client);
    const r = client.radar || { health: 80, wealth: 25, love: 85, family: 50, work: 15 };
    const tokenId = client.tokenId || `Token_${client.id}`;
    const isRed = getLightLevel(client) === 'red' || Boolean(client.isRedLocked);

    if (title) title.innerText = `個案 ${client.id} (${client.gender} | ${client.ageGroup} | ${client.region}) [${client.tenantName || '據點'}]`;
    if (sub) sub.innerText = `去識別化識別碼: ${tokenId} | 所屬據點: ${client.tenantName || '全台'} | 燈號: ${client.bodyLight} / ${client.mindLight}`;
    if (avatar) avatar.innerText = client.id;

    // 紅燈權責隔離管制
    if (redBanner) {
        redBanner.classList.toggle('hidden', !isRed);
    }
    if (medBtn) {
        medBtn.classList.toggle('hidden', !isRed);
    }
    if (pushBtn) {
        if (isRed) {
            pushBtn.disabled = true;
            pushBtn.classList.add('red-lock-btn-disabled');
            pushBtn.innerText = '🔒 紅燈個案已鎖定一般活動推送';
        } else {
            pushBtn.disabled = false;
            pushBtn.classList.remove('red-lock-btn-disabled');
            pushBtn.innerText = 'LINE OA 活動對策推送 ➔';
        }
    }

    // 第 2 層：私有個資隔離卡讀取（優先讀取老師本機零知識對照庫）
    if (piiBadge && piiContent) {
        const localIdentity = window.CrmLocalVault?.getIdentity?.(tokenId, client.id);
        if (localIdentity) {
            piiBadge.innerText = '🔐 本機零敏資對照已掛載（0 位元組上傳中央）';
            piiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20]';
            piiContent.innerHTML = `
                <div class="space-y-2">
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div class="p-2.5 rounded-xl bg-white border border-[#C8E6C9]">
                            <span class="text-[10px] font-bold text-[#7C726A] block">真實姓名（本機顯示）</span>
                            <strong class="text-xs text-[#1B5E20]">${escapeHtml(localIdentity.realName || '—')}</strong>
                        </div>
                        <div class="p-2.5 rounded-xl bg-white border border-[#C8E6C9]">
                            <span class="text-[10px] font-bold text-[#7C726A] block">聯絡電話（本機顯示）</span>
                            <strong class="text-xs text-[#3D3531]">${escapeHtml(localIdentity.phone || '—')}</strong>
                        </div>
                        <div class="p-2.5 rounded-xl bg-white border border-[#C8E6C9]">
                            <span class="text-[10px] font-bold text-[#7C726A] block">LINE 暱稱（本機顯示）</span>
                            <strong class="text-xs text-[#3D3531]">${escapeHtml(localIdentity.lineName || '—')}</strong>
                        </div>
                    </div>
                    <div class="p-2.5 rounded-xl bg-white border border-[#EAE4DC] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div class="text-[11px] text-[#3D3531]">
                            <span class="font-bold text-[#7C726A]">老師私密關懷備忘：</span>${escapeHtml(localIdentity.privateNotes || '（尚未填寫備忘）')}
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" onclick="openLocalVaultModal()" class="px-2.5 py-1 bg-[#FAF8F5] border border-[#EAE4DC] hover:bg-[#F0EBE1] text-[#3D3531] text-[10px] font-bold rounded-lg cursor-pointer">🔄 切換對照檔</button>
                            <button type="button" onclick="handleClearLocalVault()" class="px-2.5 py-1 bg-white border border-[#FFCDD2] hover:bg-[#FFEBEE] text-[#C62828] text-[10px] font-bold rounded-lg cursor-pointer">🧹 清除</button>
                        </div>
                    </div>
                </div>
            `;
        } else if (!window.crmAuthState?.isAuthenticated) {
            piiBadge.innerText = '🔒 未登入僅顯示去識別化 Token';
            piiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#EAE4DC] text-[#8C827A]';
            piiContent.innerHTML = `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p class="text-[11px] text-[#7C726A] leading-relaxed">
                        目前以去識別化 <code class="font-mono text-[#8C76A6]">${escapeHtml(tokenId)}</code> 檢視。您可掛載老師私人試算表 CSV（0 位元組上傳中央），或授權登入讀取據點 RLS 隔離庫。
                    </p>
                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                        <button type="button" onclick="openLocalVaultModal()" class="px-3 py-1.5 bg-[#E8F5E9] hover:bg-[#C8E6C9]/60 border border-[#C8E6C9] text-[#1B5E20] font-bold rounded-xl cursor-pointer">
                            📂 掛載老師本機 CSV 對照表
                        </button>
                        <button type="button" onclick="crmSignInGoogle()" class="px-3 py-1.5 bg-white hover:bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531] font-bold rounded-xl cursor-pointer">
                            🔐 Google 登入解鎖據點庫
                        </button>
                    </div>
                </div>
            `;
        } else {
            piiBadge.innerText = '🔓 讀取 B 端私有隔離庫...';
            piiContent.innerHTML = '<p class="text-[11px] text-[#8C76A6] font-bold">正在驗證據點 RLS 權限並讀取加密資料...</p>';
            if (typeof window.crmCloudLoadPrivateIdentity === 'function') {
                window.crmCloudLoadPrivateIdentity(tokenId).then(res => {
                    if (res.authorized && res.data) {
                        piiBadge.innerText = `✅ 已解鎖 (${client.tenantId} 據點專屬)`;
                        piiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32]';
                        piiContent.innerHTML = `
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input id="piiRealNameInput" type="text" value="${escapeHtml(res.data.real_name || '')}" placeholder="真實姓名" class="voice-card-input">
                                <input id="piiPhoneInput" type="text" value="${escapeHtml(res.data.phone || '')}" placeholder="聯絡電話" class="voice-card-input">
                            </div>
                            <div class="flex flex-col sm:flex-row gap-2 mt-2">
                                <input id="piiNotesInput" type="text" value="${escapeHtml(res.data.private_notes || '')}" placeholder="B 端私有家屬/照護備忘" class="voice-card-input flex-1">
                                <button type="button" onclick="saveModalPrivateIdentity('${escapeHtml(tokenId)}', '${escapeHtml(client.tenantId)}')" class="px-3 py-1.5 bg-[#2E7D32] text-white font-bold rounded-xl shrink-0 cursor-pointer">💾 更新私有檔案</button>
                            </div>
                        `;
                    } else if (res.authorized) {
                        piiBadge.innerText = `🆕 尚未建置私有檔案 (${client.tenantId})`;
                        piiContent.innerHTML = `
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input id="piiRealNameInput" type="text" value="" placeholder="真實姓名 (僅存 B 端隔離庫)" class="voice-card-input">
                                <input id="piiPhoneInput" type="text" value="" placeholder="聯絡電話" class="voice-card-input">
                            </div>
                            <div class="flex flex-col sm:flex-row gap-2 mt-2">
                                <input id="piiNotesInput" type="text" value="" placeholder="B 端私有備忘" class="voice-card-input flex-1">
                                <button type="button" onclick="saveModalPrivateIdentity('${escapeHtml(tokenId)}', '${escapeHtml(client.tenantId)}')" class="px-3 py-1.5 bg-[#2E7D32] text-white font-bold rounded-xl shrink-0 cursor-pointer">💾 建立私有檔案</button>
                            </div>
                            <div class="pt-2 flex justify-end">
                                <button type="button" onclick="openLocalVaultModal()" class="text-[11px] font-bold text-[#8C76A6] underline cursor-pointer">📂 改為掛載老師本機 CSV 對照表（不上傳雲端）</button>
                            </div>
                        `;
                    } else {
                        piiBadge.innerText = '🚫 非所屬授權據點 (RLS 攔截)';
                        piiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828]';
                        piiContent.innerHTML = `<p class="text-[11px] text-[#C62828] font-bold">您的帳號權限僅可存取對應據點，跨據點個案僅呈現去識別化軟標籤與燈號。</p>`;
                    }
                });
            }
        }
    }

    if (tagsContainer) {
        tagsContainer.innerHTML = (client.tags || []).map(t => {
            let bgClass = 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]';
            if (t.includes('紅') || t.includes('淺眠') || t.includes('緊繃') || t.includes('保養') || t.includes('失眠') || t.includes('焦慮') || t.includes('退化')) bgClass = 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]';
            else if (t.includes('興趣') || t.includes('音頻') || t.includes('靜心') || t.includes('音療') || t.includes('茶席')) bgClass = 'bg-[#F3E5F5] text-[#7B1FA2] border-[#E1BEE7]';
            return `<span class="px-3 py-1 ${bgClass} border rounded-xl text-xs font-bold">${escapeHtml(t.replace('#', ''))}</span>`;
        }).join(' ');
    }

    if (historyText) historyText.innerText = client.history || '尚無生活感受紀錄。';

    if (aiContainer && client.aiPrescription) {
        const ai = client.aiPrescription;
        aiContainer.innerHTML = `
            <div class="p-4 rounded-2xl bg-white border border-[#F0EBE1] space-y-2.5 mb-3">
                <div class="flex items-center justify-between">
                    <span class="text-xs font-extrabold text-[#3D3531]">五核心人生動力比重 (評估進度條)：</span>
                    <button onclick="openEvalFiveCoreModal('${escapeHtml(client.id)}')" class="px-2.5 py-0.5 bg-[#8C76A6] text-white rounded text-[10px] font-bold hover:opacity-90 cursor-pointer">✏️ 重新打分評估</button>
                </div>
                <div class="space-y-1.5 text-xs font-bold">
                    <div class="flex items-center space-x-2">
                        <span class="w-16 shrink-0 text-[#D86979]">❤️ 身心活力</span>
                        <div class="w-full bg-[#FAF8F5] h-2.5 rounded-full overflow-hidden border border-[#F0EBE1]"><div class="h-full bg-[#D86979] rounded-full" style="width: ${r.health}%;"></div></div>
                        <span class="w-10 text-right text-[#D86979] font-black">${r.health}%</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="w-16 shrink-0 text-[#D99B4E]">🪙 財富動力</span>
                        <div class="w-full bg-[#FAF8F5] h-2.5 rounded-full overflow-hidden border border-[#F0EBE1]"><div class="h-full bg-[#D99B4E] rounded-full" style="width: ${r.wealth}%;"></div></div>
                        <span class="w-10 text-right text-[#D99B4E] font-black">${r.wealth}%</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="w-16 shrink-0 text-[#8C76A6]">🌸 感情動力</span>
                        <div class="w-full bg-[#FAF8F5] h-2.5 rounded-full overflow-hidden border border-[#F0EBE1]"><div class="h-full bg-[#8C76A6] rounded-full" style="width: ${r.love}%;"></div></div>
                        <span class="w-10 text-right text-[#8C76A6] font-black">${r.love}%</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="w-16 shrink-0 text-[#2E7D32]">🏡 家庭動力</span>
                        <div class="w-full bg-[#FAF8F5] h-2.5 rounded-full overflow-hidden border border-[#F0EBE1]"><div class="h-full bg-[#2E7D32] rounded-full" style="width: ${r.family}%;"></div></div>
                        <span class="w-10 text-right text-[#2E7D32] font-black">${r.family}%</span>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="w-16 shrink-0 text-[#3D3531]">💼 事業動力</span>
                        <div class="w-full bg-[#FAF8F5] h-2.5 rounded-full overflow-hidden border border-[#F0EBE1]"><div class="h-full bg-[#3D3531] rounded-full" style="width: ${r.work}%;"></div></div>
                        <span class="w-10 text-right text-[#3D3531] font-black">${r.work}%</span>
                    </div>
                </div>
            </div>

            <div>
                <p class="font-bold text-[#3D3531]">=== 【1】身心靈平衡燈號彙整 (生活自我檢視，非醫療判讀) ===</p>
                <p>綜合燈號參考：<span class="font-bold">${escapeHtml(ai.light)}</span></p>
                <p class="text-[#7C726A]">狀態解析：${escapeHtml(ai.lightDesc)}</p>
            </div>
            <div>
                <p class="font-bold text-[#3D3531]">=== 【2】解耦式引導師身心靈體驗與關懷建議 ===</p>
                <p class="whitespace-pre-line">${escapeHtml(ai.therapy)}</p>
            </div>
            <div>
                <p class="font-bold text-[#3D3531]">=== 【3】五核心動力弱項分析 ===</p>
                <p class="whitespace-pre-line">${escapeHtml(ai.brain)}</p>
            </div>
        `;
    }

    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
        if (window.CrmBus) window.CrmBus.emit('client:detail-opened', { clientId: client.id });
        setTimeout(() => window.renderClientTrendChart(client), 30);
    }
};

window.closeClientDetailModal = function() {
    const modal = document.getElementById('clientDetailModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.pushLinePrescriptionToClient = function() {
    const client = (window.clientsData || []).find(c => c.id === window.currentDetailClientId);
    if (client && (getLightLevel(client) === 'red' || client.isRedLocked)) {
        window.showToast('🔴 此會員目前屬於紅燈深度關懷隔離對象，已暫停商業體驗推薦，請啟動外部專業／長照轉介！', 'warning');
        return;
    }
    const label = client ? `${client.id} (${client.gender}/${client.region})` : '目標會員';
    window.showToast(`已成功將 AI 身心靈對策與推薦體驗活動推送至【${label}】的 LINE OA！`, 'success');
};

window.openMedicalReferralModal = function(clientId) {
    const targetId = clientId || window.currentDetailClientId || (window.clientsData[0] && window.clientsData[0].id);
    window.currentDetailClientId = targetId;
    const client = (window.clientsData || []).find(c => c.id === targetId) || window.clientsData[0];
    if (!client) return;

    const labelEl = document.getElementById('medRefClientLabel');
    const reasonEl = document.getElementById('medRefReasonInput');
    if (labelEl) labelEl.innerText = `${client.id} (${client.tokenId || `Token_${client.id}`}) · ${client.tenantName || client.tenantId}`;
    if (reasonEl) {
        reasonEl.value = `${client.bodyLight} / ${client.mindLight}。依《醫師法》邊界防線鎖定一般商業活動，轉介特約醫療或長照體系進行專業評估。`;
    }

    const modal = document.getElementById('medicalReferralModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeMedicalReferralModal = function() {
    const modal = document.getElementById('medicalReferralModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitMedicalReferral = function() {
    const client = (window.clientsData || []).find(c => c.id === window.currentDetailClientId) || window.clientsData[0];
    if (!client) return;

    const refType = document.getElementById('medRefTypeSelect')?.value || '外部特約醫療與專業諮詢轉介';
    const institution = (document.getElementById('medRefInstitutionInput')?.value || '').trim() || '特約外部專業合作機構';
    const reason = (document.getElementById('medRefReasonInput')?.value || '').trim() || '紅燈深度關懷外部資源轉介';

    const refId = `MED-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String((window.MEDICAL_REFERRALS || []).length + 1).padStart(3, '0')}`;
    const tokenId = client.tokenId || `Token_${client.id}`;
    const record = {
        id: refId,
        token_id: tokenId,
        tenant_id: client.tenantId || 'B1',
        target_institution: institution,
        referral_type: refType,
        reason,
        status: '已轉介追蹤中',
        created_by: window.crmAuthState?.email || 'sandbox-practitioner'
    };

    if (!window.MEDICAL_REFERRALS) window.MEDICAL_REFERRALS = [];
    window.MEDICAL_REFERRALS.unshift(record);

    const now = new Date();
    const stamp = now.toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const tlEntry = {
        date: dateStr,
        source: '外部專業/長照資源轉介',
        riskIndex: 78,
        nervousness: 70,
        sadness: 52,
        anger: 30,
        bodyLevel: 'red',
        mindLevel: 'red',
        note: `成立轉介單 ${refId} ➔ ${institution} (${refType})`,
        recommendedAction: `${refType}：${institution}`
    };

    client.timeline = Array.isArray(client.timeline) ? client.timeline : [];
    client.timeline.push(tlEntry);
    client.history = `[${stamp} 外部轉介 ${refId}] ${refType} ➔ ${institution}｜${reason}\n` + (client.history || '');
    window.MATCHING_LOGS.unshift(`[${stamp}] [紅燈外部資源轉介] ${client.id} (${tokenId}) 已暫停商業體驗並成立外部轉介單 ${refId} ➔ ${institution}。`);

    if (typeof window.crmCloudSaveMedicalReferral === 'function') window.crmCloudSaveMedicalReferral(record);
    if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(client);
    if (typeof window.crmCloudAppendTimeline === 'function') window.crmCloudAppendTimeline(tokenId, client.tenantId, tlEntry);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.closeMedicalReferralModal();

    const detailModal = document.getElementById('clientDetailModal');
    if (detailModal && !detailModal.classList.contains('hidden')) {
        window.openClientDetailModal(client.id);
    }

    window.showToast(`已成立紅燈外部資源轉介單【${refId}】➔ ${institution}，並寫入去識別化追蹤履歷！`, 'success', 5000);
};

window.openAddClientModal = function() {
    const existingIds = new Set((window.clientsData || []).map(c => c.id));
    let nextNum = (window.clientsData || []).length + 1;
    let candidate = `C${String(nextNum).padStart(3, '0')}`;
    while (existingIds.has(candidate)) {
        nextNum++;
        candidate = `C${String(nextNum).padStart(3, '0')}`;
    }
    const idInput = document.getElementById('newClientIdInput');
    if (idInput) idInput.value = candidate;

    const piiWarn = document.getElementById('addClientPiiWarning');
    if (piiWarn) {
        piiWarn.classList.add('hidden');
        piiWarn.innerText = '';
    }
    if (typeof window.renderTagChipPicker === 'function') {
        window.renderTagChipPicker('addClientTagChips', 'newClientTagsInput');
    }

    const modal = document.getElementById('addClientModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeAddClientModal = function() {
    const modal = document.getElementById('addClientModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitAddClient = function() {
    const consentCheck = document.getElementById('newClientConsentCheck');
    if (consentCheck && !consentCheck.checked) {
        window.showToast('請先勾選「《個資法》前置去識別化授權 (v3.5-2026)」條款再新增個案！', 'warning');
        return false;
    }

    const rawId = (document.getElementById('newClientIdInput')?.value || '').trim();
    const id = rawId || `C${String((window.clientsData || []).length + 1).padStart(3, '0')}`;
    const gender = document.getElementById('newClientGenderInput')?.value || '女';
    const ageGroup = document.getElementById('newClientAgeGroupInput')?.value || '40~60歲';
    const region = (document.getElementById('newClientRegionInput')?.value || '').trim() || '大安';
    const tagsStr = document.getElementById('newClientTagsInput')?.value || '';

    const piiWarn = document.getElementById('addClientPiiWarning');
    const piiCheck = window.CrmLocalVault?.detectAccidentalPiiInText?.(`${id} ${region} ${tagsStr}`);
    if (piiCheck && piiCheck.hasPii) {
        const msg = `⚠️ 偵測到「${piiCheck.reasons.join('、')}」！中台僅存放去識別化代碼與非醫療軟標籤，請勿填入真實電話、Email 或身分證，個資請改記錄於老師私人試算表。`;
        if (piiWarn) {
            piiWarn.innerText = msg;
            piiWarn.classList.remove('hidden');
        }
        window.showToast(msg, 'warning', 5000);
        return false;
    }
    if (piiWarn) {
        piiWarn.classList.add('hidden');
        piiWarn.innerText = '';
    }

    if ((window.clientsData || []).some(c => c.id === id)) {
        window.showToast(`個案 ID ${id} 已存在，請更換其他編號！`, 'warning');
        return false;
    }

    const tags = tagsStr
        ? tagsStr.split(',').map(t => t.trim()).filter(Boolean).map(t => t.startsWith('#') ? t : `#${t}`)
        : ['#身心靈保養'];

    const activeTenant = window.currentTenantId === 'HQ' ? 'B1' : window.currentTenantId;
    const tenantObj = (window.TENANTS_DATABASE || []).find(t => t.id === activeTenant);
    const tenantName = tenantObj ? `${tenantObj.id} ${tenantObj.name.replace(/管理中心|身心諮商診所|社區健康管理中心|身心靈靜心館|樂活身心交流館/g, '')}` : 'B1 源點';
    const tokenId = `Token_${id}`;
    const now = new Date();
    const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const initEntry = {
        date: dateStr,
        source: '授權建檔基線',
        riskIndex: 42,
        nervousness: 38,
        sadness: 25,
        anger: 18,
        bodyLevel: 'yellow',
        mindLevel: 'green',
        note: '完成前置去識別化授權並建立初階身心靈生活作息基線',
        recommendedAction: '安排 432Hz 靜心音頻或自我檢視微問卷'
    };

    const newClient = {
        id,
        tokenId,
        tenantId: activeTenant,
        tenantName,
        gender,
        ageGroup,
        region,
        bodyLight: '🟡 身:黃 (需溫和關懷)',
        mindLight: '🟢 心:綠 (心情平穩)',
        isRedLocked: false,
        tags,
        radar: { health: 75, wealth: 60, love: 70, family: 80, work: 65 },
        consentAccepted: true,
        consentAt: now.toISOString(),
        consentVersion: 'v3.5-2026',
        timeline: [initEntry],
        history: '新建立身心靈關懷檔案，已完成《個資法》去識別化授權 (v3.5-2026) 與初階作息基線登錄。'
    };
    rebuildClientPrescription(newClient);

    if (!window.clientsData) window.clientsData = [];
    window.clientsData.unshift(newClient);

    if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(newClient);
    if (typeof window.crmCloudAppendTimeline === 'function') window.crmCloudAppendTimeline(tokenId, activeTenant, initEntry);

    window.saveAllToLocalStorage();
    window.syncAllClientSelects();
    window.renderClientTable();
    window.renderAnalyticsView();

    window.showToast(`個案 ${id} (${tokenId}) 已依雙層解耦規範建立並寫入追蹤歷程！`, 'success');
    window.closeAddClientModal();
};


// ===== 階段 1：標準身心靈標籤晶片選擇器（涵蓋五驅動與多元流派） =====
window.STANDARD_HOLISTIC_TAGS = [
    { group: '健康與情緒', tags: ['#狀態:夜眠淺眠', '#狀態:心緒緊繃', '#狀態:步調緊湊', '#狀態:肌力需保養'] },
    { group: '工作與財富', tags: ['#狀態:職場耗竭', '#狀態:決策迷惘', '#狀態:金錢壓力', '#狀態:豐盛信念卡關'] },
    { group: '愛情與家庭', tags: ['#狀態:關係界線模糊', '#狀態:渴望同儕陪伴', '#狀態:長輩照護壓力', '#生活:久坐僵硬'] },
    { group: '多元流派', tags: ['#興趣:頌缽靜心', '#興趣:陰瑜珈呼吸', '#興趣:OH卡牌卡', '#興趣:人類圖天賦', '#興趣:茶道香道', '#興趣:園藝綠療', '#興趣:曼陀羅靜心'] }
];

window.renderTagChipPicker = function(containerId, inputId) {
    const container = document.getElementById(containerId);
    const input = document.getElementById(inputId);
    if (!container || !input) return;

    const currentSet = new Set(
        String(input.value || '')
            .split(/[,，、|]+/)
            .map(t => t.trim())
            .filter(Boolean)
            .map(t => (t.startsWith('#') ? t : `#${t}`))
    );

    container.innerHTML = window.STANDARD_HOLISTIC_TAGS.map(grp => `
        <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[10px] font-extrabold text-[#8C827A] shrink-0">${escapeHtml(grp.group)}：</span>
            ${grp.tags.map(tag => {
                const active = currentSet.has(tag) || currentSet.has(`#${tag.replace(/^#[^:]+:/, '')}`) || String(input.value || '').includes(tag.replace(/^#[^:]+:/, ''));
                const cls = active
                    ? 'bg-[#8C76A6] text-white border-[#8C76A6]'
                    : 'bg-white text-[#5A4634] border-[#EAE4DC] hover:bg-[#FAF8F5]';
                return `<button type="button" onclick="toggleTagChip('${escapeHtml(inputId)}', '${escapeHtml(tag)}', '${escapeHtml(containerId)}')" class="px-2 py-0.5 border rounded-lg text-[10px] font-bold transition-all cursor-pointer ${cls}">${escapeHtml(tag)}</button>`;
            }).join('')}
        </div>
    `).join('');
};

window.toggleTagChip = function(inputId, tag, containerId) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const rawList = String(input.value || '')
        .split(/[,，、|]+/)
        .map(t => t.trim())
        .filter(Boolean);
    const shortName = tag.replace(/^#[^:]+:/, '');
    const existsIdx = rawList.findIndex(item => item === tag || item === `#${shortName}` || item === shortName);
    if (existsIdx >= 0) {
        rawList.splice(existsIdx, 1);
    } else {
        rawList.push(tag);
    }
    input.value = rawList.join(', ');
    window.renderTagChipPicker(containerId, inputId);
};

window.fillSampleAddClient = function() {
    const region = document.getElementById('newClientRegionInput');
    const tags = document.getElementById('newClientTagsInput');
    const warn = document.getElementById('addClientPiiWarning');
    if (region) region.value = '文山';
    if (tags) tags.value = '#狀態:夜眠淺眠, #生活:久坐僵硬, #興趣:頌缽靜心';
    if (warn) {
        warn.classList.add('hidden');
        warn.innerText = '';
    }
    window.renderTagChipPicker('addClientTagChips', 'newClientTagsInput');
    window.showToast('已填入標準去識別化範例（無任何真實個資）。', 'info');
};

window.fillSampleAddCourse = function() {
    const title = document.getElementById('newCourseTitle');
    const price = document.getElementById('newCoursePrice');
    const tags = document.getElementById('newCourseTags');
    const desc = document.getElementById('newCourseDesc');
    if (title) title.value = '432Hz 頌缽靜心與花草舒壓茶席';
    if (price) price.value = '1800';
    if (tags) tags.value = '#狀態:夜眠淺眠, #狀態:心緒緊繃, #興趣:頌缽靜心, #興趣:花草茶席';
    if (desc) desc.value = '結合溫潤頌缽共振與草本茶飲交流，協助夥伴釋放日常步調緊繃，找回平穩身心節奏（非醫療舒壓體驗）。';
    window.renderTagChipPicker('addCourseTagChips', 'newCourseTags');
    window.showToast('已填入標準體驗課程範例！', 'info');
};


if (window.CrmBus) {
    window.CrmBus.on('tenant:changed', () => { if (typeof window.renderClientTable === 'function') window.renderClientTable(); });
    window.CrmBus.on('cloud:synced', () => {
        if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
        if (typeof window.renderClientTable === 'function') window.renderClientTable();
    });
    window.CrmBus.on('clients:changed', () => {
        if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
        if (typeof window.renderClientTable === 'function') window.renderClientTable();
    });
    window.CrmBus.on('services:changed', () => {
        if (typeof window.renderClientTable === 'function') window.renderClientTable();
    });
}
window.CRM_MODULES.clients = true;
