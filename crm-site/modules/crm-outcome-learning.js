// =========================================================================
// 🧩 CRM 主客觀實證歸因與課程權重強化引擎 (modules/crm-outcome-learning.js)
// 功能：自動比對課後履歷與 UWMS 前後測改善，動態強化課程權重並回寫 PUCT 推薦排序
// 原則：Zero-PII、貝氏平滑護欄 [0.60x ~ 1.50x]、hq_admin 審核鎖定、CrmBus 鬆耦合
// =========================================================================

window.COURSE_OUTCOME_LOCKS = window.COURSE_OUTCOME_LOCKS || {};
window.COURSE_OUTCOME_WEIGHTS = window.COURSE_OUTCOME_WEIGHTS || {};
window.COURSE_OUTCOME_WEIGHT_LIST = window.COURSE_OUTCOME_WEIGHT_LIST || [];

function olCanManageLocks() {
    if (typeof window.canManageCommissionRules === 'function') return window.canManageCommissionRules();
    return true;
}

function olRenderDomainPills(boosts) {
    const names = { d1: 'D1放鬆', d2: 'D2經絡', d3: 'D3活力', d4: 'D4情緒', d5: 'D5覺察' };
    const entries = Object.entries(boosts || {}).filter(([, v]) => Number(v) !== 1).sort((a, b) => Number(b[1]) - Number(a[1]));
    if (entries.length === 0) return '<span class="text-[10px] text-[#8C827A]">均衡基準</span>';
    return entries.slice(0, 3).map(([k, v]) => {
        const up = Number(v) > 1;
        const cls = up ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' : 'bg-[#FFF8E1] text-[#B76E00] border-[#FFE082]';
        return `<span class="inline-block px-1.5 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap ${cls}">${names[k] || k} ${Number(v).toFixed(2)}×</span>`;
    }).join(' ');
}

window.recomputeCourseOutcomeWeights = function(showToastFlag = false) {
    if (!window.CrmAlgorithms || typeof window.CrmAlgorithms.computeCourseOutcomeWeights !== 'function') {
        return { byCourseId: {}, list: [] };
    }
    const result = window.CrmAlgorithms.computeCourseOutcomeWeights(
        window.COURSES_DATABASE || [],
        window.SERVICE_RECORDS || [],
        window.UNIFIED_ASSESSMENTS || [],
        window.COURSE_OUTCOME_LOCKS || {}
    );
    window.COURSE_OUTCOME_WEIGHTS = result.byCourseId;
    window.COURSE_OUTCOME_WEIGHT_LIST = result.list;

    window.renderOutcomeLearningBoard(result.list);

    if (window.CrmBus) {
        window.CrmBus.emit('weights:changed', { count: result.list.length });
    }

    if (showToastFlag) {
        const reinforced = result.list.filter(x => x.weightMultiplier > 1);
        reinforced.forEach(row => {
            if (row.sampleCount > 0 && typeof window.crmCloudSaveCourseOutcomeWeight === 'function') {
                window.crmCloudSaveCourseOutcomeWeight(row);
            }
        });
        window.showToast(`已完成實證歸因重算：共 ${reinforced.length} 門課程獲得正向權重強化並同步至 PUCT 排序！`, 'success');
    }
    return result;
};

window.renderOutcomeLearningBoard = function(weightList) {
    const container = document.getElementById('outcomeLearningBoard');
    if (!container) return;

    const list = Array.isArray(weightList) ? weightList : (window.COURSE_OUTCOME_WEIGHT_LIST || []);
    const activeRows = list.filter(x => x.sampleCount > 0 || x.isLocked);
    const displayRows = activeRows.length > 0 ? activeRows : list.slice(0, 6);
    const dualTotal = list.reduce((s, x) => s + (x.dualVerifiedCount || 0), 0);
    const reinforcedCount = list.filter(x => x.weightMultiplier > 1.005).length;
    const lockedCount = list.filter(x => x.isLocked).length;
    const canManage = olCanManageLocks();

    const rowsHtml = displayRows.map(r => {
        const isUp = r.weightMultiplier > 1.005;
        const isDown = r.weightMultiplier < 0.995;
        const badgeCls = isUp
            ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]'
            : (isDown ? 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]' : 'bg-[#FAF8F5] text-[#5A4F48] border-[#EAE4DC]');
        const lockBtnLabel = r.isLocked ? '🔓 解除鎖定' : '🔒 鎖定權重';
        const lockAttr = canManage ? '' : 'disabled title="僅總部管理者 (hq_admin) 可調整"';
        const lockCls = canManage ? '' : 'opacity-50 cursor-not-allowed';

        return `
            <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                <td class="py-3 px-3.5">
                    <div class="font-extrabold text-xs text-[#3D3531]">${escapeHtml(r.courseTitle)}</div>
                    <div class="text-[10px] text-[#7C726A] mt-0.5">${escapeHtml(r.aiRationale)}</div>
                </td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                    <div class="text-xs font-black text-[#3D3531]">${r.sampleCount} 筆</div>
                    ${r.dualVerifiedCount > 0 ? `<span class="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#FFF0F2] text-[#B53E51] text-[10px] font-black">🔥 ${r.dualVerifiedCount} 雙證</span>` : ''}
                </td>
                <td class="py-3 px-3 text-center font-mono text-xs font-bold ${r.avgObjDelta > 0 ? 'text-[#2E7D32]' : (r.avgObjDelta < 0 ? 'text-[#C62828]' : 'text-[#8C827A]')} whitespace-nowrap">
                    ${r.sampleCount > 0 ? `${r.avgObjDelta >= 0 ? '+' : ''}${r.avgObjDelta}` : '—'}
                </td>
                <td class="py-3 px-3 text-center font-mono text-xs font-bold ${r.avgSubDelta > 0 ? 'text-[#2E7D32]' : (r.avgSubDelta < 0 ? 'text-[#C62828]' : 'text-[#8C827A]')} whitespace-nowrap">
                    ${r.sampleCount > 0 ? `${r.avgSubDelta >= 0 ? '+' : ''}${r.avgSubDelta}` : '—'}
                </td>
                <td class="py-3 px-3">
                    <div class="flex flex-wrap gap-1">${olRenderDomainPills(r.domainBoosts)}</div>
                </td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-black ${badgeCls}">${isUp ? '🔥 ' : ''}${r.weightMultiplier.toFixed(2)}×</span>
                    ${r.isLocked ? '<div class="text-[9px] text-[#8D4E00] font-bold mt-0.5">總部已鎖定</div>' : ''}
                </td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                    <div class="flex items-center justify-center gap-1">
                        <button type="button" ${lockAttr} onclick="toggleCourseWeightLock('${escapeHtml(r.courseId)}')" class="px-2 py-1 bg-white border border-[#EAE4DC] hover:bg-[#F5F0FA] text-[#3D3531] text-[10px] font-bold rounded-lg cursor-pointer ${lockCls}">${lockBtnLabel}</button>
                        ${r.isLocked ? `<button type="button" ${lockAttr} onclick="resetCourseWeightLock('${escapeHtml(r.courseId)}')" class="px-2 py-1 bg-white border border-[#EAE4DC] hover:bg-[#FFF8E1] text-[#8D4E00] text-[10px] font-bold rounded-lg cursor-pointer ${lockCls}">重置</button>` : ''}
                    </div>
                </td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div>
                <h4 class="text-sm font-extrabold text-[#3D3531]">🔥 AI 主客觀實證歸因與課程推薦權重強化面板 (Outcome-Driven Reinforcement)</h4>
                <p class="text-[11px] text-[#7C726A] mt-0.5">
                    自動配對「課後服務履歷」與「UWMS 主客觀前後測」，採貝氏平滑護欄 (0.60×～1.50×) 回寫 PUCT 推薦排序；僅總部 (hq_admin) 可人工鎖定權重
                </p>
            </div>
            <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button type="button" onclick="recomputeCourseOutcomeWeights(true)" class="px-3.5 py-1.5 bg-gradient-to-r from-[#D86979] to-[#8C76A6] text-white font-bold text-xs rounded-xl shadow-xs hover:opacity-90 cursor-pointer whitespace-nowrap">🔄 立即重算實證權重</button>
                <button type="button" onclick="exportOutcomeWeightsJson()" class="px-3 py-1.5 bg-white border border-[#EAE4DC] hover:bg-[#FAF8F5] text-[#3D3531] font-bold text-xs rounded-xl cursor-pointer whitespace-nowrap">📥 匯出權重報告 (.json)</button>
            </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full">
            <div class="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">已配對實證課程</span><div class="text-lg font-black text-[#3D3531]">${activeRows.length} 門</div></div>
            <div class="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">🔥 主客觀雙證改善</span><div class="text-lg font-black text-[#B53E51]">${dualTotal} 筆</div></div>
            <div class="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">獲得強化課程 (&gt;1.00×)</span><div class="text-lg font-black text-[#2E7D32]">${reinforcedCount} 門</div></div>
            <div class="p-3 rounded-2xl bg-[#FAF8F5] border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">🔒 總部人工鎖定</span><div class="text-lg font-black text-[#8D4E00]">${lockedCount} 門</div></div>
        </div>

        <div class="table-scroll-smooth rounded-2xl border border-[#EAE4DC] bg-white">
            <table class="crm-table w-full text-left border-collapse min-w-[920px]">
                <thead>
                    <tr class="bg-[#FAF8F5] text-[#7C726A] font-extrabold text-[11px] border-b border-[#EAE4DC]">
                        <th class="py-2.5 px-3.5 whitespace-nowrap">課程 / AI 歸因說明</th>
                        <th class="py-2.5 px-3 text-center whitespace-nowrap">樣本 / 雙證</th>
                        <th class="py-2.5 px-3 text-center whitespace-nowrap">客觀 ΔD6</th>
                        <th class="py-2.5 px-3 text-center whitespace-nowrap">主觀 Δ</th>
                        <th class="py-2.5 px-3 whitespace-nowrap">專長維度加成</th>
                        <th class="py-2.5 px-3 text-center whitespace-nowrap">PUCT 強化權重</th>
                        <th class="py-2.5 px-3 text-center whitespace-nowrap">總部控制</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-[#F0EBE1] text-xs font-semibold text-[#3D3531]">
                    ${rowsHtml || '<tr><td colspan="7" class="py-6 text-center text-[#8C827A]">暫無課程資料</td></tr>'}
                </tbody>
            </table>
        </div>

        <!-- 👑 總部 AI 全台去識別化營運洞察報告（週報／月報） -->
        <div class="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#FAF8F5] to-[#FFF9EE] border border-[#F0D4A2] space-y-3 w-full">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                    <h4 class="text-sm font-extrabold text-[#3D3531]">👑 總部 AI 全台去識別化營運洞察報告（週報／月報）</h4>
                    <p class="text-[11px] text-[#7C726A]">僅彙整去識別化統計指標（燈號、UWMS 落差、課程強化與轉介 GMV），自動產出可執行策略摘要</p>
                </div>
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <select id="hqReportPeriodSelect" class="bg-white border border-[#EAE4DC] rounded-xl px-2.5 py-1.5 text-xs font-bold text-[#3D3531]">
                        <option value="近 7 天週報">近 7 天週報</option>
                        <option value="近 30 天月報" selected>近 30 天月報</option>
                    </select>
                    <button type="button" onclick="generateHqAiExecutiveReport()" class="px-3.5 py-1.5 bg-gradient-to-r from-[#D99B4E] to-[#D86979] text-white font-bold text-xs rounded-xl shadow-xs hover:opacity-90 cursor-pointer whitespace-nowrap">✨ 一鍵生成 AI 洞察報告</button>
                    <button type="button" onclick="copyHqAiReport()" class="px-2.5 py-1.5 bg-white border border-[#EAE4DC] text-[#3D3531] font-bold text-xs rounded-xl cursor-pointer whitespace-nowrap">📋 複製</button>
                    <button type="button" onclick="downloadHqAiReportMd()" class="px-2.5 py-1.5 bg-white border border-[#EAE4DC] text-[#3D3531] font-bold text-xs rounded-xl cursor-pointer whitespace-nowrap">📥 下載 .md</button>
                </div>
            </div>
            <div id="hqAiReportOutput" class="p-4 rounded-xl bg-white border border-[#EAE4DC] text-xs text-[#3D3531] leading-relaxed whitespace-pre-line">${window.lastHqAiReportText ? escapeHtml(window.lastHqAiReportText) : '點擊「✨ 一鍵生成 AI 洞察報告」即可彙整目前全台去識別化資料並產出 5 大面向營運分析摘要。'}</div>
        </div>
    `;
};

window.toggleCourseWeightLock = function(courseId) {
    if (!olCanManageLocks()) {
        window.showToast('🔒 權限鎖定：僅總部管理者 (hq_admin) 可鎖定或調整課程實證權重。', 'warning');
        return false;
    }
    const current = window.COURSE_OUTCOME_WEIGHTS[courseId];
    if (!current) return false;

    window.COURSE_OUTCOME_LOCKS = window.COURSE_OUTCOME_LOCKS || {};
    if (current.isLocked) {
        delete window.COURSE_OUTCOME_LOCKS[courseId];
        window.showToast(`已解除課程 [${current.courseTitle}] 權重鎖定，恢復 AI 自動學習。`, 'info');
    } else {
        window.COURSE_OUTCOME_LOCKS[courseId] = {
            isLocked: true,
            lockedMultiplier: current.weightMultiplier
        };
        window.showToast(`已由總部鎖定課程 [${current.courseTitle}] 權重為 ${current.weightMultiplier.toFixed(2)}×。`, 'success');
    }

    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    const res = window.recomputeCourseOutcomeWeights(false);
    const updated = res.byCourseId[courseId];
    if (updated && typeof window.crmCloudSaveCourseOutcomeWeight === 'function') {
        window.crmCloudSaveCourseOutcomeWeight(updated);
    }
    return true;
};

window.resetCourseWeightLock = function(courseId) {
    if (!olCanManageLocks()) {
        window.showToast('🔒 權限鎖定：僅總部管理者 (hq_admin) 可重置課程權重。', 'warning');
        return false;
    }
    if (window.COURSE_OUTCOME_LOCKS) delete window.COURSE_OUTCOME_LOCKS[courseId];
    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    const res = window.recomputeCourseOutcomeWeights(false);
    const updated = res.byCourseId[courseId];
    if (updated && typeof window.crmCloudSaveCourseOutcomeWeight === 'function') {
        window.crmCloudSaveCourseOutcomeWeight(updated);
    }
    window.showToast(`已重置課程權重為 AI 自動計算值（${updated ? updated.weightMultiplier.toFixed(2) : '1.00'}×）。`, 'info');
    return true;
};

window.exportOutcomeWeightsJson = function() {
    const payload = {
        generatedAt: new Date().toISOString(),
        framework: 'UWMS-Outcome-Reinforcement-v1.0',
        guardrailRange: [0.60, 1.50],
        weights: window.COURSE_OUTCOME_WEIGHT_LIST || []
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uwms-outcome-weights-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出課程實證權重歸因報告 (.json)。', 'success');
};

window.lastHqAiReportText = '';

window.buildHqExecutiveStats = function() {
    const clients = window.clientsData || [];
    const orders = window.REFERRAL_ORDERS || [];
    const assessments = window.UNIFIED_ASSESSMENTS || [];
    const services = window.SERVICE_RECORDS || [];
    const weights = window.COURSE_OUTCOME_WEIGHT_LIST || [];

    const lightCounts = { red: 0, yellow: 0, green: 0 };
    clients.forEach(c => {
        const s = `${c.bodyLight || ''} ${c.mindLight || ''}`;
        if (s.includes('🔴') || c.isRedLocked) lightCounts.red++;
        else if (s.includes('🟡')) lightCounts.yellow++;
        else lightCounts.green++;
    });

    const uwmsInsights = (typeof window.computeCrossInstrumentInsights === 'function')
        ? window.computeCrossInstrumentInsights(assessments)
        : { totalCount: assessments.length, distinctInstruments: 0, discrepancyCount: 0, lowestDomainLabel: '—', avgDelta: null };

    const gmv = orders.reduce((sum, o) => sum + Number(o.price || 0), 0);
    const topCourses = weights.filter(w => w.weightMultiplier > 1).slice(0, 5).map(w => ({
        title: w.courseTitle,
        multiplier: w.weightMultiplier,
        dualVerified: w.dualVerifiedCount,
        avgObjDelta: w.avgObjDelta
    }));

    return {
        totalClients: clients.length,
        lightCounts,
        uwmsRecords: uwmsInsights.totalCount,
        distinctInstruments: uwmsInsights.distinctInstruments,
        discrepancyCount: uwmsInsights.discrepancyCount,
        lowestDomainLabel: uwmsInsights.lowestDomainLabel,
        avgFollowupDeltaD6: uwmsInsights.avgDelta,
        totalServiceRecords: services.length,
        totalReferralOrders: orders.length,
        totalGmv: gmv,
        topReinforcedCourses: topCourses
    };
};

window.generateHqAiExecutiveReport = async function() {
    const periodLabel = document.getElementById('hqReportPeriodSelect')?.value || '近 30 天月報';
    const stats = window.buildHqExecutiveStats();
    const outEl = document.getElementById('hqAiReportOutput');
    if (outEl) outEl.innerText = '正在彙整全台去識別化指標並生成 AI 營運洞察報告...';

    let reportMd = '';
    let engineLabel = '本機規則統計摘要';

    try {
        const headers = (typeof window.crmGetApiAuthHeaders === 'function')
            ? await window.crmGetApiAuthHeaders()
            : { 'Content-Type': 'application/json' };
        const res = await fetch('/api/crm-hq-report', {
            method: 'POST',
            headers,
            body: JSON.stringify({ periodLabel, summaryStats: stats })
        });
        if (res.ok) {
            const data = await res.json();
            if (data?.mode === 'gemini_ai' && data.reportMarkdown) {
                reportMd = data.reportMarkdown;
                engineLabel = `Gemini AI (${data.model || 'flash'})`;
            }
        }
    } catch (_) {}

    if (!reportMd) {
        const topLines = stats.topReinforcedCourses.length > 0
            ? stats.topReinforcedCourses.map(c => `- ${c.title}：權重 ${c.multiplier.toFixed(2)}×（雙證改善 ${c.dualVerified} 筆／客觀 ΔD6 ${c.avgObjDelta >= 0 ? '+' : ''}${c.avgObjDelta}）`).join('\n')
            : '- 尚無足夠前後測配對樣本，建議持續累積服務後複測紀錄。';
        reportMd = [
            `# 一點路 (Source 31) 總部營運洞察報告（${periodLabel}）`,
            `> 產出引擎：${engineLabel}｜產出時間：${new Date().toISOString().slice(0, 16).replace('T', ' ')}｜資料屬性：100% 去識別化統計 (Zero-PII)`,
            '',
            '### 1. 全台身心靈平衡概況',
            `- 追蹤個案總數：${stats.totalClients} 位（🟢 綠燈 ${stats.lightCounts.green}／🟡 黃燈 ${stats.lightCounts.yellow}／🔴 紅燈關懷隔離 ${stats.lightCounts.red}）`,
            '- 紅燈個案持續依原則鎖定商業推薦並優先導向外部專業資源。',
            '',
            '### 2. UWMS 多儀器交叉觀察',
            `- 已標準化檢測：${stats.uwmsRecords} 筆（橫跨 ${stats.distinctInstruments} 種工具）`,
            `- 主客觀落差警報：${stats.discrepancyCount} 筆（問卷綠燈但客觀指標偏低）`,
            `- 跨儀器集中弱項：${stats.lowestDomainLabel}｜平均複測 ΔD6：${stats.avgFollowupDeltaD6 === null ? '待複測' : `${stats.avgFollowupDeltaD6 >= 0 ? '+' : ''}${stats.avgFollowupDeltaD6} 分`}`,
            '',
            '### 3. AI 實證成效最佳課程與權重強化建議',
            topLines,
            '',
            '### 4. 跨據點轉介與服務履歷協作觀察',
            `- 累計跨據點服務履歷：${stats.totalServiceRecords} 筆｜轉介工單：${stats.totalReferralOrders} 筆｜累計 GMV：NT$ ${stats.totalGmv.toLocaleString()}`,
            '',
            '### 5. 下期 3 項優先行動建議',
            `1. 優先針對「${stats.lowestDomainLabel}」規劃體驗課與 4 週複測追蹤。`,
            '2. 協助主客觀落差個案安排溫和放鬆體驗，補寫課後交接引導建議。',
            '3. 持續清除示範測試資料並擴充合作老師帳號，提升 AI 實證權重信心度。'
        ].join('\n');
    }

    window.lastHqAiReportText = reportMd;
    if (outEl) outEl.innerText = reportMd;
    window.showToast(`已生成【${periodLabel}】（${engineLabel}）。`, 'success');
    return reportMd;
};

window.copyHqAiReport = async function() {
    if (!window.lastHqAiReportText) {
        window.showToast('請先生成 AI 洞察報告再複製。', 'warning');
        return;
    }
    try { await navigator.clipboard.writeText(window.lastHqAiReportText); } catch (_) {}
    window.showToast('已複製總部 AI 營運洞察報告！', 'success');
};

window.downloadHqAiReportMd = function() {
    if (!window.lastHqAiReportText) {
        window.showToast('請先生成 AI 洞察報告再下載。', 'warning');
        return;
    }
    const blob = new Blob([window.lastHqAiReportText], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `source31-hq-ai-report-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已下載總部 AI 營運洞察報告 (.md)。', 'success');
};

if (window.CrmBus) {
    const refreshWeights = () => { window.recomputeCourseOutcomeWeights(false); };
    window.CrmBus.on('assessments:changed', refreshWeights);
    window.CrmBus.on('services:changed', refreshWeights);
    window.CrmBus.on('courses:changed', refreshWeights);
    window.CrmBus.on('cloud:synced', refreshWeights);
    window.CrmBus.on('auth:changed', refreshWeights);
    window.CrmBus.on('tab:switched', (p) => {
        if (p && (p.tabId === 'assessments' || p.tabId === 'matching')) {
            window.recomputeCourseOutcomeWeights(false);
        }
    });
}

window.CRM_MODULES = window.CRM_MODULES || {};
window.CRM_MODULES.outcomeLearning = true;
