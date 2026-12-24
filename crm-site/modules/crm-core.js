// =========================================================================
// 🧩 CRM 模組化核心 (modules/crm-core.js)
// 包含：CrmBus 輕量事件匯流排、模組註冊表、共用安全工具、預設資料、全域狀態與儲存
// =========================================================================
window.CRM_MODULES = window.CRM_MODULES || {};
window.CrmBus = window.CrmBus || (function() {
    const listeners = new Map();
    return {
        on(event, fn) {
            if (!event || typeof fn !== 'function') return () => {};
            if (!listeners.has(event)) listeners.set(event, new Set());
            listeners.get(event).add(fn);
            return () => this.off(event, fn);
        },
        off(event, fn) {
            const set = listeners.get(event);
            if (set) set.delete(fn);
        },
        emit(event, payload) {
            const set = listeners.get(event);
            if (!set) return 0;
            let count = 0;
            set.forEach(fn => {
                try { fn(payload); count++; } catch (err) { console.warn('[CrmBus]', event, err); }
            });
            return count;
        },
        listEvents() {
            return Array.from(listeners.keys());
        }
    };
})();

/* =========================================================================
   AI 身心健康管理系統 (AI CRM v2.1) - 前端核心控制器
   ========================================================================= */

// ===== 通用安全與 Toast 通知引擎 =====
function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

window.showToast = function(message, type = 'info', duration = 3800) {
    const container = document.getElementById('toastContainer');
    if (!container) {
        console.log(`[Toast:${type}] ${message}`);
        return;
    }

    const icons = {
        success: '✅',
        info: '✦',
        warning: '⚠️',
        error: '❌'
    };
    const toast = document.createElement('div');
    toast.className = `crm-toast crm-toast--${type}`;
    toast.innerHTML = `
        <span class="text-sm shrink-0">${icons[type] || '✦'}</span>
        <div class="flex-1 text-xs font-bold leading-relaxed whitespace-pre-line">${escapeHtml(message)}</div>
        <button type="button" class="text-[#8C827A] hover:text-[#3D3531] text-xs font-black px-1 cursor-pointer" aria-label="關閉通知">✕</button>
    `;

    const closeBtn = toast.querySelector('button');
    const dismiss = () => {
        if (toast.classList.contains('is-leaving')) return;
        toast.classList.add('is-leaving');
        setTimeout(() => toast.remove(), 220);
    };
    if (closeBtn) closeBtn.addEventListener('click', dismiss);

    container.appendChild(toast);
    if (duration > 0) {
        setTimeout(dismiss, duration);
    }
};

// ===== 完全相容層 (Compatibility Layer) =====
window.openInteractiveSurveyModal = function(type) {
    window.openSurveyModal(type);
};

window.filterByTag = function(tag) {
    if (tag === 'all') tag = 'ALL';
    if (tag === '睡眠障礙' || tag === '失眠困擾') tag = '夜眠淺眠';
    if (tag === '焦慮過亢' || tag === '焦慮不振') tag = '心緒緊繃';
    if (tag === '肩頸酸痛' || tag === '日常久坐') tag = '久坐僵硬';
    window.filterClientByTag(tag);
};

// ===== 預設資料庫範本 (可供重置還原) =====
const DEFAULT_TENANTS_DATABASE = [
    { id: 'B1', name: '源點身心靈管理中心', leader: '榮引導師', region: '台北大安', specialty: '芳療薰香, 脈輪能量平衡, 432Hz頌缽音頻', desc: '源點身心靈管理中心致力於提供高品質身心靈平衡與生活關懷服務，結合 AI 軟標籤追蹤與非醫療舒壓體驗。', status: '🟢 正常營運' },
    { id: 'B2', name: '暖光苑身心靈靜心館', leader: '張館長', region: '台北信義', specialty: '432Hz 頌缽手盤音頻, 深度傾聽陪伴', desc: '結合身心靈靜心音頻與一對一深度陪伴支持，專為職場步調緊湊族群提供溫和減壓調適。', status: '🟢 正常營運' },
    { id: 'B3', name: '綠野樂活身心交流館', leader: '李引導師', region: '台中西屯', specialty: '樂齡花草茶席, 活力伸展', desc: '社區型樂活交流與身心靈支持據點，聚焦銀髮陪伴與社區時間銀行社交支持網。', status: '🟢 正常營運' }
];

