// 🧩 CRM 本機零知識庫、操作指南與開張精靈模組 (modules/crm-ops-vault.js)
// ===== 合作老師本機零知識對照庫 (Local Zero-Knowledge Vault) 控制器 =====
window.updateLocalVaultUiState = function() {
    const pill = document.getElementById('localVaultStatusPill');
    const summary = document.getElementById('localVaultSummary');
    const stats = window.CrmLocalVault?.getStats?.() || { mounted: false, count: 0, fileName: '', loadedAt: null };

    if (pill) {
        if (stats.mounted) {
            pill.innerText = `已掛載 ${stats.count} 筆`;
            pill.className = 'px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20]';
        } else {
            pill.innerText = '未掛載';
            pill.className = 'px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-white border border-[#EAE4DC] text-[#8C827A]';
        }
    }

    if (summary) {
        if (stats.mounted) {
            summary.innerText = `🟢 本機已掛載 ${stats.count} 筆真實對照（${stats.fileName}，僅存記憶體）`;
            summary.className = 'text-[11px] font-bold text-[#1B5E20]';
        } else {
            summary.innerText = '尚未掛載任何本機對照檔';
            summary.className = 'text-[11px] font-bold text-[#8C827A]';
        }
    }
};

window.openLocalVaultModal = function() {
    window.updateLocalVaultUiState();
    const modal = document.getElementById('localVaultModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeLocalVaultModal = function() {
    const modal = document.getElementById('localVaultModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.downloadTeacherPrivateCrmTemplate = function() {
    if (!window.CrmLocalVault || typeof window.CrmLocalVault.downloadTeacherPrivateCsvTemplate !== 'function') {
        window.showToast('本機對照模組尚未載入，請重新整理頁面。', 'error');
        return;
    }
    window.CrmLocalVault.downloadTeacherPrivateCsvTemplate();
    window.showToast('已下載「合作老師第 1 層私有 CRM 範本 CSV」，可離線以 Excel 或私人 Google Sheets 編輯！', 'success');
};

window.pendingLocalVaultUpload = null;
window.pendingDeidentifiedUpload = null;

window.cancelPendingLocalVaultPreview = function() {
    window.pendingLocalVaultUpload = null;
    const box = document.getElementById('localVaultPreviewBox');
    if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
    }
};

window.cancelPendingDeidentifiedPreview = function() {
    window.pendingDeidentifiedUpload = null;
    const box = document.getElementById('deidentifiedPreviewBox');
    if (box) {
        box.classList.add('hidden');
        box.innerHTML = '';
    }
};

window.confirmPendingLocalVaultLoad = function() {
    if (!window.pendingLocalVaultUpload) return;
    const { text, fileName } = window.pendingLocalVaultUpload;
    const stats = window.CrmLocalVault.loadFromCsvText(text, fileName);
    window.cancelPendingLocalVaultPreview();
    window.updateLocalVaultUiState();
    window.renderClientTable();
    if (window.currentDetailClientId) {
        const modal = document.getElementById('clientDetailModal');
        if (modal && !modal.classList.contains('hidden')) {
            window.openClientDetailModal(window.currentDetailClientId);
        }
    }
    if (stats.count > 0) {
        window.showToast(`已於本機記憶體掛載 ${stats.count} 筆私有對照（0 位元組上傳雲端）！`, 'success');
    } else {
        window.showToast('未讀取到有效對照列，請確認 CSV 含有 user_token／流水編號與真實姓名或電話欄位。', 'warning');
    }
};

window.handleLocalVaultFileSelect = function(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = String(reader.result || '');
            const diag = window.CrmLocalVault?.inspectPrivateCsv?.(text);
            const box = document.getElementById('localVaultPreviewBox');
            if (!diag || !box) {
                window.pendingLocalVaultUpload = { text, fileName: file.name };
                window.confirmPendingLocalVaultLoad();
                return;
            }
            window.pendingLocalVaultUpload = diag.ok ? { text, fileName: file.name } : null;
            const colPills = [
                ['代碼/Token', diag.detectedColumns.token || diag.detectedColumns.code],
                ['真實姓名', diag.detectedColumns.realName],
                ['聯絡電話', diag.detectedColumns.phone],
                ['LINE暱稱', diag.detectedColumns.lineName],
                ['私密備忘', diag.detectedColumns.privateNotes]
            ].map(([label, ok]) => `<span class="px-2 py-0.5 rounded text-[10px] font-bold border ${ok ? 'bg-[#E8F5E9] border-[#C8E6C9] text-[#1B5E20]' : 'bg-[#FAF8F5] border-[#EAE4DC] text-[#8C827A]'}">${ok ? '✓' : '—'} ${label}</span>`).join(' ');

            const previewHtml = diag.previewRows.map(r => `
                <tr class="border-t border-[#F0EBE1] text-[11px]">
                    <td class="py-1.5 px-2 font-mono font-bold text-[#8C76A6]">${escapeHtml(r.tokenId)}</td>
                    <td class="py-1.5 px-2 font-bold text-[#1B5E20]">${escapeHtml(r.realName || '—')}</td>
                    <td class="py-1.5 px-2 text-[#3D3531]">${escapeHtml(r.phone || '—')}</td>
                    <td class="py-1.5 px-2 text-[#7C726A] truncate max-w-[160px]">${escapeHtml(r.lineName || '—')}</td>
                </tr>
            `).join('');

            box.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-extrabold text-[#3D3531]">🔍 檔案格式預覽：${escapeHtml(file.name)}（共 ${diag.totalRows} 列，可掛載 ${diag.validCount} 筆）</span>
                    <div class="flex flex-wrap gap-1">${colPills}</div>
                </div>
                ${diag.missingColumns.length ? `<div class="p-2 rounded-lg bg-[#FFEBEE] text-[#C62828] text-[11px] font-bold">❌ 缺少必要欄位：${escapeHtml(diag.missingColumns.join('、'))}。請確認選擇「01_私有客戶名冊」匯出的 CSV。</div>` : ''}
                ${diag.warnings.length ? `<div class="text-[11px] text-[#E65100] font-semibold">💡 ${escapeHtml(diag.warnings.join('；'))}</div>` : ''}
                ${diag.previewRows.length ? `
                    <div class="overflow-x-auto rounded-lg border border-[#F0EBE1]">
                        <table class="w-full text-left border-collapse">
                            <thead><tr class="bg-[#FAF8F5] text-[10px] text-[#7C726A] font-extrabold"><th class="py-1 px-2">Token</th><th class="py-1 px-2">真實姓名</th><th class="py-1 px-2">電話</th><th class="py-1 px-2">LINE</th></tr></thead>
                            <tbody>${previewHtml}</tbody>
                        </table>
                    </div>
                ` : ''}
                <div class="flex justify-end gap-2 pt-1">
                    <button type="button" onclick="cancelPendingLocalVaultPreview()" class="px-3 py-1.5 rounded-lg border border-[#EAE4DC] bg-white text-[#7C726A] font-bold text-[11px] cursor-pointer">取消</button>
                    ${diag.ok ? `<button type="button" onclick="confirmPendingLocalVaultLoad()" class="px-3.5 py-1.5 rounded-lg bg-[#2E7D32] text-white font-bold text-[11px] cursor-pointer">✅ 確認掛載 ${diag.validCount} 筆至本機記憶體</button>` : ''}
                </div>
            `;
            box.classList.remove('hidden');
        } catch (err) {
            window.showToast(`讀取本機對照 CSV 失敗：${err.message || err}`, 'error');
        } finally {
            if (event?.target) event.target.value = '';
        }
    };
    reader.readAsText(file, 'utf-8');
};

window.handleClearLocalVault = function() {
    if (window.CrmLocalVault && typeof window.CrmLocalVault.clearVault === 'function') {
        window.CrmLocalVault.clearVault();
    }
    window.cancelPendingLocalVaultPreview();
    window.updateLocalVaultUiState();
    window.renderClientTable();
    if (window.currentDetailClientId) {
        const modal = document.getElementById('clientDetailModal');
        if (modal && !modal.classList.contains('hidden')) {
            window.openClientDetailModal(window.currentDetailClientId);
        }
    }
    window.showToast('已清除瀏覽器記憶體中的老師私有對照表。', 'info');
};

window.confirmPendingDeidentifiedSync = function() {
    if (!window.pendingDeidentifiedUpload) return;
    const { profiles } = window.pendingDeidentifiedUpload;
    window.cancelPendingDeidentifiedPreview();
    if (!profiles || !profiles.length) return;

    if (!Array.isArray(window.clientsData)) window.clientsData = [];
    let added = 0;
    let updated = 0;

    profiles.forEach(p => {
        const existing = window.clientsData.find(c =>
            c.tokenId === p.tokenId || c.id === p.clientCode
        );
        if (existing) {
            existing.tenantId = p.tenantId || existing.tenantId;
            existing.gender = p.gender || existing.gender;
            existing.ageGroup = p.ageGroup || existing.ageGroup;
            existing.region = p.region || existing.region;
            existing.bodyLight = p.bodyLight || existing.bodyLight;
            existing.mindLight = p.mindLight || existing.mindLight;
            existing.tags = p.tags.length ? p.tags : existing.tags;
            existing.radar = p.radar || existing.radar;
            existing.isRedLocked = `${existing.bodyLight} ${existing.mindLight}`.includes('🔴');
            if (typeof rebuildClientPrescription === 'function') rebuildClientPrescription(existing);
            if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(existing);
            updated++;
        } else {
            const isRed = `${p.bodyLight} ${p.mindLight}`.includes('🔴');
            const tenantObj = (window.TENANTS_DATABASE || []).find(t => t.id === p.tenantId);
            const newClient = {
                id: p.clientCode,
                tokenId: p.tokenId,
                tenantId: p.tenantId,
                tenantName: tenantObj ? `${tenantObj.id} ${tenantObj.name.replace(/據點|中心/g, '').slice(0, 3)}` : p.tenantId,
                gender: p.gender,
                ageGroup: p.ageGroup,
                region: p.region,
                bodyLight: p.bodyLight,
                mindLight: p.mindLight,
                isRedLocked: isRed,
                tags: p.tags,
                radar: p.radar,
                history: '由第 2 層去識別化 CSV 匯入（已強制剝除所有真實個資）',
                consentAccepted: p.consentAccepted,
                consentVersion: 'v3.5-2026',
                timeline: [
                    {
                        date: `${String(new Date().getMonth() + 1).padStart(2, '0')}/${String(new Date().getDate()).padStart(2, '0')}`,
                        source: '第 2 層去識別匯入',
                        riskIndex: isRed ? 82 : (p.bodyLight.includes('🟡') ? 54 : 26),
                        nervousness: 45,
                        sadness: 30,
                        anger: 20,
                        bodyLevel: p.bodyLight.includes('🔴') ? 'red' : (p.bodyLight.includes('🟡') ? 'yellow' : 'green'),
                        mindLevel: p.mindLight.includes('🔴') ? 'red' : (p.mindLight.includes('🟡') ? 'yellow' : 'green'),
                        note: '去識別化軟標籤匯入',
                        recommendedAction: '身心靈平衡追蹤'
                    }
                ]
            };
            if (typeof rebuildClientPrescription === 'function') rebuildClientPrescription(newClient);
            window.clientsData.push(newClient);
            if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(newClient);
            added++;
        }
    });

    window.saveAllToLocalStorage();
    window.syncAllClientSelects();
    window.renderClientTable();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderAnalyticsView();
    window.showToast(`已完成第 2 層去識別化匯入：新增 ${added} 筆、更新 ${updated} 筆（已強制過濾真實個資）。`, 'success');
};

window.handleDeidentifiedSyncFileSelect = function(event) {
    const file = event?.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            const text = String(reader.result || '');
            const profiles = window.CrmLocalVault?.parseDeidentifiedSyncCsv?.(text) || [];
            const diag = window.CrmLocalVault?.inspectDeidentifiedCsv?.(text);
            const box = document.getElementById('deidentifiedPreviewBox');
            if (!diag || !box) {
                if (!profiles.length) {
                    window.showToast('未偵測到可匯入的去識別化資料列，請確認使用第 2 層去識別化分頁匯出 CSV。', 'warning');
                    return;
                }
                window.pendingDeidentifiedUpload = { profiles, fileName: file.name };
                window.confirmPendingDeidentifiedSync();
                return;
            }
            window.pendingDeidentifiedUpload = diag.ok ? { profiles, fileName: file.name } : null;
            const strippedNotice = diag.strippedPiiColumns.length
                ? `<div class="p-2 rounded-lg bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] text-[11px] font-bold">🛡️ 已自動偵測並強制剝除個資欄位：${escapeHtml(diag.strippedPiiColumns.join('、'))}（絕不進入中台）</div>`
                : `<div class="text-[11px] text-[#2E7D32] font-bold">✅ 檔案純淨，未含任何姓名或電話欄位</div>`;
            const previewHtml = diag.previewRows.map(p => `
                <tr class="border-t border-[#F0EBE1] text-[11px]">
                    <td class="py-1.5 px-2 font-mono font-bold text-[#8C76A6]">${escapeHtml(p.tokenId)}</td>
                    <td class="py-1.5 px-2">${escapeHtml(p.tenantId)}</td>
                    <td class="py-1.5 px-2">${escapeHtml(p.bodyLight)} / ${escapeHtml(p.mindLight)}</td>
                    <td class="py-1.5 px-2 truncate max-w-[200px]">${escapeHtml((p.tags || []).join(', '))}</td>
                </tr>
            `).join('');

            box.innerHTML = `
                <div class="font-extrabold text-[#3D3531]">🔍 第 2 層去識別化預覽：${escapeHtml(file.name)}（共 ${diag.totalRows} 列，可同步 ${diag.validCount} 筆）</div>
                ${strippedNotice}
                ${diag.missingColumns.length ? `<div class="p-2 rounded-lg bg-[#FFEBEE] text-[#C62828] text-[11px] font-bold">❌ 缺少必要識別欄位：${escapeHtml(diag.missingColumns.join('、'))}</div>` : ''}
                ${diag.previewRows.length ? `
                    <div class="overflow-x-auto rounded-lg border border-[#F0EBE1]">
                        <table class="w-full text-left border-collapse">
                            <thead><tr class="bg-[#FAF8F5] text-[10px] text-[#7C726A] font-extrabold"><th class="py-1 px-2">Token</th><th class="py-1 px-2">據點</th><th class="py-1 px-2">燈號</th><th class="py-1 px-2">非醫療軟標籤</th></tr></thead>
                            <tbody>${previewHtml}</tbody>
                        </table>
                    </div>
                ` : ''}
                <div class="flex justify-end gap-2 pt-1">
                    <button type="button" onclick="cancelPendingDeidentifiedPreview()" class="px-3 py-1.5 rounded-lg border border-[#EAE4DC] bg-white text-[#7C726A] font-bold text-[11px] cursor-pointer">取消</button>
                    ${diag.ok ? `<button type="button" onclick="confirmPendingDeidentifiedSync()" class="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#2E7D32] to-[#8C76A6] text-white font-bold text-[11px] cursor-pointer">✅ 確認匯入 ${diag.validCount} 筆去識別化個案</button>` : ''}
                </div>
            `;
            box.classList.remove('hidden');
        } catch (err) {
            window.showToast(`去識別化匯入失敗：${err.message || err}`, 'error');
        } finally {
            if (event?.target) event.target.value = '';
        }
    };
    reader.readAsText(file, 'utf-8');
};


// ===== 階段 2：營運操作指南與格式速查 Modal 控制器 =====
window.switchOpsGuideTab = function(tabKey) {
    const keys = ['teacher', 'store', 'format'];
    const activeKey = keys.includes(tabKey) ? tabKey : 'teacher';
    keys.forEach(k => {
        const panel = document.getElementById(`opsGuidePanel-${k}`);
        const btn = document.getElementById(`opsGuideTabBtn-${k}`);
        if (panel) panel.classList.toggle('hidden', k !== activeKey);
        if (btn) {
            btn.className = k === activeKey
                ? 'px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#8C76A6] to-[#D86979] text-white shadow-xs cursor-pointer'
                : 'px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#EAE4DC] text-[#7C726A] hover:bg-[#F0EBE1]/50 cursor-pointer';
        }
    });
};

window.openOpsGuideModal = function(tabKey) {
    window.switchOpsGuideTab(tabKey || 'teacher');
    const modal = document.getElementById('opsGuideModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeOpsGuideModal = function() {
    const modal = document.getElementById('opsGuideModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.copyGuideExample = function(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(() => {
            window.showToast(`已複製範例：「${text}」`, 'success');
        }).catch(() => {
            window.showToast(`範例內容：${text}`, 'info');
        });
    } else {
        window.showToast(`範例內容：${text}`, 'info');
    }
};

// ===== 階段 3：正式營運開張精靈與模式徽章控制器 =====
window.updateOperatingModeBadge = function() {
    const badge = document.getElementById('operatingModeBadge');
    if (!badge) return;
    if (window.operatingMode === 'live') {
        badge.innerText = '🟢 正式營運模式';
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] shrink-0';
    } else {
        badge.innerText = '🧪 示範練習模式';
        badge.className = 'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#FFF8E1] border border-[#FFE082] text-[#E65100] shrink-0';
    }
};

window.goLiveWizardStep = function(stepNum) {
    [1, 2, 3].forEach(n => {
        const el = document.getElementById(`goLiveStep-${n}`);
        if (el) el.classList.toggle('hidden', n !== stepNum);
    });
};

window.openGoLiveWizardModal = function() {
    window.goLiveWizardStep(1);
    const modal = document.getElementById('goLiveWizardModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeGoLiveWizardModal = function() {
    const modal = document.getElementById('goLiveWizardModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.executeGoLiveInitialization = function() {
    const tenantId = (document.getElementById('goLiveTenantId')?.value || '').trim().toUpperCase() || 'S01';
    const tenantName = (document.getElementById('goLiveTenantName')?.value || '').trim();
    const leader = (document.getElementById('goLiveTenantLeader')?.value || '').trim() || '據點主理人';
    const region = (document.getElementById('goLiveTenantRegion')?.value || '').trim() || '台北';
    const specialty = (document.getElementById('goLiveTenantSpecialty')?.value || '').trim() || '頌缽靜心, 植萃芳療';

    if (!tenantName) {
        window.showToast('請輸入第 1 間正式據點名稱！', 'warning');
        return false;
    }

    const wantBackup = Boolean(document.getElementById('goLiveBackupCheck')?.checked);
    if (wantBackup && typeof window.exportBackupJson === 'function') {
        window.exportBackupJson();
    }

    window.TENANTS_DATABASE = [
        {
            id: tenantId,
            name: tenantName,
            leader,
            region,
            specialty,
            desc: '一點路 Source 31 正式營運據點，提供身心靈非醫療陪伴與社區舒壓課程服務。',
            status: '🟢 正式營運中'
        }
    ];
    if (typeof window.crmCloudSaveTenant === 'function') window.crmCloudSaveTenant(window.TENANTS_DATABASE[0]);
    window.clientsData = [];
    window.COURSES_DATABASE = [];
    window.REFERRAL_ORDERS = [];
    window.MATCHING_LOGS = [`[${new Date().toLocaleTimeString('zh-TW', { hour12: false })}] [正式開張] 已清空示範資料，啟用正式據點 ${tenantId} ${tenantName}。`];
    window.MESH_BROADCASTS = [];
    window.MEDICAL_REFERRALS = [];
    window.analyticsStats = { multimodalCount: 0, ocrCount: 0 };
    window.operatingMode = 'live';
    window.currentTenantId = tenantId;
    window.currentTagFilter = 'ALL';

    window.saveAllToLocalStorage();
    window.updateOperatingModeBadge();
    window.syncTenantSelects();
    window.syncAllClientSelects();
    window.changeTenantContext(tenantId);
    window.filterClientByTag('ALL');
    window.renderCoursesGrid();
    window.renderEcoDirectory();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderTenantsList();
    window.renderMeshBroadcasts();
    window.renderAnalyticsView();

    const sumEl = document.getElementById('goLiveSuccessSummary');
    if (sumEl) {
        sumEl.innerText = `示範資料已清空，已啟用正式據點「${tenantId} ${tenantName}」（主理人：${leader}）。`;
    }
    window.goLiveWizardStep(3);
    window.showToast(`🎉 已切換為正式營運模式並建立據點 ${tenantId}！`, 'success');
    return true;
};


if (window.CrmBus) {
    window.CrmBus.on('cloud:synced', () => {
        if (typeof window.updateOperatingModeBadge === 'function') window.updateOperatingModeBadge();
        if (typeof window.updateLocalVaultUiState === 'function') window.updateLocalVaultUiState();
    });
}
window.CRM_MODULES.opsVault = true;
