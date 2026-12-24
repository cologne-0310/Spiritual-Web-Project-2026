// 🧩 CRM BI 大盤、據點租戶管理與網狀廣播模組 (modules/crm-ecosystem.js)
// ===== BI 身心大盤 Chart.js 雙圖表引擎 =====
window.renderAnalyticsView = function() {
    const clients = window.clientsData || [];
    const total = clients.length;
    const redCount = clients.filter(c => getLightLevel(c) === 'red').length;

    let sumScore = 0;
    const avgRadar = { health: 0, wealth: 0, love: 0, family: 0, work: 0 };
    clients.forEach(c => {
        const r = c.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
        avgRadar.health += r.health;
        avgRadar.wealth += r.wealth;
        avgRadar.love += r.love;
        avgRadar.family += r.family;
        avgRadar.work += r.work;
        sumScore += (r.health + r.wealth + r.love + r.family + r.work) / 5;
    });

    const avgScore = total ? (sumScore / total).toFixed(1) : '0.0';
    const highRiskRate = total ? ((redCount / total) * 100).toFixed(1) : '0.0';

    if (total > 0) {
        avgRadar.health = Math.round(avgRadar.health / total);
        avgRadar.wealth = Math.round(avgRadar.wealth / total);
        avgRadar.love = Math.round(avgRadar.love / total);
        avgRadar.family = Math.round(avgRadar.family / total);
        avgRadar.work = Math.round(avgRadar.work / total);
    }

    const elTotal = document.getElementById('biTotalClients');
    const elAvg = document.getElementById('biAvgScore');
    const elRisk = document.getElementById('biHighRiskRate');
    const elSync = document.getElementById('biSyncStatus');
    if (elTotal) elTotal.innerText = `${total} 人`;
    if (elAvg) elAvg.innerText = `${avgScore} 分`;
    if (elRisk) elRisk.innerText = `${highRiskRate}%`;
    if (elSync) elSync.innerText = '100%';

    if (typeof window.Chart === 'undefined') return;

    // 1. 五核心雷達圖
    const radarCanvas = document.getElementById('biFiveCoreRadarChart');
    if (radarCanvas) {
        const selectedKey = document.getElementById('biRadarClientSelect')?.value || 'AVG';
        let targetValues = [avgRadar.health, avgRadar.wealth, avgRadar.love, avgRadar.family, avgRadar.work];
        let targetLabel = '全體個案平均';

        if (selectedKey !== 'AVG') {
            const c = clients.find(item => item.id === selectedKey);
            if (c && c.radar) {
                targetValues = [c.radar.health, c.radar.wealth, c.radar.love, c.radar.family, c.radar.work];
                targetLabel = `個案 ${c.id} (${c.gender}/${c.region})`;
            }
        }

        if (window.biRadarChartInstance) {
            window.biRadarChartInstance.destroy();
        }
        window.biRadarChartInstance = new window.Chart(radarCanvas.getContext('2d'), {
            type: 'radar',
            data: {
                labels: ['❤️ 身心活力', '🪙 財富動力', '🌸 感情動力', '🏡 家庭動力', '💼 事業動力'],
                datasets: [
                    {
                        label: targetLabel,
                        data: targetValues,
                        backgroundColor: 'rgba(216, 105, 121, 0.25)',
                        borderColor: '#D86979',
                        pointBackgroundColor: '#D86979',
                        borderWidth: 2
                    },
                    {
                        label: '身心靈平衡理想基準',
                        data: [80, 75, 80, 80, 75],
                        backgroundColor: 'rgba(46, 125, 50, 0.12)',
                        borderColor: '#2E7D32',
                        borderDash: [4, 4],
                        pointBackgroundColor: '#2E7D32',
                        borderWidth: 1.5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        min: 0,
                        max: 100,
                        ticks: { stepSize: 25, backdropColor: 'transparent', font: { size: 10 } },
                        pointLabels: { font: { size: 11, weight: 'bold' }, color: '#3D3531' }
                    }
                },
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 11 } } }
                }
            }
        });
    }

    // 2. 各據點風險燈號分佈柱狀圖
    const riskCanvas = document.getElementById('biRiskDistributionChart');
    if (riskCanvas) {
        const tenantIds = (window.TENANTS_DATABASE || []).map(t => t.id);
        const labels = tenantIds.map(id => {
            const t = (window.TENANTS_DATABASE || []).find(x => x.id === id);
            return `${id} ${t ? t.name.slice(0, 4) : ''}`;
        });
        const greenCounts = tenantIds.map(id => clients.filter(c => c.tenantId === id && getLightLevel(c) === 'green').length);
        const yellowCounts = tenantIds.map(id => clients.filter(c => c.tenantId === id && getLightLevel(c) === 'yellow').length);
        const redCounts = tenantIds.map(id => clients.filter(c => c.tenantId === id && getLightLevel(c) === 'red').length);

        if (window.biRiskChartInstance) {
            window.biRiskChartInstance.destroy();
        }
        window.biRiskChartInstance = new window.Chart(riskCanvas.getContext('2d'), {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    { label: '🟢 綠燈穩定', data: greenCounts, backgroundColor: '#66BB6A', borderRadius: 6 },
                    { label: '🟡 黃燈關注', data: yellowCounts, backgroundColor: '#FFA726', borderRadius: 6 },
                    { label: '🔴 紅燈深度關懷', data: redCounts, backgroundColor: '#EF5350', borderRadius: 6 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { stacked: true, grid: { display: false } },
                    y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } }
                },
                plugins: {
                    legend: { position: 'bottom', labels: { font: { size: 11 } } }
                }
            }
        });
    }
};

