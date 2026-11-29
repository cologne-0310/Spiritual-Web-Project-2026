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
        id: 'C001', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '男', ageGroup: '40~60歲', region: '大安',
        bodyLight: '🔴 身:紅 (睡眠<5h)', mindLight: '🔴 心:紅 (焦慮不振)',
        tags: ['#生活:水分不足', '#生活:日常久坐', '#狀態:焦慮不振', '#狀態:失眠困擾', '#興趣:音療學習'],
        radar: { health: 80, wealth: 25, love: 85, family: 50, work: 15 },
        history: '近期睡眠品質極差，每晚睡不到4小時。伴隨肌肉緊繃與頭痛等生理不適主訴。患者時常擔心退休收入不敷使用，心理焦慮偏高，對音療有興趣。',
        aiPrescription: {
            light: '🔴 紅燈 (高危預警)', lightDesc: '身心呈現重度失衡，綜合壓力指數 >= 75%。',
            therapy: '自然對策：暫停常態處方；施以【深度舒壓音療】（如 528Hz 細胞修復頌缽）與極致放鬆香氛嗅吸。\n行政關懷：啟動【一對一健管師即時介入】。',
            brain: '1. 檢測到【💼 事業動力】偏低 (數值: 15%)\n＊專家建議：提升退休後的自我價值感。'
        }
    },
    {
        id: 'C002', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '女', ageGroup: '20~40歲', region: '大安',
        bodyLight: '🟡 身:黃 (肩頸酸)', mindLight: '🟢 心:綠 (狀態好)',
        tags: ['#生活:日常久坐', '#習慣:晚睡', '#興趣:手盤音療'],
        radar: { health: 65, wealth: 60, love: 75, family: 70, work: 80 },
        history: '長期辦公室坐姿不良，肩頸關節稍有緊繃。睡眠時間偏晚但睡眠品質尚可。',
        aiPrescription: {
            light: '🟡 黃燈 (需關注)', lightDesc: '生理指標稍偏高，綜合壓力指數 45%。',
            therapy: '自然對策：建議每週兩次【432Hz 聲波手盤舒壓】與日常姿勢矯正。',
            brain: '1. 檢測到【❤️ 健康動力】良好 (數值: 65%)'
        }
    },
    {
        id: 'C003', tenantId: 'B1', tenantName: 'B1 源點',
        gender: '女', ageGroup: '60~80歲', region: '大安',
        bodyLight: '🟢 身:綠 (狀態佳)', mindLight: '🟢 心:綠 (心情好)',
        tags: ['#習慣:規律運動', '#興趣:花草茶席'],
        radar: { health: 88, wealth: 70, love: 90, family: 85, work: 60 },
        history: '每週參加大安區養生茶席，飲食規律。',
        aiPrescription: {
            light: '🟢 綠燈 (健康優良)', lightDesc: '身心狀態維護優良。',
            therapy: '自然對策：持續參加社區樂齡草本茶席。',
            brain: '1. 檢測到【🏡 家庭動力】極高 (數值: 85%)'
        }
    },
    {
        id: 'C004', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '女', ageGroup: '20~40歲', region: '信義',
        bodyLight: '🔴 身:紅 (慢性偏頭痛)', mindLight: '🟡 心:黃 (工作高壓)',
        tags: ['#狀態:焦慮不振', '#習慣:晚睡', '#興趣:音療學習'],
        radar: { health: 55, wealth: 75, love: 60, family: 65, work: 85 },
        history: '金融業上班族，工作高壓導致習慣性偏頭痛與情緒低落。',
        aiPrescription: {
            light: '🔴 紅燈 (高壓警訊)', lightDesc: '高壓工作導致植物神經失調。',
            therapy: '自然對策：施以一對一心理諮商與【528Hz 音療】舒壓。',
            brain: '1. 檢測到【💼 事業動力】極高 (數值: 85%)，建議適度平衡工作與休息。'
        }
    },
    {
        id: 'C005', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '男', ageGroup: '40~60歲', region: '信義',
        bodyLight: '🟡 身:黃 (體重偏高)', mindLight: '🟡 心:黃 (偶有不安)',
        tags: ['#生活:水分不足', '#生活:日常久坐', '#習慣:晚睡'],
        radar: { health: 60, wealth: 85, love: 70, family: 75, work: 70 },
        history: '信義區企業主管，經常外食少運動，有健檢紅字與輕微睡眠障礙。',
        aiPrescription: {
            light: '🟡 黃燈 (亞健康)', lightDesc: '體能代謝偏慢，建請改善飲食與睡眠。',
            therapy: '自然對策：加入草本淨化飲與伸展療程。',
            brain: '1. 檢測到【🪙 財富與事業動力】良好。'
        }
    },
    {
        id: 'C006', tenantId: 'B2', tenantName: 'B2 暖光苑',
        gender: '女', ageGroup: '40~60歲', region: '信義',
        bodyLight: '🟢 身:綠 (瑜伽保養)', mindLight: '🟢 心:綠 (平靜穩定)',
        tags: ['#習慣:規律運動', '#興趣:手盤音療'],
        radar: { health: 92, wealth: 80, love: 85, family: 90, work: 65 },
        history: '定時參與信義館音療與瑜伽課程，生理指標極佳。',
        aiPrescription: {
            light: '🟢 綠燈 (優等狀態)', lightDesc: '身心平衡良好。',
            therapy: '自然對策：維持當前健康管理步調。',
            brain: '1. 綜合動力平衡率 > 85%。'
        }
    },
    {
        id: 'C007', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '男', ageGroup: '60~80歲', region: '西屯',
        bodyLight: '🔴 身:紅 (關節磨損)', mindLight: '🟡 心:黃 (孤獨感)',
        tags: ['#狀態:體能退化', '#興趣:動態整復', '#興趣:花草茶席'],
        radar: { health: 48, wealth: 70, love: 60, family: 85, work: 30 },
        history: '台中樂齡居民，膝關節微退化，平時喜愛參加社區聚會。',
        aiPrescription: {
            light: '🔴 紅燈 (關節保養警訊)', lightDesc: '下肢肌力與關節需重點維護。',
            therapy: '自然對策：安排低強度【樂齡動態肌力整復】與花草茶席聚會。',
            brain: '1. 檢測到【🏡 家庭動力】充沛。'
        }
    },
    {
        id: 'C008', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '女', ageGroup: '40~60歲', region: '西屯',
        bodyLight: '🟢 身:綠 (體能充沛)', mindLight: '🟢 心:綠 (樂觀開朗)',
        tags: ['#習慣:規律運動', '#興趣:花草茶席'],
        radar: { health: 95, wealth: 65, love: 92, family: 95, work: 50 },
        history: '西屯綠野志工組長，熱情帶領樂齡花草茶席活動。',
        aiPrescription: {
            light: '🟢 綠燈 (極佳狀態)', lightDesc: '指標健全，社交活動熱絡。',
            therapy: '自然對策：擔任社區健康推廣天使。',
            brain: '1. 綜合動力維持頂峰。'
        }
    },
    {
        id: 'C009', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '男', ageGroup: '20~40歲', region: '西屯',
        bodyLight: '🟡 身:黃 (運動耗損)', mindLight: '🟢 心:綠 (精力旺盛)',
        tags: ['#習慣:規律運動', '#生活:水分不足'],
        radar: { health: 75, wealth: 55, love: 70, family: 65, work: 85 },
        history: '台中科學園區工程師，經常進行籃球運動，有輕微肌肉拉傷。',
        aiPrescription: {
            light: '🟡 黃燈 (肌肉防護)', lightDesc: '運動後修復需加強。',
            therapy: '自然對策：提供運動放鬆按摩與水分補充計畫。',
            brain: '1. 檢測到【💼 事業與體能】發展迅速。'
        }
    },
    {
        id: 'C010', tenantId: 'B3', tenantName: 'B3 綠野',
        gender: '女', ageGroup: '80~100歲', region: '西屯',
        bodyLight: '🟢 身:綠 (長青高壽)', mindLight: '🟢 心:綠 (慈祥平靜)',
        tags: ['#興趣:花草茶席', '#習慣:規律運動'],
        radar: { health: 85, wealth: 90, love: 95, family: 98, work: 20 },
        history: '85歲長青學員，每週由家人陪同參加綠野茶席與養生操。',
        aiPrescription: {
            light: '🟢 綠燈 (長青典範)', lightDesc: '高壽長者，身心保養極為稱許。',
            therapy: '自然對策：持續參加社區長青樂齡茶席。',
            brain: '1. 家庭與感情動力高達 98%。'
        }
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

window.currentTenantId = 'HQ';
window.currentTagFilter = 'ALL';
window.currentMatchingCourseId = null;
window.currentDetailClientId = null;
window.currentSurveyType = 'bsrs';
window.analyticsStats = { multimodalCount: 42, ocrCount: 15 };
window.lastDiagnosticResult = null;
window.biRadarChartInstance = null;
window.biRiskChartInstance = null;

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
                return `${idx + 1}. 檢測到【${adv.name}】偏低 (數值: ${Math.round(wd.score * 100)}%)\n＊專家建議：${adv.advice}\n＊推薦課程：${adv.course}`;
            }).join('\n');
        } else {
            brainSummary = '1. 五核心人生動力發展均衡 (>60%)，建議持續維持健康促進作息。';
        }

        const primaryLight = (bodyStatus === 'red' || mindStatus === 'red') ? 'red' : ((bodyStatus === 'yellow' || mindStatus === 'yellow') ? 'yellow' : 'green');
        const pLightObj = window.WellnessDiagnosisDB.LightDiagnosisMap[primaryLight] || lightInfo;

        client.aiPrescription = {
            light: pLightObj.name,
            lightDesc: pLightObj.statusText,
            therapy: `自然對策：${pLightObj.therapies}\n行政關懷：${pLightObj.socialCare}`,
            brain: brainSummary
        };
    }
}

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
            statusText = '🟢 處方成效極佳 (高度滿意)';
            suggestText = '個案身心回饋顯著好轉，可持續安排鞏固型樂活課程。';
            newMindLight = '🟢 心:綠 (處方好轉)';
            extraTag = '#處方成效佳';
        } else if (totalScore >= 8) {
            statusText = '🟡 處方穩步改善中';
            suggestText = '建議持續 2 週音療與經絡保養以鞏固睡眠與減壓效益。';
            newMindLight = '🟡 心:黃 (持續調養)';
        } else {
            statusText = '🔴 改善幅度有限 (需調整處方)';
            suggestText = '建議由健管師一對一重新訪談，調整為高契合度深度介入課程。';
            newMindLight = '🔴 心:紅 (需複評)';
        }
    } else {
        if (totalScore >= 10) {
            statusText = '🔴 紅燈 (高危預警)';
            suggestText = '建議暫停高壓負荷，立即介入 528Hz 深度音療與健管師一對一關懷！';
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
        const stamp = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
        client.history = `[${stamp} ${tpl.title}] 總分 ${totalScore}/20 分 (${statusText})。\n` + (client.history || '');
        rebuildClientPrescription(client);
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

    const client = (window.clientsData || []).find(c => c.id === clientId) || window.clientsData[0];
    if (!client) return;
    const r = client.radar || { health: 80, wealth: 25, love: 85, family: 50, work: 15 };

    if (title) title.innerText = `個案 ${client.id} (${client.gender} | ${client.ageGroup} | ${client.region}) [${client.tenantName || '據點'}]`;
    if (sub) sub.innerText = `個案 ID: ${client.id} | 所屬據點: ${client.tenantName || '全台'} | 燈號: ${client.bodyLight} / ${client.mindLight}`;
    if (avatar) avatar.innerText = client.id;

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
                <p class="font-bold text-[#3D3531]">=== 【1】身心燈號大數據會診結論 ===</p>
                <p>綜合燈號判定：<span class="font-bold">${escapeHtml(ai.light)}</span></p>
                <p class="text-[#7C726A]">身心狀態解析：${escapeHtml(ai.lightDesc)}</p>
            </div>
            <div>
                <p class="font-bold text-[#3D3531]">=== 【2】自然療法與關懷處方 ===</p>
                <p class="whitespace-pre-line">${escapeHtml(ai.therapy)}</p>
            </div>
            <div>
                <p class="font-bold text-[#3D3531]">=== 【3】類神經動力大腦弱項分析 ===</p>
                <p class="whitespace-pre-line">${escapeHtml(ai.brain)}</p>
            </div>
        `;
    }

    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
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
    const label = client ? `${client.id} (${client.gender}/${client.region})` : '目標個案';
    window.showToast(`已成功將 AI 招生處方與推薦課程推送至【${label}】的 LINE OA！`, 'success');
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

    const newClient = {
        id,
        tenantId: activeTenant,
        tenantName,
        gender,
        ageGroup,
        region,
        bodyLight: '🟡 身:黃 (需關注)',
        mindLight: '🟢 心:綠 (狀態佳)',
        tags,
        radar: { health: 75, wealth: 60, love: 70, family: 80, work: 65 },
        history: '新建立列管個案，已完成初階身心背景登錄。'
    };
    rebuildClientPrescription(newClient);

    if (!window.clientsData) window.clientsData = [];
    window.clientsData.unshift(newClient);

    window.saveAllToLocalStorage();
    window.syncAllClientSelects();
    window.renderClientTable();
    window.renderAnalyticsView();

    window.showToast(`個案 ${id} 已加入 CRM 庫並建立 AI 追蹤歷程！`, 'success');
    window.closeAddClientModal();
};

// ===== AI 多模態追蹤與診斷中心 (LINE OA / 語音 / Vision OCR) =====
function analyzeMultimodalText(text, sourceType = 'LINE OA 對話') {
    const clean = (text || '').trim();
    const detectedTags = [];
    let bodyLight = '🟢 身:綠 (狀態穩定)';
    let mindLight = '🟢 心:綠 (平靜穩定)';
    let recommendation = '維持日常保養與社區樂活茶席參與';

    const hasInsomnia = /睡|失眠|驚醒|醒|熬夜|晚睡/.test(clean);
    const hasStress = /壓力|焦慮|緊張|煩|累|頭痛|偏頭痛|低落|憂鬱/.test(clean);
    const hasPain = /肩頸|痠|酸|久坐|腰|背|肌肉|僵硬/.test(clean);
    const hasJoint = /膝|關節|無力|跌|退化|疲勞/.test(clean);
    const hasRecovery = /改善|好轉|放鬆|舒服|睡得很好|有精神/.test(clean);

    if (hasInsomnia) {
        bodyLight = '🔴 身:紅 (睡眠障礙)';
        detectedTags.push('#狀態:失眠困擾');
        recommendation = '528Hz 細胞修復與水晶缽睡眠放鬆工作坊';
    }
    if (hasStress) {
        mindLight = hasInsomnia ? '🔴 心:紅 (高壓焦慮)' : '🟡 心:黃 (焦慮過亢)';
        detectedTags.push('#狀態:焦慮不振');
        if (!hasInsomnia) recommendation = '一對一職場高壓排解與心理個案諮商';
    }
    if (hasPain) {
        if (bodyLight.includes('🟢')) bodyLight = '🟡 身:黃 (肩頸痠痛)';
        detectedTags.push('#生活:日常久坐');
        if (!hasInsomnia && !hasStress) recommendation = '溫熱艾草深層經絡調理與骨盆肌筋膜舒緩';
    }
    if (hasJoint) {
        bodyLight = '🔴 身:紅 (關節/體能警訊)';
        detectedTags.push('#狀態:體能退化');
        recommendation = '樂齡草本養生茶席與太極防跌肌力重塑班';
    }
    if (hasRecovery && !hasInsomnia && !hasStress && !hasJoint) {
        bodyLight = '🟢 身:綠 (恢復良好)';
        mindLight = '🟢 心:綠 (平靜穩定)';
        detectedTags.push('#處方成效佳');
        recommendation = '持續樂活草本茶席與日常維護追蹤';
    }

    if (detectedTags.length === 0) {
        bodyLight = '🟡 身:黃 (待追蹤觀察)';
        mindLight = '🟢 心:綠 (情緒平穩)';
        detectedTags.push('#日常關懷追蹤');
    }

    const result = {
        sourceType,
        text: clean,
        bodyLight,
        mindLight,
        tags: detectedTags,
        recommendation,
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
        chatHistory.innerHTML += `
            <div class="flex items-start space-x-2 animate-fadeIn">
                <div class="w-7 h-7 rounded-full bg-[#8C76A6] text-white flex items-center justify-center text-[10px] font-bold shrink-0">個案</div>
                <div class="bg-[#FAF8F5] p-3 rounded-2xl leading-relaxed text-[#3D3531] border border-[#F0EBE1]">${escapeHtml(msg)}</div>
            </div>
            <div class="flex items-start justify-end space-x-2 animate-fadeIn">
                <div class="bg-[#E8F5E9] p-3 rounded-2xl leading-relaxed text-[#2E7D32] border border-[#C8E6C9] max-w-[85%]">
                    🤖 AI 解析完成：判定 ${escapeHtml(res.bodyLight)} / ${escapeHtml(res.mindLight)}，建議處方「${escapeHtml(res.recommendation)}」。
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
        advEl.innerText = `標籤：${res.tags.join('、')}｜推薦：${res.recommendation}`;
    }

    if (input) input.value = '';
    window.showToast('已完成 LINE 對話語意分析，可點擊右上「儲存並寫入個案追蹤歷程」。', 'info');
};

