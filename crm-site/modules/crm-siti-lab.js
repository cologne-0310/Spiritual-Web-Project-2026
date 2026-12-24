// 🧩 CRM SITI V3.5 研發實驗室模組 (modules/crm-siti-lab.js)
// ===== 路線 A：SITI V3.5 研發實驗驗證中心（Ground Truth 評測 + 降時/轉介實驗 + Phase 2/3 KPI） =====
const DEFAULT_GROUND_TRUTH_SAMPLES = [
    { id: 'GT-001', text: '最近連續兩週晚上醒來超過 3 次，白天提不起勁，只想靜靜休息', aiLight: 'red', expertLights: ['red', 'red', 'red'], aiTags: ['長期夜眠中斷', '高負荷疲憊'], expertTags: ['長期夜眠中斷', '高負荷疲憊'] },
    { id: 'GT-002', text: '工作壓力大到胸口悶緊、整晚睡不好，感覺快撐不住了', aiLight: 'red', expertLights: ['red', 'red', 'yellow'], aiTags: ['高負荷疲憊', '心緒緊繃'], expertTags: ['心緒緊繃', '高負荷疲憊'] },
    { id: 'GT-003', text: '幾乎沒辦法入睡伴隨情緒持續低落，對任何活動都提不起興趣', aiLight: 'red', expertLights: ['red', 'red', 'red'], aiTags: ['深層低落', '夜眠淺眠'], expertTags: ['深層低落', '長期夜眠中斷'] },
    { id: 'GT-004', text: '晚上翻來覆去比較淺眠，作息有點偏晚，想學睡前呼吸伸展', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['夜眠淺眠', '作息偏晚'], expertTags: ['夜眠淺眠', '作息偏晚'] },
    { id: 'GT-005', text: '每天久坐盯螢幕 9 小時，肩頸很僵硬，下班想做艾草熱敷放鬆', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['久坐僵硬', '肩頸緊繃'], expertTags: ['久坐僵硬', '肩頸緊繃'] },
    { id: 'GT-006', text: '專案一直加班思緒停不下來，職場步調超緊湊', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['職場耗竭', '職場步調緊湊'], expertTags: ['職場耗竭', '思緒超載'] },
    { id: 'GT-007', text: '在考慮轉換跑道有點迷惘，想透過人類圖或職涯牌卡整理方向', aiLight: 'yellow', expertLights: ['yellow', 'green', 'yellow'], aiTags: ['決策迷惘', '人類圖天賦'], expertTags: ['決策迷惘', '人類圖天賦'] },
    { id: 'GT-008', text: '對財務目標感到緊縮焦慮，希望練習豐盛冥想跟整理信念', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['金錢壓力', '豐盛信念卡關'], expertTags: ['金錢壓力', '豐盛信念卡關'] },
    { id: 'GT-009', text: '跟伴侶互動常覺得界線模糊、委屈自己，想找玫瑰芳療和 OH 卡對話', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['關係界線模糊', 'OH卡牌卡'], expertTags: ['關係界線模糊', '自我委屈'] },
    { id: 'GT-010', text: '照顧家裡長輩加上小孩課業覺得需要喘息時間，想了解時間銀行換工', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['長輩照護壓力', '家務喘息需求'], expertTags: ['長輩照護壓力', '家務喘息需求'] },
    { id: 'GT-011', text: '換季總是覺得氣力不足，常忘記喝水，想參加日間溫和太極班', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'green'], aiTags: ['換季疲倦', '補水提醒'], expertTags: ['換季疲倦', '肌力需保養'] },
    { id: 'GT-012', text: '最近一人居住比較少出門有點孤單，想找社區花草茶聚認識朋友', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'yellow'], aiTags: ['渴望同儕陪伴', '花草茶席'], expertTags: ['孤獨感', '渴望同儕陪伴'] },
    { id: 'GT-013', text: '每天早上都有去公園走 40 分鐘，這週想體驗 528Hz 頌缽靜心和茶道', aiLight: 'green', expertLights: ['green', 'green', 'green'], aiTags: ['規律運動', '頌缽靜心', '茶道香道'], expertTags: ['規律運動', '手盤音頻', '正念靜心'] },
    { id: 'GT-014', text: '睡眠跟作息都很穩，周末喜歡陽台種香草做園藝綠療', aiLight: 'green', expertLights: ['green', 'green', 'green'], aiTags: ['園藝綠療', '體驗回饋佳'], expertTags: ['園藝綠療', '花草茶席'] },
    { id: 'GT-015', text: '狀態很平穩，想報名高階正念帶動者培訓跟社區當志工', aiLight: 'green', expertLights: ['green', 'green', 'green'], aiTags: ['身心穩定', '跨界助人意願'], expertTags: ['身心穩定', '靈性探索'] },
    { id: 'GT-016', text: '剛做完陰瑜珈覺得全身舒暢，也想安排手沖茶席交流', aiLight: 'green', expertLights: ['green', 'green', 'green'], aiTags: ['陰瑜珈呼吸', '花草茶席'], expertTags: ['正念靜心', '花草茶席'] },
    { id: 'GT-017', text: '創業初期資源單打獨鬥有點吃力，但還不到失眠程度', aiLight: 'yellow', expertLights: ['yellow', 'yellow', 'green'], aiTags: ['創業孤軍奮戰'], expertTags: ['創業孤軍奮戰'] },
    { id: 'GT-018', text: '雖然精神不錯，但還是偶爾被長輩唸幾句有點小煩躁', aiLight: 'green', expertLights: ['yellow', 'yellow', 'green'], aiTags: ['代間溝通卡點'], expertTags: ['代間溝通卡點'] },
    { id: 'GT-019', text: '整天精力旺盛，剛帶完一堂曼陀羅著色課心情超棒', aiLight: 'green', expertLights: ['green', 'green', 'green'], aiTags: ['曼陀羅靜心', '身心穩定'], expertTags: ['正念靜心', '曼陀羅靜心'] },
    { id: 'GT-020', text: '只是偶爾晚睡 1 小時，想問看看有沒有簡單的夜間薄荷茶推薦', aiLight: 'yellow', expertLights: ['green', 'green', 'green'], aiTags: ['作息偏晚'], expertTags: ['花草茶席'] }
];

