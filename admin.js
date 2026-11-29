/**
 * Admin Dashboard Logic - 源點身&心靈工作坊
 * 功能：營運儀表板、3步驟多元課程 DM 簡易上架、完整訂單管理、Supabase Realtime 即時新單提醒、新聞管理
 */

const ADMIN_EMAILS = ['coolruy@gmail.com', 'sourcehealth31@gmail.com'];
const DEFAULT_SERVICE_CATEGORIES = ['身體理療與精油', '音療與能量療癒', '命理諮詢與心靈療癒'];
const DEFAULT_EVENT_CATEGORIES = ['政府補助與推廣交流會', '工作坊交流會與分享會'];
const GEMINI_KEY_STORAGE = 'source31_admin_gemini_key';

let allCategoriesCache = [];

function getCategorySection(cat) {
    const name = String(cat || '').trim();
    const matched = allCategoriesCache.find(c => c.name === name);
    if (matched && ['courses', 'services', 'events'].includes(matched.section)) {
        return matched.section;
    }
    if (DEFAULT_SERVICE_CATEGORIES.includes(name)) return 'services';
    if (DEFAULT_EVENT_CATEGORIES.includes(name)) return 'events';
    return 'courses';
}

function isServiceCategory(cat) {
    return getCategorySection(cat) === 'services';
}

let allCoursesCache = [];
let allRegionsCache = [];
let allInvitesCache = [];
let allOrdersCache = [];
let allNewsCache = [];
const MAX_DM_PAGES = 8;
let dmPages = [{ file: null, url: 'assets/總課程表.jpg', previewUrl: 'assets/總課程表.jpg' }];
let adminBootstrapped = false;
let currentCatalogMode = 'courses';
let currentStatusFilter = 'all';
let currentRegionFilter = 'all';
let tesseractLoaderPromise = null;

function isAdminEmail(email) {
    return ADMIN_EMAILS.includes(String(email || '').trim().toLowerCase());
}

function showAdminGate(state, email) {
    const gate = document.getElementById('admin-auth-gate');
    const sidebar = document.querySelector('.admin-sidebar');
    const main = document.querySelector('.admin-main');
    const statusEl = document.getElementById('admin-gate-status');
    const loginBtn = document.getElementById('btn-admin-google-login');
    const deniedBox = document.getElementById('admin-gate-denied');
    const deniedEmailEl = document.getElementById('admin-denied-email');

    if (sidebar) sidebar.style.display = 'none';
    if (main) main.style.display = 'none';
    if (gate) gate.style.display = 'flex';

    if (state === 'denied') {
        if (statusEl) statusEl.textContent = '此帳號沒有後台管理權限，請改用授權管理員 Gmail 登入。';
        if (loginBtn) loginBtn.style.display = 'none';
        if (deniedBox) deniedBox.style.display = 'block';
        if (deniedEmailEl) deniedEmailEl.textContent = `目前登入帳號：${email || '未提供信箱'}（不在管理員名單內）`;
    } else if (state === 'login') {
        if (statusEl) statusEl.textContent = '僅限授權管理員 Gmail 登入存取訂單與課程管理功能。';
        if (loginBtn) loginBtn.style.display = 'inline-flex';
        if (deniedBox) deniedBox.style.display = 'none';
    } else {
        if (statusEl) statusEl.textContent = '正在確認管理員權限...';
        if (loginBtn) loginBtn.style.display = 'none';
        if (deniedBox) deniedBox.style.display = 'none';
    }
}

async function bootstrapAdminApp() {
    if (adminBootstrapped) return;
    adminBootstrapped = true;

    initCourseDmForm();
    await Promise.all([loadCategoriesAdmin(), loadRegionsAdmin()]);
    loadDashboardData();
    loadCoursesAdmin();
    loadInvitesAdmin();
    subscribeRealtimeOrders();

    const newsForm = document.getElementById('news-form');
    if (newsForm) {
        newsForm.addEventListener('submit', handleNewsSubmit);
        const dateEl = document.getElementById('news-date');
        if (dateEl && !dateEl.value) {
            dateEl.value = new Date().toISOString().slice(0, 10);
        }
    }

    const catForm = document.getElementById('category-form');
    if (catForm) {
        catForm.addEventListener('submit', handleCategorySubmit);
    }

    const regForm = document.getElementById('region-form');
    if (regForm) {
        regForm.addEventListener('submit', handleRegionSubmit);
    }

    const invForm = document.getElementById('invite-form');
    if (invForm) {
        invForm.addEventListener('submit', handleInviteSubmit);
    }
}

function unlockAdminApp(user) {
    const gate = document.getElementById('admin-auth-gate');
    const sidebar = document.querySelector('.admin-sidebar');
    const main = document.querySelector('.admin-main');
    const currentEmailEl = document.getElementById('admin-current-email');

    if (gate) gate.style.display = 'none';
    if (sidebar) sidebar.style.display = 'flex';
    if (main) main.style.display = 'block';
    if (currentEmailEl && user && user.email) {
        currentEmailEl.textContent = `👤 ${user.email}`;
    }

    bootstrapAdminApp();
}

async function signInAdminWithGoogle(switchAccount) {
    const sb = window.supabaseClient;
    const statusEl = document.getElementById('admin-gate-status');
    if (!sb || !sb.auth) {
        if (statusEl) statusEl.textContent = '無法連線至 Supabase 驗證服務，請重新整理頁面。';
        return;
    }

    try {
        if (switchAccount) {
            await sb.auth.signOut();
        }
        const redirectTo = window.location.origin + '/admin.html';
        const { error } = await sb.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo,
                queryParams: {
                    prompt: 'select_account'
                }
            }
        });
        if (error) throw error;
    } catch (err) {
        if (statusEl) statusEl.textContent = `登入啟動失敗：${err.message}`;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const loginBtn = document.getElementById('btn-admin-google-login');
    const switchBtn = document.getElementById('btn-admin-switch-account');
    const logoutBtn = document.getElementById('btn-admin-logout');

    if (loginBtn) loginBtn.addEventListener('click', () => signInAdminWithGoogle(false));
    if (switchBtn) switchBtn.addEventListener('click', () => signInAdminWithGoogle(true));
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            const sb = window.supabaseClient;
            if (sb && sb.auth) {
                try {
                    await sb.auth.signOut();
                } catch (_) {
                    // Ignore signOut errors
                }
            }
            localStorage.removeItem('source31_member_session');
            showAdminGate('login');
        });
    }

    const sb = window.supabaseClient;
    if (!sb || !sb.auth) {
        showAdminGate('login');
        const statusEl = document.getElementById('admin-gate-status');
        if (statusEl) statusEl.textContent = '無法載入驗證服務，請確認網路連線後重新整理頁面。';
        return;
    }

    showAdminGate('loading');

    try {
        const { data } = await sb.auth.getSession();
        const user = data && data.session ? data.session.user : null;
        if (user && isAdminEmail(user.email)) {
            unlockAdminApp(user);
        } else if (user) {
            showAdminGate('denied', user.email);
        } else {
            showAdminGate('login');
        }

        sb.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT') {
                showAdminGate('login');
                return;
            }
            const nextUser = session && session.user ? session.user : null;
            if (nextUser && isAdminEmail(nextUser.email)) {
                unlockAdminApp(nextUser);
            } else if (nextUser) {
                showAdminGate('denied', nextUser.email);
            }
        });
    } catch (err) {
        showAdminGate('login');
    }
});

// ========================
// 頁籤切換
// ========================
function switchTab(tabName, clickedEl) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === tabName);
    });
    if (clickedEl) clickedEl.classList.add('active');

    const headers = {
        dashboard: ['歡迎回來，源點管理員', '在這裡輕鬆上下架多元課程 DM、專業療癒服務與交流會活動，並查看學員預約訂單。'],
        courses: ['多元課程 DM 上架管理', '拖曳上傳課程 DM（支援多頁補充與 AI 文字辨識），上架後立即顯示在前台「多元課程 DM」。'],
        services: ['療癒服務上下架管理', '管理理療、精油、頌缽、水晶、催眠、靈氣項目，上架後顯示在前台「療癒服務」。'],
        events: ['交流會活動上下架管理', '管理推廣交流會、政府補助講座與工作坊分享會 DM，上架後即時顯示在前台「交流會活動」。'],
        categories: ['分類與區域管理', '自由新增、修改分類標籤與上課區域（台北、桃園、中壢等）；更名會自動同步既有課程與服務。'],
        invites: ['合作講師上傳與邀請碼管理', '管理合作講師專屬 DM 上傳連結與邀請碼，邀請碼驗證通過即可直接上架 DM。'],
        orders: ['訂單與即時通知管理', '查看每一筆學員預約明細、登入來源（Gmail / LINE）與快速聯繫。'],
        news: ['最新消息發布管理', '管理首頁下方顯示的靈性新聞與工作坊公告。']
    };

    const [title, subtitle] = headers[tabName] || ['管理後台', ''];
    document.getElementById('page-title').innerText = title;
    document.getElementById('page-subtitle').innerText = subtitle;

    ['dashboard-content', 'courses-content', 'categories-content', 'invites-content', 'orders-content', 'news-content'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    const isCatalogTab = ['courses', 'services', 'events'].includes(tabName);
    const activeSection = document.getElementById(isCatalogTab ? 'courses-content' : `${tabName}-content`);
    if (activeSection) activeSection.style.display = 'block';

    if (tabName === 'dashboard') {
        loadDashboardData();
        loadCoursesAdmin();
    }
    if (isCatalogTab) {
        currentCatalogMode = tabName;
        updateCatalogModeUi();
        populateCategorySelect();
        populateRegionSelects();
        if (!document.getElementById('course-edit-id').value) {
            resetCourseForm(true);
        }
        loadCoursesAdmin();
    }
    if (tabName === 'categories') {
        loadCategoriesAdmin();
        loadRegionsAdmin();
    }
    if (tabName === 'invites') loadInvitesAdmin();
    if (tabName === 'orders') loadOrdersTable();
    if (tabName === 'news') loadNewsData();
}

function updateCatalogModeUi() {
    const formHeading = document.getElementById('course-form-heading');
    const listHeading = document.getElementById('catalog-list-heading');
    const submitBtn = document.getElementById('btn-submit-course');
    const isEdit = Boolean(document.getElementById('course-edit-id').value);

    if (currentCatalogMode === 'services') {
        if (formHeading && !isEdit) formHeading.textContent = '🌿 3 步驟上架新療癒服務 DM（對應前台 shop.html）';
        if (listHeading) listHeading.textContent = '療癒服務上下架清單（對應前台「療癒服務」shop.html）';
        if (submitBtn && !isEdit) submitBtn.textContent = '🌿 立即上架到療癒服務頁';
    } else if (currentCatalogMode === 'events') {
        if (formHeading && !isEdit) formHeading.textContent = '🤝 3 步驟上架交流會活動 DM（對應前台 events.html）';
        if (listHeading) listHeading.textContent = '交流會活動上下架清單（對應前台「交流會活動」events.html）';
        if (submitBtn && !isEdit) submitBtn.textContent = '🤝 立即上架到交流會活動頁';
    } else {
        if (formHeading && !isEdit) formHeading.textContent = '🖼️ 3 步驟輕鬆上架新課程 DM（對應前台 academy.html）';
        if (listHeading) listHeading.textContent = '多元課程 DM 上下架清單（對應前台「多元課程 DM」academy.html）';
        if (submitBtn && !isEdit) submitBtn.textContent = '🚀 立即上架到選購頁';
    }
}

function setStatusFilter(nextFilter, clickedBtn) {
    currentStatusFilter = nextFilter || 'all';
    document.querySelectorAll('#catalog-status-filter .status-filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === currentStatusFilter);
    });
    if (clickedBtn) clickedBtn.classList.add('active');
    renderCoursesTable();
    renderRegionsTable();
}