let activeSpeechRecognition = null;
window.toggleVoiceRecording = function() {
    const btn = document.getElementById('voiceRecordBtn');
    const statusEl = document.getElementById('voiceRecordStatus');
    const transcriptEl = document.getElementById('voiceTranscriptText');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
        window.showToast('此瀏覽器未啟用原生語音辨識，您可直接點擊「範例1/2/3」或於下方輸入逐字稿測試！', 'warning', 4500);
        return;
    }

    if (activeSpeechRecognition) {
        activeSpeechRecognition.stop();
        activeSpeechRecognition = null;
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

        if (btn) btn.classList.add('ripple-button-active');
        if (statusEl) {
            statusEl.innerText = '🔴 錄音轉譯中...';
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
            if (btn) btn.classList.remove('ripple-button-active');
            if (statusEl) statusEl.innerText = '錄音中斷，可使用範例模擬';
            window.showToast('麥克風無法啟用，已為您保留下方臨床語音範例按鈕。', 'warning');
        };
        rec.onend = () => {
            activeSpeechRecognition = null;
            if (btn) btn.classList.remove('ripple-button-active');
        };
        rec.start();
    } catch (e) {
        window.showToast('無法啟動麥克風，請改用臨床語音範例或手動輸入逐字稿。', 'warning');
    }
};

