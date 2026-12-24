// =========================================================================
// 🧩 CRM 多儀器共通標準與交叉比對中心 (modules/crm-assessments.js)
// 標準模型：UWMS v1.0（六大共通維度 D1~D6，0~100 標準分，支援無限擴充儀器）
// 原則：Zero-PII（僅綁定 token_id）、非醫療身心靈用語、CrmBus 鬆耦合連動
// =========================================================================

window.DEFAULT_INSTRUMENT_CATALOG = [
    {
        code: 'HRV',
        name: '自律神經平衡儀 (HRV)',
        category: 'objective_instrument',
        defaultDomains: ['d1', 'd3', 'd4', 'd6'],
        metricHints: ['SDNN (ms)', 'LF/HF 平衡比', '副交感活性 (%)', '壓力張力指數'],
        description: '觀察自主神經調節節奏與抗壓恢復餘裕（非醫療生活平衡參考）。'
    },
    {
        code: 'MERIDIAN',
        name: '十二經絡能量檢測儀',
        category: 'objective_instrument',
        defaultDomains: ['d1', 'd2', 'd3', 'd4', 'd6'],
        metricHints: ['體能平均值', '左右能量比', '上下能量比', '表裡陰陽比', '重點留意經絡'],
        description: '觀察經絡能量分佈與左右表裡均衡度。'
    },
    {
        code: 'MRA_3D',
        name: '3D MRA 全身能量掃描儀',
        category: 'objective_instrument',
        defaultDomains: ['d1', 'd2', 'd3', 'd5', 'd6'],
        metricHints: ['整體活力指數', '循環能量流', '自主節律指數', '重點保養區塊'],
        description: '觀察整體活力分佈與循環節律指標。'
    },
    {
        code: 'WEARABLE',
        name: '穿戴裝置／生活節律紀錄',
        category: 'wearable',
        defaultDomains: ['d1', 'd2', 'd3', 'd5', 'd6'],
        metricHints: ['深層休眠比例 (%)', '靜止心率', '每日步行活動量', '靜心放鬆時數'],
        description: '來自智慧手環／手錶之休眠、活動量與放鬆時數紀錄。'
    },
    {
        code: 'SURVEY',
        name: '客戶主觀自評問卷 (BSRS-5 / ISI / EAP)',
        category: 'subjective_survey',
        defaultDomains: ['d1', 'd3', 'd4', 'd5', 'd6'],
        metricHints: ['量表名稱', '總分 (0-20)', '主觀放鬆感受'],
        description: '來自個案主觀感受自評表，用於主客觀交叉比對。'
    }
];

window.DEFAULT_UNIFIED_ASSESSMENTS = [
    {
        id: 'UWMS-DEMO-001',
        tokenId: 'Token_C001',
        clientCode: 'C001',
        tenantId: 'B1',
        instrumentCode: 'SURVEY',
        instrumentName: '客戶主觀自評問卷 (BSRS-5)',
        measuredAt: '2026-12-01T09:30:00.000Z',
        phase: 'baseline',
        sourceType: 'survey',
        d1: null,
        d2: null,
        d3: 72,
        d4: 80,
        d5: 76,
        d6: 76,
        overallLight: 'green',
        directionFlag: 'balanced',
        rawMetrics: [
            { label: '量表名稱', value: 'BSRS-5 心情溫度計', unit: '', flag: '🟢 自評' },
            { label: '總分', value: '4', unit: '/ 20 分', flag: '🟢 狀態平穩' }
        ],
        tags: ['#主觀自評平穩', '#BSRS5'],
        aiSummary: '個案主觀自覺近期心情尚屬平穩，適合搭配客觀儀器比對是否有隱性緊繃。',
        recommendation: '建議維持日常呼吸覺察與每週靜心活動。',
        engineMode: 'uwms_seed'
    },
    {
        id: 'UWMS-DEMO-002',
        tokenId: 'Token_C001',
        clientCode: 'C001',
        tenantId: 'B1',
        instrumentCode: 'HRV',
        instrumentName: '自律神經平衡儀 (HRV)',
        measuredAt: '2026-12-01T10:10:00.000Z',
        phase: 'baseline',
        sourceType: 'upload_image',
        d1: 38,
        d2: null,
        d3: 52,
        d4: 42,
        d5: null,
        d6: 44,
        overallLight: 'red',
        directionFlag: 'hyper',
        rawMetrics: [
            { label: 'SDNN', value: '24', unit: 'ms', flag: '🔴 調節彈性偏低' },
            { label: 'LF/HF 平衡比', value: '3.8', unit: 'ratio', flag: '🔴 交感張力偏亢' },
            { label: '副交感活性', value: '19', unit: '%', flag: '🟡 放鬆切換偏慢' },
            { label: '壓力張力指數', value: '82', unit: '/ 100', flag: '🔴 隱性負荷偏高' }
        ],
        tags: ['#隱性緊繃', '#自主節奏待舒緩', '#HRV'],
        aiSummary: '客觀節律顯示交感張力偏高、放鬆切換較慢，與主觀綠燈呈現明顯落差。',
        recommendation: '建議優先安排 432Hz/528Hz 頌缽靜心與腹式呼吸放緩節奏。',
        engineMode: 'uwms_seed'
    },
    {
        id: 'UWMS-DEMO-003',
        tokenId: 'Token_C001',
        clientCode: 'C001',
        tenantId: 'B1',
        instrumentCode: 'MERIDIAN',
        instrumentName: '十二經絡能量檢測儀',
        measuredAt: '2026-12-01T10:35:00.000Z',
        phase: 'baseline',
        sourceType: 'csv_import',
        d1: 46,
        d2: 41,
        d3: 49,
        d4: 48,
        d5: null,
        d6: 46,
        overallLight: 'yellow',
        directionFlag: 'hypo',
        rawMetrics: [
            { label: '體能平均值', value: '43', unit: 'uA', flag: '🟡 續航偏弱' },
            { label: '左右能量比', value: '1.28', unit: 'ratio', flag: '🔴 左右落差偏明顯' },
            { label: '上下能量比', value: '1.16', unit: 'ratio', flag: '🟡 上實下虛傾向' },
            { label: '重點留意經絡', value: '肝經 / 心包經', unit: '', flag: '🟡 建議溫熱舒緩' }
        ],
        tags: ['#經絡循環平衡', '#左右落差留意', '#MERIDIAN'],
        aiSummary: '經絡整體續航偏低且左右落差明顯，與 HRV 初測方向一致，建議溫和調理。',
        recommendation: '建議安排芳療經絡舒緩與溫熱草本茶席，並於 4 週後複測追蹤。',
        engineMode: 'uwms_seed'
    },
    {
        id: 'UWMS-DEMO-004',
        tokenId: 'Token_C002',
        clientCode: 'C002',
        tenantId: 'B2',
        instrumentCode: 'MRA_3D',
        instrumentName: '3D MRA 全身能量掃描儀',
        measuredAt: '2026-12-05T14:20:00.000Z',
        phase: 'baseline',
        sourceType: 'upload_image',
        d1: 54,
        d2: 47,
        d3: 51,
        d4: null,
        d5: 62,
        d6: 54,
        overallLight: 'yellow',
        directionFlag: 'hypo',
        rawMetrics: [
            { label: '整體活力指數', value: '51', unit: 'pts', flag: '🟡 中等偏弱' },
            { label: '循環能量流', value: '47', unit: 'pts', flag: '🟡 循環節奏待提升' },
            { label: '自主節律指數', value: '54', unit: 'pts', flag: '🟡 建議規律作息' },
            { label: '重點保養區塊', value: '肩頸放鬆 / 夜間休眠', unit: '', flag: '🟡 生活調整' }
        ],
        tags: ['#循環活力保養', '#MRA3D'],
        aiSummary: '整體能量分佈呈現中等偏弱，重點留意循環流與肩頸緊繃舒緩。',
        recommendation: '建議搭配太極活力伸展與溫熱艾草舒壓體驗。',
        engineMode: 'uwms_seed'
    },
    {
        id: 'UWMS-DEMO-005',
        tokenId: 'Token_C001',
        clientCode: 'C001',
        tenantId: 'B1',
        instrumentCode: 'HRV',
        instrumentName: '自律神經平衡儀 (HRV)',
        measuredAt: '2026-12-22T11:00:00.000Z',
        phase: 'followup',
        sourceType: 'upload_image',
        d1: 71,
        d2: null,
        d3: 68,
        d4: 74,
        d5: null,
        d6: 71,
        overallLight: 'green',
        directionFlag: 'balanced',
        rawMetrics: [
            { label: 'SDNN', value: '46', unit: 'ms', flag: '🟢 彈性明顯提升' },
            { label: 'LF/HF 平衡比', value: '1.6', unit: 'ratio', flag: '🟢 趨於均衡' },
            { label: '副交感活性', value: '39', unit: '%', flag: '🟢 放鬆切換順暢' },
            { label: '壓力張力指數', value: '42', unit: '/ 100', flag: '🟢 負荷明顯舒緩' }
        ],
        tags: ['#複測明顯平衡', '#身心舒緩有感', '#HRV'],
        aiSummary: '4 週後複測顯示 D1 放鬆力與 D4 情緒穩定度明顯回升，整體回歸綠燈區間。',
        recommendation: '建議持續保持每週 1～2 次靜心音頻與規律早睡習慣。',
        engineMode: 'uwms_seed'
    }
];

