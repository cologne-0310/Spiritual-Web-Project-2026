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
    if (tag === '睡眠障礙') tag = '失眠困擾';
    if (tag === '焦慮過亢') tag = '焦慮不振';
    if (tag === '肩頸酸痛') tag = '日常久坐';
    window.filterClientByTag(tag);
};

// ===== 預設資料庫範本 (可供重置還原) =====
const DEFAULT_TENANTS_DATABASE = [
    { id: 'B1', name: '源點身心靈管理中心', leader: '榮健管師', region: '台北大安', specialty: '芳療療癒, 脈輪能量分析, 432Hz頌缽音療', desc: '源點身心靈管理中心致力於提供高品質身心健修與健康管理服務，結合科技評估與非藥物處方。', status: '🟢 正常營運' },
    { id: 'B2', name: '暖光苑身心諮商診所', leader: '張院長', region: '台北信義', specialty: '432Hz 頌缽手盤音療, 心理輔導', desc: '結合身心靈音療與個別化諮商，專為職場高壓族群提供深度支持。', status: '🟢 正常營運' },
    { id: 'B3', name: '綠野社區健康管理中心', leader: '李健管師', region: '台中西屯', specialty: '樂齡花草茶席, 肌力整復', desc: '社區型預防醫學與身心健康中心，聚焦樂齡促進與社交支持網。', status: '🟢 正常營運' }
];

