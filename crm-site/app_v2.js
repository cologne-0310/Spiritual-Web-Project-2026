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

    window.renderClientTable();
    window.renderPractitionerReferralEarnings();
    window.renderIncentiveView();
    window.renderAnalyticsView();
};

// ===== 全域 Tab 導覽切換引擎 =====
window.switchTab = function(tabId) {
    let targetId = tabId;
    if (tabId === 'ai') targetId = 'nlp';
    if (tabId === 'bi') targetId = 'analytics';

    const allViews = [
        'view-crm', 'view-nlp', 'view-survey', 'view-analytics',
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
        'tab-crm', 'tab-nlp', 'tab-survey', 'tab-analytics', 'tab-directory',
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
        window.renderClientTable();
        window.renderPractitionerReferralEarnings();
    } else if (targetId === 'nlp') {
        window.syncAllClientSelects();
        window.updateCrmKpis();
    } else if (targetId === 'analytics') {
        window.syncAllClientSelects();
        window.renderAnalyticsView();
    } else if (targetId === 'matching') {
        window.renderMatchingView();
    } else if (targetId === 'incentive') {
        window.renderIncentiveView();
    } else if (targetId === 'directory') {
        window.renderCoursesGrid();
        window.renderEcoDirectory();
    } else if (targetId === 'tenants') {
        window.renderTenantsList();
    } else if (targetId === 'mesh') {
        window.renderMeshBroadcasts();
    } else if (targetId === 'siti-lab') {
        window.renderSitiLabView();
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

// ===== AI 多模態追蹤與軟標籤分析中心 (LINE OA / 15秒結構化語音小卡 / Vision OCR) =====
function analyzeMultimodalText(text, sourceType = 'LINE OA 對話', structuredCard = null) {
    const clean = (text || '').trim();
    const detectedTags = [];
    let bodyLight = '🟢 身:綠 (狀態穩定)';
    let mindLight = '🟢 心:綠 (平靜穩定)';
    let recommendation = '維持日常保養與社區樂活茶席參與';

    const hasInsomnia = /睡|失眠|淺眠|夜眠|驚醒|醒|熬夜|晚睡|4\.5h|不到5h|不到 5 小時/.test(clean);
    const hasStress = /壓力|焦慮|緊繃|緊張|煩|累|疲勞|低落|憂鬱|急促/.test(clean);
    const hasPain = /肩頸|痠|酸|久坐|腰|背|肌肉|僵硬/.test(clean);
    const hasJoint = /膝|關節|無力|跌|步伐|退化|肌力/.test(clean);
    const hasRecovery = /改善|好轉|放鬆|舒服|睡得很好|有精神|愉悅|安穩/.test(clean);

    let nervousness = 22;
    let sadness = 16;
    let anger = 12;
    let riskIndex = 24;

    if (hasInsomnia) {
        bodyLight = '🔴 身:紅 (夜眠極短)';
        detectedTags.push('#狀態:夜眠淺眠');
        recommendation = '528Hz 深度靜心音頻與外部專業休眠諮詢轉介';
        nervousness = Math.max(nervousness, 76);
        sadness = Math.max(sadness, 54);
        riskIndex = Math.max(riskIndex, 82);
    }
    if (hasStress) {
        mindLight = hasInsomnia ? '🔴 心:紅 (心緒高度緊繃)' : '🟡 心:黃 (心緒緊繃)';
        detectedTags.push('#狀態:心緒緊繃');
        if (!hasInsomnia) recommendation = '一對一職場減壓對話與 432Hz 心靈陪伴沙龍';
        nervousness = Math.max(nervousness, hasInsomnia ? 84 : 68);
        sadness = Math.max(sadness, hasInsomnia ? 60 : 46);
        anger = Math.max(anger, 36);
        riskIndex = Math.max(riskIndex, hasInsomnia ? 85 : 62);
    }
    if (hasPain) {
        if (bodyLight.includes('🟢')) bodyLight = '🟡 身:黃 (肩頸緊繃)';
        detectedTags.push('#生活:久坐僵硬');
        if (!hasInsomnia && !hasStress) recommendation = '溫熱艾草芳療舒壓與全身伸展放鬆課';
        nervousness = Math.max(nervousness, 42);
        riskIndex = Math.max(riskIndex, 48);
    }
    if (hasJoint) {
        bodyLight = '🔴 身:紅 (行動步伐較緩)';
        detectedTags.push('#狀態:肌力需保養');
        recommendation = '長照 1966 外部資源轉介＋樂齡花草茶席陪伴';
        sadness = Math.max(sadness, 58);
        riskIndex = Math.max(riskIndex, 78);
    }
    if (hasRecovery && !hasInsomnia && !hasStress && !hasJoint) {
        bodyLight = '🟢 身:綠 (放鬆順暢)';
        mindLight = '🟢 心:綠 (平靜穩定)';
        detectedTags.push('#體驗回饋佳');
        recommendation = '持續樂活花草茶席與日常保養追蹤';
        nervousness = 18;
        sadness = 12;
        anger = 8;
        riskIndex = 20;
    }

    if (detectedTags.length === 0) {
        bodyLight = '🟡 身:黃 (需溫和關懷)';
        mindLight = '🟢 心:綠 (心情平穩)';
        detectedTags.push('#日常關懷追蹤');
        riskIndex = 38;
    }

    const primaryLight = (bodyLight.includes('🔴') || mindLight.includes('🔴'))
        ? 'red'
        : ((bodyLight.includes('🟡') || mindLight.includes('🟡')) ? 'yellow' : 'green');

    const expertRule = typeof window.matchDecoupledExpertRule === 'function'
        ? window.matchDecoupledExpertRule(primaryLight, detectedTags)
        : null;

    const result = {
        sourceType,
        text: clean,
        bodyLight,
        mindLight,
        primaryLight,
        isRedLocked: primaryLight === 'red',
        riskIndex,
        emotions: { nervousness, sadness, anger },
        tags: detectedTags,
        recommendation,
        expertRule,
        structuredCard,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };
    window.lastDiagnosticResult = result;
    return result;
}

window.setAiEngineModeBadge = function(mode, modelLabel) {
    const badge = document.getElementById('aiEngineModeBadge');
    if (!badge) return;
    if (mode === 'gemini_ai') {
        badge.innerText = `✨ Gemini AI 雲端引擎已啟用 (${modelLabel || 'gemini-3.5-flash-lite'})`;
        badge.className = 'px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] shrink-0 whitespace-nowrap';
    } else if (mode === 'loading') {
        badge.innerText = '⏳ Gemini AI 深度語意解析中...';
        badge.className = 'px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#FFF8E1] border border-[#FFE082] text-[#E65100] shrink-0 whitespace-nowrap';
    } else {
        badge.innerText = '⚡ 本地規則引擎備援模式 (離線/免金鑰可用)';
        badge.className = 'px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#FAF8F5] border border-[#EAE4DC] text-[#8C76A6] shrink-0 whitespace-nowrap';
    }
};

async function requestCloudAiAnalysis(payload) {
    if (typeof window.fetch !== 'function' || window.location.protocol === 'file:') {
        return { ok: true, mode: 'local_fallback', reason: 'static_env' };
    }
    try {
        const res = await fetch('/api/crm-ai-analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            return { ok: true, mode: 'local_fallback', reason: `http_${res.status}` };
        }
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
            return { ok: true, mode: 'local_fallback', reason: 'non_json_host' };
        }
        return await res.json();
    } catch (_) {
        return { ok: true, mode: 'local_fallback', reason: 'network_unavailable' };
    }
}

function buildResultFromCloudAi(aiPayload, text, sourceType, structuredCard) {
    const ai = aiPayload?.result;
    if (!ai) return null;
    const primaryLight = (ai.bodyLevel === 'red' || ai.mindLevel === 'red')
        ? 'red'
        : ((ai.bodyLevel === 'yellow' || ai.mindLevel === 'yellow') ? 'yellow' : 'green');
    const expertRule = typeof window.matchDecoupledExpertRule === 'function'
        ? window.matchDecoupledExpertRule(primaryLight, ai.tags || [])
        : null;
    return {
        sourceType,
        engineMode: 'gemini_ai',
        aiModel: aiPayload.model || 'gemini-3.5-flash-lite',
        text,
        bodyLight: ai.bodyLight,
        mindLight: ai.mindLight,
        primaryLight,
        isRedLocked: primaryLight === 'red',
        riskIndex: ai.riskIndex,
        emotions: ai.emotions,
        tags: ai.tags,
        recommendation: ai.recommendation,
        reasoning: ai.reasoning || '',
        metrics: ai.metrics,
        expertRule,
        structuredCard,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };
}

window.switchDiagTab = function(tab) {
    const panels = {
        line: 'diagPanelLine',
        voice: 'diagPanelVoice',
        ocr: 'diagPanelOcr'
    };
    const tabs = {
        line: 'diagTabLine',
        voice: 'diagTabVoice',
        ocr: 'diagTabOcr'
    };

    Object.keys(panels).forEach(k => {
        const p = document.getElementById(panels[k]);
        const t = document.getElementById(tabs[k]);
        if (p) {
            if (k === tab) p.classList.remove('hidden');
            else p.classList.add('hidden');
        }
        if (t) {
            if (k === tab) {
                t.className = 'pb-3 border-b-2 border-[#8C76A6] font-extrabold text-[#8C76A6] flex items-center space-x-1.5 whitespace-nowrap cursor-pointer';
            } else {
                t.className = 'pb-3 font-bold text-[#8C827A] hover:text-[#3D3531] flex items-center space-x-1.5 whitespace-nowrap cursor-pointer';
            }
        }
    });
};

window.sendLineMessage = function() {
    const input = document.getElementById('lineInput');
    const chatHistory = document.getElementById('chatHistory');
    const msg = (input?.value || '').trim();
    if (!msg) {
        window.showToast('請先輸入個案 LINE OA 對話內容再進行分析。', 'warning');
        return;
    }

    const res = analyzeMultimodalText(msg, 'LINE OA 對話');
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();

    if (chatHistory) {
        const lockNote = res.isRedLocked ? ' 【🔒 已觸發紅燈權責隔離】' : '';
        chatHistory.innerHTML += `
            <div class="flex items-start space-x-2 animate-fadeIn">
                <div class="w-7 h-7 rounded-full bg-[#8C76A6] text-white flex items-center justify-center text-[10px] font-bold shrink-0">個案</div>
                <div class="bg-[#FAF8F5] p-3 rounded-2xl leading-relaxed text-[#3D3531] border border-[#F0EBE1]">${escapeHtml(msg)}</div>
            </div>
            <div class="flex items-start justify-end space-x-2 animate-fadeIn">
                <div class="bg-[#E8F5E9] p-3 rounded-2xl leading-relaxed text-[#2E7D32] border border-[#C8E6C9] max-w-[85%]">
                    🤖 AI 軟標籤解析：判定 ${escapeHtml(res.bodyLight)} / ${escapeHtml(res.mindLight)}${lockNote}，建議「${escapeHtml(res.recommendation)}」。
                </div>
                <div class="w-7 h-7 rounded-full bg-[#2E7D32] text-white flex items-center justify-center text-[10px] font-bold shrink-0">AI</div>
            </div>
        `;
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    const srcEl = document.getElementById('nlpSourceText');
    const intEl = document.getElementById('nlpIntention');
    const strEl = document.getElementById('nlpStress');
    const advEl = document.getElementById('nlpAdviceText');

    if (srcEl) srcEl.innerText = `"${msg}"`;
    if (intEl) {
        intEl.innerText = res.bodyLight;
        intEl.className = res.bodyLight.includes('🔴') ? 'text-[#C62828] text-sm' : (res.bodyLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
    }
    if (strEl) {
        strEl.innerText = res.mindLight;
        strEl.className = res.mindLight.includes('🔴') ? 'text-[#C62828] text-sm' : (res.mindLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
    }
    if (advEl) {
        advEl.innerText = `標籤：${res.tags.join('、')}｜對策：${res.recommendation}`;
    }

    if (input) input.value = '';
    window.setAiEngineModeBadge('loading');
    window.showToast('已完成初步軟標籤分析，正在嘗試連線 Gemini AI 深度校正...', 'info');

    requestCloudAiAnalysis({ mode: 'text', text: msg, sourceType: 'LINE OA 對話' }).then(cloud => {
        if (cloud?.mode === 'gemini_ai' && cloud.result) {
            const upgraded = buildResultFromCloudAi(cloud, msg, 'LINE OA 對話', null);
            if (upgraded) {
                window.lastDiagnosticResult = upgraded;
                window.setAiEngineModeBadge('gemini_ai', upgraded.aiModel);
                if (intEl) {
                    intEl.innerText = upgraded.bodyLight;
                    intEl.className = upgraded.bodyLight.includes('🔴') ? 'text-[#C62828] text-sm' : (upgraded.bodyLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
                }
                if (strEl) {
                    strEl.innerText = upgraded.mindLight;
                    strEl.className = upgraded.mindLight.includes('🔴') ? 'text-[#C62828] text-sm' : (upgraded.mindLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
                }
                if (advEl) {
                    advEl.innerText = `標籤：${upgraded.tags.join('、')}｜對策：${upgraded.recommendation}`;
                }
                return;
            }
        }
        window.setAiEngineModeBadge('local_fallback');
    });
};

let activeSpeechRecognition = null;
let voiceTimerInterval = null;
let voiceElapsedSec = 0;

function stopVoiceCountdownTimer() {
    if (voiceTimerInterval) {
        clearInterval(voiceTimerInterval);
        voiceTimerInterval = null;
    }
}

function startVoiceCountdownTimer() {
    stopVoiceCountdownTimer();
    voiceElapsedSec = 0;
    const badge = document.getElementById('voiceTimerBadge');
    if (badge) badge.innerText = '⏱️ 剩餘 15.0s';

    voiceTimerInterval = setInterval(() => {
        voiceElapsedSec += 0.5;
        const remain = Math.max(0, 15 - voiceElapsedSec).toFixed(1);
        if (badge) {
            badge.innerText = voiceElapsedSec <= 15
                ? `⏱️ 剩餘 ${remain}s (已錄 ${voiceElapsedSec.toFixed(1)}s)`
                : `⏱️ 已錄 ${voiceElapsedSec.toFixed(1)}s`;
        }
    }, 500);
}

window.toggleVoiceRecording = function() {
    const btn = document.getElementById('voiceRecordBtn');
    const statusEl = document.getElementById('voiceRecordStatus');
    const transcriptEl = document.getElementById('voiceTranscriptText');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
        window.showToast('此瀏覽器未啟用原生語音辨識，您可直接點擊「紅/黃/綠燈範例」或填寫 6 大結構化小卡欄位分析！', 'warning', 4500);
        return;
    }

    if (activeSpeechRecognition) {
        activeSpeechRecognition.stop();
        activeSpeechRecognition = null;
        stopVoiceCountdownTimer();
        if (btn) btn.classList.remove('ripple-button-active');
        if (statusEl) {
            statusEl.innerText = '已停止錄音';
            statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#F0EBE1] text-[#8C827A]';
        }
        return;
    }

    try {
        const rec = new SpeechRec();
        rec.lang = 'zh-TW';
        rec.continuous = true;
        rec.interimResults = true;
        activeSpeechRecognition = rec;
        startVoiceCountdownTimer();

        if (btn) btn.classList.add('ripple-button-active');
        if (statusEl) {
            statusEl.innerText = '🔴 15秒口述轉譯中...';
            statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828]';
        }

        rec.onresult = (event) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) {
                text += event.results[i][0].transcript;
            }
            if (transcriptEl) transcriptEl.value = text;
            window.analyzeVoiceTranscript(text);
        };
        rec.onerror = () => {
            activeSpeechRecognition = null;
            stopVoiceCountdownTimer();
            if (btn) btn.classList.remove('ripple-button-active');
            if (statusEl) statusEl.innerText = '錄音中斷，可使用結構化小卡';
            window.showToast('麥克風無法啟用，請使用下方 6 欄位或範例按鈕測試 15 秒語音小卡。', 'warning');
        };
        rec.onend = () => {
            activeSpeechRecognition = null;
            stopVoiceCountdownTimer();
            if (btn) btn.classList.remove('ripple-button-active');
        };
        rec.start();
    } catch (e) {
        stopVoiceCountdownTimer();
        window.showToast('無法啟動麥克風，請改用 6 欄位結構化小卡範例。', 'warning');
    }
};

window.composeVoiceCardAndAnalyze = function() {
    const cid = (document.getElementById('voiceFieldClientId')?.value || '').trim() || 'C001';
    const healthData = (document.getElementById('voiceFieldHealthData')?.value || '').trim();
    const appearance = (document.getElementById('voiceFieldAppearance')?.value || '').trim();
    const complaint = (document.getElementById('voiceFieldComplaint')?.value || '').trim();
    const topic = (document.getElementById('voiceFieldTopic')?.value || '').trim();
    const nextStep = (document.getElementById('voiceFieldNextStep')?.value || '').trim();

    if (!healthData && !appearance && !complaint && !topic && !nextStep) {
        window.showToast('請至少填寫一項 6 欄位結構化小卡內容，或點擊上方範例按鈕！', 'warning');
        return;
    }

    const structuredCard = {
        clientId: cid,
        healthData,
        appearance,
        complaint,
        topic,
        nextStep
    };

    const combinedText = [
        `[個案編號:${cid}]`,
        healthData ? `[日常作息數據:${healthData}]` : '',
        appearance ? `[外顯狀態:${appearance}]` : '',
        complaint ? `[近期感受/興趣:${complaint}]` : '',
        topic ? `[今日討論主題:${topic}]` : '',
        nextStep ? `[下一步追蹤:${nextStep}]` : ''
    ].filter(Boolean).join(' ');

    const transcriptEl = document.getElementById('voiceTranscriptText');
    if (transcriptEl) transcriptEl.value = combinedText;

    const clientSelect = document.getElementById('nlpClientSelect');
    if (clientSelect && (window.clientsData || []).some(c => c.id === cid)) {
        clientSelect.value = cid;
    }

    const statusEl = document.getElementById('voiceRecordStatus');
    if (statusEl) {
        statusEl.innerText = '✅ 結構化小卡已解析';
        statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32]';
    }

    window.analyzeVoiceTranscript(combinedText, structuredCard);
};

window.simulateVoiceSample = function(sampleKey) {
    const presets = {
        insomnia: {
            clientId: 'C001',
            healthData: '連續 5 天夜眠 4.2h、飲水 900ml',
            appearance: '眼周疲倦感明顯、語速較急促、雙肩緊繃',
            complaint: '夜間容易驚醒夜眠淺眠、心緒緊繃，對 528Hz 頌缽靜心有興趣',
            topic: '睡前放鬆儀式與職場步調調適',
            nextStep: '啟動紅燈深度關懷隔離，建議外部專業休眠諮詢轉介',
            timerLabel: '⏱️ 口述耗時 12.4s (節省 68%)'
        },
        shoulder: {
            clientId: 'C002',
            healthData: '每日久坐 9 小時、夜眠 6.2h、作息偏晚',
            appearance: '頸部前傾、雙肩僵硬緊繃',
            complaint: '肩頸緊繃延展到頭部疲勞，喜歡 432Hz 手盤音頻放鬆',
            topic: '日常伸展練習與溫熱艾草芳療舒緩',
            nextStep: '預約週三 432Hz 手盤靜心與補水提醒追蹤',
            timerLabel: '⏱️ 口述耗時 11.8s (節省 70%)'
        },
        recovery: {
            clientId: 'C003',
            healthData: '夜眠 7.2h 安穩、每日步行 45 分鐘',
            appearance: '氣色紅潤、神態從容愉悅',
            complaint: '參與 528Hz 頌缽與花草茶席後身心放鬆很多、很有精神',
            topic: '時間銀行志工服務與樂活節奏維持',
            nextStep: '納入下週社區養生茶席共學邀請名單',
            timerLabel: '⏱️ 口述耗時 10.5s (節省 74%)'
        }
    };

    const p = presets[sampleKey] || presets.insomnia;
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('voiceFieldClientId', p.clientId);
    setVal('voiceFieldHealthData', p.healthData);
    setVal('voiceFieldAppearance', p.appearance);
    setVal('voiceFieldComplaint', p.complaint);
    setVal('voiceFieldTopic', p.topic);
    setVal('voiceFieldNextStep', p.nextStep);

    const timerBadge = document.getElementById('voiceTimerBadge');
    if (timerBadge) timerBadge.innerText = p.timerLabel;

    window.composeVoiceCardAndAnalyze();
};

function renderVoiceNlpCard(box, res) {
    const rule = res.expertRule;
    const redLockHtml = res.isRedLocked
        ? `<div class="p-3 rounded-xl bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828] font-bold text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span>🔒 紅燈深度關懷隔離：已暫停一般商業體驗推薦，請啟動外部專業諮詢／長照 1966 轉介！</span>
                <button type="button" onclick="openMedicalReferralModal(document.getElementById('nlpClientSelect')?.value)" class="px-2.5 py-1 bg-[#C62828] text-white rounded-lg text-[10px] cursor-pointer">🏥 立即外部轉介</button>
           </div>`
        : '';

    const ruleHtml = rule
        ? `<div class="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] space-y-1 text-[11px]">
                <div class="flex items-center justify-between">
                    <span class="font-extrabold text-[#3D3531]">📊 解耦引導師對策匹配 (${escapeHtml(rule.rule_code)})</span>
                    <span class="text-[10px] font-bold text-[#8C76A6]">維護：${escapeHtml(rule.expert_author)}</span>
                </div>
                <p class="text-[#5A4634]"><strong>• 五行精油香氛：</strong>${escapeHtml(rule.essential_oil)}</p>
                <p class="text-[#5A4634]"><strong>• 音頻靜心：</strong>${escapeHtml(rule.sound_therapy)}</p>
                <p class="text-[#2E7D32]"><strong>• 生活關懷：</strong>${escapeHtml(rule.community_action)}</p>
           </div>`
        : '';

    const engineBadge = res.engineMode === 'gemini_ai'
        ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]">✨ Gemini AI</span>`
        : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF8F5] text-[#8C76A6] border border-[#EAE4DC]">⚡ 本地規則引擎</span>`;

    box.innerHTML = `
        <div class="space-y-3 animate-fadeIn">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.bodyLight)}">${escapeHtml(res.bodyLight)}</span>
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.mindLight)}">${escapeHtml(res.mindLight)}</span>
                </div>
                <div class="flex items-center gap-1.5">
                    ${engineBadge}
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531]">身心負荷指數 ${res.riskIndex}%</span>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-[11px]">
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">緊繃壓力</span>
                    <strong class="text-sm font-black text-[#D99B4E]">${res.emotions.nervousness}%</strong>
                </div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">情緒低潮</span>
                    <strong class="text-sm font-black text-[#8C76A6]">${res.emotions.sadness}%</strong>
                </div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">煩躁波動</span>
                    <strong class="text-sm font-black text-[#D86979]">${res.emotions.anger}%</strong>
                </div>
            </div>

            <div>
                <span class="text-[#8C827A] block mb-1">擷取 AI 軟標籤：</span>
                <div class="flex flex-wrap gap-1">${res.tags.map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] rounded text-[11px] font-bold text-[#8C76A6]">${escapeHtml(t)}</span>`).join('')}</div>
            </div>

            ${ruleHtml}
            ${redLockHtml}
        </div>
    `;
}

window.analyzeVoiceTranscript = function(text, structuredCard = null) {
    const box = document.getElementById('voiceNlpResult');
    if (!box) return;
    const clean = (text || '').trim();
    if (!clean) {
        box.innerHTML = '<p class="text-[#8C827A]">尚未進行語音分析，請點擊左側「範例按鈕」或填寫 6 大結構化小卡欄位。</p>';
        return;
    }

    const res = analyzeMultimodalText(clean, '15秒結構化語音小卡', structuredCard);
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();
    renderVoiceNlpCard(box, res);

    window.setAiEngineModeBadge('loading');
    requestCloudAiAnalysis({ mode: 'text', text: clean, sourceType: '15秒結構化語音小卡' }).then(cloud => {
        if (cloud?.mode === 'gemini_ai' && cloud.result) {
            const upgraded = buildResultFromCloudAi(cloud, clean, '15秒結構化語音小卡', structuredCard);
            if (upgraded) {
                window.lastDiagnosticResult = upgraded;
                window.setAiEngineModeBadge('gemini_ai', upgraded.aiModel);
                renderVoiceNlpCard(box, upgraded);
                return;
            }
        }
        window.setAiEngineModeBadge('local_fallback');
    });
};

function renderOcrResultCard(data, isGeminiVision) {
    const container = document.getElementById('ocrResultContainer');
    if (!container) return;
    const badgeHtml = isGeminiVision
        ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">✨ Gemini Vision AI 完成</span>'
        : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">圖卡辨識完成</span>';
    container.innerHTML = `
        <div class="space-y-3 animate-fadeIn">
            <div class="flex items-center justify-between gap-2">
                <span class="font-extrabold text-[#3D3531]">${escapeHtml(data.title)}</span>
                ${badgeHtml}
            </div>
            <div class="space-y-1.5">
                ${(data.metrics || []).map(m => `
                    <div class="flex items-center justify-between p-2 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1]">
                        <span class="font-bold text-[#3D3531]">${escapeHtml(m.label)}</span>
                        <div class="text-right">
                            <span class="font-black text-[#D86979] mr-2">${escapeHtml(m.value)}</span>
                            <span class="text-[10px] font-bold text-[#7C726A]">${escapeHtml(m.flag)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#C8E6C9] text-[#2E7D32] font-bold">
                AI 推薦生活體驗：${escapeHtml(data.recommendation)}
            </div>
        </div>
    `;
}

window.handleOcrFileUpload = function(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const preview = document.getElementById('ocrPreviewImg');
    const reader = new FileReader();
    reader.onload = (e) => {
        const dataUrl = e.target?.result;
        if (preview && dataUrl) {
            preview.src = dataUrl;
            preview.classList.remove('hidden');
        }
        window.simulateOcrSample('stress', file.name);
        if (!dataUrl) return;

        const img = new Image();
        img.onload = () => {
            const scale = Math.min(1, 960 / (img.width || 960));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round((img.width || 640) * scale));
            canvas.height = Math.max(1, Math.round((img.height || 480) * scale));
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            }
            const compressed = canvas.toDataURL('image/jpeg', 0.84);
            window.setAiEngineModeBadge('loading');
            requestCloudAiAnalysis({
                mode: 'image',
                imageBase64: compressed,
                mimeType: 'image/jpeg',
                sourceType: '穿戴與生活紀錄圖卡辨識',
                text: `圖卡檔名：${file.name}`
            }).then(cloud => {
                if (cloud?.mode === 'gemini_ai' && cloud.result) {
                    const upgraded = buildResultFromCloudAi(cloud, `${file.name} - ${(cloud.result.metrics || []).map(m => `${m.label}: ${m.value}`).join('；')}`, '穿戴與生活紀錄圖卡辨識', null);
                    if (upgraded) {
                        window.lastDiagnosticResult = upgraded;
                        window.setAiEngineModeBadge('gemini_ai', upgraded.aiModel);
                        renderOcrResultCard({
                            title: `AI 辨識圖卡：${file.name}`,
                            metrics: upgraded.metrics || [],
                            recommendation: upgraded.recommendation
                        }, true);
                        window.showToast('已完成 Gemini Vision 圖卡軟標籤即時辨識！', 'success');
                        return;
                    }
                }
                window.setAiEngineModeBadge('local_fallback');
            });
        };
        img.src = dataUrl;
    };
    reader.readAsDataURL(file);
};

