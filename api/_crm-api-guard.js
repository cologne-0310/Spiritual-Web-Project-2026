// Shared Vercel API Security Guard for Source 31 CRM Endpoints
// - 統一 CORS 標頭（含 Authorization / X-CRM-Line-User / X-CRM-Line-Sig）
// - 記憶體滑動視窗限流 (Sliding-Window Rate Limiter)
// - 雙軌身分驗證：Google Supabase JWT 或 LINE HMAC 簽章 Session
// - 本機開發預覽 (localhost/127.0.0.1) 自動放行以便測試；線上環境阻擋未授權匿名盜刷

import { verifySignature } from './auth/_line-oauth-utils.js';

const ALLOWED_ORIGINS = new Set([
    'https://crm.source31.com',
    'https://www.source31.com',
    'https://source31.com',
    'https://sajeev.source31.com'
]);

const DEFAULT_SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
const MAX_LINE_TOKEN_AGE_SEC = 7 * 24 * 60 * 60;
const rateBuckets = new Map();
const jwtCache = new Map();

export function setCorsHeaders(req, res) {
    const origin = String(req?.headers?.origin || '').trim().replace(/\/$/, '');
    if (ALLOWED_ORIGINS.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
    } else {
        res.setHeader('Access-Control-Allow-Origin', 'https://crm.source31.com');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CRM-Line-User, X-CRM-Line-Sig');
}

export function getClientIp(req) {
    const xff = String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim();
    return xff || req?.socket?.remoteAddress || 'unknown';
}

export function isLocalPreviewOrigin(req) {
    const origin = String(req?.headers?.origin || '');
    const host = String(req?.headers?.host || '');
    return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) || /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
}

export function checkRateLimit(key, maxReqs = 20, windowMs = 300000) {
    const now = Date.now();
    const bucketKey = String(key || 'anon');
    const prev = rateBuckets.get(bucketKey) || [];
    const active = prev.filter(ts => now - ts < windowMs);
    if (active.length >= maxReqs) {
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - active[0])) / 1000));
        return { ok: false, remaining: 0, retryAfterSec };
    }
    active.push(now);
    rateBuckets.set(bucketKey, active);
    if (rateBuckets.size > 500) {
        for (const [k, arr] of rateBuckets.entries()) {
            const valid = arr.filter(ts => now - ts < windowMs);
            if (valid.length === 0) rateBuckets.delete(k);
            else rateBuckets.set(k, valid);
        }
    }
    return { ok: true, remaining: Math.max(0, maxReqs - active.length), retryAfterSec: 0 };
}

export function verifyLineHeaders(req) {
    const lineUser = String(req?.headers?.['x-crm-line-user'] || '').trim();
    const lineSig = String(req?.headers?.['x-crm-line-sig'] || '').trim();
    if (!lineUser || !lineSig) return null;
    const secret = String(process.env.LINE_LOGIN_CHANNEL_SECRET || '').trim();
    if (!secret) return null;
    if (!verifySignature(lineUser, lineSig, secret)) return null;
    try {
        const decoded = JSON.parse(Buffer.from(lineUser, 'base64url').toString('utf8'));
        const nowSec = Math.floor(Date.now() / 1000);
        const iat = Number(decoded?.iat || 0);
        if (!iat || nowSec - iat > MAX_LINE_TOKEN_AGE_SEC || iat - nowSec > 300) return null;
        if (!decoded?.id) return null;
        return decoded;
    } catch (_) {
        return null;
    }
}

async function verifySupabaseBearer(token) {
    if (!token) return null;
    const now = Date.now();
    const cached = jwtCache.get(token);
    if (cached && now - cached.ts < 60000) return cached.user;

    const sbUrl = String(process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, '');
    const sbKey = String(process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
    if (!sbKey) return null;

    try {
        const res = await fetch(`${sbUrl}/auth/v1/user`, {
            headers: {
                Authorization: `Bearer ${token}`,
                apikey: sbKey
            },
            signal: AbortSignal.timeout(4000)
        });
        if (!res.ok) return null;
        const user = await res.json();
        if (!user?.id) return null;
        jwtCache.set(token, { user, ts: now });
        if (jwtCache.size > 200) {
            const firstKey = jwtCache.keys().next().value;
            jwtCache.delete(firstKey);
        }
        return user;
    } catch (_) {
        return null;
    }
}

async function lookupActiveMember({ userId, email, lineUserId }) {
    const sbUrl = String(process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, '');
    const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    if (!serviceKey) return null;

    const filters = [];
    if (lineUserId) filters.push(`line_user_id=eq.${encodeURIComponent(lineUserId)}`);
    else if (userId) filters.push(`user_id=eq.${encodeURIComponent(userId)}`);
    else if (email) filters.push(`email=eq.${encodeURIComponent(email.toLowerCase())}`);
    if (filters.length === 0) return null;

    try {
        const url = `${sbUrl}/rest/v1/crm_tenant_members?select=id,tenant_id,role,status,email,line_user_id,display_name&status=eq.active&${filters[0]}&limit=1`;
        const res = await fetch(url, {
            headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`
            },
            signal: AbortSignal.timeout(4000)
        });
        if (!res.ok) return null;
        const rows = await res.json();
        return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    } catch (_) {
        return null;
    }
}

export async function verifyCrmCaller(req, opts = {}) {
    const requireHqAdmin = Boolean(opts.requireHqAdmin);
    const strictAuth = String(process.env.CRM_AI_REQUIRE_AUTH || 'true').toLowerCase() !== 'false';

    // 1. Google Supabase JWT 驗證
    const authHeader = String(req?.headers?.authorization || '');
    if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7).trim();
        const sbUser = await verifySupabaseBearer(token);
        if (sbUser) {
            const member = await lookupActiveMember({ userId: sbUser.id, email: sbUser.email });
            const role = member?.role || 'authenticated';
            const tenantId = member?.tenant_id || '';
            if (requireHqAdmin && member && role !== 'hq_admin') {
                return { ok: false, status: 403, error: 'hq_admin_required' };
            }
            return {
                ok: true,
                provider: 'google',
                userId: sbUser.id,
                email: sbUser.email || '',
                role,
                tenantId,
                member
            };
        }
    }

    // 2. LINE HMAC 簽章 Session 驗證
    const lineUser = verifyLineHeaders(req);
    if (lineUser) {
        const member = await lookupActiveMember({ lineUserId: lineUser.id });
        const role = member?.role || 'line_guest';
        const tenantId = member?.tenant_id || '';
        if (requireHqAdmin && member && role !== 'hq_admin') {
            return { ok: false, status: 403, error: 'hq_admin_required' };
        }
        return {
            ok: true,
            provider: 'line',
            lineUserId: lineUser.id,
            displayName: lineUser.name || '',
            role,
            tenantId,
            member
        };
    }

    // 3. 本機預覽或明確關閉強制驗證時放行
    if (!strictAuth || isLocalPreviewOrigin(req)) {
        return { ok: true, provider: 'dev_preview', role: 'demo_viewer', tenantId: 'HQ' };
    }

    return { ok: false, status: 401, error: 'auth_required' };
}

export async function resolveLineActiveMember(req) {
    const lineUser = verifyLineHeaders(req);
    if (!lineUser) return { ok: false, status: 401, error: 'invalid_line_session' };
    const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    if (!serviceKey) return { ok: false, status: 503, error: 'service_role_not_configured' };
    const member = await lookupActiveMember({ lineUserId: lineUser.id });
    if (!member) return { ok: false, status: 403, error: 'line_member_not_active' };
    return { ok: true, lineUser, member };
}
