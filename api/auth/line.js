// Vercel Serverless Function: 啟動 LINE Login OAuth 授權流程（支援 www / crm / sajeev 跨子網域回導）
// 需要在 Vercel 環境變數設定：
// - LINE_LOGIN_CHANNEL_ID
// - LINE_LOGIN_CHANNEL_SECRET
// (選填) SITE_URL，預設 https://www.source31.com

import {
    getCallbackBaseUrl,
    resolveAllowedOrigin,
    sanitizeReturnTo,
    signPayload
} from './_line-oauth-utils.js';

export default function handler(req, res) {
    const channelId = process.env.LINE_LOGIN_CHANNEL_ID;
    const channelSecret = process.env.LINE_LOGIN_CHANNEL_SECRET || '';
    const baseUrl = getCallbackBaseUrl(req);

    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const requestHost = req.headers['x-forwarded-host'] || req.headers.host || 'www.source31.com';
    const inferredOrigin = `${protocol}://${requestHost}`;
    const returnOrigin = resolveAllowedOrigin(req.query.returnOrigin, resolveAllowedOrigin(inferredOrigin, baseUrl));
    const returnTo = sanitizeReturnTo(req.query.returnTo, '/academy.html');

    const allowedRoles = new Set(['store_owner', 'teacher', 'hq_admin', 'member']);
    const rawRole = String(req.query.loginRole || '').trim();
    const loginRole = allowedRoles.has(rawRole) ? rawRole : 'member';
    const tenantId = String(req.query.tenantId || '').trim().slice(0, 24);

    if (!channelId) {
        const sep = returnTo.includes('?') ? '&' : '?';
        const redirectUrl = `${returnOrigin}${returnTo}${sep}line_auth_error=not_configured`;
        res.writeHead(302, { Location: redirectUrl });
        return res.end();
    }

    const redirectUri = `${baseUrl}/api/auth/line-callback`;
    const stateObj = {
        returnOrigin,
        returnTo,
        loginRole,
        tenantId,
        nonce: Math.random().toString(36).slice(2),
        ts: Math.floor(Date.now() / 1000)
    };
    const encodedState = Buffer.from(JSON.stringify(stateObj), 'utf8').toString('base64url');
    const stateSig = signPayload(encodedState, channelSecret);
    const state = stateSig ? `${encodedState}.${stateSig}` : encodedState;

    const params = new URLSearchParams({
        response_type: 'code',
        client_id: channelId,
        redirect_uri: redirectUri,
        state,
        scope: 'profile openid email'
    });

    const lineAuthUrl = `https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`;
    res.writeHead(302, { Location: lineAuthUrl });
    return res.end();
}