window.INSTRUMENT_CATALOG = window.INSTRUMENT_CATALOG || JSON.parse(JSON.stringify(window.DEFAULT_INSTRUMENT_CATALOG));
window.UNIFIED_ASSESSMENTS = window.UNIFIED_ASSESSMENTS || JSON.parse(JSON.stringify(window.DEFAULT_UNIFIED_ASSESSMENTS));
window.pendingNormalizedAssessment = null;
window.assessMaskTopPct = 14;
window.assessLastRawImageDataUrl = null;
window.assessLastFileName = '';

window.applyPrivacyMaskToCanvas = function(canvas, maskTopPct) {
    const pct = Math.max(0, Math.min(40, Number(maskTopPct ?? 14)));
    if (!canvas || pct <= 0) return canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;
    const maskH = Math.max(18, Math.round(canvas.height * (pct / 100)));
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(0, 0, canvas.width, maskH);
    ctx.fillStyle = '#F9FAFB';
    const fontSize = Math.max(11, Math.min(18, Math.round(maskH * 0.36)));
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Zero-PII 報告頂部個資遮罩區 (${pct}%)`, canvas.width / 2, maskH / 2);
    return canvas;
};

window.updateAssessMaskPct = function(val) {
    window.assessMaskTopPct = Math.max(0, Math.min(30, parseInt(val, 10) || 0));
    const lbl = document.getElementById('assessMaskTopPctLabel');
    if (lbl) lbl.innerText = `${window.assessMaskTopPct}%`;
};

window.reapplyAssessImageMask = function() {
    if (!window.assessLastRawImageDataUrl) {
        window.showToast('請先上傳報告圖片後再套用遮罩重辨識。', 'info');
        return;
    }
    const img = new Image();
    img.onload = () => {
        const scale = Math.min(1, 960 / (img.width || 960));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.width || 640) * scale));
        canvas.height = Math.max(1, Math.round((img.height || 480) * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }
        window.applyPrivacyMaskToCanvas(canvas, window.assessMaskTopPct);
        const compressed = canvas.toDataURL('image/jpeg', 0.84);
        const prevImg = document.getElementById('assessPreviewImg');
        if (prevImg) {
            prevImg.src = compressed;
            prevImg.classList.remove('hidden');
        }
        window.runAssessmentNormalization({ imageBase64: compressed, mimeType: 'image/jpeg', fileName: window.assessLastFileName || 'report.jpg' });
    };
    img.src = window.assessLastRawImageDataUrl;
};

function uwmsStripPii(text) {
    return String(text || '')
        .replace(/09\d{2}[-\s]?\d{3}[-\s]?\d{3}/g, '[已遮蔽電話]')
        .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[已遮蔽信箱]')
        .replace(/\b[A-Z][12]\d{8}\b/g, '[已遮蔽證號]')
        .trim();
}

const UWMS_NON_MEDICAL_FORBIDDEN = /處方|診斷|治療|療程|診所|病症|開藥|用藥|看診|門診|復健|心理諮商|憂鬱症|焦慮症|失眠症|高血壓|糖尿病|治癒|療效|病患/g;

function uwmsSanitizeNonMedical(text) {
    return String(text || '')
        .replace(UWMS_NON_MEDICAL_FORBIDDEN, '身心靈保養')
        .trim();
}

function uwmsClamp(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    if (!Number.isFinite(n)) return null;
    return Math.max(0, Math.min(100, Math.round(n)));
}

function uwmsLightFromScore(score) {
    if (score >= 70) return 'green';
    if (score >= 45) return 'yellow';
    return 'red';
}

function uwmsLightBadge(light, score) {
    if (score === null || score === undefined) return '<span class="text-[#B8AEA5] font-medium">—</span>';
    if (light === 'green' || score >= 70) {
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#E8F5E9] text-[#2E7D32] font-black text-[11px]">${score} 🟢</span>`;
    }
    if (light === 'yellow' || score >= 45) {
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFF8E1] text-[#B76E00] font-black text-[11px]">${score} 🟡</span>`;
    }
    return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFEBEE] text-[#C62828] font-black text-[11px]">${score} 🔴</span>`;
}

function uwmsDirectionLabel(dir) {
    if (dir === 'hyper') return '↑ 偏亢';
    if (dir === 'hypo') return '↓ 偏弱';
    return '⚖️ 平衡';
}

function uwmsPhaseLabel(phase) {
    if (phase === 'followup') return '複測';
    if (phase === 'single') return '單次';
    return '初測';
}

function uwmsGetInstrument(code) {
    const up = String(code || '').toUpperCase();
    return (window.INSTRUMENT_CATALOG || []).find(i => i.code === up) || {
        code: up || 'CUSTOM',
        name: up || '自訂檢測儀器',
        category: 'objective_instrument',
        defaultDomains: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'],
        metricHints: []
    };
}