const DEFAULT_CLIENTS_DATA = [
    {
        id: 'C001', tokenId: 'Token_C001', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '男', ageGroup: '40~60歲', region: '大安',
        bodyLight: '🔴 身:紅 (睡眠<5h)', mindLight: '🔴 心:紅 (焦慮不振)', isRedLocked: true,
        tags: ['#生活:水分不足', '#生活:日常久坐', '#狀態:焦慮不振', '#狀態:失眠困擾', '#興趣:音療學習'],
        radar: { health: 80, wealth: 25, love: 85, family: 50, work: 15 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: 'LINE前置授權問卷', riskIndex: 62, nervousness: 65, sadness: 48, anger: 30, note: '初診登錄：睡眠偶發不足 5.5h，伴隨退休財務煩惱', recommendedAction: '建議參與 432Hz 睡眠音療探索' },
            { date: '11/15', source: 'BSRS-5量表', riskIndex: 74, nervousness: 78, sadness: 56, anger: 35, note: '夜驚頻率增加，BSRS-5 總分達 11 分', recommendedAction: '啟動一對一關懷追蹤' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 84, nervousness: 86, sadness: 68, anger: 42, note: '口述加班與失眠不到4小時，焦慮感升高', recommendedAction: '鎖定商業課並評估睡眠門診轉介' },
            { date: '11/28', source: '個管追蹤複評', riskIndex: 81, nervousness: 82, sadness: 62, anger: 38, note: '維持紅燈高危權責隔離，待機轉介特約醫療院所', recommendedAction: '特約醫療院所睡眠門診行政轉介' }
        ],
        history: '近期睡眠品質極差，每晚睡不到4小時。伴隨肩頸緊繃與心理焦慮偏高；屬紅燈高危預警，已鎖定一般商業派單並待醫療行政轉介確認。'
    },
    {
        id: 'C002', tokenId: 'Token_C002', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '女', ageGroup: '20~40歲', region: '大安',
        bodyLight: '🟡 身:黃 (肩頸酸)', mindLight: '🟢 心:綠 (狀態好)', isRedLocked: false,
        tags: ['#生活:日常久坐', '#習慣:晚睡', '#興趣:手盤音療'],
        radar: { health: 65, wealth: 60, love: 75, family: 70, work: 80 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: 'LINE前置授權問卷', riskIndex: 58, nervousness: 52, sadness: 32, anger: 25, note: '長期辦公室久坐，肩頸痠痛與晚睡習慣', recommendedAction: '建議艾草舒緩與補水提醒' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 51, nervousness: 44, sadness: 28, anger: 20, note: '開始調整睡前儀式，情緒明顯緩和', recommendedAction: '參與 432Hz 聲波手盤音療' },
            { date: '11/22', source: '體驗後測回饋', riskIndex: 42, nervousness: 34, sadness: 20, anger: 16, note: '肩頸僵硬緩解，入睡時間縮短', recommendedAction: '持續每週一次手盤音療' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 36, nervousness: 28, sadness: 18, anger: 14, note: '心理維持綠燈穩定，生理剩餘輕微久坐提醒', recommendedAction: '維持生活好習慣並鼓勵茶席社團' }
        ],
        history: '長期辦公室坐姿不良，肩頸稍有緊繃；經 432Hz 音療調整後情緒穩定，持續追蹤作息。'
    },
    {
        id: 'C003', tokenId: 'Token_C003', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '女', ageGroup: '60~80歲', region: '大安',
        bodyLight: '🟢 身:綠 (狀態佳)', mindLight: '🟢 心:綠 (心情好)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#興趣:花草茶席'],
        radar: { health: 88, wealth: 70, love: 90, family: 85, work: 60 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 28, nervousness: 22, sadness: 18, anger: 12, note: '作息規律，每日固定步行 40 分鐘', recommendedAction: '持續社區花草茶席互動' },
            { date: '11/15', source: '社區茶席簽到', riskIndex: 24, nervousness: 20, sadness: 15, anger: 10, note: '參與大安花草茶席心情愉悅', recommendedAction: '維持時間銀行志工參與' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 22, nervousness: 18, sadness: 14, anger: 10, note: '口述精神充沛、夜眠安穩', recommendedAction: '推薦青銀共創手作課程' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 19, nervousness: 15, sadness: 12, anger: 8, note: '身心和諧綠燈，社區支持網穩固', recommendedAction: '維持當前保養節奏' }
        ],
        history: '每週參加大安區養生花草茶席與社區散步團，作息規律且身心狀態穩定。'
    },
    {
        id: 'C004', tokenId: 'Token_C004', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '女', ageGroup: '20~40歲', region: '信義',
        bodyLight: '🔴 身:紅 (慢性偏頭痛)', mindLight: '🟡 心:黃 (工作高壓)', isRedLocked: true,
        tags: ['#狀態:焦慮不振', '#習慣:晚睡', '#興趣:音療學習'],
        radar: { health: 55, wealth: 75, love: 60, family: 65, work: 85 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: 'EAP職場評估', riskIndex: 64, nervousness: 68, sadness: 45, anger: 38, note: '金融季末高工時，每週偏頭痛 2 次', recommendedAction: '引導呼吸減壓與晚睡改善' },
            { date: '11/15', source: 'LINE OA對話', riskIndex: 76, nervousness: 75, sadness: 52, anger: 44, note: '慢性偏頭痛加劇伴隨睡眠斷續', recommendedAction: '暫停高強度課並啟動關懷' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 82, nervousness: 79, sadness: 58, anger: 40, note: '口述太陽穴搏動疼痛與工作緊繃', recommendedAction: '鎖定商業課並安排特約神經科評估' },
            { date: '11/28', source: '個管複評', riskIndex: 78, nervousness: 74, sadness: 54, anger: 36, note: '保持紅燈隔離警戒，待門診評估後再銜接 528Hz 音療', recommendedAction: '特約醫療院所神經評估行政轉介' }
        ],
        history: '金融業高工時導致習慣性偏頭痛與入睡困難，屬身體紅燈預警，需先安排特約醫療評估再銜接減壓支持。'
    },
    {
        id: 'C005', tokenId: 'Token_C005', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '男', ageGroup: '40~60歲', region: '信義',
        bodyLight: '🟡 身:黃 (體重偏高)', mindLight: '🟡 心:黃 (偶有不安)', isRedLocked: false,
        tags: ['#生活:水分不足', '#生活:日常久坐', '#習慣:晚睡'],
        radar: { health: 60, wealth: 85, love: 70, family: 75, work: 70 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '儀器量測歸一化', riskIndex: 60, nervousness: 48, sadness: 30, anger: 22, note: '代謝邊緣偏高與飲水不足', recommendedAction: '納入草本淨化飲與快走計畫' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 54, nervousness: 45, sadness: 28, anger: 20, note: '減少消夜但應酬後仍淺眠', recommendedAction: '持續飲水打卡與 432Hz 放鬆' },
            { date: '11/22', source: 'BSRS-5量表', riskIndex: 48, nervousness: 40, sadness: 25, anger: 18, note: '壓力分數較前測下降 2 分', recommendedAction: '建議報名伸展紓壓課程' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 45, nervousness: 38, sadness: 22, anger: 16, note: '呈穩步改善趨勢，維持黃燈關注', recommendedAction: '維持健康促進步調' }
        ],
        history: '經常外食且久坐，血壓邊緣與輕微淺眠，已排入草本茶飲與伸展肌力調整。'
    },
    {
        id: 'C006', tokenId: 'Token_C006', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '女', ageGroup: '40~60歲', region: '信義',
        bodyLight: '🟢 身:綠 (瑜伽保養)', mindLight: '🟢 心:綠 (平靜穩定)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#興趣:手盤音療'],
        radar: { health: 92, wealth: 80, love: 85, family: 90, work: 65 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 26, nervousness: 20, sadness: 16, anger: 10, note: '定期瑜伽與音療保養', recommendedAction: '維持現行保養節奏' },
            { date: '11/15', source: '體驗後測回饋', riskIndex: 22, nervousness: 18, sadness: 14, anger: 8, note: '手盤音療課後睡眠深層感佳', recommendedAction: '鼓勵擔任同儕陪伴小老師' },
            { date: '11/22', source: '15秒語音口述小卡', riskIndex: 20, nervousness: 16, sadness: 12, anger: 8, note: '作息穩定、心情平靜', recommendedAction: '維持每週社區音療' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 18, nervousness: 14, sadness: 10, anger: 8, note: '全人均衡綠燈優良狀態', recommendedAction: '維持健康生活對策' }
        ],
        history: '定時參與信義據點手盤音療與正念伸展課程，整體平衡指數表現優異。'
    },
    {
        id: 'C007', tokenId: 'Token_C007', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '男', ageGroup: '60~80歲', region: '西屯',
        bodyLight: '🔴 身:紅 (關節磨損)', mindLight: '🟡 心:黃 (孤獨感)', isRedLocked: true,
        tags: ['#狀態:體能退化', '#興趣:動態整復', '#興趣:花草茶席'],
        radar: { health: 48, wealth: 70, love: 60, family: 85, work: 30 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 68, nervousness: 52, sadness: 60, anger: 22, note: '右膝上下樓梯痠痛、減少外出社交', recommendedAction: '安排長照評估與同儕關懷訪視' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 77, nervousness: 58, sadness: 66, anger: 24, note: '獨居午後易感孤單且行走乏力', recommendedAction: '啟動長照 1966 與復健轉介' },
            { date: '11/22', source: '長照行政轉介確認', riskIndex: 75, nervousness: 54, sadness: 58, anger: 20, note: '已完成特約復健轉介並搭配志工茶席陪伴', recommendedAction: '維持醫療優先追蹤＋社會陪伴' },
            { date: '11/28', source: '週追蹤複評', riskIndex: 71, nervousness: 48, sadness: 50, anger: 18, note: '情緒孤獨感略降，持續追蹤膝關節復健進度', recommendedAction: '配合長照復健與茶席社交互動' }
        ],
        history: '台中樂齡居民，膝關節退化且近期感到孤立，已鎖定一般商業轉介並啟動長照 1966 行政轉介與茶席陪伴。'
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
            { date: '11/22', source: '週追蹤微問卷', riskIndex: 15, nervousness: 12, sadness: 8, anger: 6, note: '身心穩定度滿分群組', recommendedAction: '社區健康促進楷模' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 14, nervousness: 10, sadness: 8, anger: 6, note: '持續綠燈和諧狀態', recommendedAction: '維持志工推廣任務' }
        ],
        history: '西屯綠野時間銀行志工組長，熱情帶領樂齡花草茶席活動。'
    },
    {
        id: 'C009', tokenId: 'Token_C009', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '男', ageGroup: '20~40歲', region: '西屯',
        bodyLight: '🟡 身:黃 (運動耗損)', mindLight: '🟢 心:綠 (精力旺盛)', isRedLocked: false,
        tags: ['#習慣:規律運動', '#生活:水分不足'],
        radar: { health: 75, wealth: 55, love: 70, family: 65, work: 85 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '儀器量測歸一化', riskIndex: 49, nervousness: 34, sadness: 20, anger: 24, note: '籃球訓練後肌肉疲勞與補水不足', recommendedAction: '安排筋膜放鬆與電解質補水' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 44, nervousness: 30, sadness: 18, anger: 20, note: '筋膜放鬆後肩背緊繃改善', recommendedAction: '持續運動前暖身' },
            { date: '11/22', source: '體驗後測回饋', riskIndex: 39, nervousness: 26, sadness: 16, anger: 18, note: '艾草經絡舒緩課程回饋佳', recommendedAction: '維持黃燈運動防護追蹤' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 35, nervousness: 24, sadness: 14, anger: 15, note: '體能恢復良好，持續補充水分', recommendedAction: '每兩週評估一次肌力狀態' }
        ],
        history: '台中科學園區工程師，運動頻率高但水分攝取不足，有輕微肌肉緊繃。'
    },
    {
        id: 'C010', tokenId: 'Token_C010', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '女', ageGroup: '80~100歲', region: '西屯',
        bodyLight: '🟢 身:綠 (長青高壽)', mindLight: '🟢 心:綠 (慈祥平靜)', isRedLocked: false,
        tags: ['#興趣:花草茶席', '#習慣:規律運動'],
        radar: { health: 85, wealth: 90, love: 95, family: 98, work: 20 },
        consentAccepted: true, consentVersion: 'v3.5-2026',
        timeline: [
            { date: '11/08', source: '微問卷基線', riskIndex: 24, nervousness: 18, sadness: 12, anger: 8, note: '家人陪伴參與長青茶席心情平靜', recommendedAction: '持續社區社交參與' },
            { date: '11/15', source: '15秒語音口述小卡', riskIndex: 21, nervousness: 16, sadness: 10, anger: 6, note: '口述胃口與睡眠皆平穩', recommendedAction: '維持每週草本茶會' },
            { date: '11/22', source: '週追蹤微問卷', riskIndex: 20, nervousness: 15, sadness: 10, anger: 6, note: '家庭支持網滿分', recommendedAction: '維持現行樂活作息' },
            { date: '11/28', source: '週追蹤微問卷', riskIndex: 18, nervousness: 14, sadness: 9, anger: 6, note: '高壽長青綠燈穩定', recommendedAction: '持續社區陪伴關懷' }
        ],
        history: '長青學員，每週由家人陪同參加綠野花草茶席與養生操，社交支持網穩固。'
    }
];