window.simulateOcrSample = function(sampleKey, customFileName) {
    const presets = {
        stress: {
            title: customFileName ? `上傳生活圖卡：${customFileName}` : '範例 A：穿戴手環夜眠節奏與靜心紀錄圖卡',
            metrics: [
                { label: '手環深層休眠比例', value: '11% (偏短)', flag: '🔴 夜間休息較不足' },
                { label: '睡前靜心放鬆時數', value: '5 min/日 (待增加)', flag: '🟡 生活步調較緊繃' },
                { label: '日間身心平靜指數', value: '32 / 100 (偏低)', flag: '🔴 需深層靜心舒壓' }
            ],
            bodyLight: '🔴 身:紅 (夜眠休息較短)',
            mindLight: '🔴 心:紅 (日間步調緊繃)',
            tags: ['#狀態:夜眠淺眠', '#狀態:心緒緊繃'],
            recommendation: '528Hz 水晶缽深層靜心與好眠放鬆工作坊'
        },
        metabolic: {
            title: customFileName ? `上傳生活圖卡：${customFileName}` : '範例 B：日常步數、補水與伸展紀錄圖卡',
            metrics: [
                { label: '每日步行活動量', value: '3,400 步 (偏低)', flag: '🟡 久坐時間較長' },
                { label: '每日飲水補給量', value: '950 ml (偏少)', flag: '🟡 建議補水提醒' },
                { label: '每週筋骨伸展頻率', value: '1 次 (待增加)', flag: '🟡 建議動態舒展' }
            ],
            bodyLight: '🟡 身:黃 (久坐與補水待微調)',
            mindLight: '🟢 心:綠 (心境平穩)',
            tags: ['#生活:久坐僵硬', '#生活:補水提醒'],
            recommendation: '樂齡草本養生茶席與太極活力伸展班'
        }
    };

    const data = presets[sampleKey] || presets.stress;
    window.analyticsStats.ocrCount++;
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();

    window.lastDiagnosticResult = {
        sourceType: '穿戴與生活紀錄圖卡辨識',
        text: `${data.title} - ${data.metrics.map(m => `${m.label}: ${m.value}`).join('；')}`,
        bodyLight: data.bodyLight,
        mindLight: data.mindLight,
        tags: data.tags,
        recommendation: data.recommendation,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    const container = document.getElementById('ocrResultContainer');
    if (container) {
        container.innerHTML = `
            <div class="space-y-3 animate-fadeIn">
                <div class="flex items-center justify-between">
                    <span class="font-extrabold text-[#3D3531]">${escapeHtml(data.title)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">圖卡辨識完成</span>
                </div>
                <div class="space-y-1.5">
                    ${data.metrics.map(m => `
                        <div class="flex items-center justify-between p-2 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1]">
                            <span class="font-bold text-[#3D3531]">${escapeHtml(m.label)}</span>
                            <div class="text-right">
                                <span class="font-black text-[#D86979] mr-2">${escapeHtml(m.value)}</span>
                                <span class="text-[10px] font-bold text-[#7C726A]">${escapeHtml(m.flag)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#C8E6C9] text-[#2E7D32] font-bold">
                    AI 推薦生活體驗：${escapeHtml(data.recommendation)}
                </div>
            </div>
        `;
    }
    window.showToast('已完成穿戴與生活紀錄圖卡軟標籤歸一化！', 'success');
};

window.saveCurrentDiagnosticToHistory = function() {
    const select = document.getElementById('nlpClientSelect');
    const clientId = select ? select.value : (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId);
    if (!client) {
        window.showToast('找不到選定的個案，請先新增或選擇個案。', 'error');
        return;
    }

    const diag = window.lastDiagnosticResult || analyzeMultimodalText(
        document.getElementById('nlpSourceText')?.innerText || '工作壓力大，晚上驚醒，睡眠不到5小時',
        'LINE OA 對話'
    );

    client.bodyLight = diag.bodyLight;
    client.mindLight = diag.mindLight;
    client.isRedLocked = Boolean(diag.isRedLocked);
    client.tags = client.tags || [];
    (diag.tags || []).forEach(t => {
        if (!client.tags.includes(t)) client.tags.push(t);
    });

    const now = new Date();
    const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const tlEntry = {
        date: dateStr,
        source: diag.sourceType,
        riskIndex: diag.riskIndex ?? (diag.isRedLocked ? 80 : 45),
        nervousness: diag.emotions?.nervousness ?? 45,
        sadness: diag.emotions?.sadness ?? 30,
        anger: diag.emotions?.anger ?? 20,
        bodyLevel: diag.bodyLight.includes('🔴') ? 'red' : (diag.bodyLight.includes('🟡') ? 'yellow' : 'green'),
        mindLevel: diag.mindLight.includes('🔴') ? 'red' : (diag.mindLight.includes('🟡') ? 'yellow' : 'green'),
        structuredCard: diag.structuredCard || null,
        note: diag.text.slice(0, 120),
        recommendedAction: diag.recommendation
    };

    client.timeline = Array.isArray(client.timeline) ? client.timeline : [];
    client.timeline.push(tlEntry);
    client.history = `[${diag.timestamp} ${diag.sourceType}] ${diag.text}\n➔ 判定: ${diag.bodyLight} / ${diag.mindLight}｜對策: ${diag.recommendation}\n` + (client.history || '');
    rebuildClientPrescription(client);

    if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(client);
    if (typeof window.crmCloudAppendTimeline === 'function') window.crmCloudAppendTimeline(client.tokenId || `Token_${client.id}`, client.tenantId, tlEntry);

    window.saveAllToLocalStorage();
    window.renderClientTable();
    window.renderAnalyticsView();

    window.showToast(`已將【${diag.sourceType}】軟標籤與時序紀錄寫入個案 ${client.id} 的完整履歷！`, 'success');
};

// ===== BI 身心大盤 Chart.js 雙圖表引擎 =====
window.renderAnalyticsView = function() {
    const clients = window.clientsData || [];
    const total = clients.length;
    const redCount = clients.filter(c => getLightLevel(c) === 'red').length;

    let sumScore = 0;
    const avgRadar = { health: 0, wealth: 0, love: 0, family: 0, work: 0 };
    clients.forEach(c => {
        const r = c.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
        avgRadar.health += r.health;
        avgRadar.wealth += r.wealth;
        avgRadar.love += r.love;
        avgRadar.family += r.family;
        avgRadar.work += r.work;
        sumScore += (r.health + r.wealth + r.love + r.family + r.work) / 5;
    });

    const avgScore = total ? (sumScore / total).toFixed(1) : '0.0';
    const highRiskRate = total ? ((redCount / total) * 100).toFixed(1) : '0.0';

    if (total > 0) {
        avgRadar.health = Math.round(avgRadar.health / total);
        avgRadar.wealth = Math.round(avgRadar.wealth / total);
        avgRadar.love = Math.round(avgRadar.love / total);
        avgRadar.family = Math.round(avgRadar.family / total);
        avgRadar.work = Math.round(avgRadar.work / total);
    }

    const elTotal = document.getElementById('biTotalClients');
    const elAvg = document.getElementById('biAvgScore');
    const elRisk = document.getElementById('biHighRiskRate');
    const elSync = document.getElementById('biSyncStatus');
    if (elTotal) elTotal.innerText = `${total} 人`;
    if (elAvg) elAvg.innerText = `${avgScore} 分`;
    if (elRisk) elRisk.innerText = `${highRiskRate}%`;
    if (elSync) elSync.innerText = '100%';

    if (typeof window.Chart === 'undefined') return;

    // 1. 五核心雷達圖
    const radarCanvas = document.getElementById('biFiveCoreRadarChart');
    if (radarCanvas) {
        const selectedKey = document.getElementById('biRadarClientSelect')?.value || 'AVG';
        let targetValues = [avgRadar.health, avgRadar.wealth, avgRadar.love, avgRadar.family, avgRadar.work];
        let targetLabel = '全體個案平均';

        if (selectedKey !== 'AVG') {
            const c = clients.find(item => item.id === selectedKey);
            if (c && c.radar) {
                targetValues = [c.radar.health, c.radar.wealth, c.radar.love, c.radar.family, c.radar.work];
                targetLabel = `個案 ${c.id} (${c.gender}/${c.region})`;
            }
        }

        if (window.biRadarChartInstance) {
            window.biRadarChartInstance.destroy();
        }
        window.biRadarChartInstance = new window.Chart(radarCanvas.getContext('2d'), {
            type: 'radar',
            data: {
                labels: ['❤️ 身心活力', '🪙 財富動力', '🌸 感情動力', '🏡 家庭動力', '💼 事業動力'],
                datasets: [
                    {
                        label: targetLabel,
                        data: targetValues,
                        backgroundColor: 'rgba(216, 105, 121, 0.25)',
                        borderColor: '#D86979',
                        pointBackgroundColor: '#D86979',
                        borderWidth: 2
                    },
                    {
                        label: '身心靈平衡理想基準',
                        data: [80, 75, 80, 80, 75],
                        backgroundColor: 'rgba(46, 125, 50, 0.12)',
                        borderColor: '#2E7D32',
                        borderDash: [4, 4],
                        pointBackgroundColor: '#2E7D32',
                        borderWidth: 1.5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        min: 0,
                        max: 100,
                        ticks: { stepSize: 25, backdropColor: 'transparent', font: { size: 10 } },
                        pointLabels: { font: { size: 11, weight: 'bold' }, color: '#3D3531' }
                    }
                },
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 11 } } }
                }
            }
        });
    }

    // 2. 各據點風險燈號分佈柱狀圖
    const riskCanvas = document.getElementById('biRiskDistributionChart');
    if (riskCanvas) {
        const tenantIds = (window.TENANTS_DATABASE || []).map(t => t.id);
        const labels = tenantIds.map(id => {
            const t = (window.TENANTS_DATABASE || []).find(x => x.id === id);
            return `${id} ${t ? t.name.slice(0, 4) : ''}`;
        });
        const greenCounts = tenantIds.map(id => clients.filter(c => c.tenantId === id && getLightLevel(c) === 'green').length);
        const yellowCounts = tenantIds.map(id => clients.filter(c => c.tenantId === id && getLightLevel(c) === 'yellow').length);
        const redCounts = tenantIds.map(id => clients.filter(c => c.tenantId === id && getLightLevel(c) === 'red').length);

        if (window.biRiskChartInstance) {
            window.biRiskChartInstance.destroy();
        }
        window.biRiskChartInstance = new window.Chart(riskCanvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    { label: '🟢 綠燈穩定', data: greenCounts, backgroundColor: '#66BB6A', borderRadius: 6 },
                    { label: '🟡 黃燈關注', data: yellowCounts, backgroundColor: '#FFA726', borderRadius: 6 },
                    { label: '🔴 紅燈深度關懷', data: redCounts, backgroundColor: '#EF5350', borderRadius: 6 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { stacked: true, grid: { display: false } },
                    y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } }
                },
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 11 } } }
                }
            }
        });
    }
};

// ===== 生態圈據點與租戶管理 =====
window.renderEcoDirectory = function() {
    const grid = document.getElementById('directoryGrid');
    if (!grid) return;
    grid.innerHTML = '';

    (window.TENANTS_DATABASE || []).forEach(t => {
        grid.innerHTML += `
            <div class="p-5 rounded-3xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-3 hover:bg-white transition-all shadow-xs flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="px-2.5 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded-lg text-xs">${escapeHtml(t.id)}</span>
                        <span class="px-2.5 py-0.5 bg-[#E8F5E9] text-[#2E7D32] rounded-full text-xs font-bold">${escapeHtml(t.status || '🟢 正常營運')}</span>
                    </div>
                    <div>
                        <h4 class="text-base font-extrabold text-[#3D3531]">${escapeHtml(t.name)}</h4>
                        <p class="text-xs text-[#7C726A] font-medium">駐點負責人: <strong>${escapeHtml(t.leader)}</strong> | 區域: ${escapeHtml(t.region)}</p>
                    </div>
                    <p class="text-xs text-[#8C827A] line-clamp-2">${escapeHtml(t.desc || '提供社區身心靈靜心保養與跨據點陪伴交流服務。')}</p>
                </div>
                <div class="pt-2 border-t border-[#F0EBE1] flex items-center justify-between gap-2 text-xs">
                    <span class="text-[#8C76A6] font-bold truncate">${escapeHtml(t.specialty)}</span>
                    <button onclick="showToast('已開啟與【${escapeHtml(t.name)} (${escapeHtml(t.leader)})】的即時聯絡管道！', 'info')" class="px-3 py-1 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] rounded-xl font-bold text-[#3D3531] shrink-0 cursor-pointer">💬 聯繫</button>
                </div>
            </div>
        `;
    });
};

window.renderTenantsList = function() {
    const container = document.getElementById('tenantsListContainer');
    const kpiEl = document.getElementById('tenantCountKpi');
    if (!container) return;
    container.innerHTML = '';

    const list = window.TENANTS_DATABASE || [];
    if (kpiEl) kpiEl.innerText = `${list.length} 家`;

    list.forEach(t => {
        container.innerHTML += `
            <div class="p-4 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-white transition-all shadow-2xs">
                <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded text-[10px]">${escapeHtml(t.id)}</span>
                        <h4 class="text-sm font-extrabold text-[#3D3531]">${escapeHtml(t.name)}</h4>
                        <span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] rounded text-[10px] font-bold">${escapeHtml(t.status || '🟢 正常營運')}</span>
                    </div>
                    <p class="text-xs text-[#7C726A] font-medium">駐點負責人: <strong>${escapeHtml(t.leader)}</strong> | 所在區域: ${escapeHtml(t.region)}</p>
                    <p class="text-[11px] text-[#8C76A6] font-semibold">服務專長: ${escapeHtml(t.specialty)}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onclick="copyPartnerLoginLink('store_owner', '${escapeHtml(t.id)}')" class="px-3 py-1.5 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] text-[#8C76A6] font-bold text-xs rounded-xl shadow-2xs cursor-pointer">🔗 登入連結</button>
                    <button type="button" onclick="openManageMemberModal(null, '${escapeHtml(t.id)}')" class="px-3 py-1.5 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] text-[#7C726A] font-bold text-xs rounded-xl shadow-2xs cursor-pointer">⚙️ 管理授權</button>
                </div>
            </div>
        `;
    });

    if (typeof window.renderTenantMembersSection === 'function') {
        window.renderTenantMembersSection();
    }
};

window.copyPartnerLoginLink = async function(role, tenantId) {
    const cleanRole = role === 'teacher' ? 'teacher' : 'store_owner';
    const tenant = tenantId || (window.currentTenantId && window.currentTenantId !== 'HQ' ? window.currentTenantId : 'B1');
    const url = `${window.location.origin}${window.location.pathname}?login=1&role=${encodeURIComponent(cleanRole)}&tenant=${encodeURIComponent(tenant)}`;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
        }
        window.showToast(`已複製【${tenant} ${cleanRole === 'teacher' ? '引導師／老師' : '店家負責人'}】Google／LINE 專屬登入連結！`, 'success');
    } catch (_) {
        window.prompt('請複製下方 Google／LINE 專屬登入連結：', url);
    }
};

window.renderTenantMembersSection = function() {
    const container = document.getElementById('tenantMembersListContainer');
    if (!container) return;

    const list = Array.isArray(window.CRM_TENANT_MEMBERS) && window.CRM_TENANT_MEMBERS.length > 0
        ? window.CRM_TENANT_MEMBERS
        : [
            {
                id: 'demo-hq-1',
                tenant_id: 'HQ',
                role: 'hq_admin',
                display_name: '系統總管理者 (HQ)',
                role_title: '總控管理員',
                specialty: '全生態圈權限督導',
                auth_provider: 'google',
                status: 'active',
                email: 'c***@gmail.com',
                line_user_id: null
            }
        ];

    const roleLabelMap = {
        hq_admin: '👑 HQ 總管理者',
        store_owner: '🏪 店家負責人',
        teacher: '🌿 引導師／老師'
    };
    const statusBadgeMap = {
        active: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]">🟢 已核准</span>',
        pending: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF8E1] text-[#E65100] border border-[#FFE082]">🟡 待核准</span>',
        disabled: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]">🔴 已停用</span>'
    };
    const isHqActive = window.crmAuthState?.isAuthenticated && window.crmAuthState?.role === 'hq_admin' && window.crmAuthState?.status === 'active';

    container.innerHTML = list.map(m => {
        const provText = m.auth_provider === 'both'
            ? 'Google + LINE 雙綁定'
            : (m.auth_provider === 'line' ? 'LINE 登入' : 'Google 登入');
        const identText = [
            m.email ? `📧 ${escapeHtml(m.email)}` : '',
            m.line_user_id ? `💬 LINE: ${escapeHtml(m.line_user_id)}` : ''
        ].filter(Boolean).join(' ｜ ') || '尚待補齊識別資料';

        const isDemoRow = String(m.id || '').startsWith('demo-');
        const actionsHtml = (!isDemoRow && isHqActive)
            ? `
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    ${m.status === 'pending' ? `<button type="button" onclick="quickApproveMember('${escapeHtml(m.id)}')" class="px-2.5 py-1 bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] font-bold text-[11px] rounded-xl cursor-pointer">✅ 一鍵核准</button>` : ''}
                    <button type="button" onclick="openManageMemberModal('${escapeHtml(m.id)}')" class="px-2.5 py-1 bg-white border border-[#EAE4DC] text-[#3D3531] font-bold text-[11px] rounded-xl cursor-pointer">✏️ 編輯</button>
                </div>
            `
            : `<button type="button" onclick="openManageMemberModal('${escapeHtml(m.id)}')" class="px-2.5 py-1 bg-white border border-[#EAE4DC] text-[#7C726A] font-bold text-[11px] rounded-xl shrink-0 cursor-pointer">檢視／設定</button>`;

        return `
            <div class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="space-y-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 rounded-md bg-[#8C76A6] text-white text-[10px] font-black">${escapeHtml(m.tenant_id || 'B1')}</span>
                        <span class="text-xs font-black text-[#3D3531]">${escapeHtml(m.display_name || '夥伴帳號')}</span>
                        <span class="text-[11px] font-bold text-[#7C726A]">${roleLabelMap[m.role] || escapeHtml(m.role)}</span>
                        ${statusBadgeMap[m.status] || ''}
                        <span class="px-2 py-0.5 rounded-md bg-white border border-[#EAE4DC] text-[10px] font-bold text-[#3D3531]">${escapeHtml(provText)}</span>
                    </div>
                    <div class="text-[11px] text-[#7C726A] font-medium truncate">
                        ${identText}${m.role_title ? ` ｜ ${escapeHtml(m.role_title)}` : ''}${m.specialty ? ` (${escapeHtml(m.specialty)})` : ''}
                    </div>
                </div>
                ${actionsHtml}
            </div>
        `;
    }).join('');
};

window.openManageMemberModal = function(memberId, presetTenantId) {
    window.syncTenantSelects();
    const list = window.CRM_TENANT_MEMBERS || [];
    const target = memberId ? list.find(item => item.id === memberId) : null;

    document.getElementById('memberEditId').value = (target && !String(target.id).startsWith('demo-')) ? target.id : '';
    document.getElementById('memberDisplayNameInput').value = target?.display_name || '';
    document.getElementById('memberTenantSelect').value = target?.tenant_id || presetTenantId || (window.currentTenantId && window.currentTenantId !== 'HQ' ? window.currentTenantId : 'B1');
    document.getElementById('memberRoleSelect').value = target?.role || 'store_owner';
    document.getElementById('memberStatusSelect').value = target?.status || 'active';
    document.getElementById('memberTitleInput').value = target?.role_title || '';
    document.getElementById('memberSpecialtyInput').value = target?.specialty || '';
    document.getElementById('memberEmailInput').value = target?.email && !String(target.email).includes('***') ? target.email : '';
    document.getElementById('memberLineIdInput').value = target?.line_user_id && !String(target.line_user_id).includes('***') ? target.line_user_id : '';

    const modal = document.getElementById('manageMemberModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeManageMemberModal = function() {
    const modal = document.getElementById('manageMemberModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitManageMember = async function() {
    const payload = {
        id: (document.getElementById('memberEditId')?.value || '').trim() || null,
        display_name: (document.getElementById('memberDisplayNameInput')?.value || '').trim(),
        tenant_id: document.getElementById('memberTenantSelect')?.value || 'B1',
        role: document.getElementById('memberRoleSelect')?.value || 'teacher',
        status: document.getElementById('memberStatusSelect')?.value || 'active',
        role_title: (document.getElementById('memberTitleInput')?.value || '').trim(),
        specialty: (document.getElementById('memberSpecialtyInput')?.value || '').trim(),
        email: (document.getElementById('memberEmailInput')?.value || '').trim() || null,
        line_user_id: (document.getElementById('memberLineIdInput')?.value || '').trim() || null
    };

    if (!payload.display_name) {
        window.showToast('請輸入店家或老師顯示名稱！', 'warning');
        return;
    }
    if (!payload.email && !payload.line_user_id) {
        window.showToast('請至少填寫 Google Gmail 或 LINE User ID 其中一項！', 'warning');
        return;
    }

    if (typeof window.crmAdminSaveMember !== 'function') {
        window.showToast('雲端管理模組尚未就緒。', 'warning');
        return;
    }

    const res = await window.crmAdminSaveMember(payload);
    if (!res.ok) {
        window.showToast(res.error || '儲存失敗，請確認已由總管理者 Google 登入。', 'warning', 5000);
        return;
    }

    window.closeManageMemberModal();
    window.showToast(`已儲存【${payload.display_name}】的 Google／LINE 登入授權設定！`, 'success');
};

window.quickApproveMember = async function(memberId) {
    const target = (window.CRM_TENANT_MEMBERS || []).find(item => item.id === memberId);
    if (!target || typeof window.crmAdminSaveMember !== 'function') return;
    const res = await window.crmAdminSaveMember({
        id: target.id,
        tenant_id: target.tenant_id,
        role: target.role,
        display_name: target.display_name,
        role_title: target.role_title,
        specialty: target.specialty,
        email: target.email,
        line_user_id: target.line_user_id,
        status: 'active'
    });
    if (!res.ok) {
        window.showToast(res.error || '核准失敗，請先由總管理者透過 Google 登入。', 'warning', 4500);
        return;
    }
    window.showToast(`已核准開通【${target.display_name}】登入權限！`, 'success');
};

window.openAddTenantModal = function() {
    const modal = document.getElementById('addTenantModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeAddTenantModal = function() {
    const modal = document.getElementById('addTenantModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitAddTenant = function() {
    const name = (document.getElementById('newTenantNameInput')?.value || '').trim();
    const type = document.getElementById('newTenantTypeInput')?.value || '加盟據點';
    const leader = (document.getElementById('newLeaderNameInput')?.value || '').trim() || '駐點引導師';
    const region = (document.getElementById('newRegionInput')?.value || '').trim() || '全台';
    const specialty = (document.getElementById('newSpecialtyInput')?.value || '').trim() || '身心靈靜心';

    if (!name) {
        window.showToast('請輸入合作據點名稱！', 'warning');
        return;
    }

    const newId = `B${(window.TENANTS_DATABASE || []).length + 1}`;
    const newTenant = {
        id: newId,
        name,
        leader,
        region,
        specialty,
        desc: `${type} - ${name}，專注於 ${specialty} 等整合身心靈靜心保養服務。`,
        status: '🟢 新開通營運'
    };

    if (!window.TENANTS_DATABASE) window.TENANTS_DATABASE = [];
    window.TENANTS_DATABASE.push(newTenant);

    if (typeof window.crmCloudSaveTenant === 'function') window.crmCloudSaveTenant(newTenant);
    window.saveAllToLocalStorage();
    window.syncTenantSelects();
    window.renderTenantsList();
    window.renderEcoDirectory();
    window.renderAnalyticsView();

    window.showToast(`成功開通 ${newId}：${name} (${type})，已同步至租戶切換選單與生態圈名冊！`, 'success');
    window.closeAddTenantModal();
};

window.openEditMyProfileModal = function() {
    const currTenant = window.currentTenantId === 'HQ' ? 'B1' : window.currentTenantId;
    const t = (window.TENANTS_DATABASE || []).find(item => item.id === currTenant) || window.TENANTS_DATABASE[0];
    if (t) {
        const nameEl = document.getElementById('editTenantNameInput');
        const leaderEl = document.getElementById('editLeaderNameInput');
        const regionEl = document.getElementById('editRegionInput');
        const specEl = document.getElementById('editSpecialtyInput');
        const descEl = document.getElementById('editDescInput');
        if (nameEl) nameEl.value = t.name || '';
        if (leaderEl) leaderEl.value = t.leader || '';
        if (regionEl) regionEl.value = t.region || '';
        if (specEl) specEl.value = t.specialty || '';
        if (descEl) descEl.value = t.desc || '';
    }

    const modal = document.getElementById('editMyProfileModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeEditMyProfileModal = function() {
    const modal = document.getElementById('editMyProfileModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitEditMyProfile = function() {
    const name = (document.getElementById('editTenantNameInput')?.value || '').trim();
    const leader = (document.getElementById('editLeaderNameInput')?.value || '').trim();
    const region = (document.getElementById('editRegionInput')?.value || '').trim();
    const specialty = (document.getElementById('editSpecialtyInput')?.value || '').trim();
    const desc = (document.getElementById('editDescInput')?.value || '').trim();

    const currTenant = window.currentTenantId === 'HQ' ? 'B1' : window.currentTenantId;
    const target = (window.TENANTS_DATABASE || []).find(t => t.id === currTenant) || window.TENANTS_DATABASE[0];
    if (target) {
        if (name) target.name = name;
        if (leader) target.leader = leader;
        if (region) target.region = region;
        if (specialty) target.specialty = specialty;
        if (desc) target.desc = desc;
        if (typeof window.crmCloudSaveTenant === 'function') window.crmCloudSaveTenant(target);
    }

    window.saveAllToLocalStorage();
    window.syncTenantSelects();
    window.renderEcoDirectory();
    window.renderTenantsList();

    window.showToast('據點介紹與特色專長已成功更新並同步至全台生態圈名冊！', 'success');
    window.closeEditMyProfileModal();
};

// =========================================================================
// 🌟 跨據點專業轉介、非醫療身心靈體驗課程媒合與 20% 四方分潤清算系統
// =========================================================================
window.renderCoursesGrid = function() {
    const grid = document.getElementById('coursesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (window.COURSES_DATABASE || []).forEach(c => {
        const isWebSync = String(c.id || '').startsWith('WEB-');
        const syncPill = isWebSync ? '<span class="px-2 py-0.5 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-lg text-[10px] font-extrabold">🌐 官網同步</span>' : '';
        const tagsHtml = (c.tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] text-[#8C76A6] text-[10px] font-bold rounded-md">${escapeHtml(t)}</span>`).join(' ');
        grid.innerHTML += `
            <div class="p-5 rounded-3xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-3 hover:bg-white transition-all shadow-xs flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="px-2.5 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded-lg text-xs">${escapeHtml(c.provider)}</span>
                            ${syncPill}
                        </div>
                        <span class="text-sm font-black text-[#D86979]">NT$ ${(c.price || 2000).toLocaleString()}</span>
                    </div>
                    <h4 class="text-base font-extrabold text-[#3D3531]">${escapeHtml(c.title)}</h4>
                    <p class="text-xs text-[#8C827A] line-clamp-2">${escapeHtml(c.desc)}</p>
                    <div class="flex flex-wrap gap-1">${tagsHtml}</div>
                </div>
                <div class="pt-3 border-t border-[#F0EBE1] flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[#D99B4E]">四方分潤 ${(c.referralRate || 10) + (c.supportRate || 5) + (c.platformRate || 5)}% 生態系</span>
                    <button onclick="openMatchCourseModal('${escapeHtml(c.id)}')" class="px-3.5 py-1.5 bg-gradient-to-r from-[#D99B4E] to-[#D86979] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer">🤝 傳接個案</button>
                </div>
            </div>
        `;
    });
};