const DEFAULT_CLIENTS_DATA = [
    {
        id: 'C001', tokenId: 'Token_C001', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '男', ageGroup: '40~60歲', region: '大安',
        bodyLight: '🔴 身:紅 (夜眠極短<5h)', mindLight: '🔴 心:紅 (心緒高度緊繃)', isRedLocked: true,
        tags: ['#生活:補水提醒', '#生活:久坐僵硬', '#狀態:心緒緊繃', '#狀態:夜眠淺眠', '#興趣:音頻靜心'],
        radar: { health: 80, wealth: 25, love: 85, family: 50, work: 15 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: 'LINE前置授權問卷', riskIndex: 62, nervousness: 65, sadness: 48, anger: 30, note: '初次建檔登錄：夜眠偶發不足 5.5h，伴隨退休財務煩憂', recommendedAction: '建議參與 432Hz 夜眠靜心探索' },
            { date: '11/15', source: 'BSRS-5心情溫度計', riskIndex: 74, nervousness: 78, sadness: 56, anger: 35, note: '夜半易醒頻率增加，心情溫度計總分達 11 分', recommendedAction: '啟動一對一關懷追蹤' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 84, nervousness: 86, sadness: 68, anger: 42, note: '口述加班與夜眠不足4小時，心緒緊繃感升高', recommendedAction: '鎖定商業活動並啟動外部專業休眠資源轉介' },
            { date: '11/28', source: '個管追蹤複評', riskIndex: 81, nervousness: 82, sadness: 62, anger: 38, note: '維持紅燈深度關懷與資源隔離，待機轉介外部合作專業機構', recommendedAction: '外部合作單位休眠專業諮詢轉介' }
        ],
        history: '近期夜間休憩品質欠佳，每晚休眠不到4小時，伴隨肩頸緊繃與心緒高度緊繃；屬紅燈深度關懷對象，已鎖定商業推廣並優先對接外部專業資源轉介確認。'
    },
    {
        id: 'C002', tokenId: 'Token_C002', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '女', ageGroup: '20~40歲', region: '大安',
        bodyLight: '🟡 身:黃 (肩頸緊繃)', mindLight: '🟢 心:綠 (心境平穩)', isRedLocked: false,
        tags: ['#生活:久坐僵硬', '#習慣:作息偏晚', '#興趣:手盤音頻'],
        radar: { health: 65, wealth: 60, love: 75, family: 70, work: 80 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: 'LINE前置授權問卷', riskIndex: 58, nervousness: 52, sadness: 32, anger: 25, note: '長期辦公室久坐，肩頸緊繃與作息偏晚習慣', recommendedAction: '建議艾草舒緩與補水提醒' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 51, nervousness: 44, sadness: 28, anger: 20, note: '開始調整睡前儀式，心緒明顯緩和', recommendedAction: '參與 432Hz 聲波手盤音頻體驗' },
            { date: '11/22', source: '體驗後測回饋', riskIndex: 42, nervousness: 34, sadness: 20, anger: 16, note: '肩頸僵硬緩解，入睡時間縮短', recommendedAction: '持續每週一次手盤音頻體驗' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 36, nervousness: 28, sadness: 18, anger: 14, note: '心理維持綠燈穩定，體態與作息剩餘輕微久坐提醒', recommendedAction: '維持生活好習慣並鼓勵茶席社團' }
        ],
        history: '長期辦公桌前久坐導致肩頸微有緊繃，經 432Hz 手盤音頻放鬆後心境維持平穩，持續追蹤作息節奏。'
    },
    {
        id: 'C003', tokenId: 'Token_C003', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '女', ageGroup: '60~80歲', region: '大安',
        bodyLight: '🟢 身:綠 (活力順暢)', mindLight: '🟢 心:綠 (心情愉悅)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#興趣:花草茶席'],
        radar: { health: 88, wealth: 70, love: 90, family: 85, work: 60 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 28, nervousness: 22, sadness: 18, anger: 12, note: '作息規律，每日固定步行 40 分鐘', recommendedAction: '持續社區花草茶席互動' },
            { date: '11/15', source: '社區茶席簽到', riskIndex: 24, nervousness: 20, sadness: 15, anger: 10, note: '參與大安花草茶席心情愉悅', recommendedAction: '維持時間銀行志工參與' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 22, nervousness: 18, sadness: 14, anger: 10, note: '口述精神充沛、夜眠安穩', recommendedAction: '推薦青銀共創手作課程' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 19, nervousness: 15, sadness: 12, anger: 8, note: '身心靈和諧綠燈，社區支持網穩固', recommendedAction: '維持當前保養節奏' }
        ],
        history: '每週參加大安區樂活花草茶席與社區散步團，作息規律且身心靈狀態和諧穩定。'
    },
    {
        id: 'C004', tokenId: 'Token_C004', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '女', ageGroup: '20~40歲', region: '信義',
        bodyLight: '🔴 身:紅 (頭部緊繃疲勞)', mindLight: '🟡 心:黃 (職場步調緊湊)', isRedLocked: true,
        tags: ['#狀態:心緒緊繃', '#習慣:作息偏晚', '#興趣:音頻靜心'],
        radar: { health: 55, wealth: 75, love: 60, family: 65, work: 85 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: 'EAP職場靜心自評', riskIndex: 64, nervousness: 68, sadness: 45, anger: 38, note: '金融季末高工時，每週頭部緊繃疲勞 2 次', recommendedAction: '引導呼吸減壓與作息調整' },
            { date: '11/15', source: 'LINE OA對話', riskIndex: 76, nervousness: 75, sadness: 52, anger: 44, note: '頭部長期緊繃疲勞加劇伴隨夜眠斷續', recommendedAction: '暫停高強度課並啟動關懷' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 82, nervousness: 79, sadness: 58, anger: 40, note: '口述太陽穴緊繃與工作步調壓力', recommendedAction: '鎖定商業活動並安排外部專業資源了解' },
            { date: '11/28', source: '個管複評', riskIndex: 78, nervousness: 74, sadness: 54, anger: 36, note: '保持紅燈深度關懷隔離，待外部專業資源回報後再銜接 528Hz 音頻靜心', recommendedAction: '特約合作單位外部專業諮詢轉介' }
        ],
        history: '金融業高工時導致頭部緊繃疲勞與夜晚不易放鬆入眠，屬身體紅燈深度關懷對象，已鎖定商業活動推廣並協助對接外部專業評估。'
    },
    {
        id: 'C005', tokenId: 'Token_C005', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '男', ageGroup: '40~60歲', region: '信義',
        bodyLight: '🟡 身:黃 (代謝節奏偏緩)', mindLight: '🟡 心:黃 (心緒偶有波動)', isRedLocked: false,
        tags: ['#生活:補水提醒', '#生活:久坐僵硬', '#習慣:作息偏晚'],
        radar: { health: 60, wealth: 85, love: 70, family: 75, work: 70 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '穿戴生活紀錄歸一化', riskIndex: 60, nervousness: 48, sadness: 30, anger: 22, note: '作息與體態待微調與飲水不足', recommendedAction: '納入草本淨化飲與快走計畫' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 54, nervousness: 45, sadness: 28, anger: 20, note: '減少消夜但應酬後仍夜眠偏淺', recommendedAction: '持續飲水打卡與 432Hz 放鬆' },
            { date: '11/22', source: 'BSRS-5心情溫度計', riskIndex: 48, nervousness: 40, sadness: 25, anger: 18, note: '緊繃壓力分數較前測下降 2 分', recommendedAction: '建議報名伸展紓壓課程' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 45, nervousness: 38, sadness: 22, anger: 16, note: '呈穩步改善趨勢，維持黃燈關懷', recommendedAction: '維持身心靈保養步調' }
        ],
        history: '外食頻繁且久坐，體態平衡節奏偏緩與夜眠偏淺，已排入草本茶席與動態伸展生活調整。'
    },
    {
        id: 'C006', tokenId: 'Token_C006', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '女', ageGroup: '40~60歲', region: '信義',
        bodyLight: '🟢 身:綠 (瑜伽伸展保養)', mindLight: '🟢 心:綠 (平靜穩定)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#興趣:手盤音頻'],
        radar: { health: 92, wealth: 80, love: 85, family: 90, work: 65 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 26, nervousness: 20, sadness: 16, anger: 10, note: '定期瑜伽與音頻保養', recommendedAction: '維持現行保養節奏' },
            { date: '11/15', source: '體驗後測回饋', riskIndex: 22, nervousness: 18, sadness: 14, anger: 8, note: '手盤音頻課後夜眠安穩度佳', recommendedAction: '鼓勵擔任同儕陪伴小老師' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 20, nervousness: 16, sadness: 12, anger: 8, note: '作息穩定、心情平靜', recommendedAction: '維持每週社區音頻靜心' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 18, nervousness: 14, sadness: 10, anger: 8, note: '全人均衡綠燈優良狀態', recommendedAction: '維持樂活生活對策' }
        ],
        history: '定期參與信義據點手盤音頻與正念伸展體驗，整體身心靈平衡指數表現優異。'
    },
    {
        id: 'C007', tokenId: 'Token_C007', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '男', ageGroup: '60~80歲', region: '西屯',
        bodyLight: '🔴 身:紅 (行動步伐較緩)', mindLight: '🟡 心:黃 (渴望同儕陪伴)', isRedLocked: true,
        tags: ['#狀態:肌力需保養', '#興趣:樂齡伸展', '#興趣:花草茶席'],
        radar: { health: 48, wealth: 70, love: 60, family: 85, work: 30 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 68, nervousness: 52, sadness: 60, anger: 22, note: '上下樓梯雙腿微感緊繃僵硬、減少外出社交', recommendedAction: '安排長照 1966 評估與同儕關懷訪視' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 77, nervousness: 58, sadness: 66, anger: 24, note: '獨居午後易感孤單且行走乏力', recommendedAction: '啟動長照 1966 外部資源轉介' },
            { date: '11/22', source: '長照行政轉介確認', riskIndex: 75, nervousness: 54, sadness: 58, anger: 20, note: '已完成外部專業諮詢轉介並搭配志工茶席陪伴', recommendedAction: '維持外部資源追蹤＋社會陪伴' },
            { date: '11/28', source: '週追蹤複評', riskIndex: 71, nervousness: 48, sadness: 50, anger: 18, note: '心緒孤單感略降，持續追蹤日常活動進度', recommendedAction: '配合長照 1966 關懷資源與茶席社交互動' }
        ],
        history: '樂齡夥伴雙腿行動步伐較緩且近期渴望同儕陪伴，已鎖定一般商業推薦並啟動長照 1966 資源聯繫與花草茶席志工陪伴。'
    },
    {
        id: 'C008', tokenId: 'Token_C008', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '女', ageGroup: '40~60歲', region: '西屯',
        bodyLight: '🟢 身:綠 (體能充沛)', mindLight: '🟢 心:綠 (樂觀開朗)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#興趣:花草茶席'],
        radar: { health: 95, wealth: 65, love: 92, family: 95, work: 50 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 18, nervousness: 14, sadness: 10, anger: 8, note: '西屯志工組長體能充沛', recommendedAction: '持續帶隊樂齡茶席' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 16, nervousness: 12, sadness: 10, anger: 8, note: '本週帶領 2 場社區共餐成就感高', recommendedAction: '維持時間銀行時數累積' },
            { date: '11/22', source: '週追蹤微問卷', riskIndex: 15, nervousness: 12, sadness: 8, anger: 6, note: '身心靈穩定度滿分群組', recommendedAction: '社區樂活交流楷模' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 14, nervousness: 10, sadness: 8, anger: 6, note: '持續綠燈和諧狀態', recommendedAction: '維持志工推廣任務' }
        ],
        history: '西屯社區時間銀行志工組長，熱情帶領樂齡花草茶席活動。'
    },
    {
        id: 'C009', tokenId: 'Token_C009', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '男', ageGroup: '20~40歲', region: '西屯',
        bodyLight: '🟡 身:黃 (運動後需舒緩)', mindLight: '🟢 心:綠 (精力旺盛)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#生活:補水提醒'],
        radar: { health: 75, wealth: 55, love: 70, family: 65, work: 85 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '穿戴生活紀錄歸一化', riskIndex: 49, nervousness: 34, sadness: 20, anger: 24, note: '籃球訓練後運動後體能消耗與補水不足', recommendedAction: '安排全身伸展與水分補充' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 44, nervousness: 30, sadness: 18, anger: 20, note: '芳療伸展放鬆後肩背緊繃改善', recommendedAction: '持續運動前暖身' },
            { date: '11/22', source: '體驗後測回饋', riskIndex: 39, nervousness: 26, sadness: 16, anger: 18, note: '艾草芳療舒緩體驗回饋佳', recommendedAction: '維持黃燈運動保養追蹤' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 35, nervousness: 24, sadness: 14, anger: 15, note: '活力恢復良好，持續補充水分', recommendedAction: '每兩週檢視一次伸展狀態' }
        ],
        history: '中科工程師運動頻率高但補水習慣尚待補強，運動後肩背偶感緊繃需舒緩放鬆。'
    },
    {
        id: 'C010', tokenId: 'Token_C010', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '女', ageGroup: '80~100歲', region: '西屯',
        bodyLight: '🟢 身:綠 (長青和諧)', mindLight: '🟢 心:綠 (慈祥平靜)', isRedLocked: false,
        tags: ['#興趣:花草茶席', '#習慣:規律運動'],
        radar: { health: 85, wealth: 90, love: 95, family: 98, work: 20 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 24, nervousness: 18, sadness: 12, anger: 8, note: '家人陪伴參與長青茶席心情平靜', recommendedAction: '持續社區社交參與' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 21, nervousness: 16, sadness: 10, anger: 6, note: '口述食慾與夜眠皆平穩', recommendedAction: '維持每週草本茶會' },
            { date: '11/22', source: '週追蹤微問卷', riskIndex: 20, nervousness: 15, sadness: 10, anger: 6, note: '家庭支持網滿分', recommendedAction: '維持現行樂活作息' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 18, nervousness: 14, sadness: 9, anger: 6, note: '高壽長青綠燈穩定', recommendedAction: '持續社區陪伴關懷' }
        ],
        history: '每週由家人陪同參與社區長青草本茶席，家庭與社區支持網極為穩固。'
    }
];

