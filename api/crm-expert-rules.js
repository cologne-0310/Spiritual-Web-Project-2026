// Vercel Serverless Function: 解耦式專家對策資料庫 (Google Sheets CSV + Supabase Cache)
// 1. 支援從專家顧問團維護的 Google Sheets URL 轉成 CSV 即時拉取規則（免除前端 CORS 問題）
// 2. 若未提供 sheetUrl 或拉取失敗，降級讀取 Supabase public.crm_expert_rules 快取或內建標準規則

const SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';

const FALLBACK_EXPERT_RULES = [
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
    const idxTags = findCol(['match_tags', '觸發標籤', '軟標籤', 'tags']);
    const idxOil = findCol(['essential_oil', '五行精油對策', '精油', 'oil']);
    const idxSound = findCol(['sound_therapy', '音療對策', '音療', 'sound']);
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
        const communityAction = idxCommunity >= 0 ? (cols[idxCommunity] || '') : '';

        if (!essentialOil && !soundTherapy && !communityAction) continue;

        rules.push({
            rule_code: ruleCode,
            light_level: normalizeLightLevel(idxLight >= 0 ? cols[idxLight] : 'yellow'),
            match_tags: matchTags.length ? matchTags : ['身心靈保養'],
            essential_oil: essentialOil,
            sound_therapy: soundTherapy,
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
                if (mappedRules.length > 0) {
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