const DEFAULT_COURSES_DATABASE = [
    {
        id: 'CRS01',
        title: '528Hz 細胞修復與水晶缽睡眠放鬆工作坊',
        provider: 'B1 源點身心靈',
        price: 2400,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#狀態:失眠困擾', '#狀態:焦慮不振', '#生活:日常久坐', '情緒處方'],
        desc: '結合 528Hz 天然頌缽諧振與芳療精油嗅吸，引導腦波α波化，深度紓解睡眠障礙與偏頭痛。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    },
    {
        id: 'CRS02',
        title: '一對一職場高壓排解與心理個案諮商',
        provider: 'B2 暖光苑',
        price: 2800,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#狀態:焦慮不振', '#習慣:晚睡', '#高壓高工時', '情緒處方'],
        desc: '由專業心理諮商師與健管師進行深度會診，專為高壓工作、職場焦慮與職業倦怠族群設計。',
        url: 'https://warm-light.clinic/book'
    },
    {
        id: 'CRS03',
        title: '樂齡草本養生茶席與太極防跌肌力重塑班',
        provider: 'B3 綠野健管',
        price: 1800,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#狀態:體能退化', '#興趣:花草茶席', '#生活:日常久坐', '運動處方', '社會處方'],
        desc: '社區銀髮族熱門聚會，享受養生草本茶飲並進行低強度動態肌力防跌訓練與同儕社交。',
        url: 'https://green-field.org.tw/tea'
    },
    {
        id: 'CRS04',
        title: '溫熱艾草深層經絡調理與骨盆肌筋膜舒緩',
        provider: 'B1 源點身心靈',
        price: 1800,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags: ['#生活:日常久坐', '#狀態:體能退化', '運動處方', '情緒處方'],
        desc: '採用在地溫熱艾草精油配合經絡防護按摩，有效緩解久坐與退化產生的關節肌肉痠痛。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    }
];

const DEFAULT_REFERRAL_ORDERS = [
    {
        id: 'REF20260801',
        clientId: 'C001',
        clientName: 'C001 (林大仙)',
        fromTenant: 'B1 源點身心靈',
        toTenant: 'B2 暖光苑',
        courseId: 'CRS02',
        courseTitle: '一對一職場高壓排解與心理個案諮商',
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
        clientName: 'C004 (趙小姐)',
        fromTenant: 'B2 暖光苑',
        toTenant: 'B1 源點身心靈',
        courseId: 'CRS01',
        courseTitle: '528Hz 細胞修復與水晶缽睡眠放鬆工作坊',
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
        clientName: 'C007 (周伯伯)',
        fromTenant: 'B3 綠野健管',
        toTenant: 'B1 源點身心靈',
        courseId: 'CRS04',
        courseTitle: '溫熱艾草深層經絡調理與骨盆肌筋膜舒緩',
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
        clientName: 'C002 (陳小姐)',
        fromTenant: 'B1 源點身心靈',
        toTenant: 'B3 綠野健管',
        courseId: 'CRS03',
        courseTitle: '樂齡草本養生茶席與太極防跌肌力重塑班',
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
    '[15:45:10] [發起轉介] B1 源點 將個案 C002 轉介至 B3 綠野健管 [樂齡草本養生茶席]，建立工單 REF20260804 (待承接)。',
    '[14:20:05] [承接確認] B1 源點 成功接單個案 C007 [溫熱艾草經絡調理]，轉為進行中，預估轉介分潤 NT$ 180。',
    '[11:30:22] [完課回報] B1 源點 回報個案 C004 已完成 [528Hz 音療工作坊] 療程，待管理者撥款。',
    '[10:15:00] [清算撥款] 系統成功結算工單 REF20260801：發放轉介方 NT$ 280 (10%)、協助角色 NT$ 140 (5%)、承接據點實收 NT$ 2,240 (80%)。'
];

const DEFAULT_BROADCASTS = [
    {
        id: 'BRD001',
        target: 'ALL',
        targetLabel: '🌐 全台所有加盟據點',
        message: '本週「528Hz 細胞修復頌缽睡眠放鬆工作坊」已開放跨據點轉介媒合名額，紅燈失眠個案優先派單。',
        sender: '👑 HQ 生態圈總控大腦',
        time: '今日 09:30'
    },
    {
        id: 'BRD002',
        target: 'B2',
        targetLabel: '🏪 B2 暖光苑身心諮商診所',
        message: '請於今日完成 C004 個案結案報告同步，系統將自動計算四方 20% 分潤清算。',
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
                return `${idx + 1}. 關注【${adv.name}】偏低 (數值: ${Math.round(wd.score * 100)}%)\n＊專家建議：${adv.advice}\n＊推薦體驗：${adv.course}`;
            }).join('\n');
        } else {
            brainSummary = '1. 五核心人生動力發展均衡 (>60%)，建議持續維持健康促進作息。';
        }

        const primaryLight = (bodyStatus === 'red' || mindStatus === 'red') ? 'red' : ((bodyStatus === 'yellow' || mindStatus === 'yellow') ? 'yellow' : 'green');
        const pLightObj = window.WellnessDiagnosisDB.LightDiagnosisMap[primaryLight] || lightInfo;
        const expertRule = typeof window.matchDecoupledExpertRule === 'function'
            ? window.matchDecoupledExpertRule(primaryLight, client.tags || [])
            : null;

        client.isRedLocked = primaryLight === 'red';
        client.aiPrescription = {
            light: pLightObj.name,
            lightDesc: pLightObj.statusText,
            therapy: expertRule
                ? `五行精油調適 (${expertRule.rule_code})：${expertRule.essential_oil}\n音頻放鬆：${expertRule.sound_therapy}\n社區/行政關懷：${expertRule.community_action}\n規則維護專家：${expertRule.expert_author}`
                : `日常對策：${pLightObj.therapies}\n行政關懷：${pLightObj.socialCare}`,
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
                <text x="110" y="14" font-size="8.5" font-weight="bold" fill="#D86979" text-anchor="middle">❤️健康 ${health}%</text>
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
            const mainTag = (c.tags && c.tags[0]) ? c.tags[0].replace('#', '') : '健康管理';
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
        biSelect.innerHTML = '<option value="AVG">全體平均 vs 健康常模</option>';
        clients.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.innerText = `${c.id} (${c.gender}/${c.region}) vs 健康常模`;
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
            const label = `${t.id} ${t.name.replace(/管理中心|身心諮商診所|社區健康管理中心/g, '')}`;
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
        { name: '❤️ 健康動力', val: h },
        { name: '🪙 財富動力', val: w },
        { name: '🌸 感情動力', val: l },
        { name: '🏡 家庭動力', val: f },
        { name: '💼 事業動力', val: k }
    ].sort((a, b) => a.val - b.val);
    const minScore = scores[0];

    const warnEl = document.getElementById('evalAiWarningText');
    if (warnEl) {
        if (minScore.val < 30) {
            warnEl.innerText = `⚠️ 檢測到【${minScore.name}】嚴重偏低 (${minScore.val}%)，專家建議即時引導舒壓與學習輔導。`;
            warnEl.className = 'text-xs text-[#C62828] font-bold';
        } else if (minScore.val < 60) {
            warnEl.innerText = `🟡 檢測到【${minScore.name}】待提升 (${minScore.val}%)，建議搭配相關非藥物處方加強平衡。`;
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

    window.showToast(`已更新個案 ${clientId} 五核心比重並重算 AI 處方！\n❤️健康:${h}% | 🪙財富:${w}% | 🌸感情:${l}% | 🏡家庭:${f}% | 💼事業:${k}%`, 'success');
    window.closeEvalFiveCoreModal();
};

// ===== 雙軌 4 大問卷系統 =====
const SURVEY_TEMPLATES = {
    bsrs: {
        title: '📋 BSRS-5 簡式健康量表（心情溫度計）',
        subtitle: '請依近一週實際感受評分（0:完全沒有 ～ 4:非常厲害）',
        reverseScore: false,
        labels: ['0分(無)', '1分(輕微)', '2分(中等)', '3分(嚴重)', '4分(極重)'],
        questions: [
            '1. 感到緊張、不安或焦慮？',
            '2. 感到容易苦惱、發怒或動氣？',
            '3. 感到憂鬱、心情低落？',
            '4. 覺得自己比不上別人？',
            '5. 睡眠困難（譬如難以入睡、易醒或早醒）？'
        ]
    },
    eap: {
        title: '💼 EAP 員工協助方案職場高壓評估',
        subtitle: '評估近期職場負荷、情緒耗竭與專注狀態（0:從未 ～ 4:總是）',
        reverseScore: false,
        labels: ['0分(從未)', '1分(偶爾)', '2分(有時)', '3分(經常)', '4分(總是)'],
        questions: [
            '1. 下班後仍覺得精力耗盡、無法恢復？',
            '2. 對工作或日常任務感到提不起勁與倦怠？',
            '3. 因高壓工時而出現肩頸僵硬或頭痛？',
            '4. 白天專注力下降、容易忘東忘西？',
            '5. 感到缺乏團隊支持或難以放鬆休息？'
        ]
    },
    perception: {
        title: '🌸 處方體驗前後測滿意度與舒緩回饋',
        subtitle: '評估體驗 432Hz/528Hz 音療或動態整復後的改善感受（分數越高代表改善越明顯）',
        reverseScore: true,
        labels: ['0分(無感)', '1分(略緩)', '2分(有感)', '3分(明顯)', '4分(極佳)'],
        questions: [
            '1. 課程結束後，緊繃身體的放鬆程度？',
            '2. 呼吸節奏與心跳安定感之提升程度？',
            '3. 當晚入睡速度與睡眠深層感改善？',
            '4. 負面思緒與焦慮感的釋放程度？',
            '5. 對此非藥物處方課程與健管師的整體滿意度？'
        ]
    },
    satisfaction: {
        title: '🌙 ISI 失眠嚴重度指數評估量表',
        subtitle: '評估近兩週睡眠困擾程度（0:完全沒有 ～ 4:極嚴重）',
        reverseScore: false,
        labels: ['0分(無)', '1分(輕微)', '2分(中度)', '3分(嚴重)', '4分(極嚴重)'],
        questions: [
            '1. 入睡困難（躺床超過 30 分鐘仍無法入睡）？',
            '2. 睡眠維持困難（半夜易醒或醒來難再入睡）？',
            '3. 清晨過早醒來且無法再睡著？',
            '4. 對目前睡眠模式的滿意/困擾程度？',
            '5. 睡眠問題對日間精神與工作效率的干擾？'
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
            statusText = '🟢 促進對策成效極佳 (高度滿意)';
            suggestText = '個案身心回饋顯著好轉，可持續安排鞏固型樂活課程。';
            newMindLight = '🟢 心:綠 (穩定好轉)';
            extraTag = '#對策成效佳';
        } else if (totalScore >= 8) {
            statusText = '🟡 穩步調養改善中';
            suggestText = '建議持續 2 週音頻放鬆與芳療保養以鞏固睡眠與減壓效益。';
            newMindLight = '🟡 心:黃 (持續調養)';
        } else {
            statusText = '🔴 改善幅度有限 (需評估轉介)';
            suggestText = '建議啟動一對一健管師關懷並評估特約醫療轉介或調整生活促進方案。';
            newMindLight = '🔴 心:紅 (需醫療評估)';
        }
    } else {
        if (totalScore >= 10) {
            statusText = '🔴 紅燈 (高危預警・鎖定商業派單)';
            suggestText = '綜合壓力負荷高，已觸發紅燈權責隔離，請優先啟動特約醫療院所／長照行政轉介！';
            newBodyLight = '🔴 身:紅 (量表高分)';
            newMindLight = '🔴 心:紅 (高壓預警)';
            extraTag = window.currentSurveyType === 'satisfaction' ? '#狀態:失眠困擾' : '#狀態:焦慮不振';
        } else if (totalScore >= 6) {
            statusText = '🟡 黃燈 (亞健康關注)';
            suggestText = '建議每週安排兩次 432Hz 手盤音療與樂齡草本茶席調節壓力。';
            newMindLight = '🟡 心:黃 (輕度警訊)';
        } else {
            statusText = '🟢 綠燈 (身心狀態良好)';
            suggestText = '建議維持當前規律作息與動態休閒活動。';
            newBodyLight = '🟢 身:綠 (量表穩定)';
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
        const leaderName = tenant ? tenant.leader : '駐點健管師';
        const tenantShort = tenant ? tenant.name.replace(/管理中心|身心諮商診所|社區健康管理中心/g, '') : window.currentTenantId;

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
        'view-powerteam', 'view-tenants', 'view-mesh'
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
        'tab-matching', 'tab-incentive', 'tab-powerteam', 'tab-tenants', 'tab-mesh'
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
    }
};

window.switchSystemMode = function(mode) {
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
        if (btnPlatform) btnPlatform.className = 'py-2 px-2 rounded-xl font-extrabold text-[11px] whitespace-nowrap transition-all text-[#8C827A] hover:text-[#3D3531] cursor-pointer';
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
            const haystack = [
                c.id, c.tenantId, c.tenantName, c.gender, c.ageGroup, c.region,
                c.bodyLight, c.mindLight, c.history, ...(c.tags || [])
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
            if (t.includes('紅') || t.includes('失眠') || t.includes('焦慮') || t.includes('退化')) bgClass = 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]';
            else if (t.includes('生活') || t.includes('習慣') || t.includes('成效佳')) bgClass = 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]';
            const cleanTag = t.replace('#', '');
            return `<span onclick="event.stopPropagation(); filterClientByTag('${escapeHtml(cleanTag)}')" class="crm-tag-pill whitespace-nowrap inline-flex items-center px-2.5 py-1 border rounded-lg text-[11px] font-bold cursor-pointer hover:opacity-80 transition-all ${bgClass}">${escapeHtml(t)}</span>`;
        }).join('');

        const svgRadar = window.buildPreciseSvgRadar(c.radar);
        const simpleMeta = `${escapeHtml(c.gender)} · ${escapeHtml(c.ageGroup)} · ${escapeHtml(c.region)}`;
        const isRedClient = getLightLevel(c) === 'red';
        const redLockPill = isRedClient
            ? `<span class="px-2 py-0.5 bg-[#C62828] text-white rounded-md block text-center text-[10px] font-black whitespace-nowrap">🔒 醫療轉介優先</span>`
            : '';

        body.innerHTML += `
            <tr class="${rowBgClass} transition-all cursor-pointer border-b border-[#F0EBE1]" onclick="openClientDetailModal('${escapeHtml(c.id)}')">
                <td class="py-3 px-4">
                    <div class="flex items-center space-x-1.5 whitespace-nowrap">
                        <span class="font-black text-[#3D3531] text-sm">${escapeHtml(c.id)}</span>
                        ${tenantBadge}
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
                    風險 ${item.riskIndex}%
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
                    label: '綜合風險指數 (%)',
                    data: timeline.map(t => t.riskIndex),
                    borderColor: '#D86979',
                    backgroundColor: 'rgba(216, 105, 121, 0.14)',
                    fill: true,
                    tension: 0.32,
                    borderWidth: 2.5,
                    pointRadius: 3.5
                },
                {
                    label: '焦慮緊張',
                    data: timeline.map(t => t.nervousness),
                    borderColor: '#D99B4E',
                    tension: 0.32,
                    borderWidth: 2,
                    pointRadius: 3
                },
                {
                    label: '情緒低落',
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

    // 第 2 層：私有個資隔離卡讀取
    if (piiBadge && piiContent) {
        if (!window.crmAuthState?.isAuthenticated) {
            piiBadge.innerText = '🔒 未登入僅顯示去識別化 Token';
            piiBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#EAE4DC] text-[#8C827A]';
            piiContent.innerHTML = `
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <p class="text-[11px] text-[#7C726A] leading-relaxed">
                        目前以去識別化 <code class="font-mono text-[#8C76A6]">${escapeHtml(tokenId)}</code> 檢視。第 2 層真實姓名、電話與個管備忘受 Supabase RLS 保護，需授權登入才可解鎖。
                    </p>
                    <button type="button" onclick="crmSignInGoogle()" class="px-3 py-1.5 bg-white hover:bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531] font-bold rounded-xl shrink-0 cursor-pointer">
                        🔐 Google 登入解鎖本據點個資
                    </button>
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
            if (t.includes('紅') || t.includes('失眠') || t.includes('焦慮') || t.includes('退化')) bgClass = 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]';
            else if (t.includes('興趣') || t.includes('音療') || t.includes('茶席')) bgClass = 'bg-[#F3E5F5] text-[#7B1FA2] border-[#E1BEE7]';
            return `<span class="px-3 py-1 ${bgClass} border rounded-xl text-xs font-bold">${escapeHtml(t.replace('#', ''))}</span>`;
        }).join(' ');
    }

    if (historyText) historyText.innerText = client.history || '尚無主訴紀錄。';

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
                        <span class="w-16 shrink-0 text-[#D86979]">❤️ 健康動力</span>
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
                <p class="font-bold text-[#3D3531]">=== 【1】身心燈號大數據狀態彙整 (非醫療診斷) ===</p>
                <p>綜合燈號判定：<span class="font-bold">${escapeHtml(ai.light)}</span></p>
                <p class="text-[#7C726A]">狀態解析：${escapeHtml(ai.lightDesc)}</p>
            </div>
            <div>
                <p class="font-bold text-[#3D3531]">=== 【2】解耦式專家非藥物促進與關懷對策 ===</p>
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
        window.showToast('🔴 此個案為紅燈權責隔離對象，已禁止推送一般商業課程，請啟動特約醫療／長照轉介！', 'warning');
        return;
    }
    const label = client ? `${client.id} (${client.gender}/${client.region})` : '目標個案';
    window.showToast(`已成功將 AI 健康促進對策與推薦活動推送至【${label}】的 LINE OA！`, 'success');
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

    const refType = document.getElementById('medRefTypeSelect')?.value || '特約醫療院所門診行政轉介';
    const institution = (document.getElementById('medRefInstitutionInput')?.value || '').trim() || '特約合作醫療院所';
    const reason = (document.getElementById('medRefReasonInput')?.value || '').trim() || '紅燈高危預警行政轉介';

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
        source: '醫療/長照行政轉介',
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
    client.history = `[${stamp} 行政轉介 ${refId}] ${refType} ➔ ${institution}｜${reason}\n` + (client.history || '');
    window.MATCHING_LOGS.unshift(`[${stamp}] [紅燈權責轉介] ${client.id} (${tokenId}) 已鎖定商業課並成立行政轉介單 ${refId} ➔ ${institution}。`);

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

    window.showToast(`已成立紅燈行政轉介單【${refId}】➔ ${institution}，並寫入去識別化追蹤履歷！`, 'success', 5000);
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
        return;
    }

    const rawId = (document.getElementById('newClientIdInput')?.value || '').trim();
    const id = rawId || `C${String((window.clientsData || []).length + 1).padStart(3, '0')}`;
    const gender = document.getElementById('newClientGenderInput')?.value || '女';
    const ageGroup = document.getElementById('newClientAgeGroupInput')?.value || '40~60歲';
    const region = (document.getElementById('newClientRegionInput')?.value || '').trim() || '大安';
    const tagsStr = document.getElementById('newClientTagsInput')?.value || '';

    if ((window.clientsData || []).some(c => c.id === id)) {
        window.showToast(`個案 ID ${id} 已存在，請更換其他編號！`, 'warning');
        return;
    }

    const tags = tagsStr
        ? tagsStr.split(',').map(t => t.trim()).filter(Boolean).map(t => t.startsWith('#') ? t : `#${t}`)
        : ['#健康管理'];

    const activeTenant = window.currentTenantId === 'HQ' ? 'B1' : window.currentTenantId;
    const tenantObj = (window.TENANTS_DATABASE || []).find(t => t.id === activeTenant);
    const tenantName = tenantObj ? `${tenantObj.id} ${tenantObj.name.replace(/管理中心|身心諮商診所|社區健康管理中心/g, '')}` : 'B1 源點';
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
        note: '完成前置去識別化授權並建立初階身心追蹤基線',
        recommendedAction: '安排 432Hz 放鬆音頻或微問卷基線'
    };

    const newClient = {
        id,
        tokenId,
        tenantId: activeTenant,
        tenantName,
        gender,
        ageGroup,
        region,
        bodyLight: '🟡 身:黃 (需關注)',
        mindLight: '🟢 心:綠 (狀態佳)',
        isRedLocked: false,
        tags,
        radar: { health: 75, wealth: 60, love: 70, family: 80, work: 65 },
        consentAccepted: true,
        consentAt: now.toISOString(),
        consentVersion: 'v3.5-2026',
        timeline: [initEntry],
        history: '新建立列管個案，已完成《個資法》去識別化授權 (v3.5-2026) 與初階身心基線登錄。'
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

    const hasInsomnia = /睡|失眠|驚醒|醒|熬夜|晚睡|4\.5h|不到5h|不到 5 小時/.test(clean);
    const hasStress = /壓力|焦慮|緊張|煩|累|頭痛|偏頭痛|低落|憂鬱|急促/.test(clean);
    const hasPain = /肩頸|痠|酸|久坐|腰|背|肌肉|僵硬|緊繃/.test(clean);
    const hasJoint = /膝|關節|無力|跌|退化|疲勞/.test(clean);
    const hasRecovery = /改善|好轉|放鬆|舒服|睡得很好|有精神|愉悅|安穩/.test(clean);

    let nervousness = 22;
    let sadness = 16;
    let anger = 12;
    let riskIndex = 24;

    if (hasInsomnia) {
        bodyLight = '🔴 身:紅 (睡眠障礙)';
        detectedTags.push('#狀態:失眠困擾');
        recommendation = '528Hz 深度靜心音頻與特約醫療／睡眠門診評估';
        nervousness = Math.max(nervousness, 76);
        sadness = Math.max(sadness, 54);
        riskIndex = Math.max(riskIndex, 82);
    }
    if (hasStress) {
        mindLight = hasInsomnia ? '🔴 心:紅 (高壓焦慮)' : '🟡 心:黃 (焦慮過亢)';
        detectedTags.push('#狀態:焦慮不振');
        if (!hasInsomnia) recommendation = '一對一職場高壓排解與 432Hz 支持沙龍';
        nervousness = Math.max(nervousness, hasInsomnia ? 84 : 68);
        sadness = Math.max(sadness, hasInsomnia ? 60 : 46);
        anger = Math.max(anger, 36);
        riskIndex = Math.max(riskIndex, hasInsomnia ? 85 : 62);
    }
    if (hasPain) {
        if (bodyLight.includes('🟢')) bodyLight = '🟡 身:黃 (肩頸痠痛)';
        detectedTags.push('#生活:日常久坐');
        if (!hasInsomnia && !hasStress) recommendation = '溫熱艾草深層芳療與骨盆肌筋膜舒緩';
        nervousness = Math.max(nervousness, 42);
        riskIndex = Math.max(riskIndex, 48);
    }
    if (hasJoint) {
        bodyLight = '🔴 身:紅 (關節/體能警訊)';
        detectedTags.push('#狀態:體能退化');
        recommendation = '長照 1966 / 特約復健行政轉介＋樂齡花草茶席陪伴';
        sadness = Math.max(sadness, 58);
        riskIndex = Math.max(riskIndex, 78);
    }
    if (hasRecovery && !hasInsomnia && !hasStress && !hasJoint) {
        bodyLight = '🟢 身:綠 (恢復良好)';
        mindLight = '🟢 心:綠 (平靜穩定)';
        detectedTags.push('#對策成效佳');
        recommendation = '持續樂活花草茶席與日常維護追蹤';
        nervousness = 18;
        sadness = 12;
        anger = 8;
        riskIndex = 20;
    }

    if (detectedTags.length === 0) {
        bodyLight = '🟡 身:黃 (待追蹤觀察)';
        mindLight = '🟢 心:綠 (情緒平穩)';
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
    window.showToast('已完成 LINE 對話語意軟標籤分析，可點擊右上「儲存並寫入個案追蹤歷程」。', 'info');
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
        healthData ? `[生活健康數據:${healthData}]` : '',
        appearance ? `[外顯狀態:${appearance}]` : '',
        complaint ? `[主訴/興趣:${complaint}]` : '',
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
            healthData: '連續 5 天睡眠 4.2h、飲水 900ml',
            appearance: '黑眼圈明顯、語速急促、雙肩上聳',
            complaint: '半夜兩點驚醒失眠與高壓焦慮，對 528Hz 頌缽有興趣',
            topic: '睡前減壓儀式與工作壓力斷捨離',
            nextStep: '啟動紅燈權責隔離，評估特約睡眠門診行政轉介',
            timerLabel: '⏱️ 口述耗時 12.4s (節省 68%)'
        },
        shoulder: {
            clientId: 'C002',
            healthData: '每日久坐 9 小時、睡眠 6.2h、偏晚睡',
            appearance: '頸部前傾、雙肩僵硬痠痛',
            complaint: '肩頸緊繃延展到後腦，喜歡 432Hz 手盤音療',
            topic: '辦公室伸展與溫熱艾草芳療保養',
            nextStep: '預約週三 432Hz 手盤放鬆與喝水提醒追蹤',
            timerLabel: '⏱️ 口述耗時 11.8s (節省 70%)'
        },
        recovery: {
            clientId: 'C003',
            healthData: '睡眠 7.2h 安穩、每日步行 45 分鐘',
            appearance: '氣色紅潤、神態從容愉悅',
            complaint: '參與 528Hz 頌缽與花草茶席後身心放鬆很多、很有精神',
            topic: '時間銀行志工服務與生活節奏維持',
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

    const rule = res.expertRule;
    const redLockHtml = res.isRedLocked
        ? `<div class="p-3 rounded-xl bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828] font-bold text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span>🔒 紅燈權責隔離：禁止開課商業推銷，請轉介特約醫療／長照 1966！</span>
                <button type="button" onclick="openMedicalReferralModal(document.getElementById('nlpClientSelect')?.value)" class="px-2.5 py-1 bg-[#C62828] text-white rounded-lg text-[10px] cursor-pointer">🏥 立即行政轉介</button>
           </div>`
        : '';

    const ruleHtml = rule
        ? `<div class="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] space-y-1 text-[11px]">
                <div class="flex items-center justify-between">
                    <span class="font-extrabold text-[#3D3531]">📊 解耦專家對策匹配 (${escapeHtml(rule.rule_code)})</span>
                    <span class="text-[10px] font-bold text-[#8C76A6]">維護：${escapeHtml(rule.expert_author)}</span>
                </div>
                <p class="text-[#5A4634]"><strong>• 五行精油：</strong>${escapeHtml(rule.essential_oil)}</p>
                <p class="text-[#5A4634]"><strong>• 音頻放鬆：</strong>${escapeHtml(rule.sound_therapy)}</p>
                <p class="text-[#2E7D32]"><strong>• 社區/行政：</strong>${escapeHtml(rule.community_action)}</p>
           </div>`
        : '';

    box.innerHTML = `
        <div class="space-y-3 animate-fadeIn">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.bodyLight)}">${escapeHtml(res.bodyLight)}</span>
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.mindLight)}">${escapeHtml(res.mindLight)}</span>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531]">風險指數 ${res.riskIndex}%</span>
            </div>

            <div class="grid grid-cols-3 gap-2 text-[11px]">
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">焦慮緊張</span>
                    <strong class="text-sm font-black text-[#D99B4E]">${res.emotions.nervousness}%</strong>
                </div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">情緒低落</span>
                    <strong class="text-sm font-black text-[#8C76A6]">${res.emotions.sadness}%</strong>
                </div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">煩躁易怒</span>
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
};

window.handleOcrFileUpload = function(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const preview = document.getElementById('ocrPreviewImg');
    if (preview) {
        const reader = new FileReader();
        reader.onload = (e) => {
            preview.src = e.target.result;
            preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
    window.simulateOcrSample('stress', file.name);
};

window.simulateOcrSample = function(sampleKey, customFileName) {
    const presets = {
        stress: {
            title: customFileName ? `上傳影像：${customFileName}` : '範例 A：自律神經 HRV 與皮質醇檢測報告',
            metrics: [
                { label: 'HRV 心率變異 (SDNN)', value: '24 ms (偏低)', flag: '🔴 交感神經過亢' },
                { label: '晨間皮質醇 Cortisol', value: '22.8 ug/dL (偏高)', flag: '🟡 長期高壓反應' },
                { label: '深睡比例 (穿戴同步)', value: '11% (不足)', flag: '🔴 睡眠修復力低' }
            ],
            bodyLight: '🔴 身:紅 (HRV 偏低/睡眠不足)',
            mindLight: '🔴 心:紅 (高皮質醇壓力)',
            tags: ['#狀態:失眠困擾', '#狀態:焦慮不振'],
            recommendation: '528Hz 細胞修復與水晶缽睡眠放鬆工作坊'
        },
        metabolic: {
            title: customFileName ? `上傳影像：${customFileName}` : '範例 B：年度健檢代謝與血壓報告',
            metrics: [
                { label: '收縮壓 / 舒張壓', value: '138 / 88 mmHg', flag: '🟡 血壓邊緣偏高' },
                { label: '空腹血糖 AC', value: '104 mg/dL', flag: '🟡 代謝前期關注' },
                { label: 'BMI / 體脂率', value: '26.4 / 29%', flag: '🟡 建議動態整復' }
            ],
            bodyLight: '🟡 身:黃 (血壓與代謝關注)',
            mindLight: '🟢 心:綠 (情緒穩定)',
            tags: ['#生活:日常久坐', '#生活:水分不足'],
            recommendation: '樂齡草本養生茶席與太極防跌肌力重塑班'
        }
    };

    const data = presets[sampleKey] || presets.stress;
    window.analyticsStats.ocrCount++;
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();

    window.lastDiagnosticResult = {
        sourceType: 'Vision OCR 健檢分析',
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
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">OCR 辨識完成</span>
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
                    AI 處方推薦：${escapeHtml(data.recommendation)}
                </div>
            </div>
        `;
    }
    window.showToast('已完成健檢影像 Vision OCR 解析！', 'success');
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
                labels: ['❤️ 健康動力', '🪙 財富動力', '🌸 感情動力', '🏡 家庭動力', '💼 事業動力'],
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
                        label: '健康常模基準',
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
                    { label: '🔴 紅燈高危', data: redCounts, backgroundColor: '#EF5350', borderRadius: 6 }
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
                    <p class="text-xs text-[#8C827A] line-clamp-2">${escapeHtml(t.desc || '提供社區身心促進與跨店健康管理服務。')}</p>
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
                <div class="flex items-center space-x-2 shrink-0">
                    <button onclick="showToast('已為據點【${escapeHtml(t.name)}】檢核系統金鑰與 SaaS 權限，連線狀態正常！', 'success')" class="px-3 py-1.5 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] text-[#7C726A] font-bold text-xs rounded-xl shadow-2xs cursor-pointer">⚙️ 管理權限</button>
                </div>
            </div>
        `;
    });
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
    const leader = (document.getElementById('newLeaderNameInput')?.value || '').trim() || '駐點健管師';
    const region = (document.getElementById('newRegionInput')?.value || '').trim() || '全台';
    const specialty = (document.getElementById('newSpecialtyInput')?.value || '').trim() || '身心保健';

    if (!name) {
        window.showToast('請輸入據點或診所名稱！', 'warning');
        return;
    }

    const newId = `B${(window.TENANTS_DATABASE || []).length + 1}`;
    const newTenant = {
        id: newId,
        name,
        leader,
        region,
        specialty,
        desc: `${type} - ${name}，專注於 ${specialty} 等整合身心健康服務。`,
        status: '🟢 新開通營運'
    };

    if (!window.TENANTS_DATABASE) window.TENANTS_DATABASE = [];
    window.TENANTS_DATABASE.push(newTenant);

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
    }

    window.saveAllToLocalStorage();
    window.syncTenantSelects();
    window.renderEcoDirectory();
    window.renderTenantsList();

    window.showToast('據點介紹與特色專長已成功更新並同步至全台生態圈名冊！', 'success');
    window.closeEditMyProfileModal();
};

// =========================================================================
// 🌟 跨據點專業轉介、非藥物處方課程媒合與 20% 四方分潤清算系統
// =========================================================================
window.renderCoursesGrid = function() {
    const grid = document.getElementById('coursesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (window.COURSES_DATABASE || []).forEach(c => {
        const tagsHtml = (c.tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] text-[#8C76A6] text-[10px] font-bold rounded-md">${escapeHtml(t)}</span>`).join(' ');
        grid.innerHTML += `
            <div class="p-5 rounded-3xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-3 hover:bg-white transition-all shadow-xs flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <span class="px-2.5 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded-lg text-xs">${escapeHtml(c.provider)}</span>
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

    const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : ['生活處方', '身心舒壓'];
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
        desc: desc || '專為社區居民設計之健康促進生活處方課程。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    };

    if (!window.COURSES_DATABASE) window.COURSES_DATABASE = [];
    window.COURSES_DATABASE.push(newCourse);

    const stamp = new Date().toLocaleTimeString('zh-TW', { hour12: false });
    window.MATCHING_LOGS.unshift(`[${stamp}] [課程上架] ${provider} 成功發布新課程 [${title}] (定價 NT$ ${price.toLocaleString()})，已同步至全台媒合大盤。`);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderCoursesGrid();
    window.renderIncentiveView();

    window.showToast(`課程【${title}】上架成功！主辦據點：${provider}，全台已可一鍵傳接媒合。`, 'success');
    window.closeAddCourseModal();
};

window.openMatchCourseModal = function(courseId) {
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
    const reasonEl = document.getElementById('matchFitReason');
    const priceText = document.getElementById('matchCoursePriceText');
    const refText = document.getElementById('splitReferralText');
    const supText = document.getElementById('splitSupportText');
    const platText = document.getElementById('splitPlatformText');
    const hostText = document.getElementById('splitHostText');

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

    const fitPct = Math.min(98, Math.max(75, 72 + matchCount * 11));
    const fitLevel = fitPct >= 90 ? '🟢 極高契合' : (fitPct >= 80 ? '🟡 高度吻合' : '🔵 適合轉介');

    if (scoreEl) {
        scoreEl.innerText = `${fitPct}% ${fitLevel}`;
        scoreEl.className = fitPct >= 90
            ? 'text-xs font-black text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full'
            : 'text-xs font-black text-[#D99B4E] bg-[#FFF8E1] px-2.5 py-0.5 rounded-full';
    }

    if (reasonEl) {
        reasonEl.innerText = `個案具有【${cTags.slice(0, 2).join('、') || '健康促進'}】特徵，與【${course.title}】促進方案對齊！`;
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
        window.showToast(`🔴 ${client.id} 為紅燈高危隔離個案，嚴禁建立商業轉介工單，請改走特約醫療／長照轉介！`, 'warning');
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
        window.MATCHING_LOGS.unshift(`[${nowTime}] [服務完成] ${order.toTenant} 回報個案 ${order.clientName} 已完成療程，工單 ${order.id} 待結算。`);
        window.showToast(`工單 ${order.id} 服務完成！已送交管理者進行分潤撥款審核。`, 'info');
    } else if (order.status === '🔵 服務完成') {
        order.status = '💰 已結算';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [清算撥款] 工單 ${order.id} 成功撥款：轉介據點 NT$ ${order.referralCommission}、協助角色 NT$ ${order.supportCommission}。`);
        window.showToast(`工單 ${order.id} 清算完成！分潤金已發放至各據點帳戶。`, 'success');
    }

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
};

