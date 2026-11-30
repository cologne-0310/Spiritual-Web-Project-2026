// Supabase 整合配置 (Supabase Integration Configuration)
(function () {
    try {
        var hash = window.location.hash || '';
        var search = window.location.search || '';
        var hasOAuthParams = /(?:^|[#&])(access_token|refresh_token|error)=/.test(hash) || /(?:^|[?&])(code|error)=/.test(search);
        if (!hasOAuthParams) return;

        var match = document.cookie.match(/(?:^|;\s*)s31_oauth_return=([^;]+)/);
        if (!match) return;

        var rawTarget = decodeURIComponent(match[1]);
        var allowed = /^https:\/\/(crm|sajeev)\.source31\.com(\/|$)/.test(rawTarget) ||
            /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(rawTarget);
        if (!allowed) return;

        var targetUrl = new URL(rawTarget);
        if (targetUrl.origin === window.location.origin) return;

        var host = String(window.location.hostname || '').toLowerCase();
        if (host === 'source31.com' || host.endsWith('.source31.com')) {
            document.cookie = 's31_oauth_return=; domain=.source31.com; path=/; max-age=0; SameSite=Lax; Secure';
        }
        document.cookie = 's31_oauth_return=; path=/; max-age=0; SameSite=Lax';

        window.__s31OAuthRedirecting = true;
        window.location.replace(targetUrl.origin + targetUrl.pathname + search + hash);
    } catch (_) {
        // Ignore bridge parsing error
    }
})();

const SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';

// 安全初始化 Supabase Client（避免 CDN 延遲或離線時阻斷前台課程與購物車渲染）
var supabaseClient = null;
if (!window.__s31OAuthRedirecting && typeof supabase !== 'undefined' && supabase && typeof supabase.createClient === 'function') {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase 橋樑已就緒...');
} else if (!window.__s31OAuthRedirecting) {
    console.warn('Supabase SDK 尚未載入或處於離線環境，系統將自動啟用本機課程與購物車模式。');
}
window.supabaseClient = supabaseClient;