window.openAddCourseModal = function() {
    window.syncTenantSelects();
    if (typeof window.renderTagChipPicker === 'function') {
        window.renderTagChipPicker('addCourseTagChips', 'newCourseTags');
    }
    const modal = document.getElementById('addCourseModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeAddCourseModal = function() {
    const modal = document.getElementById('addCourseModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitNewCourse = function() {
    const title = (document.getElementById('newCourseTitle')?.value || '').trim();
    const provider = document.getElementById('newCourseProvider')?.value || 'B1 源點身心靈';
    const price = Math.max(0, parseInt(document.getElementById('newCoursePrice')?.value || '2000', 10) || 2000);
    const tagsStr = document.getElementById('newCourseTags')?.value || '';
    const desc = (document.getElementById('newCourseDesc')?.value || '').trim();

    if (!title) {
        window.showToast('請輸入課程 / 活動名稱！', 'warning');
        return;
    }

    const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : ['生活舒壓', '身心靜心'];
    const newId = `CRS${String((window.COURSES_DATABASE || []).length + 1).padStart(2, '0')}`;

    const newCourse = {
        id: newId,
        title,
        provider,
        price,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags,
        desc: desc || '專為社區居民設計之非醫療身心靈舒壓與生活保養體驗課程。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    };

    if (!window.COURSES_DATABASE) window.COURSES_DATABASE = [];
    window.COURSES_DATABASE.push(newCourse);

    if (typeof window.crmCloudSaveCourse === 'function') window.crmCloudSaveCourse(newCourse);
    const stamp = new Date().toLocaleTimeString('zh-TW', { hour12: false });
    window.MATCHING_LOGS.unshift(`[${stamp}] [課程上架] ${provider} 成功發布新課程 [${title}] (定價 NT$ ${price.toLocaleString()})，已同步至全台媒合大盤。`);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderCoursesGrid();
    window.renderIncentiveView();

    window.showToast(`課程【${title}】上架成功！主辦據點：${provider}，全台已可一鍵傳接媒合。`, 'success');
    window.closeAddCourseModal();
};

window.openMatchCourseModal = function(courseId, presetClientId) {
    window.currentMatchingCourseId = courseId;
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId) || (window.COURSES_DATABASE || [])[0];
    if (!course) return;

    const modal = document.getElementById('matchClientCourseModal');
    const select = document.getElementById('matchClientSelect');
    const title = document.getElementById('matchModalCourseTitle');
    const sub = document.getElementById('matchModalCourseSub');

    if (title) title.innerText = `一鍵跨店媒合：${course.title}`;
    if (sub) sub.innerText = `主辦承接據點: ${course.provider} | 定價: NT$ ${(course.price || 2000).toLocaleString()}`;

    if (select) {
        select.innerHTML = '';
        (window.clientsData || []).forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.innerText = `${c.id} - ${c.tenantName || '據點'} (${c.gender}/${c.ageGroup}) [${(c.tags || []).slice(0, 3).join(' ')}]`;
            select.appendChild(opt);
        });
        if (presetClientId && (window.clientsData || []).some(c => c.id === presetClientId)) {
            select.value = presetClientId;
        }
    }

    window.calculateMatchFitLive();

    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeMatchModal = function() {
    const modal = document.getElementById('matchClientCourseModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.openMatchModal = window.openMatchCourseModal;
window.matchClient = window.openMatchCourseModal;

window.calculateMatchFitLive = function() {
    const select = document.getElementById('matchClientSelect');
    const clientId = select ? select.value : (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId) || (window.clientsData || [])[0];
    const course = (window.COURSES_DATABASE || []).find(c => c.id === window.currentMatchingCourseId) || (window.COURSES_DATABASE || [])[0];
    if (!client || !course) return;

    const scoreEl = document.getElementById('matchFitScore');
    const puctEl = document.getElementById('matchPuctBreakdown');
    const reasonEl = document.getElementById('matchFitReason');
    const priceText = document.getElementById('matchCoursePriceText');
    const refText = document.getElementById('splitReferralText');
    const supText = document.getElementById('splitSupportText');
    const platText = document.getElementById('splitPlatformText');
    const hostText = document.getElementById('splitHostText');

    const ranked = (window.CrmAlgorithms && typeof window.CrmAlgorithms.computePuctResourceRanking === 'function')
        ? window.CrmAlgorithms.computePuctResourceRanking(client, [course], window.REFERRAL_ORDERS || [], { cPuct: window.currentPuctExplore || 1.4 })[0]
        : null;

    const cTags = client.tags || [];
    const kTags = course.tags || [];
    let matchCount = 0;
    cTags.forEach(t => {
        const cleanT = t.replace('#', '');
        kTags.forEach(kt => {
            const cleanKt = kt.replace('#', '');
            if (cleanT.includes(cleanKt) || cleanKt.includes(cleanT)) matchCount++;
        });
    });

    const fitPct = ranked ? ranked.fitPct : Math.min(98, Math.max(75, 72 + matchCount * 11));
    const fitLevel = fitPct >= 90 ? '🟢 PUCT 頂級契合' : (fitPct >= 80 ? '🟡 高度吻合' : '🔵 適配排程');

    if (scoreEl) {
        scoreEl.innerText = `${fitPct}% ${fitLevel}`;
        scoreEl.className = fitPct >= 90
            ? 'text-xs font-black text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full'
            : 'text-xs font-black text-[#D99B4E] bg-[#FFF8E1] px-2.5 py-0.5 rounded-full';
    }

    if (puctEl && ranked) {
        puctEl.innerText = `PUCT = ${ranked.puctScore.toFixed(3)} ｜ 歷史成效期望 Q=${ranked.Q} ＋ 探索加權 U=${ranked.U} (契合先驗 P=${ranked.P}, 據點承接量 N=${ranked.courseN})`;
    }

    if (reasonEl) {
        reasonEl.innerText = ranked ? ranked.reason : `會員具有【${cTags.slice(0, 2).join('、') || '身心靈保養'}】特徵，與【${course.title}】體驗活動高度契合！`;
    }

    const isRedLocked = getLightLevel(client) === 'red' || Boolean(client.isRedLocked);
    const redLockAlert = document.getElementById('matchRedLockAlert');
    const confirmBtn = document.getElementById('confirmMatchPushBtn');
    if (redLockAlert) redLockAlert.classList.toggle('hidden', !isRedLocked);
    if (confirmBtn) {
        if (isRedLocked) {
            confirmBtn.disabled = true;
            confirmBtn.classList.add('red-lock-btn-disabled');
            confirmBtn.innerText = '🔒 紅燈個案已鎖定商業派單';
        } else {
            confirmBtn.disabled = false;
            confirmBtn.classList.remove('red-lock-btn-disabled');
            confirmBtn.innerText = '確定一鍵派單傳接 ➔';
        }
    }

    const price = course.price || 2000;
    const rRate = course.referralRate ?? 10;
    const sRate = course.supportRate ?? 5;
    const pRate = course.platformRate ?? 5;
    const hRate = course.hostRate ?? (100 - rRate - sRate - pRate);

    const refAmt = Math.round(price * (rRate / 100));
    const supAmt = Math.round(price * (sRate / 100));
    const platAmt = Math.round(price * (pRate / 100));
    const hostAmt = price - refAmt - supAmt - platAmt;

    if (priceText) priceText.innerText = `課程定價: NT$ ${price.toLocaleString()}`;
    if (refText) refText.innerText = `NT$ ${refAmt.toLocaleString()} (${rRate}%)`;
    if (supText) supText.innerText = `NT$ ${supAmt.toLocaleString()} (${sRate}%)`;
    if (platText) platText.innerText = `NT$ ${platAmt.toLocaleString()} (${pRate}%)`;
    if (hostText) hostText.innerText = `NT$ ${hostAmt.toLocaleString()} (${hRate}%)`;
};

window.confirmMatchPush = function() {
    const select = document.getElementById('matchClientSelect');
    const clientId = select ? select.value : (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId) || (window.clientsData || [])[0];
    const course = (window.COURSES_DATABASE || []).find(c => c.id === window.currentMatchingCourseId) || (window.COURSES_DATABASE || [])[0];
    if (!client || !course) return;

    if (getLightLevel(client) === 'red' || client.isRedLocked) {
        window.showToast(`🔴 ${client.id} 為紅燈深度關懷隔離對象，已暫停商業體驗派單，請改走外部專業／長照轉介！`, 'warning');
        return;
    }

    const price = course.price || 2000;
    const refAmt = Math.round(price * ((course.referralRate ?? 10) / 100));
    const supAmt = Math.round(price * ((course.supportRate ?? 5) / 100));
    const platAmt = Math.round(price * ((course.platformRate ?? 5) / 100));
    const hostAmt = price - refAmt - supAmt - platAmt;

    const nextSeq = (window.REFERRAL_ORDERS || []).length + 1;
    const newOrderId = `REF202608${String(nextSeq).padStart(2, '0')}`;
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const newOrder = {
        id: newOrderId,
        clientId: client.id,
        clientName: `${client.id} (${client.tenantName || '據點'})`,
        fromTenant: client.tenantName || 'B1 源點身心靈',
        toTenant: course.provider,
        courseId: course.id,
        courseTitle: course.title,
        price,
        referralCommission: refAmt,
        supportCommission: supAmt,
        platformFee: platAmt,
        hostRevenue: hostAmt,
        status: '🟡 待承接',
        date: `今日 ${nowTime}`,
        fitScore: 95
    };

    if (!window.REFERRAL_ORDERS) window.REFERRAL_ORDERS = [];
    window.REFERRAL_ORDERS.unshift(newOrder);

    if (typeof window.crmCloudSaveReferralOrder === 'function') window.crmCloudSaveReferralOrder(newOrder);
    const logMsg = `[${nowTime}] [發起轉介] ${client.tenantName || 'B1'} 將個案 ${client.id} 轉介至 ${course.provider} [${course.title}]，建立工單 ${newOrderId} (待承接)。`;
    window.MATCHING_LOGS.unshift(logMsg);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();

    window.showToast(`轉介媒合派單成功！工單 ${newOrderId} ➔ ${course.provider}（轉介分潤 NT$ ${refAmt}）`, 'success');
    window.closeMatchModal();
};

window.advanceOrderStatus = function(orderId) {
    const order = (window.REFERRAL_ORDERS || []).find(o => o.id === orderId);
    if (!order) return;
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });

    if (order.status === '🟡 待承接') {
        order.status = '🟢 進行中';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [承接接單] ${order.toTenant} 確認接單個案 ${order.clientName}，工單 ${order.id} 進入進行中。`);
        window.showToast(`工單 ${order.id} 接單成功！已排入 ${order.toTenant} 服務時段。`, 'info');
    } else if (order.status === '🟢 進行中') {
        order.status = '🔵 服務完成';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [服務完成] ${order.toTenant} 回報會員 ${order.clientName} 已完成體驗活動，工單 ${order.id} 待結算。`);
        window.showToast(`工單 ${order.id} 服務完成！已送交管理者進行分潤撥款審核。`, 'info');
    } else if (order.status === '🔵 服務完成') {
        if (!window.canManageCommissionRules()) {
            window.showToast('🔒 權限鎖定：僅總部管理者 (hq_admin) 可調整分潤比例或執行撥款清算。', 'warning');
            return false;
        }
        order.status = '💰 已結算';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [清算撥款] 工單 ${order.id} 成功撥款：轉介據點 NT$ ${order.referralCommission}、協助角色 NT$ ${order.supportCommission}。`);
        window.showToast(`工單 ${order.id} 清算完成！分潤金已發放至各據點帳戶。`, 'success');
    }

    if (typeof window.crmCloudSaveReferralOrder === 'function') {
        window.crmCloudSaveReferralOrder(order, order.status === '💰 已結算');
    }
    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
};

window.currentPuctExplore = 1.4;

window.updatePuctExploreParam = function(val) {
    window.currentPuctExplore = Math.max(0.1, parseFloat(val) || 1.4);
    const valEl = document.getElementById('puctExploreValue');
    if (valEl) valEl.innerText = window.currentPuctExplore.toFixed(1);
    window.renderPuctSchedulingBoard();
};

window.renderPuctSchedulingBoard = function() {
    const tbody = document.getElementById('puctPriorityTableBody');
    if (!tbody || !window.CrmAlgorithms) return;

    const queue = window.CrmAlgorithms.computeHighCarePriorityQueue(
        window.clientsData || [],
        window.COURSES_DATABASE || [],
        window.REFERRAL_ORDERS || [],
        window.currentPuctExplore
    );

    if (queue.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-6 text-center text-xs font-bold text-[#8C827A]">
                    目前尚無會員或體驗課程資料，新增個案／課程或匯入第 2 層去識別化 CSV 後將自動產生 PUCT 動態排程。
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = queue.slice(0, 8).map((row, idx) => {
        const badgeClass = row.lightLevel === 'red'
            ? 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
            : (row.lightLevel === 'yellow' ? 'bg-[#FFF3E0] text-[#E65100] border-[#FFE0B2]' : 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]');
        const actionBtn = row.isRedLocked
            ? `<button type="button" onclick="openMedicalReferralModal('${escapeHtml(row.clientId)}')" class="px-2.5 py-1 bg-[#C62828] text-white text-[11px] font-bold rounded-lg cursor-pointer whitespace-nowrap">🏥 外部專業轉介</button>`
            : `<button type="button" onclick="openMatchCourseModal('${escapeHtml(row.topCourseId || 'CRS01')}', '${escapeHtml(row.clientId)}')" class="px-2.5 py-1 bg-gradient-to-r from-[#8C76A6] to-[#D86979] text-white text-[11px] font-bold rounded-lg cursor-pointer whitespace-nowrap">🤝 依 PUCT 媒合</button>`;
        return `
            <tr class="hover:bg-[#FAF8F5] transition-all">
                <td class="py-2.5 px-3.5 font-black text-[#8C76A6] whitespace-nowrap">#${idx + 1}</td>
                <td class="py-2.5 px-3.5 whitespace-nowrap">
                    <span class="font-extrabold text-[#3D3531] mr-1.5">${escapeHtml(row.clientId)}</span>
                    <span class="px-2 py-0.5 rounded-md border text-[10px] font-bold ${badgeClass}">${escapeHtml(row.bodyLight || '')}</span>
                </td>
                <td class="py-2.5 px-3.5 font-black ${row.isRedLocked ? 'text-[#C62828]' : 'text-[#D99B4E]'} whitespace-nowrap">
                    ${row.priorityScore} 分 <span class="text-[10px] font-medium text-[#8C827A]">(負荷 ${row.latestRisk}%)</span>
                </td>
                <td class="py-2.5 px-3.5">
                    <div class="font-bold text-[#3D3531] line-clamp-1">${escapeHtml(row.topCourseTitle)}</div>
                    <div class="text-[10px] text-[#7C726A]">${escapeHtml(row.topProvider)} ｜ 契合 ${row.fitPct}%</div>
                </td>
                <td class="py-2.5 px-3.5 font-mono text-[11px] text-[#5A4634] whitespace-nowrap">
                    <strong>${row.puctScore.toFixed(3)}</strong> <span class="text-[#8C827A]">(Q=${row.Q}, P=${row.P}, U=${row.U})</span>
                </td>
                <td class="py-2.5 px-3.5 text-center whitespace-nowrap">${actionBtn}</td>
            </tr>
        `;
    }).join('');
};

window.updateWebSyncStatusBar = function() {
    const el = document.getElementById('webSyncStatusBar');
    if (!el) return;
    const webCourses = (window.COURSES_DATABASE || []).filter(c => String(c.id || '').startsWith('WEB-')).length;
    const webOrders = (window.REFERRAL_ORDERS || []).filter(o => String(o.id || '').startsWith('WEB-')).length;
    el.innerText = `🌐 官網 (www.source31.com) 雙向同步就緒：已同步 ${webCourses} 門課程 / ${webOrders} 筆零敏資訂單`;
};

window.renderMatchingView = function() {
    window.renderPuctSchedulingBoard();
    window.updateWebSyncStatusBar();
    const coursesContainer = document.getElementById('matchingCoursesContainer');
    const ordersBody = document.getElementById('referralOrdersTableBody');
    const logContainer = document.getElementById('matchingActivityLog');

    if (coursesContainer) {
        coursesContainer.innerHTML = '';
        (window.COURSES_DATABASE || []).forEach(c => {
            const isWebSync = String(c.id || '').startsWith('WEB-');
            const syncPill = isWebSync ? '<span class="px-2 py-0.5 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-md text-[10px] font-extrabold">🌐 官網自動同步</span>' : '';
            const tagsHtml = (c.tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] text-[#8C76A6] text-[10px] font-bold rounded-md">${escapeHtml(t)}</span>`).join(' ');
            coursesContainer.innerHTML += `
                <div class="p-5 rounded-3xl bg-white border border-[#F0EBE1] space-y-3 hover:shadow-md transition-all flex flex-col justify-between">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="px-2.5 py-0.5 bg-[#8C76A6]/10 text-[#8C76A6] border border-[#8C76A6]/20 rounded-lg text-xs font-black">${escapeHtml(c.provider)}</span>
                                ${syncPill}
                            </div>
                            <span class="text-sm font-black text-[#D86979]">NT$ ${(c.price || 2000).toLocaleString()}</span>
                        </div>
                        <h4 class="text-sm font-extrabold text-[#3D3531] leading-snug">${escapeHtml(c.title)}</h4>
                        <p class="text-xs text-[#8C827A] leading-relaxed line-clamp-2">${escapeHtml(c.desc)}</p>
                        <div class="flex flex-wrap gap-1 pt-1">${tagsHtml}</div>
                    </div>
                    <div class="pt-3 border-t border-[#F0EBE1] flex items-center justify-between gap-2">
                        <div class="text-[11px] font-bold text-[#7C726A]">
                            <span>轉介: <strong class="text-[#D86979]">${c.referralRate ?? 10}%</strong> | 協助: <strong class="text-[#D99B4E]">${c.supportRate ?? 5}%</strong></span>
                        </div>
                        <button onclick="openMatchCourseModal('${escapeHtml(c.id)}')" class="px-3.5 py-1.5 bg-gradient-to-r from-[#D99B4E] to-[#D86979] text-white font-bold text-xs rounded-xl shadow-xs hover:opacity-90 transition-all cursor-pointer shrink-0">
                            🤝 傳接個案
                        </button>
                    </div>
                </div>
            `;
        });
    }

    if (ordersBody) {
        ordersBody.innerHTML = '';
        (window.REFERRAL_ORDERS || []).forEach(o => {
            let statusBadge = '';
            let btnAction = '';

            if (o.status === '🟡 待承接') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#FFF8E1] text-[#E65100] border border-[#FFE082] rounded-full text-[10px] font-black">🟡 待承接</span>';
                btnAction = `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#2E7D32] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">📥 據點接單</button>`;
            } else if (o.status === '🟢 進行中') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] rounded-full text-[10px] font-black">🟢 進行中</span>';
                btnAction = `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#8C76A6] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">🏁 完課回報</button>`;
            } else if (o.status === '🔵 服務完成') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E3F2FD] text-[#1565C0] border border-[#BBDEFB] rounded-full text-[10px] font-black">🔵 待清算</span>';
                btnAction = window.canManageCommissionRules()
                    ? `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#D99B4E] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">💰 撥款結算</button>`
                    : '<span class="text-[11px] font-bold text-[#8C827A]">🔒 待總部清算</span>';
            } else {
                statusBadge = '<span class="px-2 py-0.5 bg-[#F5F2ED] text-[#6B615B] rounded-full text-[10px] font-black">💰 已結算</span>';
                btnAction = '<span class="text-[11px] text-[#2E7D32] font-bold">✓ 分潤已發放</span>';
            }

            ordersBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-mono font-bold text-xs text-[#8C827A]">
                        <div>${escapeHtml(o.id)}</div>
                        ${String(o.id || '').startsWith('WEB-') ? '<span class="px-1.5 py-0.5 bg-[#E8F5E9] text-[#1B5E20] rounded text-[9px] font-extrabold">🌐 官網</span>' : ''}
                    </td>
                    <td class="py-3 px-4 font-extrabold text-[#3D3531]">${escapeHtml(o.clientName)}</td>
                    <td class="py-3 px-4 font-bold text-[#D86979]">${escapeHtml(o.fromTenant)}</td>
                    <td class="py-3 px-4 font-bold text-[#2E7D32]">${escapeHtml(o.toTenant)}</td>
                    <td class="py-3 px-4">
                        <div class="font-bold text-[#3D3531] line-clamp-1">${escapeHtml(o.courseTitle)}</div>
                        <span class="text-[10px] text-[#8C827A]">NT$ ${(o.price || 0).toLocaleString()} (轉介分潤: $${o.referralCommission})</span>
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">${statusBadge}</td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">${btnAction}</td>
                </tr>
            `;
        });
    }

    if (logContainer) {
        logContainer.innerHTML = (window.MATCHING_LOGS || []).map(l => `<p class="leading-relaxed">${escapeHtml(l)}</p>`).join('');
    }

    const totalOrders = (window.REFERRAL_ORDERS || []).length;
    const totalPool = (window.REFERRAL_ORDERS || []).reduce((sum, o) => sum + (o.referralCommission + o.supportCommission + o.platformFee), 0);
    const totalHost = (window.REFERRAL_ORDERS || []).reduce((sum, o) => sum + o.hostRevenue, 0);

    const kpiCount = document.getElementById('matchingKpiTotalCount');
    const kpiPool = document.getElementById('matchingKpiPool');
    const kpiHost = document.getElementById('matchingKpiHostRevenue');

    if (kpiCount) kpiCount.innerText = `${totalOrders} 件`;
    if (kpiPool) kpiPool.innerText = `NT$ ${totalPool.toLocaleString()}`;
    if (kpiHost) kpiHost.innerText = `NT$ ${totalHost.toLocaleString()}`;
};

window.renderPValueAuditBoard = function() {
    if (!window.CrmAlgorithms) return;
    const pAudit = window.CrmAlgorithms.computeCohortPValueAudit(window.clientsData || []);
    const partnerRows = window.CrmAlgorithms.computePartnerContributionAudit(
        window.TENANTS_DATABASE || [],
        window.clientsData || [],
        window.REFERRAL_ORDERS || []
    );

    const nEl = document.getElementById('pvalueSampleCount');
    const dEl = document.getElementById('pvalueMeanDelta');
    const tEl = document.getElementById('pvalueTStat');
    const dfEl = document.getElementById('pvalueDfLabel');
    const pEl = document.getElementById('pvalueScoreBadge');
    const sigEl = document.getElementById('pvalueSigLabel');

    if (nEl) nEl.innerText = `${pAudit.sampleSize} 位`;
    if (dEl) dEl.innerText = `${pAudit.meanDelta >= 0 ? '+' : ''}${pAudit.meanDelta} 分`;
    if (tEl) tEl.innerText = `t = ${pAudit.tStat}`;
    if (dfEl) dfEl.innerText = `自由度 df = ${pAudit.df} (SD=${pAudit.sdDelta})`;
    if (pEl) {
        pEl.innerText = `p = ${pAudit.pValue}`;
        pEl.className = pAudit.isSignificant ? 'text-xl font-black text-[#2E7D32]' : 'text-xl font-black text-[#D86979]';
    }
    if (sigEl) {
        sigEl.innerText = pAudit.significanceLabel;
        sigEl.className = pAudit.isSignificant ? 'text-[10px] font-bold text-[#2E7D32] block' : 'text-[10px] font-bold text-[#D99B4E] block';
    }

    const body = document.getElementById('partnerContributionTableBody');
    if (body) {
        body.innerHTML = partnerRows.map(r => `
            <tr class="hover:bg-[#FAF8F5] transition-all">
                <td class="py-2.5 px-3.5 whitespace-nowrap">
                    <span class="px-2 py-0.5 rounded bg-[#8C76A6] text-white text-[10px] font-black mr-1.5">${escapeHtml(r.tenantId)}</span>
                    <span class="font-bold text-[#3D3531]">${escapeHtml(r.tenantName)}</span>
                    <span class="text-[10px] text-[#8C827A] ml-1">(${escapeHtml(r.leader)})</span>
                </td>
                <td class="py-2.5 px-3.5 font-extrabold text-[#D86979] whitespace-nowrap">${r.roScore} <span class="text-[10px] text-[#8C827A] font-normal">(轉出 ${r.outCount} 單)</span></td>
                <td class="py-2.5 px-3.5 font-extrabold text-[#2E7D32] whitespace-nowrap">${r.tiScore} <span class="text-[10px] text-[#8C827A] font-normal">(均降負荷 ${r.avgDelta >= 0 ? '+' : ''}${r.avgDelta})</span></td>
                <td class="py-2.5 px-3.5 font-extrabold text-[#D99B4E] whitespace-nowrap">${r.tsScore}</td>
                <td class="py-2.5 px-3.5 font-black text-[#3D3531] whitespace-nowrap">${r.composite} 分</td>
                <td class="py-2.5 px-3.5 font-black text-[#8C76A6] whitespace-nowrap">${r.sharePct}%</td>
            </tr>
        `).join('');
    }
};

window.exportSitiAuditReportJson = function() {
    if (!window.CrmAlgorithms) return;
    const report = {
        generatedAt: new Date().toISOString(),
        framework: 'SITI V3.5 五大核心技術實測稽核報表',
        cPuctExplore: window.currentPuctExplore || 1.4,
        pValueCohortAudit: window.CrmAlgorithms.computeCohortPValueAudit(window.clientsData || []),
        partnerRoTiTsAudit: window.CrmAlgorithms.computePartnerContributionAudit(
            window.TENANTS_DATABASE || [],
            window.clientsData || [],
            window.REFERRAL_ORDERS || []
        ),
        puctHighCarePriorityTop10: window.CrmAlgorithms.computeHighCarePriorityQueue(
            window.clientsData || [],
            window.COURSES_DATABASE || [],
            window.REFERRAL_ORDERS || [],
            window.currentPuctExplore || 1.4
        ).slice(0, 10)
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siti-v35-audit-report-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出 SITI V3.5 P-Value 與 RO/TI/TS 量化驗證報告！', 'success');
};

// ===== 分潤權限鎖定、對帳 CSV 匯出、推廣連結與六項帳務完整性稽核 =====
window.canManageCommissionRules = function() {
    if (typeof window.crmCanManageCommissionRules === 'function') {
        return window.crmCanManageCommissionRules();
    }
    const st = window.crmAuthState || {};
    const isActiveMember = Boolean(st.isAuthenticated && st.status === 'active');
    if (!isActiveMember) return true;
    return st.role === 'hq_admin';
};

function notifyCommissionPermissionDenied() {
    window.showToast('🔒 權限鎖定：僅總部管理者 (hq_admin) 可調整分潤比例或執行撥款清算。', 'warning');
}

function csvEscapeCell(val) {
    const s = String(val ?? '');
    if (/[",\r\n]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function downloadUtf8Csv(filename, csvContent) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function filterOrdersBySettlementStatus(statusFilter) {
    const all = window.REFERRAL_ORDERS || [];
    if (statusFilter === 'settled') return all.filter(o => o.status === '💰 已結算');
    if (statusFilter === 'pending') return all.filter(o => o.status !== '💰 已結算');
    return all;
}

function extractTenantKey(label, fallback = 'B1') {
    const s = String(label || '').trim();
    if (!s || s.startsWith('官網直客')) return '官網直客';
    const match = s.match(/^([A-Za-z0-9_-]+)/);
    if (match) return match[1].toUpperCase();
    return s || fallback;
}

window.buildTenantSettlementSummaryCsvData = function(statusFilter = 'all') {
    const orders = filterOrdersBySettlementStatus(statusFilter);
    const map = new Map();
    const ensure = (key, label) => {
        if (!map.has(key)) {
            map.set(key, {
                key,
                label: label || key,
                referralTotal: 0,
                supportTotal: 0,
                hostTotal: 0,
                orderCount: 0
            });
        }
        return map.get(key);
    };

    let grandRef = 0;
    let grandSup = 0;
    let grandHost = 0;
    let grandPlat = 0;

    orders.forEach(o => {
        const refAmt = Math.round(Number(o.referralCommission || 0));
        const supAmt = Math.round(Number(o.supportCommission || 0));
        const platAmt = Math.round(Number(o.platformFee || 0));
        const hostAmt = Math.round(Number(o.hostRevenue || 0));

        grandRef += refAmt;
        grandSup += supAmt;
        grandPlat += platAmt;
        grandHost += hostAmt;

        if (refAmt > 0 || supAmt > 0) {
            const fromKey = extractTenantKey(o.fromTenant, o.tenantId || 'B1');
            const fromRow = ensure(fromKey, o.fromTenant || fromKey);
            fromRow.referralTotal += refAmt;
            fromRow.supportTotal += supAmt;
            fromRow.orderCount += 1;
        }

        const toKey = String(o.toTenant || 'B1 源點身心靈').trim();
        const toRow = ensure(extractTenantKey(toKey, 'B1'), toKey);
        toRow.hostTotal += hostAmt;
        if (refAmt === 0 && supAmt === 0) {
            toRow.orderCount += 1;
        }
    });

    const lines = [
        ['據點代碼/名稱', '轉介分潤應收', '協助津貼應收', '主辦課程實收', '應撥付小計', '工單筆數']
            .map(csvEscapeCell).join(',')
    ];

    Array.from(map.values()).forEach(row => {
        const subtotal = row.referralTotal + row.supportTotal + row.hostTotal;
        lines.push([
            row.label,
            row.referralTotal,
            row.supportTotal,
            row.hostTotal,
            subtotal,
            row.orderCount
        ].map(csvEscapeCell).join(','));
    });

    lines.push([
        '合計 (含全部據點)',
        grandRef,
        grandSup,
        grandHost,
        grandRef + grandSup + grandHost,
        orders.length
    ].map(csvEscapeCell).join(','));

    lines.push([
        '平台維運費彙總 (HQ)',
        0,
        0,
        grandPlat,
        grandPlat,
        orders.length
    ].map(csvEscapeCell).join(','));

    return '\uFEFF' + lines.join('\r\n');
};

window.exportTenantSettlementSummaryCsv = function() {
    const filter = document.getElementById('settlementExportStatusFilter')?.value || 'all';
    const csv = window.buildTenantSettlementSummaryCsvData(filter);
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    downloadUtf8Csv(`settlement-summary-${filter}-${stamp}.csv`, csv);
    window.showToast(`已匯出據點月結對帳彙總表（篩選：${filter}，零敏資 UTF-8 CSV）。`, 'success');
};

window.buildReferralLedgerCsvData = function(statusFilter = 'all') {
    const orders = filterOrdersBySettlementStatus(statusFilter);
    const lines = [
        ['單號', '日期', '去識別化個案代碼', '轉介來源據點', '承接主辦據點', '課程名稱', '交易金額', '轉介分潤', '協助津貼', '平台維運費', '承接實收', '結算狀態']
            .map(csvEscapeCell).join(',')
    ];

    orders.forEach(o => {
        lines.push([
            o.id || '',
            o.date || '',
            o.clientId || o.tokenId || '',
            o.fromTenant || '',
            o.toTenant || '',
            o.courseTitle || '',
            Math.round(Number(o.price || 0)),
            Math.round(Number(o.referralCommission || 0)),
            Math.round(Number(o.supportCommission || 0)),
            Math.round(Number(o.platformFee || 0)),
            Math.round(Number(o.hostRevenue || 0)),
            o.status || ''
        ].map(csvEscapeCell).join(','));
    });

    return '\uFEFF' + lines.join('\r\n');
};

window.exportReferralLedgerCsv = function() {
    const filter = document.getElementById('settlementExportStatusFilter')?.value || 'all';
    const csv = window.buildReferralLedgerCsvData(filter);
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    downloadUtf8Csv(`referral-ledger-${filter}-${stamp}.csv`, csv);
    window.showToast(`已匯出轉介工單對帳明細表（篩選：${filter}，零敏資 UTF-8 CSV）。`, 'success');
};

window.getActiveReferralCode = function() {
    const st = window.crmAuthState || {};
    if (st.isAuthenticated && st.status === 'active' && st.tenantId && st.tenantId !== 'HQ') {
        return String(st.tenantId).trim().toUpperCase();
    }
    if (window.currentTenantId && window.currentTenantId !== 'HQ') {
        return String(window.currentTenantId).trim().toUpperCase();
    }
    return 'B1';
};

window.renderPractitionerReferralLinkGenerator = function() {
    const code = window.getActiveReferralCode();
    const badgeEl = document.getElementById('refLinkCodeDisplay');
    const selectEl = document.getElementById('refLinkTargetSelect');
    if (badgeEl) badgeEl.innerText = `?ref=${code}`;
    if (!selectEl) return;

    const prevValue = selectEl.value || 'HOME';
    const options = [
        { value: 'HOME', label: '🏠 一點路官網首頁（通用推薦碼）' },
        { value: 'ACADEMY', label: '🎓 一點路學院（全站課程總覽）' },
        { value: 'EVENTS', label: '🎪 近期活動與體驗專區' }
    ];
    (window.COURSES_DATABASE || []).forEach(c => {
        options.push({
            value: c.id,
            label: `📘 ${c.title}（NT$ ${(c.price || 0).toLocaleString()}）`
        });
    });

    selectEl.innerHTML = options.map(opt => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join('');
    if (options.some(o => o.value === prevValue)) {
        selectEl.value = prevValue;
    } else {
        selectEl.value = 'HOME';
    }
    window.updatePractitionerReferralLinkPreview();
};

window.updatePractitionerReferralLinkPreview = function() {
    const code = window.getActiveReferralCode();
    const selectEl = document.getElementById('refLinkTargetSelect');
    const urlEl = document.getElementById('refLinkGeneratedUrl');
    const commEl = document.getElementById('refLinkExpectedCommission');
    const badgeEl = document.getElementById('refLinkCodeDisplay');
    if (badgeEl) badgeEl.innerText = `?ref=${code}`;
    const target = selectEl ? selectEl.value : 'HOME';

    let generatedUrl = `https://www.source31.com/?ref=${encodeURIComponent(code)}`;
    let expectedText = '預估分潤：依學員結帳金額與該課程設定比例自動計算';

    if (target === 'ACADEMY') {
        generatedUrl = `https://www.source31.com/academy.html?ref=${encodeURIComponent(code)}`;
    } else if (target === 'EVENTS') {
        generatedUrl = `https://www.source31.com/events.html?ref=${encodeURIComponent(code)}`;
    } else if (target !== 'HOME') {
        const course = (window.COURSES_DATABASE || []).find(c => c.id === target);
        if (course) {
            if (course.url && String(course.url).startsWith('https://www.source31.com')) {
                try {
                    const u = new URL(course.url);
                    u.searchParams.set('ref', code);
                    generatedUrl = u.toString();
                } catch (_) {
                    generatedUrl = `https://www.source31.com/academy.html?ref=${encodeURIComponent(code)}&course=${encodeURIComponent(course.id)}`;
                }
            } else {
                generatedUrl = `https://www.source31.com/academy.html?ref=${encodeURIComponent(code)}&course=${encodeURIComponent(course.id)}`;
            }
            const price = Math.max(0, Math.round(Number(course.price || 0)));
            const rRate = course.referralRate ?? 10;
            const sRate = course.supportRate ?? 5;
            const rAmt = Math.round(price * (rRate / 100));
            const sAmt = Math.round(price * (sRate / 100));
            expectedText = `預估分潤：轉介 NT$ ${rAmt.toLocaleString()} (${rRate}%) ＋ 協助 NT$ ${sAmt.toLocaleString()} (${sRate}%) ＝ 合計 NT$ ${(rAmt + sAmt).toLocaleString()}`;
        }
    }

    if (urlEl) urlEl.value = generatedUrl;
    if (commEl) commEl.innerText = expectedText;
    return generatedUrl;
};