// ===== 生態圈據點與租戶管理 =====
window.renderEcoDirectory = function() {
    const grid = document.getElementById('directoryGrid');
    if (!grid) return;
    grid.innerHTML = '';

    (window.TENANTS_DATABASE || []).forEach(t => {
        grid.innerHTML += `
            <div class="p-5 rounded-3xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-3 hover:bg-white transition-all shadow-xs flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="flex items-center justify-between">
                        <span class="px-2.5 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded-lg text-xs">${escapeHtml(t.id)}</span>
                        <span class="px-2.5 py-0.5 bg-[#E8F5E9] text-[#2E7D32] rounded-full text-xs font-bold">${escapeHtml(t.status || '🟢 正常營運')}</span>
                    </div>
                    <div>
                        <h4 class="text-base font-extrabold text-[#3D3531]">${escapeHtml(t.name)}</h4>
                        <p class="text-xs text-[#7C726A] font-medium">駐點負責人: <strong>${escapeHtml(t.leader)}</strong> | 區域: ${escapeHtml(t.region)}</p>
                    </div>
                    <p class="text-xs text-[#8C827A] line-clamp-2">${escapeHtml(t.desc || '提供社區身心靈靜心保養與跨據點陪伴交流服務。')}</p>
                </div>
                <div class="pt-2 border-t border-[#F0EBE1] flex items-center justify-between gap-2 text-xs">
                    <span class="text-[#8C76A6] font-bold truncate">${escapeHtml(t.specialty)}</span>
                    <button onclick="showToast('已開啟與【${escapeHtml(t.name)} (${escapeHtml(t.leader)})】的即時聯絡管道！', 'info')" class="px-3 py-1 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] rounded-xl font-bold text-[#3D3531] shrink-0 cursor-pointer">💬 聯繫</button>
                </div>
            </div>
        `;
    });
};

