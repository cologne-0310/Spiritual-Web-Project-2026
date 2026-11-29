// news.js - Dynamic news fetching and rendering
document.addEventListener('DOMContentLoaded', async () => {
    const newsGrid = document.getElementById('news-grid');
    if (!newsGrid) return;
    const sb = window.supabaseClient;
    if (!sb) {
        newsGrid.innerHTML = '<p style="text-align: center; color: #64748b; padding: 2rem;">目前處於離線預覽模式，連線至正式網站後將即時載入最新靈性新聞。</p>';
        return;
    }

    try {
        console.log('Fetching latest news from Supabase...');
        const { data: news, error } = await sb
            .from('news')
            .select('*')
            .order('published_at', { ascending: false });

        if (error) throw error;

        if (!news || news.length === 0) {
            newsGrid.innerHTML = '<p style="text-align: center; color: #64748b; padding: 2rem;">目前尚無新聞，請稍後再回來查看。</p>';
            return;
        }

        renderNews(news);
    } catch (err) {
        console.error('Error fetching news:', err);
        newsGrid.innerHTML = `<p style="text-align: center; color: #ef4444; padding: 2rem;">無法載入新聞資料：${err.message}</p>`;
    }
});

function escapeNewsHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderNews(newsItems) {
    const newsGrid = document.getElementById('news-grid');

    newsGrid.innerHTML = newsItems.map(item => {
        const date = new Date(item.published_at).toLocaleDateString('zh-TW', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        const linkUrl = String(item.url || '').trim();
        const isExternal = /^https?:\/\//i.test(linkUrl);
        let linkHtml = `<span style="font-size: 0.82rem; color: #94a3b8;">源點靈性專欄</span>`;
        if (linkUrl && isExternal) {
            linkHtml = `<a href="${escapeNewsHtml(linkUrl)}" target="_blank" rel="noopener noreferrer" class="btn-text" style="color: var(--accent-color); font-weight: 600; text-decoration: none; font-size: 0.9rem;">閱讀原文 ↗</a>`;
        } else if (linkUrl) {
            linkHtml = `<a href="${escapeNewsHtml(linkUrl)}" class="btn-text" style="color: var(--accent-color); font-weight: 600; text-decoration: none; font-size: 0.9rem;">探索相關專區 →</a>`;
        }

        return `
            <article class="course-card">
                <div class="card-body">
                    <span class="tag">${escapeNewsHtml(item.tag || '最新消息')}</span>
                    <h3>${escapeNewsHtml(item.title)}</h3>
                    <p style="white-space: pre-line;">${escapeNewsHtml(item.summary)}</p>
                    <div style="margin-top: auto; padding-top: 1.2rem; display: flex; justify-content: space-between; align-items: center;">
                        <span class="meta-info" style="margin-top: 0; padding-top: 0; border-top: none;">${date}</span>
                        ${linkHtml}
                    </div>
                </div>
            </article>
        `;
    }).join('');
}