function setRegionFilter(nextRegion) {
    currentRegionFilter = nextRegion || 'all';
    renderCoursesTable();
    renderRegionsTable();
}

// ========================
// 即時新訂單監聽 (Supabase Realtime)
// ========================
function subscribeRealtimeOrders() {
    const sb = window.supabaseClient;
    if (!sb || !sb.channel) return;
    try {
        sb
            .channel('source31-new-orders')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
                const newOrder = payload.new || {};
                const banner = document.getElementById('realtime-alert-banner');
                const text = document.getElementById('realtime-alert-text');
                if (banner && text) {
                    const amount = Number(newOrder.total_amount || 0);
                    text.textContent = `🔔 新訂單進來囉！${newOrder.customer_name || '學員'}（${newOrder.customer_phone || ''}）預約金額 NT$ ${amount.toLocaleString()}`;
                    banner.style.display = 'flex';
                }
                loadDashboardData();
                loadOrdersTable();
            })
            .subscribe();
    } catch (err) {
        console.warn('Realtime 訂閱略過：', err.message);
    }
}

// ========================
// 儀表板與訂單管理
// ========================
async function loadDashboardData() {
    const sb = window.supabaseClient;
    if (!sb) {
        document.getElementById('stat-orders').innerText = '0';
        document.getElementById('stat-pending').innerText = '0';
        document.getElementById('stat-revenue').innerText = 'NT$ 0';
        const tbody = document.getElementById('recent-orders-list');
        if (tbody) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">離線檢視模式（部署上線連線後將自動同步 Supabase 訂單）</td></tr>';
        }
        return;
    }
    try {
        const { data: orders, error } = await sb
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        allOrdersCache = orders || [];

        const totalOrders = allOrdersCache.length;
        const pendingOrders = allOrdersCache.filter(o => (o.status || 'pending') === 'pending').length;
        const totalRevenue = allOrdersCache.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);

        document.getElementById('stat-orders').innerText = totalOrders;
        document.getElementById('stat-pending').innerText = pendingOrders;
        document.getElementById('stat-revenue').innerText = `NT$ ${totalRevenue.toLocaleString()}`;

        const badge = document.getElementById('pending-orders-badge');
        if (badge) {
            badge.style.display = pendingOrders > 0 ? 'inline-block' : 'none';
            badge.textContent = pendingOrders;
        }

        renderRecentOrders(allOrdersCache.slice(0, 8));
    } catch (err) {
        console.error('Admin Dashboard Error:', err);
        const tbody = document.getElementById('recent-orders-list');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #64748b;">尚無法連線至訂單資料表（${err.message}）</td></tr>`;
        }
    }
}

function formatProviderPill(provider) {
    if (provider === 'line') return '<span class="provider-pill line">LINE</span>';
    if (provider === 'google') return '<span class="provider-pill google">Gmail</span>';
    return '<span class="provider-pill guest">訪客</span>';
}

function formatOrderItemsSummary(items) {
    if (!Array.isArray(items) || items.length === 0) return '無明細';
    return items.map(i => {
        const opt = i.option ? `（${i.option}）` : '';
        return `${i.name}${opt} ×${i.quantity || 1}`;
    }).join('<br>');
}

function renderRecentOrders(orders) {
    const tbody = document.getElementById('recent-orders-list');
    if (!tbody) return;
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #94a3b8;">目前尚無預約訂單</td></tr>';
        return;
    }

    tbody.innerHTML = orders.map(order => {
        const dateStr = order.created_at ? new Date(order.created_at).toLocaleString('zh-TW', { hour12: false }) : '--';
        const amount = Number(order.total_amount || 0);
        return `
            <tr>
                <td style="white-space: nowrap; font-size: 0.84rem; color: #64748b;">${dateStr}</td>
                <td>
                    <div style="font-weight: 600;">${order.customer_name || '未填寫'} ${formatProviderPill(order.login_provider)}</div>
                    <div style="font-size: 0.82rem; color: #64748b;">📞 ${order.customer_phone || '--'}</div>
                </td>
                <td style="font-size: 0.88rem; line-height: 1.5;">${formatOrderItemsSummary(order.items)}</td>
                <td style="font-weight: 700; white-space: nowrap;">${amount > 0 ? 'NT$ ' + amount.toLocaleString() : '諮詢報價'}</td>
                <td><span class="status-badge status-${order.status || 'pending'}">${translateStatus(order.status)}</span></td>
            </tr>
        `;
    }).join('');
}

async function loadOrdersTable() {
    const tbody = document.getElementById('all-orders-list');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">載入訂單中...</td></tr>';

    try {
        const { data: orders, error } = await supabaseClient
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        allOrdersCache = orders || [];

        if (allOrdersCache.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2.5rem; color: #94a3b8;">目前尚無學員訂單</td></tr>';
            return;
        }

        tbody.innerHTML = allOrdersCache.map(order => {
            const dateStr = order.created_at ? new Date(order.created_at).toLocaleString('zh-TW', { hour12: false }) : '--';
            const shortId = '#' + String(order.id || '').slice(0, 8).toUpperCase();
            const amount = Number(order.total_amount || 0);
            const st = order.status || 'pending';

            return `
                <tr>
                    <td style="white-space: nowrap;">
                        <div style="font-weight: 700; font-family: Outfit, sans-serif;">${shortId}</div>
                        <div style="font-size: 0.8rem; color: #64748b;">${dateStr}</div>
                    </td>
                    <td>
                        <div style="font-weight: 700;">${order.customer_name || '未填寫'} ${formatProviderPill(order.login_provider)}</div>
                        <div style="font-size: 0.83rem; color: #475569;">📞 ${order.customer_phone || '--'}</div>
                        <div style="font-size: 0.8rem; color: #64748b;">✉️ ${order.customer_email || '--'}</div>
                    </td>
                    <td style="max-width: 320px; line-height: 1.5;">
                        <div>${formatOrderItemsSummary(order.items)}</div>
                        ${order.customer_address ? `<div style="margin-top: 0.4rem; font-size: 0.82rem; color: #0f766e; background: #f0fdfa; padding: 4px 8px; border-radius: 6px;">📝 備註：${order.customer_address}</div>` : ''}
                    </td>
                    <td style="font-weight: 700; white-space: nowrap;">${amount > 0 ? 'NT$ ' + amount.toLocaleString() : '諮詢報價'}</td>
                    <td>
                        <select class="status-select-inline" onchange="updateOrderStatus('${order.id}', this.value)">
                            <option value="pending" ${st === 'pending' ? 'selected' : ''}>🟡 待確認</option>
                            <option value="confirmed" ${st === 'confirmed' ? 'selected' : ''}>🔵 已聯繫確認</option>
                            <option value="completed" ${st === 'completed' ? 'selected' : ''}>🟢 已完成</option>
                            <option value="cancelled" ${st === 'cancelled' ? 'selected' : ''}>🔴 已取消</option>
                        </select>
                    </td>
                    <td style="white-space: nowrap;">
                        <button type="button" class="btn-admin" style="padding: 0.35rem 0.7rem; font-size: 0.8rem;" onclick="copyOrderReply('${order.id}')">📋 複製回覆</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: #ef4444;">載入失敗：${err.message}</td></tr>`;
    }
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        const { error } = await supabaseClient
            .from('orders')
            .update({ status: newStatus })
            .eq('id', orderId);
        if (error) throw error;
        loadDashboardData();
    } catch (err) {
        alert('更新狀態失敗：' + err.message);
    }
}

function copyOrderReply(orderId) {
    const order = allOrdersCache.find(o => String(o.id) === String(orderId));
    if (!order) return;
    const itemsText = Array.isArray(order.items)
        ? order.items.map(i => `${i.name}（${i.option || '標準'}）x${i.quantity || 1}`).join('、')
        : '';
    const reply = `您好 ${order.customer_name}，這裡是【源點身&心靈工作坊】！我們已收到您的線上預約：${itemsText}。請問您方便的上課／體驗時段是哪幾天呢？期待為您安排！`;
    navigator.clipboard.writeText(reply).then(() => {
        alert('✅ 已複製聯繫訊息，可直接貼到 LINE 傳給學員！');
    });
}

function translateStatus(status) {
    const map = {
        pending: '待確認',
        confirmed: '已聯繫確認',
        completed: '已完成',
        cancelled: '已取消'
    };
    return map[status] || '待確認';
}

// ========================
// 多元課程 DM 簡易上架系統
// ========================
function fileToPreviewDataUrl(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = ev => resolve(ev.target.result);
        reader.readAsDataURL(file);
    });
}

function syncCoverPreviewFromPages() {
    const cover = dmPages[0] || { file: null, url: 'assets/總課程表.jpg', previewUrl: 'assets/總課程表.jpg' };
    const previewImg = document.getElementById('dm-preview-img');
    const urlInput = document.getElementById('course-dm-url');
    if (previewImg) {
        previewImg.src = cover.previewUrl || cover.url || 'assets/總課程表.jpg';
    }
    if (urlInput) {
        urlInput.value = cover.file ? `[本機已選圖檔：${cover.file.name}]` : (cover.url || 'assets/總課程表.jpg');
    }
}

