// Supabase 整合配置 (Supabase Integration Configuration)
const SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';

// 安全初始化 Supabase Client（避免 CDN 延遲或離線時阻斷前台課程與購物車渲染）
var supabaseClient = null;
if (typeof supabase !== 'undefined' && supabase && typeof supabase.createClient === 'function') {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('Supabase 橋樑已就緒...');
} else {
    console.warn('Supabase SDK 尚未載入或處於離線環境，系統將自動啟用本機課程與購物車模式。');
}
window.supabaseClient = supabaseClient;
