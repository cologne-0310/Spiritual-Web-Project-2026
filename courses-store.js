/**
 * Source31 多元課程 DM 資料與選購渲染引擎
 * - 優先從 Supabase `courses` 資料表讀取（後台一鍵上架立即同步）
 * - 若資料表尚未建立或離線，自動無縫顯示《總課程表》完整內建課程清單
 * - 同步支援 Lightbox 點擊放大看完整 DM 原圖 ＋ 下拉選擇方案即時變價 ＋ 一鍵加入購物車
 */

(function () {
    const LOCAL_CACHE_KEY = 'source31_courses_cache_v1';
    const LOCAL_CATEGORIES_CACHE_KEY = 'source31_categories_cache_v1';
    const LOCAL_REGIONS_CACHE_KEY = 'source31_regions_cache_v1';

    const DEFAULT_REGION_ROWS = [
        { id: 1, name: '台北', sort_order: 10 },
        { id: 2, name: '新北', sort_order: 20 },
        { id: 3, name: '桃園', sort_order: 30 },
        { id: 4, name: '中壢', sort_order: 40 },
        { id: 5, name: '新竹', sort_order: 50 },
        { id: 6, name: '台中', sort_order: 60 },
        { id: 7, name: '線上課程', sort_order: 70 }
    ];

    const DEFAULT_CATEGORY_ROWS = [
        { id: 1, name: 'AI 與科技應用', section: 'courses', sort_order: 10 },
        { id: 2, name: '音樂與身心律動', section: 'courses', sort_order: 20 },
        { id: 3, name: '書藝靜心與美學', section: 'courses', sort_order: 30 },
        { id: 4, name: '芳療與生活手作', section: 'courses', sort_order: 40 },
        { id: 5, name: '身體理療與精油', section: 'services', sort_order: 10 },
        { id: 6, name: '音療與能量療癒', section: 'services', sort_order: 20 },
        { id: 7, name: '命理諮詢與心靈療癒', section: 'services', sort_order: 30 },
        { id: 8, name: '政府補助與推廣交流會', section: 'events', sort_order: 10 },
        { id: 9, name: '工作坊交流會與分享會', section: 'events', sort_order: 20 }
    ];

    const COURSE_CATEGORIES = DEFAULT_CATEGORY_ROWS.filter(r => r.section === 'courses').map(r => r.name);
    const SERVICE_CATEGORIES = DEFAULT_CATEGORY_ROWS.filter(r => r.section === 'services').map(r => r.name);

    const CATEGORIES = [
        { id: 'all', label: '全部課程與服務' },
        ...DEFAULT_CATEGORY_ROWS.map(r => ({ id: r.name, label: r.name }))
    ];

    const DEFAULT_COURSES = [
        {
            id: 1001,
            title: '專業理療',
            category: '身體理療與精油',
            tag: '痛點撥筋',
            duration: '60分鐘',
            base_price: 1500,
            price_label: 'NT$ 1,500',
            options: [{ label: '專業理療 (60分鐘)', price: 1500 }],
            description: '痛點撥筋、艾灸、遠紅外線、紅砭石等局部阿是穴加強處理，深層釋放身體緊繃。',
            dm_image_url: 'assets/services.jpg',
            is_active: true,
            is_featured: true,
            sort_order: 10
        },
        {
            id: 1002,
            title: '全方位精緻呵護理療',
            category: '身體理療與精油',
            tag: 'CPTG 精油',
            duration: '2小時',
            base_price: 2600,
            price_label: 'NT$ 2,600',
            options: [
                { label: '全方位精緻呵護理療 (2小時 / 淋巴任選兩處)', price: 2600 },
                { label: '身、心、靈全方位呵護理療 (150分鐘 / 含療癒餐點)', price: 3600 }
            ],
            description: '專業理療、體質陰陽平衡、CPTG 頂級精油（腿、背、頭、胸、臉部等淋巴任選兩處）。',
            dm_image_url: 'assets/芳香療法.png',
            is_active: true,
            is_featured: true,
            sort_order: 20
        },
        {
            id: 1003,
            title: '銅頌缽＋鼓按摩療癒',
            category: '音療與能量療癒',
            tag: '音療舒壓',
            duration: '80分鐘',
            base_price: 1800,
            price_label: 'NT$ 1,800',
            options: [
                { label: '單次體驗 (80分鐘)', price: 1800 },
                { label: '買5送1 優惠套組 (共6堂)', price: 9000 }
            ],
            description: '含音場繞缽、全身走缽等深層聲波共振，另有買 5 送 1 專屬優惠方案。',
            dm_image_url: 'assets/總課程表.jpg',
            is_active: true,
            is_featured: true,
            sort_order: 30
        },
        {
            id: 1004,
            title: '銅頌缽 or 水晶缽音療',
            category: '音療與能量療癒',
            tag: '頻率共振',
            duration: '100分鐘',
            base_price: 1500,
            price_label: 'NT$ 1,500',
            options: [
                { label: '銅頌缽音療 (100分鐘)', price: 1500 },
                { label: '水晶缽音療 (100分鐘)', price: 1500 }
            ],
            description: '以純淨頌缽與水晶缽聲頻調和氣場，引導身心進入深度靜謐與修復。',
            dm_image_url: 'assets/course-02.png',
            is_active: true,
            is_featured: false,
            sort_order: 40
        },
        {
            id: 1005,
            title: '水晶療癒',
            category: '音療與能量療癒',
            tag: '能量療癒',
            duration: '彈性預約',
            base_price: 1500,
            price_label: 'NT$ 1,500',
            options: [{ label: '水晶療癒 (租賃／體感與運用)', price: 1500 }],
            description: '運用天然水晶礦石能量頻率，提供租賃、體感體驗與日常脈輪平衡指導。',
            dm_image_url: 'assets/course-02.png',
            is_active: true,
            is_featured: false,
            sort_order: 50
        },
        {
            id: 1006,
            title: '催眠療癒',
            category: '命理諮詢與心靈療癒',
            tag: '潛意識探索',
            duration: '60分鐘',
            base_price: 800,
            price_label: 'NT$ 800',
            options: [{ label: '催眠療癒 (60分鐘)', price: 800 }],
            description: '溫和引導深入潛意識對話，釋放內在壓力與情緒印記，找回平靜力量。',
            dm_image_url: 'assets/身心靈檢測.png',
            is_active: true,
            is_featured: false,
            sort_order: 60
        },
        {
            id: 1007,
            title: '秘境森林靜心體驗',
            category: '命理諮詢與心靈療癒',
            tag: '自然療癒',
            duration: '2小時',
            base_price: 700,
            price_label: 'NT$ 700 / 人',
            options: [
                { label: '單人體驗 (2小時)', price: 700 },
                { label: '雙人同行 (2小時)', price: 1400 }
            ],
            description: '走進自然場域：靜靜走、遠遠看、抱抱樹，在大地懷抱中重新充電。',
            dm_image_url: 'assets/總課程表.jpg',
            is_active: true,
            is_featured: false,
            sort_order: 70
        },
        {
            id: 1008,
            title: '療癒彩虹飲食 / 靈氣療癒',
            category: '身體理療與精油',
            tag: '客製諮詢',
            duration: '預約制',
            base_price: 0,
            price_label: '諮詢報價',
            options: [
                { label: '療癒彩虹飲食 (預約諮詢報價)', price: 0 },
                { label: '靈氣療癒 (預約諮詢報價)', price: 0 }
            ],
            description: '依個人體質與能量狀態量身規劃，加入購物車預約後由專人聯繫報價與安排時段。',
            dm_image_url: 'assets/總課程表.jpg',
            is_active: true,
            is_featured: false,
            sort_order: 80
        },
        {
            id: 1009,
            title: 'Sajeev 塔羅占卜',
            category: '命理諮詢與心靈療癒',
            tag: '心靈占卜',
            duration: '30 / 50分鐘',
            base_price: 800,
            price_label: 'NT$ 800 起',
            options: [
                { label: '30分鐘占卜 (奧修／療癒花朵等)', price: 800 },
                { label: '50分鐘深度占卜 (奧修／療癒花朵等)', price: 1000 }
            ],
            description: '透過奧修禪卡、療癒花朵等多元牌卡，清晰映照當下狀態與未來指引。',
            dm_image_url: 'assets/八字諮詢.jpg',
            is_active: true,
            is_featured: true,
            sort_order: 90
        },
        {
            id: 1010,
            title: '書法靜心練習',
            category: '書藝靜心與美學',
            tag: '傳統藝術',
            duration: '60分鐘',
            base_price: 500,
            price_label: 'NT$ 500',
            options: [
                { label: '單堂靜心練習 (60分鐘)', price: 500 },
                { label: '4堂月期進階課', price: 2000 }
            ],
            description: '張家禎老師指導。在墨色運轉與一筆一畫間體會呼吸與專注，感受文字的定靜之力。',
            dm_image_url: 'assets/course-01.png',
            is_active: true,
            is_featured: true,
            sort_order: 100
        },
        {
            id: 1011,
            title: '心靈對話・畫日月祝福',
            category: '書藝靜心與美學',
            tag: '深度系列課',
            duration: '10週 (每堂2小時)',
            base_price: 12000,
            price_label: 'NT$ 12,000',
            options: [{ label: '完整10週課程 (每週一、四 2小時)', price: 12000 }],
            description: '為期 10 週的深度心靈藝術陪伴，透過繪畫與內在對話創造專屬祝福作品。',
            dm_image_url: 'assets/course-06.jpg',
            is_active: true,
            is_featured: false,
            sort_order: 110
        },
        {
            id: 1012,
            title: '《46億空間》卡巴拉靈數／深度諮詢',
            category: '命理諮詢與心靈療癒',
            tag: '生命藍圖',
            duration: '30 / 60分鐘',
            base_price: 1500,
            price_label: 'NT$ 1,500 起',
            options: [
                { label: '30分鐘基礎解析', price: 1500 },
                { label: '60分鐘深度諮詢', price: 3000 }
            ],
            description: '解析專屬生命數字與能量藍圖，釐清人生課題、關係脈絡與天賦方向。',
            dm_image_url: 'assets/八字諮詢.jpg',
            is_active: true,
            is_featured: false,
            sort_order: 120
        },
        {
            id: 1013,
            title: '快樂療癒非洲鼓',
            category: '音樂與身心律動',
            tag: '團體律動',
            duration: '每堂80分鐘',
            base_price: 4000,
            price_label: '一期6堂 NT$ 4,000',
            options: [{ label: '一期6堂 (含租鼓)', price: 4000 }],
            description: '在歡樂的非洲鼓節奏中釋放壓力、活絡身心協調，課程費用已含租鼓。',
            dm_image_url: 'assets/course-04.png',
            is_active: true,
            is_featured: true,
            sort_order: 130
        },
        {
            id: 1014,
            title: '迴旋宇宙手碟課',
            category: '音樂與身心律動',
            tag: '手碟音療',
            duration: '每堂80分鐘',
            base_price: 4500,
            price_label: '一期5堂 NT$ 4,500',
            options: [
                { label: '一期5堂 (含租鼓)', price: 4500 },
                { label: '碟鼓雨音呼吸音樂會 (單場體驗)', price: 600 }
            ],
            description: '小旺老師 Sajeev 帶領，在空靈手碟聲中結合呼吸吐納與深層大休息。',
            dm_image_url: 'assets/course-04.png',
            is_active: true,
            is_featured: true,
            sort_order: 140
        },
        {
            id: 1015,
            title: '空靈鼓教學',
            category: '音樂與身心律動',
            tag: '樂器靜心',
            duration: '每堂60分鐘',
            base_price: 5200,
            price_label: '買鼓優惠 NT$ 5,200',
            options: [{ label: '空靈鼓教學＋買鼓優惠方案', price: 5200 }],
            description: '零音樂基礎也能輕鬆上手的空靈鼓課程，搭配買鼓優惠一次帶回家療癒練習。',
            dm_image_url: 'assets/course-05.png',
            is_active: true,
            is_featured: false,
            sort_order: 150
        },
        {
            id: 1016,
            title: '古琴教學',
            category: '音樂與身心律動',
            tag: '雅樂靜心',
            duration: '每堂60分鐘',
            base_price: 700,
            price_label: 'NT$ 700 起',
            options: [
                { label: '一對多團體班 (60分鐘)', price: 700 },
                { label: '一對一專屬指導 (60分鐘)', price: 1500 }
            ],
            description: '指尖撥動千年清音，在沉靜雅樂中安定心神，提供一對多與一對一彈性方案。',
            dm_image_url: 'assets/總課程表.jpg',
            is_active: true,
            is_featured: false,
            sort_order: 160
        },
        {
            id: 1017,
            title: 'AI 智能生活應用課程',
            category: 'AI 與科技應用',
            tag: '科技與心靈',
            duration: '4堂 / 8堂',
            base_price: 3600,
            price_label: 'NT$ 3,600 起',
            options: [
                { label: '標準課程 (4堂)', price: 3600 },
                { label: '進階課程 (8堂)', price: 6600 }
            ],
            description: '學習如何將 AI 技術融入日常工作與創作，釋放雙手，讓科技成為心靈創作的延伸工具。',
            dm_image_url: 'assets/ai 課.png',
            is_active: true,
            is_featured: true,
            sort_order: 170
        },
        {
            id: 1018,
            title: '自主健康居家芳療',
            category: '芳療與生活手作',
            tag: '芳療手作',
            duration: '2小時 (贈紅砭石梳)',
            base_price: 588,
            price_label: 'NT$ 588 / 人',
            options: [{ label: '單人報名 (含贈獨一無二紅砭石梳)', price: 588 }],
            description: 'Milu 米露老師親授：基礎芳療、6種精油調油技巧與頭肩頸舒壓18招自我按摩。',
            dm_image_url: 'assets/course-03.png',
            is_active: true,
            is_featured: false,
            sort_order: 180
        }
    ];

    const galleryRegistry = new Map();

    function normalizeCourse(raw) {
        let options = Array.isArray(raw.options) ? raw.options : [];
        if (typeof raw.options === 'string') {
            try { options = JSON.parse(raw.options); } catch (_) { options = []; }
        }
        const basePrice = Number(raw.base_price) || 0;
        if (options.length === 0) {
            options = [{
                label: raw.duration ? `標準方案 (${raw.duration})` : '標準報名方案',
                price: basePrice
            }];
        }

        let extraImages = Array.isArray(raw.dm_images) ? raw.dm_images : [];
        if (typeof raw.dm_images === 'string') {
            try { extraImages = JSON.parse(raw.dm_images); } catch (_) { extraImages = []; }
        }
        if (!Array.isArray(extraImages)) extraImages = [];

        const coverRaw = String(raw.dm_image_url || '').trim();
        const mergedImages = [...new Set(
            [coverRaw, ...extraImages.map(u => String(u || '').trim())].filter(Boolean)
        )];
        if (mergedImages.length === 0) {
            mergedImages.push('assets/總課程表.jpg');
        }

        return {
            id: raw.id,
            title: raw.title || '未命名課程',
            category: raw.category || 'AI 與科技應用',
            region: String(raw.region || '台北').trim() || '台北',
            instructor_name: String(raw.instructor_name || '').trim(),
            instructor_contact: String(raw.instructor_contact || '').trim(),
            tag: raw.tag || raw.category || '精選項目',
            duration: raw.duration || '',
            base_price: basePrice,
            price_label: raw.price_label || (basePrice > 0 ? `NT$ ${basePrice.toLocaleString()}` : '諮詢報價'),
            options,
            description: raw.description || '',
            dm_image_url: mergedImages[0],
            dm_images: mergedImages,
            is_active: raw.is_active !== false,
            is_featured: Boolean(raw.is_featured),
            sort_order: Number(raw.sort_order ?? 100)
        };
    }

    async function fetchRegions() {
        const sb = window.supabaseClient;
        if (sb) {
            try {
                const { data, error } = await sb
                    .from('regions')
                    .select('*')
                    .order('sort_order', { ascending: true })
                    .order('id', { ascending: true });

                if (!error && Array.isArray(data) && data.length > 0) {
                    try {
                        localStorage.setItem(LOCAL_REGIONS_CACHE_KEY, JSON.stringify(data));
                    } catch (_) { /* ignore quota */ }
                    return { regions: data, source: 'supabase' };
                }
            } catch (err) {
                console.warn('讀取 Supabase regions 失敗，改用預設區域：', err.message);
            }
        }

        try {
            const cached = JSON.parse(localStorage.getItem(LOCAL_REGIONS_CACHE_KEY) || 'null');
            if (Array.isArray(cached) && cached.length > 0) {
                return { regions: cached, source: 'local' };
            }
        } catch (_) { /* ignore */ }

        return { regions: DEFAULT_REGION_ROWS, source: 'default' };
    }

    async function fetchCategories() {
        const sb = window.supabaseClient;
        if (sb) {
            try {
                const { data, error } = await sb
                    .from('categories')
                    .select('*')
                    .order('sort_order', { ascending: true })
                    .order('id', { ascending: true });

                if (!error && Array.isArray(data) && data.length > 0) {
                    try {
                        localStorage.setItem(LOCAL_CATEGORIES_CACHE_KEY, JSON.stringify(data));
                    } catch (_) { /* ignore quota */ }
                    return { categories: data, source: 'supabase' };
                }
            } catch (err) {
                console.warn('讀取 Supabase categories 失敗，改用預設分類：', err.message);
            }
        }

        try {
            const cached = JSON.parse(localStorage.getItem(LOCAL_CATEGORIES_CACHE_KEY) || 'null');
            if (Array.isArray(cached) && cached.length > 0) {
                return { categories: cached, source: 'local' };
            }
        } catch (_) { /* ignore */ }

        return { categories: DEFAULT_CATEGORY_ROWS, source: 'default' };
    }

    async function fetchCourses(includeInactive = false) {
        const sb = window.supabaseClient;
        if (sb) {
            try {
                let query = sb
                    .from('courses')
                    .select('*')
                    .order('sort_order', { ascending: true })
                    .order('created_at', { ascending: false });

                if (!includeInactive) {
                    query = query.eq('is_active', true);
                }

                const { data, error } = await query;
                if (!error && Array.isArray(data) && data.length > 0) {
                    const normalized = data.map(normalizeCourse);
                    try {
                        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(normalized));
                    } catch (_) { /* ignore quota */ }
                    return { courses: normalized, source: 'supabase' };
                }
            } catch (err) {
                console.warn('讀取 Supabase courses 失敗，改用內建課程資料：', err.message);
            }
        }

        try {
            const cached = JSON.parse(localStorage.getItem(LOCAL_CACHE_KEY) || 'null');
            if (Array.isArray(cached) && cached.length > 0) {
                const filtered = includeInactive ? cached : cached.filter(c => c.is_active !== false);
                return { courses: filtered.map(normalizeCourse), source: 'local' };
            }
        } catch (_) { /* ignore */ }

        return { courses: DEFAULT_COURSES.map(normalizeCourse), source: 'default' };
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function formatPrice(price) {
        const n = Number(price) || 0;
        return n > 0 ? `NT$ ${n.toLocaleString()}` : '諮詢報價';
    }

    function buildCourseCardHtml(course) {
        const firstOpt = course.options[0] || { label: '標準方案', price: course.base_price };
        const initialPrice = Number(firstOpt.price) || 0;
        const optionsHtml = course.options.map((opt, idx) => {
            const p = Number(opt.price) || 0;
            const suffix = p > 0 ? ` — NT$ ${p.toLocaleString()}` : ' — 預約後報價';
            return `<option value="${idx}" data-price="${p}" data-label="${escapeHtml(opt.label)}">${escapeHtml(opt.label)}${suffix}</option>`;
        }).join('');

        const btnLabel = initialPrice > 0 ? '🛒 加入購物車' : '💬 加入預約諮詢';
        const rawTag = String(course.tag || '').trim();
        const displayTag = (!rawTag || rawTag.toLowerCase() === String(course.title || '').trim().toLowerCase())
            ? course.category
            : rawTag;

        const images = Array.isArray(course.dm_images) && course.dm_images.length > 0
            ? course.dm_images
            : [course.dm_image_url];
        const galleryKey = `course-${String(course.id ?? Math.random().toString(36).slice(2, 8))}`;
        galleryRegistry.set(galleryKey, images);
        const multiPageHtml = images.length > 1
            ? `
                <span class="dm-page-count-badge">📑 <span class="js-card-page-label">1 / ${images.length} 頁</span></span>
                <button type="button" class="dm-card-nav dm-card-prev" data-card-flip="-1" aria-label="上一頁">‹</button>
                <button type="button" class="dm-card-nav dm-card-next" data-card-flip="1" aria-label="下一頁">›</button>
            `
            : '';
        const zoomHintText = images.length > 1
            ? `🔍 點擊放大檢視全部 ${images.length} 頁`
            : '🔍 點擊縮放檢視整張 A4';

        const initialPriceDisplay = initialPrice > 0
            ? formatPrice(initialPrice)
            : (course.price_label || '諮詢報價');

        return `
            <article class="course-card dm-course-card" data-category="${escapeHtml(course.category)}" data-region="${escapeHtml(course.region)}">
                <div class="dm-thumb-wrap" data-gallery-key="${escapeHtml(galleryKey)}" data-page-index="0" data-dm-src="${escapeHtml(images[0])}" data-dm-title="${escapeHtml(course.title)}">
                    <img src="${escapeHtml(images[0])}" alt="${escapeHtml(course.title)} DM" class="course-img" loading="lazy">
                    ${multiPageHtml}
                    <span class="dm-zoom-badge">${zoomHintText}</span>
                </div>
                <div class="card-body">
                    <div class="card-meta-row">
                        <span class="tag">${escapeHtml(displayTag)}</span>
                        <span class="region-pill">📍 ${escapeHtml(course.region)}</span>
                        ${course.duration ? `<span class="duration-pill">⏱ ${escapeHtml(course.duration)}</span>` : ''}
                    </div>
                    <h3>${escapeHtml(course.title)}</h3>
                    ${course.instructor_name ? `<div class="instructor-line">👤 講師：${escapeHtml(course.instructor_name)}</div>` : ''}
                    <p>${escapeHtml(course.description)}</p>
                    <div class="price-tag js-card-price">${escapeHtml(initialPriceDisplay)}</div>
                    <div class="product-options">
                        <select class="option-select js-option-select" aria-label="選擇${escapeHtml(course.title)}方案">
                            ${optionsHtml}
                        </select>
                    </div>
                    <button type="button" class="add-to-cart-btn"
                        data-name="${escapeHtml(course.title)}"
                        data-price="${initialPrice}"
                        data-dm="${escapeHtml(course.dm_image_url)}">
                        <span>${btnLabel}</span>
                    </button>
                </div>
            </article>
        `;
    }

    let lightboxScale = 1;
    let lightboxImages = [];
    let lightboxIndex = 0;
    let lightboxBaseTitle = '多元課程 DM 預覽';

    function applyLightboxZoom() {
        const img = document.getElementById('dm-lightbox-img');
        const resetBtn = document.getElementById('dm-zoom-reset');
        if (!img) return;
        if (Math.abs(lightboxScale - 1) < 0.01) {
            lightboxScale = 1;
            img.style.height = '74vh';
            img.style.width = 'auto';
            img.style.maxWidth = '100%';
            img.style.maxHeight = '74vh';
        } else {
            const targetVh = Math.round(74 * lightboxScale);
            img.style.height = `${targetVh}vh`;
            img.style.width = 'auto';
            img.style.maxWidth = 'none';
            img.style.maxHeight = 'none';
        }
        if (resetBtn) {
            resetBtn.textContent = `整張 A4 (${Math.round(lightboxScale * 100)}%)`;
        }
    }

    function renderLightboxPage() {
        const total = lightboxImages.length || 1;
        lightboxIndex = ((lightboxIndex % total) + total) % total;

        const imgEl = document.getElementById('dm-lightbox-img');
        const titleEl = document.getElementById('dm-lightbox-title');
        const pageNavEl = document.getElementById('dm-lightbox-page-nav');
        const pageIndEl = document.getElementById('dm-page-indicator');
        const thumbsEl = document.getElementById('dm-lightbox-thumbs');

        if (imgEl) imgEl.src = lightboxImages[lightboxIndex] || '';
        if (titleEl) {
            titleEl.textContent = total > 1
                ? `${lightboxBaseTitle}（第 ${lightboxIndex + 1} / ${total} 頁）`
                : lightboxBaseTitle;
        }
        if (pageNavEl) {
            pageNavEl.style.display = total > 1 ? 'inline-flex' : 'none';
        }
        if (pageIndEl) {
            pageIndEl.textContent = `第 ${lightboxIndex + 1} / ${total} 頁`;
        }
        if (thumbsEl) {
            if (total > 1) {
                thumbsEl.style.display = 'flex';
                thumbsEl.innerHTML = lightboxImages.map((src, i) => `
                    <button type="button" class="dm-lightbox-thumb-btn ${i === lightboxIndex ? 'active' : ''}" data-lb-page="${i}">
                        <img src="${escapeHtml(src)}" alt="第 ${i + 1} 頁">
                        <span>第 ${i + 1} 頁</span>
                    </button>
                `).join('');
            } else {
                thumbsEl.style.display = 'none';
                thumbsEl.innerHTML = '';
            }
        }
        applyLightboxZoom();
    }

    function ensureLightbox() {
        if (document.getElementById('dm-lightbox-modal')) return;
        const overlay = document.createElement('div');
        overlay.id = 'dm-lightbox-modal';
        overlay.className = 'dm-lightbox-overlay';
        overlay.innerHTML = `
            <div class="dm-lightbox-content">
                <div class="dm-lightbox-header">
                    <h4 class="dm-lightbox-title" id="dm-lightbox-title"></h4>
                    <div class="dm-lightbox-controls">
                        <div class="dm-lightbox-page-nav" id="dm-lightbox-page-nav" style="display: none;">
                            <button type="button" class="dm-zoom-btn" id="dm-page-prev" title="上一頁">◀ 上一頁</button>
                            <span class="dm-lightbox-page-label" id="dm-page-indicator">第 1 / 1 頁</span>
                            <button type="button" class="dm-zoom-btn" id="dm-page-next" title="下一頁">下一頁 ▶</button>
                        </div>
                        <button type="button" class="dm-zoom-btn" id="dm-zoom-out" title="縮小檢視">➖ 縮小</button>
                        <button type="button" class="dm-zoom-btn is-reset" id="dm-zoom-reset" title="還原整張 A4">整張 A4 (100%)</button>
                        <button type="button" class="dm-zoom-btn" id="dm-zoom-in" title="放大細節">➕ 放大</button>
                        <button type="button" class="dm-lightbox-close" id="dm-lightbox-close" aria-label="關閉 DM 預覽">✕</button>
                    </div>
                </div>
                <div class="dm-lightbox-img-box">
                    <img id="dm-lightbox-img" src="" alt="課程 DM 整張 A4 檢視">
                </div>
                <div class="dm-lightbox-thumbs" id="dm-lightbox-thumbs" style="display: none;"></div>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay || e.target.closest('#dm-lightbox-close')) {
                overlay.classList.remove('active');
                return;
            }
            const thumbBtn = e.target.closest('.dm-lightbox-thumb-btn');
            if (thumbBtn) {
                lightboxIndex = Number(thumbBtn.dataset.lbPage || 0);
                renderLightboxPage();
            }
        });
        document.getElementById('dm-page-prev').addEventListener('click', () => {
            lightboxIndex -= 1;
            renderLightboxPage();
        });
        document.getElementById('dm-page-next').addEventListener('click', () => {
            lightboxIndex += 1;
            renderLightboxPage();
        });
        document.getElementById('dm-zoom-out').addEventListener('click', () => {
            lightboxScale = Math.max(0.5, Number((lightboxScale - 0.2).toFixed(1)));
            applyLightboxZoom();
        });
        document.getElementById('dm-zoom-reset').addEventListener('click', () => {
            lightboxScale = 1;
            applyLightboxZoom();
        });
        document.getElementById('dm-zoom-in').addEventListener('click', () => {
            lightboxScale = Math.min(2.0, Number((lightboxScale + 0.2).toFixed(1)));
            applyLightboxZoom();
        });
        document.addEventListener('keydown', (e) => {
            if (!overlay.classList.contains('active')) return;
            if (e.key === 'Escape') {
                overlay.classList.remove('active');
            } else if (e.key === 'ArrowLeft' && lightboxImages.length > 1) {
                lightboxIndex -= 1;
                renderLightboxPage();
            } else if (e.key === 'ArrowRight' && lightboxImages.length > 1) {
                lightboxIndex += 1;
                renderLightboxPage();
            }
        });
    }

    function openLightbox(srcOrImages, title, startIndex = 0) {
        ensureLightbox();
        lightboxScale = 1;
        const list = Array.isArray(srcOrImages)
            ? srcOrImages.map(s => String(s || '').trim()).filter(Boolean)
            : [String(srcOrImages || '').trim()].filter(Boolean);
        lightboxImages = list.length > 0 ? list : ['assets/總課程表.jpg'];
        lightboxIndex = Math.max(0, Math.min(Number(startIndex) || 0, lightboxImages.length - 1));
        lightboxBaseTitle = title || '多元課程 DM 預覽';

        renderLightboxPage();
        document.getElementById('dm-lightbox-modal').classList.add('active');
    }

    function bindInteractiveDelegation() {
        if (window._source31CourseDelegationBound) return;
        window._source31CourseDelegationBound = true;

        // 切換方案時動態更新卡片顯示價格與按鈕 data-price
        document.body.addEventListener('change', (e) => {
            const select = e.target.closest('.js-option-select');
            if (!select) return;
            const card = select.closest('.course-card');
            if (!card) return;
            const chosen = select.options[select.selectedIndex];
            const price = Number(chosen.dataset.price || 0);
            const priceEl = card.querySelector('.js-card-price');
            const btn = card.querySelector('.add-to-cart-btn');
            if (priceEl) priceEl.textContent = formatPrice(price);
            if (btn) {
                btn.dataset.price = String(price);
                const span = btn.querySelector('span');
                if (span) span.textContent = price > 0 ? '🛒 加入購物車' : '💬 加入預約諮詢';
            }
        });

        // 卡片縮圖翻頁或點擊開啟多頁 Lightbox
        document.body.addEventListener('click', (e) => {
            const flipBtn = e.target.closest('.dm-card-nav');
            if (flipBtn) {
                e.stopPropagation();
                e.preventDefault();
                const wrap = flipBtn.closest('.dm-thumb-wrap');
                if (!wrap) return;
                const imgs = galleryRegistry.get(wrap.dataset.galleryKey) || [];
                if (imgs.length <= 1) return;
                const delta = Number(flipBtn.dataset.cardFlip || 1);
                const cur = Number(wrap.dataset.pageIndex || 0);
                const next = ((cur + delta) % imgs.length + imgs.length) % imgs.length;
                wrap.dataset.pageIndex = String(next);
                const img = wrap.querySelector('.course-img');
                if (img) img.src = imgs[next];
                const label = wrap.querySelector('.js-card-page-label');
                if (label) label.textContent = `${next + 1} / ${imgs.length} 頁`;
                return;
            }

            const trigger = e.target.closest('[data-gallery-key], [data-dm-src]');
            if (!trigger) return;
            const imgs = trigger.dataset.galleryKey
                ? galleryRegistry.get(trigger.dataset.galleryKey)
                : [trigger.dataset.dmSrc];
            const startIdx = Number(trigger.dataset.pageIndex || 0);
            openLightbox(imgs || trigger.dataset.dmSrc, trigger.dataset.dmTitle, startIdx);
        });
    }

    async function mountCatalogPage(config) {
        bindInteractiveDelegation();
        const grid = document.getElementById(config.gridId);
        if (!grid) return;

        const tabsEl = config.tabsId ? document.getElementById(config.tabsId) : null;
        const regionTabsEl = config.regionTabsId ? document.getElementById(config.regionTabsId) : null;
        const searchEl = config.searchId ? document.getElementById(config.searchId) : null;
        const countEl = config.countId ? document.getElementById(config.countId) : null;
        const sizeEl = config.sizeToggleId ? document.getElementById(config.sizeToggleId) : null;

        function applyGridSize(size) {
            const validSize = ['sm', 'md', 'lg'].includes(size) ? size : 'md';
            grid.classList.remove('dm-size-sm', 'dm-size-md', 'dm-size-lg');
            grid.classList.add(`dm-size-${validSize}`);
            if (sizeEl) {
                sizeEl.querySelectorAll('.dm-size-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.dmSize === validSize);
                });
            }
        }

        applyGridSize(config.defaultSize || 'md');

        if (sizeEl) {
            sizeEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.dm-size-btn');
                if (!btn) return;
                applyGridSize(btn.dataset.dmSize);
            });
        }

        const [{ courses }, { categories: categoryRows }, { regions: regionRows }] = await Promise.all([
            fetchCourses(false),
            fetchCategories(),
            fetchRegions()
        ]);

        let allowed = null;
        if (['courses', 'services', 'events'].includes(config.section)) {
            allowed = categoryRows
                .filter(cat => cat.section === config.section)
                .map(cat => cat.name);
        } else if (Array.isArray(config.allowedCategories) && config.allowedCategories.length > 0) {
            allowed = config.allowedCategories;
        }

        const baseCourses = allowed
            ? courses.filter(c => allowed.includes(c.category))
            : courses;

        const dynamicSectionTabs = config.section
            ? categoryRows
                .filter(cat => cat.section === config.section)
                .map(cat => ({ id: cat.name, label: cat.name, match: (c) => c.category === cat.name }))
            : CATEGORIES
                .filter(cat => cat.id !== 'all' && (!allowed || allowed.includes(cat.id)))
                .map(cat => ({ id: cat.id, label: cat.label, match: (c) => c.category === cat.id }));

        const rawTabs = Array.isArray(config.customTabs) && config.customTabs.length > 0
            ? config.customTabs
            : [
                { id: 'all', label: config.allLabel || '全部多元課程', match: () => true },
                ...dynamicSectionTabs
            ];

        const poolForTabCounts = config.onlyFeatured ? baseCourses.filter(c => c.is_featured) : baseCourses;
        const tabDefs = rawTabs
            .map(tab => ({
                ...tab,
                count: poolForTabCounts.filter(tab.match).length
            }))
            .filter(tab => tab.id === 'all' || tab.count > 0);

        const configuredRegionNames = (regionRows || []).map(r => r.name);
        const courseRegionNames = poolForTabCounts.map(c => c.region).filter(Boolean);
        const allRegionNames = [...new Set([...configuredRegionNames, ...courseRegionNames])];
        const regionTabDefs = [
            { id: 'all', label: '全部區域', count: poolForTabCounts.length },
            ...allRegionNames.map(name => ({
                id: name,
                label: name,
                count: poolForTabCounts.filter(c => c.region === name).length
            }))
        ];

        let activeCategory = config.defaultCategory || (tabDefs[0] ? tabDefs[0].id : 'all');
        if (!tabDefs.some(t => t.id === activeCategory) && tabDefs[0]) {
            activeCategory = tabDefs[0].id;
        }
        let activeRegion = 'all';
        let keyword = '';

        function renderFiltered() {
            let list = baseCourses;
            if (config.onlyFeatured) {
                list = list.filter(c => c.is_featured);
            }
            const activeTab = tabDefs.find(t => t.id === activeCategory);
            if (activeTab && typeof activeTab.match === 'function') {
                list = list.filter(activeTab.match);
            }
            if (activeRegion !== 'all') {
                list = list.filter(c => c.region === activeRegion);
            }
            if (keyword) {
                const q = keyword.toLowerCase();
                list = list.filter(c =>
                    c.title.toLowerCase().includes(q) ||
                    c.description.toLowerCase().includes(q) ||
                    c.tag.toLowerCase().includes(q) ||
                    c.category.toLowerCase().includes(q) ||
                    c.region.toLowerCase().includes(q) ||
                    (c.instructor_name && c.instructor_name.toLowerCase().includes(q))
                );
            }
            if (config.limit) {
                list = list.slice(0, config.limit);
            }

            if (countEl) {
                countEl.textContent = `共 ${list.length} ${config.countUnit || '門課程'}`;
            }

            if (list.length === 0) {
                grid.innerHTML = '<div class="empty-courses-state">找不到符合條件的項目，請試試其他分類、區域或關鍵字。</div>';
                return;
            }
            grid.innerHTML = list.map(buildCourseCardHtml).join('');
        }

        if (tabsEl) {
            tabsEl.innerHTML = tabDefs.map(tab => `
                <button type="button" class="category-tab ${tab.id === activeCategory ? 'active' : ''}" data-cat="${escapeHtml(tab.id)}">
                    ${escapeHtml(tab.label)} (${tab.count})
                </button>
            `).join('');

            tabsEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.category-tab');
                if (!btn) return;
                activeCategory = btn.dataset.cat;
                tabsEl.querySelectorAll('.category-tab').forEach(b => b.classList.toggle('active', b === btn));
                renderFiltered();
            });
        }

        if (regionTabsEl) {
            regionTabsEl.innerHTML = `
                <span class="region-filter-label">📍 上課／服務區域：</span>
                ${regionTabDefs.map(rt => `
                    <button type="button" class="region-tab ${rt.id === activeRegion ? 'active' : ''} ${rt.id !== 'all' && rt.count === 0 ? 'is-empty' : ''}" data-region="${escapeHtml(rt.id)}">
                        ${escapeHtml(rt.label)} (${rt.count})
                    </button>
                `).join('')}
            `;

            regionTabsEl.addEventListener('click', (e) => {
                const btn = e.target.closest('.region-tab');
                if (!btn) return;
                activeRegion = btn.dataset.region;
                regionTabsEl.querySelectorAll('.region-tab').forEach(b => b.classList.toggle('active', b === btn));
                renderFiltered();
            });
        }

        if (searchEl) {
            searchEl.addEventListener('input', (e) => {
                keyword = e.target.value.trim();
                renderFiltered();
            });
        }

        renderFiltered();
    }

    window.Source31Courses = {
        CATEGORIES,
        COURSE_CATEGORIES,
        SERVICE_CATEGORIES,
        DEFAULT_CATEGORY_ROWS,
        DEFAULT_REGION_ROWS,
        DEFAULT_COURSES,
        LOCAL_CACHE_KEY,
        LOCAL_CATEGORIES_CACHE_KEY,
        LOCAL_REGIONS_CACHE_KEY,
        fetchCourses,
        fetchCategories,
        fetchRegions,
        normalizeCourse,
        mountCatalogPage,
        openLightbox
    };
})();
