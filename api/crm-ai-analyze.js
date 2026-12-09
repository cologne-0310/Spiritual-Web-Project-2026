// Vercel Serverless Function: 核心一真實 AI 多模態軟標籤與非醫療身心靈判讀引擎
// - 呼叫 Google Gemini Interactions API (gemini-3.5-flash-lite / gemini-4-hydrogen, store: false 零個資留存)
// - 支援 mode: 'text'（LINE OA 對話／15秒語音小卡）與 mode: 'image'（穿戴與生活紀錄圖卡）
// - 若未設定 GEMINI_API_KEY 或網路逾時，安全回傳 mode: 'local_fallback' 由前端規則無縫接手

const ALLOWED_ORIGINS = new Set([
    'https://crm.source31.com',
    'https://www.source31.com',
    'https://source31.com',
    'https://sajeev.source31.com'
]);

function setCorsHeaders(req, res) {
    const origin = String(req?.headers?.origin || '').trim().replace(/\/$/, '');
    if (ALLOWED_ORIGINS.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
    } else {
        res.setHeader('Access-Control-Allow-Origin', 'https://crm.source31.com');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function extractInteractionText(data) {
    if (data && typeof data.output_text === 'string' && data.output_text.trim()) {
        return data.output_text.trim();
    }
    if (data && Array.isArray(data.outputs) && data.outputs.length > 0) {
        const last = data.outputs[data.outputs.length - 1];
        if (last && typeof last.text === 'string' && last.text.trim()) return last.text.trim();
        if (last && Array.isArray(last.content)) {
            const joined = last.content
                .filter(c => c && c.type === 'text' && typeof c.text === 'string')
                .map(c => c.text)
                .join('\n')
                .trim();
            if (joined) return joined;
        }
    }
    if (data && Array.isArray(data.steps) && data.steps.length > 0) {
        for (let i = data.steps.length - 1; i >= 0; i--) {
            const st = data.steps[i];
            if (!st || !Array.isArray(st.content)) continue;
            const joined = st.content
                .filter(c => c && c.type === 'text' && typeof c.text === 'string')
                .map(c => c.text)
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

const NON_MEDICAL_FORBIDDEN = /處方|診斷|治療|療程|診所|病症|開藥|用藥|看診|門診|復健|心理諮商|憂鬱症|焦慮症|失眠症|高血壓|糖尿病/g;

function sanitizeNonMedicalText(str, fallback = '生活平衡追蹤與溫和身心靈陪伴') {
    const clean = String(str || '').replace(NON_MEDICAL_FORBIDDEN, '身心靈保養').trim();
    return clean || fallback;
}

function clampScore(val, def = 35) {
    const n = Number(val);
    if (!Number.isFinite(n)) return def;
    return Math.max(0, Math.min(100, Math.round(n)));
}

export default async function handler(req, res) {
    setCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
    }

    if (req.method === 'GET') {
        res.status(200).json({
            ok: true,
            geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
        });
        return;
    }

    if (req.method !== 'POST') {
        res.status(405).json({ ok: false, error: 'Method Not Allowed' });
        return;
    }

    const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
        res.status(200).json({
            ok: true,
            mode: 'local_fallback',
            reason: 'gemini_not_configured'
        });
        return;
    }

    let body = req.body;
    if (typeof body === 'string') {
        try {
            body = JSON.parse(body);
        } catch (_) {
            body = {};
        }
    }
    body = body || {};

    const mode = body.mode === 'image' ? 'image' : 'text';
    const textInput = String(body.text || '').trim().slice(0, 2000);
    const sourceType = String(body.sourceType || 'LINE OA 對話').trim().slice(0, 60);
    const rawBase64 = String(body.imageBase64 || '');
    const cleanBase64 = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const mimeType = String(body.mimeType || 'image/jpeg');

    if (mode === 'text' && !textInput) {
        res.status(400).json({ ok: false, error: '缺少分析文字內容' });
        return;
    }
    if (mode === 'image' && !cleanBase64) {
        res.status(400).json({ ok: false, error: '缺少圖卡影像資料' });
        return;
    }

    const systemPrompt = [
        '你是台灣「源點身心靈平衡中台」的去識別化非醫療生活語意分類引擎。',
        '【法規邊界（最高優先）】嚴守台灣《醫療法》《醫師法》《心理師法》非醫療邊界：絕對不可輸出「診斷、處方、治療、療程、病症、疾病、看診、門診、復健、心理諮商、憂鬱、焦慮症、失眠症、高血壓、血糖」等臨床醫療詞彙。',
        '請從健康活力、工作職涯、財富豐盛、愛情關係、家庭照護與靈性探索六大維度進行身心靈軟標籤分類：',
        '- 推薦標準軟標籤如：#狀態:夜眠淺眠、#狀態:心緒緊繃、#狀態:職場耗竭、#狀態:決策迷惘、#狀態:金錢壓力、#狀態:關係界線模糊、#狀態:長輩照護壓力、#生活:久坐僵硬、#生活:補水提醒、#興趣:陰瑜珈呼吸、#興趣:OH卡牌卡、#興趣:人類圖天賦、#興趣:茶道香道、#興趣:曼陀羅靜心、#興趣:園藝綠療、#興趣:頌缽靜心。',
        '- 若身體或心境負荷顯著過高，請給 `red`，並於 recommendation 優先寫出「暫停商業活動推薦，啟動外部專業休眠諮詢／長照 1966／安心專線 1925 資源轉介」。',
        '- emotions 的 nervousness（緊繃壓力）、sadness（情緒低潮）、anger（煩躁波動）與 risk_index（身心負荷指數）皆為 0~100 整數。',
        mode === 'image'
            ? '- 請從穿戴手環截圖或生活紀錄圖卡擷取 2~4 項非醫療日常指標（metrics: label/value/flag，例如休眠時數、每日步數、靜心分鐘數、補水打卡）。'
            : '- 請依輸入的生活感受、語音小卡欄位或對話精準分類。'
    ].join('\n');

    const inputParts = mode === 'image'
        ? [
            { type: 'text', text: `${systemPrompt}\n\n來源類型：${sourceType}\n補充文字：${textInput || '穿戴與生活紀錄圖卡解析'}` },
            { type: 'image', data: cleanBase64, mime_type: mimeType }
        ]
        : [
            { type: 'text', text: `${systemPrompt}\n\n來源類型：${sourceType}\n去識別化輸入內容：\n${textInput}` }
        ];

    const schemaProperties = {
        body_level: { type: 'string', enum: ['red', 'yellow', 'green'] },
        body_summary: { type: 'string' },
        mind_level: { type: 'string', enum: ['red', 'yellow', 'green'] },
        mind_summary: { type: 'string' },
        risk_index: { type: 'number' },
        emotions: {
            type: 'object',
            properties: {
                nervousness: { type: 'number' },
                sadness: { type: 'number' },
                anger: { type: 'number' }
            },
            required: ['nervousness', 'sadness', 'anger']
        },
        tags: { type: 'array', items: { type: 'string' } },
        recommendation: { type: 'string' },
        reasoning: { type: 'string' }
    };

    const requiredFields = [
        'body_level',
        'body_summary',
        'mind_level',
        'mind_summary',
        'risk_index',
        'emotions',
        'tags',
        'recommendation'
    ];

    if (mode === 'image') {
        schemaProperties.metrics = {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    label: { type: 'string' },
                    value: { type: 'string' },
                    flag: { type: 'string' }
                },
                required: ['label', 'value', 'flag']
            }
        };
        requiredFields.push('metrics');
    }

    const modelCandidates = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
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
                signal: AbortSignal.timeout(8500),
                body: JSON.stringify({
                    model: modelName,
                    store: false,
                    input: inputParts,
                    response_format: {
                        type: 'text',
                        mime_type: 'application/json',
                        schema: {
                            type: 'object',
                            properties: schemaProperties,
                            required: requiredFields
                        }
                    }
                })
            });

            if (!geminiRes.ok) {
                lastReason = `gemini_http_${geminiRes.status}`;
                continue;
            }

            const rawPayload = await geminiRes.json();
            const rawText = extractInteractionText(rawPayload);
            if (!rawText) {
                lastReason = 'gemini_empty_output';
                continue;
            }

            const parsed = parseJsonSafe(rawText);
            const emojiMap = { red: '🔴', yellow: '🟡', green: '🟢' };
            const bLevel = ['red', 'yellow', 'green'].includes(parsed.body_level) ? parsed.body_level : 'yellow';
            const mLevel = ['red', 'yellow', 'green'].includes(parsed.mind_level) ? parsed.mind_level : 'green';
            const tags = (Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : ['#日常關懷追蹤'])
                .slice(0, 5)
                .map(t => {
                    const cleanTag = sanitizeNonMedicalText(String(t || '').trim(), '#日常關懷追蹤');
                    return cleanTag.startsWith('#') ? cleanTag : `#${cleanTag}`;
                });

            const metrics = Array.isArray(parsed.metrics)
                ? parsed.metrics.slice(0, 5).map(m => ({
                    label: sanitizeNonMedicalText(m?.label, '日常生活指標'),
                    value: sanitizeNonMedicalText(m?.value, '已紀錄'),
                    flag: sanitizeNonMedicalText(m?.flag, '🟡 生活觀察')
                }))
                : undefined;

            res.status(200).json({
                ok: true,
                mode: 'gemini_ai',
                model: modelName,
                result: {
                    bodyLight: `${emojiMap[bLevel]} 身:${bLevel === 'red' ? '紅' : (bLevel === 'yellow' ? '黃' : '綠')} (${sanitizeNonMedicalText(parsed.body_summary, '作息觀察')})`,
                    mindLight: `${emojiMap[mLevel]} 心:${mLevel === 'red' ? '紅' : (mLevel === 'yellow' ? '黃' : '綠')} (${sanitizeNonMedicalText(parsed.mind_summary, '心境觀察')})`,
                    bodyLevel: bLevel,
                    mindLevel: mLevel,
                    riskIndex: clampScore(parsed.risk_index, 40),
                    emotions: {
                        nervousness: clampScore(parsed.emotions?.nervousness, 35),
                        sadness: clampScore(parsed.emotions?.sadness, 25),
                        anger: clampScore(parsed.emotions?.anger, 15)
                    },
                    tags,
                    recommendation: sanitizeNonMedicalText(parsed.recommendation, '建議搭配 432Hz 靜心音頻與社區陪伴活動'),
                    reasoning: sanitizeNonMedicalText(parsed.reasoning, '依非醫療生活語意特徵分類'),
                    metrics
                }
            });
            return;
        } catch (err) {
            lastReason = err?.name === 'TimeoutError' ? 'gemini_timeout' : 'gemini_parse_or_network_error';
        }
    }

    res.status(200).json({
        ok: true,
        mode: 'local_fallback',
        reason: lastReason
    });
}
