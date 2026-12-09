// Vercel Serverless Function: 解耦式專家對策資料庫 (Google Sheets CSV + Supabase Cache)
// 1. 支援從專家顧問團維護的 Google Sheets URL 轉成 CSV 即時拉取規則（免除前端 CORS 問題）
// 2. 若未提供 sheetUrl 或拉取失敗，降級讀取 Supabase public.crm_expert_rules 快取或內建標準規則

const SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';

const FALLBACK_EXPERT_RULES = [
    {
        rule_code: 'R-RED-01',
        light_level: 'red',
        drive_focus: '健康',
        match_tags: ['夜眠淺眠', '心緒緊繃', '肌力需保養', '頭部緊繃疲勞'],
        essential_oil: '暫停常態體驗；僅供極低濃度真正薰衣草擴香安撫情緒',
        sound_therapy: '528Hz 深度靜心與平靜共振音頻（非醫療輔助）',
        body_practice: '暫停動態課程；僅作溫和坐姿腹式呼吸覺察',
        mind_spirit_practice: '專人溫和傾聽陪伴與情緒著陸引導',
        lifestyle_ritual: '保持環境安靜通風與溫熱白開水補充',
        community_action: '【紅燈深度關懷】鎖定商業推銷派單，優先提供特約合作專業／長照 1966 外部轉介協助',
        expert_author: '黃孔良博士 & 侯富霞 & 羅芝華'
    },
    {
        rule_code: 'R-RED-02',
        light_level: 'red',
        drive_focus: '心靈',
        match_tags: ['長期夜眠中斷', '深層低落', '高負荷疲憊'],
        essential_oil: '僅以乳香＋甜橙溫和吸聞安定心神（非醫療行為）',
        sound_therapy: '432Hz 極低音量柔和流水與單音頌缽安撫',
        body_practice: '避免過度拉筋；僅作雙手搓熱掌心敷眼放鬆',
        mind_spirit_practice: '情緒平安支持對話與安全界線確認',
        lifestyle_ritual: '邀請親友或家屬共同陪伴並放慢當週日程',
        community_action: '【紅燈深度關懷】停止推播體驗課，啟動關懷追蹤並協助對接安心專線 1925／社區支持中心',
        expert_author: '曾海英 & 侯富霞 & 黃孔良博士'
    },
    {
        rule_code: 'R-HLT-01',
        light_level: 'yellow',
        drive_focus: '健康',
        match_tags: ['夜眠淺眠', '作息偏晚', '睡眠節律紊亂'],
        essential_oil: '木行舒心解鬱精油（佛手柑＋真正薰衣草＋馬鬱蘭）睡前擴香',
        sound_therapy: '432Hz 安定節奏手盤與夜間靜心聲波',
        body_practice: '睡前 15 分鐘陰瑜珈還陽臥與 4-7-8 慢呼練習',
        mind_spirit_practice: '睡前感恩三件事與放下思緒書寫引導',
        lifestyle_ritual: '睡前 1 小時遠離藍光並品飲洋甘菊溫熱花草茶',
        community_action: '安排引導師電話關懷與晚間草本舒心茶飲線上共修',
        expert_author: '黃孔良博士 & 侯富霞'
    },
    {
        rule_code: 'R-HLT-02',
        light_level: 'yellow',
        drive_focus: '健康',
        match_tags: ['久坐僵硬', '肩頸緊繃', '運動後需舒緩'],
        essential_oil: '土金行溫熱艾草＋甜馬鬱蘭＋薑精油塗抹肩頸放鬆',
        sound_therapy: '432Hz 身心律動引導音頻與筋膜慢節拍',
        body_practice: '八段錦伸展、肩頸經絡拍打與椅子伸展操',
        mind_spirit_practice: '全身掃描身體覺察冥想（Body Scan）',
        lifestyle_ritual: '日常定時起身補水打卡與森林公園赤腳接地氣',
        community_action: '邀請參與低衝擊樂齡伸展班與早鳥伸展換工社群',
        expert_author: '黃孔良博士 & 羅芝華'
    },
    {
        rule_code: 'R-HLT-03',
        light_level: 'yellow',
        drive_focus: '健康',
        match_tags: ['氣力不足', '肌力需保養', '換季疲倦', '補水提醒'],
        essential_oil: '迷迭香＋檸檬＋葡萄柚晨間振奮嗅吸醒神',
        sound_therapy: '528Hz 活力太陽神經叢共振銅鑼浴',
        body_practice: '緩和太極雲手與核心溫和喚醒律動',
        mind_spirit_practice: '早晨生命能量呼吸意象冥想',
        lifestyle_ritual: '依二十四節氣順時飲食與早茶溫飲儀式',
        community_action: '加入社區日照肌力保養小組與時間銀行共餐互助',
        expert_author: '羅芝華 & 曾海英'
    },
    {
        rule_code: 'R-WRK-01',
        light_level: 'yellow',
        drive_focus: '工作',
        match_tags: ['職場耗竭', '職場步調緊湊', '思緒超載'],
        essential_oil: '歐薄荷＋迷迭香＋絲柏書桌空間擴香清腦',
        sound_therapy: '639Hz 專注Alpha波與清亮音叉共振',
        body_practice: '午休 5 分鐘頸椎伸展與肩膀畫圓釋放',
        mind_spirit_practice: '自由書寫情緒傾倒（Brain Dump）與正念停看聽',
        lifestyle_ritual: '桌面極簡斷捨離＋天然松木線香開工儀式',
        community_action: '引導參與職場減壓沙龍與下班心靈轉場讀書會',
        expert_author: '侯富霞 & 羅芝華'
    },
    {
        rule_code: 'R-WRK-02',
        light_level: 'yellow',
        drive_focus: '工作',
        match_tags: ['決策迷惘', '自我懷疑', '轉職十字路口'],
        essential_oil: '雪松＋乳香＋大西洋藍膠尤加利沉穩紮根擴香',
        sound_therapy: '432Hz 深海頌缽穩定頻率冥想',
        body_practice: '直立靜心行走（Walking Meditation）找回步伐',
        mind_spirit_practice: '人類圖天賦卡與職涯彩虹卡內在價值對話',
        lifestyle_ritual: '晨間手沖草本茶靜坐 10 分鐘開啟清晰直覺',
        community_action: '安排引導師一對一優勢梳理與職人故事茶聚',
        expert_author: '黃孔良博士 & 侯富霞'
    },
    {
        rule_code: 'R-WRK-03',
        light_level: 'yellow',
        drive_focus: '工作',
        match_tags: ['長期加班', '緊繃喘不過氣', '渴望自由時間'],
        essential_oil: '岩蘭草＋黑雲杉＋芳樟睡前大地紮根調香',
        sound_therapy: '528Hz 下班收心手盤與深層共振音浴',
        body_practice: '下班溫水足浴配小腿經絡柔捏伸展',
        mind_spirit_practice: '當日界線關機儀式與自我接納肯定句',
        lifestyle_ritual: '點燃鼠尾草空間噴霧做「下班切換儀式」',
        community_action: '引導參與週末無手機森林靜默半日行旅',
        expert_author: '羅芝華 & 侯富霞'
    },
    {
        rule_code: 'R-WLT-01',
        light_level: 'yellow',
        drive_focus: '財富',
        match_tags: ['金錢壓力', '豐盛信念卡關', '匱乏緊縮感'],
        essential_oil: '甜橙＋岩蘭草＋肉桂葉招福豐盛空間調香',
        sound_therapy: '528Hz 豐盛頻率與心輪開闊結晶缽共振',
        body_practice: '打開胸廓與骨盆律動舒展，釋放緊縮體態',
        mind_spirit_practice: '豐盛冥想與「每日微幸感恩帳本」信念重寫',
        lifestyle_ritual: '整理錢包與家居財位潔淨天然海鹽香氛儀式',
        community_action: '邀請參與女性財商心靈共學與時間銀行資源互換',
        expert_author: '侯富霞 & 羅芝華'
    },
    {
        rule_code: 'R-WLT-02',
        light_level: 'yellow',
        drive_focus: '財富',
        match_tags: ['創業孤軍奮戰', '資源待媒合', '價值迷惘'],
        essential_oil: '佛手柑＋廣藿香＋檀香穩定信念芳療',
        sound_therapy: '432Hz／741Hz 創意覺察音叉共振',
        body_practice: '雙人或團體流動舞動覺察，練習信任支持',
        mind_spirit_practice: '生命靈數／流年能量卡與合作價值觀檢視',
        lifestyle_ritual: '書房點燃白檀線香＋書寫季度願景板',
        community_action: '媒合進入 PowerTeam 跨業互助共創社群茶聚',
        expert_author: '曾海英 & 黃孔良博士'
    },
    {
        rule_code: 'R-LOV-01',
        light_level: 'yellow',
        drive_focus: '愛情',
        match_tags: ['感情失衡', '關係界線模糊', '自我委屈'],
        essential_oil: '大馬士革玫瑰＋天竺葵＋佛手柑心輪滋養芳療',
        sound_therapy: '639Hz 心輪柔和尼泊爾頌缽與暖心哼鳴',
        body_practice: '雙臂自我擁抱蝴蝶拍搭配慢速胸腔呼吸',
        mind_spirit_practice: 'OH 卡關係投影覺察與非暴力溝通感受梳理',
        lifestyle_ritual: '為自己泡一壺玫瑰洛神花茶並寫一封欣賞信',
        community_action: '鼓勵參與非暴力溝通工作坊與同儕溫柔傾聽圈',
        expert_author: '侯富霞 & 羅芝華'
    },
    {
        rule_code: 'R-LOV-02',
        light_level: 'yellow',
        drive_focus: '愛情',
        match_tags: ['孤獨感', '渴望同儕陪伴', '社交退縮'],
        essential_oil: '紅橘＋伊蘭＋安息香溫暖包覆複方精油',
        sound_therapy: '432Hz 溫暖大提琴聲景與手盤圍圈合奏',
        body_practice: '圓圈溫和肢體律動與目光微笑覺察練習',
        mind_spirit_practice: '巴赫花精情緒覺察卡與內在小孩溫柔對話',
        lifestyle_ritual: '每週五午後天然燭光＋花草茶自我陪伴時刻',
        community_action: '引導加入社區共食花草茶席與友善志工行列',
        expert_author: '羅芝華 & 侯富霞'
    },
    {
        rule_code: 'R-FAM-01',
        light_level: 'yellow',
        drive_focus: '家庭',
        match_tags: ['親子教養緊繃', '家務喘息需求', '長輩照護壓力'],
        essential_oil: '洋甘菊＋真正薰衣草＋快樂鼠尾草居家平安薰香',
        sound_therapy: '432Hz 家庭和諧共鳴音頻與睡前靜心鐘',
        body_practice: '10 分鐘肩背互助拍打與親子同樂伸展',
        mind_spirit_practice: '家庭系統排序覺察與「三層感謝對話卡」',
        lifestyle_ritual: '全家共泡台灣高山茶＋分享當日快樂瞬間',
        community_action: '對接時間銀行喘息時數換工與家庭照顧者支持茶會',
        expert_author: '曾海英 & 羅芝華'
    },
    {
        rule_code: 'R-FAM-02',
        light_level: 'yellow',
        drive_focus: '家庭',
        match_tags: ['代間溝通卡點', '照顧疲倦', '生活空間雜亂'],
        essential_oil: '檸檬香茅＋茶樹＋台灣檜木居家淨化空間噴霧',
        sound_therapy: '528Hz 清明淨化銅鑼與森林鳥鳴靜心音檔',
        body_practice: '居家收納結合覺察式慢動作伸展',
        mind_spirit_practice: '家族祝福書寫與界線寬容正念冥想',
        lifestyle_ritual: '全家共同斷捨離 1 處角落＋插一瓶鮮花轉換氣場',
        community_action: '邀請參與居家綠化園藝共學與長幼共融手作坊',
        expert_author: '黃孔良博士 & 侯富霞'
    },
    {
        rule_code: 'R-SPI-01',
        light_level: 'green',
        drive_focus: '心靈',
        match_tags: ['規律運動', '手盤音頻', '正念靜心', '靈性探索'],
        essential_oil: '白鼠尾草＋乳香＋檀香冥想空間靜心薰香',
        sound_therapy: '432Hz／528Hz 自我脈輪七音階頌缽深度共振',
        body_practice: '流動陰陽瑜珈與丹田呼吸循環練習',
        mind_spirit_practice: '脈輪靜心冥想、曼陀羅著色與書法禪繞畫覺察',
        lifestyle_ritual: '二十四節氣靜默茶道與天然香道手作儀式',
        community_action: '培訓成為社區正念茶席帶動者與時間銀行靈性志工',
        expert_author: '黃孔良博士 & 羅芝華'
    },
    {
        rule_code: 'R-SPI-02',
        light_level: 'green',
        drive_focus: '心靈',
        match_tags: ['花草茶席', '園藝綠療', '天賦探索', '體驗回饋佳'],
        essential_oil: '薄荷＋甜橙＋迷迭香活力自然系精油',
        sound_therapy: '432Hz 自然森林水聲與現場手盤合奏',
        body_practice: '戶外森林正念行走與八段錦日出律動',
        mind_spirit_practice: '人類圖／星座性格流年深度自我探索讀書會',
        lifestyle_ritual: '香草盆栽照料、手捏艾草香塔與季節花茶拼配',
        community_action: '擔任新生歡迎夥伴與社區綠療園藝志工組長',
        expert_author: '羅芝華 & 侯富霞'
    },
    {
        rule_code: 'R-SPI-03',
        light_level: 'green',
        drive_focus: '工作',
        match_tags: ['身心穩定', '跨界助人意願', '領導力共創'],
        essential_oil: '佛手柑＋雪松＋月桂葉自信清明調香',
        sound_therapy: '528Hz／963Hz 團體靜心水晶缽和諧頻率',
        body_practice: '立姿伸展與領導力穩態呼吸調頻',
        mind_spirit_practice: '個人願景靜心冥想與高階 OH 卡引導對話',
        lifestyle_ritual: '高階節氣茶道雅集與身心靈品牌沙龍主持',
        community_action: '進入認證引導師進修班，參與跨據點 PowerTeam 協作分潤',
        expert_author: '曾海英 & 黃孔良博士'
    },
    {
        rule_code: 'R-DEFAULT',
        light_level: 'yellow',
        drive_focus: '健康',
        match_tags: ['身心靈保養', '日常關懷追蹤', '日常覺察'],
        essential_oil: '依五核心弱項搭配天然植萃芳香保養（真正薰衣草／甜橙）',
        sound_therapy: '432Hz 輕度音頻平衡與睡前放鬆引導',
        body_practice: '每日 10 分鐘溫和腹式呼吸與肩頸伸展打卡',
        mind_spirit_practice: '每週五分鐘正念自我檢視與情緒色卡記錄',
        lifestyle_ritual: '每日固定一杯溫開水或天然無咖啡因草本茶',
        community_action: '建立社區互助連結並每兩週追蹤一次生活自評小卡',
        expert_author: 'SITI 專家顧問團'
    }
];