window.renderTenantsList = function() {
    const container = document.getElementById('tenantsListContainer');
    const kpiEl = document.getElementById('tenantCountKpi');
    if (!container) return;
    container.innerHTML = '';

    const list = window.TENANTS_DATABASE || [];
    if (kpiEl) kpiEl.innerText = `${list.length} 家`;

    list.forEach(t => {
        container.innerHTML += `
            <div class="p-4 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-white transition-all shadow-2xs">
                <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded text-[10px]">${escapeHtml(t.id)}</span>
                        <h4 class="text-sm font-extrabold text-[#3D3531]">${escapeHtml(t.name)}</h4>
                        <span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] rounded text-[10px] font-bold">${escapeHtml(t.status || '🟢 正常營運')}</span>
                    </div>
                    <p class="text-xs text-[#7C726A] font-medium">駐點負責人: <strong>${escapeHtml(t.leader)}</strong> | 所在區域: ${escapeHtml(t.region)}</p>
                    <p class="text-[11px] text-[#8C76A6] font-semibold">服務專長: ${escapeHtml(t.specialty)}</p>
                </div>
                <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <button type="button" onclick="copyPartnerLoginLink('store_owner', '${escapeHtml(t.id)}')" class="px-3 py-1.5 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] text-[#8C76A6] font-bold text-xs rounded-xl shadow-2xs cursor-pointer">🔗 登入連結</button>
                    <button type="button" onclick="openManageMemberModal(null, '${escapeHtml(t.id)}')" class="px-3 py-1.5 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] text-[#7C726A] font-bold text-xs rounded-xl shadow-2xs cursor-pointer">⚙️ 管理授權</button>
                </div>
            </div>
        `;
    });

    if (typeof window.renderTenantMembersSection === 'function') {
        window.renderTenantMembersSection();
    }
};

window.copyPartnerLoginLink = async function(role, tenantId) {
    const cleanRole = role === 'teacher' ? 'teacher' : 'store_owner';
    const tenant = tenantId || (window.currentTenantId && window.currentTenantId !== 'HQ' ? window.currentTenantId : 'B1');
    const url = `${window.location.origin}${window.location.pathname}?login=1&role=${encodeURIComponent(cleanRole)}&tenant=${encodeURIComponent(tenant)}`;
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
        }
        window.showToast(`已複製【${tenant} ${cleanRole === 'teacher' ? '引導師／老師' : '店家負責人'}】Google／LINE 專屬登入連結！`, 'success');
    } catch (_) {
        window.prompt('請複製下方 Google／LINE 專屬登入連結：', url);
    }
};

window.renderTenantMembersSection = function() {
    const container = document.getElementById('tenantMembersListContainer');
    if (!container) return;

    const list = Array.isArray(window.CRM_TENANT_MEMBERS) && window.CRM_TENANT_MEMBERS.length > 0
        ? window.CRM_TENANT_MEMBERS
        : [
            {
                id: 'demo-hq-1',
                tenant_id: 'HQ',
                role: 'hq_admin',
                display_name: '系統總管理者 (HQ)',
                role_title: '總控管理員',
                specialty: '全生態圈權限督導',
                auth_provider: 'google',
                status: 'active',
                email: 'c***@gmail.com',
                line_user_id: null
            }
        ];

    const roleLabelMap = {
        hq_admin: '👑 HQ 總管理者',
        store_owner: '🏪 店家負責人',
        teacher: '🌿 引導師／老師'
    };
    const statusBadgeMap = {
        active: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]">🟢 已核准</span>',
        pending: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFF8E1] text-[#E65100] border border-[#FFE082]">🟡 待核准</span>',
        disabled: '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]">🔴 已停用</span>'
    };
    const isHqActive = window.crmAuthState?.isAuthenticated && window.crmAuthState?.role === 'hq_admin' && window.crmAuthState?.status === 'active';

    container.innerHTML = list.map(m => {
        const provText = m.auth_provider === 'both'
            ? 'Google + LINE 雙綁定'
            : (m.auth_provider === 'line' ? 'LINE 登入' : 'Google 登入');
        const identText = [
            m.email ? `📧 ${escapeHtml(m.email)}` : '',
            m.line_user_id ? `💬 LINE: ${escapeHtml(m.line_user_id)}` : ''
        ].filter(Boolean).join(' ｜ ') || '尚待補齊識別資料';

        const isDemoRow = String(m.id || '').startsWith('demo-');
        const actionsHtml = (!isDemoRow && isHqActive)
            ? `
                <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                    ${m.status === 'pending' ? `<button type="button" onclick="quickApproveMember('${escapeHtml(m.id)}')" class="px-2.5 py-1 bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] font-bold text-[11px] rounded-xl cursor-pointer">✅ 一鍵核准</button>` : ''}
                    <button type="button" onclick="openManageMemberModal('${escapeHtml(m.id)}')" class="px-2.5 py-1 bg-white border border-[#EAE4DC] text-[#3D3531] font-bold text-[11px] rounded-xl cursor-pointer">✏️ 編輯</button>
                </div>
            `
            : `<button type="button" onclick="openManageMemberModal('${escapeHtml(m.id)}')" class="px-2.5 py-1 bg-white border border-[#EAE4DC] text-[#7C726A] font-bold text-[11px] rounded-xl shrink-0 cursor-pointer">檢視／設定</button>`;

        return `
            <div class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div class="space-y-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                        <span class="px-2 py-0.5 rounded-md bg-[#8C76A6] text-white text-[10px] font-black">${escapeHtml(m.tenant_id || 'B1')}</span>
                        <span class="text-xs font-black text-[#3D3531]">${escapeHtml(m.display_name || '夥伴帳號')}</span>
                        <span class="text-[11px] font-bold text-[#7C726A]">${roleLabelMap[m.role] || escapeHtml(m.role)}</span>
                        ${statusBadgeMap[m.status] || ''}
                        <span class="px-2 py-0.5 rounded-md bg-white border border-[#EAE4DC] text-[10px] font-bold text-[#3D3531]">${escapeHtml(provText)}</span>
                    </div>
                    <div class="text-[11px] text-[#7C726A] font-medium truncate">
                        ${identText}${m.role_title ? ` ｜ ${escapeHtml(m.role_title)}` : ''}${m.specialty ? ` (${escapeHtml(m.specialty)})` : ''}
                    </div>
                </div>
                ${actionsHtml}
            </div>
        `;
    }).join('');
};