window.simulateVoiceSample = function(sampleKey) {
    const samples = {
        insomnia: '個案口述：這兩週加班壓力大，半夜兩點經常驚醒後難以入睡，白天精神焦慮疲憊。',
        shoulder: '個案口述：每天在辦公室久坐超過九小時，肩頸肌肉僵硬痠痛，有時延伸到後腦緊繃。',
        recovery: '個案口述：參加完 528Hz 頌缽與花草茶席後，這週睡得很好，整個人放鬆很多很有精神。'
    };
    const text = samples[sampleKey] || samples.insomnia;
    const el = document.getElementById('voiceTranscriptText');
    if (el) el.value = text;

    const statusEl = document.getElementById('voiceRecordStatus');
    if (statusEl) {
        statusEl.innerText = '✅ 已載入臨床逐字稿';
        statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32]';
    }
    window.analyzeVoiceTranscript(text);
};

window.analyzeVoiceTranscript = function(text) {
    const box = document.getElementById('voiceNlpResult');
    if (!box) return;
    const clean = (text || '').trim();
    if (!clean) {
        box.innerHTML = '<p class="text-[#8C827A]">尚未進行語音分析，請點擊左側「開始錄音」或選擇臨床口述範例。</p>';
        return;
    }

    const res = analyzeMultimodalText(clean, '語音口述錄音');
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();

    box.innerHTML = `
        <div class="space-y-2.5 animate-fadeIn">
            <div class="flex flex-wrap gap-2">
                <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.bodyLight)}">${escapeHtml(res.bodyLight)}</span>
                <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.mindLight)}">${escapeHtml(res.mindLight)}</span>
            </div>
            <div>
                <span class="text-[#8C827A] block mb-1">擷取風險標籤：</span>
                <div class="flex flex-wrap gap-1">${res.tags.map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] rounded text-[11px] font-bold text-[#8C76A6]">${escapeHtml(t)}</span>`).join('')}</div>
            </div>
            <div class="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#C8E6C9] text-[#2E7D32] font-bold">
                推薦介入處方：${escapeHtml(res.recommendation)}
            </div>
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
    client.tags = client.tags || [];
    (diag.tags || []).forEach(t => {
        if (!client.tags.includes(t)) client.tags.push(t);
    });
    client.history = `[${diag.timestamp} ${diag.sourceType}] ${diag.text}\n➔ 判定: ${diag.bodyLight} / ${diag.mindLight}｜處方: ${diag.recommendation}\n` + (client.history || '');
    rebuildClientPrescription(client);

    window.saveAllToLocalStorage();
    window.renderClientTable();
    window.renderAnalyticsView();

    window.showToast(`已將【${diag.sourceType}】診斷結果寫入個案 ${client.id} 的完整追蹤歷程！`, 'success');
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
        reasonEl.innerText = `個案具有【${cTags.slice(0, 2).join('、') || '健康促進'}】特徵，與【${course.title}】處方高度對齊，轉介成效顯著！`;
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