function uwmsCsvCell(val) {
    const s = String(val ?? '');
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function uwmsEnsureDefaults() {
    if (!Array.isArray(window.INSTRUMENT_CATALOG) || window.INSTRUMENT_CATALOG.length === 0) {
        window.INSTRUMENT_CATALOG = JSON.parse(JSON.stringify(window.DEFAULT_INSTRUMENT_CATALOG));
    }
    if (!Array.isArray(window.UNIFIED_ASSESSMENTS)) {
        window.UNIFIED_ASSESSMENTS = JSON.parse(JSON.stringify(window.DEFAULT_UNIFIED_ASSESSMENTS));
    }
}

window.renderInstrumentCatalogChips = function() {
    uwmsEnsureDefaults();
    const wrap = document.getElementById('instrumentCatalogChips');
    const inputSel = document.getElementById('assessInstrumentSelect');
    const filterSel = document.getElementById('assessFilterInstrument');
    const categoryColor = {
        objective_instrument: 'bg-[#F5F0FA] text-[#684E8A] border-[#D1C2E3]',
        wearable: 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]',
        subjective_survey: 'bg-[#FFF0F2] text-[#B53E51] border-[#F4C2CA]'
    };

    if (wrap) {
        wrap.innerHTML = window.INSTRUMENT_CATALOG.map(inst => {
            const cls = categoryColor[inst.category] || categoryColor.objective_instrument;
            const hints = (inst.metricHints || []).slice(0, 3).join(' / ');
            return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-bold ${cls}" title="${escapeHtml(inst.description || hints)}">
                <span>${escapeHtml(inst.code)}</span>
                <span class="opacity-85">${escapeHtml(inst.name)}</span>
            </span>`;
        }).join('');
    }

    const opts = window.INSTRUMENT_CATALOG
        .map(i => `<option value="${escapeHtml(i.code)}">${escapeHtml(i.name)} (${escapeHtml(i.code)})</option>`)
        .join('');

    if (inputSel) {
        const prev = inputSel.value;
        inputSel.innerHTML = opts;
        if (prev && window.INSTRUMENT_CATALOG.some(i => i.code === prev)) inputSel.value = prev;
    }
    if (filterSel) {
        const prev = filterSel.value || 'ALL';
        filterSel.innerHTML = `<option value="ALL">全部儀器／問卷</option>${opts}`;
        filterSel.value = prev;
    }
};

window.syncAssessmentClientSelects = function() {
    const clients = window.clientsData || [];
    const inputSel = document.getElementById('assessClientSelect');
    const filterSel = document.getElementById('assessFilterClient');
    const clientOpts = clients
        .map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.id)}（${escapeHtml(c.tenantId || 'B1')}｜${escapeHtml(c.gender || '不公開')}）</option>`)
        .join('');

    if (inputSel) {
        const prev = inputSel.value;
        inputSel.innerHTML = clientOpts || '<option value="C001">C001</option>';
        if (prev && clients.some(c => c.id === prev)) inputSel.value = prev;
    }

    if (filterSel) {
        const prev = filterSel.value || 'ALL';
        const seen = new Set(clients.map(c => c.id));
        (window.UNIFIED_ASSESSMENTS || []).forEach(r => { if (r.clientCode) seen.add(r.clientCode); });
        const list = Array.from(seen).sort();
        filterSel.innerHTML = `<option value="ALL">全部個案</option>` + list.map(id => `<option value="${escapeHtml(id)}">${escapeHtml(id)}</option>`).join('');
        filterSel.value = seen.has(prev) ? prev : 'ALL';
    }
};

window.addCustomInstrumentType = function() {
    uwmsEnsureDefaults();
    const codeRaw = (document.getElementById('newInstrumentCode')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    const name = uwmsSanitizeNonMedical((document.getElementById('newInstrumentName')?.value || '').trim());
    const category = document.getElementById('newInstrumentCategory')?.value || 'objective_instrument';
    const hintsRaw = (document.getElementById('newInstrumentHints')?.value || '').trim();

    if (!codeRaw || !name) {
        window.showToast('請輸入儀器代碼（英文/數字）與儀器名稱！', 'warning');
        return false;
    }
    if (window.INSTRUMENT_CATALOG.some(i => i.code === codeRaw)) {
        window.showToast(`儀器代碼【${codeRaw}】已存在，請使用其他代碼。`, 'warning');
        return false;
    }

    const inst = {
        code: codeRaw,
        name,
        category,
        defaultDomains: ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'],
        metricHints: hintsRaw ? hintsRaw.split(/[,，]/).map(s => uwmsSanitizeNonMedical(s.trim())).filter(Boolean) : ['核心指數', '平衡參考分'],
        description: `自訂擴充檢測來源：${name}`
    };

    window.INSTRUMENT_CATALOG.push(inst);
    if (typeof window.crmCloudSaveInstrumentType === 'function') {
        window.crmCloudSaveInstrumentType(inst);
    }
    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();

    ['newInstrumentCode', 'newInstrumentName', 'newInstrumentHints'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    window.renderInstrumentCatalogChips();
    const inputSel = document.getElementById('assessInstrumentSelect');
    if (inputSel) inputSel.value = codeRaw;
    window.showToast(`已註冊新檢測儀器【${name} (${codeRaw})】，即可直接上傳並納入統一比對表！`, 'success');
    return true;
};

window.loadAssessmentPresetSample = function(code) {
    const samples = {
        HRV: 'SDNN: 26 ms\nLF/HF 平衡比: 3.4\n副交感活性: 22 %\n壓力張力指數: 78 / 100',
        MERIDIAN: '體能平均值: 45 uA\n左右能量比: 1.24\n上下能量比: 1.15\n表裡陰陽比: 1.09\n重點留意經絡: 肝經 / 膽經',
        MRA_3D: '整體活力指數: 54\n循環能量流: 48\n自主節律指數: 56\n靜心專注參考: 62\n重點保養區塊: 肩頸放鬆 / 晚間休眠'
    };
    const key = String(code || 'HRV').toUpperCase();
    const instSel = document.getElementById('assessInstrumentSelect');
    const txt = document.getElementById('assessRawTextInput');
    if (instSel && window.INSTRUMENT_CATALOG.some(i => i.code === key)) instSel.value = key;
    if (txt) txt.value = samples[key] || samples.HRV;
    window.showToast(`已帶入 ${key} 檢測數據範例，點擊「標準化轉譯」即可預覽 UWMS D1～D6 分數。`, 'info');
};

window.normalizeInstrumentLocally = function(instrumentCode, rawText) {
    const cleanText = uwmsSanitizeNonMedical(uwmsStripPii(rawText || ''));
    const inst = uwmsGetInstrument(instrumentCode);
    const lines = cleanText.split(/\r?\n|；|;/).map(l => l.trim()).filter(Boolean);
    const metrics = [];

    for (const line of lines.slice(0, 8)) {
        const m = line.match(/^([^:=：]+)[:=：]\s*(.+)$/);
        if (m) {
            const label = m[1].trim();
            const valFull = m[2].trim();
            const numMatch = valFull.match(/(-?\d+(?:\.\d+)?)\s*(.*)$/);
            const num = numMatch ? Number(numMatch[1]) : null;
            const unit = numMatch ? numMatch[2].trim() : '';
            let flag = '🟡 觀察';
            if (num !== null) {
                if (/壓力|張力|負荷|ratio|平衡比|左右/i.test(label)) {
                    flag = num >= 70 || (num >= 2.5 && num <= 10) ? '🔴 偏亢留意' : (num >= 45 || num >= 1.8 ? '🟡 微偏高' : '🟢 均衡');
                } else {
                    flag = num >= 70 ? '🟢 良好' : (num >= 45 ? '🟡 觀察' : '🔴 偏弱留意');
                }
            }
            metrics.push({ label, value: numMatch ? numMatch[1] : valFull, unit, flag });
        } else if (line.length > 0) {
            metrics.push({ label: '觀察項目', value: line.slice(0, 40), unit: '', flag: '🟡 已紀錄' });
        }
    }

    const extractNum = (re) => {
        const hit = metrics.find(x => re.test(x.label));
        if (!hit) return null;
        const n = Number(hit.value);
        return Number.isFinite(n) ? n : null;
    };

    let d1 = null, d2 = null, d3 = null, d4 = null, d5 = null;
    let direction = 'balanced';
    const up = inst.code;

    if (up === 'HRV') {
        const sdnn = extractNum(/sdnn/i);
        const lfhf = extractNum(/lf\s*\/\s*hf|平衡比/i);
        const para = extractNum(/副交感/i);
        const stress = extractNum(/壓力|張力|負荷/i);
        d1 = sdnn !== null ? uwmsClamp(sdnn * 1.45) : (para !== null ? uwmsClamp(para * 1.8) : 52);
        d3 = sdnn !== null ? uwmsClamp(30 + sdnn * 0.9) : 56;
        d4 = stress !== null ? uwmsClamp(100 - stress) : (lfhf !== null ? uwmsClamp(100 - Math.max(0, (lfhf - 1.0) * 22)) : 54);
        if ((stress !== null && stress >= 68) || (lfhf !== null && lfhf >= 2.5)) direction = 'hyper';
        else if (sdnn !== null && sdnn < 25) direction = 'hypo';
    } else if (up === 'MERIDIAN') {
        const avg = extractNum(/體能|平均/i);
        const lr = extractNum(/左右/i);
        d2 = lr !== null ? uwmsClamp(100 - Math.abs(lr - 1) * 220) : 54;
        d3 = avg !== null ? uwmsClamp(avg * 1.08) : 52;
        d1 = uwmsClamp(((d2 ?? 52) + (d3 ?? 52)) / 2);
        d4 = uwmsClamp((d3 ?? 52) + 2);
        if (avg !== null && avg < 48) direction = 'hypo';
        else if (lr !== null && lr >= 1.25) direction = 'hyper';
    } else if (up === 'MRA_3D') {
        const vit = extractNum(/活力/i);
        const flow = extractNum(/循環/i);
        const rhy = extractNum(/節律|自主/i);
        const focus = extractNum(/靜心|專注|覺察/i);
        d1 = rhy !== null ? uwmsClamp(rhy) : 55;
        d2 = flow !== null ? uwmsClamp(flow) : 52;
        d3 = vit !== null ? uwmsClamp(vit) : 54;
        d5 = focus !== null ? uwmsClamp(focus) : 60;
        if ((d3 ?? 55) < 48) direction = 'hypo';
    } else {
        const nums = metrics.map(m => Number(m.value)).filter(n => Number.isFinite(n) && n >= 0 && n <= 100);
        const avg = nums.length > 0 ? Math.round(nums.reduce((a, b) => a + b, 0) / nums.length) : 58;
        d1 = inst.defaultDomains?.includes('d1') ? uwmsClamp(avg) : null;
        d2 = inst.defaultDomains?.includes('d2') ? uwmsClamp(avg - 2) : null;
        d3 = inst.defaultDomains?.includes('d3') ? uwmsClamp(avg) : null;
        d4 = inst.defaultDomains?.includes('d4') ? uwmsClamp(avg + 2) : null;
        d5 = inst.defaultDomains?.includes('d5') ? uwmsClamp(avg) : null;
        if (avg < 45) direction = 'hypo';
    }

    const vals = [d1, d2, d3, d4, d5].filter(v => v !== null);
    const d6 = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 55;
    const light = uwmsLightFromScore(d6);
    const tags = [`#${up}`, light === 'red' ? '#高負荷優先關懷' : (light === 'yellow' ? '#節律平衡觀察' : '#狀態均衡維持')];
    const aiSummary = light === 'red'
        ? `${inst.name} 綜合標準分 ${d6} 分（偏緊繃／耗弱），建議優先安排舒緩體驗並留意紅燈隔離原則。`
        : (light === 'yellow'
            ? `${inst.name} 綜合標準分 ${d6} 分，屬需溫和調整之黃燈區間，建議搭配 4 週後複測比較。`
            : `${inst.name} 綜合標準分 ${d6} 分，整體狀態均衡穩定。`);
    const recommendation = light === 'red'
        ? '建議放緩日常步調，優先安排 528Hz 水晶缽深層靜心與溫和陪伴；若持續不適建議外部專業健檢。'
        : '建議搭配芳療舒緩、伸展茶席與規律夜間放鬆習慣。';

    return {
        d1, d2, d3, d4, d5, d6,
        overallLight: light,
        directionFlag: direction,
        rawMetrics: metrics,
        tags,
        aiSummary,
        recommendation,
        engineMode: 'local_uwms'
    };
};

window.handleAssessmentFileUpload = function(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const name = file.name || 'report';
    const statusEl = document.getElementById('assessUploadStatus');

    if (/\.(csv|txt|tsv)$/i.test(name)) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = uwmsStripPii(String(e.target?.result || ''));
            const txtEl = document.getElementById('assessRawTextInput');
            if (txtEl) txtEl.value = text.slice(0, 3500);
            if (statusEl) statusEl.innerText = `已讀取文字／CSV 檔：${name}（已自動遮蔽可能之個資）`;
            window.runAssessmentNormalization();
        };
        reader.readAsText(file, 'utf-8');
        return;
    }

    if (/^image\//i.test(file.type || '') || /\.(png|jpe?g|webp)$/i.test(name)) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const dataUrl = e.target?.result;
            if (!dataUrl) return;
            window.assessLastRawImageDataUrl = dataUrl;
            window.assessLastFileName = name;
            const maskPctEl = document.getElementById('assessMaskTopPct');
            if (maskPctEl) window.assessMaskTopPct = Math.max(0, Math.min(30, parseInt(maskPctEl.value, 10) || 14));
            if (statusEl) statusEl.innerText = `已載入報告圖片：${name}，已於本機套用頂部 ${window.assessMaskTopPct}% 個資遮罩並送往 UWMS 辨識引擎...`;
            window.reapplyAssessImageMask();
        };
        reader.readAsDataURL(file);
        return;
    }

    window.showToast('目前支援 PNG/JPG/WEBP 報告圖片或 CSV/TXT 檢測數據檔。', 'warning');
};

window.runAssessmentNormalization = async function(imageOpts = null) {
    uwmsEnsureDefaults();
    const clientCode = document.getElementById('assessClientSelect')?.value || (window.clientsData?.[0]?.id) || 'C001';
    const instrumentCode = document.getElementById('assessInstrumentSelect')?.value || 'HRV';
    const phase = document.getElementById('assessPhaseSelect')?.value || 'baseline';
    const rawText = (document.getElementById('assessRawTextInput')?.value || '').trim();
    const inst = uwmsGetInstrument(instrumentCode);

    if (!rawText && !imageOpts?.imageBase64) {
        window.showToast('請先上傳報告圖／CSV，或輸入檢測指標數據（也可點擊右上角一鍵帶入範例）。', 'warning');
        return null;
    }

    const fallback = window.normalizeInstrumentLocally(instrumentCode, rawText || `檔案: ${imageOpts?.fileName || '報告圖'}`);
    let finalParsed = fallback;

    const statusEl = document.getElementById('assessUploadStatus');
    if (statusEl) statusEl.innerText = '正在執行 UWMS v1.0 非醫療標準化轉譯...';

    try {
        const headers = (typeof window.crmGetApiAuthHeaders === 'function')
            ? await window.crmGetApiAuthHeaders()
            : { 'Content-Type': 'application/json' };
        const res = await fetch('/api/crm-instrument-normalize', {
            method: 'POST',
            headers,
            body: JSON.stringify({
                instrumentCode,
                instrumentName: inst.name,
                rawText: uwmsStripPii(rawText),
                imageBase64: imageOpts?.imageBase64 || '',
                mimeType: imageOpts?.mimeType || 'image/jpeg'
            })
        });
        if (res.ok) {
            const data = await res.json();
            if (data?.mode === 'gemini_ai' && data.result) {
                finalParsed = {
                    d1: uwmsClamp(data.result.d1_relaxation),
                    d2: uwmsClamp(data.result.d2_meridian_flow),
                    d3: uwmsClamp(data.result.d3_vitality),
                    d4: uwmsClamp(data.result.d4_emotion_stability),
                    d5: uwmsClamp(data.result.d5_mindfulness),
                    d6: uwmsClamp(data.result.d6_overall_score) ?? 55,
                    overallLight: data.result.overall_light || uwmsLightFromScore(data.result.d6_overall_score ?? 55),
                    directionFlag: data.result.direction_flag || 'balanced',
                    rawMetrics: Array.isArray(data.result.raw_metrics) ? data.result.raw_metrics : fallback.rawMetrics,
                    tags: Array.isArray(data.result.tags) ? data.result.tags : fallback.tags,
                    aiSummary: uwmsSanitizeNonMedical(data.result.ai_summary || fallback.aiSummary),
                    recommendation: uwmsSanitizeNonMedical(data.result.recommendation || fallback.recommendation),
                    engineMode: `gemini_ai:${data.model || 'vision'}`
                };
            }
        }
    } catch (_) {
        // 本機規則無縫接手
    }

    const clientObj = (window.clientsData || []).find(c => c.id === clientCode);
    const tenantId = clientObj?.tenantId || (window.currentTenantId && window.currentTenantId !== 'HQ' ? window.currentTenantId : 'B1');

    const record = {
        id: `UWMS-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 90 + 10)}`,
        tokenId: `Token_${clientCode}`,
        clientCode,
        tenantId,
        instrumentCode: inst.code,
        instrumentName: inst.name,
        measuredAt: new Date().toISOString(),
        phase,
        sourceType: imageOpts?.imageBase64 ? 'upload_image' : 'manual_or_csv',
        ...finalParsed
    };
    window.pendingNormalizedAssessment = record;

    const previewBox = document.getElementById('assessNormalizedPreview');
    if (previewBox) {
        const engineLabel = record.engineMode.startsWith('gemini_ai') ? '✨ Gemini Vision AI 轉譯' : '⚙️ UWMS 本機規則轉譯';
        previewBox.classList.remove('hidden');
        previewBox.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EAE4DC]">
                <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-extrabold text-xs text-[#3D3531]">${escapeHtml(record.clientCode)} × ${escapeHtml(record.instrumentName)}</span>
                    <span class="px-2 py-0.5 rounded-full bg-white border border-[#EAE4DC] text-[10px] font-bold text-[#684E8A]">${uwmsPhaseLabel(record.phase)}</span>
                    <span class="px-2 py-0.5 rounded-full bg-white border border-[#EAE4DC] text-[10px] font-bold text-[#2E7D32]">${engineLabel}</span>
                </div>
                <span class="text-xs font-black text-[#3D3531]">方向：${uwmsDirectionLabel(record.directionFlag)}</span>
            </div>
            <div class="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center pt-2">
                <div class="p-2 rounded-xl bg-white border border-[#EAE4DC]"><span class="block text-[10px] text-[#7C726A]">D1 放鬆力</span>${uwmsLightBadge(null, record.d1)}</div>
                <div class="p-2 rounded-xl bg-white border border-[#EAE4DC]"><span class="block text-[10px] text-[#7C726A]">D2 經絡循環</span>${uwmsLightBadge(null, record.d2)}</div>
                <div class="p-2 rounded-xl bg-white border border-[#EAE4DC]"><span class="block text-[10px] text-[#7C726A]">D3 活力續航</span>${uwmsLightBadge(null, record.d3)}</div>
                <div class="p-2 rounded-xl bg-white border border-[#EAE4DC]"><span class="block text-[10px] text-[#7C726A]">D4 情緒穩定</span>${uwmsLightBadge(null, record.d4)}</div>
                <div class="p-2 rounded-xl bg-white border border-[#EAE4DC]"><span class="block text-[10px] text-[#7C726A]">D5 專注覺察</span>${uwmsLightBadge(null, record.d5)}</div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#D1C2E3]"><span class="block text-[10px] font-bold text-[#684E8A]">D6 綜合</span>${uwmsLightBadge(record.overallLight, record.d6)}</div>
            </div>
            <p class="text-[11px] text-[#5A4F48] pt-2"><strong>標準化摘要：</strong>${escapeHtml(record.aiSummary)}</p>
            <p class="text-[11px] text-[#2E7D32] font-bold"><strong>身心靈建議：</strong>${escapeHtml(record.recommendation)}</p>
        `;
    }
    if (statusEl) statusEl.innerText = `完成轉譯（${record.engineMode.startsWith('gemini_ai') ? 'Gemini AI' : 'UWMS 本機規則'}），請確認後點擊「納入統一比對清單」。`;
    return record;
};

window.saveNormalizedAssessment = function() {
    const rec = window.pendingNormalizedAssessment;
    if (!rec) {
        window.showToast('請先執行「標準化轉譯」預覽結果！', 'warning');
        return false;
    }
    uwmsEnsureDefaults();
    window.UNIFIED_ASSESSMENTS.unshift(rec);
    window.pendingNormalizedAssessment = null;

    if (typeof window.crmCloudSaveAssessment === 'function') {
        window.crmCloudSaveAssessment(rec);
    }

    // 同步寫入個案時序歷程（供趨勢圖與 P-Value 檢定使用，零個資）
    const client = (window.clientsData || []).find(c => c.id === rec.clientCode);
    if (client && Array.isArray(client.timeline)) {
        const risk = Math.max(0, Math.min(100, 100 - rec.d6));
        client.timeline.push({
            date: rec.measuredAt.slice(5, 10).replace('-', '/'),
            source: `UWMS-${rec.instrumentCode}`,
            riskIndex: risk,
            note: `${rec.instrumentName} (${uwmsPhaseLabel(rec.phase)}) D6=${rec.d6} 分`
        });
    }

    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    if (window.CrmBus) {
        window.CrmBus.emit('assessments:changed', { id: rec.id, clientCode: rec.clientCode });
        window.CrmBus.emit('clients:changed', { source: 'assessments' });
    } else {
        window.renderUnifiedAssessmentsTable();
    }

    const previewBox = document.getElementById('assessNormalizedPreview');
    if (previewBox) previewBox.classList.add('hidden');
    window.showToast(`已將 ${rec.clientCode} 的【${rec.instrumentName}】納入 UWMS 統一比對清單！`, 'success');
    return true;
};

window.computeCrossInstrumentInsights = function(records) {
    const list = Array.isArray(records) ? records : [];
    const distinctInstruments = new Set(list.map(r => r.instrumentCode)).size;
    const byClient = new Map();
    list.forEach(r => {
        if (!byClient.has(r.clientCode)) byClient.set(r.clientCode, []);
        byClient.get(r.clientCode).push(r);
    });

    const rowFlags = new Map();
    let discrepancyCount = 0;
    const deltas = [];
    const domainLowCounts = { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 };

    byClient.forEach((recs, clientCode) => {
        const surveyHigh = recs.some(r => r.instrumentCode === 'SURVEY' && (r.d6 >= 70 || (r.d4 !== null && r.d4 >= 70)));
        const baselines = {};
        recs.forEach(r => {
            if (r.phase === 'baseline') baselines[r.instrumentCode] = r;
            ['d1', 'd2', 'd3', 'd4', 'd5'].forEach(k => {
                if (r[k] !== null && r[k] !== undefined && r[k] < 55) domainLowCounts[k]++;
            });
        });

        recs.forEach(r => {
            const flags = [];
            const isObj = r.instrumentCode !== 'SURVEY';
            if (isObj && surveyHigh && (r.d6 < 55 || (r.d1 !== null && r.d1 < 50) || (r.d2 !== null && r.d2 < 50))) {
                flags.push({ type: 'discrepancy', label: '⚡ 主客觀落差' });
                discrepancyCount++;
            }
            const lowDomainsHere = ['d1', 'd2', 'd3', 'd4', 'd5'].filter(k => r[k] !== null && r[k] !== undefined && r[k] < 55);
            const hasConsensus = lowDomainsHere.some(k => {
                const otherInst = new Set(recs.filter(o => o.instrumentCode !== r.instrumentCode && o[k] !== null && o[k] !== undefined && o[k] < 55).map(o => o.instrumentCode));
                return otherInst.size >= 1;
            });
            if (hasConsensus) {
                flags.push({ type: 'consensus', label: '🎯 跨儀器共識' });
            }
            if (r.phase === 'followup' && baselines[r.instrumentCode]) {
                const diff = r.d6 - baselines[r.instrumentCode].d6;
                deltas.push(diff);
                flags.push({ type: 'delta', label: `${diff >= 0 ? '📈' : '📉'} 較初測 ${diff >= 0 ? '+' : ''}${diff}` });
            }
            if (flags.length === 0) {
                flags.push({ type: 'normal', label: '✓ 已標準化' });
            }
            rowFlags.set(r.id, flags);
        });
    });

    const domainNames = { d1: 'D1 放鬆力', d2: 'D2 經絡循環', d3: 'D3 活力續航', d4: 'D4 情緒穩定', d5: 'D5 專注覺察' };
    const topLow = Object.entries(domainLowCounts).sort((a, b) => b[1] - a[1])[0];
    const avgDelta = deltas.length > 0 ? Math.round(deltas.reduce((a, b) => a + b, 0) / deltas.length) : null;

    return {
        totalCount: list.length,
        distinctInstruments,
        discrepancyCount,
        lowestDomainLabel: topLow && topLow[1] > 0 ? `${domainNames[topLow[0]]} (${topLow[1]} 次留意)` : '暫無明顯集中弱項',
        avgDelta,
        rowFlags
    };
};

window.renderUnifiedAssessmentsTable = function() {
    uwmsEnsureDefaults();
    window.renderInstrumentCatalogChips();
    window.syncAssessmentClientSelects();

    const tbody = document.getElementById('unifiedAssessmentTableBody');
    const summaryBox = document.getElementById('crossAnalysisSummaryBox');
    if (!tbody) return;

    const all = window.UNIFIED_ASSESSMENTS || [];
    const filterClient = document.getElementById('assessFilterClient')?.value || 'ALL';
    const filterInst = document.getElementById('assessFilterInstrument')?.value || 'ALL';
    const filterPhase = document.getElementById('assessFilterPhase')?.value || 'ALL';
    const filterLight = document.getElementById('assessFilterLight')?.value || 'ALL';

    const insightsAll = window.computeCrossInstrumentInsights(all);
    const filtered = all.filter(r => {
        if (filterClient !== 'ALL' && r.clientCode !== filterClient) return false;
        if (filterInst !== 'ALL' && r.instrumentCode !== filterInst) return false;
        if (filterPhase !== 'ALL' && r.phase !== filterPhase) return false;
        if (filterLight !== 'ALL' && r.overallLight !== filterLight) return false;
        return true;
    }).sort((a, b) => String(b.measuredAt || '').localeCompare(String(a.measuredAt || '')));

    if (summaryBox) {
        const deltaText = insightsAll.avgDelta === null ? '待複測' : `${insightsAll.avgDelta >= 0 ? '+' : ''}${insightsAll.avgDelta} 分`;
        summaryBox.innerHTML = `
            <div class="p-3.5 rounded-2xl bg-white border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">已標準化檢測筆數</span><div class="text-xl font-black text-[#3D3531] mt-0.5">${insightsAll.totalCount} 筆</div><span class="text-[10px] text-[#684E8A]">橫跨 ${insightsAll.distinctInstruments} 種檢測工具</span></div>
            <div class="p-3.5 rounded-2xl bg-white border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">⚡ 主客觀落差警報</span><div class="text-xl font-black text-[#C62828] mt-0.5">${insightsAll.discrepancyCount} 筆</div><span class="text-[10px] text-[#7C726A]">問卷綠燈但儀器偏低</span></div>
            <div class="p-3.5 rounded-2xl bg-white border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">🎯 跨儀器集中弱項</span><div class="text-sm font-black text-[#D99B4E] mt-1">${escapeHtml(insightsAll.lowestDomainLabel)}</div><span class="text-[10px] text-[#7C726A]">UWMS &lt; 55 分統計</span></div>
            <div class="p-3.5 rounded-2xl bg-white border border-[#EAE4DC]"><span class="text-[11px] font-bold text-[#8C827A] block">📈 平均複測改善 ΔD6</span><div class="text-xl font-black text-[#2E7D32] mt-0.5">${escapeHtml(deltaText)}</div><span class="text-[10px] text-[#2E7D32]">初測 vs 複測同儀器差</span></div>
        `;
    }

    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" class="py-8 text-center text-xs font-bold text-[#8C827A]">查無符合篩選條件的標準化檢測紀錄。</td></tr>';
        return;
    }

    const flagStyle = {
        discrepancy: 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]',
        consensus: 'bg-[#FFF8E1] text-[#B76E00] border-[#FFE082]',
        delta: 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]',
        normal: 'bg-[#FAF8F5] text-[#7C726A] border-[#EAE4DC]'
    };

    tbody.innerHTML = filtered.map(r => {
        const flags = insightsAll.rowFlags.get(r.id) || [];
        const dateStr = String(r.measuredAt || '').slice(5, 10).replace('-', '/');
        const flagsHtml = flags.map(f => `<span class="inline-block px-1.5 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap ${flagStyle[f.type] || flagStyle.normal}">${escapeHtml(f.label)}</span>`).join(' ');
        return `
            <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                <td class="py-3 px-3 whitespace-nowrap"><div class="font-mono text-xs font-bold text-[#5A4F48]">${escapeHtml(dateStr)}</div><span class="text-[10px] font-bold text-[#684E8A]">${uwmsPhaseLabel(r.phase)}</span></td>
                <td class="py-3 px-3 font-black text-xs text-[#3D3531] whitespace-nowrap">${escapeHtml(r.clientCode)}<div class="text-[10px] font-mono text-[#8C827A]">${escapeHtml(r.tokenId)}</div></td>
                <td class="py-3 px-3 whitespace-nowrap"><div class="text-xs font-extrabold text-[#3D3531]">${escapeHtml(r.instrumentName)}</div><span class="text-[10px] font-mono text-[#8C827A]">${escapeHtml(r.instrumentCode)}</span></td>
                <td class="py-3 px-2.5 text-center whitespace-nowrap">${uwmsLightBadge(null, r.d1)}</td>
                <td class="py-3 px-2.5 text-center whitespace-nowrap">${uwmsLightBadge(null, r.d2)}</td>
                <td class="py-3 px-2.5 text-center whitespace-nowrap">${uwmsLightBadge(null, r.d3)}</td>
                <td class="py-3 px-2.5 text-center whitespace-nowrap">${uwmsLightBadge(null, r.d4)}</td>
                <td class="py-3 px-2.5 text-center whitespace-nowrap">${uwmsLightBadge(null, r.d5)}</td>
                <td class="py-3 px-2.5 text-center whitespace-nowrap">${uwmsLightBadge(r.overallLight, r.d6)}<div class="text-[10px] font-bold text-[#7C726A] mt-0.5">${uwmsDirectionLabel(r.directionFlag)}</div></td>
                <td class="py-3 px-3"><div class="flex flex-wrap gap-1">${flagsHtml}</div></td>
                <td class="py-3 px-3 text-center whitespace-nowrap">
                    <div class="flex items-center justify-center gap-1">
                        <button type="button" onclick="openAssessmentRawModal('${escapeHtml(r.id)}')" class="px-2 py-1 bg-white border border-[#EAE4DC] hover:bg-[#F0EBE1] text-[#3D3531] text-[11px] font-bold rounded-lg cursor-pointer" title="檢視原始數據">🔍</button>
                        <button type="button" onclick="editUnifiedAssessment('${escapeHtml(r.id)}')" class="px-2 py-1 bg-white border border-[#EAE4DC] hover:bg-[#F5F0FA] text-[#684E8A] text-[11px] font-bold rounded-lg cursor-pointer" title="編輯修正誤填">✏️</button>
                        <button type="button" onclick="deleteUnifiedAssessment('${escapeHtml(r.id)}')" class="px-2 py-1 bg-white border border-[#FFCDD2] hover:bg-[#FFEBEE] text-[#C62828] text-[11px] font-bold rounded-lg cursor-pointer" title="刪除此筆紀錄">🗑️</button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
};

window.openAssessmentRawModal = function(recordId) {
    const rec = (window.UNIFIED_ASSESSMENTS || []).find(r => r.id === recordId);
    const modal = document.getElementById('assessmentRawModal');
    const body = document.getElementById('assessmentRawModalBody');
    if (!rec || !modal || !body) return;

    const metricsHtml = (rec.rawMetrics || []).map(m => `
        <tr class="border-b border-[#F0EBE1]">
            <td class="py-2 px-3 font-bold text-[#3D3531]">${escapeHtml(m.label)}</td>
            <td class="py-2 px-3 font-mono font-bold text-[#684E8A]">${escapeHtml(m.value)} ${escapeHtml(m.unit || '')}</td>
            <td class="py-2 px-3 text-[11px] font-bold text-[#5A4F48]">${escapeHtml(m.flag || '')}</td>
        </tr>
    `).join('');

    body.innerHTML = `
        <div class="space-y-3 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F0EBE1]">
                <div>
                    <div class="font-black text-sm text-[#3D3531]">${escapeHtml(rec.instrumentName)}</div>
                    <div class="text-[11px] text-[#7C726A] font-mono">${escapeHtml(rec.clientCode)} ｜ ${escapeHtml(rec.tokenId)} ｜ ${escapeHtml(String(rec.measuredAt || '').slice(0, 16).replace('T', ' '))}</div>
                </div>
                ${uwmsLightBadge(rec.overallLight, rec.d6)}
            </div>
            <div class="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] space-y-1">
                <p><strong>非醫療標準摘要：</strong>${escapeHtml(rec.aiSummary)}</p>
                <p class="text-[#2E7D32] font-bold"><strong>建議體驗對策：</strong>${escapeHtml(rec.recommendation)}</p>
            </div>
            <div class="table-scroll-smooth rounded-xl border border-[#EAE4DC]">
                <table class="w-full text-left border-collapse">
                    <thead><tr class="bg-[#FAF8F5] text-[11px] text-[#7C726A] border-b border-[#EAE4DC]"><th class="py-2 px-3">原始指標名稱</th><th class="py-2 px-3">數值 / 單位</th><th class="py-2 px-3">狀態標記</th></tr></thead>
                    <tbody>${metricsHtml || '<tr><td colspan="3" class="py-4 text-center text-[#8C827A]">無額外原始明細</td></tr>'}</tbody>
                </table>
            </div>
            <div class="flex flex-wrap gap-1.5">${(rec.tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-[#F5F0FA] text-[#684E8A] text-[10px] font-bold">${escapeHtml(t)}</span>`).join('')}</div>
        </div>
    `;
    modal.classList.remove('hidden');
    modal.setAttribute('style', 'display: flex !important;');
};

window.closeAssessmentRawModal = function() {
    const modal = document.getElementById('assessmentRawModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.editUnifiedAssessment = function(recordId) {
    const rec = (window.UNIFIED_ASSESSMENTS || []).find(r => r.id === recordId);
    const modal = document.getElementById('assessmentRawModal');
    const body = document.getElementById('assessmentRawModalBody');
    if (!rec || !modal || !body) return;

    body.innerHTML = `
        <div class="space-y-3 text-xs">
            <div class="pb-2 border-b border-[#F0EBE1]">
                <div class="font-black text-sm text-[#3D3531]">✏️ 編輯修正：${escapeHtml(rec.clientCode)} × ${escapeHtml(rec.instrumentName)}</div>
                <div class="text-[11px] text-[#7C726A] font-mono">${escapeHtml(rec.id)}（D6 與燈號會於儲存後自動重算）</div>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <label class="space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">階段</span>
                    <select id="editAssessPhase" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-2 py-1.5 font-bold">
                        <option value="baseline" ${rec.phase === 'baseline' ? 'selected' : ''}>初測</option>
                        <option value="followup" ${rec.phase === 'followup' ? 'selected' : ''}>複測</option>
                        <option value="single" ${rec.phase === 'single' ? 'selected' : ''}>單次</option>
                    </select>
                </label>
                <label class="space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">D1 放鬆力</span><input id="editAssessD1" type="number" min="0" max="100" value="${rec.d1 ?? ''}" placeholder="未測" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-2 py-1.5 font-bold"></label>
                <label class="space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">D2 經絡循環</span><input id="editAssessD2" type="number" min="0" max="100" value="${rec.d2 ?? ''}" placeholder="未測" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-2 py-1.5 font-bold"></label>
                <label class="space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">D3 活力續航</span><input id="editAssessD3" type="number" min="0" max="100" value="${rec.d3 ?? ''}" placeholder="未測" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-2 py-1.5 font-bold"></label>
                <label class="space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">D4 情緒穩定</span><input id="editAssessD4" type="number" min="0" max="100" value="${rec.d4 ?? ''}" placeholder="未測" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-2 py-1.5 font-bold"></label>
                <label class="space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">D5 專注覺察</span><input id="editAssessD5" type="number" min="0" max="100" value="${rec.d5 ?? ''}" placeholder="未測" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-2 py-1.5 font-bold"></label>
            </div>
            <label class="block space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">非醫療標準摘要</span><textarea id="editAssessSummary" rows="2" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl p-2">${escapeHtml(rec.aiSummary || '')}</textarea></label>
            <label class="block space-y-1"><span class="text-[10px] font-bold text-[#7C726A]">身心靈體驗建議</span><textarea id="editAssessRec" rows="2" class="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl p-2">${escapeHtml(rec.recommendation || '')}</textarea></label>
            <div class="flex justify-end gap-2 pt-2">
                <button type="button" onclick="closeAssessmentRawModal()" class="px-3 py-1.5 bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl font-bold text-[#7C726A] cursor-pointer">取消</button>
                <button type="button" onclick="saveEditedUnifiedAssessment('${escapeHtml(rec.id)}')" class="px-4 py-1.5 bg-[#2E7D32] text-white rounded-xl font-bold cursor-pointer">💾 儲存修正</button>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
    modal.setAttribute('style', 'display: flex !important;');
};

