// Vercel Serverless Function: 管理員 DM 圖片重點文字擷取 API
// 1. 先驗證請求者必須為已登入之授權管理員（Supabase JWT）
// 2. 支援 Vercel 環境變數 GEMINI_API_KEY 或由後台帶入的 x-gemini-api-key Header
// 3. 若皆未設定，回傳 mode: 'ocr_fallback' 由瀏覽器端強化版繁中 OCR 接手

const SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';
const ADMIN_EMAILS = ['coolruy@gmail.com', 'sourcehealth31@gmail.com'];

const ALLOWED_CATEGORIES = [
    'AI 與科技應用',
    '音樂與身心律動',
    '書藝靜心與美學',
    '芳療與生活手作',
    '身體理療與精油',
    '音療與能量療癒',
    '命理諮詢與心靈療癒'
];

const DEFAULT_REGIONS = [
    '台北',
    '新北',
    '桃園',
    '中壢',
    '新竹',
    '台中',
    '線上課程'
];

async function verifyAdminToken(authHeader) {
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    try {
        const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
            method: 'GET',
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: authHeader
            }
        });
        if (!res.ok) return null;
        const user = await res.json();
        const email = String(user && user.email ? user.email : '').trim().toLowerCase();
        return ADMIN_EMAILS.includes(email) ? email : null;
    } catch (_) {
        return null;
    }
}