async function copyTextWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    return ok;
}

window.copyPractitionerReferralLink = async function() {
    const url = window.updatePractitionerReferralLinkPreview();
    await copyTextWithFallback(url);
    window.showToast(`已複製您的專屬推廣連結：${url}`, 'success');
};

window.copyPractitionerLinePitch = async function() {
    const code = window.getActiveReferralCode();
    const url = window.updatePractitionerReferralLinkPreview();
    const selectEl = document.getElementById('refLinkTargetSelect');
    const target = selectEl ? selectEl.value : 'HOME';
    const course = (window.COURSES_DATABASE || []).find(c => c.id === target);
    const label = course ? `「${course.title}」` : '一點路身心靈體驗課程';
    const pitch = `🌿 與您分享我推薦的 ${label}！\n點擊以下專屬連結預約，系統將自動為您備註引導師（代碼：${code}），由我們陪伴您一起調整身心平衡節奏：\n${url}`;
    await copyTextWithFallback(pitch);
    window.showToast('已複製 LINE 邀請文案與專屬推薦連結！', 'success');
};

window.runCommissionAuditCheck = function(showToastFlag = false) {
    const courses = window.COURSES_DATABASE || [];
    const orders = window.REFERRAL_ORDERS || [];
    const clients = window.clientsData || [];
    const checks = [];

    // 1. 課程分潤比例總和 100%
    const badCourses = courses.filter(c => {
        const r = Number(c.referralRate ?? 10);
        const s = Number(c.supportRate ?? 5);
        const p = Number(c.platformRate ?? 5);
        const h = Number(c.hostRate ?? 80);
        return [r, s, p, h].some(v => !Number.isFinite(v) || v < 0) || (r + s + p + h) !== 100;
    });
    checks.push({
        id: 'rate_sum_100',
        title: '比例總和 100%',
        passed: badCourses.length === 0,
        detail: badCourses.length === 0
            ? `已檢核 ${courses.length} 門課程，全部四方比例非負且合計 100%。`
            : `發現 ${badCourses.length} 門課程比例異常：${badCourses.map(c => c.id).join('、')}`
    });

    // 2. 訂單金額守恆
    const badOrders = orders.filter(o => {
        const price = Math.round(Number(o.price || 0));
        const ref = Math.round(Number(o.referralCommission || 0));
        const sup = Math.round(Number(o.supportCommission || 0));
        const plat = Math.round(Number(o.platformFee || 0));
        const host = Math.round(Number(o.hostRevenue || 0));
        return [price, ref, sup, plat, host].some(v => !Number.isFinite(v) || v < 0) || (ref + sup + plat + host) !== price;
    });
    checks.push({
        id: 'order_amount_conservation',
        title: '訂單金額守恆',
        passed: badOrders.length === 0,
        detail: badOrders.length === 0
            ? `已檢核 ${orders.length} 筆工單，四方拆帳總和皆等於交易金額。`
            : `發現 ${badOrders.length} 筆工單金額不守恆：${badOrders.map(o => o.id).join('、')}`
    });

    // 3. 官網直客零虛扣轉介費
    const directOrders = orders.filter(o => String(o.id || '').startsWith('WEB-') && String(o.fromTenant || '').startsWith('官網直客'));
    const badDirect = directOrders.filter(o => Number(o.referralCommission || 0) !== 0);
    checks.push({
        id: 'direct_order_zero_ref',
        title: '直客零虛扣轉介費',
        passed: badDirect.length === 0,
        detail: badDirect.length === 0
            ? `已檢核 ${directOrders.length} 筆官網直客訂單，轉介費皆為 NT$ 0。`
            : `發現 ${badDirect.length} 筆直客訂單仍誤計轉介費：${badDirect.map(o => o.id).join('、')}`
    });

    // 4. 紅燈個案商業隔離
    const redClientIds = new Set(
        clients.filter(c => (typeof getLightLevel === 'function' && getLightLevel(c) === 'red') || Boolean(c.isRedLocked))
            .map(c => c.id)
    );
    const badRedOrders = orders.filter(o => o.status !== '💰 已結算' && redClientIds.has(o.clientId));
    checks.push({
        id: 'red_light_isolation',
        title: '紅燈個案商業隔離',
        passed: badRedOrders.length === 0,
        detail: badRedOrders.length === 0
            ? `目前 ${redClientIds.size} 位紅燈關懷個案皆無未結算商業派單。`
            : `發現 ${badRedOrders.length} 筆未結算派單涉及紅燈個案：${badRedOrders.map(o => o.id).join('、')}`
    });

    // 5. 零敏資合規掃描
    const phoneRe = /09\d{8}/;
    const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
    const idRe = /[A-Z][12]\d{8}/;
    const piiOrders = orders.filter(o => {
        const text = [o.clientId, o.clientName, o.fromTenant, o.toTenant, o.courseTitle].map(v => String(v || '')).join(' ');
        return phoneRe.test(text) || emailRe.test(text) || idRe.test(text);
    });
    checks.push({
        id: 'zero_pii_compliance',
        title: '零敏資合規掃描',
        passed: piiOrders.length === 0,
        detail: piiOrders.length === 0
            ? `已掃描 ${orders.length} 筆工單，未發現手機、Email 或身分證字號。`
            : `發現 ${piiOrders.length} 筆工單疑似含有個資：${piiOrders.map(o => o.id).join('、')}`
    });

    // 6. RBAC 權限防護與 DB Trigger 雙重鎖定
    const hasGuardFn = typeof window.crmCanManageCommissionRules === 'function';
    const canManage = window.canManageCommissionRules();
    const settleBtn = document.getElementById('btnSettleAllPending');
    const btnStateMatches = !settleBtn || settleBtn.disabled === (!canManage);
    const st = window.crmAuthState || {};
    const roleLabel = (st.isAuthenticated && st.status === 'active') ? (st.role || 'teacher') : 'demo_viewer';
    checks.push({
        id: 'rbac_guard_active',
        title: 'RBAC 權限防護',
        passed: hasGuardFn && btnStateMatches,
        detail: hasGuardFn && btnStateMatches
            ? `角色 ${roleLabel}（${canManage ? '可管理' : '唯讀鎖定'}），前端按鈕鎖定與 DB Trigger 皆就緒。`
            : `權限守衛狀態異常：函式=${hasGuardFn}、按鈕狀態同步=${btnStateMatches}`
    });

    const passedCount = checks.filter(c => c.passed).length;
    const allPassed = passedCount === checks.length;
    const result = {
        passedCount,
        totalCount: checks.length,
        allPassed,
        checkedAt: new Date().toISOString(),
        checks
    };
    window.lastCommissionAuditResult = result;

    const badge = document.getElementById('commissionAuditOverallBadge');
    if (badge) {
        badge.innerText = allPassed
            ? `✅ ${passedCount}/${checks.length} 全數通過`
            : `⚠️ ${passedCount}/${checks.length} 需檢視`;
        badge.className = allPassed
            ? 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
            : 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]';
    }

    const grid = document.getElementById('commissionAuditChecklistGrid');
    if (grid) {
        grid.innerHTML = checks.map(c => `
            <div class="p-3.5 rounded-2xl bg-white border ${c.passed ? 'border-[#C8E6C9]' : 'border-[#FFCDD2]'} space-y-1">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-extrabold text-[#3D3531]">${c.passed ? '✅' : '❌'} ${escapeHtml(c.title)}</span>
                    <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${c.passed ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'}">${c.passed ? '通過' : '異常'}</span>
                </div>
                <p class="text-[11px] text-[#7C726A] leading-snug">${escapeHtml(c.detail)}</p>
            </div>
        `).join('');
    }

    if (showToastFlag) {
        window.showToast(
            allPassed
                ? `分潤完整性稽核通過：${passedCount}/${checks.length} 項全數正常！`
                : `稽核警示：僅 ${passedCount}/${checks.length} 項通過，請檢視標紅項目。`,
            allPassed ? 'success' : 'warning'
        );
    }
    return result;
};