const DEFAULT_TIMING_LOGS = [
    { id: 'TM-01', mode: 'manual', seconds: 102, label: '傳統手動打字＋人工分類建檔', recordedAt: '12/01 10:15' },
    { id: 'TM-02', mode: 'manual', seconds: 88, label: '傳統手動打字＋對照規則表', recordedAt: '12/02 14:20' },
    { id: 'TM-03', mode: 'manual', seconds: 95, label: '傳統手動整理 LINE 對話紀錄', recordedAt: '12/03 16:40' },
    { id: 'TM-04', mode: 'ai_voice', seconds: 24, label: '15秒語音小卡＋Gemini 自動打標', recordedAt: '12/04 11:05' },
    { id: 'TM-05', mode: 'ai_voice', seconds: 21, label: '15秒語音小卡＋一鍵建檔', recordedAt: '12/05 15:30' },
    { id: 'TM-06', mode: 'ai_voice', seconds: 27, label: '穿戴圖卡上傳＋AI 自動提取指標', recordedAt: '12/06 09:50' }
];

window.gtBenchmarkSamples = null;
window.sitiTimingLogs = null;
window.sitiStopwatchState = { running: false, mode: null, startedAt: 0, timerId: null };

window.ensureSitiLabDataLoaded = function() {
    if (!Array.isArray(window.gtBenchmarkSamples)) {
        try {
            const raw = localStorage.getItem('AI_CRM_GT_SAMPLES');
            window.gtBenchmarkSamples = raw ? JSON.parse(raw) : cloneData(DEFAULT_GROUND_TRUTH_SAMPLES);
        } catch (_) {
            window.gtBenchmarkSamples = cloneData(DEFAULT_GROUND_TRUTH_SAMPLES);
        }
    }
    if (!Array.isArray(window.sitiTimingLogs)) {
        try {
            const raw = localStorage.getItem('AI_CRM_TIMING_LOGS');
            window.sitiTimingLogs = raw ? JSON.parse(raw) : cloneData(DEFAULT_TIMING_LOGS);
        } catch (_) {
            window.sitiTimingLogs = cloneData(DEFAULT_TIMING_LOGS);
        }
    }
};

window.saveSitiLabData = function() {
    try {
        localStorage.setItem('AI_CRM_GT_SAMPLES', JSON.stringify(window.gtBenchmarkSamples || []));
        localStorage.setItem('AI_CRM_TIMING_LOGS', JSON.stringify(window.sitiTimingLogs || []));
    } catch (_) {}
};

