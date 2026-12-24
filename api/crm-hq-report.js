// Vercel Serverless Function: 總部 AI 去識別化營運洞察報告（週報／月報）
// - 僅接收去識別化統計數據 (Zero-PII Aggregates)
// - 具備身分驗證與限流保護；無 GEMINI_API_KEY 時安全回傳 local_fallback

import { setCorsHeaders, checkRateLimit, verifyCrmCaller, getClientIp } from './_crm-api-guard.js';

const NON_MEDICAL_FORBIDDEN = /處方|診斷|治療|療程|診所|病症|開藥|用藥|看診|門診|復健|心理諮商|憂鬱症|焦慮症|失眠症|高血壓|糖尿病|治癒|療效|病患/g;

function sanitizeNonMedicalText(str) {
    return String(str || '').replace(NON_MEDICAL_FORBIDDEN, '身心靈保養').trim();
}

function stripPiiText(str) {
    return String(str || '')
        .replace(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/g, '[已遮蔽電話]')
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[已遮蔽信箱]')
        .replace(/\b[A-Z][12]\d{8}\b/g, '[已遮蔽證號]')
        .trim();
}

function extractInteractionText(data) {
    if (data && typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
    if (data && Array.isArray(data.outputs) && data.outputs.length > 0) {
        const last = data.outputs[data.outputs.length - 1];
        if (last && typeof last.text === 'string' && last.text.trim()) return last.text.trim();
        if (last && Array.isArray(last.content)) {
            return last.content.filter(c => c?.type === 'text' && typeof c.text === 'string').map(c => c.text).join('\n').trim();
        }
    }
    return '';
}

export default async function handler(req, res) {
    setCorsHeaders(req, res);

    if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
    }

    if (req.method === 'GET') {
        res.status(200).json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
        return;
    }

    if (req.method !== 'POST') {
        res.status(405).json({ ok: false, error: 'Method Not Allowed' });
        return;
    }

    const caller = await verifyCrmCaller(req, { requireHqAdmin: false });
    if (!caller.ok) {
        res.status(caller.status).json({ ok: false, error: caller.error });
        return;
    }

    const rl = checkRateLimit(`hq-report:${caller.userId || caller.lineUserId || getClientIp(req)}`, 10, 300000);
    if (!rl.ok) {
        res.setHeader('Retry-After', String(rl.retryAfterSec));
        res.status(429).json({ ok: false, error: 'rate_limited' });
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

    const periodLabel = stripPiiText(String(body.periodLabel || '近 30 天')).slice(0, 40);
    const statsJson = stripPiiText(JSON.stringify(body.summaryStats || {})).slice(0, 4000);

    const prompt = [
        '你是「一點路 (Source 31)」總部策略分析師，請根據以下全台去識別化統計數據，以繁體中文撰寫一份簡潔、客觀、可執行的營運洞察報告（Markdown 格式）。',
        '嚴格禁止醫療診斷、處方或宣稱療效用語，一律使用身心靈平衡與生活保養語彙。',
        `統計區間：${periodLabel}`,
        '請固定分為 5 個小節：',
        '### 1. 全台身心靈平衡概況（燈號分佈與關注重點）',
        '### 2. UWMS 多儀器交叉觀察（主客觀落差與弱項趨勢）',
        '### 3. AI 實證成效最佳課程與權重強化建議',
        '### 4. 跨據點轉介與服務履歷協作觀察',
        '### 5. 下期 3 項優先行動建議',
        `去識別化彙總數據：\n${statsJson}`
    ].join('\n');

    const modelCandidates = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
    let lastReason = 'gemini_request_failed';

    for (const modelName of modelCandidates) {
        try {
            const gRes = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
                method: 'POST',
                headers: {
                    'x-goog-api-key': apiKey,
                    'Content-Type': 'application/json',
                    'Api-Revision': '2026-05-20'
                },
                signal: AbortSignal.timeout(10000),
                body: JSON.stringify({
                    model: modelName,
                    store: false,
                    input: [{ type: 'text', text: prompt }]
                })
            });
            if (!gRes.ok) {
                lastReason = `gemini_http_${gRes.status}`;
                continue;
            }
            const payload = await gRes.json();
            const text = extractInteractionText(payload);
            if (!text) {
                lastReason = 'gemini_empty_output';
                continue;
            }
            res.status(200).json({
                ok: true,
                mode: 'gemini_ai',
                model: modelName,
                reportMarkdown: stripPiiText(sanitizeNonMedicalText(text))
            });
            return;
        } catch (err) {
            lastReason = err?.name === 'TimeoutError' ? 'gemini_timeout' : 'gemini_error';
        }
    }

    res.status(200).json({ ok: true, mode: 'local_fallback', reason: lastReason });
}