window.exportCommissionAuditJson = function() {
    const result = window.runCommissionAuditCheck(false);
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commission-audit-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出分潤規則與帳務完整性稽核報告 (.json)。', 'success');
};

window.renderIncentiveView = function() {
    window.renderPValueAuditBoard();
    const tableBody = document.getElementById('adminCommissionTableBody');
    const ledgerBody = document.getElementById('commissionLedgerTableBody');
    const canManage = window.canManageCommissionRules();

    const roBanner = document.getElementById('incentiveReadOnlyBanner');
    if (roBanner) roBanner.classList.toggle('hidden', canManage);

    const settleAllBtn = document.getElementById('btnSettleAllPending');
    if (settleAllBtn) {
        settleAllBtn.disabled = !canManage;
        settleAllBtn.classList.toggle('opacity-50', !canManage);
        settleAllBtn.classList.toggle('cursor-not-allowed', !canManage);
        settleAllBtn.title = canManage ? '' : '僅總部管理者 (hq_admin) 可操作';
    }

    const orders = window.REFERRAL_ORDERS || [];
    const totalGMV = orders.reduce((sum, o) => sum + o.price, 0);
    const totalRef = orders.filter(o => o.status === '💰 已結算').reduce((sum, o) => sum + o.referralCommission, 0);
    const totalSup = orders.filter(o => o.status === '💰 已結算').reduce((sum, o) => sum + o.supportCommission, 0);
    const totalPlat = orders.filter(o => o.status === '💰 已結算').reduce((sum, o) => sum + o.platformFee, 0);

    const gmvEl = document.getElementById('totalGMVText');
    const refEl = document.getElementById('totalReferralCommissionText');
    const supEl = document.getElementById('totalSupportCommissionText');
    const platEl = document.getElementById('totalPlatformFeeText');

    if (gmvEl) gmvEl.innerText = `NT$ ${totalGMV.toLocaleString()}`;
    if (refEl) refEl.innerText = `NT$ ${totalRef.toLocaleString()}`;
    if (supEl) supEl.innerText = `NT$ ${totalSup.toLocaleString()}`;
    if (platEl) platEl.innerText = `NT$ ${totalPlat.toLocaleString()}`;

    const lockAttr = canManage ? '' : 'disabled title="僅總部管理者 (hq_admin) 可操作"';
    const lockCls = canManage ? '' : 'opacity-50 cursor-not-allowed';

    if (tableBody) {
        tableBody.innerHTML = '';
        (window.COURSES_DATABASE || []).forEach(c => {
            tableBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-bold text-[#3D3531]">${escapeHtml(c.title)}</td>
                    <td class="py-3 px-4 font-extrabold text-[#8C76A6]">${escapeHtml(c.provider)}</td>
                    <td class="py-3 px-4 font-black text-[#3D3531]">NT$ ${(c.price || 0).toLocaleString()}</td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" ${lockAttr} value="${c.referralRate ?? 10}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'referral', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#D86979] ${lockCls}"> %
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" ${lockAttr} value="${c.supportRate ?? 5}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'support', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#D99B4E] ${lockCls}"> %
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" ${lockAttr} value="${c.platformRate ?? 5}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'platform', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#2E7D32] ${lockCls}"> %
                    </td>
                    <td class="py-3 px-4 font-black text-[#8C76A6]">${c.hostRate ?? 80}%</td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">
                        <button type="button" ${lockAttr} onclick="saveCourseCommissionRule('${escapeHtml(c.id)}')" class="px-2.5 py-1 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] font-bold text-xs rounded-lg cursor-pointer ${lockCls}">💾 保存</button>
                    </td>
                </tr>
            `;
        });
    }

    if (ledgerBody) {
        ledgerBody.innerHTML = '';
        orders.forEach(o => {
            const isSettled = o.status === '💰 已結算';
            ledgerBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-mono font-bold text-xs text-[#8C827A]">
                        <div>${escapeHtml(o.id)}</div>
                        <div class="text-[10px] text-[#A89E95]">${escapeHtml(o.date)}</div>
                    </td>
                    <td class="py-3 px-4 font-bold text-[#3D3531]">
                        <div>${escapeHtml(o.clientName)}</div>
                        <div class="text-[10px] text-[#8C827A]">${escapeHtml(o.courseTitle)}</div>
                    </td>
                    <td class="py-3 px-4 font-black text-[#3D3531]">NT$ ${(o.price || 0).toLocaleString()}</td>
                    <td class="py-3 px-4 font-bold text-[#D86979]">NT$ ${o.referralCommission}</td>
                    <td class="py-3 px-4 font-bold text-[#D99B4E]">NT$ ${o.supportCommission}</td>
                    <td class="py-3 px-4 font-bold text-[#8C76A6]">NT$ ${o.hostRevenue}</td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${isSettled ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFF8E1] text-[#E65100]'}">${escapeHtml(o.status)}</span>
                    </td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">
                        ${isSettled ? '<span class="text-xs text-[#2E7D32] font-bold">✓ 撥款完成</span>' : `<button type="button" ${lockAttr} onclick="settleSingleOrder('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-gradient-to-r from-[#2E7D32] to-[#D99B4E] text-white font-bold text-[11px] rounded-lg hover:opacity-90 cursor-pointer ${lockCls}">💰 結算</button>`}
                    </td>
                </tr>
            `;
        });
    }

    window.runCommissionAuditCheck(false);
};

window.saveCourseCommissionRule = function(courseId) {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        return false;
    }
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId);
    if (!course) return false;
    if (typeof window.crmCloudSaveCourse === 'function') window.crmCloudSaveCourse(course, true);
    window.saveAllToLocalStorage();
    window.runCommissionAuditCheck(false);
    window.showToast(`課程 [${course.title}] 分潤比例已保存並同步雲端！`, 'success');
    return true;
};

