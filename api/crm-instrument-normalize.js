// Vercel Serverless Function: UWMS v1.0 多儀器報告共通標準化轉譯 API
// - 支援任意檢測儀器（HRV 自律神經 / 十二經絡 / 3D MRA / 穿戴 / 自訂儀器）之圖片或文字/CSV 數據
// - 呼叫 Google Gemini Interactions API (store: false 零留存) 轉譯為 D1~D6 (0~100) 共通標準分
// - 自動剝離個資 (Zero-PII) 並執行非醫療用語淨化；未設定 GEMINI_API_KEY 或逾時則安全回傳 local_fallback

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

const NON_MEDICAL_FORBIDDEN = /處方|診斷|治療|療程|診所|病症|開藥|用藥|看診|門診|復健|心理諮商|憂鬱症|焦慮症|失眠症|高血壓|糖尿病|治癒|療效|病患/g;

function sanitizeNonMedicalText(str, fallback = '生活平衡追蹤與溫和身心靈陪伴') {
    const clean = String(str || '').replace(NON_MEDICAL_FORBIDDEN, '身心靈保養').trim();
    return clean || fallback;
}

function stripPiiText(str) {
    return String(str || '')
        .replace(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/g, '[已遮蔽電話]')
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[已遮蔽信箱]')
        .replace(/\b[A-Z][12]\d{8}\b/g, '[已遮蔽證號]')
        .trim();
}

function clampNullableScore(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    if (!Number.isFinite(n)) return null;
    return Math.max(0, Math.min(100, Math.round(n)));
}

