import crypto from 'node:crypto';

const EXACT_ALLOWED_ORIGINS = new Set([
    'https://www.source31.com',
    'https://source31.com',
    'https://crm.source31.com',
    'https://sajeev.source31.com'
]);

/**
 * 檢查回導 Origin 是否在官方網域或本機預覽白名單內，避免 Open Redirect。
 */
export function resolveAllowedOrigin(candidate, fallback = 'https://www.source31.com') {
    const normalize = (val) => String(val || '').trim().replace(/\/$/, '');
    const raw = normalize(candidate);
    if (raw) {
        if (EXACT_ALLOWED_ORIGINS.has(raw)) {
            return raw;
        }
        if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(raw)) {
            return raw;
        }
    }
    const fb = normalize(fallback);
    if (EXACT_ALLOWED_ORIGINS.has(fb) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(fb)) {
        return fb;
    }
    return 'https://www.source31.com';
}

/**
 * 確保 returnTo 僅為站內相對路徑。
 */
export function sanitizeReturnTo(rawPath, defaultPath = '/academy.html') {
    const val = String(rawPath || '').trim();
    if (!val.startsWith('/') || val.startsWith('//') || val.startsWith('/\\')) {
        return defaultPath;
    }
    return val;
}

/**
 * 產生 base64url 字串的 HMAC-SHA256 簽章。
 */
export function signPayload(encodedPayload, secret) {
    if (!encodedPayload || !secret) return '';
    return crypto
        .createHmac('sha256', String(secret))
        .update(String(encodedPayload))
        .digest('base64url');
}

/**
 * 以常數時間比對 HMAC-SHA256 簽章，防止時序攻擊。
 */
export function verifySignature(encodedPayload, sig, secret) {
    if (!encodedPayload || !sig || !secret) return false;
    const expected = signPayload(encodedPayload, secret);
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(String(sig), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

/**
 * 推導 OAuth Callback 固定網域（與 LINE Developers Console 設定一致）。
 */
export function getCallbackBaseUrl(req) {
    const protocol = req?.headers?.['x-forwarded-proto'] || 'https';
    const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host || 'www.source31.com';
    return (process.env.SITE_URL || `${protocol}://${host}`).replace(/\/$/, '');
}