// ===== LocalStorage 持久化保存、匯出備份與示範資料重置 =====
window.saveAllToLocalStorage = function() {
    try {
        localStorage.setItem('AI_CRM_CLIENTS', JSON.stringify(window.clientsData || []));
        localStorage.setItem('AI_CRM_ORDERS', JSON.stringify(window.REFERRAL_ORDERS || []));
        localStorage.setItem('AI_CRM_COURSES', JSON.stringify(window.COURSES_DATABASE || []));
        localStorage.setItem('AI_CRM_TENANTS', JSON.stringify(window.TENANTS_DATABASE || []));
        localStorage.setItem('AI_CRM_LOGS', JSON.stringify(window.MATCHING_LOGS || []));
        localStorage.setItem('AI_CRM_BROADCASTS', JSON.stringify(window.MESH_BROADCASTS || []));
        localStorage.setItem('AI_CRM_ANALYTICS_STATS', JSON.stringify(window.analyticsStats || { multimodalCount: 42, ocrCount: 15 }));
    } catch (e) {
        console.warn('LocalStorage 保存警告:', e);
    }
};

window.loadAllFromLocalStorage = function() {
    try {
        const savedClients = localStorage.getItem('AI_CRM_CLIENTS');
        if (savedClients) window.clientsData = JSON.parse(savedClients);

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

        const savedStats = localStorage.getItem('AI_CRM_ANALYTICS_STATS');
        if (savedStats) window.analyticsStats = JSON.parse(savedStats);
    } catch (e) {
        console.warn('LocalStorage 讀取警告:', e);
    }
};

window.syncWithGoogleSheet = function() {
    window.saveAllToLocalStorage();
    const count = (window.clientsData || []).length;
    const orderCount = (window.REFERRAL_ORDERS || []).length;
    const courseCount = (window.COURSES_DATABASE || []).length;
    window.showToast(`本地沙盒資料庫已即時備份完成！\n列管個案：${count} 位｜轉介工單：${orderCount} 筆｜課程：${courseCount} 門`, 'success', 4500);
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
});

// ===== 系統啟動初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    window.loadAllFromLocalStorage();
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
});