async function verifyInstructorCode(code) {
    const cleanCode = String(code || '').trim();
    if (!cleanCode) return false;
    try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/verify_instructor_invite`, {
            method: 'POST',
            headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ p_code: cleanCode })
        });
        if (!res.ok) return false;
        const data = await res.json();
        return Boolean(data && data.valid === true);
    } catch (_) {
        return false;
    }
}

function extractInteractionText(data) {
    if (data && typeof data.output_text === 'string' && data.output_text.trim()) {
        return data.output_text.trim();
    }

    if (data && Array.isArray(data.steps) && data.steps.length > 0) {
        const reversedSteps = [...data.steps].reverse();
        const orderedSteps = [
            ...reversedSteps.filter(step => step && step.type === 'model_output'),
            ...reversedSteps.filter(step => step && step.type !== 'model_output')
        ];
        for (const step of orderedSteps) {
            if (!step || !Array.isArray(step.content)) continue;
            const joined = step.content
                .filter(item => item && item.type === 'text' && typeof item.text === 'string')
                .map(item => item.text)
                .join('\n')
                .trim();
            if (joined) return joined;
        }
    }

    if (data && Array.isArray(data.outputs) && data.outputs.length > 0) {
        const lastOutput = data.outputs[data.outputs.length - 1];
        if (lastOutput && typeof lastOutput.text === 'string' && lastOutput.text.trim()) {
            return lastOutput.text.trim();
        }
        if (lastOutput && Array.isArray(lastOutput.content)) {
            const joined = lastOutput.content
                .filter(item => item && item.type === 'text' && typeof item.text === 'string')
                .map(item => item.text)
                .join('\n')
                .trim();
            if (joined) return joined;
        }
    }

    return '';
}

function parseJsonSafe(rawText) {
    const cleaned = String(rawText || '')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
    return JSON.parse(cleaned);
}

export { extractInteractionText, parseJsonSafe };

export default async function handler(req, res) {
    if (req.method === 'GET') {
        return res.status(200).json({
            ok: true,
            serverGeminiConfigured: Boolean(process.env.GEMINI_API_KEY)
        });
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    const adminEmail = await verifyAdminToken(req.headers.authorization || '');
    const isInstructor = !adminEmail && await verifyInstructorCode(req.headers['x-instructor-code'] || '');
    if (!adminEmail && !isInstructor) {
        return res.status(401).json({ ok: false, error: 'Unauthorized: 僅限管理員或授權講師呼叫' });
    }

    const apiKey = process.env.GEMINI_API_KEY || String(req.headers['x-gemini-api-key'] || '').trim();
    if (!apiKey) {
        return res.status(200).json({
            ok: true,
            mode: 'ocr_fallback',
            reason: 'gemini_not_configured'
        });
    }

    const body = req.body || {};
    const rawBase64 = String(body.imageBase64 || '');
    const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const mimeType = String(body.mimeType || 'image/jpeg');
    const catalogMode = ['services', 'events'].includes(body.catalogMode) ? body.catalogMode : 'courses';

    if (!cleanBase64) {
        return res.status(400).json({ ok: false, error: '缺少圖片內容' });
    }

    const customCategories = Array.isArray(body.categories)
        ? body.categories.filter(c => c && typeof c.name === 'string' && c.name.trim())
        : [];
    const allowedCategoryNames = customCategories.length > 0
        ? [...new Set(customCategories.map(c => c.name.trim()))]
        : ALLOWED_CATEGORIES;

    const customRegions = Array.isArray(body.regions)
        ? body.regions.map(r => (typeof r === 'string' ? r : r && r.name)).filter(r => typeof r === 'string' && r.trim())
        : [];
    const allowedRegionNames = customRegions.length > 0
        ? [...new Set(customRegions.map(r => r.trim()))]
        : DEFAULT_REGIONS;

    const courseNames = customCategories.filter(c => !c.section || c.section === 'courses').map(c => c.name.trim());
    const serviceNames = customCategories.filter(c => c.section === 'services').map(c => c.name.trim());
    const eventNames = customCategories.filter(c => c.section === 'events').map(c => c.name.trim());

    let defaultCategoryHint = `目前上傳者在「多元課程」頁，請優先從（${courseNames.join('、') || 'AI 與科技應用、音樂與身心律動、書藝靜心與美學、芳療與生活手作'}）中擇一；若顯然是療癒諮詢或交流會也可選對應分類。`;
    if (catalogMode === 'services') {
        defaultCategoryHint = `目前上傳者在「療癒服務」頁，請優先從（${serviceNames.join('、') || '身體理療與精油、音療與能量療癒、命理諮詢與心靈療癒'}）之中挑選最適合的分類。`;
    } else if (catalogMode === 'events') {
        defaultCategoryHint = `目前上傳者在「交流會活動」頁，請優先從（${eventNames.join('、') || '政府補助與推廣交流會、工作坊交流會與分享會'}）之中挑選最適合的分類。`;
    }

    const promptText = [
        '你是台灣「源點身&心靈工作坊」的專業文字編輯與課程上架助理，請精準閱讀這張繁體中文宣傳 DM 海報上的所有視覺文字，不要產生錯別字，並整理為上架所需的結構化欄位。',
        defaultCategoryHint,
        `區域選項（請從中擇一）：${allowedRegionNames.join('、')}。`,
        '嚴格規則：',
        '1. 逐字核對標題、講師姓名（instructor_name，若海報未寫請填空字串）、上課時長／堂數、日期時間、早鳥／單堂／套組金額與上課地址，絕對不要把電話或西元年當成價格。',
        '2. region 請依海報上的上課／服務地點地址判斷（例如中壢區→「中壢」、桃園市其他區→「桃園」、新北市→「新北」、台北市→「台北」、線上／Zoom／Google Meet→「線上課程」）；若完全看不出地點請將 region 填入 "台北" 並把 "region" 放入 uncertain_fields。',
        '3. 若 DM 上找不到明確價格，price 填 0，並把 "price" 放入 uncertain_fields；其他海報未明寫或模糊不確定的欄位請放入 uncertain_fields（可選："title","category","region","duration","tag","description","price"）。',
        '4. tag 請給一個 2～8 字的精準特色標籤（不要和 title 完全一樣），例如「痛點撥筋」、「八字能量諮詢」、「AI 實作」、「早鳥優惠」。',
        '5. description 請寫 80～160 字流暢繁體中文重點介紹（涵蓋適合對象、內容亮點、講師與時間備註）。',
        '6. raw_text 請忠實輸出海報上的完整繁體中文重點原文段落。'
    ].join('\n');

    const modelCandidates = [...new Set([
        process.env.GEMINI_MODEL || '',
        'gemini-3.5-flash-lite',
        'gemini-3.8-flash'
    ].filter(Boolean))];

    let lastReason = 'gemini_request_failed';
    for (const modelName of modelCandidates) {
        try {
            const geminiRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
                method: 'POST',
                headers: {
                    'x-goog-api-key': apiKey,
                    'Content-Type': 'application/json',
                    'Api-Revision': '2026-05-20'
                },
                signal: AbortSignal.timeout(9000),
                body: JSON.stringify({
                    model: modelName,
                    input: [
                        { type: 'text', text: promptText },
                        { type: 'image', data: cleanBase64, mime_type: mimeType }
                    ],
                    response_format: {
                        type: 'text',
                        mime_type: 'application/json',
                        schema: {
                            type: 'object',
                            properties: {
                                title: { type: 'string' },
                                category: { type: 'string', enum: allowedCategoryNames },
                                region: { type: 'string', enum: allowedRegionNames },
                                instructor_name: { type: 'string' },
                                duration: { type: 'string' },
                                tag: { type: 'string' },
                                description: { type: 'string' },
                                options: {
                                    type: 'array',
                                    items: {
                                        type: 'object',
                                        properties: {
                                            label: { type: 'string' },
                                            price: { type: 'number' }
                                        },
                                        required: ['label', 'price']
                                    }
                                },
                                raw_text: { type: 'string' },
                                uncertain_fields: {
                                    type: 'array',
                                    items: { type: 'string' }
                                }
                            },
                            required: ['title', 'category', 'description', 'options', 'uncertain_fields']
                        }
                    }
                })
            });

            if (!geminiRes.ok) {
                const errTxt = await geminiRes.text();
                lastReason = `gemini_http_${geminiRes.status}: ${errTxt.slice(0, 120)}`;
                continue;
            }

            const data = await geminiRes.json();
            const textOut = extractInteractionText(data);
            if (!textOut) {
                lastReason = 'gemini_empty_text_response';
                continue;
            }
            const extracted = parseJsonSafe(textOut);
            return res.status(200).json({ ok: true, mode: 'gemini', model: modelName, extracted });
        } catch (err) {
            lastReason = err.message;
        }
    }

    return res.status(200).json({
        ok: true,
        mode: 'ocr_fallback',
        reason: lastReason
    });
}