window.saveEditedUnifiedAssessment = function(recordId) {
    const rec = (window.UNIFIED_ASSESSMENTS || []).find(r => r.id === recordId);
    if (!rec) return false;
    const readOpt = (id) => {
        const raw = document.getElementById(id)?.value;
        return raw === '' || raw === null || raw === undefined ? null : uwmsClamp(raw);
    };
    rec.phase = document.getElementById('editAssessPhase')?.value || rec.phase;
    rec.d1 = readOpt('editAssessD1');
    rec.d2 = readOpt('editAssessD2');
    rec.d3 = readOpt('editAssessD3');
    rec.d4 = readOpt('editAssessD4');
    rec.d5 = readOpt('editAssessD5');
    const vals = [rec.d1, rec.d2, rec.d3, rec.d4, rec.d5].filter(v => v !== null);
    if (vals.length > 0) rec.d6 = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    rec.overallLight = uwmsLightFromScore(rec.d6);
    rec.aiSummary = uwmsSanitizeNonMedical(uwmsStripPii(document.getElementById('editAssessSummary')?.value || rec.aiSummary));
    rec.recommendation = uwmsSanitizeNonMedical(uwmsStripPii(document.getElementById('editAssessRec')?.value || rec.recommendation));

    if (typeof window.crmCloudSaveAssessment === 'function') window.crmCloudSaveAssessment(rec);
    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    if (window.CrmBus) window.CrmBus.emit('assessments:changed', { id: rec.id, edited: true });
    window.closeAssessmentRawModal();
    window.showToast(`已更新檢測紀錄 ${rec.id}（D6=${rec.d6} 分）！`, 'success');
    return true;
};