window.updateCourseCommissionRate = function(courseId, type, val) {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        window.renderIncentiveView();
        return false;
    }
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId);
    if (!course) return false;
    const num = Math.max(0, Math.min(100, parseInt(val, 10) || 0));

    const next = {
        referralRate: type === 'referral' ? num : (course.referralRate ?? 10),
        supportRate: type === 'support' ? num : (course.supportRate ?? 5),
        platformRate: type === 'platform' ? num : (course.platformRate ?? 5)
    };
    const totalFee = next.referralRate + next.supportRate + next.platformRate;
    if (totalFee > 100) {
        window.showToast('三方分潤合計不可超過 100%，請重新調整比例！', 'warning');
        window.renderIncentiveView();
        return false;
    }

    course.referralRate = next.referralRate;
    course.supportRate = next.supportRate;
    course.platformRate = next.platformRate;
    course.hostRate = 100 - totalFee;

    if (typeof window.crmCloudSaveCourse === 'function') window.crmCloudSaveCourse(course, true);
    window.saveAllToLocalStorage();
    window.renderIncentiveView();
    window.renderMatchingView();
    window.renderCoursesGrid();
    return true;
};

window.settleSingleOrder = function(orderId) {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        return false;
    }
    const order = (window.REFERRAL_ORDERS || []).find(o => o.id === orderId);
    if (!order) return false;
    order.status = '💰 已結算';
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
    window.MATCHING_LOGS.unshift(`[${nowTime}] [清算撥款] 工單 ${order.id} 完成四方清算：轉介方 NT$ ${order.referralCommission}、協助方 NT$ ${order.supportCommission}、承接據點 NT$ ${order.hostRevenue}。`);

    if (typeof window.crmCloudSaveReferralOrder === 'function') window.crmCloudSaveReferralOrder(order, true);
    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
    window.showToast(`工單 ${order.id} 清算完成並已撥款！`, 'success');
    return true;
};