function renderDmPagesStrip() {
    const strip = document.getElementById('dm-pages-strip');
    const countEl = document.getElementById('dm-pages-count');
    if (countEl) countEl.textContent = dmPages.length;
    if (!strip) return;

    strip.innerHTML = dmPages.map((p, idx) => {
        const src = String(p.previewUrl || p.url || 'assets/總課程表.jpg').replace(/"/g, '&quot;');
        return `
            <div class="dm-page-chip ${idx === 0 ? 'is-cover' : ''}">
                <span class="dm-page-chip-badge">${idx === 0 ? '第 1 頁 (封面)' : `第 ${idx + 1} 頁`}</span>
                <img src="${src}" alt="第 ${idx + 1} 頁">
                <div class="dm-page-chip-actions">
                    <button type="button" class="dm-page-mini-btn" title="往前移一頁" ${idx === 0 ? 'disabled' : ''} onclick="moveDmPage(${idx}, -1)">◀</button>
                    <button type="button" class="dm-page-mini-btn" title="往後移一頁" ${idx === dmPages.length - 1 ? 'disabled' : ''} onclick="moveDmPage(${idx}, 1)">▶</button>
                    <button type="button" class="dm-page-mini-btn" title="AI 辨識此頁文字" onclick="extractDmFromPage(${idx})">✨</button>
                    <button type="button" class="dm-page-mini-btn is-del" title="移除此頁" ${dmPages.length <= 1 ? 'disabled' : ''} onclick="removeDmPage(${idx})">✕</button>
                </div>
            </div>
        `;
    }).join('');
}

function moveDmPage(index, dir) {
    const target = index + dir;
    if (index < 0 || target < 0 || target >= dmPages.length) return;
    const [item] = dmPages.splice(index, 1);
    dmPages.splice(target, 0, item);
    syncCoverPreviewFromPages();
    renderDmPagesStrip();
}

function removeDmPage(index) {
    if (dmPages.length <= 1) {
        alert('至少需保留 1 頁封面 DM！');
        return;
    }
    dmPages.splice(index, 1);
    syncCoverPreviewFromPages();
    renderDmPagesStrip();
}

function extractDmFromPage(index) {
    const page = dmPages[index];
    if (!page) return;
    const target = page.file || page.url;
    if (!target) return;
    extractDmAndAutofill(target);
}

function openCourseLightboxAdmin(courseId) {
    const course = allCoursesCache.find(c => String(c.id) === String(courseId));
    if (!course || !window.Source31Courses) return;
    const imgs = Array.isArray(course.dm_images) && course.dm_images.length > 0
        ? course.dm_images
        : [course.dm_image_url];
    window.Source31Courses.openLightbox(imgs, course.title, 0);
}

function initCourseDmForm() {
    const dropzone = document.getElementById('dm-dropzone');
    const fileInput = document.getElementById('dm-file-input');
    const extraBtn = document.getElementById('btn-add-extra-dm');
    const extraInput = document.getElementById('dm-extra-file-input');
    const urlInput = document.getElementById('course-dm-url');
    const form = document.getElementById('course-dm-form');

    // 預設一列方案欄位與起始頁
    resetOptionRows([{ label: '標準方案', price: 1500 }]);
    syncCoverPreviewFromPages();
    renderDmPagesStrip();

    if (dropzone && fileInput) {
        dropzone.addEventListener('click', () => fileInput.click());
        dropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        });
        dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
        dropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                handleSelectedDmFiles(e.dataTransfer.files, true);
            }
        });
        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                handleSelectedDmFiles(e.target.files, true);
                e.target.value = '';
            }
        });
    }

    if (extraBtn && extraInput) {
        extraBtn.addEventListener('click', () => {
            if (dmPages.length >= MAX_DM_PAGES) {
                alert(`每個項目最多可上傳 ${MAX_DM_PAGES} 頁補充 DM！`);
                return;
            }
            extraInput.click();
        });
        extraInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                handleSelectedDmFiles(e.target.files, false);
                e.target.value = '';
            }
        });
    }

    if (urlInput) {
        urlInput.addEventListener('input', () => {
            const val = urlInput.value.trim();
            if (val && !val.startsWith('[本機已選圖檔：')) {
                dmPages[0] = { file: null, url: val, previewUrl: val };
                const previewImg = document.getElementById('dm-preview-img');
                if (previewImg) previewImg.src = val;
                renderDmPagesStrip();
            }
        });
    }

    const ocrBtn = document.getElementById('btn-run-dm-ocr');
    if (ocrBtn) {
        ocrBtn.addEventListener('click', () => {
            const cover = dmPages[0];
            const urlVal = urlInput ? urlInput.value.trim() : '';
            const target = (cover && cover.file)
                || (cover && cover.url)
                || (urlVal && !urlVal.startsWith('[本機已選圖檔：') ? urlVal : '');
            if (!target) {
                alert('請先上傳 DM 圖片或填入圖片網址！');
                return;
            }
            extractDmAndAutofill(target);
        });
    }

    initGeminiKeyControls();

    ['course-title', 'course-category', 'course-duration', 'course-tag', 'course-desc'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => el.classList.remove('field-needs-review'));
            el.addEventListener('change', () => el.classList.remove('field-needs-review'));
        }
    });
    const optContainer = document.getElementById('course-options-container');
    if (optContainer) {
        optContainer.addEventListener('input', () => optContainer.classList.remove('field-needs-review'));
    }

    if (form) {
        form.addEventListener('submit', handleCourseSubmit);
    }
}

function pickExistingDm(path) {
    dmPages[0] = { file: null, url: path, previewUrl: path };
    syncCoverPreviewFromPages();
    renderDmPagesStrip();
}

async function handleSelectedDmFiles(fileList, isPrimaryDropzone) {
    const files = Array.from(fileList || []).filter(f => f && f.type.startsWith('image/'));
    if (files.length === 0) return;

    const newEntries = await Promise.all(
        files.map(async f => ({
            file: f,
            url: '',
            previewUrl: await fileToPreviewDataUrl(f)
        }))
    );

    let truncated = false;
    if (isPrimaryDropzone) {
        if (newEntries.length === 1) {
            dmPages[0] = newEntries[0];
        } else {
            const combined = [...newEntries, ...dmPages.slice(1)];
            if (combined.length > MAX_DM_PAGES) truncated = true;
            dmPages = combined.slice(0, MAX_DM_PAGES);
        }
    } else {
        const available = MAX_DM_PAGES - dmPages.length;
        if (newEntries.length > available) truncated = true;
        dmPages = [...dmPages, ...newEntries.slice(0, Math.max(0, available))];
    }

    syncCoverPreviewFromPages();
    renderDmPagesStrip();

    if (truncated) {
        alert(`每個項目最多保留 ${MAX_DM_PAGES} 頁 DM／補充頁，超出部分已略過。`);
    }

    // 新增上架且為主圖上傳時，自動擷取第 1 頁重點文字並填表
    if (isPrimaryDropzone && !document.getElementById('course-edit-id').value && newEntries[0]) {
        extractDmAndAutofill(newEntries[0].file);
    }
}

// ========================
// DM 重點文字自動擷取與自動填表（Gemini AI ＋ 免費繁中 OCR 雙引擎）
// ========================
function loadTesseractScript() {
    if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
        return Promise.resolve(window.Tesseract);
    }
    if (tesseractLoaderPromise) return tesseractLoaderPromise;
    tesseractLoaderPromise = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        s.onload = () => resolve(window.Tesseract);
        s.onerror = () => reject(new Error('無法載入離線繁體中文 OCR 引擎，請檢查網路連線或手動填寫'));
        document.head.appendChild(s);
    });
    return tesseractLoaderPromise;
}

let serverGeminiConfigured = false;

function initGeminiKeyControls() {
    const inputEl = document.getElementById('admin-gemini-key-input');
    const saveBtn = document.getElementById('btn-save-gemini-key');
    const clearBtn = document.getElementById('btn-clear-gemini-key');
    const badgeEl = document.getElementById('dm-ai-engine-badge');
    const ocrStatusEl = document.getElementById('dm-ocr-status');

    function refreshBadge() {
        const stored = localStorage.getItem(GEMINI_KEY_STORAGE) || '';
        if (inputEl && stored && !inputEl.value) {
            inputEl.value = stored;
        }
        if (badgeEl) {
            if (serverGeminiConfigured) {
                badgeEl.textContent = '🟢 伺服器已安全啟用「Gemini AI 視覺精準辨識」（兩位管理員在任何電腦／手機皆免填金鑰直接使用！）';
            } else if (stored) {
                badgeEl.textContent = '🟢 目前已啟用「Gemini AI 視覺精準辨識」（使用此瀏覽器設定的金鑰）';
            } else {
                badgeEl.textContent = '🟡 目前未填入免費 Gemini Key，將使用瀏覽器高對比繁中 OCR（藝術字建議貼上免費 Key）';
            }
        }
        if (ocrStatusEl && serverGeminiConfigured && !document.getElementById('course-edit-id')?.value) {
            ocrStatusEl.textContent = '✨ 上傳新 DM 圖檔後將自動由 Gemini AI 視覺模型精準擷取重點並填入右側欄位；不確定欄位會以黃框標示。';
        }
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const val = (inputEl ? inputEl.value : '').trim();
            if (!val) {
                alert('請貼上 Google AI Studio 的 Gemini API Key（AIza 開頭）');
                return;
            }
            localStorage.setItem(GEMINI_KEY_STORAGE, val);
            refreshBadge();
            alert('✅ 已儲存於此瀏覽器！下次上傳或點擊「擷取目前 DM」就會使用 Gemini AI 辨識。');
        });
    }

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            localStorage.removeItem(GEMINI_KEY_STORAGE);
            if (inputEl) inputEl.value = '';
            refreshBadge();
        });
    }

    refreshBadge();

    if (window.location.protocol !== 'file:') {
        fetch('/api/parse-dm')
            .then(r => r.ok ? r.json() : null)
            .then(json => {
                if (json && json.serverGeminiConfigured) {
                    serverGeminiConfigured = true;
                    refreshBadge();
                }
            })
            .catch(() => { /* ignore */ });
    }
}

function cleanOcrChineseText(rawText) {
    let text = String(rawText || '')
        .replace(/\r/g, '')
        .replace(/[|｜¦]/g, '｜');

    // 反覆消除同行中文漢字／常見全形標點之間的 OCR 誤插空白（保留換行，避免把兩行合併）
    for (let i = 0; i < 4; i++) {
        text = text.replace(/([\u4e00-\u9fff，。、：；！？（）【】《》「」＋＆])[ \t]+([\u4e00-\u9fff，。、：；！？（）【】《》「」＋＆])/g, '$1$2');
    }
    text = text
        .replace(/(\d)[ \t]+(分[ \t]*鐘|小[ \t]*時|堂|週|元)/g, '$1$2')
        .replace(/(分)[ \t]+(鐘)/g, '$1$2')
        .replace(/(小)[ \t]+(時)/g, '$1$2');

    const cleanedLines = text
        .split('\n')
        .map(line => line.replace(/[ \t]{2,}/g, ' ').trim())
        .filter(line => {
            if (line.length < 2) return false;
            const usefulChars = line.match(/[\u4e00-\u9fffA-Za-z0-9]/g) || [];
            // 過濾純符號或低信噪比亂碼行
            if (usefulChars.length === 0) return false;
            if (line.length >= 4 && usefulChars.length / line.length < 0.35) return false;
            return true;
        });

    return cleanedLines.join('\n').trim();
}

function preprocessImageForOcr(fileOrUrl) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        let objectUrl = null;

        img.onerror = () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            reject(new Error('無法載入圖片進行高對比前處理'));
        };

        img.onload = () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            const targetW = Math.min(1800, Math.max(img.width, Math.round(img.width * 1.6)));
            const scale = targetW / Math.max(1, img.width);
            const w = Math.round(img.width * scale);
            const h = Math.round(img.height * scale);

            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);

            // 灰階 + 對比拉伸，大幅降低彩色海報底紋對繁中 OCR 的干擾
            try {
                const imgData = ctx.getImageData(0, 0, w, h);
                const d = imgData.data;
                for (let i = 0; i < d.length; i += 4) {
                    const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
                    const stretched = Math.max(0, Math.min(255, Math.round((gray - 128) * 1.45 + 128)));
                    d[i] = stretched;
                    d[i + 1] = stretched;
                    d[i + 2] = stretched;
                }
                ctx.putImageData(imgData, 0, 0);
            } catch (_) {
                // 跨域圖片若受 canvas 限制則直接沿用已放大的清晰原圖
            }

            resolve(canvas.toDataURL('image/png'));
        };

        if (fileOrUrl instanceof File) {
            objectUrl = URL.createObjectURL(fileOrUrl);
            img.src = objectUrl;
        } else {
            img.src = String(fileOrUrl);
        }
    });
}