window.deleteUnifiedAssessment = function(recordId) {
    const before = (window.UNIFIED_ASSESSMENTS || []).length;
    window.UNIFIED_ASSESSMENTS = (window.UNIFIED_ASSESSMENTS || []).filter(r => r.id !== recordId);
    if (window.UNIFIED_ASSESSMENTS.length === before) return false;
    if (typeof window.crmCloudDeleteAssessment === 'function') window.crmCloudDeleteAssessment(recordId);
    if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
    if (window.CrmBus) window.CrmBus.emit('assessments:changed', { id: recordId, deleted: true });
    else window.renderUnifiedAssessmentsTable();
    window.showToast(`已刪除檢測紀錄 ${recordId}。`, 'info');
    return true;
};

window.buildUnifiedAssessmentsCsvData = function() {
    uwmsEnsureDefaults();
    const headers = [
        '紀錄編號', '檢測日期', '階段', '加密代碼Token', '個案代碼', '據點代碼',
        '儀器代碼', '儀器名稱', 'D1放鬆力', 'D2經絡循環', 'D3活力續航', 'D4情緒穩定', 'D5專注覺察',
        'D6綜合平衡', '綜合燈號', '能量方向', '非醫療標準摘要', '原始指標JSON'
    ];
    const lines = [headers.map(uwmsCsvCell).join(',')];
    (window.UNIFIED_ASSESSMENTS || []).forEach(r => {
        lines.push([
            r.id, String(r.measuredAt || '').slice(0, 10), r.phase, r.tokenId, r.clientCode, r.tenantId,
            r.instrumentCode, r.instrumentName, r.d1 ?? '', r.d2 ?? '', r.d3 ?? '', r.d4 ?? '', r.d5 ?? '',
            r.d6, r.overallLight, r.directionFlag, uwmsSanitizeNonMedical(uwmsStripPii(r.aiSummary)),
            JSON.stringify(r.rawMetrics || [])
        ].map(uwmsCsvCell).join(','));
    });
    return '\uFEFF' + lines.join('\r\n');
};

