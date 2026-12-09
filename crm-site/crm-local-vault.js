/* =========================================================================
   SITI V3.5 合作老師純本機零知識個資對照庫 (crm-local-vault.js)
   - 第 1 層實體隔離：所有真實姓名、電話、LINE 暱稱與私密備忘僅存於瀏覽器閉包記憶體 Map
   - 零網路外傳：絕不呼叫 fetch、絕不寫入 Supabase、絕不寫入 localStorage（關閉分頁即清空）
   - 支援 Google Sheets 私人範本與離線 CSV 雙軌匯入，並提供第 2 層去識別化 CSV 安全解析
   ========================================================================= */

(function (globalScope) {
    'use strict';

    const TEACHER_PRIVATE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1Jqjf1kGSy4moANeBYazr6egnzQLEG13rv_ODWAUwylA/edit';

    // 純閉包記憶體儲存：關閉分頁即自動銷毀，絕不落地 localStorage / 雲端
    const memoryMap = new Map();
    let vaultMeta = {
        uniqueCount: 0,
        fileName: '',
        loadedAt: null
    };

    function parseCsvRows(csvText) {
        const clean = String(csvText || '').replace(/^\uFEFF/, '');
        const rows = [];
        let currentRow = [];
        let currentField = '';
        let inQuotes = false;

        for (let i = 0; i < clean.length; i++) {
            const ch = clean[i];
            const next = clean[i + 1];

            if (inQuotes) {
                if (ch === '"' && next === '"') {
                    currentField += '"';
                    i++;
                } else if (ch === '"') {
                    inQuotes = false;
                } else {
                    currentField += ch;
                }
            } else {
                if (ch === '"') {
                    inQuotes = true;
                } else if (ch === ',') {
                    currentRow.push(currentField.trim());
                    currentField = '';
                } else if (ch === '\r' && next === '\n') {
                    currentRow.push(currentField.trim());
                    if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
                    currentRow = [];
                    currentField = '';
                    i++;
                } else if (ch === '\n' || ch === '\r') {
                    currentRow.push(currentField.trim());
                    if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
                    currentRow = [];
                    currentField = '';
                } else {
                    currentField += ch;
                }
            }
        }

        if (currentField !== '' || currentRow.length > 0) {
            currentRow.push(currentField.trim());
            if (currentRow.some(cell => cell !== '')) rows.push(currentRow);
        }

        return rows;
    }

    function findColIndex(headers, candidates) {
        return headers.findIndex(h => candidates.some(c => h === c || h.includes(c)));
    }

    function computeFallbackToken(tenantId, clientCode) {
        const code = String(clientCode || '').trim();
        if (!code) return '';
        if (/^token_/i.test(code)) return code;
        if (/^c\d+/i.test(code)) return `Token_${code.toUpperCase()}`;
        const t = String(tenantId || 'B1').trim() || 'B1';
        const padded = /^\d+$/.test(code) ? code.padStart(3, '0') : code;
        return `Token_${t}_${padded}`;
    }

    function deriveClientCode(tokenId, explicitCode) {
        const code = String(explicitCode || '').trim();
        if (code) return code;
        const tok = String(tokenId || '').trim();
        if (!tok) return '';
        return tok.replace(/^token_/i, '');
    }

    function parsePrivateSheetCsv(csvText) {
        const rows = parseCsvRows(csvText);
        if (rows.length < 2) {
            return { count: 0, records: [], skipped: 0 };
        }

        const headers = rows[0].map(h => String(h || '').trim().toLowerCase());
        const idxToken = findColIndex(headers, ['user_token', 'token_id', 'token', '去識別化代碼', '加密代碼']);
        const idxTenant = findColIndex(headers, ['所屬據點代碼', 'tenant_id', '據點代碼', 'tenant']);
        const idxCode = findColIndex(headers, ['流水編號', 'client_code', '個案編號', '編號']);
        const idxName = findColIndex(headers, ['真實姓名', 'real_name', '姓名', 'name']);
        const idxPhone = findColIndex(headers, ['聯絡電話', 'phone', '電話', 'mobile']);
        const idxLine = findColIndex(headers, ['line暱稱', 'line_name', 'line', 'line名稱']);
        const idxNotes = findColIndex(headers, ['老師私密關懷備忘', 'private_notes', '私密備忘', '備忘', 'notes']);

        const records = [];
        let skipped = 0;

        for (let r = 1; r < rows.length; r++) {
            const cols = rows[r];
            const tenantId = (idxTenant >= 0 ? cols[idxTenant] : '') || 'B1';
            const rawCode = idxCode >= 0 ? (cols[idxCode] || '') : '';
            let tokenId = idxToken >= 0 ? (cols[idxToken] || '').trim() : '';
            if (!tokenId && rawCode) {
                tokenId = computeFallbackToken(tenantId, rawCode);
            }
            const clientCode = deriveClientCode(tokenId, rawCode);
            const realName = idxName >= 0 ? (cols[idxName] || '').trim() : '';
            const phone = idxPhone >= 0 ? (cols[idxPhone] || '').trim() : '';
            const lineName = idxLine >= 0 ? (cols[idxLine] || '').trim() : '';
            const privateNotes = idxNotes >= 0 ? (cols[idxNotes] || '').trim() : '';

            if (!tokenId && !clientCode) {
                skipped++;
                continue;
            }
            if (!realName && !phone && !lineName && !privateNotes) {
                skipped++;
                continue;
            }

            records.push({
                tokenId: tokenId || `Token_${clientCode}`,
                clientCode: clientCode || tokenId.replace(/^token_/i, ''),
                tenantId,
                realName,
                phone,
                lineName,
                privateNotes
            });
        }

        return {
            count: records.length,
            records,
            skipped
        };
    }

    function loadFromCsvText(csvText, fileName) {
        const parsed = parsePrivateSheetCsv(csvText);
        memoryMap.clear();

        parsed.records.forEach(rec => {
            const tokKey = String(rec.tokenId || '').trim().toLowerCase();
            const codeKey = String(rec.clientCode || '').trim().toLowerCase();
            if (tokKey) memoryMap.set(tokKey, rec);
            if (codeKey) memoryMap.set(codeKey, rec);
            if (codeKey && !codeKey.startsWith('token_')) {
                memoryMap.set(`token_${codeKey}`, rec);
            }
        });

        vaultMeta = {
            uniqueCount: parsed.count,
            fileName: String(fileName || 'teacher-private.csv'),
            loadedAt: parsed.count > 0 ? new Date().toISOString() : null
        };

        return {
            mounted: vaultMeta.uniqueCount > 0,
            count: vaultMeta.uniqueCount,
            skipped: parsed.skipped,
            fileName: vaultMeta.fileName,
            loadedAt: vaultMeta.loadedAt,
            sheetTemplateUrl: TEACHER_PRIVATE_SHEET_URL
        };
    }

    function getIdentity(tokenId, clientId) {
        const candidates = [];
        const rawTok = String(tokenId || '').trim().toLowerCase();
        const rawClient = String(clientId || '').trim().toLowerCase();
        if (rawTok) {
            candidates.push(rawTok);
            candidates.push(rawTok.replace(/^token_/, ''));
        }
        if (rawClient) {
            candidates.push(rawClient);
            candidates.push(`token_${rawClient}`);
            candidates.push(rawClient.replace(/^token_/, ''));
        }

        for (let i = 0; i < candidates.length; i++) {
            const hit = memoryMap.get(candidates[i]);
            if (hit) {
                return {
                    tokenId: hit.tokenId,
                    clientCode: hit.clientCode,
                    tenantId: hit.tenantId,
                    realName: hit.realName,
                    phone: hit.phone,
                    lineName: hit.lineName,
                    privateNotes: hit.privateNotes
                };
            }
        }
        return null;
    }

    function getStats() {
        return {
            mounted: vaultMeta.uniqueCount > 0,
            count: vaultMeta.uniqueCount,
            fileName: vaultMeta.fileName,
            loadedAt: vaultMeta.loadedAt,
            sheetTemplateUrl: TEACHER_PRIVATE_SHEET_URL
        };
    }

    function clearVault() {
        memoryMap.clear();
        vaultMeta = {
            uniqueCount: 0,
            fileName: '',
            loadedAt: null
        };
        return getStats();
    }

    function normalizeLightField(val, fallbackEmoji, labelPrefix) {
        const s = String(val || '').trim();
        if (!s) return `${fallbackEmoji} ${labelPrefix}`;
        if (s.includes('🔴') || /red|紅/i.test(s)) return `🔴 ${labelPrefix.replace('綠', '紅').replace('黃', '紅')}`;
        if (s.includes('🟡') || /yellow|黃/i.test(s)) return `🟡 ${labelPrefix.replace('綠', '黃').replace('紅', '黃')}`;
        return `🟢 ${labelPrefix.replace('黃', '綠').replace('紅', '綠')}`;
    }

    function parseFiveDrives(raw) {
        const defaults = { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
        const parts = String(raw || '').split(/[/,，\s]+/).map(n => parseInt(n, 10)).filter(n => !Number.isNaN(n));
        if (parts.length < 5) return defaults;
        const clamp = (v) => Math.max(0, Math.min(100, v));
        return {
            health: clamp(parts[0]),
            wealth: clamp(parts[1]),
            love: clamp(parts[2]),
            family: clamp(parts[3]),
            work: clamp(parts[4])
        };
    }

    /**
     * 解析第 2 層去識別化同步 CSV：強制忽略所有姓名、電話、LINE、備忘欄位
     */
    function parseDeidentifiedSyncCsv(csvText) {
        const rows = parseCsvRows(csvText);
        if (rows.length < 2) return [];

        const headers = rows[0].map(h => String(h || '').trim().toLowerCase());
        const idxToken = findColIndex(headers, ['user_token', 'token_id', '去識別化代碼']);
        const idxTenant = findColIndex(headers, ['tenant_id', '所屬據點代碼', '據點代碼']);
        const idxCode = findColIndex(headers, ['client_code', '流水編號', '個案編號']);
        const idxGender = findColIndex(headers, ['gender', '生理性別', '性別']);
        const idxAge = findColIndex(headers, ['age_group', '年齡區間', '年齡']);
        const idxRegion = findColIndex(headers, ['region', '生活區域', '區域']);
        const idxBody = findColIndex(headers, ['body_light', '身平衡燈號', '身燈號']);
        const idxMind = findColIndex(headers, ['mind_light', '心平衡燈號', '心燈號']);
        const idxTags = findColIndex(headers, ['soft_tags', '身心靈軟標籤', '軟標籤', 'tags']);
        const idxDrives = findColIndex(headers, ['five_drives', '五驅動自評', '五驅動']);
        const idxConsent = findColIndex(headers, ['consent_accepted', '個資授權同意', '授權同意']);

        const profiles = [];
        for (let r = 1; r < rows.length; r++) {
            const cols = rows[r];
            const tenantId = (idxTenant >= 0 ? cols[idxTenant] : '') || 'B1';
            const rawCode = idxCode >= 0 ? (cols[idxCode] || '') : '';
            let tokenId = idxToken >= 0 ? (cols[idxToken] || '').trim() : '';
            if (!tokenId && rawCode) {
                tokenId = computeFallbackToken(tenantId, rawCode);
            }
            const clientCode = deriveClientCode(tokenId, rawCode);
            if (!tokenId && !clientCode) continue;

            const rawTags = idxTags >= 0 ? (cols[idxTags] || '') : '';
            const tags = rawTags
                .split(/[|,，、;；]/)
                .map(t => String(t || '').trim())
                .filter(Boolean)
                .map(t => (t.startsWith('#') ? t : `#${t}`));

            const consentRaw = idxConsent >= 0 ? String(cols[idxConsent] || '') : '已簽署同意';
            const consentAccepted = !/false|0|否|未/i.test(consentRaw);

            // 刻意僅建構去識別化欄位物件，絕不納入真實姓名／電話／LINE／備忘
            profiles.push({
                tokenId: tokenId || `Token_${clientCode}`,
                clientCode: clientCode || tokenId.replace(/^token_/i, ''),
                tenantId,
                gender: (idxGender >= 0 ? cols[idxGender] : '') || '女',
                ageGroup: (idxAge >= 0 ? cols[idxAge] : '') || '40~60歲',
                region: (idxRegion >= 0 ? cols[idxRegion] : '') || '大安',
                bodyLight: normalizeLightField(idxBody >= 0 ? cols[idxBody] : '', '🟡', '身:黃'),
                mindLight: normalizeLightField(idxMind >= 0 ? cols[idxMind] : '', '🟢', '心:綠'),
                tags: tags.length ? tags : ['#身心靈保養'],
                radar: parseFiveDrives(idxDrives >= 0 ? cols[idxDrives] : ''),
                consentAccepted
            });
        }

        return profiles;
    }

    function buildTeacherPrivateCsvTemplate() {
        const headers = [
            'user_token',
            '所屬據點代碼',
            '流水編號',
            '真實姓名(絕不上傳中台)',
            '聯絡電話(絕不上傳中台)',
            'LINE暱稱(絕不上傳中台)',
            '生理性別',
            '年齡區間',
            '生活區域',
            '身平衡燈號',
            '心平衡燈號',
            '身心靈軟標籤與興趣(以|分隔)',
            '五驅動自評(健康/財富/愛情/家庭/工作)',
            '個資授權同意',
            '老師私密關懷備忘(絕不上傳中台)'
        ];
        const rows = [
            [
                'Token_C001', 'B1', 'C001', '林雅惠（示範）', '0912-345-601', '雅惠 Grace',
                '女', '40~60歲', '大安', '🔴 身:紅', '🟡 心:黃',
                '夜眠淺眠|心緒緊繃|久坐僵硬|音頻靜心', '45/60/70/65/35', '已簽署同意',
                '偏好晚間聯繫，近期工作步調緊湊；已啟動外部專業與1966關懷資源說明'
            ],
            [
                'Token_C002', 'B1', 'C002', '陳志明（示範）', '0928-112-602', '志明 Ben',
                '男', '40~60歲', '信義', '🟡 身:黃', '🟢 心:綠',
                '久坐僵硬|作息偏晚|手盤音頻', '62/55/75/70/48', '已簽署同意',
                '喜歡 432Hz 手盤與肩頸伸展，週四晚間方便參加體驗課'
            ],
            [
                'Token_C003', 'B1', 'C003', '王美玲（示範）', '0933-887-603', '美玲 Lily',
                '女', '60歲以上', '中正', '🟢 身:綠', '🟢 心:綠',
                '規律運動|花草茶席|園藝綠療', '88/75/82/85/78', '已簽署同意',
                '社區花草茶席熟客，樂於參與時間銀行互助與同儕陪伴'
            ]
        ];
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const lines = [headers.map(escapeCsv).join(',')];
        rows.forEach(r => lines.push(r.map(escapeCsv).join(',')));
        return '\uFEFF' + lines.join('\r\n');
    }

    /**
     * 偵測文字中是否誤填台灣手機、市話、電子信箱或身分證字號（防呆攔截用）
     */
    function detectAccidentalPiiInText(text) {
        const s = String(text || '');
        const reasons = [];
        if (/(?:^|[^\d])09\d{2}[-\s]?\d{3}[-\s]?\d{3}(?:[^\d]|$)/.test(s)) {
            reasons.push('疑似台灣手機號碼');
        }
        if (/(?:^|[^\d])0[2-8][-\s]?\d{3,4}[-\s]?\d{4}(?:[^\d]|$)/.test(s)) {
            reasons.push('疑似市話號碼');
        }
        if (/[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/.test(s)) {
            reasons.push('疑似電子信箱 Email');
        }
        if (/(?:^|[^A-Za-z0-9])[A-Za-z][12]\d{8}(?:[^A-Za-z0-9]|$)/.test(s)) {
            reasons.push('疑似身分證字號');
        }
        return {
            hasPii: reasons.length > 0,
            reasons
        };
    }

    /**
     * 預覽與診斷第 1 層老師私有 CSV（不寫入記憶體，確認後再掛載）
     */
    function inspectPrivateCsv(csvText) {
        const rows = parseCsvRows(csvText);
        if (rows.length < 2) {
            return {
                ok: false,
                totalRows: 0,
                validCount: 0,
                skippedCount: 0,
                detectedColumns: { token: false, tenant: false, code: false, realName: false, phone: false, lineName: false, privateNotes: false },
                missingColumns: ['標題列或資料列不足（需至少 1 列標題與 1 列資料）'],
                warnings: [],
                previewRows: []
            };
        }

        const headers = rows[0].map(h => String(h || '').trim().toLowerCase());
        const detectedColumns = {
            token: findColIndex(headers, ['user_token', 'token_id', 'token', '去識別化代碼', '加密代碼']) >= 0,
            tenant: findColIndex(headers, ['所屬據點代碼', 'tenant_id', '據點代碼', 'tenant']) >= 0,
            code: findColIndex(headers, ['流水編號', 'client_code', '個案編號', '編號']) >= 0,
            realName: findColIndex(headers, ['真實姓名', 'real_name', '姓名', 'name']) >= 0,
            phone: findColIndex(headers, ['聯絡電話', 'phone', '電話', 'mobile']) >= 0,
            lineName: findColIndex(headers, ['line暱稱', 'line_name', 'line', 'line名稱']) >= 0,
            privateNotes: findColIndex(headers, ['老師私密關懷備忘', 'private_notes', '私密備忘', '備忘', 'notes']) >= 0
        };

        const missingColumns = [];
        if (!detectedColumns.token && !detectedColumns.code) {
            missingColumns.push('user_token 或 流水編號');
        }
        if (!detectedColumns.realName && !detectedColumns.phone) {
            missingColumns.push('真實姓名 或 聯絡電話');
        }

        const warnings = [];
        if (!detectedColumns.tenant) warnings.push('未偵測到「所屬據點代碼」，將預設使用 B1');
        if (!detectedColumns.lineName) warnings.push('未偵測到「LINE暱稱」欄位（選填，不影響掛載）');

        const parsed = parsePrivateSheetCsv(csvText);
        if (parsed.skipped > 0) {
            warnings.push(`有 ${parsed.skipped} 列因缺少編號或姓名/電話已略過`);
        }

        return {
            ok: missingColumns.length === 0 && parsed.count > 0,
            totalRows: rows.length - 1,
            validCount: parsed.count,
            skippedCount: parsed.skipped,
            detectedColumns,
            missingColumns,
            warnings,
            previewRows: parsed.records.slice(0, 3)
        };
    }

    /**
     * 預覽與診斷第 2 層去識別化同步 CSV，明確列出會被剝除的個資欄位
     */
    function inspectDeidentifiedCsv(csvText) {
        const rows = parseCsvRows(csvText);
        if (rows.length < 2) {
            return {
                ok: false,
                totalRows: 0,
                validCount: 0,
                strippedPiiColumns: [],
                missingColumns: ['標題列或資料列不足（需至少 1 列標題與 1 列資料）'],
                previewRows: []
            };
        }

        const rawHeaders = rows[0].map(h => String(h || '').trim());
        const lowerHeaders = rawHeaders.map(h => h.toLowerCase());
        const hasId = findColIndex(lowerHeaders, ['user_token', 'token_id', '去識別化代碼', 'client_code', '流水編號', '個案編號']) >= 0;
        const missingColumns = hasId ? [] : ['user_token（或 client_code / 流水編號）'];

        const piiColumnPatterns = ['真實姓名', 'real_name', '姓名', '聯絡電話', 'phone', '電話', 'mobile', 'line暱稱', 'line_name', '私密', 'private_notes', '備忘'];
        const strippedPiiColumns = rawHeaders.filter(h => {
            const lh = h.toLowerCase();
            return piiColumnPatterns.some(p => lh.includes(p));
        });

        const profiles = parseDeidentifiedSyncCsv(csvText);
        return {
            ok: missingColumns.length === 0 && profiles.length > 0,
            totalRows: rows.length - 1,
            validCount: profiles.length,
            strippedPiiColumns,
            missingColumns,
            previewRows: profiles.slice(0, 3)
        };
    }

    function downloadTeacherPrivateCsvTemplate() {
        const csvContent = buildTeacherPrivateCsvTemplate();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'source31-teacher-private-crm-template.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
    }

    const exported = {
        TEACHER_PRIVATE_SHEET_URL,
        parseCsvRows,
        parsePrivateSheetCsv,
        loadFromCsvText,
        getIdentity,
        getStats,
        clearVault,
        parseDeidentifiedSyncCsv,
        inspectPrivateCsv,
        inspectDeidentifiedCsv,
        detectAccidentalPiiInText,
        buildTeacherPrivateCsvTemplate,
        downloadTeacherPrivateCsvTemplate
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = exported;
    }
    if (globalScope) {
        globalScope.CrmLocalVault = exported;
    }
})(typeof window !== 'undefined' ? window : globalThis);