function parseDmTextLocally(rawText, mode) {
    const cleanText = cleanOcrChineseText(rawText);
    const lines = cleanText
        .split('\n')
        .map(l => l.trim().replace(/^[\s•·▪►▶★☆✦✧◆◇○●]+/, '').trim())
        .filter(l => l.length >= 2);

    const uncertain = new Set();

    // 1. 精準對應 7 大直覺分類
    const allLower = cleanText.toLowerCase();
    let category = mode === 'services' ? '身體理療與精油' : 'AI 與科技應用';
    let categoryMatched = true;
    if (/八字|塔羅|占卜|卜卦|靈數|命理|催眠|秘境森林|生命藍圖/.test(cleanText)) {
        category = '命理諮詢與心靈療癒';
    } else if (/頌缽|水晶缽|水晶療癒|音場|走缽|音療共振|頻率共振/.test(cleanText)) {
        category = '音療與能量療癒';
    } else if (/理療|撥筋|艾灸|遠紅外|紅砭石|推拿|經絡|淋巴|靈氣|彩虹飲食|呵護/.test(cleanText)) {
        category = '身體理療與精油';
    } else if (/ai|智能|chatgpt|gemini|神隊友|短影音|科技/.test(allLower)) {
        category = 'AI 與科技應用';
    } else if (/非洲鼓|手碟|空靈鼓|古琴|律動|節奏|鼓樂|音樂會/.test(cleanText)) {
        category = '音樂與身心律動';
    } else if (/書法|靜心練習|畫日月|心靈對話|美學|書藝/.test(cleanText)) {
        category = '書藝靜心與美學';
    } else if (/居家芳療|調油|手作|精油diy|自主健康/.test(allLower)) {
        category = '芳療與生活手作';
    } else {
        categoryMatched = false;
        uncertain.add('category');
    }

    // 2. 推斷課程/服務名稱（第一個非電話/網址/純價格/純日期的有效標題行）
    const titleCandidates = lines.filter(l => {
        if (l.length < 3 || l.length > 30) return false;
        if (/^(?:https?:\/\/|line|tel|phone|地址|時間|日期|報名|費用|價格|原價|優惠|地點|電話|主辦)/i.test(l)) return false;
        if (/^\d{4}[\/.\-]\d{1,2}/.test(l) || /^09\d{2}/.test(l) || /^02\-?\d{4}/.test(l)) return false;
        if (/^(?:NT\$|\$|＄)?\s*[\d,]+\s*元?$/.test(l)) return false;
        if (/^源點身&?心靈/.test(l)) return false;
        return true;
    });
    const title = titleCandidates[0] || '';
    if (!title) uncertain.add('title');

    // 3. 推斷時長/堂數
    const durMatch = cleanText.match(/(?:一期\s*\d+\s*堂|共\s*\d+\s*堂(?:課)?|每堂\s*\d+\s*(?:分鐘|小時)|\d+\s*(?:分鐘|小時|堂課|堂|週))/);
    const duration = durMatch ? durMatch[0].replace(/\s+/g, '') : '';
    if (!duration) uncertain.add('duration');

    // 4. 推斷價格與方案選項
    const options = [];
    const seenKeys = new Set();
    lines.forEach(line => {
        const priceMatches = [
            ...line.matchAll(/(?:NT\s*\$|NTD|＄|\$)\s*([\d,]{2,6})/gi),
            ...line.matchAll(/([\d,]{3,6})\s*元/g),
            ...line.matchAll(/(?:費用|定價|原價|早鳥價?|優惠價?|推廣價?|體驗價?|報名費|單堂|一期|一對一|一對多|團體班)[^\d]{0,6}([\d,]{3,6})/g)
        ];
        priceMatches.forEach(m => {
            const numStr = (m[1] || m[2] || m[3] || '').replace(/,/g, '');
            const price = parseInt(numStr, 10);
            if (!Number.isFinite(price) || price < 50 || price > 200000) return;
            if (price >= 2020 && price <= 2035 && /202\d\s*[年\/\-.]/.test(line)) return;

            let label = line
                .replace(/(?:NT\s*\$|NTD|＄|\$)\s*[\d,]+/gi, '')
                .replace(/[\d,]+\s*元/g, '')
                .replace(/[：:\/\-—]+$/g, '')
                .replace(/^(?:費用|報名費|課程費用)[：:]?\s*/g, '')
                .replace(/\s+/g, ' ')
                .trim();

            if (!label || label.length < 2) {
                label = duration ? `標準方案 (${duration})` : '標準報名方案';
            } else if (label.length > 24) {
                label = label.slice(0, 24) + '…';
            }
            const key = `${label}-${price}`;
            if (!seenKeys.has(key) && options.length < 4) {
                seenKeys.add(key);
                options.push({ label, price });
            }
        });
    });

    if (options.length === 0) {
        options.push({ label: duration ? `標準方案 (${duration})` : '標準報名方案', price: 0 });
        uncertain.add('price');
    }

    // 5. 推斷特色標籤（不與標題重複）
    let tag = '';
    if (/早鳥|優惠|特價|買\s*\d+\s*送\s*\d+/.test(cleanText)) tag = '優惠方案';
    else if (/含租|贈|送/.test(cleanText)) tag = '含材／租借';
    else if (/八字/.test(cleanText)) tag = '八字能量諮詢';
    else if (/ai|智能/i.test(cleanText)) tag = 'AI 實作';
    else if (/頌缽|手碟|音療/.test(cleanText)) tag = '聲音共振療癒';
    else if (/精油|芳療|撥筋|理療/.test(cleanText)) tag = '身心調理';
    else if (/塔羅|占卜|書法/.test(cleanText)) tag = '心靈靜心';
    else uncertain.add('tag');

    // 6. 重點介紹說明
    const descLines = lines.filter(l => l !== title).slice(0, 8);
    let description = descLines.join('｜').trim();
    if (description.length > 180) {
        description = description.slice(0, 177) + '…';
    }
    if (description.length < 15) {
        uncertain.add('description');
    }

    if (!categoryMatched && mode === 'services') {
        category = '身體理療與精油';
    }

    return {
        title,
        category,
        duration,
        tag,
        description,
        options,
        raw_text: cleanText,
        uncertain_fields: Array.from(uncertain)
    };
}

function applyExtractedDmToForm(data, engineLabel) {
    const fieldMap = {
        title: { id: 'course-title', label: '課程／服務名稱' },
        category: { id: 'course-category', label: '所屬分類' },
        region: { id: 'course-region', label: '開課／服務區域' },
        duration: { id: 'course-duration', label: '課程時長／堂數' },
        tag: { id: 'course-tag', label: '特色標籤' },
        description: { id: 'course-desc', label: '課程介紹說明' },
        price: { id: 'course-options-container', label: '方案與價格' }
    };

    Object.values(fieldMap).forEach(({ id }) => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('field-needs-review');
    });

    if (data.title) document.getElementById('course-title').value = data.title;
    if (data.category) {
        const catSelect = document.getElementById('course-category');
        const hasOpt = Array.from(catSelect.options).some(o => o.value === data.category);
        if (hasOpt) catSelect.value = data.category;
    }
    if (data.region) {
        const regSelect = document.getElementById('course-region');
        if (regSelect && Array.from(regSelect.options).some(o => o.value === data.region)) {
            regSelect.value = data.region;
        }
    }
    if (data.instructor_name && document.getElementById('course-instructor') && !document.getElementById('course-instructor').value.trim()) {
        document.getElementById('course-instructor').value = data.instructor_name;
    }
    if (data.duration !== undefined) document.getElementById('course-duration').value = data.duration || '';
    if (data.tag !== undefined) document.getElementById('course-tag').value = data.tag || '';
    if (data.description) document.getElementById('course-desc').value = data.description;

    if (Array.isArray(data.options) && data.options.length > 0) {
        resetOptionRows(data.options);
    }

    const rawEl = document.getElementById('dm-ocr-raw-text');
    if (rawEl) rawEl.value = data.raw_text || '';

    const uncertainList = Array.isArray(data.uncertain_fields) ? data.uncertain_fields : [];
    const uncertainLabels = [];
    uncertainList.forEach(key => {
        const item = fieldMap[key];
        if (!item) return;
        const el = document.getElementById(item.id);
        if (el) el.classList.add('field-needs-review');
        uncertainLabels.push(item.label);
    });

    const statusEl = document.getElementById('dm-ocr-status');
    const uncertainBox = document.getElementById('dm-ocr-uncertain');
    if (statusEl) {
        statusEl.textContent = `✅ 已完成「${engineLabel}」，並自動填入右側欄位！請核對內容後點擊上架。`;
    }
    if (uncertainBox) {
        if (uncertainLabels.length > 0) {
            uncertainBox.style.display = 'block';
            uncertainBox.textContent = `⚠️ 以下黃框欄位海報未明寫或辨識較不確定，請手動確認或補填：${uncertainLabels.join('、')}`;
        } else {
            uncertainBox.style.display = 'none';
        }
    }
}

async function sourceToCompressedDataUrl(fileOrUrl) {
    if (fileOrUrl instanceof File) {
        const { dataUrl } = await compressImageToBlobAndDataUrl(fileOrUrl, 1400, 0.86);
        return dataUrl;
    }
    const resp = await fetch(String(fileOrUrl));
    if (!resp.ok) throw new Error('無法讀取此 DM 圖片檔案');
    const blob = await resp.blob();
    const fakeFile = new File([blob], 'dm-source.jpg', { type: blob.type || 'image/jpeg' });
    const { dataUrl } = await compressImageToBlobAndDataUrl(fakeFile, 1400, 0.86);
    return dataUrl;
}

async function extractDmAndAutofill(fileOrUrl) {
    const statusEl = document.getElementById('dm-ocr-status');
    const uncertainBox = document.getElementById('dm-ocr-uncertain');
    const btn = document.getElementById('btn-run-dm-ocr');

    if (uncertainBox) uncertainBox.style.display = 'none';
    if (btn) btn.disabled = true;
    if (statusEl) statusEl.textContent = '⏳ 正在分析 DM 圖片文字與價格，請稍候...';

    try {
        const dataUrl = await sourceToCompressedDataUrl(fileOrUrl);

        // 1. 優先嘗試後端 Gemini AI 視覺解析（讀取環境變數或後台輸入的免費 Gemini API Key）
        const sb = window.supabaseClient;
        let token = '';
        if (sb && sb.auth) {
            const { data } = await sb.auth.getSession();
            token = data && data.session ? data.session.access_token : '';
        }
        const customGeminiKey = (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
        let geminiFallbackReason = '';

        if (token && window.location.protocol !== 'file:') {
            try {
                const headers = {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                };
                if (customGeminiKey) headers['x-gemini-api-key'] = customGeminiKey;

                const apiRes = await fetch('/api/parse-dm', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        imageBase64: dataUrl,
                        mimeType: 'image/jpeg',
                        catalogMode: currentCatalogMode,
                        categories: allCategoriesCache.map(c => ({ name: c.name, section: c.section })),
                        regions: allRegionsCache.map(r => r.name)
                    })
                });
                if (apiRes.ok) {
                    const json = await apiRes.json();
                    if (json.mode === 'gemini' && json.extracted) {
                        applyExtractedDmToForm(
                            json.extracted,
                            `Gemini AI 視覺精準辨識（${json.model || 'Gemini'}）`
                        );
                        return;
                    }
                    geminiFallbackReason = json.reason || 'gemini_fallback';
                } else {
                    geminiFallbackReason = `HTTP ${apiRes.status}`;
                }
            } catch (apiErr) {
                geminiFallbackReason = apiErr && apiErr.message ? apiErr.message : 'network_error';
            }
        } else if (!token) {
            geminiFallbackReason = '未偵測到管理員登入 Token';
        }

        // 2. 免費基礎方案：先放大並轉高對比灰階，再執行 Tesseract.js 繁體中文 + 英文 OCR
        if (statusEl) statusEl.textContent = '⏳ 正在進行影像去背景高對比處理與繁中 OCR 辨識...';
        let ocrImageUrl = dataUrl;
        try {
            ocrImageUrl = await preprocessImageForOcr(fileOrUrl);
        } catch (_) {
            ocrImageUrl = dataUrl;
        }

        const Tesseract = await loadTesseractScript();
        const ocrResult = await Tesseract.recognize(ocrImageUrl, 'chi_tra+eng', {
            logger: (m) => {
                if (m && m.status === 'recognizing text' && statusEl) {
                    const pct = Math.round((m.progress || 0) * 100);
                    statusEl.textContent = `⏳ 正在辨識 DM 文字與金額... ${pct}%`;
                }
            }
        });

        const rawText = ocrResult && ocrResult.data ? ocrResult.data.text : '';
        const parsed = parseDmTextLocally(rawText, currentCatalogMode);
        const fallbackLabel = geminiFallbackReason
            ? `免費基礎 OCR（Gemini 未啟用原因：${geminiFallbackReason}）`
            : '免費基礎 OCR（若海報為彩色／藝術字建議下方填入免費 Gemini Key 升級）';
        applyExtractedDmToForm(parsed, fallbackLabel);
    } catch (err) {
        if (statusEl) {
            statusEl.textContent = `⚠️ 自動擷取未成功（${err.message}），您仍可直接手動填寫右側欄位上架。`;
        }
    } finally {
        if (btn) btn.disabled = false;
    }
}

