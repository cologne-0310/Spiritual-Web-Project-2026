const BASE_RAW = 'https://raw.githubusercontent.com/cologne-0310/Spiritual-Web-Project-2026/9eeb364668f2835f61315b2c4e04ccb05105442b';

const MIME_MAP = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4'
};

export default async function handler(req, res) {
    const site = String(req.query.site || '');
    if (site !== 'crm-site' && site !== 'sajeev-site') {
        return res.status(404).send('Not found');
    }

    let rawPath = String(req.query.path || '').replace(/^\/+/, '');
    if (!rawPath || rawPath.endsWith('/')) rawPath += 'index.html';
    if (!rawPath.includes('.')) rawPath += '.html';
    if (rawPath.includes('..')) return res.status(400).send('Invalid path');

    const targetUrl = `${BASE_RAW}/${site}/${rawPath}`;
    try {
        const upstream = await fetch(targetUrl);
        if (!upstream.ok) {
            return res.status(upstream.status).send('Resource not found');
        }
        const extMatch = rawPath.toLowerCase().match(/\.[a-z0-9]+$/);
        const contentType = (extMatch && MIME_MAP[extMatch[0]]) || 'application/octet-stream';
        const buffer = Buffer.from(await upstream.arrayBuffer());

        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
        return res.status(200).send(buffer);
    } catch (err) {
        return res.status(502).send('Upstream error: ' + err.message);
    }
}