const DEFAULT_COURSES_DATABASE = [
    {
        id: 'CRS01',
        title: '528Hz 水晶缽深層靜心與好眠放鬆工作坊',
        provider: 'B1 源點身心靈',
        price: 2400,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#狀態:夜眠淺眠', '#狀態:心緒緊繃', '#生活:久坐僵硬', '情緒舒壓活動'],
        desc: '結合 528Hz 天然頌缽共振與芳療精油嗅吸，引導深度紓壓靜心，舒緩日常緊繃感並找回安穩休憩節奏。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    },
    {
        id: 'CRS02',
        title: '一對一職場減壓對話與心靈陪伴沙龍',
        provider: 'B2 暖光苑',
        price: 2800,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#狀態:心緒緊繃', '#習慣:作息偏晚', '#步調緊湊', '情緒舒壓活動'],
        desc: '由身心靈引導師進行深度傾聽與陪伴，專為工作步調緊湊與需要情緒舒緩的夥伴設計之非醫療支持課程。',
        url: 'https://warm-light.clinic/book'
    },
    {
        id: 'CRS03',
        title: '樂齡草本養生茶席與太極活力伸展班',
        provider: 'B3 綠野樂活',
        price: 1800,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#狀態:肌力需保養', '#興趣:花草茶席', '#生活:久坐僵硬', '動態伸展活動', '社區陪伴活動'],
        desc: '社區銀髮族熱門聚會，享受養生草本茶飲並進行溫和肌力伸展與同儕社交交流。',
        url: 'https://green-field.org.tw/tea'
    },
    {
        id: 'CRS04',
        title: '溫熱艾草芳療舒壓與全身伸展放鬆課',
        provider: 'B1 源點身心靈',
        price: 1800,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#生活:久坐僵硬', '#狀態:肌力需保養', '動態伸展活動', '芳療舒壓'],
        desc: '採用溫熱艾草精油配合全身延展舒緩，溫和釋放長期久坐產生的肩頸與腰背緊繃感。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    }
];

const DEFAULT_REFERRAL_ORDERS = [
    {
        id: 'REF20260801',
        clientId: 'C001',
        clientName: 'C001 (Token_C001)',
        fromTenant: 'B1 源點身心靈',
        toTenant: 'B2 暖光苑',
        courseId: 'CRS02',
        courseTitle: '一對一職場減壓對話與心靈陪伴沙龍',
        price: 2800,
        referralCommission: 280,
        supportCommission: 140,
        platformFee: 140,
        hostRevenue: 2240,
        status: '💰 已結算',
        date: '2026-08-24 10:15',
        fitScore: 98
    },
    {
        id: 'REF20260802',
        clientId: 'C004',
        clientName: 'C004 (Token_C004)',
        fromTenant: 'B2 暖光苑',
        toTenant: 'B1 源點身心靈',
        courseId: 'CRS01',
        courseTitle: '528Hz 水晶缽深層靜心與好眠放鬆工作坊',
        price: 2400,
        referralCommission: 240,
        supportCommission: 120,
        platformFee: 120,
        hostRevenue: 1920,
        status: '🔵 服務完成',
        date: '2026-08-24 11:30',
        fitScore: 95
    },
    {
        id: 'REF20260803',
        clientId: 'C007',
        clientName: 'C007 (Token_C007)',
        fromTenant: 'B3 綠野樂活',
        toTenant: 'B1 源點身心靈',
        courseId: 'CRS04',
        courseTitle: '溫熱艾草芳療舒壓與全身伸展放鬆課',
        price: 1800,
        referralCommission: 180,
        supportCommission: 90,
        platformFee: 90,
        hostRevenue: 1440,
        status: '🟢 進行中',
        date: '2026-08-24 14:20',
        fitScore: 92
    },
    {
        id: 'REF20260804',
        clientId: 'C002',
        clientName: 'C002 (Token_C002)',
        fromTenant: 'B1 源點身心靈',
        toTenant: 'B3 綠野樂活',
        courseId: 'CRS03',
        courseTitle: '樂齡草本養生茶席與太極活力伸展班',
        price: 1800,
        referralCommission: 180,
        supportCommission: 90,
        platformFee: 90,
        hostRevenue: 1440,
        status: '🟡 待承接',
        date: '2026-08-24 15:45',
        fitScore: 88
    }
];

const DEFAULT_MATCHING_LOGS = [
    '[15:45:10] [發起轉介] B1 源點 將個案 C002 轉介至 B3 綠野樂活 [樂齡草本養生茶席]，建立工單 REF20260804 (待承接)。',
    '[14:20:05] [承接確認] B1 源點 成功接單個案 C007 [溫熱艾草芳療舒壓]，轉為進行中，預估轉介分潤 NT$ 180。',
    '[11:30:22] [完課回報] B1 源點 回報個案 C004 已完成 [528Hz 水晶缽靜心工作坊] 體驗活動，待管理者撥款。',
    '[10:15:00] [清算撥款] 系統成功結算工單 REF20260801：發放轉介方 NT$ 280 (10%)、協助角色 NT$ 140 (5%)、承接據點實收 NT$ 2,240 (80%)。'
];

const DEFAULT_BROADCASTS = [
    {
        id: 'BRD001',
        target: 'ALL',
        targetLabel: '🌐 全台所有加盟據點',
        message: '本週「528Hz 水晶缽深層靜心與好眠放鬆工作坊」已開放跨據點轉介媒合名額，歡迎推薦給黃／綠燈夜眠淺眠夥伴體驗。',
        sender: '👑 HQ 生態圈總控大腦',
        time: '今日 09:30'
    },
    {
        id: 'BRD002',
        target: 'B2',
        targetLabel: '🏪 B2 暖光苑身心靈靜心館',
        message: '請於今日完成 C004 個案關懷紀錄同步，系統將自動計算四方 20% 服務分潤清算。',
        sender: '👑 HQ 生態圈總控大腦',
        time: '今日 11:15'
    }
];

function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
}

// ===== 系統全域狀態 =====
window.TENANTS_DATABASE = cloneData(DEFAULT_TENANTS_DATABASE);
window.clientsData = cloneData(DEFAULT_CLIENTS_DATA);
window.COURSES_DATABASE = cloneData(DEFAULT_COURSES_DATABASE);
window.REFERRAL_ORDERS = cloneData(DEFAULT_REFERRAL_ORDERS);
window.MATCHING_LOGS = cloneData(DEFAULT_MATCHING_LOGS);
window.MESH_BROADCASTS = cloneData(DEFAULT_BROADCASTS);
window.MEDICAL_REFERRALS = [];

window.currentTenantId = 'HQ';
window.currentTagFilter = 'ALL';
window.currentMatchingCourseId = null;
window.currentDetailClientId = null;
window.currentSurveyType = 'bsrs';
window.analyticsStats = { multimodalCount: 42, ocrCount: 15 };
window.operatingMode = 'demo';
window.lastDiagnosticResult = null;
window.biRadarChartInstance = null;
window.biRiskChartInstance = null;
window.clientTrendChartInstance = null;

// ===== 燈號樣式動態判定輔助 =====
function getLightBadgeClass(text) {
    const str = String(text || '');
    if (str.includes('🔴')) return 'bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]';
    if (str.includes('🟡')) return 'bg-[#FFF3E0] text-[#E65100] border border-[#FFE0B2]';
    if (str.includes('🟢')) return 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]';
    return 'bg-[#FAF8F5] text-[#6B615B] border border-[#F0EBE1]';
}