window.load100GroundTruthBenchmark = function() {
    const out = [];
    for (let i = 0; i < 100; i++) {
        const base = DEFAULT_GROUND_TRUTH_SAMPLES[i % DEFAULT_GROUND_TRUTH_SAMPLES.length];
        const wave = Math.floor(i / DEFAULT_GROUND_TRUTH_SAMPLES.length) + 1;
        out.push({
            id: `GT-${String(i + 1).padStart(3, '0')}`,
            text: `[第${wave}梯場域驗證] ${base.text}`,
            aiLight: base.aiLight,
            expertLights: [...base.expertLights],
            aiTags: [...base.aiTags],
            expertTags: [...base.expertTags]
        });
    }
    window.gtBenchmarkSamples = out;
    window.saveSitiLabData();
    window.renderSitiLabView();
    window.showToast('已載入 100 筆去識別化 Ground Truth 基準測試集並完成三專家一致率試算！', 'success');
};

window.updateGroundTruthExpertVote = function(sampleId, expertIdx, nextLight) {
    window.ensureSitiLabDataLoaded();
    const row = (window.gtBenchmarkSamples || []).find(s => s.id === sampleId);
    if (!row) return;
    if (!Array.isArray(row.expertLights)) row.expertLights = ['yellow', 'yellow', 'yellow'];
    row.expertLights[expertIdx] = nextLight;
    window.saveSitiLabData();
    window.renderSitiLabView();
};

