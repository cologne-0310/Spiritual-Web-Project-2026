// Vercel Serverless Function: 啟動 LINE Login OAuth 授權流程
// 需要在 Vercel 環境變數設定：
// - LINE_LOGIN_CHANNEL_ID
// - LINE_LOGIN_CHANNEL_SECRET
// (選填) SITE_URL，例如 https://www.source31.com

export default function handler(req, res) {
    const channelId = process.env.LINE_LOGIN_CHANNEL_ID;
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'www.source31.com';
    const baseUrl = (process.env.SITE_URL || `${protocol}://${host}`).replace(/\/$/, '');
    const returnTo = typeof req.query.returnTo === 'string' && req.query.returnTo.startsWith('/')
        ? req.query.returnTo
        : '/academy.html';

    if (!channelId) {
        const redirectUrl = `${baseUrl}${returnTo}?line_auth_error=not_configured`;
        res.writeHead(302, { Location: redirectUrl });
        return res.end();
    }

    const redirectUri = `${baseUrl}/api/auth/line-callback`;
    const statePayload = Buffer.from(JSON.stringify({
        returnTo,
        nonce: Math.random().toString(36).slice(2)
    })).toString('base64url');

    const params = new URLSearchParams({
        response_type: 'code',
        client_id: channelId,
        redirect_uri: redirectUri,
        state: statePayload,
        scope: 'profile openid email'
    });

    const lineAuthUrl = `https://access.line.me/oauth2/v2.1/authorize?${params.toString()}`;
    res.writeHead(302, { Location: lineAuthUrl });
    return res.end();
}