function getRiskWeight(client) {
    const combined = `${client.bodyLight || ''} ${client.mindLight || ''}`;
    if (combined.includes('🔴')) return 3;
    if (combined.includes('🟡')) return 2;
    return 1;
}

function getLightLevel(client) {
    const combined = `${client.bodyLight || ''} ${client.mindLight || ''}`;
    if (combined.includes('🔴')) return 'red';
    if (combined.includes('🟡')) return 'yellow';
    return 'green';
}

function rebuildClientPrescription(client) {
    if (!client) return;
    if (window.WellnessDiagnosisDB && typeof window.WellnessDiagnosisDB.generatePrescription === 'function') {
        const r = client.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
        const drives = {
            health: (r.health || 0) / 100,
            wealth: (r.wealth || 0) / 100,
            emotion: (r.love || 0) / 100,
            family: (r.family || 0) / 100,
            career: (r.work || 0) / 100
        };
        const level = getLightLevel(client);
        const bodyStatus = (client.bodyLight || '').includes('🔴') ? 'red' : ((client.bodyLight || '').includes('🟡') ? 'yellow' : 'green');
        const mindStatus = (client.mindLight || '').includes('🔴') ? 'red' : ((client.mindLight || '').includes('🟡') ? 'yellow' : 'green');
        const lightInfo = window.WellnessDiagnosisDB.LightDiagnosisMap[level] || window.WellnessDiagnosisDB.LightDiagnosisMap.yellow;

        const driveScores = [
            { name: 'health', score: drives.health },
            { name: 'wealth', score: drives.wealth },
            { name: 'emotion', score: drives.emotion },
            { name: 'family', score: drives.family },
            { name: 'career', score: drives.career }
        ].sort((a, b) => a.score - b.score);

        const weakDrives = driveScores.filter(d => d.score < 0.6).slice(0, 2);
        let brainSummary = '';
        if (weakDrives.length > 0) {
            brainSummary = weakDrives.map((wd, idx) => {
                const adv = window.WellnessDiagnosisDB.DriveDiagnosisMap[wd.name];
                return `${idx + 1}. 關注【${adv.name}】偏低 (數值: ${Math.round(wd.score * 100)}%)\n＊引導師建議：${adv.advice}\n＊推薦體驗：${adv.course}`;
            }).join('\n');
        } else {
            brainSummary = '1. 五核心人生動力發展均衡 (>60%)，建議持續維持身心靈保養作息。';
        }

        const primaryLight = (bodyStatus === 'red' || mindStatus === 'red') ? 'red' : ((bodyStatus === 'yellow' || mindStatus === 'yellow') ? 'yellow' : 'green');
        const pLightObj = window.WellnessDiagnosisDB.LightDiagnosisMap[primaryLight] || lightInfo;
        const weakDriveKeyMap = { health: '健康', wealth: '財富', emotion: '愛情', family: '家庭', career: '工作' };
        const weakDriveLabel = weakDrives[0] ? (weakDriveKeyMap[weakDrives[0].name] || '') : '';
        const expertRule = typeof window.matchDecoupledExpertRule === 'function'
            ? window.matchDecoupledExpertRule(primaryLight, client.tags || [], weakDriveLabel)
            : null;

        client.isRedLocked = primaryLight === 'red';
        client.aiPrescription = {
            light: pLightObj.name,
            lightDesc: pLightObj.statusText,
            therapy: expertRule
                ? [
                    `① 芳療與嗅覺 (${expertRule.rule_code}｜${expertRule.drive_focus || '健康'})：${expertRule.essential_oil}`,
                    `② 音頻與頻率共振：${expertRule.sound_therapy}`,
                    expertRule.body_practice ? `③ 身體覺察與能量流動：${expertRule.body_practice}` : '',
                    expertRule.mind_spirit_practice ? `④ 心靈覺察與靈性探索：${expertRule.mind_spirit_practice}` : '',
                    expertRule.lifestyle_ritual ? `⑤ 自然場域與生活儀式：${expertRule.lifestyle_ritual}` : '',
                    `⑥ 時間銀行／轉介防線：${expertRule.community_action}`,
                    `規則維護引導師：${expertRule.expert_author}`
                ].filter(Boolean).join('\n')
                : `日常體驗推薦：${pLightObj.therapies}\n生活關懷互動：${pLightObj.socialCare}`,
            brain: brainSummary,
            expertRule
        };
    }
}
window.rebuildClientPrescription = rebuildClientPrescription;