window.cleanOcrChineseText = cleanOcrChineseText;
window.parseDmTextLocally = parseDmTextLocally;
window.setStatusFilter = setStatusFilter;

// 將圖片等比例壓縮（預設寬度最大 1000px，JPEG 0.82）以便快速上傳與載入
function compressImageToBlobAndDataUrl(file, maxW = 1000, quality = 0.82) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = (ev) => {
            const img = new Image();
            img.onerror = reject;
            img.onload = () => {
                const scale = Math.min(1, maxW / img.width);
                const w = Math.round(img.width * scale);
                const h = Math.round(img.height * scale);
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, w, h);
                ctx.drawImage(img, 0, 0, w, h);

                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                canvas.toBlob((blob) => resolve({ blob, dataUrl }), 'image/jpeg', quality);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadSingleDmPage(page) {
    if (!page) return 'assets/總課程表.jpg';
    if (!page.file) return page.url || 'assets/總課程表.jpg';

    const { blob } = await compressImageToBlobAndDataUrl(page.file, 1000, 0.82);

    // 優先上傳至 Supabase Storage bucket `course-dms`
    try {
        const fileName = `dm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error: uploadErr } = await supabaseClient.storage
            .from('course-dms')
            .upload(fileName, blob, { contentType: 'image/jpeg', upsert: false });

        if (!uploadErr) {
            const { data: pubData } = supabaseClient.storage.from('course-dms').getPublicUrl(fileName);
            if (pubData && pubData.publicUrl) {
                return pubData.publicUrl;
            }
        }
    } catch (err) {
        console.warn('Supabase Storage 尚未建立，自動改用最佳化內嵌圖檔存檔：', err.message);
    }

    // 備援：回傳較精巧壓縮的 Data URL，確保零失敗也能立刻上架多頁
    const { dataUrl } = await compressImageToBlobAndDataUrl(page.file, 920, 0.78);
    return dataUrl;
}

async function uploadAllDmPages() {
    if (!dmPages || dmPages.length === 0) {
        const manualUrl = (document.getElementById('course-dm-url')?.value || '').trim();
        const fallback = manualUrl && !manualUrl.startsWith('[本機已選圖檔：') ? manualUrl : 'assets/總課程表.jpg';
        return { coverUrl: fallback, allUrls: [fallback] };
    }
    const urls = await Promise.all(dmPages.slice(0, MAX_DM_PAGES).map(uploadSingleDmPage));
    const uniqueUrls = [...new Set(urls.filter(Boolean))];
    if (uniqueUrls.length === 0) uniqueUrls.push('assets/總課程表.jpg');
    return { coverUrl: uniqueUrls[0], allUrls: uniqueUrls };
}

function resetOptionRows(options) {
    const container = document.getElementById('course-options-container');
    if (!container) return;
    container.innerHTML = '';
    (options && options.length ? options : [{ label: '標準方案', price: 1500 }]).forEach(opt => {
        addOptionRow(opt.label, opt.price);
    });
}

function addOptionRow(label = '', price = 0) {
    const container = document.getElementById('course-options-container');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'option-row';
    row.innerHTML = `
        <input type="text" class="form-control opt-label" style="padding: 0.65rem;" placeholder="方案名稱（例：單堂體驗 / 一期6堂）" value="${String(label).replace(/"/g, '&quot;')}" required>
        <input type="number" class="form-control opt-price" style="padding: 0.65rem;" placeholder="價格(0=諮詢)" min="0" value="${Number(price) || 0}" required>
        <button type="button" class="btn-admin" style="padding: 0.55rem 0.8rem; color: #ef4444;" onclick="this.parentElement.remove()">✕</button>
    `;
    container.appendChild(row);
}

function collectOptionRows() {
    const rows = document.querySelectorAll('#course-options-container .option-row');
    const list = [];
    rows.forEach(row => {
        const label = row.querySelector('.opt-label').value.trim();
        const price = Math.max(0, parseInt(row.querySelector('.opt-price').value || '0', 10) || 0);
        if (label) list.push({ label, price });
    });
    return list.length > 0 ? list : [{ label: '標準方案', price: 0 }];
}

async function loadCoursesAdmin() {
    const sourceBadge = document.getElementById('courses-source-badge');
    const { courses, source } = await window.Source31Courses.fetchCourses(true);
    allCoursesCache = courses;

    const courseItems = courses.filter(c => getCategorySection(c.category) === 'courses');
    const serviceItems = courses.filter(c => getCategorySection(c.category) === 'services');
    const eventItems = courses.filter(c => getCategorySection(c.category) === 'events');

    const activeCoursesCount = courseItems.filter(c => c.is_active !== false).length;
    const activeServicesCount = serviceItems.filter(c => c.is_active !== false).length;

    const statCoursesEl = document.getElementById('stat-courses-active');
    const statServicesEl = document.getElementById('stat-services-active');
    const navCoursesEl = document.getElementById('nav-courses-count');
    const navServicesEl = document.getElementById('nav-services-count');
    const navEventsEl = document.getElementById('nav-events-count');

    if (statCoursesEl) statCoursesEl.textContent = activeCoursesCount;
    if (statServicesEl) statServicesEl.textContent = activeServicesCount;
    if (navCoursesEl) navCoursesEl.textContent = courseItems.length;
    if (navServicesEl) navServicesEl.textContent = serviceItems.length;
    if (navEventsEl) navEventsEl.textContent = eventItems.length;

    if (sourceBadge) {
        sourceBadge.textContent = source === 'supabase'
            ? '🟢 已同步雲端資料庫（前台即時生效）'
            : '🟡 目前顯示內建預設資料（點右上方「一鍵匯入」可同步到雲端）';
    }

    renderCoursesTable();
    renderRegionsTable();
}

let isReorderingCourses = false;
let lastMovedCourseId = null;

function renderCoursesTable() {
    const tbody = document.getElementById('admin-courses-list');
    if (!tbody) return;

    let list = allCoursesCache.filter(c => getCategorySection(c.category) === currentCatalogMode);

    if (currentStatusFilter === 'active') {
        list = list.filter(c => c.is_active !== false);
    } else if (currentStatusFilter === 'inactive') {
        list = list.filter(c => c.is_active === false);
    }

    if (currentRegionFilter && currentRegionFilter !== 'all') {
        list = list.filter(c => (c.region || '台北') === currentRegionFilter);
    }

    const emptyLabelMap = { courses: '多元課程 DM', services: '療癒服務', events: '交流會活動' };
    const emptyLabel = emptyLabelMap[currentCatalogMode] || '多元課程 DM';
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 2rem; color: #64748b;">目前此分類或區域沒有符合條件的${emptyLabel}，可從上方表單新增或切換篩選。</td></tr>`;
        return;
    }

    const moveDisabledNote = currentRegionFilter !== 'all' ? '請先切回「全部區域」即可上下排序' : '';
    tbody.innerHTML = list.map((c, idx) => {
        const optsText = c.options.map(o => `${o.label}：${o.price > 0 ? 'NT$ ' + o.price.toLocaleString() : '諮詢報價'}`).join('<br>');
        const isActive = c.is_active !== false;
        const movedClass = String(c.id) === String(lastMovedCourseId) ? 'order-row-moved' : '';
        const regionBadge = `<span style="display:inline-block;background:#eff6ff;color:#1e40af;border:1px solid #dbeafe;padding:1px 7px;border-radius:999px;font-size:0.74rem;font-weight:600;margin-right:4px;">📍 ${c.region || '台北'}</span>`;
        const instBadge = c.instructor_name ? `<span style="font-size:0.76rem;color:#475569;">・👤 ${c.instructor_name}</span>` : '';
        const pageCount = Array.isArray(c.dm_images) && c.dm_images.length > 0 ? c.dm_images.length : 1;
        const pageBadge = pageCount > 1
            ? `<div style="margin-top:3px;font-size:0.72rem;font-weight:700;color:#2f5b54;">📑 共 ${pageCount} 頁</div>`
            : '';
        return `
            <tr class="${movedClass}">
                <td>
                    <div class="order-ctrl-wrap">
                        <span class="order-rank-num">#${idx + 1}</span>
                        <button type="button" class="order-move-btn" title="${moveDisabledNote || '往上移一位'}" aria-label="往上移一位" ${idx === 0 || isReorderingCourses || currentRegionFilter !== 'all' ? 'disabled' : ''} onclick="moveCourseOrder(${c.id}, -1)">▲</button>
                        <button type="button" class="order-move-btn" title="${moveDisabledNote || '往下移一位'}" aria-label="往下移一位" ${idx === list.length - 1 || isReorderingCourses || currentRegionFilter !== 'all' ? 'disabled' : ''} onclick="moveCourseOrder(${c.id}, 1)">▼</button>
                    </div>
                </td>
                <td>
                    <img src="${c.dm_image_url}" alt="${c.title}" class="table-thumb" onclick="openCourseLightboxAdmin(${c.id})">
                    ${pageBadge}
                </td>
                <td>
                    <div style="font-weight: 700;">${c.title} ${c.is_featured ? '<span style="color:#d97706;font-size:0.75rem;">★首頁精選</span>' : ''}</div>
                    <div style="font-size: 0.82rem; color: #64748b; margin-top: 2px;">${regionBadge}${c.category}${c.duration ? '・' + c.duration : ''}${instBadge}</div>
                </td>
                <td style="font-size: 0.84rem; line-height: 1.5;">${optsText}</td>
                <td>
                    <span class="status-badge ${isActive ? 'status-completed' : 'status-cancelled'}">
                        ${isActive ? '🟢 上架中' : '🔴 已下架'}
                    </span>
                </td>
                <td style="white-space: nowrap;">
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="editCourse(${c.id})">編輯</button>
                    <button type="button" class="btn-admin toggle-status-btn ${isActive ? 'is-take-down' : 'is-republish'}" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="toggleCourseActive(${c.id}, ${!isActive})">${isActive ? '下架' : '重新上架'}</button>
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem; color: #ef4444;" onclick="deleteCourse(${c.id})">刪除</button>
                </td>
            </tr>
        `;
    }).join('');
}

async function moveCourseOrder(courseId, direction) {
    if (isReorderingCourses) return;

    const sectionList = allCoursesCache.filter(c => getCategorySection(c.category) === currentCatalogMode);

    let visibleList = sectionList;
    if (currentStatusFilter === 'active') {
        visibleList = sectionList.filter(c => c.is_active !== false);
    } else if (currentStatusFilter === 'inactive') {
        visibleList = sectionList.filter(c => c.is_active === false);
    }

    const visIdx = visibleList.findIndex(c => String(c.id) === String(courseId));
    const targetVisIdx = visIdx + direction;
    if (visIdx < 0 || targetVisIdx < 0 || targetVisIdx >= visibleList.length) return;

    const fromSecIdx = sectionList.findIndex(c => String(c.id) === String(visibleList[visIdx].id));
    const toSecIdx = sectionList.findIndex(c => String(c.id) === String(visibleList[targetVisIdx].id));
    if (fromSecIdx < 0 || toSecIdx < 0) return;

    const [moved] = sectionList.splice(fromSecIdx, 1);
    sectionList.splice(toSecIdx, 0, moved);

    const changedUpdates = [];
    const newOrderMap = new Map();
    sectionList.forEach((item, i) => {
        const nextSort = (i + 1) * 10;
        if (Number(item.sort_order) !== nextSort) {
            changedUpdates.push({ id: item.id, sort_order: nextSort });
        }
        item.sort_order = nextSort;
        newOrderMap.set(String(item.id), nextSort);
    });

    isReorderingCourses = true;
    lastMovedCourseId = courseId;

    const otherItems = allCoursesCache.filter(c => !newOrderMap.has(String(c.id)));
    allCoursesCache = [...sectionList, ...otherItems].sort(
        (a, b) => Number(a.sort_order ?? 100) - Number(b.sort_order ?? 100)
    );

    renderCoursesTable();
    const badge = document.getElementById('courses-source-badge');
    if (badge) badge.textContent = '⏳ 正在儲存新排序...';

    try {
        const results = await Promise.all(
            changedUpdates.map(u =>
                supabaseClient
                    .from('courses')
                    .update({ sort_order: u.sort_order, updated_at: new Date().toISOString() })
                    .eq('id', u.id)
            )
        );
        const failed = results.find(r => r && r.error);
        if (failed) throw failed.error;

        if (window.Source31Courses) {
            try {
                localStorage.setItem(window.Source31Courses.LOCAL_CACHE_KEY, JSON.stringify(allCoursesCache));
            } catch (_) { /* ignore quota */ }
        }
        if (badge) badge.textContent = '🟢 排序已儲存至雲端（前台即時生效）';
    } catch (err) {
        console.error('儲存排序失敗：', err);
        alert('❌ 排序儲存失敗：' + err.message);
        await loadCoursesAdmin();
    } finally {
        isReorderingCourses = false;
        renderCoursesTable();
        setTimeout(() => { lastMovedCourseId = null; }, 950);
    }
}

