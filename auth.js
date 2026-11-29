/**
 * Source31 全站會員登入模組（Gmail / Google + LINE 登入）
 * - Google (Gmail)：透過 Supabase Auth OAuth
 * - LINE：透過 Vercel Serverless API (/api/auth/line) OAuth 2.1
 * - 登入狀態自動同步至導覽列與結帳頁，並寫入 Supabase members 表
 */

(function () {
    const STORAGE_KEY = 'source31_member_session';
    const ADMIN_EMAILS = ['coolruy@gmail.com', 'sourcehealth31@gmail.com'];
    let currentMember = null;

    function base64UrlDecode(str) {
        const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
        return new TextDecoder().decode(bytes);
    }

    function getStoredMember() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setStoredMember(member) {
        currentMember = member;
        if (member) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(member));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
        window.source31CurrentUser = member;
        renderAuthNav();
        document.dispatchEvent(new CustomEvent('source31:auth-change', { detail: member }));
    }

    async function syncMemberToSupabase(member) {
        const sb = window.supabaseClient;
        if (!member || !sb) return;
        try {
            await sb.from('members').upsert(
                {
                    provider: member.provider,
                    provider_user_id: member.id,
                    display_name: member.name,
                    email: member.email || null,
                    avatar_url: member.avatar || null,
                    last_login_at: new Date().toISOString()
                },
                { onConflict: 'provider,provider_user_id' }
            );
        } catch (err) {
            console.warn('同步會員資料至 Supabase 略過（可能尚未執行 migration）：', err.message);
        }
    }

    function handleLineCallbackParams() {
        const url = new URL(window.location.href);
        const encodedUser = url.searchParams.get('line_user');
        const lineError = url.searchParams.get('line_auth_error');

        if (encodedUser) {
            try {
                const user = JSON.parse(base64UrlDecode(encodedUser));
                setStoredMember(user);
                syncMemberToSupabase(user);
                showAuthToast(`✅ 歡迎回來，${user.name}！（已透過 LINE 登入）`);
            } catch (e) {
                console.error('解析 LINE 登入資訊失敗:', e);
            }
            url.searchParams.delete('line_user');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        } else if (lineError) {
            if (lineError === 'not_configured') {
                openAuthModal('LINE 登入尚未在 Vercel 後台填入 Channel ID／Secret，請管理員完成設定後即可使用，或先改用 Google (Gmail) 登入。');
            } else {
                showAuthToast('LINE 登入未完成或已取消，請再試一次。', true);
            }
            url.searchParams.delete('line_auth_error');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        }
    }

    async function syncSupabaseGoogleSession() {
        const sb = window.supabaseClient;
        if (!sb || !sb.auth) return;
        try {
            const { data } = await sb.auth.getSession();
            if (data && data.session && data.session.user) {
                const u = data.session.user;
                const member = {
                    provider: 'google',
                    id: u.id,
                    name: u.user_metadata?.full_name || u.user_metadata?.name || (u.email ? u.email.split('@')[0] : 'Google 會員'),
                    email: u.email || '',
                    avatar: u.user_metadata?.avatar_url || u.user_metadata?.picture || ''
                };
                setStoredMember(member);
                syncMemberToSupabase(member);
            }

            sb.auth.onAuthStateChange((event, session) => {
                if (event === 'SIGNED_IN' && session && session.user) {
                    const u = session.user;
                    const member = {
                        provider: 'google',
                        id: u.id,
                        name: u.user_metadata?.full_name || u.user_metadata?.name || (u.email ? u.email.split('@')[0] : 'Google 會員'),
                        email: u.email || '',
                        avatar: u.user_metadata?.avatar_url || u.user_metadata?.picture || ''
                    };
                    setStoredMember(member);
                    syncMemberToSupabase(member);
                } else if (event === 'SIGNED_OUT') {
                    if (currentMember && currentMember.provider === 'google') {
                        setStoredMember(null);
                    }
                }
            });
        } catch (err) {
            console.warn('Supabase Auth Session 檢查失敗：', err.message);
        }
    }

    async function signInWithGoogle() {
        const notice = document.getElementById('auth-modal-notice');
        const sb = window.supabaseClient;
        if (!sb || !sb.auth) {
            if (notice) {
                notice.textContent = '無法連線至驗證服務，請確認網路連線後重新整理頁面再試。';
                notice.style.display = 'block';
            }
            return;
        }

        try {
            const redirectTo = window.location.origin + window.location.pathname;
            const { error } = await sb.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo,
                    queryParams: {
                        access_type: 'offline',
                        prompt: 'select_account'
                    }
                }
            });
            if (error) throw error;
        } catch (err) {
            console.error('Google 登入失敗:', err);
            if (notice) {
                notice.textContent = `Google (Gmail) 登入尚未完成啟用：${err.message}`;
                notice.style.display = 'block';
            }
        }
    }

    function signInWithLine() {
        const returnTo = window.location.pathname + window.location.search;
        const isLocalFile = window.location.protocol === 'file:';
        if (isLocalFile) {
            const notice = document.getElementById('auth-modal-notice');
            if (notice) {
                notice.textContent = 'LINE 登入需在部署網址（https://www.source31.com）執行 OAuth 驗證。';
                notice.style.display = 'block';
            }
            return;
        }
        window.location.href = `/api/auth/line?returnTo=${encodeURIComponent(returnTo)}`;
    }

    async function signOutMember() {
        try {
            const sb = window.supabaseClient;
            if (currentMember && currentMember.provider === 'google' && sb && sb.auth) {
                await sb.auth.signOut();
            }
        } catch (_) {
            // Ignore signOut network errors
        }
        setStoredMember(null);
        showAuthToast('已登出會員帳號');
    }

    function ensureAuthModal() {
        if (document.getElementById('source31-auth-modal')) return;

        const modal = document.createElement('div');
        modal.id = 'source31-auth-modal';
        modal.className = 'auth-modal-overlay';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'auth-modal-title');
        modal.innerHTML = `
            <div class="auth-modal-card">
                <button type="button" class="auth-modal-close" id="auth-modal-close" aria-label="關閉登入視窗">✕</button>
                <div class="auth-modal-header">
                    <div class="auth-brand-badge">源點身&心靈工作坊</div>
                    <h3 id="auth-modal-title">快速登入會員</h3>
                    <p>使用 Gmail 或 LINE 一鍵登入，選購課程時自動帶入聯絡資料，輕鬆完成預約。</p>
                </div>

                <div class="auth-modal-notice" id="auth-modal-notice" style="display: none;"></div>

                <div class="auth-provider-list">
                    <button type="button" class="auth-oauth-btn auth-google-btn" id="btn-login-google">
                        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"/>
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"/>
                            <path fill="#FBBC05" d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"/>
                            <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"/>
                        </svg>
                        <span>使用 Google (Gmail) 登入</span>
                    </button>

                    <button type="button" class="auth-oauth-btn auth-line-btn" id="btn-login-line">
                        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#FFFFFF" d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
                        </svg>
                        <span>使用 LINE 帳號登入</span>
                    </button>
                </div>

                <p class="auth-modal-footnote">
                    登入即表示您同意源點身&心靈工作坊僅使用您的基本資料於課程預約與聯繫通知。
                </p>
            </div>
        `;

        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAuthModal();
        });
        document.getElementById('auth-modal-close').addEventListener('click', closeAuthModal);
        document.getElementById('btn-login-google').addEventListener('click', signInWithGoogle);
        document.getElementById('btn-login-line').addEventListener('click', signInWithLine);
    }

    function openAuthModal(noticeMsg) {
        ensureAuthModal();
        const modal = document.getElementById('source31-auth-modal');
        const notice = document.getElementById('auth-modal-notice');
        if (notice) {
            if (noticeMsg) {
                notice.textContent = noticeMsg;
                notice.style.display = 'block';
            } else {
                notice.style.display = 'none';
            }
        }
        modal.classList.add('active');
    }

    function closeAuthModal() {
        const modal = document.getElementById('source31-auth-modal');
        if (modal) modal.classList.remove('active');
    }

    function showAuthToast(text, isError) {
        let toast = document.getElementById('source31-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'source31-toast';
            toast.className = 'source31-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = text;
        toast.classList.toggle('is-error', Boolean(isError));
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('show'), 3600);
    }

    function renderAuthNav() {
        const containers = document.querySelectorAll('.nav-actions');
        containers.forEach((container) => {
            if (currentMember) {
                const providerBadge = currentMember.provider === 'line'
                    ? '<span class="member-provider-dot line">LINE</span>'
                    : '<span class="member-provider-dot google">G</span>';
                const avatarHtml = currentMember.avatar
                    ? `<img src="${currentMember.avatar}" alt="${currentMember.name}" class="member-avatar-img">`
                    : `<span class="member-avatar-fallback">${(currentMember.name || '會').slice(0, 1)}</span>`;
                const isAdmin = currentMember.provider === 'google' &&
                    ADMIN_EMAILS.includes(String(currentMember.email || '').trim().toLowerCase());
                const adminLinkHtml = isAdmin
                    ? '<a href="admin.html" class="member-admin-link" title="前往管理後台">⚙️ 後台</a>'
                    : '';

                container.innerHTML = `
                    <div class="member-chip">
                        ${avatarHtml}
                        <span class="member-chip-name">${currentMember.name}</span>
                        ${providerBadge}
                        ${adminLinkHtml}
                        <button type="button" class="member-logout-btn" title="登出">登出</button>
                    </div>
                `;
                const logoutBtn = container.querySelector('.member-logout-btn');
                if (logoutBtn) logoutBtn.addEventListener('click', signOutMember);
            } else {
                container.innerHTML = `<button type="button" class="login-btn" id="open-login-btn">Gmail / LINE 登入</button>`;
                const btn = container.querySelector('.login-btn');
                if (btn) btn.addEventListener('click', () => openAuthModal());
            }
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        ensureAuthModal();
        currentMember = getStoredMember();
        window.source31CurrentUser = currentMember;
        renderAuthNav();
        handleLineCallbackParams();
        syncSupabaseGoogleSession();
    });

    window.Source31Auth = {
        openLoginModal: openAuthModal,
        closeLoginModal: closeAuthModal,
        signInWithGoogle,
        signInWithLine,
        signOut: signOutMember,
        getUser: () => currentMember,
        showToast: showAuthToast
    };
})();
