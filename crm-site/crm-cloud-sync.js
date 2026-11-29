/* =========================================================================
   SITI V3.5 雙層解耦雲端同步模組 (crm-cloud-sync.js)
   - 第 1 層：中央大平台去識別化中轉池 (crm_hub_profiles / crm_client_timelines)
   - 第 2 層：B 端據點私有真實個資隔離庫 (crm_private_identities, RLS 嚴格保護)
   - Google OAuth 免密登入 & 解耦式 Google Sheets 專家對策同步
   ========================================================================= */

(function() {
    const CRM_SUPABASE_URL = 'https://tbhxanustlbigwzqgdul.supabase.co';
    const CRM_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRiaHhhbnVzdGxiaWd3enFnZHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4Mjk1ODEsImV4cCI6MjA4NzQwNTU4MX0.bsCcWf_qi8sozqZ1otW26x-_qi87QRDrjH4MCcDjBA4';

    const DEFAULT_EXPERT_RULES = [
        {
            rule_code: 'R-RED-01',
            light_level: 'red',
            match_tags: ['夜眠淺眠', '心緒緊繃', '肌力需保養', '頭部緊繃疲勞'],
            essential_oil: '暫停常態體驗；僅供溫和植萃薰香輔助情緒安撫',
            sound_therapy: '528Hz 深度靜心與平靜共振音頻（非醫療輔助）',
            community_action: '【紅燈深度關懷】鎖定商業推銷派單，優先提供特約合作醫療／長照 1966 外部轉介協助',
            expert_author: '黃孔良博士 & 侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-YEL-01',
            light_level: 'yellow',
            match_tags: ['夜眠淺眠', '作息偏晚'],
            essential_oil: '木行舒心解鬱精油（佛手柑＋真正薰衣草）睡前嗅吸',
            sound_therapy: '432Hz 安定節奏手盤與夜間靜心聲波',
            community_action: '安排引導師電話關懷與晚間草本舒心茶飲體驗',
            expert_author: '黃孔良博士 & 侯富霞'
        },
        {
            rule_code: 'R-YEL-02',
            light_level: 'yellow',
            match_tags: ['心緒緊繃', '職場步調緊湊', '渴望同儕陪伴'],
            essential_oil: '水行安神靜心精油（岩蘭草＋檀香）空間擴香平衡',
            sound_therapy: '432Hz 呼吸同步手盤放鬆練習',
            community_action: '引導參與社區時間銀行互助換工與同儕茶聚',
            expert_author: '侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-YEL-03',
            light_level: 'yellow',
            match_tags: ['久坐僵硬', '肩頸緊繃', '運動後需舒緩'],
            essential_oil: '土金行溫熱艾草／甜馬鬱蘭舒緩精油塗抹放鬆',
            sound_therapy: '432Hz 身心律動伸展引導',
            community_action: '邀請參與低衝擊樂齡伸展班與日常補水提醒打卡',
            expert_author: '黃孔良博士 & 羅芝華'
        },
        {
            rule_code: 'R-GRN-01',
            light_level: 'green',
            match_tags: ['花草茶席', '規律運動', '手盤音頻'],
            essential_oil: '日常清心薄荷／甜橙精油空間擴香',
            sound_therapy: '432Hz／528Hz 自我靜心脈輪共振保養',
            community_action: '持續參與社區花草茶席、綠色園藝與志工培訓',
            expert_author: '羅芝華 & 侯富霞'
        },
        {
            rule_code: 'R-DEFAULT',
            light_level: 'yellow',
            match_tags: ['身心靈保養', '日常關懷追蹤'],
            essential_oil: '依五核心弱項搭配天然植萃芳香保養',
            sound_therapy: '432Hz 輕度音頻平衡練習',
            community_action: '建立社區互助連結並每兩週追蹤一次生活自評小卡',
            expert_author: 'SITI 專家顧問團'
        }
    ];

    let crmSupabase = null;
    if (typeof window.supabase !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
        try {
            crmSupabase = window.supabase.createClient(CRM_SUPABASE_URL, CRM_SUPABASE_ANON_KEY);
        } catch (err) {
            console.warn('Supabase 初始化警告，將使用本機沙盒模式:', err);
        }
    }

    window.crmSupabaseClient = crmSupabase;
    window.crmExpertRules = JSON.parse(JSON.stringify(DEFAULT_EXPERT_RULES));
    window.crmExpertRulesMeta = {
        source: 'builtin',
        syncedAt: null,
        sheetUrl: ''
    };
    window.crmAuthState = {
        isAuthenticated: false,
        user: null,
        email: '',
        member: null,
        role: 'demo_viewer',
        tenantId: 'HQ',
        cloudConnected: false
    };

    function notify(msg, type) {
        if (typeof window.showToast === 'function') {
            window.showToast(msg, type || 'info');
        }
    }

    function escapeSafe(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function mapLightEmojiToLevel(text) {
        const s = String(text || '');
        if (s.includes('🔴') || s.toLowerCase().includes('red')) return 'red';
        if (s.includes('🟡') || s.toLowerCase().includes('yellow')) return 'yellow';
        return 'green';
    }

    window.updateCloudAndAuthBadges = function() {
        const cloudDot = document.getElementById('cloudStatusDot');
        const cloudText = document.getElementById('cloudStatusText');
        const cloudPill = document.getElementById('cloudStatusBadge');
        const sandboxBadge = document.getElementById('sandboxModeLabel');
        const sandboxSub = document.getElementById('sandboxSubBadge');
        const authArea = document.getElementById('crmAuthActionArea');

        if (cloudPill && cloudText && cloudDot) {
            if (window.crmAuthState.cloudConnected) {
                cloudPill.className = 'px-2.5 py-1 bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-bold rounded-full border border-[#C8E6C9] hidden xl:flex items-center space-x-1.5 shrink-0';
                cloudDot.className = 'w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse';
                cloudText.innerText = window.crmAuthState.isAuthenticated ? '☁️ Supabase 雲端已授權' : '☁️ Supabase 去識別化連線';
            } else {
                cloudPill.className = 'px-2.5 py-1 bg-[#FFF8E1] text-[#E65100] text-[11px] font-bold rounded-full border border-[#FFE082] hidden xl:flex items-center space-x-1.5 shrink-0';
                cloudDot.className = 'w-2 h-2 rounded-full bg-[#E65100]';
                cloudText.innerText = '⚡ 本機離線沙盒模式';
            }
        }

        if (sandboxBadge) {
            sandboxBadge.innerText = window.crmAuthState.cloudConnected
                ? '☁️ 雙層解耦雲端連線模式 (Privacy-by-Design)'
                : '⚡ 本地獨立運作模式 (Local Sandbox)';
        }
        if (sandboxSub) {
            sandboxSub.innerText = window.crmAuthState.isAuthenticated
                ? `已授權 (${window.crmAuthState.tenantId})`
                : (window.crmAuthState.cloudConnected ? '去識別化中轉池同步' : '離線持久化已啟用');
        }

        if (authArea) {
            if (window.crmAuthState.isAuthenticated) {
                const display = window.crmAuthState.member?.display_name || window.crmAuthState.email || '已登入';
                const roleTag = window.crmAuthState.role === 'hq_admin' ? 'HQ總控' : `${window.crmAuthState.tenantId}據點`;
                authArea.innerHTML = `
                    <div class="flex items-center gap-1.5 bg-[#E8F5E9] border border-[#C8E6C9] px-2.5 py-1 rounded-2xl">
                        <span class="text-[11px] font-extrabold text-[#2E7D32] whitespace-nowrap">🔐 ${escapeSafe(display)} (${escapeSafe(roleTag)})</span>
                        <button type="button" onclick="crmSignOut()" class="px-2 py-0.5 bg-white border border-[#C8E6C9] text-[#2E7D32] hover:bg-[#FFEBEE] hover:text-[#C62828] rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap">登出</button>
                    </div>
                `;
            } else {
                authArea.innerHTML = `
                    <button type="button" onclick="crmSignInGoogle()"
                        class="px-3 py-1.5 bg-white hover:bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531] font-extrabold text-xs rounded-2xl shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer whitespace-nowrap">
                        <span>🔐</span>
                        <span>Google 雲端登入</span>
                    </button>
                `;
            }
        }
    };

    window.crmSignInGoogle = async function() {
        if (!crmSupabase) {
            notify('Supabase SDK 尚未就緒，目前僅能使用本機展示模式。', 'warning');
            return;
        }
        try {
            const redirectTo = window.location.origin + window.location.pathname;
            const { error } = await crmSupabase.auth.signInWithOAuth({
                provider: 'google',
                options: { redirectTo }
            });
            if (error) throw error;
        } catch (err) {
            notify(`Google OAuth 登入啟動失敗：${err.message || err}`, 'error');
        }
    };

    window.crmSignOut = async function() {
        if (!crmSupabase) return;
        try {
            await crmSupabase.auth.signOut();
        } catch (_) {}
        window.crmAuthState.isAuthenticated = false;
        window.crmAuthState.user = null;
        window.crmAuthState.email = '';
        window.crmAuthState.member = null;
        window.crmAuthState.role = 'demo_viewer';
        window.updateCloudAndAuthBadges();
        notify('已登出 Google 帳號，回到去識別化展示視角。', 'info');
    };

    async function syncAuthenticatedMember() {
        if (!crmSupabase) return;
        try {
            const { data: sessionRes } = await crmSupabase.auth.getSession();
            const user = sessionRes?.session?.user || null;
            if (!user) {
                window.crmAuthState.isAuthenticated = false;
                window.crmAuthState.user = null;
                window.crmAuthState.email = '';
                window.crmAuthState.member = null;
                window.crmAuthState.role = 'demo_viewer';
                window.updateCloudAndAuthBadges();
                return;
            }

            const email = String(user.email || '').toLowerCase();
            window.crmAuthState.isAuthenticated = true;
            window.crmAuthState.user = user;
            window.crmAuthState.email = email;

            const { data: members } = await crmSupabase
                .from('crm_tenant_members')
                .select('*')
                .limit(1);

            const member = Array.isArray(members) && members.length ? members[0] : null;
            window.crmAuthState.member = member;
            window.crmAuthState.role = member ? member.role : 'unauthorized_viewer';
            window.crmAuthState.tenantId = member ? member.tenant_id : 'HQ';

            if (member && member.tenant_id && typeof window.changeTenantContext === 'function') {
                const selectEl = document.getElementById('currentTenantSelect');
                if (selectEl && (member.tenant_id === 'HQ' || Array.from(selectEl.options).some(o => o.value === member.tenant_id))) {
                    selectEl.value = member.tenant_id;
                    window.changeTenantContext(member.tenant_id);
                }
            }
            window.updateCloudAndAuthBadges();
        } catch (err) {
            console.warn('成員身分檢查略過:', err);
        }
    }

    if (crmSupabase) {
        crmSupabase.auth.onAuthStateChange((_event, _session) => {
            syncAuthenticatedMember();
        });
    }

    window.crmCloudBootstrap = async function() {
        window.updateCloudAndAuthBadges();
        if (!crmSupabase) return false;

        try {
            await syncAuthenticatedMember();

            const [
                tenantsRes,
                profilesRes,
                timelinesRes,
                rulesRes,
                coursesRes,
                ordersRes,
                medRes
            ] = await Promise.all([
                crmSupabase.from('crm_tenants').select('*').order('id', { ascending: true }),
                crmSupabase.from('crm_hub_profiles').select('*').order('client_code', { ascending: true }),
                crmSupabase.from('crm_client_timelines').select('*').order('recorded_at', { ascending: true }),
                crmSupabase.from('crm_expert_rules').select('*').order('rule_code', { ascending: true }),
                crmSupabase.from('crm_courses').select('*').order('id', { ascending: true }),
                crmSupabase.from('crm_referral_orders').select('*').order('created_at', { ascending: false }),
                crmSupabase.from('crm_medical_referrals').select('*').order('created_at', { ascending: false })
            ]);

            if (profilesRes.error) {
                throw profilesRes.error;
            }

            window.crmAuthState.cloudConnected = true;

            if (Array.isArray(tenantsRes.data) && tenantsRes.data.length > 0) {
                window.TENANTS_DATABASE = tenantsRes.data.map(t => ({
                    id: t.id,
                    name: t.name,
                    leader: t.leader,
                    region: t.region,
                    specialty: t.specialty,
                    desc: t.description || '',
                    status: t.status || '🟢 正常營運'
                }));
            }

            const timelineByToken = {};
            (timelinesRes.data || []).forEach(row => {
                if (!timelineByToken[row.token_id]) timelineByToken[row.token_id] = [];
                const d = row.recorded_at ? new Date(row.recorded_at) : new Date();
                const dateStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
                timelineByToken[row.token_id].push({
                    id: row.id,
                    date: dateStr,
                    recordedAt: row.recorded_at,
                    source: row.source_channel,
                    riskIndex: row.risk_index,
                    nervousness: row.nervousness,
                    sadness: row.sadness,
                    anger: row.anger,
                    bodyLevel: row.body_level,
                    mindLevel: row.mind_level,
                    structuredCard: row.structured_card || null,
                    note: row.note,
                    recommendedAction: row.recommended_action
                });
            });

            if (Array.isArray(profilesRes.data) && profilesRes.data.length > 0) {
                window.clientsData = profilesRes.data.map(p => {
                    const client = {
                        id: p.client_code,
                        tokenId: p.token_id,
                        tenantId: p.tenant_id,
                        tenantName: p.tenant_name,
                        gender: p.gender,
                        ageGroup: p.age_group,
                        region: p.region,
                        bodyLight: p.body_light,
                        mindLight: p.mind_light,
                        isRedLocked: Boolean(p.is_red_locked),
                        tags: Array.isArray(p.tags) ? p.tags : [],
                        radar: p.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 },
                        history: p.history_summary || '',
                        consentAccepted: p.consent_accepted !== false,
                        consentAt: p.consent_at,
                        consentVersion: p.consent_version || 'v3.5-2026',
                        timeline: timelineByToken[p.token_id] || []
                    };
                    if (typeof window.rebuildClientPrescription === 'function') {
                        window.rebuildClientPrescription(client);
                    }
                    return client;
                });
            }

            if (Array.isArray(rulesRes.data) && rulesRes.data.length > 0) {
                window.crmExpertRules = rulesRes.data;
                window.crmExpertRulesMeta = {
                    source: 'supabase_cache',
                    syncedAt: new Date().toISOString(),
                    sheetUrl: rulesRes.data[0]?.sheet_source_url || ''
                };
            }

            if (Array.isArray(coursesRes.data) && coursesRes.data.length > 0) {
                window.COURSES_DATABASE = coursesRes.data.map(c => ({
                    id: c.id,
                    tenantId: c.tenant_id,
                    title: c.title,
                    provider: c.provider,
                    price: c.price,
                    referralRate: c.referral_rate,
                    supportRate: c.support_rate,
                    platformRate: c.platform_rate,
                    hostRate: c.host_rate,
                    tags: Array.isArray(c.tags) ? c.tags : [],
                    desc: c.description || '',
                    url: c.url || ''
                }));
            }

            if (Array.isArray(ordersRes.data) && ordersRes.data.length > 0) {
                window.REFERRAL_ORDERS = ordersRes.data.map(o => ({
                    id: o.id,
                    tokenId: o.token_id,
                    clientId: o.client_code,
                    clientName: o.client_label,
                    fromTenant: o.from_tenant,
                    toTenant: o.to_tenant,
                    courseId: o.course_id,
                    courseTitle: o.course_title,
                    price: o.price,
                    referralCommission: o.referral_commission,
                    supportCommission: o.support_commission,
                    platformFee: o.platform_fee,
                    hostRevenue: o.host_revenue,
                    status: o.status,
                    date: o.order_date,
                    fitScore: o.fit_score
                }));
            }

            if (Array.isArray(medRes.data)) {
                window.MEDICAL_REFERRALS = medRes.data;
            }

            window.updateCloudAndAuthBadges();
            if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
            if (typeof window.syncTenantSelects === 'function') window.syncTenantSelects();
            if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
            if (typeof window.renderClientTable === 'function') window.renderClientTable();
            if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
            if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
            if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
            if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
            if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
            if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView();
            if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
            if (typeof window.renderExpertRulesList === 'function') window.renderExpertRulesList();

            return true;
        } catch (err) {
            console.warn('Supabase 雲端讀取降級至本機沙盒模式:', err);
            window.crmAuthState.cloudConnected = false;
            window.updateCloudAndAuthBadges();
            return false;
        }
    };

    window.crmCloudLogAudit = async function(action, targetTokenId, detail) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated) return;
        try {
            await crmSupabase.from('crm_audit_logs').insert({
                actor_email: window.crmAuthState.email || 'anonymous',
                tenant_id: window.crmAuthState.tenantId || 'HQ',
                action,
                target_token_id: targetTokenId || null,
                detail: detail || {}
            });
        } catch (_) {}
    };

    window.crmCloudSaveProfile = async function(client) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated || !client) return false;
        const tokenId = client.tokenId || `Token_${client.id}`;
        const isRed = `${client.bodyLight || ''} ${client.mindLight || ''}`.includes('🔴');
        try {
            const { error } = await crmSupabase.from('crm_hub_profiles').upsert({
                token_id: tokenId,
                client_code: client.id,
                tenant_id: client.tenantId || 'B1',
                tenant_name: client.tenantName || 'B1 源點',
                gender: client.gender || '女',
                age_group: client.ageGroup || '40~60歲',
                region: client.region || '大安',
                body_light: client.bodyLight || '🟡 身:黃',
                mind_light: client.mindLight || '🟢 心:綠',
                is_red_locked: isRed,
                tags: Array.isArray(client.tags) ? client.tags : [],
                radar: client.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 },
                history_summary: client.history || '',
                consent_accepted: client.consentAccepted !== false,
                consent_version: client.consentVersion || 'v3.5-2026',
                updated_at: new Date().toISOString()
            }, { onConflict: 'token_id' });
            if (!error) {
                window.crmCloudLogAudit('upsert_hub_profile', tokenId, { isRedLocked: isRed });
                return true;
            }
        } catch (_) {}
        return false;
    };

    window.crmCloudAppendTimeline = async function(tokenId, tenantId, entry) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated || !tokenId || !entry) return false;
        try {
            const { error } = await crmSupabase.from('crm_client_timelines').insert({
                token_id: tokenId,
                tenant_id: tenantId || 'B1',
                source_channel: entry.source || 'AI 追蹤',
                risk_index: Math.max(0, Math.min(100, Math.round(entry.riskIndex ?? 50))),
                nervousness: Math.max(0, Math.min(100, Math.round(entry.nervousness ?? 40))),
                sadness: Math.max(0, Math.min(100, Math.round(entry.sadness ?? 30))),
                anger: Math.max(0, Math.min(100, Math.round(entry.anger ?? 20))),
                body_level: entry.bodyLevel || 'yellow',
                mind_level: entry.mindLevel || 'green',
                structured_card: entry.structuredCard || null,
                note: entry.note || '',
                recommended_action: entry.recommendedAction || ''
            });
            if (!error) {
                window.crmCloudLogAudit('append_timeline', tokenId, { source: entry.source, riskIndex: entry.riskIndex });
                return true;
            }
        } catch (_) {}
        return false;
    };

    window.crmCloudSaveMedicalReferral = async function(record) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated || !record) return false;
        try {
            const { error } = await crmSupabase.from('crm_medical_referrals').insert({
                id: record.id,
                token_id: record.token_id,
                tenant_id: record.tenant_id,
                target_institution: record.target_institution,
                referral_type: record.referral_type,
                reason: record.reason,
                status: record.status || '已轉介追蹤中',
                created_by: window.crmAuthState.email || record.created_by || 'crm-user'
            });
            if (!error) {
                window.crmCloudLogAudit('create_medical_referral', record.token_id, { id: record.id, target: record.target_institution });
                return true;
            }
        } catch (_) {}
        return false;
    };

    window.crmCloudLoadPrivateIdentity = async function(tokenId) {
        if (!crmSupabase) {
            return { authorized: false, data: null, reason: 'offline' };
        }
        if (!window.crmAuthState.isAuthenticated) {
            return { authorized: false, data: null, reason: 'unauthenticated' };
        }
        try {
            const { data, error } = await crmSupabase
                .from('crm_private_identities')
                .select('*')
                .eq('token_id', tokenId)
                .maybeSingle();
            if (error) {
                return { authorized: false, data: null, reason: error.message };
            }
            return { authorized: true, data: data || null };
        } catch (err) {
            return { authorized: false, data: null, reason: err.message };
        }
    };

    window.crmCloudSavePrivateIdentity = async function(tokenId, tenantId, payload) {
        if (!crmSupabase || !window.crmAuthState.isAuthenticated) {
            return { ok: false, reason: '請先透過 Google 雲端登入並具備該據點授權。' };
        }
        try {
            const { error } = await crmSupabase.from('crm_private_identities').upsert({
                token_id: tokenId,
                tenant_id: tenantId,
                real_name: payload.real_name || '',
                phone: payload.phone || '',
                line_user_id: payload.line_user_id || '',
                private_notes: payload.private_notes || '',
                updated_at: new Date().toISOString()
            }, { onConflict: 'token_id' });

            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('update_private_identity', tokenId, { tenantId });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    // ===== 解耦式專家對策資料庫比對與 Google Sheets 同步 =====
    window.matchDecoupledExpertRule = function(lightLevel, tags) {
        const rules = Array.isArray(window.crmExpertRules) && window.crmExpertRules.length
            ? window.crmExpertRules
            : DEFAULT_EXPERT_RULES;
        const level = String(lightLevel || 'yellow').toLowerCase();
        const normalizedTags = (tags || []).map(t => String(t).replace('#', '').trim());

        if (level === 'red') {
            const redRule = rules.find(r => r.light_level === 'red');
            if (redRule) return redRule;
        }

        let bestRule = null;
        let bestScore = -1;

        rules.forEach(rule => {
            if (rule.rule_code === 'R-DEFAULT') return;
            let score = rule.light_level === level ? 2 : 0;
            const ruleTags = Array.isArray(rule.match_tags) ? rule.match_tags : [];
            ruleTags.forEach(rt => {
                if (normalizedTags.some(nt => nt.includes(rt) || rt.includes(nt))) {
                    score += 3;
                }
            });
            if (score > bestScore) {
                bestScore = score;
                bestRule = rule;
            }
        });

        if (bestRule && bestScore >= 2) return bestRule;
        return rules.find(r => r.rule_code === 'R-DEFAULT') || DEFAULT_EXPERT_RULES[DEFAULT_EXPERT_RULES.length - 1];
    };

    window.syncExpertRulesFromGoogleSheet = async function(sheetUrl) {
        const cleanUrl = String(sheetUrl || '').trim();
        const query = cleanUrl ? `?sheetUrl=${encodeURIComponent(cleanUrl)}` : '';

        let payload = null;
        try {
            const res = await fetch(`/api/crm-expert-rules${query}`, { method: 'GET' });
            if (res.ok) {
                const ct = res.headers.get('content-type') || '';
                if (ct.includes('application/json')) {
                    payload = await res.json();
                }
            }
        } catch (_) {}

        // 若為純靜態預覽環境無 Serverless API，直接嘗試讀取 Supabase 快取
        if (!payload && crmSupabase) {
            try {
                const { data, error } = await crmSupabase.from('crm_expert_rules').select('*').order('rule_code', { ascending: true });
                if (!error && Array.isArray(data) && data.length > 0) {
                    payload = {
                        source: 'supabase_cache',
                        sheetUrl: cleanUrl || null,
                        syncedAt: new Date().toISOString(),
                        count: data.length,
                        rules: data
                    };
                }
            } catch (_) {}
        }

        if (!payload) {
            payload = {
                source: 'fallback',
                sheetUrl: cleanUrl || null,
                syncedAt: new Date().toISOString(),
                count: DEFAULT_EXPERT_RULES.length,
                rules: JSON.parse(JSON.stringify(DEFAULT_EXPERT_RULES))
            };
        }

        if (Array.isArray(payload.rules) && payload.rules.length > 0) {
            window.crmExpertRules = payload.rules;
            window.crmExpertRulesMeta = {
                source: payload.source,
                syncedAt: payload.syncedAt,
                sheetUrl: payload.sheetUrl || cleanUrl
            };

            // 若來自 Google Sheets 且已授權登入，同步快取回寫 Supabase
            if (payload.source === 'google_sheets' && crmSupabase && window.crmAuthState.isAuthenticated) {
                try {
                    await crmSupabase.from('crm_expert_rules').upsert(
                        payload.rules.map(r => ({
                            ...r,
                            updated_at: new Date().toISOString()
                        })),
                        { onConflict: 'rule_code' }
                    );
                } catch (_) {}
            }

            if (Array.isArray(window.clientsData) && typeof window.rebuildClientPrescription === 'function') {
                window.clientsData.forEach(c => window.rebuildClientPrescription(c));
            }
            if (typeof window.renderExpertRulesList === 'function') {
                window.renderExpertRulesList();
            }

            const srcLabel = payload.source === 'google_sheets'
                ? 'Google Sheets 試算表'
                : (payload.source === 'supabase_cache' ? 'Supabase 專家快取庫' : '內建標準專家對策庫');
            notify(`已從【${srcLabel}】同步 ${payload.count} 條解耦式專家對策規則！`, 'success');
        }
        return payload;
    };

    window.downloadExpertRulesCsvTemplate = function() {
        const headers = ['rule_code', 'light_level', 'match_tags', 'essential_oil', 'sound_therapy', 'community_action', 'expert_author'];
        const rules = Array.isArray(window.crmExpertRules) && window.crmExpertRules.length ? window.crmExpertRules : DEFAULT_EXPERT_RULES;
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.join(',')];
        rules.forEach(r => {
            lines.push([
                escapeCsv(r.rule_code),
                escapeCsv(r.light_level),
                escapeCsv(Array.isArray(r.match_tags) ? r.match_tags.join('|') : ''),
                escapeCsv(r.essential_oil),
                escapeCsv(r.sound_therapy),
                escapeCsv(r.community_action),
                escapeCsv(r.expert_author)
            ].join(','));
        });
        const csvContent = '\uFEFF' + lines.join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'siti-v35-expert-rules-template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        notify('已下載 SITI V3.5 Google Sheets 專家對策標準 CSV 範本！', 'success');
    };
})();
