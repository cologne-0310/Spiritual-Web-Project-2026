// Vercel Serverless Function: 新訂單即時通知管理員
// 支援三種通知管道（有填環境變數即自動啟用）：
// 1. LINE Messaging API 推播（LINE_CHANNEL_ACCESS_TOKEN + LINE_ADMIN_USER_ID）
// 2. Resend Email 通知（RESEND_API_KEY + ADMIN_NOTIFY_EMAIL）
// 3. 自訂 Webhook（如 Make / Zapier / n8n / Google Chat：ORDER_WEBHOOK_URL）

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    const order = req.body || {};
    const orderId = order.order_id || 'NEW';
    const customerName = order.customer_name || '未填寫';
    const customerPhone = order.customer_phone || '未填寫';
    const customerEmail = order.customer_email || '未填寫';
    const loginProvider = order.login_provider === 'line'
        ? 'LINE 會員'
        : order.login_provider === 'google'
            ? 'Google 會員'
            : '訪客下單';
    const note = order.customer_address || '無';
    const total = Number(order.total_amount || 0);
    const items = Array.isArray(order.items) ? order.items : [];

    const itemLines = items.map((item, idx) => {
        const qty = item.quantity || 1;
        const priceText = item.price > 0 ? `NT$ ${(item.price * qty).toLocaleString()}` : '諮詢報價';
        return `${idx + 1}. ${item.name}（${item.option || '標準'}）x${qty} - ${priceText}`;
    }).join('\n');

    const totalText = total > 0 ? `NT$ ${total.toLocaleString()}` : '諮詢報價';

    const messageText = [
        '🛒 【源點工作坊】新課程預約訂單通知！',
        `📋 訂單編號：#${String(orderId).slice(0, 8)}`,
        `👤 訂購人：${customerName}（${loginProvider}）`,
        `📞 電話：${customerPhone}`,
        `✉️ 信箱：${customerEmail}`,
        '──────────────',
        itemLines || '（無項目明細）',
        '──────────────',
        `💰 合計金額：${totalText}`,
        `📝 備註：${note}`,
        '👉 請前往 https://www.source31.com/admin.html 查看並聯繫學員'
    ].join('\n');

    const results = { line: 'skipped', email: 'skipped', webhook: 'skipped' };

    // 1. LINE Messaging API Push 給管理員
    if (process.env.LINE_CHANNEL_ACCESS_TOKEN && process.env.LINE_ADMIN_USER_ID) {
        try {
            const adminIds = process.env.LINE_ADMIN_USER_ID.split(',').map(s => s.trim()).filter(Boolean);
            const pushRes = await fetch('https://api.line.me/v2/bot/message/multicast', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN}`
                },
                body: JSON.stringify({
                    to: adminIds,
                    messages: [{ type: 'text', text: messageText }]
                })
            });
            results.line = pushRes.ok ? 'sent' : `failed:${pushRes.status}`;
        } catch (err) {
            results.line = `error:${err.message}`;
        }
    }

    // 2. Resend Email 通知管理員
    if (process.env.RESEND_API_KEY && process.env.ADMIN_NOTIFY_EMAIL) {
        try {
            const mailRes = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${process.env.RESEND_API_KEY}`
                },
                body: JSON.stringify({
                    from: process.env.RESEND_FROM_EMAIL || '源點工作坊訂單通知 <onboarding@resend.dev>',
                    to: process.env.ADMIN_NOTIFY_EMAIL.split(',').map(s => s.trim()),
                    subject: `🛒 新課程訂單：${customerName}（${totalText}）`,
                    text: messageText
                })
            });
            results.email = mailRes.ok ? 'sent' : `failed:${mailRes.status}`;
        } catch (err) {
            results.email = `error:${err.message}`;
        }
    }

    // 3. 通用 Webhook（Make / n8n / Zapier）
    if (process.env.ORDER_WEBHOOK_URL) {
        try {
            const hookRes = await fetch(process.env.ORDER_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: messageText, order })
            });
            results.webhook = hookRes.ok ? 'sent' : `failed:${hookRes.status}`;
        } catch (err) {
            results.webhook = `error:${err.message}`;
        }
    }

    return res.status(200).json({ ok: true, results });
}