async function handleCourseSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-course');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ 正在上傳 DM 並發布...';

    try {
        const { coverUrl, allUrls } = await uploadAllDmPages();
        const options = collectOptionRows();
        const basePrice = Number(options[0].price) || 0;
        const editId = document.getElementById('course-edit-id').value;

        const selectedCat = document.getElementById('course-category').value;
        const selectedReg = document.getElementById('course-region') ? document.getElementById('course-region').value : '台北';
        const instructorInput = document.getElementById('course-instructor');
        const payload = {
            title: document.getElementById('course-title').value.trim(),
            category: selectedCat,
            region: selectedReg || '台北',
            instructor_name: instructorInput ? instructorInput.value.trim() : '',
            tag: document.getElementById('course-tag').value.trim() || selectedCat,
            duration: document.getElementById('course-duration').value.trim(),
            base_price: basePrice,
            price_label: basePrice > 0 ? `NT$ ${basePrice.toLocaleString()}` : '諮詢報價',
            options,
            description: document.getElementById('course-desc').value.trim(),
            dm_image_url: coverUrl,
            dm_images: allUrls,
            is_featured: document.getElementById('course-featured').checked,
            is_active: document.getElementById('course-active').checked,
            updated_at: new Date().toISOString()
        };

        const targetSectionForSort = getCategorySection(selectedCat);
        if (!editId) {
            const sameSection = allCoursesCache.filter(c => getCategorySection(c.category) === targetSectionForSort);
            const minSort = sameSection.length > 0
                ? Math.min(...sameSection.map(c => Number(c.sort_order ?? 100)))
                : 20;
            payload.sort_order = minSort - 10;
        }

        let savedToCloud = false;
        try {
            if (editId) {
                const { error } = await supabaseClient.from('courses').update(payload).eq('id', editId);
                if (error) throw error;
            } else {
                const { error } = await supabaseClient.from('courses').insert([payload]);
                if (error) throw error;
            }
            savedToCloud = true;
        } catch (cloudErr) {
            console.warn('雲端 courses 資料表寫入失敗，先同步至本機預覽快取：', cloudErr.message);
            const localList = [...allCoursesCache];
            if (editId) {
                const idx = localList.findIndex(c => String(c.id) === String(editId));
                if (idx > -1) localList[idx] = { ...localList[idx], ...payload };
            } else {
                localList.unshift({ id: Date.now(), ...payload });
            }
            localStorage.setItem(window.Source31Courses.LOCAL_CACHE_KEY, JSON.stringify(localList));
        }

        const sectionLabelMap = {
            services: '療癒服務 (shop.html)',
            events: '交流會活動 (events.html)',
            courses: '多元課程 DM (academy.html)'
        };
        const targetLabel = sectionLabelMap[targetSectionForSort] || '多元課程 DM (academy.html)';
        alert(savedToCloud
            ? `✅ 已成功上架至雲端！前台「${targetLabel}」已即時更新。`
            : '✅ 已先儲存於本機預覽（請確認 Supabase 連線即可永久同步雲端）。'
        );

        currentCatalogMode = targetSectionForSort;
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.tab === currentCatalogMode);
        });
        resetCourseForm(true);
        updateCatalogModeUi();
        loadCoursesAdmin();
    } catch (err) {
        alert('❌ 上架失敗：' + err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = origText;
    }
}

function editCourse(id) {
    const course = allCoursesCache.find(c => String(c.id) === String(id));
    if (!course) return;

    currentCatalogMode = getCategorySection(course.category);
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.tab === currentCatalogMode);
    });

    ['course-title', 'course-category', 'course-region', 'course-duration', 'course-tag', 'course-desc', 'course-options-container'].forEach(elId => {
        const el = document.getElementById(elId);
        if (el) el.classList.remove('field-needs-review');
    });

    document.getElementById('course-edit-id').value = course.id;
    document.getElementById('course-title').value = course.title;
    document.getElementById('course-category').value = course.category;
    if (document.getElementById('course-region')) {
        document.getElementById('course-region').value = course.region || '台北';
    }
    if (document.getElementById('course-instructor')) {
        document.getElementById('course-instructor').value = course.instructor_name || '';
    }
    document.getElementById('course-tag').value = course.tag || '';
    document.getElementById('course-duration').value = course.duration || '';
    document.getElementById('course-desc').value = course.description || '';

    const gallery = Array.isArray(course.dm_images) && course.dm_images.length > 0
        ? course.dm_images
        : [course.dm_image_url || 'assets/總課程表.jpg'];
    dmPages = gallery.slice(0, MAX_DM_PAGES).map(u => ({ file: null, url: u, previewUrl: u }));
    syncCoverPreviewFromPages();
    renderDmPagesStrip();

    document.getElementById('course-featured').checked = Boolean(course.is_featured);
    document.getElementById('course-active').checked = course.is_active !== false;

    resetOptionRows(course.options);

    document.getElementById('course-form-heading').textContent = `✏️ 正在編輯：${course.title}`;
    document.getElementById('btn-submit-course').textContent = '💾 儲存修改';
    document.getElementById('btn-cancel-edit').style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetCourseForm(keepMode) {
    document.getElementById('course-dm-form').reset();
    document.getElementById('course-edit-id').value = '';

    ['course-title', 'course-category', 'course-region', 'course-duration', 'course-tag', 'course-desc', 'course-options-container'].forEach(elId => {
        const el = document.getElementById(elId);
        if (el) el.classList.remove('field-needs-review');
    });

    populateCategorySelect();
    populateRegionSelects();

    const targetSection = ['courses', 'services', 'events'].includes(currentCatalogMode) ? currentCatalogMode : 'courses';
    const firstSectionCat = allCategoriesCache.find(c => c.section === targetSection);
    const defaultImgMap = {
        services: 'assets/services.jpg',
        events: 'assets/event-women-scalp-meridian.jpg',
        courses: 'assets/總課程表.jpg'
    };
    const defaultCatMap = {
        services: '身體理療與精油',
        events: '政府補助與推廣交流會',
        courses: 'AI 與科技應用'
    };
    const defaultImg = defaultImgMap[targetSection] || 'assets/總課程表.jpg';
    const defaultCat = firstSectionCat ? firstSectionCat.name : (defaultCatMap[targetSection] || 'AI 與科技應用');

    dmPages = [{ file: null, url: defaultImg, previewUrl: defaultImg }];
    syncCoverPreviewFromPages();
    renderDmPagesStrip();

    document.getElementById('course-category').value = defaultCat;
    if (document.getElementById('course-region')) {
        document.getElementById('course-region').value = (allRegionsCache[0] && allRegionsCache[0].name) || '台北';
    }
    if (document.getElementById('course-instructor')) {
        document.getElementById('course-instructor').value = '';
    }
    document.getElementById('course-featured').checked = targetSection === 'courses';
    document.getElementById('course-active').checked = true;
    document.getElementById('btn-cancel-edit').style.display = 'none';
    resetOptionRows([{ label: '標準方案', price: 1500 }]);

    const statusEl = document.getElementById('dm-ocr-status');
    const uncertainBox = document.getElementById('dm-ocr-uncertain');
    const rawEl = document.getElementById('dm-ocr-raw-text');
    if (statusEl) statusEl.textContent = '上傳新 DM 圖檔後將自動辨識重點文字並填入右側欄位；不確定欄位會以黃框標示，方便您手動微調。';
    if (uncertainBox) uncertainBox.style.display = 'none';
    if (rawEl) rawEl.value = '';

    if (keepMode) {
        updateCatalogModeUi();
    } else {
        updateCatalogModeUi();
    }
}

async function toggleCourseActive(id, nextState) {
    try {
        const { error } = await supabaseClient.from('courses').update({ is_active: nextState }).eq('id', id);
        if (error) throw error;
    } catch (_) {
        const list = allCoursesCache.map(c => String(c.id) === String(id) ? { ...c, is_active: nextState } : c);
        localStorage.setItem(window.Source31Courses.LOCAL_CACHE_KEY, JSON.stringify(list));
    }
    loadCoursesAdmin();
}

async function deleteCourse(id) {
    if (!confirm('確定要刪除這筆課程 DM 嗎？')) return;
    try {
        const { error } = await supabaseClient.from('courses').delete().eq('id', id);
        if (error) throw error;
    } catch (_) {
        const list = allCoursesCache.filter(c => String(c.id) !== String(id));
        localStorage.setItem(window.Source31Courses.LOCAL_CACHE_KEY, JSON.stringify(list));
    }
    loadCoursesAdmin();
}

async function seedDefaultCoursesToSupabase() {
    if (!confirm('要將《總課程表》的 18 項預設課程寫入 Supabase 雲端資料庫嗎？')) return;
    try {
        const rows = window.Source31Courses.DEFAULT_COURSES.map(({ id, ...rest }) => rest);
        const { error } = await supabaseClient.from('courses').insert(rows);
        if (error) throw error;
        alert('✅ 已成功匯入 18 項多元課程至 Supabase 雲端！');
        loadCoursesAdmin();
    } catch (err) {
        alert('❌ 匯入失敗，請確認已在 Supabase SQL Editor 執行 supabase-migration-courses-auth.sql：\n' + err.message);
    }
}

// ========================
// 分類標籤管理（新增、改名同步、排序、刪除）
// ========================
async function loadCategoriesAdmin() {
    if (window.Source31Courses && typeof window.Source31Courses.fetchCategories === 'function') {
        const { categories } = await window.Source31Courses.fetchCategories();
        allCategoriesCache = categories || [];
    } else {
        allCategoriesCache = [];
    }

    const navCountEl = document.getElementById('nav-categories-count');
    if (navCountEl) navCountEl.textContent = allCategoriesCache.length;

    populateCategorySelect();
    renderCategoriesTable();
}

