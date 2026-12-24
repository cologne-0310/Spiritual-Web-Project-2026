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
            drive_focus: '健康',
            match_tags: ['夜眠淺眠', '心緒緊繃', '肌力需保養', '頭部緊繃疲勞'],
            essential_oil: '暫停常態體驗；僅供極低濃度真正薰衣草擴香安撫情緒',
            sound_therapy: '528Hz 深度靜心與平靜共振音頻（非醫療輔助）',
            body_practice: '暫停動態課程；僅作溫和坐姿腹式呼吸覺察',
            mind_spirit_practice: '專人溫和傾聽陪伴與情緒著陸引導',
            lifestyle_ritual: '保持環境安靜通風與溫熱白開水補充',
            community_action: '【紅燈深度關懷】鎖定商業推銷派單，優先提供特約合作專業／長照 1966 外部轉介協助',
            expert_author: '黃孔良博士 & 侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-RED-02',
            light_level: 'red',
            drive_focus: '心靈',
            match_tags: ['長期夜眠中斷', '深層低落', '高負荷疲憊'],
            essential_oil: '僅以乳香＋甜橙溫和吸聞安定心神（非醫療行為）',
            sound_therapy: '432Hz 極低音量柔和流水與單音頌缽安撫',
            body_practice: '避免過度拉筋；僅作雙手搓熱掌心敷眼放鬆',
            mind_spirit_practice: '情緒平安支持對話與安全界線確認',
            lifestyle_ritual: '邀請親友或家屬共同陪伴並放慢當週日程',
            community_action: '【紅燈深度關懷】停止推播體驗課，啟動關懷追蹤並協助對接安心專線 1925／社區支持中心',
            expert_author: '曾海英 & 侯富霞 & 黃孔良博士'
        },
        {
            rule_code: 'R-HLT-01',
            light_level: 'yellow',
            drive_focus: '健康',
            match_tags: ['夜眠淺眠', '作息偏晚', '睡眠節律紊亂'],
            essential_oil: '木行舒心解鬱精油（佛手柑＋真正薰衣草＋馬鬱蘭）睡前擴香',
            sound_therapy: '432Hz 安定節奏手盤與夜間靜心聲波',
            body_practice: '睡前 15 分鐘陰瑜珈還陽臥與 4-7-8 慢呼練習',
            mind_spirit_practice: '睡前感恩三件事與放下思緒書寫引導',
            lifestyle_ritual: '睡前 1 小時遠離藍光並品飲洋甘菊溫熱花草茶',
            community_action: '安排引導師電話關懷與晚間草本舒心茶飲線上共修',
            expert_author: '黃孔良博士 & 侯富霞'
        },
        {
            rule_code: 'R-HLT-02',
            light_level: 'yellow',
            drive_focus: '健康',
            match_tags: ['久坐僵硬', '肩頸緊繃', '運動後需舒緩'],
            essential_oil: '土金行溫熱艾草＋甜馬鬱蘭＋薑精油塗抹肩頸放鬆',
            sound_therapy: '432Hz 身心律動引導音頻與筋膜慢節拍',
            body_practice: '八段錦伸展、肩頸經絡拍打與椅子伸展操',
            mind_spirit_practice: '全身掃描身體覺察冥想（Body Scan）',
            lifestyle_ritual: '日常定時起身補水打卡與森林公園赤腳接地氣',
            community_action: '邀請參與低衝擊樂齡伸展班與早鳥伸展換工社群',
            expert_author: '黃孔良博士 & 羅芝華'
        },
        {
            rule_code: 'R-HLT-03',
            light_level: 'yellow',
            drive_focus: '健康',
            match_tags: ['氣力不足', '肌力需保養', '換季疲倦', '補水提醒'],
            essential_oil: '迷迭香＋檸檬＋葡萄柚晨間振奮嗅吸醒神',
            sound_therapy: '528Hz 活力太陽神經叢共振銅鑼浴',
            body_practice: '緩和太極雲手與核心溫和喚醒律動',
            mind_spirit_practice: '早晨生命能量呼吸意象冥想',
            lifestyle_ritual: '依二十四節氣順時飲食與早茶溫飲儀式',
            community_action: '加入社區日照肌力保養小組與時間銀行共餐互助',
            expert_author: '羅芝華 & 曾海英'
        },
        {
            rule_code: 'R-WRK-01',
            light_level: 'yellow',
            drive_focus: '工作',
            match_tags: ['職場耗竭', '職場步調緊湊', '思緒超載'],
            essential_oil: '歐薄荷＋迷迭香＋絲柏書桌空間擴香清腦',
            sound_therapy: '639Hz 專注Alpha波與清亮音叉共振',
            body_practice: '午休 5 分鐘頸椎伸展與肩膀畫圓釋放',
            mind_spirit_practice: '自由書寫情緒傾倒（Brain Dump）與正念停看聽',
            lifestyle_ritual: '桌面極簡斷捨離＋天然松木線香開工儀式',
            community_action: '引導參與職場減壓沙龍與下班心靈轉場讀書會',
            expert_author: '侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-WRK-02',
            light_level: 'yellow',
            drive_focus: '工作',
            match_tags: ['決策迷惘', '自我懷疑', '轉職十字路口'],
            essential_oil: '雪松＋乳香＋大西洋藍膠尤加利沉穩紮根擴香',
            sound_therapy: '432Hz 深海頌缽穩定頻率冥想',
            body_practice: '直立靜心行走（Walking Meditation）找回步伐',
            mind_spirit_practice: '人類圖天賦卡與職涯彩虹卡內在價值對話',
            lifestyle_ritual: '晨間手沖草本茶靜坐 10 分鐘開啟清晰直覺',
            community_action: '安排引導師一對一優勢梳理與職人故事茶聚',
            expert_author: '黃孔良博士 & 侯富霞'
        },
        {
            rule_code: 'R-WRK-03',
            light_level: 'yellow',
            drive_focus: '工作',
            match_tags: ['長期加班', '緊繃喘不過氣', '渴望自由時間'],
            essential_oil: '岩蘭草＋黑雲杉＋芳樟睡前大地紮根調香',
            sound_therapy: '528Hz 下班收心手盤與深層共振音浴',
            body_practice: '下班溫水足浴配小腿經絡柔捏伸展',
            mind_spirit_practice: '當日界線關機儀式與自我接納肯定句',
            lifestyle_ritual: '點燃鼠尾草空間噴霧做「下班切換儀式」',
            community_action: '引導參與週末無手機森林靜默半日行旅',
            expert_author: '羅芝華 & 侯富霞'
        },
        {
            rule_code: 'R-WLT-01',
            light_level: 'yellow',
            drive_focus: '財富',
            match_tags: ['金錢壓力', '豐盛信念卡關', '匱乏緊縮感'],
            essential_oil: '甜橙＋岩蘭草＋肉桂葉招福豐盛空間調香',
            sound_therapy: '528Hz 豐盛頻率與心輪開闊結晶缽共振',
            body_practice: '打開胸廓與骨盆律動舒展，釋放緊縮體態',
            mind_spirit_practice: '豐盛冥想與「每日微幸感恩帳本」信念重寫',
            lifestyle_ritual: '整理錢包與家居財位潔淨天然海鹽香氛儀式',
            community_action: '邀請參與女性財商心靈共學與時間銀行資源互換',
            expert_author: '侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-WLT-02',
            light_level: 'yellow',
            drive_focus: '財富',
            match_tags: ['創業孤軍奮戰', '資源待媒合', '價值迷惘'],
            essential_oil: '佛手柑＋廣藿香＋檀香穩定信念芳療',
            sound_therapy: '432Hz／741Hz 創意覺察音叉共振',
            body_practice: '雙人或團體流動舞動覺察，練習信任支持',
            mind_spirit_practice: '生命靈數／流年能量卡與合作價值觀檢視',
            lifestyle_ritual: '書房點燃白檀線香＋書寫季度願景板',
            community_action: '媒合進入 PowerTeam 跨業互助共創社群茶聚',
            expert_author: '曾海英 & 黃孔良博士'
        },
        {
            rule_code: 'R-LOV-01',
            light_level: 'yellow',
            drive_focus: '愛情',
            match_tags: ['感情失衡', '關係界線模糊', '自我委屈'],
            essential_oil: '大馬士革玫瑰＋天竺葵＋佛手柑心輪滋養芳療',
            sound_therapy: '639Hz 心輪柔和尼泊爾頌缽與暖心哼鳴',
            body_practice: '雙臂自我擁抱蝴蝶拍搭配慢速胸腔呼吸',
            mind_spirit_practice: 'OH 卡關係投影覺察與非暴力溝通感受梳理',
            lifestyle_ritual: '為自己泡一壺玫瑰洛神花茶並寫一封欣賞信',
            community_action: '鼓勵參與非暴力溝通工作坊與同儕溫柔傾聽圈',
            expert_author: '侯富霞 & 羅芝華'
        },
        {
            rule_code: 'R-LOV-02',
            light_level: 'yellow',
            drive_focus: '愛情',
            match_tags: ['孤獨感', '渴望同儕陪伴', '社交退縮'],
            essential_oil: '紅橘＋伊蘭＋安息香溫暖包覆複方精油',
            sound_therapy: '432Hz 溫暖大提琴聲景與手盤圍圈合奏',
            body_practice: '圓圈溫和肢體律動與目光微笑覺察練習',
            mind_spirit_practice: '巴赫花精情緒覺察卡與內在小孩溫柔對話',
            lifestyle_ritual: '每週五午後天然燭光＋花草茶自我陪伴時刻',
            community_action: '引導加入社區共食花草茶席與友善志工行列',
            expert_author: '羅芝華 & 侯富霞'
        },
        {
            rule_code: 'R-FAM-01',
            light_level: 'yellow',
            drive_focus: '家庭',
            match_tags: ['親子教養緊繃', '家務喘息需求', '長輩照護壓力'],
            essential_oil: '洋甘菊＋真正薰衣草＋快樂鼠尾草居家平安薰香',
            sound_therapy: '432Hz 家庭和諧共鳴音頻與睡前靜心鐘',
            body_practice: '10 分鐘肩背互助拍打與親子同樂伸展',
            mind_spirit_practice: '家庭系統排序覺察與「三層感謝對話卡」',
            lifestyle_ritual: '全家共泡台灣高山茶＋分享當日快樂瞬間',
            community_action: '對接時間銀行喘息時數換工與家庭照顧者支持茶會',
            expert_author: '曾海英 & 羅芝華'
        },
        {
            rule_code: 'R-FAM-02',
            light_level: 'yellow',
            drive_focus: '家庭',
            match_tags: ['代間溝通卡點', '照顧疲倦', '生活空間雜亂'],
            essential_oil: '檸檬香茅＋茶樹＋台灣檜木居家淨化空間噴霧',
            sound_therapy: '528Hz 清明淨化銅鑼與森林鳥鳴靜心音檔',
            body_practice: '居家收納結合覺察式慢動作伸展',
            mind_spirit_practice: '家族祝福書寫與界線寬容正念冥想',
            lifestyle_ritual: '全家共同斷捨離 1 處角落＋插一瓶鮮花轉換氣場',
            community_action: '邀請參與居家綠化園藝共學與長幼共融手作坊',
            expert_author: '黃孔良博士 & 侯富霞'
        },
        {
            rule_code: 'R-SPI-01',
            light_level: 'green',
            drive_focus: '心靈',
            match_tags: ['規律運動', '手盤音頻', '正念靜心', '靈性探索'],
            essential_oil: '白鼠尾草＋乳香＋檀香冥想空間靜心薰香',
            sound_therapy: '432Hz／528Hz 自我脈輪七音階頌缽深度共振',
            body_practice: '流動陰陽瑜珈與丹田呼吸循環練習',
            mind_spirit_practice: '脈輪靜心冥想、曼陀羅著色與書法禪繞畫覺察',
            lifestyle_ritual: '二十四節氣靜默茶道與天然香道手作儀式',
            community_action: '培訓成為社區正念茶席帶動者與時間銀行靈性志工',
            expert_author: '黃孔良博士 & 羅芝華'
        },
        {
            rule_code: 'R-SPI-02',
            light_level: 'green',
            drive_focus: '心靈',
            match_tags: ['花草茶席', '園藝綠療', '天賦探索', '體驗回饋佳'],
            essential_oil: '薄荷＋甜橙＋迷迭香活力自然系精油',
            sound_therapy: '432Hz 自然森林水聲與現場手盤合奏',
            body_practice: '戶外森林正念行走與八段錦日出律動',
            mind_spirit_practice: '人類圖／星座性格流年深度自我探索讀書會',
            lifestyle_ritual: '香草盆栽照料、手捏艾草香塔與季節花茶拼配',
            community_action: '擔任新生歡迎夥伴與社區綠療園藝志工組長',
            expert_author: '羅芝華 & 侯富霞'
        },
        {
            rule_code: 'R-SPI-03',
            light_level: 'green',
            drive_focus: '工作',
            match_tags: ['身心穩定', '跨界助人意願', '領導力共創'],
            essential_oil: '佛手柑＋雪松＋月桂葉自信清明調香',
            sound_therapy: '528Hz／963Hz 團體靜心水晶缽和諧頻率',
            body_practice: '立姿伸展與領導力穩態呼吸調頻',
            mind_spirit_practice: '個人願景靜心冥想與高階 OH 卡引導對話',
            lifestyle_ritual: '高階節氣茶道雅集與身心靈品牌沙龍主持',
            community_action: '進入認證引導師進修班，參與跨據點 PowerTeam 協作分潤',
            expert_author: '曾海英 & 黃孔良博士'
        },
        {
            rule_code: 'R-DEFAULT',
            light_level: 'yellow',
            drive_focus: '健康',
            match_tags: ['身心靈保養', '日常關懷追蹤', '日常覺察'],
            essential_oil: '依五核心弱項搭配天然植萃芳香保養（真正薰衣草／甜橙）',
            sound_therapy: '432Hz 輕度音頻平衡與睡前放鬆引導',
            body_practice: '每日 10 分鐘溫和腹式呼吸與肩頸伸展打卡',
            mind_spirit_practice: '每週五分鐘正念自我檢視與情緒色卡記錄',
            lifestyle_ritual: '每日固定一杯溫開水或天然無咖啡因草本茶',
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

    const CRM_LINE_SESSION_KEY = 'CRM_LINE_SESSION_V1';
    const CRM_PENDING_INTENT_KEY = 'CRM_PENDING_LOGIN_INTENT';

    window.crmSupabaseClient = crmSupabase;
    window.crmExpertRules = JSON.parse(JSON.stringify(DEFAULT_EXPERT_RULES));
    window.crmExpertRulesMeta = {
        source: 'builtin',
        syncedAt: null,
        sheetUrl: ''
    };
    window.CRM_TENANT_MEMBERS = [];
    window.crmAuthState = {
        isAuthenticated: false,
        provider: '',
        user: null,
        email: '',
        lineUserId: '',
        lineSessionSig: '',
        avatarUrl: '',
        displayName: '',
        member: null,
        role: 'demo_viewer',
        status: 'demo',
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

    function getStoredLineSession() {
        try {
            const raw = localStorage.getItem(CRM_LINE_SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setStoredLineSession(sessionObj) {
        try {
            if (sessionObj) {
                localStorage.setItem(CRM_LINE_SESSION_KEY, JSON.stringify(sessionObj));
            } else {
                localStorage.removeItem(CRM_LINE_SESSION_KEY);
            }
        } catch (_) {}
    }

    function getPendingLoginIntent() {
        try {
            const raw = sessionStorage.getItem(CRM_PENDING_INTENT_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (_) {
            return null;
        }
    }

    function setPendingLoginIntent(intentObj) {
        try {
            if (intentObj) {
                sessionStorage.setItem(CRM_PENDING_INTENT_KEY, JSON.stringify(intentObj));
            } else {
                sessionStorage.removeItem(CRM_PENDING_INTENT_KEY);
            }
        } catch (_) {}
    }

    function setSharedOAuthReturnCookie(targetUrl) {
        try {
            const host = String(window.location.hostname || '').toLowerCase();
            const isHttps = window.location.protocol === 'https:';
            const domainAttr = (host === 'source31.com' || host.endsWith('.source31.com')) ? '; domain=.source31.com' : '';
            const secureAttr = isHttps ? '; Secure' : '';
            document.cookie = `s31_oauth_return=${encodeURIComponent(targetUrl)}${domainAttr}; path=/; max-age=300; SameSite=Lax${secureAttr}`;
        } catch (_) {}
    }

    function clearSharedOAuthReturnCookie() {
        try {
            const host = String(window.location.hostname || '').toLowerCase();
            if (host === 'source31.com' || host.endsWith('.source31.com')) {
                document.cookie = 's31_oauth_return=; domain=.source31.com; path=/; max-age=0; SameSite=Lax; Secure';
            }
            document.cookie = 's31_oauth_return=; path=/; max-age=0; SameSite=Lax';
        } catch (_) {}
    }

    function getRoleLabel(role, tenantId, status) {
        if (status === 'pending') return '審核中';
        if (status === 'disabled') return '已停用';
        if (role === 'hq_admin') return 'HQ總控';
        if (role === 'store_owner') return `${tenantId || '據點'} 店家`;
        if (role === 'teacher') return `${tenantId || '據點'} 老師`;
        return '待綁定';
    }

    window.updateCloudAndAuthBadges = function() {
        const cloudDot = document.getElementById('cloudStatusDot');
        const cloudText = document.getElementById('cloudStatusText');
        const cloudPill = document.getElementById('cloudStatusBadge');
        const sandboxBadge = document.getElementById('sandboxModeLabel');
        const sandboxSub = document.getElementById('sandboxSubBadge');
        const authArea = document.getElementById('crmAuthActionArea');
        const userAvatar = document.getElementById('userAvatar');
        const userName = document.getElementById('userName');

        if (cloudPill && cloudText && cloudDot) {
            if (window.crmAuthState.cloudConnected) {
                cloudPill.className = 'px-2.5 py-1 bg-[#E8F5E9] text-[#2E7D32] text-[11px] font-bold rounded-full border border-[#C8E6C9] hidden xl:flex items-center space-x-1.5 shrink-0';
                cloudDot.className = 'w-2 h-2 rounded-full bg-[#2E7D32] animate-pulse';
                cloudText.innerText = window.crmAuthState.isAuthenticated ? '☁️ 雙軌帳號已連線' : '☁️ Supabase 去識別化連線';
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

        if (window.crmAuthState.isAuthenticated) {
            const display = window.crmAuthState.displayName || window.crmAuthState.member?.display_name || window.crmAuthState.email || '已登入夥伴';
            const roleTag = getRoleLabel(window.crmAuthState.role, window.crmAuthState.tenantId, window.crmAuthState.status);
            if (userAvatar) {
                if (window.crmAuthState.avatarUrl) {
                    userAvatar.innerHTML = `<img src="${escapeSafe(window.crmAuthState.avatarUrl)}" alt="${escapeSafe(display)}" class="w-full h-full object-cover rounded-full">`;
                } else {
                    userAvatar.innerText = String(display).slice(0, 1) || '師';
                }
            }
            if (userName) {
                userName.innerText = `${display} · ${roleTag}`;
            }
        }

        if (authArea) {
            if (window.crmAuthState.isAuthenticated) {
                const display = window.crmAuthState.displayName || window.crmAuthState.member?.display_name || window.crmAuthState.email || '已登入';
                const roleTag = getRoleLabel(window.crmAuthState.role, window.crmAuthState.tenantId, window.crmAuthState.status);
                const provLabel = window.crmAuthState.member?.auth_provider === 'both'
                    ? 'Google+LINE'
                    : (window.crmAuthState.provider === 'line' ? 'LINE' : 'Google');
                const provBadgeClass = window.crmAuthState.provider === 'line'
                    ? 'bg-[#06C755] text-white'
                    : 'bg-white text-[#3D3531] border border-[#EAE4DC]';
                const statusTone = window.crmAuthState.status === 'active'
                    ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#2E7D32]'
                    : 'bg-[#FFF8E1] border-[#FFE082] text-[#E65100]';

                authArea.innerHTML = `
                    <div class="flex items-center gap-1.5 ${statusTone} border px-2.5 py-1 rounded-2xl">
                        <span class="px-1.5 py-0.5 rounded-md text-[10px] font-black ${provBadgeClass}">${escapeSafe(provLabel)}</span>
                        <span class="text-[11px] font-extrabold whitespace-nowrap">${escapeSafe(display)} (${escapeSafe(roleTag)})</span>
                        <button type="button" onclick="openCrmLoginModal()" class="px-2 py-0.5 bg-white/90 border border-black/10 text-[#3D3531] hover:bg-white rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap">綁定/切換</button>
                        <button type="button" onclick="crmSignOut()" class="px-2 py-0.5 bg-white/90 border border-black/10 text-[#7C726A] hover:bg-[#FFEBEE] hover:text-[#C62828] rounded-lg text-[10px] font-bold cursor-pointer whitespace-nowrap">登出</button>
                    </div>
                `;
            } else {
                authArea.innerHTML = `
                    <button type="button" onclick="openCrmLoginModal()"
                        class="px-3 py-1.5 bg-white hover:bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531] font-extrabold text-xs rounded-2xl shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer whitespace-nowrap">
                        <span>🔐</span>
                        <span>店家／老師登入</span>
                        <span class="px-1.5 py-0.5 rounded-md bg-[#FAF8F5] border border-[#EAE4DC] text-[10px] text-[#7C726A]">G / LINE</span>
                    </button>
                `;
            }
        }
    };

    window.selectedLoginRole = 'store_owner';

    window.selectCrmLoginRole = function(role) {
        const nextRole = ['store_owner', 'teacher', 'hq_admin'].includes(role) ? role : 'store_owner';
        window.selectedLoginRole = nextRole;
        const buttons = document.querySelectorAll('[data-crm-login-role]');
        buttons.forEach(btn => {
            const active = btn.getAttribute('data-crm-login-role') === nextRole;
            btn.className = active
                ? 'px-3 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#D86979] to-[#8C76A6] text-white shadow-xs cursor-pointer transition-all'
                : 'px-3 py-2 rounded-xl text-xs font-bold bg-[#FAF8F5] border border-[#F0EBE1] text-[#7C726A] hover:bg-white cursor-pointer transition-all';
        });

        const regRoleSel = document.getElementById('crmRegRoleSelect');
        if (regRoleSel && (nextRole === 'store_owner' || nextRole === 'teacher')) {
            regRoleSel.value = nextRole;
        }
        const tenantWrap = document.getElementById('crmLoginTenantWrap');
        if (tenantWrap) {
            tenantWrap.classList.toggle('hidden', nextRole === 'hq_admin');
        }
    };

    function syncLoginModalUI() {
        const guestPanel = document.getElementById('crmLoginGuestPanel');
        const boundPanel = document.getElementById('crmLoginBoundPanel');
        const summaryEl = document.getElementById('crmLoginBoundSummary');
        const regCard = document.getElementById('crmPartnerRegisterCard');
        const noticeEl = document.getElementById('crmLoginModalNotice');
        const bindBtnWrap = document.getElementById('crmBindSecondProviderWrap');
        const bindGoogleBtn = document.getElementById('crmBindGoogleBtn');
        const bindLineBtn = document.getElementById('crmBindLineBtn');

        if (!guestPanel || !boundPanel) return;

        if (!window.crmAuthState.isAuthenticated) {
            guestPanel.classList.remove('hidden');
            boundPanel.classList.add('hidden');
            return;
        }

        guestPanel.classList.add('hidden');
        boundPanel.classList.remove('hidden');

        const st = window.crmAuthState;
        const m = st.member;
        const statusMap = {
            active: '🟢 已開通授權使用中',
            pending: '🟡 已送出申請，待總部審核開通',
            disabled: '🔴 此帳號目前停用中，請聯繫總部',
            unregistered: '⚪ 尚未綁定所屬據點或老師身分'
        };
        const hasGoogle = Boolean(st.email || m?.has_email);
        const hasLine = Boolean(st.lineUserId || m?.has_line);

        if (summaryEl) {
            summaryEl.innerHTML = `
                <div class="flex items-center justify-between gap-3 flex-wrap">
                    <div class="flex items-center gap-3">
                        <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D86979] to-[#8C76A6] text-white font-black flex items-center justify-center overflow-hidden shrink-0">
                            ${st.avatarUrl ? `<img src="${escapeSafe(st.avatarUrl)}" alt="${escapeSafe(st.displayName)}" class="w-full h-full object-cover">` : escapeSafe((st.displayName || '師').slice(0, 1))}
                        </div>
                        <div>
                            <div class="text-sm font-black text-[#3D3531]">${escapeSafe(st.displayName || '夥伴帳號')}</div>
                            <div class="text-[11px] font-bold text-[#7C726A]">${escapeSafe(statusMap[st.status] || statusMap.unregistered)}</div>
                        </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white border border-[#EAE4DC] text-[#8C76A6]">
                        ${escapeSafe(getRoleLabel(st.role, st.tenantId, st.status))}
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                    <div class="p-2 rounded-xl bg-white border border-[#F0EBE1]">
                        <span class="text-[#8C827A] block">Google (Gmail)</span>
                        <strong class="text-[#3D3531]">${hasGoogle ? escapeSafe(st.email || '已綁定 Gmail') : '尚未綁定'}</strong>
                    </div>
                    <div class="p-2 rounded-xl bg-white border border-[#F0EBE1]">
                        <span class="text-[#8C827A] block">LINE 帳號</span>
                        <strong class="text-[#3D3531]">${hasLine ? '🟢 已綁定 LINE' : '尚未綁定'}</strong>
                    </div>
                </div>
            `;
        }

        if (bindBtnWrap && bindGoogleBtn && bindLineBtn) {
            bindGoogleBtn.classList.toggle('hidden', Boolean(st.email));
            bindLineBtn.classList.toggle('hidden', Boolean(st.lineUserId));
            bindBtnWrap.classList.toggle('hidden', Boolean(st.email && st.lineUserId));
        }

        if (regCard) {
            const needReg = !m || st.status === 'unregistered' || st.status === 'pending';
            regCard.classList.toggle('hidden', !needReg);
            const nameInput = document.getElementById('crmRegDisplayName');
            if (nameInput && !nameInput.value && st.displayName) {
                nameInput.value = st.displayName;
            }
            const intent = getPendingLoginIntent();
            const tenantSel = document.getElementById('crmRegTenantSelect');
            const roleSel = document.getElementById('crmRegRoleSelect');
            if (intent?.tenantId && tenantSel) tenantSel.value = intent.tenantId;
            if ((intent?.role === 'store_owner' || intent?.role === 'teacher') && roleSel) roleSel.value = intent.role;
            if (m?.tenant_id && tenantSel) tenantSel.value = m.tenant_id;
            if ((m?.role === 'store_owner' || m?.role === 'teacher') && roleSel) roleSel.value = m.role;
        }

        if (noticeEl) {
            noticeEl.classList.add('hidden');
            noticeEl.innerText = '';
        }
    }

    function showLoginModalNotice(msg) {
        const el = document.getElementById('crmLoginModalNotice');
        if (!el) return;
        el.innerText = msg;
        el.classList.remove('hidden');
    }

    window.openCrmLoginModal = function(presetRole, presetTenant) {
        if (typeof window.syncTenantSelects === 'function') {
            window.syncTenantSelects();
        }
        if (presetRole) {
            window.selectCrmLoginRole(presetRole);
        } else {
            window.selectCrmLoginRole(window.selectedLoginRole || 'store_owner');
        }
        const tenantSel = document.getElementById('crmLoginTenantSelect');
        if (tenantSel && presetTenant) {
            tenantSel.value = presetTenant;
        }
        syncLoginModalUI();
        const modal = document.getElementById('crmLoginModal');
        if (modal) {
            modal.classList.remove('hidden');
            modal.setAttribute('style', 'display: flex !important;');
        }
    };

    window.closeCrmLoginModal = function() {
        const modal = document.getElementById('crmLoginModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.setAttribute('style', 'display: none !important;');
        }
    };

    window.crmSignInGoogle = async function(selectedRole, selectedTenant) {
        if (!crmSupabase) {
            notify('Supabase SDK 尚未就緒，目前僅能使用本機展示模式。', 'warning');
            return;
        }
        const role = selectedRole || window.selectedLoginRole || 'store_owner';
        const tenantId = selectedTenant || document.getElementById('crmLoginTenantSelect')?.value || 'B1';
        setPendingLoginIntent({ role, tenantId, ts: Date.now() });

        try {
            const redirectTo = window.location.origin + window.location.pathname;
            setSharedOAuthReturnCookie(redirectTo);
            const { error } = await crmSupabase.auth.signInWithOAuth({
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
            const msg = `Google OAuth 登入啟動失敗：${err.message || err}`;
            showLoginModalNotice(msg);
            notify(msg, 'error');
        }
    };

    window.crmSignInLine = function(selectedRole, selectedTenant) {
        if (window.location.protocol === 'file:') {
            showLoginModalNotice('LINE 登入需於部署網址（https://crm.source31.com）或本地 HTTP 伺服器執行。');
            return;
        }
        const role = selectedRole || window.selectedLoginRole || 'store_owner';
        const tenantId = selectedTenant || document.getElementById('crmLoginTenantSelect')?.value || 'B1';
        setPendingLoginIntent({ role, tenantId, ts: Date.now() });

        const returnTo = window.location.pathname || '/';
        const returnOrigin = window.location.origin;
        const authUrl = `/api/auth/line?returnTo=${encodeURIComponent(returnTo)}&returnOrigin=${encodeURIComponent(returnOrigin)}&loginRole=${encodeURIComponent(role)}&tenantId=${encodeURIComponent(tenantId)}`;
        window.location.href = authUrl;
    };

    window.crmSubmitPartnerRegistration = async function() {
        if (!crmSupabase) {
            notify('目前為離線模式，無法送出雲端帳號綁定。', 'warning');
            return;
        }
        const st = window.crmAuthState;
        if (!st.isAuthenticated) {
            notify('請先透過 Google 或 LINE 登入，再綁定據點與老師身分。', 'warning');
            return;
        }
        const displayName = (document.getElementById('crmRegDisplayName')?.value || st.displayName || '').trim();
        const tenantId = document.getElementById('crmRegTenantSelect')?.value || 'B1';
        const role = document.getElementById('crmRegRoleSelect')?.value || 'teacher';
        const roleTitle = (document.getElementById('crmRegTitleInput')?.value || '').trim();
        const specialty = (document.getElementById('crmRegSpecialtyInput')?.value || '').trim();

        try {
            const { data, error } = await crmSupabase.rpc('crm_register_partner_account', {
                p_provider: st.provider || 'google',
                p_email: st.email || null,
                p_line_user_id: st.lineUserId || null,
                p_display_name: displayName,
                p_avatar_url: st.avatarUrl || null,
                p_tenant_id: tenantId,
                p_role: role,
                p_role_title: roleTitle,
                p_specialty: specialty
            });
            if (error) throw error;

            setPendingLoginIntent(null);
            await syncAuthenticatedMember();
            await window.crmLoadTenantMembers();
            syncLoginModalUI();
            if (data?.status === 'active') {
                notify('已完成帳號雙軌綁定與資料更新！', 'success');
                window.closeCrmLoginModal();
            } else {
                notify('已送出店家／老師帳號開通申請！請聯繫總管理者於「SaaS 租戶夥伴管理」核准啟用。', 'success', 5500);
            }
        } catch (err) {
            showLoginModalNotice(`送出申請失敗：${err.message || err}`);
            notify(`送出申請失敗：${err.message || err}`, 'error');
        }
    };

    window.crmLoadTenantMembers = async function(tenantId) {
        if (!crmSupabase) return window.CRM_TENANT_MEMBERS || [];
        try {
            const { data, error } = await crmSupabase.rpc('crm_list_tenant_members', {
                p_tenant_id: tenantId || null
            });
            if (!error && Array.isArray(data)) {
                window.CRM_TENANT_MEMBERS = data;
                if (typeof window.renderTenantMembersSection === 'function') {
                    window.renderTenantMembersSection();
                }
                return data;
            }
        } catch (err) {
            console.warn('讀取授權夥伴清單略過:', err);
        }
        return window.CRM_TENANT_MEMBERS || [];
    };

    window.crmAdminSaveMember = async function(payload) {
        if (!crmSupabase) {
            return { ok: false, error: '目前為離線展示模式，請先連線雲端。' };
        }
        if (!window.crmAuthState.isAuthenticated || window.crmAuthState.role !== 'hq_admin' || window.crmAuthState.provider !== 'google') {
            return { ok: false, error: '帳號核准與新增授權需由總管理者 (HQ) 透過 Google 雲端登入後操作。' };
        }
        try {
            const { data, error } = await crmSupabase.rpc('crm_admin_upsert_member', {
                p_id: payload.id || null,
                p_tenant_id: payload.tenant_id || 'B1',
                p_role: payload.role || 'teacher',
                p_display_name: payload.display_name || '',
                p_role_title: payload.role_title || '',
                p_specialty: payload.specialty || '',
                p_email: payload.email || null,
                p_line_user_id: payload.line_user_id || null,
                p_status: payload.status || 'active'
            });
            if (error) return { ok: false, error: error.message };
            await window.crmLoadTenantMembers();
            return { ok: true, data };
        } catch (err) {
            return { ok: false, error: err.message || String(err) };
        }
    };

    window.crmSignOut = async function() {
        try {
            if (crmSupabase) await crmSupabase.auth.signOut();
        } catch (_) {}
        setStoredLineSession(null);
        setPendingLoginIntent(null);
        clearSharedOAuthReturnCookie();
        window.crmAuthState.isAuthenticated = false;
        window.crmAuthState.provider = '';
        window.crmAuthState.user = null;
        window.crmAuthState.email = '';
        window.crmAuthState.lineUserId = '';
        window.crmAuthState.lineSessionSig = '';
        window.crmAuthState.avatarUrl = '';
        window.crmAuthState.displayName = '';
        window.crmAuthState.member = null;
        window.crmAuthState.role = 'demo_viewer';
        window.crmAuthState.status = 'demo';
        const selectEl = document.getElementById('currentTenantSelect');
        if (selectEl) selectEl.disabled = false;
        window.updateCloudAndAuthBadges();
        if (typeof window.crmCloudEnforceRbacUI === 'function') window.crmCloudEnforceRbacUI();
        syncLoginModalUI();
        if (typeof window.renderTenantMembersSection === 'function') {
            window.renderTenantMembersSection();
        }
        notify('已登出帳號，回到去識別化展示視角。', 'info');
    };

    async function handleCrmLineCallback() {
        const url = new URL(window.location.href);
        const lineUserParam = url.searchParams.get('line_user');
        const lineSigParam = url.searchParams.get('line_sig');
        const lineErrParam = url.searchParams.get('line_auth_error');
        const wantLoginModal = url.searchParams.get('login') === '1';
        const presetRole = url.searchParams.get('role') || '';
        const presetTenant = url.searchParams.get('tenant') || '';

        if (lineUserParam && lineSigParam) {
            try {
                const verifyRes = await fetch('/api/auth/line-verify', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ line_user: lineUserParam, line_sig: lineSigParam })
                });
                const verifyData = await verifyRes.json().catch(() => null);
                if (verifyRes.ok && verifyData?.valid && verifyData.user) {
                    setStoredLineSession({
                        user: verifyData.user,
                        line_user: lineUserParam,
                        line_sig: lineSigParam,
                        verified: true,
                        savedAt: Date.now()
                    });
                    notify(`已透過 LINE 登入（${verifyData.user.name}）！`, 'success');
                } else {
                    notify('LINE 登入驗簽失敗或已過期，請重新登入。', 'warning');
                }
            } catch (_) {
                notify('LINE 驗簽端點目前無法連線（請確認於 Vercel 部署環境執行）。', 'warning');
            }
            url.searchParams.delete('line_user');
            url.searchParams.delete('line_sig');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        } else if (lineErrParam) {
            const msg = lineErrParam === 'not_configured'
                ? 'LINE Login 尚未於 Vercel 設定 Channel ID／Secret，請先改用 Google 登入或請管理員設定。'
                : 'LINE 登入已取消或未完成，請再試一次。';
            notify(msg, 'warning', 5000);
            url.searchParams.delete('line_auth_error');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
        }

        if (wantLoginModal) {
            url.searchParams.delete('login');
            url.searchParams.delete('role');
            url.searchParams.delete('tenant');
            window.history.replaceState({}, document.title, url.pathname + url.search + url.hash);
            setTimeout(() => window.openCrmLoginModal(presetRole, presetTenant), 80);
        }
    }

    async function syncAuthenticatedMember() {
        if (!crmSupabase) return;
        try {
            const { data: sessionRes } = await crmSupabase.auth.getSession();
            const googleUser = sessionRes?.session?.user || null;
            const lineSession = getStoredLineSession();
            const lineUser = (lineSession && lineSession.verified && lineSession.user && lineSession.user.id)
                ? lineSession.user
                : null;

            if (!googleUser && !lineUser) {
                window.crmAuthState.isAuthenticated = false;
                window.crmAuthState.provider = '';
                window.crmAuthState.user = null;
                window.crmAuthState.email = '';
                window.crmAuthState.lineUserId = '';
                window.crmAuthState.avatarUrl = '';
                window.crmAuthState.displayName = '';
                window.crmAuthState.member = null;
                window.crmAuthState.role = 'demo_viewer';
                window.crmAuthState.status = 'demo';
                const selectEl = document.getElementById('currentTenantSelect');
                if (selectEl) selectEl.disabled = false;
                window.updateCloudAndAuthBadges();
                if (typeof window.crmCloudEnforceRbacUI === 'function') window.crmCloudEnforceRbacUI();
                syncLoginModalUI();
                return;
            }

            const email = String(googleUser?.email || lineUser?.email || '').toLowerCase();
            const lineUserId = String(lineUser?.id || '');
            const displayName = googleUser?.user_metadata?.full_name
                || googleUser?.user_metadata?.name
                || lineUser?.name
                || (email ? email.split('@')[0] : '合作夥伴');
            const avatarUrl = googleUser?.user_metadata?.avatar_url
                || googleUser?.user_metadata?.picture
                || lineUser?.avatar
                || '';

            window.crmAuthState.isAuthenticated = true;
            window.crmAuthState.provider = googleUser ? 'google' : 'line';
            window.crmAuthState.user = googleUser || lineUser;
            window.crmAuthState.email = email;
            window.crmAuthState.lineUserId = lineUserId;
            window.crmAuthState.avatarUrl = avatarUrl;
            window.crmAuthState.displayName = displayName;

            const { data: lookup } = await crmSupabase.rpc('crm_lookup_member_by_identity', {
                p_email: email || null,
                p_line_user_id: lineUserId || null
            });

            const member = lookup && lookup.found ? lookup : null;
            window.crmAuthState.member = member;
            window.crmAuthState.status = member ? member.status : 'unregistered';
            window.crmAuthState.role = member ? member.role : 'unregistered_partner';
            window.crmAuthState.tenantId = member ? member.tenant_id : (getPendingLoginIntent()?.tenantId || 'HQ');
            if (member?.display_name) {
                window.crmAuthState.displayName = member.display_name;
            }

            const selectEl = document.getElementById('currentTenantSelect');
            if (member && member.status === 'active' && member.tenant_id && typeof window.changeTenantContext === 'function') {
                if (selectEl && (member.tenant_id === 'HQ' || Array.from(selectEl.options).some(o => o.value === member.tenant_id))) {
                    selectEl.value = member.tenant_id;
                    window.changeTenantContext(member.tenant_id);
                }
                if (selectEl) {
                    selectEl.disabled = member.role !== 'hq_admin';
                }
            } else if (selectEl) {
                selectEl.disabled = false;
            }

            // 若剛透過 OAuth 登入但尚未綁定/尚在審核，主動開啟引導綁定視窗
            const intent = getPendingLoginIntent();
            if ((!member || member.status !== 'active') && intent) {
                setTimeout(() => window.openCrmLoginModal(intent.role, intent.tenantId), 120);
            }

            window.updateCloudAndAuthBadges();
            if (typeof window.crmCloudEnforceRbacUI === 'function') window.crmCloudEnforceRbacUI();
            syncLoginModalUI();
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
        clearSharedOAuthReturnCookie();
        window.updateCloudAndAuthBadges();
        await handleCrmLineCallback();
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
                medRes,
                broadcastsRes,
                instCatalogRes,
                stdAssessRes,
                serviceRecsRes,
                outcomeWeightsRes
            ] = await Promise.all([
                crmSupabase.from('crm_tenants').select('*').order('id', { ascending: true }),
                crmSupabase.from('crm_hub_profiles').select('*').order('client_code', { ascending: true }),
                crmSupabase.from('crm_client_timelines').select('*').order('recorded_at', { ascending: true }),
                crmSupabase.from('crm_expert_rules').select('*').order('rule_code', { ascending: true }),
                crmSupabase.from('crm_courses').select('*').order('id', { ascending: true }),
                crmSupabase.from('crm_referral_orders').select('*').order('created_at', { ascending: false }),
                crmSupabase.from('crm_medical_referrals').select('*').order('created_at', { ascending: false }),
                crmSupabase.from('crm_mesh_broadcasts').select('*').order('created_at', { ascending: false }).limit(50),
                crmSupabase.from('crm_instrument_catalog').select('*').order('code', { ascending: true }),
                crmSupabase.from('crm_standardized_assessments').select('*').order('measured_at', { ascending: false }).limit(200),
                crmSupabase.from('crm_service_records').select('*').order('created_at', { ascending: false }).limit(300),
                crmSupabase.from('crm_course_outcome_weights').select('*')
            ]);
            await window.crmLoadTenantMembers();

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
                    tenantId: o.tenant_id,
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

            if (Array.isArray(broadcastsRes?.data) && broadcastsRes.data.length > 0) {
                window.MESH_BROADCASTS = broadcastsRes.data.map(b => ({
                    id: b.id,
                    target: b.target,
                    targetLabel: b.target_label,
                    message: b.message,
                    sender: b.sender,
                    time: b.display_time || ''
                }));
            }

            if (Array.isArray(instCatalogRes?.data) && instCatalogRes.data.length > 0) {
                window.INSTRUMENT_CATALOG = instCatalogRes.data.map(i => ({
                    code: i.code,
                    name: i.name,
                    category: i.category || 'objective_instrument',
                    defaultDomains: Array.isArray(i.default_domains) ? i.default_domains : ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'],
                    metricHints: Array.isArray(i.metric_hints) ? i.metric_hints : [],
                    description: i.description || ''
                }));
            }

            if (Array.isArray(stdAssessRes?.data) && stdAssessRes.data.length > 0) {
                window.UNIFIED_ASSESSMENTS = stdAssessRes.data.map(a => ({
                    id: a.id,
                    tokenId: a.token_id,
                    clientCode: a.client_code,
                    tenantId: a.tenant_id,
                    instrumentCode: a.instrument_code,
                    instrumentName: a.instrument_name,
                    measuredAt: a.measured_at,
                    phase: a.phase || 'baseline',
                    sourceType: a.source_type || 'manual',
                    d1: a.d1_relaxation,
                    d2: a.d2_meridian_flow,
                    d3: a.d3_vitality,
                    d4: a.d4_emotion_stability,
                    d5: a.d5_mindfulness,
                    d6: a.d6_overall_score,
                    overallLight: a.overall_light || 'yellow',
                    directionFlag: a.direction_flag || 'balanced',
                    rawMetrics: Array.isArray(a.raw_metrics) ? a.raw_metrics : [],
                    tags: Array.isArray(a.tags) ? a.tags : [],
                    aiSummary: a.ai_summary || '',
                    recommendation: a.recommendation || '',
                    engineMode: a.engine_mode || 'cloud_uwms'
                }));
            }

            if (Array.isArray(serviceRecsRes?.data) && serviceRecsRes.data.length > 0) {
                window.SERVICE_RECORDS = serviceRecsRes.data.map(s => ({
                    id: s.id,
                    tokenId: s.token_id,
                    clientCode: s.client_code,
                    tenantId: s.tenant_id,
                    tenantName: s.tenant_name,
                    practitionerName: s.practitioner_name,
                    serviceType: s.service_type || 'course',
                    courseId: s.course_id || '',
                    serviceTitle: s.service_title,
                    serviceDate: s.service_date,
                    afterFeeling: s.after_feeling || 'green',
                    clientPreferences: s.client_preferences || '',
                    postObservation: s.post_observation || '',
                    nextGuidance: s.next_guidance || '',
                    orderId: s.order_id || '',
                    tags: Array.isArray(s.tags) ? s.tags : []
                }));
            }

            if (Array.isArray(outcomeWeightsRes?.data) && outcomeWeightsRes.data.length > 0) {
                const locks = { ...(window.COURSE_OUTCOME_LOCKS || {}) };
                outcomeWeightsRes.data.forEach(w => {
                    if (w.is_locked && w.locked_multiplier !== null && w.locked_multiplier !== undefined) {
                        locks[w.course_id] = { isLocked: true, lockedMultiplier: Number(w.locked_multiplier) };
                    }
                });
                window.COURSE_OUTCOME_LOCKS = locks;
            }

            window.updateCloudAndAuthBadges();
            if (typeof window.crmCloudEnforceRbacUI === 'function') window.crmCloudEnforceRbacUI();
            if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
            if (typeof window.syncTenantSelects === 'function') window.syncTenantSelects();
            if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
            if (window.CrmBus && typeof window.CrmBus.emit === 'function') {
                window.CrmBus.emit('cloud:synced', { source: 'supabase' });
            } else {
                if (typeof window.renderClientTable === 'function') window.renderClientTable();
                if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
                if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
                if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
                if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
                if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
                if (typeof window.renderMeshBroadcasts === 'function') window.renderMeshBroadcasts();
                if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView();
                if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
                if (typeof window.renderExpertRulesList === 'function') window.renderExpertRulesList();
                if (typeof window.updateWebSyncStatusBar === 'function') window.updateWebSyncStatusBar();
            }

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

    // ===== P0 嚴格 RBAC 權限鎖定 =====
    window.crmCanManageCommissionRules = function() {
        const st = window.crmAuthState || {};
        const isActiveMember = Boolean(st.isAuthenticated && st.status === 'active');
        if (!isActiveMember) return true; // 展示預覽模式允許操作本機沙盒
        return st.role === 'hq_admin';
    };

    window.crmCloudEnforceRbacUI = function() {
        const st = window.crmAuthState || {};
        const selectEl = document.getElementById('currentTenantSelect');
        const btnPlatform = document.getElementById('modeBtnPlatform');
        const tabTenants = document.getElementById('tab-tenants');
        const tabSitiLab = document.getElementById('tab-siti-lab');
        const lockBadge = document.getElementById('rbacLockBadge');

        const isActiveMember = Boolean(st.isAuthenticated && st.status === 'active');
        const role = isActiveMember ? (st.role || 'teacher') : 'demo_viewer';
        const tenantId = st.tenantId || 'HQ';

        const refreshRbacSensitiveViews = () => {
            if (window.CrmBus && typeof window.CrmBus.emit === 'function') {
                window.CrmBus.emit('auth:changed', { role, tenantId, isAuthenticated: isActiveMember });
            } else {
                if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
                if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
                if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
            }
        };

        if (!isActiveMember) {
            if (selectEl) selectEl.disabled = false;
            if (btnPlatform) btnPlatform.classList.remove('hidden');
            if (tabTenants) tabTenants.classList.remove('hidden');
            if (tabSitiLab) tabSitiLab.classList.remove('hidden');
            if (lockBadge) {
                lockBadge.innerText = '🔓 展示預覽';
                lockBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FAF8F5] text-[#7C726A] border border-[#EAE4DC] whitespace-nowrap';
            }
            refreshRbacSensitiveViews();
            return;
        }

        if (role === 'hq_admin') {
            if (selectEl) selectEl.disabled = false;
            if (btnPlatform) btnPlatform.classList.remove('hidden');
            if (tabTenants) tabTenants.classList.remove('hidden');
            if (tabSitiLab) tabSitiLab.classList.remove('hidden');
            if (lockBadge) {
                lockBadge.innerText = '👑 總部全權限';
                lockBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] whitespace-nowrap';
            }
            refreshRbacSensitiveViews();
            return;
        }

        if (selectEl) {
            if (selectEl.value !== tenantId && Array.from(selectEl.options).some(o => o.value === tenantId)) {
                selectEl.value = tenantId;
            }
            selectEl.disabled = true;
        }

        if (role === 'store_owner') {
            if (btnPlatform) btnPlatform.classList.remove('hidden');
            if (tabTenants) tabTenants.classList.add('hidden');
            if (tabSitiLab) tabSitiLab.classList.add('hidden');
            if (lockBadge) {
                lockBadge.innerText = `🔒 據點店家權限 (${tenantId})`;
                lockBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF8E1] text-[#E65100] border border-[#FFE082] whitespace-nowrap';
            }
        } else {
            if (typeof window.switchSystemMode === 'function') {
                const platMenu = document.getElementById('menuPlatform');
                if (platMenu && !platMenu.classList.contains('hidden')) {
                    window.switchSystemMode('saas');
                }
            }
            if (btnPlatform) btnPlatform.classList.add('hidden');
            if (tabTenants) tabTenants.classList.add('hidden');
            if (tabSitiLab) tabSitiLab.classList.add('hidden');
            if (lockBadge) {
                lockBadge.innerText = `🔒 老師權限鎖定 (${tenantId})`;
                lockBadge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2] whitespace-nowrap';
            }
        }
        refreshRbacSensitiveViews();
    };

    window.crmGetApiAuthHeaders = async function() {
        const headers = { 'Content-Type': 'application/json' };
        try {
            if (crmSupabase && window.crmAuthState?.provider === 'google') {
                const { data } = await crmSupabase.auth.getSession();
                const token = data?.session?.access_token;
                if (token) {
                    headers.Authorization = `Bearer ${token}`;
                    return headers;
                }
            }
            const lineSession = getStoredLineSession();
            if (lineSession?.verified && lineSession.line_user && lineSession.line_sig) {
                headers['X-CRM-Line-User'] = lineSession.line_user;
                headers['X-CRM-Line-Sig'] = lineSession.line_sig;
            }
        } catch (_) {}
        return headers;
    };

    function checkCloudWriteAuth(needHqAdmin) {
        if (!window.crmAuthState?.isAuthenticated) {
            return { ok: false, reason: 'offline_or_unauth' };
        }
        if (needHqAdmin && window.crmAuthState.role !== 'hq_admin') {
            return { ok: false, reason: 'hq_only' };
        }
        if (window.crmAuthState.provider === 'google' && crmSupabase) {
            return { ok: true, mode: 'supabase' };
        }
        if (window.crmAuthState.provider === 'line' && window.crmAuthState.status === 'active') {
            return { ok: true, mode: 'line_proxy' };
        }
        return { ok: false, reason: 'need_active_auth' };
    }

    async function cloudWriteViaLineProxy(table, action, payload, opts = {}) {
        try {
            const headers = await window.crmGetApiAuthHeaders();
            const res = await fetch('/api/crm-line-write', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    table,
                    action,
                    payload: payload || null,
                    onConflict: opts.onConflict || '',
                    id: opts.id || '',
                    requireHqAdmin: Boolean(opts.requireHqAdmin)
                })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data?.ok) {
                return { ok: false, reason: data?.reason || `http_${res.status}` };
            }
            return { ok: true, mode: 'line_proxy' };
        } catch (err) {
            return { ok: false, reason: err?.message || 'proxy_unavailable' };
        }
    }

    // ===== P0 全表 Supabase 雲端寫入（支援 Google RLS 直寫與 LINE 驗證代理） =====
    window.crmCloudSaveTenant = async function(tenant) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !tenant || !tenant.id) return chk;
        const row = {
            id: tenant.id,
            name: tenant.name || tenant.id,
            leader: tenant.leader || '駐點引導師',
            region: tenant.region || '全台',
            specialty: tenant.specialty || '身心靈靜心',
            description: tenant.desc || '',
            status: tenant.status || '🟢 正常營運',
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_tenants', 'upsert', row, { onConflict: 'id' });
        try {
            const { error } = await crmSupabase.from('crm_tenants').upsert(row, { onConflict: 'id' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_tenant', tenant.id, { name: tenant.name });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudSaveCourse = async function(course, requireHqAdmin = false) {
        const chk = checkCloudWriteAuth(Boolean(requireHqAdmin));
        if (!chk.ok || !course || !course.id) return chk;
        const providerStr = String(course.provider || '');
        const matchTenant = providerStr.match(/^([A-Za-z0-9_-]+)/);
        const tenantId = course.tenantId || (matchTenant ? matchTenant[1] : (window.crmAuthState.tenantId !== 'HQ' ? window.crmAuthState.tenantId : 'B1'));
        const row = {
            id: course.id,
            tenant_id: tenantId || 'B1',
            title: course.title || '未命名課程',
            provider: course.provider || 'B1 源點身心靈',
            price: Math.max(0, Math.round(Number(course.price || 0))),
            referral_rate: Math.round(Number(course.referralRate ?? 10)),
            support_rate: Math.round(Number(course.supportRate ?? 5)),
            platform_rate: Math.round(Number(course.platformRate ?? 5)),
            host_rate: Math.round(Number(course.hostRate ?? 80)),
            tags: Array.isArray(course.tags) ? course.tags : [],
            description: course.desc || '',
            url: course.url || '',
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_courses', 'upsert', row, { onConflict: 'id', requireHqAdmin });
        try {
            const { error } = await crmSupabase.from('crm_courses').upsert(row, { onConflict: 'id' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_course', course.id, { title: course.title });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudSaveReferralOrder = async function(order, requireHqAdmin = false) {
        const needHq = Boolean(requireHqAdmin) || (order && order.status === '💰 已結算');
        const chk = checkCloudWriteAuth(needHq);
        if (!chk.ok || !order || !order.id) return chk;
        const fromStr = String(order.fromTenant || '');
        const matchFrom = fromStr.match(/^([A-Za-z0-9_-]+)/);
        const tenantId = order.tenantId || (matchFrom ? matchFrom[1] : (window.crmAuthState.tenantId !== 'HQ' ? window.crmAuthState.tenantId : 'B1'));
        const row = {
            id: order.id,
            token_id: order.tokenId || (order.clientId ? `Token_${order.clientId}` : null),
            client_code: order.clientId || '',
            client_label: order.clientName || '',
            from_tenant: order.fromTenant || '',
            to_tenant: order.toTenant || '',
            tenant_id: tenantId || 'B1',
            course_id: order.courseId || '',
            course_title: order.courseTitle || '',
            price: Math.max(0, Math.round(Number(order.price || 0))),
            referral_commission: Math.round(Number(order.referralCommission || 0)),
            support_commission: Math.round(Number(order.supportCommission || 0)),
            platform_fee: Math.round(Number(order.platformFee || 0)),
            host_revenue: Math.round(Number(order.hostRevenue || 0)),
            status: order.status || '🟡 待承接',
            order_date: order.date || '',
            fit_score: Math.round(Number(order.fitScore ?? 95)),
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_referral_orders', 'upsert', row, { onConflict: 'id', requireHqAdmin: needHq });
        try {
            const { error } = await crmSupabase.from('crm_referral_orders').upsert(row, { onConflict: 'id' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_referral_order', order.id, { status: order.status });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudPublishBroadcast = async function(entry) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !entry || !entry.id) return chk;
        const tenantId = window.crmAuthState.role === 'hq_admin' ? 'HQ' : (window.crmAuthState.tenantId || 'B1');
        const row = {
            id: entry.id,
            tenant_id: tenantId,
            target: entry.target || 'ALL',
            target_label: entry.targetLabel || '🌐 全台所有加盟據點',
            message: entry.message || '',
            sender: entry.sender || window.crmAuthState.displayName || '合作夥伴',
            display_time: entry.time || ''
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_mesh_broadcasts', 'insert', row);
        try {
            const { error } = await crmSupabase.from('crm_mesh_broadcasts').insert(row);
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('publish_broadcast', entry.id, { target: entry.target });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudSaveInstrumentType = async function(inst) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !inst || !inst.code) return chk;
        const row = {
            code: inst.code,
            name: inst.name || inst.code,
            category: inst.category || 'objective_instrument',
            default_domains: Array.isArray(inst.defaultDomains) ? inst.defaultDomains : ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'],
            metric_hints: Array.isArray(inst.metricHints) ? inst.metricHints : [],
            description: inst.description || '',
            is_active: true,
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_instrument_catalog', 'upsert', row, { onConflict: 'code' });
        try {
            const { error } = await crmSupabase.from('crm_instrument_catalog').upsert(row, { onConflict: 'code' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_instrument_type', inst.code, { name: inst.name });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudSaveAssessment = async function(rec) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !rec || !rec.id) return chk;
        const tenantId = rec.tenantId || (window.crmAuthState.tenantId !== 'HQ' ? window.crmAuthState.tenantId : 'B1');
        const row = {
            id: rec.id,
            token_id: rec.tokenId || `Token_${rec.clientCode || 'UNKNOWN'}`,
            client_code: rec.clientCode || '',
            tenant_id: tenantId || 'B1',
            instrument_code: rec.instrumentCode || 'HRV',
            instrument_name: rec.instrumentName || rec.instrumentCode || '',
            measured_at: rec.measuredAt || new Date().toISOString(),
            phase: rec.phase || 'baseline',
            source_type: rec.sourceType || 'manual',
            d1_relaxation: rec.d1 ?? null,
            d2_meridian_flow: rec.d2 ?? null,
            d3_vitality: rec.d3 ?? null,
            d4_emotion_stability: rec.d4 ?? null,
            d5_mindfulness: rec.d5 ?? null,
            d6_overall_score: Math.max(0, Math.min(100, Math.round(Number(rec.d6 ?? 55)))),
            overall_light: rec.overallLight || 'yellow',
            direction_flag: rec.directionFlag || 'balanced',
            raw_metrics: Array.isArray(rec.rawMetrics) ? rec.rawMetrics : [],
            tags: Array.isArray(rec.tags) ? rec.tags : [],
            ai_summary: rec.aiSummary || '',
            recommendation: rec.recommendation || '',
            engine_mode: rec.engineMode || 'local_uwms',
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_standardized_assessments', 'upsert', row, { onConflict: 'id' });
        try {
            const { error } = await crmSupabase.from('crm_standardized_assessments').upsert(row, { onConflict: 'id' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_uwms_assessment', rec.tokenId, { id: rec.id, instrument: rec.instrumentCode });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudDeleteAssessment = async function(id) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !id) return chk;
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_standardized_assessments', 'delete', null, { id });
        try {
            const { error } = await crmSupabase.from('crm_standardized_assessments').delete().eq('id', id);
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('delete_uwms_assessment', id, {});
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudSaveServiceRecord = async function(rec) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !rec || !rec.id) return chk;
        const tenantId = rec.tenantId || (window.crmAuthState.tenantId !== 'HQ' ? window.crmAuthState.tenantId : 'B1');
        const row = {
            id: rec.id,
            token_id: rec.tokenId || `Token_${rec.clientCode || 'UNKNOWN'}`,
            client_code: rec.clientCode || '',
            tenant_id: tenantId || 'B1',
            tenant_name: rec.tenantName || `${tenantId} 據點`,
            practitioner_name: rec.practitionerName || '合夥引導師',
            service_type: rec.serviceType || 'course',
            course_id: rec.courseId || '',
            service_title: rec.serviceTitle || '身心靈體驗服務',
            service_date: rec.serviceDate || new Date().toISOString().slice(0, 10),
            after_feeling: rec.afterFeeling || 'green',
            client_preferences: rec.clientPreferences || '',
            post_observation: rec.postObservation || '',
            next_guidance: rec.nextGuidance || '',
            order_id: rec.orderId || '',
            tags: Array.isArray(rec.tags) ? rec.tags : [],
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_service_records', 'upsert', row, { onConflict: 'id' });
        try {
            const { error } = await crmSupabase.from('crm_service_records').upsert(row, { onConflict: 'id' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_service_record', rec.tokenId, { id: rec.id, serviceTitle: rec.serviceTitle });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudDeleteServiceRecord = async function(id) {
        const chk = checkCloudWriteAuth(false);
        if (!chk.ok || !id) return chk;
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_service_records', 'delete', null, { id });
        try {
            const { error } = await crmSupabase.from('crm_service_records').delete().eq('id', id);
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('delete_service_record', id, {});
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
    };

    window.crmCloudSaveCourseOutcomeWeight = async function(rowInput) {
        const chk = checkCloudWriteAuth(Boolean(rowInput?.isLocked));
        if (!chk.ok || !rowInput || !rowInput.courseId) return chk;
        const row = {
            course_id: rowInput.courseId,
            course_title: rowInput.courseTitle || '',
            sample_count: Math.round(Number(rowInput.sampleCount || 0)),
            dual_verified_count: Math.round(Number(rowInput.dualVerifiedCount || 0)),
            avg_obj_delta: Number(rowInput.avgObjDelta || 0),
            avg_sub_delta: Number(rowInput.avgSubDelta || 0),
            outcome_reward: Number(rowInput.outcomeReward ?? 0.65),
            weight_multiplier: Number(rowInput.weightMultiplier ?? 1.0),
            domain_boosts: rowInput.domainBoosts || { d1: 1, d2: 1, d3: 1, d4: 1, d5: 1 },
            is_locked: Boolean(rowInput.isLocked),
            locked_multiplier: rowInput.isLocked ? Number(rowInput.lockedMultiplier ?? rowInput.weightMultiplier ?? 1.0) : null,
            ai_rationale: rowInput.aiRationale || '',
            updated_at: new Date().toISOString()
        };
        if (chk.mode === 'line_proxy') return cloudWriteViaLineProxy('crm_course_outcome_weights', 'upsert', row, { onConflict: 'course_id', requireHqAdmin: Boolean(rowInput.isLocked) });
        try {
            const { error } = await crmSupabase.from('crm_course_outcome_weights').upsert(row, { onConflict: 'course_id' });
            if (error) return { ok: false, reason: error.message };
            window.crmCloudLogAudit('upsert_outcome_weight', rowInput.courseId, { weight: rowInput.weightMultiplier, locked: rowInput.isLocked });
            return { ok: true };
        } catch (err) {
            return { ok: false, reason: err.message };
        }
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
            return { ok: false, reason: '請先完成 Google 或 LINE 登入並具備該據點授權。' };
        }
        if (window.crmAuthState.provider !== 'google') {
            return { ok: false, reason: '儲存據點加密個資需於「綁定/切換」中完成 Google 帳號授權，以通過 RLS 安全驗證。' };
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
    window.matchDecoupledExpertRule = function(lightLevel, tags, weakDrive) {
        const rules = Array.isArray(window.crmExpertRules) && window.crmExpertRules.length
            ? window.crmExpertRules
            : DEFAULT_EXPERT_RULES;
        const level = String(lightLevel || 'yellow').toLowerCase();
        const normalizedTags = (tags || []).map(t => String(t).replace('#', '').trim());
        const driveTarget = String(weakDrive || '').trim();

        if (level === 'red') {
            const redRule = rules.find(r => r.light_level === 'red');
            if (redRule) return redRule;
        }

        let bestRule = null;
        let bestScore = -1;

        rules.forEach(rule => {
            if (rule.rule_code === 'R-DEFAULT') return;
            let score = rule.light_level === level ? 2 : 0;
            if (driveTarget && String(rule.drive_focus || '').includes(driveTarget)) {
                score += 2;
            }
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
        const headers = [
            'rule_code', 'light_level', 'drive_focus', 'match_tags',
            'essential_oil', 'sound_therapy', 'body_practice', 'mind_spirit_practice',
            'lifestyle_ritual', 'community_action', 'expert_author'
        ];
        const rules = Array.isArray(window.crmExpertRules) && window.crmExpertRules.length ? window.crmExpertRules : DEFAULT_EXPERT_RULES;
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.join(',')];
        rules.forEach(r => {
            lines.push([
                escapeCsv(r.rule_code),
                escapeCsv(r.light_level),
                escapeCsv(r.drive_focus || '健康'),
                escapeCsv(Array.isArray(r.match_tags) ? r.match_tags.join('|') : ''),
                escapeCsv(r.essential_oil),
                escapeCsv(r.sound_therapy),
                escapeCsv(r.body_practice || ''),
                escapeCsv(r.mind_spirit_practice || ''),
                escapeCsv(r.lifestyle_ritual || ''),
                escapeCsv(r.community_action),
                escapeCsv(r.expert_author)
            ].join(','));
        });
        const csvContent = '\uFEFF' + lines.join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'siti-v35-expert-rules-18-template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        notify('已下載 SITI V3.5 六維度 18 條專家對策標準 CSV 範本！', 'success');
    };
})();