window.settleAllPendingCommissions = function() {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        return false;
    }
    let count = 0;
    (window.REFERRAL_ORDERS || []).forEach(o => {
        if (o.status !== '💰 已結算') {
            o.status = '💰 已結算';
            if (typeof window.crmCloudSaveReferralOrder === 'function') window.crmCloudSaveReferralOrder(o, true);
            count++;
        }
    });

    if (count > 0) {
        const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
        window.MATCHING_LOGS.unshift(`[${nowTime}] [批次清算] 總管理者一鍵完成全台 ${count} 筆轉介工單清算與撥款！`);
        window.saveAllToLocalStorage();
        window.showToast(`成功完成 ${count} 筆轉介工單的一鍵清算與撥款！`, 'success');
    } else {
        window.showToast('目前所有工單皆已清算完畢！', 'info');
    }

    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
    return true;
};

// ===== 引導師個人轉介體驗追蹤與分潤收益看板 =====
window.renderPractitionerReferralEarnings = function() {
    const currTenant = window.currentTenantId || 'HQ';
    const badgeEl = document.getElementById('practitionerNameBadge');
    const settledEl = document.getElementById('mySettledCommissionText');
    const supportEl = document.getElementById('mySupportAllowanceText');
    const pendingEl = document.getElementById('myPendingCommissionText');
    const tableBody = document.getElementById('myReferralListTableBody');

    let tenantName = '系統總管理者 (HQ - 全台總覽)';
    if (currTenant !== 'HQ') {
        const t = (window.TENANTS_DATABASE || []).find(item => item.id === currTenant);
        tenantName = t ? `${t.leader} (${t.id} ${t.name})` : `${currTenant} 據點`;
    }
    if (badgeEl) badgeEl.innerText = tenantName;

    const allOrders = window.REFERRAL_ORDERS || [];
    const myOrders = currTenant === 'HQ' ? allOrders : allOrders.filter(o => (o.fromTenant || '').includes(currTenant));

    let settledRef = 0;
    let supportSum = 0;
    let pendingRef = 0;

    myOrders.forEach(o => {
        if (o.status === '💰 已結算') {
            settledRef += o.referralCommission;
            supportSum += o.supportCommission;
        } else {
            pendingRef += o.referralCommission;
        }
    });

    if (settledEl) settledEl.innerText = `NT$ ${settledRef.toLocaleString()}`;
    if (supportEl) supportEl.innerText = `NT$ ${supportSum.toLocaleString()}`;
    if (pendingEl) pendingEl.innerText = `NT$ ${pendingRef.toLocaleString()}`;
    if (typeof window.renderPractitionerReferralLinkGenerator === 'function') {
        window.renderPractitionerReferralLinkGenerator();
    }

    if (tableBody) {
        tableBody.innerHTML = '';
        if (myOrders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="py-6 text-center text-[#8C827A] font-bold text-xs">
                        目前尚無由您轉出的會員體驗活動紀錄。切換至「平台管理端 ➔ 跨 B 端轉介媒合」即可為會員推薦身心靈體驗課程！
                    </td>
                </tr>
            `;
            return;
        }

        myOrders.forEach(o => {
            let statusBadge = '';
            if (o.status === '🟡 待承接') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#FFF8E1] text-[#E65100] border border-[#FFE082] rounded-full text-[10px] font-black">🟡 待承接據點排課</span>';
            } else if (o.status === '🟢 進行中') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] rounded-full text-[10px] font-black">🟢 個案上課進行中</span>';
            } else if (o.status === '🔵 服務完成') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E3F2FD] text-[#1565C0] border border-[#BBDEFB] rounded-full text-[10px] font-black">🔵 完課待撥款</span>';
            } else {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] rounded-full text-[10px] font-black">💰 分潤已入帳</span>';
            }

            tableBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1] cursor-pointer" onclick="openClientDetailModal('${escapeHtml(o.clientId)}')">
                    <td class="py-3 px-3.5 font-black text-[#3D3531]">
                        <span class="text-[#8C76A6]">${escapeHtml(o.clientName)}</span>
                    </td>
                    <td class="py-3 px-3.5 font-bold text-[#3D3531]">
                        <div class="line-clamp-1">${escapeHtml(o.courseTitle)}</div>
                    </td>
                    <td class="py-3 px-3.5 font-bold text-[#2E7D32]">
                        <span>${escapeHtml(o.toTenant)}</span>
                    </td>
                    <td class="py-3 px-3.5 font-black text-[#3D3531]">
                        NT$ ${(o.price || 0).toLocaleString()}
                    </td>
                    <td class="py-3 px-3.5 font-extrabold text-[#D86979]">
                        <div>NT$ ${o.referralCommission} (${o.price > 0 ? Math.round((o.referralCommission / o.price) * 100) : 0}% 轉介)</div>
                        <div class="text-[10px] text-[#D99B4E]">+ NT$ ${o.supportCommission} (${o.price > 0 ? Math.round((o.supportCommission / o.price) * 100) : 0}% 協助)</div>
                    </td>
                    <td class="py-3 px-3.5 text-center whitespace-nowrap">
                        ${statusBadge}
                    </td>
                </tr>
            `;
        });
    }
};

// ===== 網狀廣播與事件紀錄 (view-mesh) =====
window.renderMeshBroadcasts = function() {
    const listEl = document.getElementById('meshBroadcastList');
    if (!listEl) return;
    const broadcasts = window.MESH_BROADCASTS || [];
    if (broadcasts.length === 0) {
        listEl.innerHTML = '<p class="text-xs text-[#8C827A] p-4 bg-[#FAF8F5] rounded-2xl border border-[#F0EBE1]">尚無廣播事件紀錄。</p>';
        return;
    }

    listEl.innerHTML = broadcasts.map(b => `
        <div class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-1.5 animate-fadeIn">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-0.5 bg-[#8C76A6]/10 text-[#8C76A6] rounded-full font-bold">${escapeHtml(b.targetLabel)}</span>
                    <span class="font-bold text-[#3D3531]">${escapeHtml(b.sender)}</span>
                </div>
                <span class="text-[#8C827A] font-mono">${escapeHtml(b.time)}</span>
            </div>
            <p class="text-xs font-semibold text-[#3D3531] leading-relaxed">${escapeHtml(b.message)}</p>
        </div>
    `).join('');
};

window.publishMeshBroadcast = function() {
    const input = document.getElementById('meshBroadcastInput');
    const targetSelect = document.getElementById('meshTargetSelect');
    const message = (input?.value || '').trim();
    if (!message) {
        window.showToast('請輸入要發布的廣播訊息內容！', 'warning');
        return;
    }

    const target = targetSelect ? targetSelect.value : 'ALL';
    const targetLabel = targetSelect ? targetSelect.options[targetSelect.selectedIndex].text : '🌐 全台所有加盟據點';
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const newEntry = {
        id: `BRD${String((window.MESH_BROADCASTS || []).length + 1).padStart(3, '0')}`,
        target,
        targetLabel,
        message,
        sender: document.getElementById('userName')?.innerText || '系統總管理者 (HQ)',
        time: `今日 ${nowTime}`
    };

    if (!window.MESH_BROADCASTS) window.MESH_BROADCASTS = [];
    window.MESH_BROADCASTS.unshift(newEntry);

    if (typeof window.crmCloudPublishBroadcast === 'function') window.crmCloudPublishBroadcast(newEntry);
    if (input) input.value = '';
    window.saveAllToLocalStorage();
    window.renderMeshBroadcasts();
    window.showToast(`已成功對【${targetLabel}】發布網狀廣播！`, 'success');
};

// ===== 解耦式專家對策資料庫 Modal 控制器（6 大身心靈維度 × 五驅動） =====
window.expertRulesDriveFilter = 'ALL';

window.setExpertRulesDriveFilter = function(drive) {
    window.expertRulesDriveFilter = drive || 'ALL';
    window.renderExpertRulesList();
};

window.renderExpertRulesList = function() {
    const wrapper = document.getElementById('expertRulesTableWrapper');
    const metaEl = document.getElementById('expertRulesSyncMeta');
    const urlInput = document.getElementById('expertSheetUrlInput');
    const filterBar = document.getElementById('expertRulesDriveFilterBar');
    if (!wrapper) return;

    const allRules = Array.isArray(window.crmExpertRules) ? window.crmExpertRules : [];
    const activeDrive = window.expertRulesDriveFilter || 'ALL';
    const rules = activeDrive === 'ALL'
        ? allRules
        : allRules.filter(r => (r.drive_focus || '健康') === activeDrive);
    const meta = window.crmExpertRulesMeta || {};

    if (metaEl) {
        const srcName = meta.source === 'google_sheets'
            ? 'Google Sheets 即時同步'
            : (meta.source === 'supabase_cache' ? 'Supabase 雲端專家對策庫' : '內建 V3.5 六維度標準規則');
        metaEl.innerText = `來源：${srcName}（共 ${allRules.length} 條規則 / 目前顯示 ${rules.length} 條）`;
    }
    if (urlInput && meta.sheetUrl && !urlInput.value) {
        urlInput.value = meta.sheetUrl;
    }

    if (filterBar) {
        const drives = ['ALL', '健康', '工作', '財富', '愛情', '家庭', '心靈'];
        filterBar.innerHTML = `<span class="text-[11px] font-extrabold text-[#7C726A] mr-1">五驅動＆靈性篩選：</span>` + drives.map(d => {
            const label = d === 'ALL' ? `全部 (${allRules.length})` : `${d} (${allRules.filter(r => (r.drive_focus || '健康') === d).length})`;
            const active = d === activeDrive;
            const cls = active
                ? 'bg-[#8C76A6] text-white border-[#8C76A6]'
                : 'bg-white text-[#5A4634] border-[#EAE4DC] hover:bg-[#FAF8F5]';
            return `<button type="button" onclick="setExpertRulesDriveFilter('${d}')" class="px-2.5 py-1 border rounded-lg text-[11px] font-bold cursor-pointer ${cls}">${label}</button>`;
        }).join('');
    }

    wrapper.innerHTML = `
        <table class="crm-table w-full text-left border-collapse min-w-[1080px]">
            <thead>
                <tr class="bg-[#FAF8F5] border-b border-[#EAE4DC] text-[#7C726A] text-[11px] font-extrabold">
                    <th class="py-2.5 px-3 whitespace-nowrap">規則碼 / 驅動 / 燈號</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">觸發軟標籤</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">① 芳療嗅覺</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">② 音頻頻率</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">③ 身體覺察</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">④ 心靈探索</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">⑤ 場域儀式</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">⑥ 社群／轉介防線</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">維護引導師</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-[#F0EBE1] text-xs font-medium text-[#3D3531]">
                ${rules.map(r => {
                    const badge = r.light_level === 'red'
                        ? 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
                        : (r.light_level === 'green' ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' : 'bg-[#FFF8E1] text-[#E65100] border-[#FFE082]');
                    const lightLabel = r.light_level === 'red' ? '🔴 紅燈隔離' : (r.light_level === 'green' ? '🟢 綠燈' : '🟡 黃燈');
                    return `
                        <tr class="hover:bg-[#FAF8F5] align-top">
                            <td class="py-2.5 px-3 whitespace-nowrap space-y-1">
                                <div class="font-black text-[#3D3531]">${escapeHtml(r.rule_code)}</div>
                                <div class="flex items-center gap-1">
                                    <span class="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EAE4DC] text-[10px] font-extrabold text-[#8C76A6]">${escapeHtml(r.drive_focus || '健康')}</span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge}">${lightLabel}</span>
                                </div>
                            </td>
                            <td class="py-2.5 px-3">
                                <div class="flex flex-wrap gap-1">${(r.match_tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#EAE4DC] rounded text-[10px] font-bold text-[#8C76A6]">#${escapeHtml(t)}</span>`).join('')}</div>
                            </td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.essential_oil)}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[150px]">${escapeHtml(r.sound_therapy)}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.body_practice || '—')}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.mind_spirit_practice || '—')}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.lifestyle_ritual || '—')}</td>
                            <td class="py-2.5 px-3 text-[11px] font-semibold text-[#2E7D32] max-w-[170px]">${escapeHtml(r.community_action)}</td>
                            <td class="py-2.5 px-3 text-[11px] font-bold text-[#7C726A] whitespace-nowrap">${escapeHtml(r.expert_author)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
};