window.exportUnifiedAssessmentsCsv = function() {
    const csv = window.buildUnifiedAssessmentsCsvData();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uwms-unified-assessments-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出 UWMS 多儀器共通標準研究長表（零敏資 UTF-8 CSV）。', 'success');
};

window.exportUnifiedAssessmentsJson = function() {
    uwmsEnsureDefaults();
    const payload = {
        standard: 'UWMS-v1.0',
        exportedAt: new Date().toISOString(),
        catalog: window.INSTRUMENT_CATALOG,
        insights: (() => {
            const ins = window.computeCrossInstrumentInsights(window.UNIFIED_ASSESSMENTS);
            return {
                totalCount: ins.totalCount,
                distinctInstruments: ins.distinctInstruments,
                discrepancyCount: ins.discrepancyCount,
                lowestDomainLabel: ins.lowestDomainLabel,
                avgDelta: ins.avgDelta
            };
        })(),
        assessments: window.UNIFIED_ASSESSMENTS
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uwms-unified-assessments-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出 UWMS 多儀器交叉研究報告 (.json)。', 'success');
};

if (window.CrmBus) {
    window.CrmBus.on('tab:switched', (payload) => {
        if (payload && payload.tabId === 'assessments') window.renderUnifiedAssessmentsTable();
    });
    window.CrmBus.on('tenant:changed', () => {
        if (typeof window.renderUnifiedAssessmentsTable === 'function') window.renderUnifiedAssessmentsTable();
    });
    window.CrmBus.on('cloud:synced', () => {
        if (typeof window.renderUnifiedAssessmentsTable === 'function') window.renderUnifiedAssessmentsTable();
    });
    window.CrmBus.on('clients:changed', () => {
        if (typeof window.syncAssessmentClientSelects === 'function') window.syncAssessmentClientSelects();
    });
    window.CrmBus.on('assessments:changed', () => {
        if (typeof window.renderUnifiedAssessmentsTable === 'function') window.renderUnifiedAssessmentsTable();
    });
    window.CrmBus.on('survey:submitted', (p) => {
        if (!p || !p.clientId) return;
        uwmsEnsureDefaults();
        const score100 = p.reverseScore
            ? Math.max(0, Math.min(100, Math.round((Number(p.totalScore || 0) / 20) * 100)))
            : Math.max(0, Math.min(100, Math.round(100 - (Number(p.totalScore || 0) / 20) * 100)));
        const client = (window.clientsData || []).find(c => c.id === p.clientId);
        const rec = {
            id: `UWMS-SRV-${Date.now().toString(36).toUpperCase()}`,
            tokenId: `Token_${p.clientId}`,
            clientCode: p.clientId,
            tenantId: client?.tenantId || 'B1',
            instrumentCode: 'SURVEY',
            instrumentName: `主觀自評 (${uwmsSanitizeNonMedical(p.surveyTitle || p.surveyType || '問卷')})`,
            measuredAt: new Date().toISOString(),
            phase: p.reverseScore ? 'followup' : 'baseline',
            sourceType: 'survey',
            d1: p.surveyType === 'satisfaction' ? score100 : null,
            d2: null,
            d3: score100,
            d4: (p.surveyType === 'bsrs' || p.surveyType === 'eap') ? score100 : null,
            d5: p.reverseScore ? score100 : null,
            d6: score100,
            overallLight: uwmsLightFromScore(score100),
            directionFlag: score100 < 45 ? 'hypo' : 'balanced',
            rawMetrics: [
                { label: '問卷名稱', value: String(p.surveyTitle || p.surveyType || '問卷'), unit: '', flag: '📋 自評' },
                { label: '量表總分', value: String(p.totalScore ?? 0), unit: '/ 20 分', flag: score100 >= 70 ? '🟢 良好' : (score100 >= 45 ? '🟡 觀察' : '🔴 留意') }
            ],
            tags: ['#SURVEY', p.extraTag || '#主觀自評'].filter(Boolean),
            aiSummary: `客戶自評問卷已自動轉入 UWMS 共通標準（D6=${score100} 分），可與客觀儀器交叉比對。`,
            recommendation: score100 >= 70 ? '主觀狀態良好，建議持續追蹤。' : '建議搭配客觀儀器複測與溫和放鬆體驗。',
            engineMode: 'survey_bridge'
        };
        window.UNIFIED_ASSESSMENTS.unshift(rec);
        if (typeof window.crmCloudSaveAssessment === 'function') window.crmCloudSaveAssessment(rec);
        if (typeof window.saveAllToLocalStorage === 'function') window.saveAllToLocalStorage();
        window.renderUnifiedAssessmentsTable();
    });
}

window.CRM_MODULES = window.CRM_MODULES || {};
window.CRM_MODULES.assessments = true;