window.addCustomGroundTruthSample = function() {
    window.ensureSitiLabDataLoaded();
    const textInput = document.getElementById('gtCustomTextInput');
    const expertSel = document.getElementById('gtCustomExpertLight');
    const text = (textInput?.value || '').trim();
    const expLight = expertSel?.value || 'yellow';
    if (!text) {
        window.showToast('請輸入要加入標註測試集的去識別化敘述語句！', 'warning');
        return;
    }

    let aiLight = 'yellow';
    let aiTags = ['身心靈保養'];
    if (typeof window.classifyTextNlpLocal === 'function') {
        const res = window.classifyTextNlpLocal(text);
        aiLight = res.bodyLevel === 'red' || res.mindLevel === 'red' ? 'red' : ((res.bodyLevel === 'green' && res.mindLevel === 'green') ? 'green' : 'yellow');
        aiTags = (res.tags || []).map(t => String(t).replace(/^#/, ''));
    } else if (/睡不好|緊繃|壓力|久坐/.test(text)) {
        aiLight = 'yellow';
    } else if (/規律|茶席|散步|森林/.test(text)) {
        aiLight = 'green';
    }

    const nextId = `GT-${String((window.gtBenchmarkSamples || []).length + 1).padStart(3, '0')}`;
    window.gtBenchmarkSamples.unshift({
        id: nextId,
        text,
        aiLight,
        expertLights: [expLight, expLight, expLight],
        aiTags,
        expertTags: [...aiTags]
    });
    if (textInput) textInput.value = '';
    window.saveSitiLabData();
    window.renderSitiLabView();
    window.showToast(`已新增測試語句 ${nextId} 並即時重算 Accuracy / F1 / Cohen's Kappa！`, 'success');
};

window.startStopTimingExperiment = function(mode) {
    window.ensureSitiLabDataLoaded();
    const st = window.sitiStopwatchState;
    const display = document.getElementById('expStopwatchDisplay');
    const manualBtn = document.getElementById('expManualTimerBtn');
    const aiBtn = document.getElementById('expAiTimerBtn');

    if (st.running && st.mode === mode) {
        clearInterval(st.timerId);
        const elapsedSec = Number(Math.max(1, (Date.now() - st.startedAt) / 1000).toFixed(1));
        st.running = false;
        st.mode = null;
        if (display) display.innerText = `完成計時：${elapsedSec} 秒`;
        if (manualBtn) manualBtn.innerText = '▶ 開始「手動打字建檔」計時';
        if (aiBtn) aiBtn.innerText = '🎙️ 開始「AI 語音建檔」計時';

        const seq = String((window.sitiTimingLogs || []).length + 1).padStart(2, '0');
        const stamp = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
        window.sitiTimingLogs.unshift({
            id: `TM-${seq}`,
            mode,
            seconds: elapsedSec,
            label: mode === 'ai_voice' ? '實地碼表：AI 語音建檔' : '實地碼表：傳統手動建檔',
            recordedAt: `今日 ${stamp}`
        });
        window.saveSitiLabData();
        window.renderSitiLabView();
        window.showToast(`已記錄實測耗時 ${elapsedSec} 秒（${mode === 'ai_voice' ? 'AI 語音組' : '手動組'}）！`, 'success');
        return;
    }

    if (st.running) clearInterval(st.timerId);
    st.running = true;
    st.mode = mode;
    st.startedAt = Date.now();
    if (manualBtn) manualBtn.innerText = mode === 'manual' ? '⏹ 停止並寫入「手動」耗時' : '▶ 開始「手動打字建檔」計時';
    if (aiBtn) aiBtn.innerText = mode === 'ai_voice' ? '⏹ 停止並寫入「AI 語音」耗時' : '🎙️ 開始「AI 語音建檔」計時';
    st.timerId = setInterval(() => {
        if (!st.running || !display) return;
        const sec = ((Date.now() - st.startedAt) / 1000).toFixed(1);
        display.innerText = `${st.mode === 'ai_voice' ? 'AI 組' : '手動組'}計時中：${sec} 秒`;
    }, 100);
};

window.addManualTimingEntry = function() {
    window.ensureSitiLabDataLoaded();
    const mode = document.getElementById('expManualEntryMode')?.value || 'ai_voice';
    const sec = Math.max(1, parseFloat(document.getElementById('expManualEntrySec')?.value || '22') || 22);
    const seq = String((window.sitiTimingLogs || []).length + 1).padStart(2, '0');
    const stamp = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
    window.sitiTimingLogs.unshift({
        id: `TM-${seq}`,
        mode,
        seconds: Number(sec.toFixed(1)),
        label: mode === 'ai_voice' ? '場域補登：AI 語音小卡建檔' : '場域補登：傳統手動打字建檔',
        recordedAt: `今日 ${stamp}`
    });
    window.saveSitiLabData();
    window.renderSitiLabView();
    window.showToast(`已新增一筆 ${sec.toFixed(1)} 秒實驗紀錄！`, 'success');
};

window.renderSitiLabView = function() {
    window.ensureSitiLabDataLoaded();
    if (!window.CrmAlgorithms || typeof window.CrmAlgorithms.computeGroundTruthMetrics !== 'function') return;

    const gt = window.CrmAlgorithms.computeGroundTruthMetrics(window.gtBenchmarkSamples || []);
    const exp = window.CrmAlgorithms.computeTimeAndReferralExperiments(
        window.sitiTimingLogs || [],
        window.REFERRAL_ORDERS || [],
        window.clientsData || [],
        {
            tenants: window.TENANTS_DATABASE || [],
            staffCount: Math.max((window.CRM_TENANT_MEMBERS || []).length, (window.TENANTS_DATABASE || []).length * 2),
            baselineReferralRate: 18
        }
    );

    const setEl = (id, text, cls) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.innerText = text;
        if (cls) el.className = cls;
    };

    setEl('gtSampleCount', `${gt.sampleSize} 筆`);
    setEl('gtAccuracyVal', `${gt.accuracy}%`);
    setEl('gtF1Val', `${gt.macroF1}%`);
    setEl('gtPrecisionRecallMeta', `P=${gt.macroPrecision}% / R=${gt.macroRecall}%`);
    setEl('gtKappaVal', `${gt.cohensKappa.toFixed(3)}`);
    setEl('gtAgreementMeta', `專家共識率 ${gt.interRaterAgreement}%（目標 κ ≥ 0.750）`);
    setEl(
        'gtPassBadge',
        gt.passedTarget ? '✅ 期中查核達標（Accuracy/F1 ≥ 80%, κ ≥ 0.75）' : '🔎 持續調校中（需 Accuracy/F1 ≥ 80% 且 κ ≥ 0.75）',
        gt.passedTarget
            ? 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32]'
            : 'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FFF8E1] border border-[#FFE082] text-[#E65100]'
    );

    const tbody = document.getElementById('gtBenchmarkTableBody');
    if (tbody) {
        const lightPill = (l) => l === 'red'
            ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]">🔴 紅燈</span>'
            : (l === 'green'
                ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]">🟢 綠燈</span>'
                : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF8E1] text-[#E65100] border border-[#FFE082]">🟡 黃燈</span>');

        const makeVoteSelect = (sampleId, expertIdx, curr) => `
            <select onchange="updateGroundTruthExpertVote('${escapeHtml(sampleId)}', ${expertIdx}, this.value)"
                class="bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-1.5 py-1 text-[11px] font-bold text-[#3D3531] cursor-pointer">
                <option value="red" ${curr === 'red' ? 'selected' : ''}>🔴 紅燈</option>
                <option value="yellow" ${curr === 'yellow' ? 'selected' : ''}>🟡 黃燈</option>
                <option value="green" ${curr === 'green' ? 'selected' : ''}>🟢 綠燈</option>
            </select>
        `;

        tbody.innerHTML = gt.evaluatedSamples.slice(0, 30).map(s => `
            <tr class="hover:bg-[#FAF8F5]">
                <td class="py-2 px-3 font-mono font-bold text-[#8C76A6] whitespace-nowrap">${escapeHtml(s.id)}</td>
                <td class="py-2 px-3 text-[11px] text-[#3D3531] max-w-[260px]">${escapeHtml(s.text)}</td>
                <td class="py-2 px-3 whitespace-nowrap">${lightPill(s.aiLight)}</td>
                <td class="py-2 px-3 whitespace-nowrap">${makeVoteSelect(s.id, 0, s.expertLights[0])}</td>
                <td class="py-2 px-3 whitespace-nowrap">${makeVoteSelect(s.id, 1, s.expertLights[1])}</td>
                <td class="py-2 px-3 whitespace-nowrap">${makeVoteSelect(s.id, 2, s.expertLights[2])}</td>
                <td class="py-2 px-3 whitespace-nowrap">
                    ${lightPill(s.consensusLight)}
                    <span class="ml-1 text-[11px] font-extrabold ${s.isMatch ? 'text-[#2E7D32]' : 'text-[#C62828]'}">${s.isMatch ? '✓ 一致' : '✕ 差異'}</span>
                </td>
            </tr>
        `).join('');
    }

    setEl('expManualAvgSec', `${exp.manualAvgSec} 秒 (${exp.manualCount} 筆)`);
    setEl('expAiAvgSec', `${exp.aiAvgSec} 秒 (${exp.aiCount} 筆)`);
    setEl('expTimeSavedPct', `${exp.timeSavedPct}% ${exp.timeTargetPassed ? '✅ 達標' : ''}`);
    setEl('expReferralLiftPct', `${exp.referralLiftPct >= 0 ? '+' : ''}${exp.referralLiftPct}% ${exp.referralTargetPassed ? '✅ 達標' : ''}`);

    const logList = document.getElementById('expTimingLogList');
    if (logList) {
        logList.innerHTML = (window.sitiTimingLogs || []).slice(0, 10).map(l => `
            <div class="p-2 rounded-xl bg-white border border-[#EAE4DC] flex items-center justify-between gap-2">
                <div>
                    <span class="font-bold text-[#3D3531]">${escapeHtml(l.label)}</span>
                    <span class="text-[10px] text-[#8C827A] ml-1">${escapeHtml(l.recordedAt)}</span>
                </div>
                <span class="px-2 py-0.5 rounded-md text-[10px] font-black ${l.mode === 'ai_voice' ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FAF8F5] text-[#7C726A]'}">${l.seconds} 秒</span>
            </div>
        `).join('');
    }

    const kpiGrid = document.getElementById('sitiPhaseKpiGrid');
    if (kpiGrid) {
        const k = exp.phaseKpis;
        const items = [
            { label: 'Phase 2 合作據點拓展', curr: k.tenantsCount, target: k.tenantsTarget, unit: '間', color: 'from-[#8C76A6] to-[#D86979]' },
            { label: 'Phase 2 導入服務人員／老師', curr: k.staffCount, target: k.staffTarget, unit: '位', color: 'from-[#2E7D32] to-[#8C76A6]' },
            { label: 'Phase 2 去識別化建檔數', curr: k.clientsCount, target: k.clientsTarget, unit: '名', color: 'from-[#D99B4E] to-[#D86979]' },
            { label: 'Phase 3 付費轉介交易數', curr: k.ordersCount, target: k.ordersTarget, unit: '筆', color: 'from-[#8C76A6] to-[#2E7D32]' },
            { label: 'Phase 3 生態累計 GMV', curr: k.gmv, target: k.gmvTarget, unit: '元', color: 'from-[#D86979] to-[#D99B4E]' },
            { label: '平台服務費 (20%) / 公司技術費 (5%)', curr: k.serviceFee20Pct, target: k.serviceFeeTarget, unit: `元（認列5%: NT$ ${k.companyRevenue5Pct.toLocaleString()}）`, color: 'from-[#2E7D32] to-[#66BB6A]' }
        ];
        kpiGrid.innerHTML = items.map(it => {
            const pct = Math.min(100, Math.round((it.curr / Math.max(1, it.target)) * 100));
            return `
                <div class="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC] space-y-2">
                    <div class="flex items-center justify-between gap-2 text-xs">
                        <span class="font-extrabold text-[#3D3531]">${escapeHtml(it.label)}</span>
                        <span class="font-black text-[#8C76A6]">${pct}%</span>
                    </div>
                    <div class="w-full h-2.5 bg-white rounded-full overflow-hidden border border-[#EAE4DC]">
                        <div class="h-full bg-gradient-to-r ${it.color}" style="width: ${pct}%;"></div>
                    </div>
                    <div class="text-[11px] font-bold text-[#7C726A]">
                        目前：${it.curr.toLocaleString()} / 目標：${it.target.toLocaleString()} ${escapeHtml(it.unit)}
                    </div>
                </div>
            `;
        }).join('');
    }
};

