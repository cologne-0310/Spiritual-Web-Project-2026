// Vercel Serverless Function: LINE Login OAuth Callback
// 驗證跨子網域 state 簽章、換取 Access Token、解析使用者資料與建立防偽簽章後導回來源子網域

import {
    getCallbackBaseUrl,
    resolveAllowedOrigin,
    sanitizeReturnTo,
    signPayload,
    verifySignature
} from './_line-oauth-utils.js';

function parseOAuthState(rawState, channelSecret, fallbackBaseUrl) {
    let targetOrigin = resolveAllowedOrigin(fallbackBaseUrl, 'https://www.source31.com');
    let returnTo = '/academy.html';
    let loginRole = 'member';
    let tenantId = '';

    if (!rawState) {
        return { targetOrigin, returnTo, loginRole, tenantId };
    }

    const str = String(rawState);
    const dotIdx = str.indexOf('.');
    if (dotIdx > 0) {
        const encodedPayload = str.slice(0, dotIdx);
        const sig = str.slice(dotIdx + 1);
        if (verifySignature(encodedPayload, sig, channelSecret)) {
            try {
                const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
                targetOrigin = resolveAllowedOrigin(parsed.returnOrigin, targetOrigin);
                returnTo = sanitizeReturnTo(parsed.returnTo, '/academy.html');
                if (typeof parsed.loginRole === 'string' && parsed.loginRole) {
                    loginRole = parsed.loginRole;
                }
                if (typeof parsed.tenantId === 'string') {
                    tenantId = parsed.tenantId.slice(0, 24);
                }
            } catch (_) {
                // ignore malformed payload
            }
        }
        return { targetOrigin, returnTo, loginRole, tenantId };
    }

    // 相容舊版無簽章 state：僅允許導回預設官網網域，避免 Open Redirect
    try {
        const parsed = JSON.parse(Buffer.from(str, 'base64url').toString('utf8'));
        returnTo = sanitizeReturnTo(parsed.returnTo, '/academy.html');
    } catch (_) {
        // Fallback to default path
    }
    return { targetOrigin, returnTo, loginRole, tenantId };
}

export default async function handler(req, res) {
    const { code, state, error } = req.query;
    const baseUrl = getCallbackBaseUrl(req);
    const channelId = process.env.LINE_LOGIN_CHANNEL_ID;
    const channelSecret = process.env.LINE_LOGIN_CHANNEL_SECRET || '';

    const { targetOrigin, returnTo, loginRole, tenantId } = parseOAuthState(state, channelSecret, baseUrl);
    const sep = returnTo.includes('?') ? '&' : '?';

    if (error || !code) {
        res.writeHead(302, {
            Location: `${targetOrigin}${returnTo}${sep}line_auth_error=${encodeURIComponent(error || 'cancelled')}`
        });
        return res.end();
    }

    const redirectUri = `${baseUrl}/api/auth/line-callback`;

    if (!channelId || !channelSecret) {
        res.writeHead(302, { Location: `${targetOrigin}${returnTo}${sep}line_auth_error=not_configured` });
        return res.end();
    }

    try {
        // 1. 以 authorization code 換取 access_token 與 id_token
        const tokenRes = await fetch('https://api.line.me/oauth2/v2.1/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                grant_type: 'authorization_code',
                code: String(code),
                redirect_uri: redirectUri,
                client_id: channelId,
                client_secret: channelSecret
            })
        });

        const tokenData = await tokenRes.json();
        if (!tokenRes.ok || !tokenData.access_token) {
            throw new Error(tokenData.error_description || 'LINE token exchange failed');
        }

        // 2. 取得 LINE 使用者 Profile
        const profileRes = await fetch('https://api.line.me/v2/profile', {
            headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const profile = await profileRes.json();

        // 3. 若有 id_token，嘗試解析 email
        let email = '';
        if (tokenData.id_token) {
            try {
                const payloadPart = tokenData.id_token.split('.')[1];
                const decoded = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
                email = decoded.email || '';
            } catch (_) {
                email = '';
            }
        }

        const userPayload = {
            provider: 'line',
            id: profile.userId || '',
            name: profile.displayName || 'LINE 用戶',
            avatar: profile.pictureUrl || '',
            email,
            loginRole,
            tenantId,
            iat: Math.floor(Date.now() / 1000)
        };

        const encodedUser = Buffer.from(JSON.stringify(userPayload), 'utf8').toString('base64url');
        const lineSig = signPayload(encodedUser, channelSecret);
        res.writeHead(302, {
            Location: `${targetOrigin}${returnTo}${sep}line_user=${encodedUser}&line_sig=${encodeURIComponent(lineSig)}`
        });
        return res.end();
    } catch (err) {
        console.error('LINE callback error:', err);
        res.writeHead(302, {
            Location: `${targetOrigin}${returnTo}${sep}line_auth_error=${encodeURIComponent(err.message)}`
        });
        return res.end();
    }
}