function clampScore(val, def = 55) {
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
            standard: 'UWMS-v1.0',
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
        res.status(200).json({ ok: true, mode: 'local_fallback', reason: 'missing_gemini_api_key' });
        return;
    }

    let body = req.body;
    if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (_) { body = {}; }
    }
    body = body || {};

    const instrumentCode = String(body.instrumentCode || 'CUSTOM').trim().slice(0, 32).toUpperCase();
    const instrumentName = sanitizeNonMedicalText(body.instrumentName || instrumentCode, instrumentCode);
    const rawText = stripPiiText(body.rawText || '').slice(0, 4000);
    const imageBase64 = String(body.imageBase64 || '').trim();
    const mimeType = String(body.mimeType || 'image/jpeg').trim();

    if (!rawText && !imageBase64) {
        res.status(400).json({ ok: false, error: 'Missing rawText or imageBase64' });
        return;
    }

    const promptText = [
        '你是「一點路 (Source 31)」非醫療身心靈平衡中台的 UWMS v1.0 共通標準化轉譯引擎。',
        '請忽略報告圖片或文字中任何個人姓名、生日、電話、證號，絕對不要輸出個人識別資料。',
        '嚴格禁止使用醫療診斷、療效或病名用語；一律轉譯為非醫療生活化身心靈平衡指標。',
        `儀器代碼：${instrumentCode}；儀器名稱：${instrumentName}。`,
        '請將輸入的檢測數據或圖表轉譯為 UWMS v1.0 六大共通維度（0~100 整數，分數越高代表越平衡；若該儀器未涵蓋該維度則回傳 null）：',
        '- d1_relaxation：D1 自主節奏與放鬆力（如 HRV 副交感、SDNN、夜間休眠）',
        '- d2_meridian_flow：D2 氣場循環與經絡平衡（如經絡左右比、表裡比、MRA 循環流）',
        '- d3_vitality：D3 身心活力與續航力（如總能量 TP、體能平均、活力指數）',
        '- d4_emotion_stability：D4 情緒張力與心境穩定（如壓力指數反向分、心包/肝經、心情量表）',
        '- d5_mindfulness：D5 內在覺察與專注節律（如靜心穩定、神經覺察指標）',
        '- d6_overall_score：D6 綜合平衡總分（必填 0~100 整數）',
        '燈號規則：70~100=green，45~69=yellow，0~44=red。',
        '方向規則：hyper（偏亢緊繃）/ balanced（均衡）/ hypo（偏弱耗竭）。',
        rawText ? `原始數據／說明：\n${rawText}` : '請直接解析附加之檢測報告圖片。'
    ].join('\n');

    const inputParts = [{ type: 'text', text: promptText }];
    if (imageBase64) {
        const cleanData = imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
        inputParts.push({
            type: 'image',
            data: cleanData,
            mime_type: /^image\/(jpeg|png|webp)$/.test(mimeType) ? mimeType : 'image/jpeg'
        });
    }

    const schema = {
        type: 'object',
        properties: {
            d1_relaxation: { type: ['integer', 'null'] },
            d2_meridian_flow: { type: ['integer', 'null'] },
            d3_vitality: { type: ['integer', 'null'] },
            d4_emotion_stability: { type: ['integer', 'null'] },
            d5_mindfulness: { type: ['integer', 'null'] },
            d6_overall_score: { type: 'integer' },
            overall_light: { type: 'string', enum: ['green', 'yellow', 'red'] },
            direction_flag: { type: 'string', enum: ['hyper', 'balanced', 'hypo'] },
            raw_metrics: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        label: { type: 'string' },
                        value: { type: 'string' },
                        unit: { type: 'string' },
                        flag: { type: 'string' }
                    },
                    required: ['label', 'value', 'unit', 'flag']
                }
            },
            tags: { type: 'array', items: { type: 'string' } },
            ai_summary: { type: 'string' },
            recommendation: { type: 'string' }
        },
        required: ['d6_overall_score', 'overall_light', 'direction_flag', 'raw_metrics', 'tags', 'ai_summary', 'recommendation']
    };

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
                signal: AbortSignal.timeout(9000),
                body: JSON.stringify({
                    model: modelName,
                    store: false,
                    input: inputParts,
                    response_format: {
                        type: 'text',
                        mime_type: 'application/json',
                        schema
                    }
                })
            });

            if (!geminiRes.ok) {
                lastReason = `gemini_http_${geminiRes.status}`;
                continue;
            }

            const rawPayload = await geminiRes.json();
            const outText = extractInteractionText(rawPayload);
            if (!outText) {
                lastReason = 'gemini_empty_output';
                continue;
            }

            const parsed = parseJsonSafe(outText);
            const d6 = clampScore(parsed.d6_overall_score, 55);
            const light = d6 >= 70 ? 'green' : (d6 >= 45 ? 'yellow' : 'red');
            const dir = ['hyper', 'balanced', 'hypo'].includes(parsed.direction_flag) ? parsed.direction_flag : 'balanced';

            const metrics = Array.isArray(parsed.raw_metrics)
                ? parsed.raw_metrics.slice(0, 8).map(m => ({
                    label: stripPiiText(sanitizeNonMedicalText(m?.label, '指標')),
                    value: stripPiiText(sanitizeNonMedicalText(m?.value, '—')),
                    unit: stripPiiText(String(m?.unit || '').trim()),
                    flag: stripPiiText(sanitizeNonMedicalText(m?.flag, '🟡 觀察'))
                }))
                : [];

            const tags = (Array.isArray(parsed.tags) && parsed.tags.length > 0 ? parsed.tags : ['#UWMS標準化', '#身心平衡追蹤'])
                .slice(0, 5)
                .map(t => {
                    const cleanTag = stripPiiText(sanitizeNonMedicalText(String(t || '').trim(), '#身心平衡追蹤'));
                    return cleanTag.startsWith('#') ? cleanTag : `#${cleanTag}`;
                });

            res.status(200).json({
                ok: true,
                mode: 'gemini_ai',
                model: modelName,
                standard: 'UWMS-v1.0',
                result: {
                    d1_relaxation: clampNullableScore(parsed.d1_relaxation),
                    d2_meridian_flow: clampNullableScore(parsed.d2_meridian_flow),
                    d3_vitality: clampNullableScore(parsed.d3_vitality),
                    d4_emotion_stability: clampNullableScore(parsed.d4_emotion_stability),
                    d5_mindfulness: clampNullableScore(parsed.d5_mindfulness),
                    d6_overall_score: d6,
                    overall_light: light,
                    direction_flag: dir,
                    raw_metrics: metrics,
                    tags,
                    ai_summary: stripPiiText(sanitizeNonMedicalText(parsed.ai_summary, '已完成非醫療生活化標準轉譯，建議搭配前後測持續追蹤。')),
                    recommendation: stripPiiText(sanitizeNonMedicalText(parsed.recommendation, '建議搭配 432Hz 靜心音頻與呼吸舒緩體驗。'))
                }
            });
            return;
        } catch (err) {
            lastReason = err?.name === 'TimeoutError' ? 'gemini_timeout' : 'gemini_parse_or_network_error';
        }
    }

    res.status(200).json({ ok: true, mode: 'local_fallback', reason: lastReason });
}