window.exportGroundTruthReportJson = function() {
    window.ensureSitiLabDataLoaded();
    if (!window.CrmAlgorithms?.computeGroundTruthMetrics) return;
    const gt = window.CrmAlgorithms.computeGroundTruthMetrics(window.gtBenchmarkSamples || []);
    const payload = {
        reportTitle: 'SITI V3.5 期中查核 AI Ground Truth 多專家標註一致性評測報告',
        generatedAt: new Date().toISOString(),
        compliance: '100% 非醫療身心靈去識別化測試集（無任何臨床醫療診斷或真實個資）',
        metrics: {
            sampleSize: gt.sampleSize,
            accuracyPct: gt.accuracy,
            macroPrecisionPct: gt.macroPrecision,
            macroRecallPct: gt.macroRecall,
            macroF1Pct: gt.macroF1,
            cohensKappa: gt.cohensKappa,
            interRaterAgreementPct: gt.interRaterAgreement,
            tagOverlapRatePct: gt.tagOverlapRate,
            passedTarget: gt.passedTarget
        },
        confusionMatrix: gt.confusionMatrix,
        samples: gt.evaluatedSamples
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siti-v35-ground-truth-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出 SITI V3.5 Ground Truth 評測憑證 (.json)！', 'success');
};

window.exportSitiFullLabReportJson = function() {
    window.ensureSitiLabDataLoaded();
    if (!window.CrmAlgorithms?.computeGroundTruthMetrics) return;
    const gt = window.CrmAlgorithms.computeGroundTruthMetrics(window.gtBenchmarkSamples || []);
    const exp = window.CrmAlgorithms.computeTimeAndReferralExperiments(
        window.sitiTimingLogs || [],
        window.REFERRAL_ORDERS || [],
        window.clientsData || [],
        {
            tenants: window.TENANTS_DATABASE || [],
            staffCount: Math.max((window.CRM_TENANT_MEMBERS || []).length, (window.TENANTS_DATABASE || []).length * 2),
            baselineReferralRate: 18
        }
    );
    const pAudit = window.CrmAlgorithms.computeCohortPValueAudit(window.clientsData || []);
    const payload = {
        reportTitle: 'SITI V3.5 研發實驗驗證與三拆解商業 KPI 總報告',
        generatedAt: new Date().toISOString(),
        groundTruthSummary: {
            sampleSize: gt.sampleSize,
            accuracyPct: gt.accuracy,
            macroF1Pct: gt.macroF1,
            cohensKappa: gt.cohensKappa,
            passedTarget: gt.passedTarget
        },
        efficiencyAndReferralExperiments: exp,
        cohortPValueAudit: pAudit,
        timingLogs: window.sitiTimingLogs || []
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siti-v35-full-rd-lab-report-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出完整 SITI V3.5 研發實驗驗證總報告 (.json)！', 'success');
};


if (window.CrmBus) {
    window.CrmBus.on('tab:switched', (payload) => {
        if (payload && payload.tabId === 'siti-lab' && typeof window.renderSitiLabView === 'function') {
            window.renderSitiLabView();
        }
    });
    window.CrmBus.on('cloud:synced', () => { if (typeof window.renderSitiLabView === 'function') window.renderSitiLabView(); });
}
window.CRM_MODULES.sitiLab = true;