// ===== 幾何極座標精確算繪五核心 SVG 小雷達圖 (完整 viewBox 不裁切) =====
window.buildPreciseSvgRadar = function(r) {
    const health = (r && r.health !== undefined) ? r.health : 80;
    const wealth = (r && r.wealth !== undefined) ? r.wealth : 25;
    const love = (r && r.love !== undefined) ? r.love : 85;
    const family = (r && r.family !== undefined) ? r.family : 50;
    const work = (r && r.work !== undefined) ? r.work : 15;

    const cx = 110;
    const cy = 62;
    const maxR = 34;

    const angles = [
        -Math.PI / 2,
        -Math.PI / 10,
        3 * Math.PI / 10,
        7 * Math.PI / 10,
        -9 * Math.PI / 10
    ];

    const vals = [health, wealth, love, family, work];
    const points = [];

    for (let i = 0; i < 5; i++) {
        const ratio = Math.max(0, Math.min(100, vals[i])) / 100;
        const currentR = maxR * ratio;
        const x = Math.round((cx + currentR * Math.cos(angles[i])) * 10) / 10;
        const y = Math.round((cy + currentR * Math.sin(angles[i])) * 10) / 10;
        points.push(`${x},${y}`);
    }

    const polyPoints = points.join(' ');
    const bgOuterPoints = angles.map(a => `${Math.round((cx + maxR * Math.cos(a)) * 10) / 10},${Math.round((cy + maxR * Math.sin(a)) * 10) / 10}`).join(' ');
    const bgInnerPoints = angles.map(a => `${Math.round((cx + maxR * 0.5 * Math.cos(a)) * 10) / 10},${Math.round((cy + maxR * 0.5 * Math.sin(a)) * 10) / 10}`).join(' ');

    return `
        <div class="flex flex-col items-center justify-center">
            <svg viewBox="0 0 220 120" class="w-[186px] h-[100px] mx-auto overflow-visible">
                <polygon points="${bgOuterPoints}" fill="none" stroke="#EAE4DC" stroke-width="1.2"/>
                <polygon points="${bgInnerPoints}" fill="none" stroke="#EAE4DC" stroke-width="1" stroke-dasharray="2,2"/>
                ${angles.map(a => `<line x1="${cx}" y1="${cy}" x2="${Math.round((cx + maxR * Math.cos(a)) * 10) / 10}" y2="${Math.round((cy + maxR * Math.sin(a)) * 10) / 10}" stroke="#EAE4DC" stroke-width="1"/>`).join('')}
                <polygon points="${polyPoints}" fill="rgba(216,105,121,0.28)" stroke="#D86979" stroke-width="2"/>
                ${points.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="2.6" fill="#D86979"/>`).join('')}
                <text x="110" y="14" font-size="8.5" font-weight="bold" fill="#D86979" text-anchor="middle">❤️活力 ${health}%</text>
                <text x="150" y="50" font-size="8" font-weight="bold" fill="#D99B4E" text-anchor="start">🪙財富 ${wealth}%</text>
                <text x="136" y="111" font-size="8" font-weight="bold" fill="#8C76A6" text-anchor="start">🌸感情 ${love}%</text>
                <text x="84" y="111" font-size="8" font-weight="bold" fill="#2E7D32" text-anchor="end">🏡家庭 ${family}%</text>
                <text x="70" y="50" font-size="8" font-weight="bold" fill="#3D3531" text-anchor="end">💼事業 ${work}%</text>
            </svg>
        </div>
    `;
};

// ===== 下拉選單同步器 =====
window.syncAllClientSelects = function() {
    const clients = window.clientsData || [];
    const selectIds = ['nlpClientSelect', 'evalClientIdSelect', 'surveyClientSelect'];

    selectIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const prev = el.value;
        el.innerHTML = '';
        clients.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            const mainTag = (c.tags && c.tags[0]) ? c.tags[0].replace('#', '') : '身心靈保養';
            opt.innerText = `${c.id} (${c.gender}/${c.ageGroup}/${c.region} - ${c.tenantName || '據點'} | ${mainTag})`;
            el.appendChild(opt);
        });
        if (prev && clients.some(c => c.id === prev)) {
            el.value = prev;
        }
    });

    const biSelect = document.getElementById('biRadarClientSelect');
    if (biSelect) {
        const prevBi = biSelect.value || 'AVG';
        biSelect.innerHTML = '<option value="AVG">全體平均 vs 身心靈和諧基準</option>';
        clients.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.innerText = `${c.id} (${c.gender}/${c.region}) vs 身心靈基準`;
            biSelect.appendChild(opt);
        });
        if (prevBi === 'AVG' || clients.some(c => c.id === prevBi)) {
            biSelect.value = prevBi;
        }
    }
};

window.syncTenantSelects = function() {
    const tenants = window.TENANTS_DATABASE || [];

    const topSelect = document.getElementById('currentTenantSelect');
    if (topSelect) {
        const prev = topSelect.value || window.currentTenantId || 'HQ';
        topSelect.innerHTML = '<option value="HQ">👑 HQ : 生態圈總控大腦 (總管理者 - 全權限)</option>';
        tenants.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t.id;
            opt.innerText = `🏪 ${t.id} : ${t.name} (${t.region})`;
            topSelect.appendChild(opt);
        });
        topSelect.value = prev;
    }

    const providerSelect = document.getElementById('newCourseProvider');
    if (providerSelect) {
        const prev = providerSelect.value;
        providerSelect.innerHTML = '';
        tenants.forEach(t => {
            const label = `${t.id} ${t.name.replace(/管理中心|身心諮商診所|社區健康管理中心|身心靈靜心館|樂活身心交流館/g, '')}`;
            const opt = document.createElement('option');
            opt.value = label;
            opt.innerText = `${t.id} ${t.name}`;
            providerSelect.appendChild(opt);
        });
        if (prev) providerSelect.value = prev;
    }

    const meshSelect = document.getElementById('meshTargetSelect');
    if (meshSelect) {
        const prev = meshSelect.value || 'ALL';
        meshSelect.innerHTML = '<option value="ALL">🌐 全台所有加盟據點</option>';
        tenants.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t.id;
            opt.innerText = `🏪 ${t.id} ${t.name}`;
            meshSelect.appendChild(opt);
        });
        meshSelect.value = prev;
    }

    ['crmLoginTenantSelect', 'crmRegTenantSelect', 'memberTenantSelect'].forEach(selId => {
        const el = document.getElementById(selId);
        if (!el) return;
        const prev = el.value;
        el.innerHTML = selId === 'memberTenantSelect' ? '<option value="HQ">👑 HQ 總控</option>' : '';
        tenants.forEach(t => {
            const opt = document.createElement('option');
            opt.value = t.id;
            opt.innerText = `🏪 ${t.id} : ${t.name} (${t.region})`;
            el.appendChild(opt);
        });
        if (prev && Array.from(el.options).some(o => o.value === prev)) {
            el.value = prev;
        }
    });
};

// ===== CRM KPI 動態更新 =====
window.updateCrmKpis = function() {
    const allClients = window.clientsData || [];
    const currTenant = window.currentTenantId || 'HQ';
    const scopeClients = currTenant === 'HQ' ? allClients : allClients.filter(c => c.tenantId === currTenant);
    const targetList = scopeClients.length > 0 ? scopeClients : allClients;

    const totalEl = document.getElementById('kpiTotalClients');
    const improveEl = document.getElementById('kpiImproveRate');
    const riskTagsEl = document.getElementById('kpiRiskTags');
    const avgTrackEl = document.getElementById('kpiAvgTracking');

    const greenOrYellow = targetList.filter(c => getLightLevel(c) !== 'red').length;
    const stableRate = targetList.length ? ((greenOrYellow / targetList.length) * 100).toFixed(1) : '0.0';

    const tagSet = new Set();
    let radarSum = 0;
    targetList.forEach(c => {
        (c.tags || []).forEach(t => tagSet.add(t));
        const r = c.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
        radarSum += (r.health + r.wealth + r.love + r.family + r.work) / 5;
    });
    const avgBalance = targetList.length ? (radarSum / targetList.length).toFixed(1) : '0.0';

    if (totalEl) totalEl.innerText = `${targetList.length} 位`;
    if (improveEl) improveEl.innerText = `${stableRate}%`;
    if (riskTagsEl) riskTagsEl.innerText = `${tagSet.size} 個`;
    if (avgTrackEl) avgTrackEl.innerText = `${avgBalance}%`;

    const nlpKpiCount = document.getElementById('nlpKpiCount');
    const nlpKpiOcrCount = document.getElementById('nlpKpiOcrCount');
    if (nlpKpiCount) nlpKpiCount.innerText = `${window.analyticsStats.multimodalCount} 次`;
    if (nlpKpiOcrCount) nlpKpiOcrCount.innerText = `${window.analyticsStats.ocrCount} 份`;
};


window.changeTenantContext = function(tenantId) {
    const authSt = window.crmAuthState;
    if (authSt?.isAuthenticated && authSt.status === 'active' && authSt.role !== 'hq_admin') {
        const allowedId = authSt.tenantId || 'B1';
        if (tenantId && tenantId !== allowedId) {
            const sel = document.getElementById('currentTenantSelect');
            if (sel && Array.from(sel.options).some(o => o.value === allowedId)) {
                sel.value = allowedId;
            }
            window.showToast(`依據點權限已鎖定僅可檢視所屬據點【${allowedId}】。`, 'warning');
            tenantId = allowedId;
        }
    }
    window.currentTenantId = tenantId || 'HQ';

    const roleBadge = document.getElementById('roleBadge');
    const userAvatar = document.getElementById('userAvatar');
    const userName = document.getElementById('userName');
    const sidebarLabel = document.getElementById('sidebarTenantLabel');

    const allClients = window.clientsData || [];
    if (window.currentTenantId === 'HQ') {
        if (roleBadge) {
            roleBadge.innerText = `👑 總管理者視角 (全台 ${allClients.length} 位個案)`;
            roleBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D86979]/10 text-[#D86979] border border-[#D86979]/20 whitespace-nowrap';
        }
        if (userAvatar) userAvatar.innerText = '總';
        if (userName) userName.innerText = '系統總管理者 (HQ)';
        if (sidebarLabel) sidebarLabel.innerText = 'HQ 生態圈總控大腦 (總管理者)';
    } else {
        const tenant = (window.TENANTS_DATABASE || []).find(t => t.id === window.currentTenantId);
        const myCount = allClients.filter(c => c.tenantId === window.currentTenantId).length;
        const otherCount = allClients.length - myCount;
        const leaderName = tenant ? tenant.leader : '駐點引導師';
        const tenantShort = tenant ? tenant.name.replace(/管理中心|身心諮商診所|社區健康管理中心|身心靈靜心館|樂活身心交流館/g, '') : window.currentTenantId;

        if (roleBadge) {
            roleBadge.innerText = `🏪 ${window.currentTenantId} ${tenantShort}視角 (${myCount} 本據點 / ${otherCount} 跨據點)`;
            roleBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#8C76A6]/10 text-[#8C76A6] border border-[#8C76A6]/20 whitespace-nowrap';
        }
        if (userAvatar) userAvatar.innerText = leaderName.slice(0, 1) || '師';
        if (userName) userName.innerText = `${leaderName} (${window.currentTenantId})`;
        if (sidebarLabel) sidebarLabel.innerText = `${window.currentTenantId} ${tenantShort} (${leaderName})`;
    }

    if (window.CrmBus) {
        window.CrmBus.emit('tenant:changed', { tenantId: window.currentTenantId });
    }
};

// ===== 全域 Tab 導覽切換引擎 =====
window.switchTab = function(tabId) {
    let targetId = tabId;
    if (tabId === 'ai') targetId = 'nlp';
    if (tabId === 'bi') targetId = 'analytics';

    const allViews = [
        'view-crm', 'view-nlp', 'view-survey', 'view-assessments', 'view-analytics',
        'view-directory', 'view-matching', 'view-incentive',
        'view-powerteam', 'view-tenants', 'view-mesh', 'view-siti-lab'
    ];

    allViews.forEach(vId => {
        const el = document.getElementById(vId);
        if (el) {
            el.classList.add('hidden');
            el.style.display = 'none';
        }
    });

    const targetEl = document.getElementById(`view-${targetId}`);
    if (targetEl) {
        targetEl.classList.remove('hidden');
        targetEl.style.display = 'flex';
    }

    const allTabBtns = [
        'tab-crm', 'tab-nlp', 'tab-survey', 'tab-assessments', 'tab-analytics', 'tab-directory',
        'tab-matching', 'tab-incentive', 'tab-powerteam', 'tab-tenants', 'tab-mesh', 'tab-siti-lab'
    ];

    allTabBtns.forEach(btnId => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        if (btnId === `tab-${targetId}`) {
            btn.className = 'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-[#D86979] via-[#C97A75] to-[#8C76A6] text-white shadow-md transition-all font-bold text-xs cursor-pointer';
        } else {
            btn.className = 'w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl hover:bg-[#FAF8F5] transition-all text-xs font-bold text-[#7C726A] cursor-pointer';
        }
    });

    if (targetId === 'crm') {
        if (typeof window.renderClientTable === 'function') window.renderClientTable();
        if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
    } else if (targetId === 'nlp') {
        if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
        if (typeof window.updateCrmKpis === 'function') window.updateCrmKpis();
    } else if (targetId === 'analytics') {
        if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
        if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView();
    } else if (targetId === 'matching') {
        if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
    } else if (targetId === 'incentive') {
        if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
    } else if (targetId === 'directory') {
        if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
        if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
    } else if (targetId === 'tenants') {
        if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
    } else if (targetId === 'mesh') {
        if (typeof window.renderMeshBroadcasts === 'function') window.renderMeshBroadcasts();
    }

    if (window.CrmBus) {
        window.CrmBus.emit('tab:switched', { tabId: targetId });
    }
};

window.switchSystemMode = function(mode) {
    const authSt = window.crmAuthState;
    if (mode === 'platform' && authSt?.isAuthenticated && authSt.status === 'active' && authSt.role === 'teacher') {
        window.showToast('目前登入為合作老師身分，僅開放「SaaS 租戶端」管理個資與日常追蹤。', 'warning');
        mode = 'saas';
    }
    const menuSaas = document.getElementById('menuSaas');
    const menuPlatform = document.getElementById('menuPlatform');
    const btnSaas = document.getElementById('modeBtnSaas');
    const btnPlatform = document.getElementById('modeBtnPlatform');

    if (mode === 'platform') {
        if (menuSaas) { menuSaas.classList.add('hidden'); menuSaas.style.display = 'none'; }
        if (menuPlatform) { menuPlatform.classList.remove('hidden'); menuPlatform.style.display = 'block'; }
        if (btnSaas) btnSaas.className = 'py-2 px-2 rounded-xl font-extrabold text-[11px] whitespace-nowrap transition-all text-[#8C827A] hover:text-[#3D3531] cursor-pointer';
        if (btnPlatform) btnPlatform.className = 'py-2 px-2 rounded-xl font-extrabold text-[11px] whitespace-nowrap transition-all bg-gradient-to-r from-[#D86979] to-[#8C76A6] text-white shadow-xs cursor-pointer';
        window.switchTab('matching');
    } else {
        if (menuPlatform) { menuPlatform.classList.add('hidden'); menuPlatform.style.display = 'none'; }
        if (menuSaas) { menuSaas.classList.remove('hidden'); menuSaas.style.display = 'block'; }
        if (btnPlatform) {
            btnPlatform.className = 'py-2 px-2 rounded-xl font-extrabold text-[11px] whitespace-nowrap transition-all text-[#8C827A] hover:text-[#3D3531] cursor-pointer';
            if (authSt?.isAuthenticated && authSt.status === 'active' && authSt.role === 'teacher') {
                btnPlatform.classList.add('hidden');
            }
        }
        if (btnSaas) btnSaas.className = 'py-2 px-2 rounded-xl font-extrabold text-[11px] whitespace-nowrap transition-all bg-gradient-to-r from-[#D86979] to-[#8C76A6] text-white shadow-xs cursor-pointer';
        window.switchTab('crm');
    }
};


// ===== LocalStorage 持久化保存、匯出備份與示範資料重置 =====
window.saveAllToLocalStorage = function() {
    try {
        localStorage.setItem('AI_CRM_CLIENTS', JSON.stringify(window.clientsData || []));
        localStorage.setItem('AI_CRM_ORDERS', JSON.stringify(window.REFERRAL_ORDERS || []));
        localStorage.setItem('AI_CRM_COURSES', JSON.stringify(window.COURSES_DATABASE || []));
        localStorage.setItem('AI_CRM_TENANTS', JSON.stringify(window.TENANTS_DATABASE || []));
        localStorage.setItem('AI_CRM_LOGS', JSON.stringify(window.MATCHING_LOGS || []));
        localStorage.setItem('AI_CRM_BROADCASTS', JSON.stringify(window.MESH_BROADCASTS || []));
        localStorage.setItem('AI_CRM_MEDICAL_REFERRALS', JSON.stringify(window.MEDICAL_REFERRALS || []));
        localStorage.setItem('AI_CRM_ANALYTICS_STATS', JSON.stringify(window.analyticsStats || { multimodalCount: 42, ocrCount: 15 }));
        localStorage.setItem('AI_CRM_OPERATING_MODE', window.operatingMode || 'demo');
        if (Array.isArray(window.INSTRUMENT_CATALOG)) {
            localStorage.setItem('AI_CRM_INSTRUMENT_CATALOG', JSON.stringify(window.INSTRUMENT_CATALOG));
        }
        if (Array.isArray(window.UNIFIED_ASSESSMENTS)) {
            localStorage.setItem('AI_CRM_UNIFIED_ASSESSMENTS', JSON.stringify(window.UNIFIED_ASSESSMENTS));
        }
        if (Array.isArray(window.SERVICE_RECORDS)) {
            localStorage.setItem('AI_CRM_SERVICE_RECORDS', JSON.stringify(window.SERVICE_RECORDS));
        }
        if (window.COURSE_OUTCOME_LOCKS && typeof window.COURSE_OUTCOME_LOCKS === 'object') {
            localStorage.setItem('AI_CRM_OUTCOME_WEIGHT_LOCKS', JSON.stringify(window.COURSE_OUTCOME_LOCKS));
        }
    } catch (e) {
        console.warn('LocalStorage 保存警告:', e);
    }
};

window.loadAllFromLocalStorage = function() {
    try {
        const savedClients = localStorage.getItem('AI_CRM_CLIENTS');
        const savedTenants = localStorage.getItem('AI_CRM_TENANTS');
        const savedCourses = localStorage.getItem('AI_CRM_COURSES');
        const legacyPattern = /失眠困擾|焦慮不振|睡眠障礙|體能退化|身心諮商診所|健康管理中心|非藥物處方|HRV 心率|自律神經/;
        if (legacyPattern.test(`${savedClients || ''}${savedTenants || ''}${savedCourses || ''}`)) {
            ['AI_CRM_CLIENTS', 'AI_CRM_ORDERS', 'AI_CRM_COURSES', 'AI_CRM_TENANTS', 'AI_CRM_LOGS', 'AI_CRM_BROADCASTS'].forEach(k => {
                localStorage.removeItem(k);
            });
            return;
        }

        if (savedClients) {
            const parsed = JSON.parse(savedClients);
            window.clientsData = (parsed || []).map(c => {
                const def = DEFAULT_CLIENTS_DATA.find(d => d.id === c.id);
                const merged = {
                    ...c,
                    tokenId: c.tokenId || `Token_${c.id}`,
                    consentAccepted: c.consentAccepted !== false,
                    consentVersion: c.consentVersion || 'v3.5-2026',
                    timeline: (Array.isArray(c.timeline) && c.timeline.length > 0)
                        ? c.timeline
                        : (def ? cloneData(def.timeline) : []),
                    isRedLocked: `${c.bodyLight || ''} ${c.mindLight || ''}`.includes('🔴')
                };
                rebuildClientPrescription(merged);
                return merged;
            });
        }

        const savedOrders = localStorage.getItem('AI_CRM_ORDERS');
        if (savedOrders) window.REFERRAL_ORDERS = JSON.parse(savedOrders);

        if (savedCourses) window.COURSES_DATABASE = JSON.parse(savedCourses);

        if (savedTenants) window.TENANTS_DATABASE = JSON.parse(savedTenants);

        const savedLogs = localStorage.getItem('AI_CRM_LOGS');
        if (savedLogs) window.MATCHING_LOGS = JSON.parse(savedLogs);

        const savedBroadcasts = localStorage.getItem('AI_CRM_BROADCASTS');
        if (savedBroadcasts) window.MESH_BROADCASTS = JSON.parse(savedBroadcasts);

        const savedMedRefs = localStorage.getItem('AI_CRM_MEDICAL_REFERRALS');
        if (savedMedRefs) window.MEDICAL_REFERRALS = JSON.parse(savedMedRefs);

        const savedStats = localStorage.getItem('AI_CRM_ANALYTICS_STATS');
        if (savedStats) window.analyticsStats = JSON.parse(savedStats);

        const savedMode = localStorage.getItem('AI_CRM_OPERATING_MODE');
        if (savedMode === 'live' || savedMode === 'demo') window.operatingMode = savedMode;

        const savedCatalog = localStorage.getItem('AI_CRM_INSTRUMENT_CATALOG');
        if (savedCatalog) window.INSTRUMENT_CATALOG = JSON.parse(savedCatalog);

        const savedAssessments = localStorage.getItem('AI_CRM_UNIFIED_ASSESSMENTS');
        if (savedAssessments) window.UNIFIED_ASSESSMENTS = JSON.parse(savedAssessments);

        const savedServices = localStorage.getItem('AI_CRM_SERVICE_RECORDS');
        if (savedServices) window.SERVICE_RECORDS = JSON.parse(savedServices);

        const savedLocks = localStorage.getItem('AI_CRM_OUTCOME_WEIGHT_LOCKS');
        if (savedLocks) window.COURSE_OUTCOME_LOCKS = JSON.parse(savedLocks);
    } catch (e) {
        console.warn('LocalStorage 讀取警告:', e);
    }
};

window.syncWithGoogleSheet = function() {
    window.saveAllToLocalStorage();
    window.openExpertRulesModal();
};

window.exportBackupJson = function() {
    const payload = {
        exportedAt: new Date().toISOString(),
        tenants: window.TENANTS_DATABASE || [],
        clients: window.clientsData || [],
        courses: window.COURSES_DATABASE || [],
        orders: window.REFERRAL_ORDERS || [],
        logs: window.MATCHING_LOGS || [],
        broadcasts: window.MESH_BROADCASTS || []
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    a.href = url;
    a.download = `ai-crm-backup-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出完整 CRM 系統備份檔 (.json)！', 'success');
};

