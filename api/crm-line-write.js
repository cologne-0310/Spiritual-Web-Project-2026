// Vercel Serverless Function: LINE 登入老師／據點雲端安全寫入代理 (api/crm-line-write.js)
// - 嚴格驗證 LINE HMAC 簽章並比對 crm_tenant_members (status = 'active')
// - 僅開放白名單資料表、強制 Zero-PII 檢查、強制據點隔離與 hq_admin 分潤／結算鎖定

import { setCorsHeaders, checkRateLimit, resolveLineActiveMember, getClientIp } from './_crm-api-guard.js';

const DEFAULT_SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';

const ALLOWED_TABLES = new Set([
    'crm_hub_profiles',
    'crm_client_timelines',
    'crm_standardized_assessments',
    'crm_instrument_catalog',
    'crm_service_records',
    'crm_course_outcome_weights',
    'crm_mesh_broadcasts',
    'crm_referral_orders',
    'crm_courses',
    'crm_tenants',
    'crm_audit_logs'
]);

const FORBIDDEN_PII_KEYS = [
    'customer_name',
    'customer_phone',
    'customer_email',
    'real_name',
    'phone',
    'address',
    'national_id'
];

function containsForbiddenPiiKey(obj) {
    if (!obj || typeof obj !== 'object') return null;
    for (const k of Object.keys(obj)) {
        if (FORBIDDEN_PII_KEYS.includes(k)) return k;
    }
    return null;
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
            serviceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
            lineSecretConfigured: Boolean(process.env.LINE_LOGIN_CHANNEL_SECRET)
        });
        return;
    }

    if (req.method !== 'POST') {
        res.status(405).json({ ok: false, error: 'Method Not Allowed' });
        return;
    }

    const rl = checkRateLimit(`line-write:${getClientIp(req)}`, 60, 300000);
    if (!rl.ok) {
        res.setHeader('Retry-After', String(rl.retryAfterSec));
        res.status(429).json({ ok: false, error: 'rate_limited' });
        return;
    }

    const auth = await resolveLineActiveMember(req);
    if (!auth.ok) {
        res.status(auth.status).json({ ok: false, reason: auth.error });
        return;
    }

    let body = req.body;
    if (typeof body === 'string') {
        try { body = JSON.parse(body); } catch (_) { body = {}; }
    }
    body = body || {};

    const table = String(body.table || '').trim();
    const action = String(body.action || 'upsert').trim().toLowerCase();
    const payload = body.payload || null;
    const onConflict = String(body.onConflict || '').trim();
    const matchId = String(body.id || '').trim();

    if (!ALLOWED_TABLES.has(table)) {
        res.status(403).json({ ok: false, reason: 'table_not_allowed' });
        return;
    }
    if (!['upsert', 'insert', 'delete'].includes(action)) {
        res.status(400).json({ ok: false, reason: 'invalid_action' });
        return;
    }

    const isHq = auth.member.role === 'hq_admin';
    const memberTenant = String(auth.member.tenant_id || '').trim();

    if (action !== 'delete') {
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
            res.status(400).json({ ok: false, reason: 'invalid_payload' });
            return;
        }
        const badKey = containsForbiddenPiiKey(payload);
        if (badKey) {
            res.status(400).json({ ok: false, reason: `forbidden_pii_key:${badKey}` });
            return;
        }
        // 強制據點隔離
        if (!isHq && payload.tenant_id && String(payload.tenant_id) !== memberTenant) {
            res.status(403).json({ ok: false, reason: 'tenant_mismatch' });
            return;
        }
        // 強制 hq_admin 鎖定結算、分潤比例修改與權重鎖定
        if (!isHq) {
            if (table === 'crm_referral_orders' && payload.status === '💰 已結算') {
                res.status(403).json({ ok: false, reason: 'hq_only_settlement' });
                return;
            }
            if (table === 'crm_course_outcome_weights' && payload.is_locked === true) {
                res.status(403).json({ ok: false, reason: 'hq_only_weight_lock' });
                return;
            }
            if (table === 'crm_courses' && body.requireHqAdmin === true) {
                res.status(403).json({ ok: false, reason: 'hq_only_commission_rate' });
                return;
            }
        }
    }

    const sbUrl = String(process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/$/, '');
    const serviceKey = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

    try {
        if (action === 'delete') {
            if (!matchId || !['crm_standardized_assessments', 'crm_service_records'].includes(table)) {
                res.status(403).json({ ok: false, reason: 'delete_not_allowed' });
                return;
            }
            const tenantFilter = isHq ? '' : `&tenant_id=eq.${encodeURIComponent(memberTenant)}`;
            const delUrl = `${sbUrl}/rest/v1/${table}?id=eq.${encodeURIComponent(matchId)}${tenantFilter}`;
            const delRes = await fetch(delUrl, {
                method: 'DELETE',
                headers: {
                    apikey: serviceKey,
                    Authorization: `Bearer ${serviceKey}`
                },
                signal: AbortSignal.timeout(6000)
            });
            if (!delRes.ok) {
                const txt = await delRes.text().catch(() => '');
                res.status(delRes.status).json({ ok: false, reason: txt || `http_${delRes.status}` });
                return;
            }
            res.status(200).json({ ok: true });
            return;
        }

        const qs = (action === 'upsert' && onConflict) ? `?on_conflict=${encodeURIComponent(onConflict)}` : '';
        const url = `${sbUrl}/rest/v1/${table}${qs}`;
        const prefer = action === 'upsert' ? 'resolution=merge-duplicates,return=minimal' : 'return=minimal';

        const writeRes = await fetch(url, {
            method: 'POST',
            headers: {
                apikey: serviceKey,
                Authorization: `Bearer ${serviceKey}`,
                'Content-Type': 'application/json',
                Prefer: prefer
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(6000)
        });
        if (!writeRes.ok) {
            const txt = await writeRes.text().catch(() => '');
            res.status(writeRes.status).json({ ok: false, reason: txt || `http_${writeRes.status}` });
            return;
        }
        res.status(200).json({ ok: true, mode: 'line_proxy' });
    } catch (err) {
        res.status(502).json({ ok: false, reason: err?.message || 'proxy_error' });
    }
}