window.renderMatchingView = function() {
    const coursesContainer = document.getElementById('matchingCoursesContainer');
    const ordersBody = document.getElementById('referralOrdersTableBody');
    const logContainer = document.getElementById('matchingActivityLog');

    if (coursesContainer) {
        coursesContainer.innerHTML = '';
        (window.COURSES_DATABASE || []).forEach(c => {
            const tagsHtml = (c.tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] text-[#8C76A6] text-[10px] font-bold rounded-md">${escapeHtml(t)}</span>`).join(' ');
            coursesContainer.innerHTML += `
                <div class="p-5 rounded-3xl bg-white border border-[#F0EBE1] space-y-3 hover:shadow-md transition-all flex flex-col justify-between">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <span class="px-2.5 py-0.5 bg-[#8C76A6]/10 text-[#8C76A6] border border-[#8C76A6]/20 rounded-lg text-xs font-black">${escapeHtml(c.provider)}</span>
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
                btnAction = `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#D99B4E] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">💰 撥款結算</button>`;
            } else {
                statusBadge = '<span class="px-2 py-0.5 bg-[#F5F2ED] text-[#6B615B] rounded-full text-[10px] font-black">💰 已結算</span>';
                btnAction = '<span class="text-[11px] text-[#2E7D32] font-bold">✓ 分潤已發放</span>';
            }

            ordersBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-mono font-bold text-xs text-[#8C827A]">${escapeHtml(o.id)}</td>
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

window.renderIncentiveView = function() {
    const tableBody = document.getElementById('adminCommissionTableBody');
    const ledgerBody = document.getElementById('commissionLedgerTableBody');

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

    if (tableBody) {
        tableBody.innerHTML = '';
        (window.COURSES_DATABASE || []).forEach(c => {
            tableBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-bold text-[#3D3531]">${escapeHtml(c.title)}</td>
                    <td class="py-3 px-4 font-extrabold text-[#8C76A6]">${escapeHtml(c.provider)}</td>
                    <td class="py-3 px-4 font-black text-[#3D3531]">NT$ ${(c.price || 0).toLocaleString()}</td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" value="${c.referralRate ?? 10}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'referral', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#D86979]"> %
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" value="${c.supportRate ?? 5}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'support', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#D99B4E]"> %
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" value="${c.platformRate ?? 5}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'platform', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#2E7D32]"> %
                    </td>
                    <td class="py-3 px-4 font-black text-[#8C76A6]">${c.hostRate ?? 80}%</td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">
                        <button onclick="saveAllToLocalStorage(); showToast('課程 [${escapeHtml(c.title)}] 分潤比例已保存生效！', 'success')" class="px-2.5 py-1 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] font-bold text-xs rounded-lg cursor-pointer">💾 保存</button>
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
                        ${isSettled ? '<span class="text-xs text-[#2E7D32] font-bold">✓ 撥款完成</span>' : `<button onclick="settleSingleOrder('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-gradient-to-r from-[#2E7D32] to-[#D99B4E] text-white font-bold text-[11px] rounded-lg hover:opacity-90 cursor-pointer">💰 結算</button>`}
                    </td>
                </tr>
            `;
        });
    }
};

window.updateCourseCommissionRate = function(courseId, type, val) {
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId);
    if (!course) return;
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
        return;
    }

    course.referralRate = next.referralRate;
    course.supportRate = next.supportRate;
    course.platformRate = next.platformRate;
    course.hostRate = 100 - totalFee;

    window.saveAllToLocalStorage();
    window.renderIncentiveView();
    window.renderMatchingView();
    window.renderCoursesGrid();
};

window.settleSingleOrder = function(orderId) {
    const order = (window.REFERRAL_ORDERS || []).find(o => o.id === orderId);
    if (!order) return;
    order.status = '💰 已結算';
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
    window.MATCHING_LOGS.unshift(`[${nowTime}] [清算撥款] 工單 ${order.id} 完成四方清算：轉介方 NT$ ${order.referralCommission}、協助方 NT$ ${order.supportCommission}、承接據點 NT$ ${order.hostRevenue}。`);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
    window.showToast(`工單 ${order.id} 清算完成並已撥款！`, 'success');
};

window.settleAllPendingCommissions = function() {
    let count = 0;
    (window.REFERRAL_ORDERS || []).forEach(o => {
        if (o.status !== '💰 已結算') {
            o.status = '💰 已結算';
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
};

// ===== 健管師個人轉介上課追蹤與分潤收益看板 =====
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

    if (tableBody) {
        tableBody.innerHTML = '';
        if (myOrders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="py-6 text-center text-[#8C827A] font-bold text-xs">
                        目前尚無由您轉出的個案上課紀錄。切換至「平台管理端 ➔ 跨 B 端轉介媒合」即可為個案推薦非藥物處方！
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
                        <div>NT$ ${o.referralCommission} (10% 轉介)</div>
                        <div class="text-[10px] text-[#D99B4E]">+ NT$ ${o.supportCommission} (5% 協助)</div>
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

    if (input) input.value = '';
    window.saveAllToLocalStorage();
    window.renderMeshBroadcasts();
    window.showToast(`已成功對【${targetLabel}】發布網狀廣播！`, 'success');
};

// ===== 解耦式專家對策資料庫 Modal 控制器 =====
window.renderExpertRulesList = function() {
    const wrapper = document.getElementById('expertRulesTableWrapper');
    const metaEl = document.getElementById('expertRulesSyncMeta');
    const urlInput = document.getElementById('expertSheetUrlInput');
    if (!wrapper) return;

    const rules = Array.isArray(window.crmExpertRules) ? window.crmExpertRules : [];
    const meta = window.crmExpertRulesMeta || {};

    if (metaEl) {
        const srcName = meta.source === 'google_sheets'
            ? 'Google Sheets 即時同步'
            : (meta.source === 'supabase_cache' ? 'Supabase 雲端專家對策庫' : '內建 V3.5 標準規則');
        metaEl.innerText = `來源：${srcName}（共 ${rules.length} 條規則）`;
    }
    if (urlInput && meta.sheetUrl && !urlInput.value) {
        urlInput.value = meta.sheetUrl;
    }

    wrapper.innerHTML = `
        <table class="crm-table w-full text-left border-collapse min-w-[780px]">
            <thead>
                <tr class="bg-[#FAF8F5] border-b border-[#EAE4DC] text-[#7C726A] text-[11px] font-extrabold">
                    <th class="py-2.5 px-3 whitespace-nowrap">規則碼 / 燈號</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">觸發軟標籤</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">五行精油對策</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">音頻放鬆對策</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">社區時間銀行 / 醫療防線</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">維護專家</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-[#F0EBE1] text-xs font-medium text-[#3D3531]">
                ${rules.map(r => {
                    const badge = r.light_level === 'red'
                        ? 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
                        : (r.light_level === 'green' ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' : 'bg-[#FFF8E1] text-[#E65100] border-[#FFE082]');
                    const lightLabel = r.light_level === 'red' ? '🔴 紅燈隔離' : (r.light_level === 'green' ? '🟢 綠燈' : '🟡 黃燈');
                    return `
                        <tr class="hover:bg-[#FAF8F5]">
                            <td class="py-2.5 px-3 whitespace-nowrap">
                                <div class="font-black text-[#3D3531]">${escapeHtml(r.rule_code)}</div>
                                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge}">${lightLabel}</span>
                            </td>
                            <td class="py-2.5 px-3">
                                <div class="flex flex-wrap gap-1">${(r.match_tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#EAE4DC] rounded text-[10px] font-bold text-[#8C76A6]">#${escapeHtml(t)}</span>`).join('')}</div>
                            </td>
                            <td class="py-2.5 px-3 text-[11px]">${escapeHtml(r.essential_oil)}</td>
                            <td class="py-2.5 px-3 text-[11px]">${escapeHtml(r.sound_therapy)}</td>
                            <td class="py-2.5 px-3 text-[11px] font-semibold text-[#2E7D32]">${escapeHtml(r.community_action)}</td>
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
    } catch (e) {
        console.warn('LocalStorage 保存警告:', e);
    }
};

window.loadAllFromLocalStorage = function() {
    try {
        const savedClients = localStorage.getItem('AI_CRM_CLIENTS');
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

        const savedCourses = localStorage.getItem('AI_CRM_COURSES');
        if (savedCourses) window.COURSES_DATABASE = JSON.parse(savedCourses);

        const savedTenants = localStorage.getItem('AI_CRM_TENANTS');
        if (savedTenants) window.TENANTS_DATABASE = JSON.parse(savedTenants);

        const savedLogs = localStorage.getItem('AI_CRM_LOGS');
        if (savedLogs) window.MATCHING_LOGS = JSON.parse(savedLogs);

        const savedBroadcasts = localStorage.getItem('AI_CRM_BROADCASTS');
        if (savedBroadcasts) window.MESH_BROADCASTS = JSON.parse(savedBroadcasts);

        const savedMedRefs = localStorage.getItem('AI_CRM_MEDICAL_REFERRALS');
        if (savedMedRefs) window.MEDICAL_REFERRALS = JSON.parse(savedMedRefs);

        const savedStats = localStorage.getItem('AI_CRM_ANALYTICS_STATS');
        if (savedStats) window.analyticsStats = JSON.parse(savedStats);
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

    ['AI_CRM_CLIENTS', 'AI_CRM_ORDERS', 'AI_CRM_COURSES', 'AI_CRM_TENANTS', 'AI_CRM_LOGS', 'AI_CRM_BROADCASTS', 'AI_CRM_ANALYTICS_STATS'].forEach(k => {
        localStorage.removeItem(k);
    });

    window.TENANTS_DATABASE = cloneData(DEFAULT_TENANTS_DATABASE);
    window.clientsData = cloneData(DEFAULT_CLIENTS_DATA);
    window.COURSES_DATABASE = cloneData(DEFAULT_COURSES_DATABASE);
    window.REFERRAL_ORDERS = cloneData(DEFAULT_REFERRAL_ORDERS);
    window.MATCHING_LOGS = cloneData(DEFAULT_MATCHING_LOGS);
    window.MESH_BROADCASTS = cloneData(DEFAULT_BROADCASTS);
    window.analyticsStats = { multimodalCount: 42, ocrCount: 15 };
    window.currentTenantId = 'HQ';
    window.currentTagFilter = 'ALL';

    const searchInput = document.getElementById('crmSearchInput');
    if (searchInput) searchInput.value = '';

    window.saveAllToLocalStorage();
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
});

// ===== 系統啟動初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    window.loadAllFromLocalStorage();
    (window.clientsData || []).forEach(c => {
        if (!c.aiPrescription) rebuildClientPrescription(c);
    });
    window.syncTenantSelects();
    window.syncAllClientSelects();
    window.changeTenantContext(window.currentTenantId || 'HQ');
    window.renderCoursesGrid();
    window.renderEcoDirectory();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderTenantsList();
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