function setCorsHeaders(req, res) {
    const origin = req.headers.origin || '';
    const allowedOrigins = [
        'https://crm.source31.com',
        'https://www.source31.com',
        'https://source31.com'
    ];
    if (allowedOrigins.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
    } else {
        res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Cache-Control', 'no-store');
}

function normalizeGoogleSheetCsvUrl(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    if (!/^https:\/\//i.test(trimmed)) return '';

    const isGoogleSheets = /^https:\/\/docs\.google\.com\/spreadsheets\//i.test(trimmed);
    if (!isGoogleSheets) {
        return trimmed;
    }

    if (trimmed.includes('format=csv') || trimmed.includes('tqx=out:csv')) {
        return trimmed;
    }

    const idMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
    if (!idMatch) return trimmed;
    const sheetId = idMatch[1];
    const gidMatch = trimmed.match(/[?#&]gid=(\d+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
}

function parseCsvRows(csvText) {
    const clean = String(csvText || '').replace(/^\uFEFF/, '');
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < clean.length; i++) {
        const ch = clean[i];
        const next = clean[i + 1];

        if (inQuotes) {
            if (ch === '"' && next === '"') {
                currentField += '"';
                i++;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                currentField += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                currentRow.push(currentField.trim());
                currentField = '';
            } else if (ch === '\r' && next === '\n') {
                currentRow.push(currentField.trim());
                if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
                currentRow = [];
                currentField = '';
                i++;
            } else if (ch === '\n' || ch === '\r') {
                currentRow.push(currentField.trim());
                if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
                currentRow = [];
                currentField = '';
            } else {
                currentField += ch;
            }
        }
    }

    if (currentField !== '' || currentRow.length > 0) {
        currentRow.push(currentField.trim());
        if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
    }

    return rows;
}

function normalizeLightLevel(val) {
    const s = String(val || '').toLowerCase();
    if (s.includes('red') || s.includes('紅')) return 'red';
    if (s.includes('green') || s.includes('綠')) return 'green';
    return 'yellow';
}

function mapCsvRowsToRules(rows, sourceUrl) {
    if (!Array.isArray(rows) || rows.length < 2) return [];
    const headers = rows[0].map(h => h.trim().toLowerCase());

    const findCol = (candidates) => headers.findIndex(h => candidates.some(c => h === c || h.includes(c)));

    const idxCode = findCol(['rule_code', '規則代碼', '代碼', 'code']);
    const idxLight = findCol(['light_level', '燈號', 'light', '三色燈號']);
    const idxDrive = findCol(['drive_focus', '五驅動', '驅動', 'drive']);
    const idxTags = findCol(['match_tags', '觸發標籤', '軟標籤', 'tags']);
    const idxOil = findCol(['essential_oil', '五行精油對策', '精油', 'oil']);
    const idxSound = findCol(['sound_therapy', '音療對策', '音療', 'sound']);
    const idxBody = findCol(['body_practice', '身體覺察', 'body']);
    const idxMindSpirit = findCol(['mind_spirit_practice', '心靈覺察', '靈性探索', 'mind_spirit']);
    const idxLifestyle = findCol(['lifestyle_ritual', '場域儀式', '生活儀式', 'lifestyle']);
    const idxCommunity = findCol(['community_action', '社區活動對策', '社區', '時間銀行', 'community']);
    const idxAuthor = findCol(['expert_author', '維護專家', '專家', 'author']);

    const rules = [];
    for (let r = 1; r < rows.length; r++) {
        const cols = rows[r];
        const ruleCode = (idxCode >= 0 ? cols[idxCode] : '') || `SHEET-R${String(r).padStart(2, '0')}`;
        const rawTags = (idxTags >= 0 ? cols[idxTags] : '') || '';
        const matchTags = rawTags
            .split(/[,，、;；|]/)
            .map(t => t.trim().replace(/^#/, ''))
            .filter(Boolean);

        const essentialOil = idxOil >= 0 ? (cols[idxOil] || '') : '';
        const soundTherapy = idxSound >= 0 ? (cols[idxSound] || '') : '';
        const bodyPractice = idxBody >= 0 ? (cols[idxBody] || '') : '';
        const mindSpiritPractice = idxMindSpirit >= 0 ? (cols[idxMindSpirit] || '') : '';
        const lifestyleRitual = idxLifestyle >= 0 ? (cols[idxLifestyle] || '') : '';
        const communityAction = idxCommunity >= 0 ? (cols[idxCommunity] || '') : '';

        if (!essentialOil && !soundTherapy && !bodyPractice && !mindSpiritPractice && !lifestyleRitual && !communityAction) continue;

        rules.push({
            rule_code: ruleCode,
            light_level: normalizeLightLevel(idxLight >= 0 ? cols[idxLight] : 'yellow'),
            drive_focus: (idxDrive >= 0 ? cols[idxDrive] : '') || '健康',
            match_tags: matchTags.length ? matchTags : ['身心靈保養'],
            essential_oil: essentialOil,
            sound_therapy: soundTherapy,
            body_practice: bodyPractice,
            mind_spirit_practice: mindSpiritPractice,
            lifestyle_ritual: lifestyleRitual,
            community_action: communityAction,
            expert_author: (idxAuthor >= 0 ? cols[idxAuthor] : '') || 'Google Sheets 專家團隊',
            sheet_source_url: sourceUrl || null
        });
    }
    return rules;
}

async function fetchSupabaseRulesCache() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/crm_expert_rules?select=*&order=rule_code.asc`, {
        method: 'GET',
        headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
        }
    });
    if (!res.ok) {
        throw new Error(`Supabase cache HTTP ${res.status}`);
    }
    const rows = await res.json();
    return Array.isArray(rows) ? rows : [];
}

export default async function handler(req, res) {
    setCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
    }

    if (req.method !== 'GET') {
        res.status(405).json({ error: 'Method Not Allowed' });
        return;
    }

    const manualSheetUrl = Boolean(req.query && req.query.sheetUrl);
    const rawSheetUrl = (req.query && req.query.sheetUrl) || process.env.CRM_EXPERT_SHEET_CSV_URL || '';
    const csvUrl = normalizeGoogleSheetCsvUrl(rawSheetUrl);
    const syncedAt = new Date().toISOString();

    if (csvUrl) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 8000);
            const sheetRes = await fetch(csvUrl, {
                method: 'GET',
                signal: controller.signal,
                headers: { Accept: 'text/csv,text/plain,*/*' }
            });
            clearTimeout(timer);

            if (sheetRes.ok) {
                const csvText = await sheetRes.text();
                const parsedRows = parseCsvRows(csvText);
                const mappedRules = mapCsvRowsToRules(parsedRows, csvUrl);
                const hasHolisticDimensions = mappedRules.some(r =>
                    r.body_practice || r.mind_spirit_practice || r.lifestyle_ritual
                );
                const isLegacyEnvSheet = !manualSheetUrl && mappedRules.length > 0 && mappedRules.length < 12 && !hasHolisticDimensions;

                if (mappedRules.length > 0 && !isLegacyEnvSheet) {
                    res.status(200).json({
                        source: 'google_sheets',
                        sheetUrl: csvUrl,
                        syncedAt,
                        count: mappedRules.length,
                        rules: mappedRules
                    });
                    return;
                }
            }
        } catch (err) {
            console.warn('Google Sheets CSV 讀取失敗，改用 Supabase 快取:', err && err.message ? err.message : err);
        }
    }

    try {
        const cached = await fetchSupabaseRulesCache();
        if (cached.length > 0) {
            res.status(200).json({
                source: 'supabase_cache',
                sheetUrl: csvUrl || null,
                syncedAt,
                count: cached.length,
                rules: cached
            });
            return;
        }
    } catch (err) {
        console.warn('Supabase crm_expert_rules 讀取失敗，改用內建備援規則:', err && err.message ? err.message : err);
    }

    res.status(200).json({
        source: 'fallback',
        sheetUrl: csvUrl || null,
        syncedAt,
        count: FALLBACK_EXPERT_RULES.length,
        rules: FALLBACK_EXPERT_RULES
    });
}