window.resetDemoData = function() {
    if (!window.confirm('確定要清除本機自訂異動並恢復為系統預設示範資料嗎？')) return;

    ['AI_CRM_CLIENTS', 'AI_CRM_ORDERS', 'AI_CRM_COURSES', 'AI_CRM_TENANTS', 'AI_CRM_LOGS', 'AI_CRM_BROADCASTS', 'AI_CRM_ANALYTICS_STATS', 'AI_CRM_OPERATING_MODE'].forEach(k => {
        localStorage.removeItem(k);
    });

    window.TENANTS_DATABASE = cloneData(DEFAULT_TENANTS_DATABASE);
    window.clientsData = cloneData(DEFAULT_CLIENTS_DATA);
    window.COURSES_DATABASE = cloneData(DEFAULT_COURSES_DATABASE);
    window.REFERRAL_ORDERS = cloneData(DEFAULT_REFERRAL_ORDERS);
    window.MATCHING_LOGS = cloneData(DEFAULT_MATCHING_LOGS);
    window.MESH_BROADCASTS = cloneData(DEFAULT_BROADCASTS);
    window.analyticsStats = { multimodalCount: 42, ocrCount: 15 };
    window.operatingMode = 'demo';
    window.currentTenantId = 'HQ';
    window.currentTagFilter = 'ALL';

    const searchInput = document.getElementById('crmSearchInput');
    if (searchInput) searchInput.value = '';

    window.saveAllToLocalStorage();
    window.updateOperatingModeBadge();
    window.syncTenantSelects();
    window.syncAllClientSelects();
    window.changeTenantContext('HQ');
    window.filterClientByTag('ALL');
    window.renderCoursesGrid();
    window.renderEcoDirectory();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderTenantsList();
    window.renderMeshBroadcasts();
    window.renderAnalyticsView();

    window.showToast('已成功恢復預設示範資料庫！', 'info');
};


window.CRM_MODULES.core = true;