function populateCategorySelect() {
    const selectEl = document.getElementById('course-category');
    if (!selectEl || allCategoriesCache.length === 0) return;

    const prevValue = selectEl.value;
    const coursesOpts = allCategoriesCache.filter(c => !c.section || c.section === 'courses');
    const servicesOpts = allCategoriesCache.filter(c => c.section === 'services');
    const eventsOpts = allCategoriesCache.filter(c => c.section === 'events');

    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    selectEl.innerHTML = `
        <optgroup label="📚 多元課程 DM 頁面 (academy.html)">
            ${coursesOpts.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('')}
        </optgroup>
        <optgroup label="🌿 療癒服務頁面 (shop.html)">
            ${servicesOpts.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('')}
        </optgroup>
        <optgroup label="🤝 交流會活動頁面 (events.html)">
            ${eventsOpts.map(c => `<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('')}
        </optgroup>
    `;

    const exists = Array.from(selectEl.options).some(o => o.value === prevValue);
    if (exists) {
        selectEl.value = prevValue;
    }
}

function renderCategoriesTable() {
    const tbody = document.getElementById('admin-categories-list');
    if (!tbody) return;

    if (allCategoriesCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #94a3b8;">尚無分類標籤</td></tr>';
        return;
    }

    tbody.innerHTML = allCategoriesCache.map(cat => {
        const count = allCoursesCache.filter(c => c.category === cat.name).length;
        let sectionBadge = '<span class="status-badge" style="background:#dbeafe;color:#1e40af;">📚 多元課程 DM 頁 (academy.html)</span>';
        if (cat.section === 'services') {
            sectionBadge = '<span class="status-badge" style="background:#dcfce7;color:#166534;">🌿 療癒服務頁 (shop.html)</span>';
        } else if (cat.section === 'events') {
            sectionBadge = '<span class="status-badge" style="background:#fef3c7;color:#92400e;">🤝 交流會活動頁 (events.html)</span>';
        }
        return `
            <tr>
                <td style="font-weight: 700; color: #64748b;">#${cat.sort_order ?? 100}</td>
                <td style="font-weight: 700; color: #1e293b;">${cat.name}</td>
                <td>${sectionBadge}</td>
                <td><strong>${count}</strong> 筆</td>
                <td style="white-space: nowrap;">
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="editCategory(${cat.id})">✏️ 編輯</button>
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem; color: #ef4444;" onclick="deleteCategory(${cat.id})">刪除</button>
                </td>
            </tr>
        `;
    }).join('');
}

function editCategory(id) {
    const cat = allCategoriesCache.find(c => String(c.id) === String(id));
    if (!cat) return;

    document.getElementById('cat-edit-id').value = cat.id;
    document.getElementById('cat-edit-old-name').value = cat.name;
    document.getElementById('cat-name').value = cat.name;
    document.getElementById('cat-section').value = ['services', 'events'].includes(cat.section) ? cat.section : 'courses';
    document.getElementById('cat-sort').value = cat.sort_order ?? 50;

    document.getElementById('cat-form-heading').textContent = `✏️ 正在編輯分類：${cat.name}`;
    document.getElementById('btn-submit-cat').textContent = '💾 儲存分類變更';
    document.getElementById('btn-cancel-cat-edit').style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetCategoryForm() {
    const form = document.getElementById('category-form');
    if (form) form.reset();
    document.getElementById('cat-edit-id').value = '';
    document.getElementById('cat-edit-old-name').value = '';
    document.getElementById('cat-sort').value = '50';
    document.getElementById('cat-form-heading').textContent = '🏷️ 新增自訂分類標籤';
    document.getElementById('btn-submit-cat').textContent = '＋ 新增分類';
    document.getElementById('btn-cancel-cat-edit').style.display = 'none';
}

async function handleCategorySubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-cat');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ 儲存中...';

    const editId = document.getElementById('cat-edit-id').value;
    const oldName = document.getElementById('cat-edit-old-name').value;
    const name = document.getElementById('cat-name').value.trim();
    const rawSec = document.getElementById('cat-section').value;
    const section = ['services', 'events'].includes(rawSec) ? rawSec : 'courses';
    const sort_order = parseInt(document.getElementById('cat-sort').value || '50', 10) || 50;

    try {
        if (!name) throw new Error('請輸入分類名稱');

        if (editId) {
            const { error } = await supabaseClient
                .from('categories')
                .update({ name, section, sort_order })
                .eq('id', editId);
            if (error) throw error;

            if (oldName && oldName !== name) {
                const { error: syncErr } = await supabaseClient
                    .from('courses')
                    .update({ category: name })
                    .eq('category', oldName);
                if (syncErr) throw syncErr;
            }
            alert('✅ 分類已更新！（若有更名，底下所有課程／服務已同步更新）');
        } else {
            const { error } = await supabaseClient
                .from('categories')
                .insert([{ name, section, sort_order }]);
            if (error) throw error;
            alert('✅ 新分類已新增成功！現在可以在「多元課程 DM」或「療癒服務」選用了。');
        }

        if (window.Source31Courses) {
            localStorage.removeItem(window.Source31Courses.LOCAL_CATEGORIES_CACHE_KEY);
            localStorage.removeItem(window.Source31Courses.LOCAL_CACHE_KEY);
        }
        resetCategoryForm();
        await loadCategoriesAdmin();
        await loadCoursesAdmin();
        renderCategoriesTable();
    } catch (err) {
        alert('❌ 儲存分類失敗：' + err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = origText;
    }
}

async function deleteCategory(id) {
    const cat = allCategoriesCache.find(c => String(c.id) === String(id));
    if (!cat) return;

    if (allCoursesCache.length === 0 && window.Source31Courses) {
        const { courses } = await window.Source31Courses.fetchCourses(true);
        allCoursesCache = courses;
    }

    const usedCount = allCoursesCache.filter(c => c.category === cat.name).length;
    if (usedCount > 0) {
        alert(`⚠️ 目前仍有 ${usedCount} 筆課程／服務使用「${cat.name}」分類。\n請先將這些項目改分類或刪除後，再移除此分類標籤！`);
        return;
    }

    if (!confirm(`確定要刪除分類「${cat.name}」嗎？`)) return;

    try {
        const { error } = await supabaseClient.from('categories').delete().eq('id', id);
        if (error) throw error;
        if (String(document.getElementById('cat-edit-id').value) === String(id)) {
            resetCategoryForm();
        }
        if (window.Source31Courses) {
            localStorage.removeItem(window.Source31Courses.LOCAL_CATEGORIES_CACHE_KEY);
        }
        await loadCategoriesAdmin();
    } catch (err) {
        alert('❌ 刪除失敗：' + err.message);
    }
}

// ========================
// 區域分類管理（台北、桃園、中壢…）
// ========================
async function loadRegionsAdmin() {
    if (window.Source31Courses && typeof window.Source31Courses.fetchRegions === 'function') {
        const { regions } = await window.Source31Courses.fetchRegions();
        allRegionsCache = regions || [];
    } else {
        allRegionsCache = [];
    }

    populateRegionSelects();
    renderRegionsTable();
}

function populateRegionSelects() {
    const formSelect = document.getElementById('course-region');
    const filterSelect = document.getElementById('catalog-region-filter');
    const list = allRegionsCache.length > 0
        ? allRegionsCache
        : [{ name: '台北' }, { name: '新北' }, { name: '桃園' }, { name: '中壢' }, { name: '新竹' }, { name: '台中' }, { name: '線上課程' }];
    const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

    if (formSelect) {
        const prev = formSelect.value;
        formSelect.innerHTML = list.map(r => `<option value="${esc(r.name)}">${esc(r.name)}</option>`).join('');
        if (Array.from(formSelect.options).some(o => o.value === prev)) {
            formSelect.value = prev;
        }
    }

    if (filterSelect) {
        const prevFilter = filterSelect.value || currentRegionFilter || 'all';
        filterSelect.innerHTML = `
            <option value="all">📍 全部區域</option>
            ${list.map(r => `<option value="${esc(r.name)}">📍 ${esc(r.name)}</option>`).join('')}
        `;
        if (Array.from(filterSelect.options).some(o => o.value === prevFilter)) {
            filterSelect.value = prevFilter;
        } else {
            filterSelect.value = 'all';
            currentRegionFilter = 'all';
        }
    }
}

function renderRegionsTable() {
    const tbody = document.getElementById('admin-regions-list');
    if (!tbody) return;

    if (allRegionsCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align: center; padding: 2rem; color: #94a3b8;">尚無區域設定</td></tr>';
        return;
    }

    tbody.innerHTML = allRegionsCache.map(reg => {
        const count = allCoursesCache.filter(c => (c.region || '台北') === reg.name).length;
        return `
            <tr>
                <td style="font-weight: 700; color: #64748b;">#${reg.sort_order ?? 100}</td>
                <td style="font-weight: 700; color: #1e293b;">📍 ${reg.name}</td>
                <td><strong>${count}</strong> 筆</td>
                <td style="white-space: nowrap;">
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="editRegion(${reg.id})">✏️ 編輯</button>
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem; color: #ef4444;" onclick="deleteRegion(${reg.id})">刪除</button>
                </td>
            </tr>
        `;
    }).join('');
}

function editRegion(id) {
    const reg = allRegionsCache.find(r => String(r.id) === String(id));
    if (!reg) return;

    document.getElementById('reg-edit-id').value = reg.id;
    document.getElementById('reg-edit-old-name').value = reg.name;
    document.getElementById('reg-name').value = reg.name;
    document.getElementById('reg-sort').value = reg.sort_order ?? 50;

    document.getElementById('reg-form-heading').textContent = `✏️ 正在編輯區域：${reg.name}`;
    document.getElementById('btn-submit-reg').textContent = '💾 儲存區域變更';
    document.getElementById('btn-cancel-reg-edit').style.display = 'inline-flex';
}

function resetRegionForm() {
    const form = document.getElementById('region-form');
    if (form) form.reset();
    document.getElementById('reg-edit-id').value = '';
    document.getElementById('reg-edit-old-name').value = '';
    document.getElementById('reg-sort').value = '50';
    document.getElementById('reg-form-heading').textContent = '📍 區域分類管理（台北、桃園、中壢…）';
    document.getElementById('btn-submit-reg').textContent = '＋ 新增區域';
    document.getElementById('btn-cancel-reg-edit').style.display = 'none';
}

async function handleRegionSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-reg');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ 儲存中...';

    const editId = document.getElementById('reg-edit-id').value;
    const oldName = document.getElementById('reg-edit-old-name').value;
    const name = document.getElementById('reg-name').value.trim();
    const sort_order = parseInt(document.getElementById('reg-sort').value || '50', 10) || 50;

    try {
        if (!name) throw new Error('請輸入區域名稱');

        if (editId) {
            const { error } = await supabaseClient
                .from('regions')
                .update({ name, sort_order })
                .eq('id', editId);
            if (error) throw error;

            if (oldName && oldName !== name) {
                const { error: syncErr } = await supabaseClient
                    .from('courses')
                    .update({ region: name })
                    .eq('region', oldName);
                if (syncErr) throw syncErr;
            }
            alert('✅ 區域已更新！（若有更名，底下既有課程／服務已同步更新）');
        } else {
            const { error } = await supabaseClient
                .from('regions')
                .insert([{ name, sort_order }]);
            if (error) throw error;
            alert('✅ 新區域已新增成功！現在可在上架與篩選中使用。');
        }

        if (window.Source31Courses) {
            localStorage.removeItem(window.Source31Courses.LOCAL_REGIONS_CACHE_KEY);
            localStorage.removeItem(window.Source31Courses.LOCAL_CACHE_KEY);
        }
        resetRegionForm();
        await loadRegionsAdmin();
        await loadCoursesAdmin();
    } catch (err) {
        alert('❌ 儲存區域失敗：' + err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = origText;
    }
}

async function deleteRegion(id) {
    const reg = allRegionsCache.find(r => String(r.id) === String(id));
    if (!reg) return;

    if (allCoursesCache.length === 0 && window.Source31Courses) {
        const { courses } = await window.Source31Courses.fetchCourses(true);
        allCoursesCache = courses;
    }

    const usedCount = allCoursesCache.filter(c => (c.region || '台北') === reg.name).length;
    if (usedCount > 0) {
        alert(`⚠️ 目前仍有 ${usedCount} 筆課程／服務屬於「${reg.name}」區域。\n請先將這些項目調整至其他區域後，再移除此區域！`);
        return;
    }

    if (!confirm(`確定要刪除區域「${reg.name}」嗎？`)) return;

    try {
        const { error } = await supabaseClient.from('regions').delete().eq('id', id);
        if (error) throw error;
        if (String(document.getElementById('reg-edit-id').value) === String(id)) {
            resetRegionForm();
        }
        if (window.Source31Courses) {
            localStorage.removeItem(window.Source31Courses.LOCAL_REGIONS_CACHE_KEY);
        }
        await loadRegionsAdmin();
    } catch (err) {
        alert('❌ 刪除區域失敗：' + err.message);
    }
}

// ========================
// 合作講師邀請碼管理
// ========================
async function loadInvitesAdmin() {
    const tbody = document.getElementById('admin-invites-list');
    try {
        const { data, error } = await supabaseClient
            .from('instructor_invites')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        allInvitesCache = data || [];

        const navCount = document.getElementById('nav-invites-count');
        if (navCount) navCount.textContent = allInvitesCache.filter(i => i.is_active).length;

        renderInvitesTable();
    } catch (err) {
        console.warn('載入講師邀請碼失敗：', err.message);
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #ef4444;">載入失敗：${err.message}</td></tr>`;
        }
    }
}