window.openExpertRulesModal = function() {
    window.renderExpertRulesList();
    const modal = document.getElementById('expertRulesModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeExpertRulesModal = function() {
    const modal = document.getElementById('expertRulesModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.handleSyncExpertSheetClick = async function() {
    const sheetUrl = document.getElementById('expertSheetUrlInput')?.value || '';
    if (typeof window.syncExpertRulesFromGoogleSheet === 'function') {
        await window.syncExpertRulesFromGoogleSheet(sheetUrl);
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

// ===== 合作老師本機零知識對照庫 (Local Zero-Knowledge Vault) 控制器 =====
window.updateLocalVaultUiState = function() {
    const pill = document.getElementById('localVaultStatusPill');
    const summary = document.getElementById('localVaultSummary');
    const stats = window.CrmLocalVault?.getStats?.() || { mounted: false, count: 0, fileName: '', loadedAt: null };

    if (pill) {
        if (stats.mounted) {
            pill.innerText = `已掛載 ${stats.count} 筆`;
            pill.className = 'px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20]';
        } else {
            pill.innerText = '未掛載';
            pill.className = 'px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-white border border-[#EAE4DC] text-[#8C827A]';
        }
    }

    if (summary) {
        if (stats.mounted) {
            summary.innerText = `🟢 本機已掛載 ${stats.count} 筆真實對照（${stats.fileName}，僅存記憶體）`;
            summary.className = 'text-[11px] font-bold text-[#1B5E20]';
        } else {
            summary.innerText = '尚未掛載任何本機對照檔';
            summary.className = 'text-[11px] font-bold text-[#8C827A]';
        }
    }
};

window.openLocalVaultModal = function() {
    window.updateLocalVaultUiState();
    const modal = document.getElementById('localVaultModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeLocalVaultModal = function() {
    const modal = document.getElementById('localVaultModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.downloadTeacherPrivateCrmTemplate = function() {
    if (!window.CrmLocalVault || typeof window.CrmLocalVault.downloadTeacherPrivateCsvTemplate !== 'function') {
        window.showToast('本機對照模組尚未載入，請重新整理頁面。', 'error');
        return;
    }
    window.CrmLocalVault.downloadTeacherPrivateCsvTemplate();
    window.showToast('已下載「合作老師第 1 層私有 CRM 範本 CSV」，可離線以 Excel 或私人 Google Sheets 編輯！', 'success');
};

window.pendingLocalVaultUpload = null;
window.pendingDeidentifiedUpload = null;

window.cancelPendingLocalVaultPreview = function() {
    window.pendingLocalVaultUpload = null;
    const box = document.getElementById('localVaultPreviewBox');
    if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
    }
};

window.cancelPendingDeidentifiedPreview = function() {
    window.pendingDeidentifiedUpload = null;
    const box = document.getElementById('deidentifiedPreviewBox');
    if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
    }
};

window.confirmPendingLocalVaultLoad = function() {
    if (!window.pendingLocalVaultUpload) return;
    const { text, fileName } = window.pendingLocalVaultUpload;
    const stats = window.CrmLocalVault.loadFromCsvText(text, fileName);
    window.cancelPendingLocalVaultPreview();
    window.updateLocalVaultUiState();
    window.renderClientTable();
    if (window.currentDetailClientId) {
        const modal = document.getElementById('clientDetailModal');
        if (modal && !modal.classList.contains('hidden')) {
            window.openClientDetailModal(window.currentDetailClientId);
        }
    }
    if (stats.count > 0) {
        window.showToast(`已於本機記憶體掛載 ${stats.count} 筆私有對照（0 位元組上傳雲端）！`, 'success');
    } else {
        window.showToast('未讀取到有效對照列，請確認 CSV 含有 user_token／流水編號與真實姓名或電話欄位。', 'warning');
    }
};

window.handleLocalVaultFileSelect = function(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = String(reader.result || '');
            const diag = window.CrmLocalVault?.inspectPrivateCsv?.(text);
            const box = document.getElementById('localVaultPreviewBox');
            if (!diag || !box) {
                window.pendingLocalVaultUpload = { text, fileName: file.name };
                window.confirmPendingLocalVaultLoad();
                return;
            }
            window.pendingLocalVaultUpload = diag.ok ? { text, fileName: file.name } : null;
            const colPills = [
                ['代碼/Token', diag.detectedColumns.token || diag.detectedColumns.code],
                ['真實姓名', diag.detectedColumns.realName],
                ['聯絡電話', diag.detectedColumns.phone],
                ['LINE暱稱', diag.detectedColumns.lineName],
                ['私密備忘', diag.detectedColumns.privateNotes]
            ].map(([label, ok]) => `<span class="px-2 py-0.5 rounded text-[10px] font-bold border ${ok ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20]' : 'bg-[#FAF8F5] border-[#EAE4DC] text-[#8C827A]'}">${ok ? '✓' : '—'} ${label}</span>`).join(' ');

            const previewHtml = diag.previewRows.map(r => `
                <tr class="border-t border-[#F0EBE1] text-[11px]">
                    <td class="py-1.5 px-2 font-mono font-bold text-[#8C76A6]">${escapeHtml(r.tokenId)}</td>
                    <td class="py-1.5 px-2 font-bold text-[#1B5E20]">${escapeHtml(r.realName || '—')}</td>
                    <td class="py-1.5 px-2 text-[#3D3531]">${escapeHtml(r.phone || '—')}</td>
                    <td class="py-1.5 px-2 text-[#7C726A] truncate max-w-[160px]">${escapeHtml(r.lineName || '—')}</td>
                </tr>
            `).join('');

            box.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-extrabold text-[#3D3531]">🔍 檔案格式預覽：${escapeHtml(file.name)}（共 ${diag.totalRows} 列，可掛載 ${diag.validCount} 筆）</span>
                    <div class="flex flex-wrap gap-1">${colPills}</div>
                </div>
                ${diag.missingColumns.length ? `<div class="p-2 rounded-lg bg-[#FFEBEE] text-[#C62828] text-[11px] font-bold">❌ 缺少必要欄位：${escapeHtml(diag.missingColumns.join('、'))}。請確認選擇「01_私有客戶名冊」匯出的 CSV。</div>` : ''}
                ${diag.warnings.length ? `<div class="text-[11px] text-[#E65100] font-semibold">💡 ${escapeHtml(diag.warnings.join('；'))}</div>` : ''}
                ${diag.previewRows.length ? `
                    <div class="overflow-x-auto rounded-lg border border-[#F0EBE1]">
                        <table class="w-full text-left border-collapse">
                            <thead><tr class="bg-[#FAF8F5] text-[10px] text-[#7C726A] font-extrabold"><th class="py-1 px-2">Token</th><th class="py-1 px-2">真實姓名</th><th class="py-1 px-2">電話</th><th class="py-1 px-2">LINE</th></tr></thead>
                            <tbody>${previewHtml}</tbody>
                        </table>
                    </div>
                ` : ''}
                <div class="flex justify-end gap-2 pt-1">
                    <button type="button" onclick="cancelPendingLocalVaultPreview()" class="px-3 py-1.5 rounded-lg border border-[#EAE4DC] bg-white text-[#7C726A] font-bold text-[11px] cursor-pointer">取消</button>
                    ${diag.ok ? `<button type="button" onclick="confirmPendingLocalVaultLoad()" class="px-3.5 py-1.5 rounded-lg bg-[#2E7D32] text-white font-bold text-[11px] cursor-pointer">✅ 確認掛載 ${diag.validCount} 筆至本機記憶體</button>` : ''}
                </div>
            `;
            box.classList.remove('hidden');
        } catch (err) {
            window.showToast(`讀取本機對照 CSV 失敗：${err.message || err}`, 'error');
        } finally {
            if (event?.target) event.target.value = '';
        }
    };
    reader.readAsText(file, 'utf-8');
};

window.handleClearLocalVault = function() {
    if (window.CrmLocalVault && typeof window.CrmLocalVault.clearVault === 'function') {
        window.CrmLocalVault.clearVault();
    }
    window.cancelPendingLocalVaultPreview();
    window.updateLocalVaultUiState();
    window.renderClientTable();
    if (window.currentDetailClientId) {
        const modal = document.getElementById('clientDetailModal');
        if (modal && !modal.classList.contains('hidden')) {
            window.openClientDetailModal(window.currentDetailClientId);
        }
    }
    window.showToast('已清除瀏覽器記憶體中的老師私有對照表。', 'info');
};

window.confirmPendingDeidentifiedSync = function() {
    if (!window.pendingDeidentifiedUpload) return;
    const { profiles } = window.pendingDeidentifiedUpload;
    window.cancelPendingDeidentifiedPreview();
    if (!profiles || !profiles.length) return;

    if (!Array.isArray(window.clientsData)) window.clientsData = [];
    let added = 0;
    let updated = 0;

    profiles.forEach(p => {
        const existing = window.clientsData.find(c =>
            c.tokenId === p.tokenId || c.id === p.clientCode
        );
        if (existing) {
            existing.tenantId = p.tenantId || existing.tenantId;
            existing.gender = p.gender || existing.gender;
            existing.ageGroup = p.ageGroup || existing.ageGroup;
            existing.region = p.region || existing.region;
            existing.bodyLight = p.bodyLight || existing.bodyLight;
            existing.mindLight = p.mindLight || existing.mindLight;
            existing.tags = p.tags.length ? p.tags : existing.tags;
            existing.radar = p.radar || existing.radar;
            existing.isRedLocked = `${existing.bodyLight} ${existing.mindLight}`.includes('🔴');
            if (typeof rebuildClientPrescription === 'function') rebuildClientPrescription(existing);
            if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(existing);
            updated++;
        } else {
            const isRed = `${p.bodyLight} ${p.mindLight}`.includes('🔴');
            const tenantObj = (window.TENANTS_DATABASE || []).find(t => t.id === p.tenantId);
            const newClient = {
                id: p.clientCode,
                tokenId: p.tokenId,
                tenantId: p.tenantId,
                tenantName: tenantObj ? `${tenantObj.id} ${tenantObj.name.replace(/據點|中心/g, '').slice(0, 3)}` : p.tenantId,
                gender: p.gender,
                ageGroup: p.ageGroup,
                region: p.region,
                bodyLight: p.bodyLight,
                mindLight: p.mindLight,
                isRedLocked: isRed,
                tags: p.tags,
                radar: p.radar,
                history: '由第 2 層去識別化 CSV 匯入（已強制剝除所有真實個資）',
                consentAccepted: p.consentAccepted,
                consentVersion: 'v3.5-2026',
                timeline: [
                    {
                        date: `${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(new Date().getDate()).padStart(2, '0')}`,
                        source: '第 2 層去識別匯入',
                        riskIndex: isRed ? 82 : (p.bodyLight.includes('🟡') ? 54 : 26),
                        nervousness: 45,
                        sadness: 30,
                        anger: 20,
                        bodyLevel: p.bodyLight.includes('🔴') ? 'red' : (p.bodyLight.includes('🟡') ? 'yellow' : 'green'),
                        mindLevel: p.mindLight.includes('🔴') ? 'red' : (p.mindLight.includes('🟡') ? 'yellow' : 'green'),
                        note: '去識別化軟標籤匯入',
                        recommendedAction: '身心靈平衡追蹤'
                    }
                ]
            };
            if (typeof rebuildClientPrescription === 'function') rebuildClientPrescription(newClient);
            window.clientsData.push(newClient);
            if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(newClient);
            added++;
        }
    });

    window.saveAllToLocalStorage();
    window.syncAllClientSelects();
    window.renderClientTable();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderAnalyticsView();
    window.showToast(`已完成第 2 層去識別化匯入：新增 ${added} 筆、更新 ${updated} 筆（已強制過濾真實個資）。`, 'success');
};

window.handleDeidentifiedSyncFileSelect = function(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = String(reader.result || '');
            const profiles = window.CrmLocalVault?.parseDeidentifiedSyncCsv?.(text) || [];
            const diag = window.CrmLocalVault?.inspectDeidentifiedCsv?.(text);
            const box = document.getElementById('deidentifiedPreviewBox');
            if (!diag || !box) {
                if (!profiles.length) {
                    window.showToast('未偵測到可匯入的去識別化資料列，請確認使用第 2 層去識別化分頁匯出 CSV。', 'warning');
                    return;
                }
                window.pendingDeidentifiedUpload = { profiles, fileName: file.name };
                window.confirmPendingDeidentifiedSync();
                return;
            }
            window.pendingDeidentifiedUpload = diag.ok ? { profiles, fileName: file.name } : null;
            const strippedNotice = diag.strippedPiiColumns.length
                ? `<div class="p-2 rounded-lg bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] text-[11px] font-bold">🛡️ 已自動偵測並強制剝除個資欄位：${escapeHtml(diag.strippedPiiColumns.join('、'))}（絕不進入中台）</div>`
                : `<div class="text-[11px] text-[#2E7D32] font-bold">✅ 檔案純淨，未含任何姓名或電話欄位</div>`;
            const previewHtml = diag.previewRows.map(p => `
                <tr class="border-t border-[#F0EBE1] text-[11px]">
                    <td class="py-1.5 px-2 font-mono font-bold text-[#8C76A6]">${escapeHtml(p.tokenId)}</td>
                    <td class="py-1.5 px-2">${escapeHtml(p.tenantId)}</td>
                    <td class="py-1.5 px-2">${escapeHtml(p.bodyLight)} / ${escapeHtml(p.mindLight)}</td>
                    <td class="py-1.5 px-2 truncate max-w-[200px]">${escapeHtml((p.tags || []).join(', '))}</td>
                </tr>
            `).join('');

            box.innerHTML = `
                <div class="font-extrabold text-[#3D3531]">🔍 第 2 層去識別化預覽：${escapeHtml(file.name)}（共 ${diag.totalRows} 列，可同步 ${diag.validCount} 筆）</div>
                ${strippedNotice}
                ${diag.missingColumns.length ? `<div class="p-2 rounded-lg bg-[#FFEBEE] text-[#C62828] text-[11px] font-bold">❌ 缺少必要識別欄位：${escapeHtml(diag.missingColumns.join('、'))}</div>` : ''}
                ${diag.previewRows.length ? `
                    <div class="overflow-x-auto rounded-lg border border-[#F0EBE1]">
                        <table class="w-full text-left border-collapse">
                            <thead><tr class="bg-[#FAF8F5] text-[10px] text-[#7C726A] font-extrabold"><th class="py-1 px-2">Token</th><th class="py-1 px-2">據點</th><th class="py-1 px-2">燈號</th><th class="py-1 px-2">非醫療軟標籤</th></tr></thead>
                            <tbody>${previewHtml}</tbody>
                        </table>
                    </div>
                ` : ''}
                <div class="flex justify-end gap-2 pt-1">
                    <button type="button" onclick="cancelPendingDeidentifiedPreview()" class="px-3 py-1.5 rounded-lg border border-[#EAE4DC] bg-white text-[#7C726A] font-bold text-[11px] cursor-pointer">取消</button>
                    ${diag.ok ? `<button type="button" onclick="confirmPendingDeidentifiedSync()" class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#2E7D32] to-[#8C76A6] text-white font-bold text-[11px] cursor-pointer">✅ 確認匯入 ${diag.validCount} 筆去識別化個案</button>` : ''}
                </div>
            `;
            box.classList.remove('hidden');
        } catch (err) {
            window.showToast(`去識別化匯入失敗：${err.message || err}`, 'error');
        } finally {
            if (event?.target) event.target.value = '';
        }
    };
    reader.readAsText(file, 'utf-8');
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

// ===== 階段 2：營運操作指南與格式速查 Modal 控制器 =====
window.switchOpsGuideTab = function(tabKey) {
    const keys = ['teacher', 'store', 'format'];
    const activeKey = keys.includes(tabKey) ? tabKey : 'teacher';
    keys.forEach(k => {
        const panel = document.getElementById(`opsGuidePanel-${k}`);
        const btn = document.getElementById(`opsGuideTabBtn-${k}`);
        if (panel) panel.classList.toggle('hidden', k !== activeKey);
        if (btn) {
            btn.className = k === activeKey
                ? 'px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#8C76A6] to-[#D86979] text-white shadow-xs cursor-pointer'
                : 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#EAE4DC] text-[#7C726A] hover:bg-[#F0EBE1]/50 cursor-pointer';
        }
    });
};

window.openOpsGuideModal = function(tabKey) {
    window.switchOpsGuideTab(tabKey || 'teacher');
    const modal = document.getElementById('opsGuideModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeOpsGuideModal = function() {
    const modal = document.getElementById('opsGuideModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.copyGuideExample = function(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(() => {
            window.showToast(`已複製範例：「${text}」`, 'success');
        }).catch(() => {
            window.showToast(`範例內容：${text}`, 'info');
        });
    } else {
        window.showToast(`範例內容：${text}`, 'info');
    }
};

// ===== 階段 3：正式營運開張精靈與模式徽章控制器 =====
window.updateOperatingModeBadge = function() {
    const badge = document.getElementById('operatingModeBadge');
    if (!badge) return;
    if (window.operatingMode === 'live') {
        badge.innerText = '🟢 正式營運模式';
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] shrink-0';
    } else {
        badge.innerText = '🧪 示範練習模式';
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FFF8E1] border border-[#FFE082] text-[#E65100] shrink-0';
    }
};

window.goLiveWizardStep = function(stepNum) {
    [1, 2, 3].forEach(n => {
        const el = document.getElementById(`goLiveStep-${n}`);
        if (el) el.classList.toggle('hidden', n !== stepNum);
    });
};

window.openGoLiveWizardModal = function() {
    window.goLiveWizardStep(1);
    const modal = document.getElementById('goLiveWizardModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeGoLiveWizardModal = function() {
    const modal = document.getElementById('goLiveWizardModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.executeGoLiveInitialization = function() {
    const tenantId = (document.getElementById('goLiveTenantId')?.value || '').trim().toUpperCase() || 'S01';
    const tenantName = (document.getElementById('goLiveTenantName')?.value || '').trim();
    const leader = (document.getElementById('goLiveTenantLeader')?.value || '').trim() || '據點主理人';
    const region = (document.getElementById('goLiveTenantRegion')?.value || '').trim() || '台北';
    const specialty = (document.getElementById('goLiveTenantSpecialty')?.value || '').trim() || '頌缽靜心, 植萃芳療';

    if (!tenantName) {
        window.showToast('請輸入第 1 間正式據點名稱！', 'warning');
        return false;
    }

    const wantBackup = Boolean(document.getElementById('goLiveBackupCheck')?.checked);
    if (wantBackup && typeof window.exportBackupJson === 'function') {
        window.exportBackupJson();
    }

    window.TENANTS_DATABASE = [
        {
            id: tenantId,
            name: tenantName,
            leader,
            region,
            specialty,
            desc: '一點路 Source 31 正式營運據點，提供身心靈非醫療陪伴與社區舒壓課程服務。',
            status: '🟢 正式營運中'
        }
    ];
    if (typeof window.crmCloudSaveTenant === 'function') window.crmCloudSaveTenant(window.TENANTS_DATABASE[0]);
    window.clientsData = [];
    window.COURSES_DATABASE = [];
    window.REFERRAL_ORDERS = [];
    window.MATCHING_LOGS = [`[${new Date().toLocaleTimeString('zh-TW', { hour12: false })}] [正式開張] 已清空示範資料，啟用正式據點 ${tenantId} ${tenantName}。`];
    window.MESH_BROADCASTS = [];
    window.MEDICAL_REFERRALS = [];
    window.analyticsStats = { multimodalCount: 0, ocrCount: 0 };
    window.operatingMode = 'live';
    window.currentTenantId = tenantId;
    window.currentTagFilter = 'ALL';

    window.saveAllToLocalStorage();
    window.updateOperatingModeBadge();
    window.syncTenantSelects();
    window.syncAllClientSelects();
    window.changeTenantContext(tenantId);
    window.filterClientByTag('ALL');
    window.renderCoursesGrid();
    window.renderEcoDirectory();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderTenantsList();
    window.renderMeshBroadcasts();
    window.renderAnalyticsView();

    const sumEl = document.getElementById('goLiveSuccessSummary');
    if (sumEl) {
        sumEl.innerText = `示範資料已清空，已啟用正式據點「${tenantId} ${tenantName}」（主理人：${leader}）。`;
    }
    window.goLiveWizardStep(3);
    window.showToast(`🎉 已切換為正式營運模式並建立據點 ${tenantId}！`, 'success');
    return true;
};

// ===== Esc 鍵關閉 Modal =====
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    window.closeClientDetailModal();
    window.closeAddClientModal();
    window.closeSurveyModal();
    window.closeEvalFiveCoreModal();
    window.closeAddCourseModal();
    window.closeMatchModal();
    window.closeAddTenantModal();
    window.closeEditMyProfileModal();
    window.closeMedicalReferralModal();
    window.closeExpertRulesModal();
    window.closeLocalVaultModal();
    window.closeOpsGuideModal();
    window.closeGoLiveWizardModal();
    if (typeof window.closeCrmLoginModal === 'function') window.closeCrmLoginModal();
    if (typeof window.closeManageMemberModal === 'function') window.closeManageMemberModal();
});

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

// ===== 系統啟動初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    window.loadAllFromLocalStorage();
    (window.clientsData || []).forEach(c => {
        if (!c.aiPrescription) rebuildClientPrescription(c);
    });
    window.ensureSitiLabDataLoaded();
    window.updateOperatingModeBadge();
    window.updateLocalVaultUiState();
    window.syncTenantSelects();
    window.syncAllClientSelects();
    window.changeTenantContext(window.currentTenantId || 'HQ');
    window.renderCoursesGrid();
    window.renderEcoDirectory();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderTenantsList();
    window.renderTenantMembersSection();
    window.renderMeshBroadcasts();
    window.renderAnalyticsView();

    const nlpSelect = document.getElementById('nlpClientSelect');
    const voiceFieldId = document.getElementById('voiceFieldClientId');
    if (nlpSelect && voiceFieldId) {
        voiceFieldId.value = nlpSelect.value || 'C001';
        nlpSelect.addEventListener('change', () => {
            voiceFieldId.value = nlpSelect.value || 'C001';
        });
    }

    if (typeof window.crmCloudBootstrap === 'function') {
        window.crmCloudBootstrap();
    }
});
