// Vercel Serverless Function: LINE Login OAuth Callback
// 換取 Access Token、解析使用者資料後導回原頁面

export default async function handler(req, res) {
    const { code, state, error } = req.query;
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'www.source31.com';
    const baseUrl = (process.env.SITE_URL || `${protocol}://${host}`).replace(/\/$/, '');

    let returnTo = '/academy.html';
    try {
        if (state) {
            const parsed = JSON.parse(Buffer.from(String(state), 'base64url').toString('utf8'));
            if (parsed.returnTo && parsed.returnTo.startsWith('/')) {
                returnTo = parsed.returnTo;
            }
        }
    } catch (_) {
        // Fallback to default page
    }

    if (error || !code) {
        res.writeHead(302, { Location: `${baseUrl}${returnTo}?line_auth_error=${encodeURIComponent(error || 'cancelled')}` });
        return res.end();
    }

    const channelId = process.env.LINE_LOGIN_CHANNEL_ID;
    const channelSecret = process.env.LINE_LOGIN_CHANNEL_SECRET;
    const redirectUri = `${baseUrl}/api/auth/line-callback`;

    if (!channelId || !channelSecret) {
        res.writeHead(302, { Location: `${baseUrl}${returnTo}?line_auth_error=not_configured` });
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
            name: profile.displayName || 'LINE 會員',
            avatar: profile.pictureUrl || '',
            email
        };

        const encodedUser = Buffer.from(JSON.stringify(userPayload), 'utf8').toString('base64url');
        const sep = returnTo.includes('?') ? '&' : '?';
        res.writeHead(302, { Location: `${baseUrl}${returnTo}${sep}line_user=${encodedUser}` });
        return res.end();
    } catch (err) {
        console.error('LINE callback error:', err);
        res.writeHead(302, { Location: `${baseUrl}${returnTo}?line_auth_error=${encodeURIComponent(err.message)}` });
        return res.end();
    }
}
