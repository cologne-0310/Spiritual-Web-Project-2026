// Vercel Serverless Function: 驗證前端收到的 LINE OAuth 回傳資料簽章
import { resolveAllowedOrigin, verifySignature } from './_line-oauth-utils.js';

const MAX_TOKEN_AGE_SECONDS = 7 * 24 * 60 * 60;

export default async function handler(req, res) {
    const reqOrigin = req.headers?.origin;
    if (reqOrigin) {
        const safeOrigin = resolveAllowedOrigin(reqOrigin, '');
        if (safeOrigin === String(reqOrigin).trim().replace(/\/$/, '')) {
            res.setHeader('Access-Control-Allow-Origin', safeOrigin);
            res.setHeader('Vary', 'Origin');
        }
    }
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        return res.end();
    }

    if (req.method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.end(JSON.stringify({ valid: false, error: 'Method Not Allowed' }));
    }

    const channelSecret = process.env.LINE_LOGIN_CHANNEL_SECRET || '';
    if (!channelSecret) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.end(JSON.stringify({ valid: false, error: 'LINE_LOGIN_CHANNEL_SECRET not configured' }));
    }

    let body = req.body;
    if (typeof body === 'string') {
        try {
            body = JSON.parse(body);
        } catch (_) {
            body = null;
        }
    }

    const lineUser = body && typeof body.line_user === 'string' ? body.line_user.trim() : '';
    const lineSig = body && typeof body.line_sig === 'string' ? body.line_sig.trim() : '';

    if (!lineUser || !lineSig || !verifySignature(lineUser, lineSig, channelSecret)) {
        res.statusCode = 401;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.end(JSON.stringify({ valid: false, error: 'Invalid LINE payload signature' }));
    }

    try {
        const decoded = JSON.parse(Buffer.from(lineUser, 'base64url').toString('utf8'));
        const nowSec = Math.floor(Date.now() / 1000);
        const iat = Number(decoded?.iat || 0);
        if (!iat || nowSec - iat > MAX_TOKEN_AGE_SECONDS || iat - nowSec > 300) {
            res.statusCode = 401;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.end(JSON.stringify({ valid: false, error: 'LINE session expired' }));
        }

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.end(JSON.stringify({ valid: true, user: decoded }));
    } catch (_) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        return res.end(JSON.stringify({ valid: false, error: 'Malformed LINE payload' }));
    }
}