function renderInvitesTable() {
    const tbody = document.getElementById('admin-invites-list');
    if (!tbody) return;

    if (allInvitesCache.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #94a3b8;">尚未建立任何講師邀請碼，請在上方建立。</td></tr>';
        return;
    }

    tbody.innerHTML = allInvitesCache.map(inv => {
        const isActive = inv.is_active !== false;
        const escCode = String(inv.code || '').replace(/'/g, '');
        return `
            <tr>
                <td style="font-weight: 700; font-family: 'Outfit', monospace; color: #1e293b;">${inv.code}</td>
                <td>${inv.label || '合作講師'}</td>
                <td><strong>${inv.usage_count ?? 0}</strong> 筆</td>
                <td>
                    <span class="status-badge ${isActive ? 'status-completed' : 'status-cancelled'}">
                        ${isActive ? '🟢 啟用中' : '🔴 已停用'}
                    </span>
                </td>
                <td style="white-space: nowrap;">
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="copyInstructorShareLink('${escCode}')">📋 複製含邀請碼連結</button>
                    <button type="button" class="btn-admin toggle-status-btn ${isActive ? 'is-take-down' : 'is-republish'}" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="toggleInviteActive(${inv.id}, ${!isActive})">${isActive ? '停用' : '啟用'}</button>
                    <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem; color: #ef4444;" onclick="deleteInvite(${inv.id})">刪除</button>
                </td>
            </tr>
        `;
    }).join('');
}

function generateRandomInviteCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 6; i++) {
        suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const input = document.getElementById('invite-code-new');
    if (input) input.value = `SRC-${suffix}`;
}

async function handleInviteSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-invite');
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '⏳ 建立中...';

    const code = document.getElementById('invite-code-new').value.trim();
    const label = document.getElementById('invite-label-new').value.trim();

    try {
        if (!code || !label) throw new Error('請填寫邀請碼與備註名稱');
        const { error } = await supabaseClient
            .from('instructor_invites')
            .insert([{ code, label, is_active: true }]);
        if (error) throw error;

        document.getElementById('invite-form').reset();
        alert(`✅ 已建立講師邀請碼「${code}」！可點擊下方清單的「複製含邀請碼連結」分享給老師。`);
        await loadInvitesAdmin();
    } catch (err) {
        alert('❌ 建立失敗：' + err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = origText;
    }
}

async function toggleInviteActive(id, nextState) {
    try {
        const { error } = await supabaseClient
            .from('instructor_invites')
            .update({ is_active: nextState })
            .eq('id', id);
        if (error) throw error;
        await loadInvitesAdmin();
    } catch (err) {
        alert('❌ 狀態更新失敗：' + err.message);
    }
}

async function deleteInvite(id) {
    const inv = allInvitesCache.find(i => String(i.id) === String(id));
    if (!inv) return;
    if (!confirm(`確定要刪除邀請碼「${inv.code}」嗎？刪除後持有此邀請碼的講師將無法再透過該碼上傳。`)) return;
    try {
        const { error } = await supabaseClient.from('instructor_invites').delete().eq('id', id);
        if (error) throw error;
        await loadInvitesAdmin();
    } catch (err) {
        alert('❌ 刪除失敗：' + err.message);
    }
}

function copyInstructorShareLink(code) {
    const base = 'https://www.source31.com/instructor-upload.html';
    const url = code ? `${base}?code=${encodeURIComponent(code)}` : base;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
            alert(`✅ 已複製講師專屬連結：\n${url}`);
        }).catch(() => {
            prompt('請手動複製講師專屬連結：', url);
        });
    } else {
        prompt('請手動複製講師專屬連結：', url);
    }
}

// ========================
// 最新消息管理（新增、編輯、刪除）
// ========================
async function loadNewsData() {
    const tbody = document.getElementById('admin-news-list');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem;">載入中...</td></tr>';

    try {
        const { data: news, error } = await supabaseClient
            .from('news')
            .select('*')
            .order('published_at', { ascending: false });

        if (error) throw error;
        allNewsCache = news || [];

        if (allNewsCache.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; padding: 2rem;">尚未發布任何新聞</td></tr>';
            return;
        }

        tbody.innerHTML = allNewsCache.map(item => {
            const date = item.published_at ? new Date(item.published_at).toLocaleDateString('zh-TW') : '--';
            const rawSummary = String(item.summary || '');
            const previewSummary = rawSummary.length > 65 ? rawSummary.slice(0, 65) + '…' : rawSummary;
            const linkCell = item.url && String(item.url).trim()
                ? `<a href="${item.url}" target="_blank" style="color: var(--admin-primary);">點此查看 ↗</a>`
                : '<span style="color: #94a3b8; font-size: 0.82rem;">站內公告</span>';
            return `
                <tr>
                    <td style="white-space: nowrap;">${date}</td>
                    <td>
                        <div style="font-weight: 600;">${item.title || ''}</div>
                        <div style="font-size: 0.8rem; color: #64748b; margin-top: 0.25rem;">${previewSummary}</div>
                    </td>
                    <td><span class="tag">${item.tag || '最新消息'}</span></td>
                    <td style="white-space: nowrap;">${linkCell}</td>
                    <td style="white-space: nowrap;">
                        <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem;" onclick="editNews(${item.id})">✏️ 編輯</button>
                        <button type="button" class="btn-admin" style="padding: 0.3rem 0.65rem; font-size: 0.8rem; color: #ef4444;" onclick="deleteNews(${item.id})">刪除</button>
                    </td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        console.error('Load News Error:', err);
        tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 2rem; color: #ef4444;">載入失敗：${err.message}</td></tr>`;
    }
}

function editNews(id) {
    const item = allNewsCache.find(n => String(n.id) === String(id));
    if (!item) return;

    document.getElementById('news-edit-id').value = item.id;
    document.getElementById('news-title').value = item.title || '';
    document.getElementById('news-tag').value = item.tag || '';
    document.getElementById('news-summary').value = item.summary || '';
    document.getElementById('news-url').value = item.url || '';

    const dateEl = document.getElementById('news-date');
    if (dateEl) {
        dateEl.value = item.published_at ? new Date(item.published_at).toISOString().slice(0, 10) : '';
    }

    const heading = document.getElementById('news-form-heading');
    const submitBtn = document.getElementById('btn-submit-news');
    const cancelBtn = document.getElementById('btn-cancel-news-edit');
    if (heading) heading.textContent = `✏️ 正在編輯最新消息：${item.title}`;
    if (submitBtn) submitBtn.textContent = '💾 儲存修改';
    if (cancelBtn) cancelBtn.style.display = 'inline-flex';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetNewsForm() {
    const form = document.getElementById('news-form');
    if (form) form.reset();
    const editIdEl = document.getElementById('news-edit-id');
    if (editIdEl) editIdEl.value = '';
    const dateEl = document.getElementById('news-date');
    if (dateEl) dateEl.value = new Date().toISOString().slice(0, 10);

    const heading = document.getElementById('news-form-heading');
    const submitBtn = document.getElementById('btn-submit-news');
    const cancelBtn = document.getElementById('btn-cancel-news-edit');
    if (heading) heading.textContent = '📰 發布最新消息／靈性動態';
    if (submitBtn) submitBtn.textContent = '🚀 發布最新消息';
    if (cancelBtn) cancelBtn.style.display = 'none';
}

async function handleNewsSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('btn-submit-news') || e.target.querySelector('button[type="submit"]');
    const origText = btn.innerText;
    btn.disabled = true;
    btn.innerText = '⏳ 儲存中...';

    const editId = document.getElementById('news-edit-id').value;
    const dateVal = document.getElementById('news-date') ? document.getElementById('news-date').value : '';
    const publishedIso = dateVal ? new Date(`${dateVal}T09:00:00+08:00`).toISOString() : new Date().toISOString();

    const newsData = {
        title: document.getElementById('news-title').value.trim(),
        tag: document.getElementById('news-tag').value.trim(),
        summary: document.getElementById('news-summary').value.trim(),
        url: document.getElementById('news-url').value.trim(),
        published_at: publishedIso
    };

    try {
        if (editId) {
            const { error } = await supabaseClient.from('news').update(newsData).eq('id', editId);
            if (error) throw error;
            alert('✅ 最新消息已更新成功！');
        } else {
            const { error } = await supabaseClient.from('news').insert([newsData]);
            if (error) throw error;
            alert('✅ 最新消息發布成功！');
        }
        resetNewsForm();
        loadNewsData();
    } catch (err) {
        alert('❌ 儲存失敗：' + err.message);
    } finally {
        btn.disabled = false;
        btn.innerText = origText;
    }
}

async function deleteNews(id) {
    if (!confirm('確定要刪除這條新聞嗎？')) return;
    try {
        const { error } = await supabaseClient.from('news').delete().eq('id', id);
        if (error) throw error;
        if (String(document.getElementById('news-edit-id').value) === String(id)) {
            resetNewsForm();
        }
        loadNewsData();
    } catch (err) {
        alert('刪除失敗：' + err.message);
    }
}

window.switchTab = switchTab;
window.loadDashboardData = loadDashboardData;
window.loadOrdersTable = loadOrdersTable;
window.updateOrderStatus = updateOrderStatus;
window.copyOrderReply = copyOrderReply;
window.pickExistingDm = pickExistingDm;
window.moveDmPage = moveDmPage;
window.removeDmPage = removeDmPage;
window.extractDmFromPage = extractDmFromPage;
window.openCourseLightboxAdmin = openCourseLightboxAdmin;
window.addOptionRow = addOptionRow;
window.editCourse = editCourse;
window.resetCourseForm = resetCourseForm;
window.toggleCourseActive = toggleCourseActive;
window.deleteCourse = deleteCourse;
window.moveCourseOrder = moveCourseOrder;
window.seedDefaultCoursesToSupabase = seedDefaultCoursesToSupabase;
window.setRegionFilter = setRegionFilter;
window.editCategory = editCategory;
window.resetCategoryForm = resetCategoryForm;
window.deleteCategory = deleteCategory;
window.editRegion = editRegion;
window.resetRegionForm = resetRegionForm;
window.deleteRegion = deleteRegion;
window.generateRandomInviteCode = generateRandomInviteCode;
window.toggleInviteActive = toggleInviteActive;
window.deleteInvite = deleteInvite;
window.copyInstructorShareLink = copyInstructorShareLink;
window.editNews = editNews;
window.resetNewsForm = resetNewsForm;
window.deleteNews = deleteNews;