window.openManageMemberModal = function(memberId, presetTenantId) {
    window.syncTenantSelects();
    const list = window.CRM_TENANT_MEMBERS || [];
    const target = memberId ? list.find(item => item.id === memberId) : null;

    document.getElementById('memberEditId').value = (target && !String(target.id).startsWith('demo-')) ? target.id : '';
    document.getElementById('memberDisplayNameInput').value = target?.display_name || '';
    document.getElementById('memberTenantSelect').value = target?.tenant_id || presetTenantId || (window.currentTenantId && window.currentTenantId !== 'HQ' ? window.currentTenantId : 'B1');
    document.getElementById('memberRoleSelect').value = target?.role || 'store_owner';
    document.getElementById('memberStatusSelect').value = target?.status || 'active';
    document.getElementById('memberTitleInput').value = target?.role_title || '';
    document.getElementById('memberSpecialtyInput').value = target?.specialty || '';
    document.getElementById('memberEmailInput').value = target?.email && !String(target.email).includes('***') ? target.email : '';
    document.getElementById('memberLineIdInput').value = target?.line_user_id && !String(target.line_user_id).includes('***') ? target.line_user_id : '';

    const modal = document.getElementById('manageMemberModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeManageMemberModal = function() {
    const modal = document.getElementById('manageMemberModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitManageMember = async function() {
    const payload = {
        id: (document.getElementById('memberEditId')?.value || '').trim() || null,
        display_name: (document.getElementById('memberDisplayNameInput')?.value || '').trim(),
        tenant_id: document.getElementById('memberTenantSelect')?.value || 'B1',
        role: document.getElementById('memberRoleSelect')?.value || 'teacher',
        status: document.getElementById('memberStatusSelect')?.value || 'active',
        role_title: (document.getElementById('memberTitleInput')?.value || '').trim(),
        specialty: (document.getElementById('memberSpecialtyInput')?.value || '').trim(),
        email: (document.getElementById('memberEmailInput')?.value || '').trim() || null,
        line_user_id: (document.getElementById('memberLineIdInput')?.value || '').trim() || null
    };

    if (!payload.display_name) {
        window.showToast('請輸入店家或老師顯示名稱！', 'warning');
        return;
    }
    if (!payload.email && !payload.line_user_id) {
        window.showToast('請至少填寫 Google Gmail 或 LINE User ID 其中一項！', 'warning');
        return;
    }

    if (typeof window.crmAdminSaveMember !== 'function') {
        window.showToast('雲端管理模組尚未就緒。', 'warning');
        return;
    }

    const res = await window.crmAdminSaveMember(payload);
    if (!res.ok) {
        window.showToast(res.error || '儲存失敗，請確認已由總管理者 Google 登入。', 'warning', 5000);
        return;
    }

    window.closeManageMemberModal();
    window.showToast(`已儲存【${payload.display_name}】的 Google／LINE 登入授權設定！`, 'success');
};

window.quickApproveMember = async function(memberId) {
    const target = (window.CRM_TENANT_MEMBERS || []).find(item => item.id === memberId);
    if (!target || typeof window.crmAdminSaveMember !== 'function') return;
    const res = await window.crmAdminSaveMember({
        id: target.id,
        tenant_id: target.tenant_id,
        role: target.role,
        display_name: target.display_name,
        role_title: target.role_title,
        specialty: target.specialty,
        email: target.email,
        line_user_id: target.line_user_id,
        status: 'active'
    });
    if (!res.ok) {
        window.showToast(res.error || '核准失敗，請先由總管理者透過 Google 登入。', 'warning', 4500);
        return;
    }
    window.showToast(`已核准開通【${target.display_name}】登入權限！`, 'success');
};

window.openAddTenantModal = function() {
    const modal = document.getElementById('addTenantModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeAddTenantModal = function() {
    const modal = document.getElementById('addTenantModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitAddTenant = function() {
    const name = (document.getElementById('newTenantNameInput')?.value || '').trim();
    const type = document.getElementById('newTenantTypeInput')?.value || '加盟據點';
    const leader = (document.getElementById('newLeaderNameInput')?.value || '').trim() || '駐點引導師';
    const region = (document.getElementById('newRegionInput')?.value || '').trim() || '全台';
    const specialty = (document.getElementById('newSpecialtyInput')?.value || '').trim() || '身心靈靜心';

    if (!name) {
        window.showToast('請輸入合作據點名稱！', 'warning');
        return;
    }

    const newId = `B${(window.TENANTS_DATABASE || []).length + 1}`;
    const newTenant = {
        id: newId,
        name,
        leader,
        region,
        specialty,
        desc: `${type} - ${name}，專注於 ${specialty} 等整合身心靈靜心保養服務。`,
        status: '🟢 新開通營運'
    };

    if (!window.TENANTS_DATABASE) window.TENANTS_DATABASE = [];
    window.TENANTS_DATABASE.push(newTenant);

    if (typeof window.crmCloudSaveTenant === 'function') window.crmCloudSaveTenant(newTenant);
    window.saveAllToLocalStorage();
    window.syncTenantSelects();
    window.renderTenantsList();
    window.renderEcoDirectory();
    window.renderAnalyticsView();

    window.showToast(`成功開通 ${newId}：${name} (${type})，已同步至租戶切換選單與生態圈名冊！`, 'success');
    window.closeAddTenantModal();
};

window.openEditMyProfileModal = function() {
    const currTenant = window.currentTenantId === 'HQ' ? 'B1' : window.currentTenantId;
    const t = (window.TENANTS_DATABASE || []).find(item => item.id === currTenant) || window.TENANTS_DATABASE[0];
    if (t) {
        const nameEl = document.getElementById('editTenantNameInput');
        const leaderEl = document.getElementById('editLeaderNameInput');
        const regionEl = document.getElementById('editRegionInput');
        const specEl = document.getElementById('editSpecialtyInput');
        const descEl = document.getElementById('editDescInput');
        if (nameEl) nameEl.value = t.name || '';
        if (leaderEl) leaderEl.value = t.leader || '';
        if (regionEl) regionEl.value = t.region || '';
        if (specEl) specEl.value = t.specialty || '';
        if (descEl) descEl.value = t.desc || '';
    }

    const modal = document.getElementById('editMyProfileModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeEditMyProfileModal = function() {
    const modal = document.getElementById('editMyProfileModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitEditMyProfile = function() {
    const name = (document.getElementById('editTenantNameInput')?.value || '').trim();
    const leader = (document.getElementById('editLeaderNameInput')?.value || '').trim();
    const region = (document.getElementById('editRegionInput')?.value || '').trim();
    const specialty = (document.getElementById('editSpecialtyInput')?.value || '').trim();
    const desc = (document.getElementById('editDescInput')?.value || '').trim();

    const currTenant = window.currentTenantId === 'HQ' ? 'B1' : window.currentTenantId;
    const target = (window.TENANTS_DATABASE || []).find(t => t.id === currTenant) || window.TENANTS_DATABASE[0];
    if (target) {
        if (name) target.name = name;
        if (leader) target.leader = leader;
        if (region) target.region = region;
        if (specialty) target.specialty = specialty;
        if (desc) target.desc = desc;
        if (typeof window.crmCloudSaveTenant === 'function') window.crmCloudSaveTenant(target);
    }

    window.saveAllToLocalStorage();
    window.syncTenantSelects();
    window.renderEcoDirectory();
    window.renderTenantsList();

    window.showToast('據點介紹與特色專長已成功更新並同步至全台生態圈名冊！', 'success');
    window.closeEditMyProfileModal();
};


// ===== 網狀廣播與事件紀錄 (view-mesh) =====
window.renderMeshBroadcasts = function() {
    const listEl = document.getElementById('meshBroadcastList');
    if (!listEl) return;
    const broadcasts = window.MESH_BROADCASTS || [];
    if (broadcasts.length === 0) {
        listEl.innerHTML = '<p class="text-xs text-[#8C827A] p-4 bg-[#FAF8F5] rounded-2xl border border-[#F0EBE1]">尚無廣播事件紀錄。</p>';
        return;
    }

    listEl.innerHTML = broadcasts.map(b => `
        <div class="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-1.5 animate-fadeIn">
            <div class="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div class="flex items-center space-x-2">
                    <span class="px-2 py-0.5 bg-[#8C76A6]/10 text-[#8C76A6] rounded-full font-bold">${escapeHtml(b.targetLabel)}</span>
                    <span class="font-bold text-[#3D3531]">${escapeHtml(b.sender)}</span>
                </div>
                <span class="text-[#8C827A] font-mono">${escapeHtml(b.time)}</span>
            </div>
            <p class="text-xs font-semibold text-[#3D3531] leading-relaxed">${escapeHtml(b.message)}</p>
        </div>
    `).join('');
};

window.publishMeshBroadcast = function() {
    const input = document.getElementById('meshBroadcastInput');
    const targetSelect = document.getElementById('meshTargetSelect');
    const message = (input?.value || '').trim();
    if (!message) {
        window.showToast('請輸入要發布的廣播訊息內容！', 'warning');
        return;
    }

    const target = targetSelect ? targetSelect.value : 'ALL';
    const targetLabel = targetSelect ? targetSelect.options[targetSelect.selectedIndex].text : '🌐 全台所有加盟據點';
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const newEntry = {
        id: `BRD${String((window.MESH_BROADCASTS || []).length + 1).padStart(3, '0')}`,
        target,
        targetLabel,
        message,
        sender: document.getElementById('userName')?.innerText || '系統總管理者 (HQ)',
        time: `今日 ${nowTime}`
    };

    if (!window.MESH_BROADCASTS) window.MESH_BROADCASTS = [];
    window.MESH_BROADCASTS.unshift(newEntry);

    if (typeof window.crmCloudPublishBroadcast === 'function') window.crmCloudPublishBroadcast(newEntry);
    if (input) input.value = '';
    window.saveAllToLocalStorage();
    window.renderMeshBroadcasts();
    window.showToast(`已成功對【${targetLabel}】發布網狀廣播！`, 'success');
};


if (window.CrmBus) {
    window.CrmBus.on('tenant:changed', () => { if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView(); });
    window.CrmBus.on('cloud:synced', () => {
        if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
        if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
        if (typeof window.renderMeshBroadcasts === 'function') window.renderMeshBroadcasts();
        if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView();
    });
    window.CrmBus.on('clients:changed', () => { if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView(); });
    window.CrmBus.on('orders:changed', () => { if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView(); });
    window.CrmBus.on('tenants:changed', () => {
        if (typeof window.syncTenantSelects === 'function') window.syncTenantSelects();
        if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
        if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
    });
    window.CrmBus.on('broadcasts:changed', () => { if (typeof window.renderMeshBroadcasts === 'function') window.renderMeshBroadcasts(); });
}
window.CRM_MODULES.ecosystem = true;
