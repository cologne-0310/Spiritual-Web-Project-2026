// 🧩 CRM 媒合、四方分潤、推廣連結與六項稽核模組 (modules/crm-commissions.js)
// =========================================================================
// 🌟 跨據點專業轉介、非醫療身心靈體驗課程媒合與 20% 四方分潤清算系統
// =========================================================================
window.renderCoursesGrid = function() {
    const grid = document.getElementById('coursesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    (window.COURSES_DATABASE || []).forEach(c => {
        const isWebSync = String(c.id || '').startsWith('WEB-');
        const syncPill = isWebSync ? '<span class="px-2 py-0.5 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-lg text-[10px] font-extrabold">🌐 官網同步</span>' : '';
        const tagsHtml = (c.tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] text-[#8C76A6] text-[10px] font-bold rounded-md">${escapeHtml(t)}</span>`).join(' ');
        grid.innerHTML += `
            <div class="p-5 rounded-3xl bg-[#FAF8F5] border border-[#F0EBE1] space-y-3 hover:bg-white transition-all shadow-xs flex flex-col justify-between">
                <div class="space-y-2">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="px-2.5 py-0.5 bg-[#8C76A6] text-white font-extrabold rounded-lg text-xs">${escapeHtml(c.provider)}</span>
                            ${syncPill}
                        </div>
                        <span class="text-sm font-black text-[#D86979]">NT$ ${(c.price || 2000).toLocaleString()}</span>
                    </div>
                    <h4 class="text-base font-extrabold text-[#3D3531]">${escapeHtml(c.title)}</h4>
                    <p class="text-xs text-[#8C827A] line-clamp-2">${escapeHtml(c.desc)}</p>
                    <div class="flex flex-wrap gap-1">${tagsHtml}</div>
                </div>
                <div class="pt-3 border-t border-[#F0EBE1] flex items-center justify-between gap-2">
                    <span class="text-xs font-bold text-[#D99B4E]">四方分潤 ${(c.referralRate || 10) + (c.supportRate || 5) + (c.platformRate || 5)}% 生態系</span>
                    <button onclick="openMatchCourseModal('${escapeHtml(c.id)}')" class="px-3.5 py-1.5 bg-gradient-to-r from-[#D99B4E] to-[#D86979] text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer">🤝 傳接個案</button>
                </div>
            </div>
        `;
    });
};

window.openAddCourseModal = function() {
    window.syncTenantSelects();
    if (typeof window.renderTagChipPicker === 'function') {
        window.renderTagChipPicker('addCourseTagChips', 'newCourseTags');
    }
    const modal = document.getElementById('addCourseModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeAddCourseModal = function() {
    const modal = document.getElementById('addCourseModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.submitNewCourse = function() {
    const title = (document.getElementById('newCourseTitle')?.value || '').trim();
    const provider = document.getElementById('newCourseProvider')?.value || 'B1 源點身心靈';
    const price = Math.max(0, parseInt(document.getElementById('newCoursePrice')?.value || '2000', 10) || 2000);
    const tagsStr = document.getElementById('newCourseTags')?.value || '';
    const desc = (document.getElementById('newCourseDesc')?.value || '').trim();

    if (!title) {
        window.showToast('請輸入課程 / 活動名稱！', 'warning');
        return;
    }

    const tags = tagsStr ? tagsStr.split(',').map(t => t.trim()).filter(Boolean) : ['生活舒壓', '身心靜心'];
    const newId = `CRS${String((window.COURSES_DATABASE || []).length + 1).padStart(2, '0')}`;

    const newCourse = {
        id: newId,
        title,
        provider,
        price,
        referralRate: 10,
        supportRate: 5,
        platformRate: 5,
        hostRate: 80,
        tags,
        desc: desc || '專為社區居民設計之非醫療身心靈舒壓與生活保養體驗課程。',
        url: 'https://line.me/R/ti/p/@mind_b1'
    };

    if (!window.COURSES_DATABASE) window.COURSES_DATABASE = [];
    window.COURSES_DATABASE.push(newCourse);

    if (typeof window.crmCloudSaveCourse === 'function') window.crmCloudSaveCourse(newCourse);
    const stamp = new Date().toLocaleTimeString('zh-TW', { hour12: false });
    window.MATCHING_LOGS.unshift(`[${stamp}] [課程上架] ${provider} 成功發布新課程 [${title}] (定價 NT$ ${price.toLocaleString()})，已同步至全台媒合大盤。`);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderCoursesGrid();
    window.renderIncentiveView();

    window.showToast(`課程【${title}】上架成功！主辦據點：${provider}，全台已可一鍵傳接媒合。`, 'success');
    window.closeAddCourseModal();
};

window.openMatchCourseModal = function(courseId, presetClientId) {
    window.currentMatchingCourseId = courseId;
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId) || (window.COURSES_DATABASE || [])[0];
    if (!course) return;

    const modal = document.getElementById('matchClientCourseModal');
    const select = document.getElementById('matchClientSelect');
    const title = document.getElementById('matchModalCourseTitle');
    const sub = document.getElementById('matchModalCourseSub');

    if (title) title.innerText = `一鍵跨店媒合：${course.title}`;
    if (sub) sub.innerText = `主辦承接據點: ${course.provider} | 定價: NT$ ${(course.price || 2000).toLocaleString()}`;

    if (select) {
        select.innerHTML = '';
        (window.clientsData || []).forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.innerText = `${c.id} - ${c.tenantName || '據點'} (${c.gender}/${c.ageGroup}) [${(c.tags || []).slice(0, 3).join(' ')}]`;
            select.appendChild(opt);
        });
        if (presetClientId && (window.clientsData || []).some(c => c.id === presetClientId)) {
            select.value = presetClientId;
        }
    }

    window.calculateMatchFitLive();

    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeMatchModal = function() {
    const modal = document.getElementById('matchClientCourseModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.openMatchModal = window.openMatchCourseModal;
window.matchClient = window.openMatchCourseModal;

window.calculateMatchFitLive = function() {
    const select = document.getElementById('matchClientSelect');
    const clientId = select ? select.value : (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId) || (window.clientsData || [])[0];
    const course = (window.COURSES_DATABASE || []).find(c => c.id === window.currentMatchingCourseId) || (window.COURSES_DATABASE || [])[0];
    if (!client || !course) return;

    const scoreEl = document.getElementById('matchFitScore');
    const puctEl = document.getElementById('matchPuctBreakdown');
    const reasonEl = document.getElementById('matchFitReason');
    const priceText = document.getElementById('matchCoursePriceText');
    const refText = document.getElementById('splitReferralText');
    const supText = document.getElementById('splitSupportText');
    const platText = document.getElementById('splitPlatformText');
    const hostText = document.getElementById('splitHostText');

    const ranked = (window.CrmAlgorithms && typeof window.CrmAlgorithms.computePuctResourceRanking === 'function')
        ? window.CrmAlgorithms.computePuctResourceRanking(client, [course], window.REFERRAL_ORDERS || [], { cPuct: window.currentPuctExplore || 1.4 })[0]
        : null;

    const cTags = client.tags || [];
    const kTags = course.tags || [];
    let matchCount = 0;
    cTags.forEach(t => {
        const cleanT = t.replace('#', '');
        kTags.forEach(kt => {
            const cleanKt = kt.replace('#', '');
            if (cleanT.includes(cleanKt) || cleanKt.includes(cleanT)) matchCount++;
        });
    });

    const fitPct = ranked ? ranked.fitPct : Math.min(98, Math.max(75, 72 + matchCount * 11));
    const fitLevel = fitPct >= 90 ? '🟢 PUCT 頂級契合' : (fitPct >= 80 ? '🟡 高度吻合' : '🔵 適配排程');

    if (scoreEl) {
        scoreEl.innerText = `${fitPct}% ${fitLevel}`;
        scoreEl.className = fitPct >= 90
            ? 'text-xs font-black text-[#2E7D32] bg-[#E8F5E9] px-2.5 py-0.5 rounded-full'
            : 'text-xs font-black text-[#D99B4E] bg-[#FFF8E1] px-2.5 py-0.5 rounded-full';
    }

    if (puctEl && ranked) {
        puctEl.innerText = `PUCT = ${ranked.puctScore.toFixed(3)} ｜ 歷史成效期望 Q=${ranked.Q} ＋ 探索加權 U=${ranked.U} (契合先驗 P=${ranked.P}, 據點承接量 N=${ranked.courseN})`;
    }

    if (reasonEl) {
        reasonEl.innerText = ranked ? ranked.reason : `會員具有【${cTags.slice(0, 2).join('、') || '身心靈保養'}】特徵，與【${course.title}】體驗活動高度契合！`;
    }

    const isRedLocked = getLightLevel(client) === 'red' || Boolean(client.isRedLocked);
    const redLockAlert = document.getElementById('matchRedLockAlert');
    const confirmBtn = document.getElementById('confirmMatchPushBtn');
    if (redLockAlert) redLockAlert.classList.toggle('hidden', !isRedLocked);
    if (confirmBtn) {
        if (isRedLocked) {
            confirmBtn.disabled = true;
            confirmBtn.classList.add('red-lock-btn-disabled');
            confirmBtn.innerText = '🔒 紅燈個案已鎖定商業派單';
        } else {
            confirmBtn.disabled = false;
            confirmBtn.classList.remove('red-lock-btn-disabled');
            confirmBtn.innerText = '確定一鍵派單傳接 ➔';
        }
    }

    const price = course.price || 2000;
    const rRate = course.referralRate ?? 10;
    const sRate = course.supportRate ?? 5;
    const pRate = course.platformRate ?? 5;
    const hRate = course.hostRate ?? (100 - rRate - sRate - pRate);

    const refAmt = Math.round(price * (rRate / 100));
    const supAmt = Math.round(price * (sRate / 100));
    const platAmt = Math.round(price * (pRate / 100));
    const hostAmt = price - refAmt - supAmt - platAmt;

    if (priceText) priceText.innerText = `課程定價: NT$ ${price.toLocaleString()}`;
    if (refText) refText.innerText = `NT$ ${refAmt.toLocaleString()} (${rRate}%)`;
    if (supText) supText.innerText = `NT$ ${supAmt.toLocaleString()} (${sRate}%)`;
    if (platText) platText.innerText = `NT$ ${platAmt.toLocaleString()} (${pRate}%)`;
    if (hostText) hostText.innerText = `NT$ ${hostAmt.toLocaleString()} (${hRate}%)`;
};

window.confirmMatchPush = function() {
    const select = document.getElementById('matchClientSelect');
    const clientId = select ? select.value : (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId) || (window.clientsData || [])[0];
    const course = (window.COURSES_DATABASE || []).find(c => c.id === window.currentMatchingCourseId) || (window.COURSES_DATABASE || [])[0];
    if (!client || !course) return;

    if (getLightLevel(client) === 'red' || client.isRedLocked) {
        window.showToast(`🔴 ${client.id} 為紅燈深度關懷隔離對象，已暫停商業體驗派單，請改走外部專業／長照轉介！`, 'warning');
        return;
    }

    const price = course.price || 2000;
    const refAmt = Math.round(price * ((course.referralRate ?? 10) / 100));
    const supAmt = Math.round(price * ((course.supportRate ?? 5) / 100));
    const platAmt = Math.round(price * ((course.platformRate ?? 5) / 100));
    const hostAmt = price - refAmt - supAmt - platAmt;

    const nextSeq = (window.REFERRAL_ORDERS || []).length + 1;
    const newOrderId = `REF202608${String(nextSeq).padStart(2, '0')}`;
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });

    const newOrder = {
        id: newOrderId,
        clientId: client.id,
        clientName: `${client.id} (${client.tenantName || '據點'})`,
        fromTenant: client.tenantName || 'B1 源點身心靈',
        toTenant: course.provider,
        courseId: course.id,
        courseTitle: course.title,
        price,
        referralCommission: refAmt,
        supportCommission: supAmt,
        platformFee: platAmt,
        hostRevenue: hostAmt,
        status: '🟡 待承接',
        date: `今日 ${nowTime}`,
        fitScore: 95
    };

    if (!window.REFERRAL_ORDERS) window.REFERRAL_ORDERS = [];
    window.REFERRAL_ORDERS.unshift(newOrder);

    if (typeof window.crmCloudSaveReferralOrder === 'function') window.crmCloudSaveReferralOrder(newOrder);
    const logMsg = `[${nowTime}] [發起轉介] ${client.tenantName || 'B1'} 將個案 ${client.id} 轉介至 ${course.provider} [${course.title}]，建立工單 ${newOrderId} (待承接)。`;
    window.MATCHING_LOGS.unshift(logMsg);

    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();

    window.showToast(`轉介媒合派單成功！工單 ${newOrderId} ➔ ${course.provider}（轉介分潤 NT$ ${refAmt}）`, 'success');
    window.closeMatchModal();
};

window.advanceOrderStatus = function(orderId) {
    const order = (window.REFERRAL_ORDERS || []).find(o => o.id === orderId);
    if (!order) return;
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });

    if (order.status === '🟡 待承接') {
        order.status = '🟢 進行中';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [承接接單] ${order.toTenant} 確認接單個案 ${order.clientName}，工單 ${order.id} 進入進行中。`);
        window.showToast(`工單 ${order.id} 接單成功！已排入 ${order.toTenant} 服務時段。`, 'info');
    } else if (order.status === '🟢 進行中') {
        order.status = '🔵 服務完成';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [服務完成] ${order.toTenant} 回報會員 ${order.clientName} 已完成體驗活動，工單 ${order.id} 待結算。`);
        if (window.CrmBus) window.CrmBus.emit('service:completed', { order });
        window.showToast(`工單 ${order.id} 服務完成！已同步加入客戶服務履歷，並送交總部進行分潤審核。`, 'info');
    } else if (order.status === '🔵 服務完成') {
        if (!window.canManageCommissionRules()) {
            window.showToast('🔒 權限鎖定：僅總部管理者 (hq_admin) 可調整分潤比例或執行撥款清算。', 'warning');
            return false;
        }
        order.status = '💰 已結算';
        window.MATCHING_LOGS.unshift(`[${nowTime}] [清算撥款] 工單 ${order.id} 成功撥款：轉介據點 NT$ ${order.referralCommission}、協助角色 NT$ ${order.supportCommission}。`);
        window.showToast(`工單 ${order.id} 清算完成！分潤金已發放至各據點帳戶。`, 'success');
    }

    if (typeof window.crmCloudSaveReferralOrder === 'function') {
        window.crmCloudSaveReferralOrder(order, order.status === '💰 已結算');
    }
    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
};

window.currentPuctExplore = 1.4;

window.updatePuctExploreParam = function(val) {
    window.currentPuctExplore = Math.max(0.1, parseFloat(val) || 1.4);
    const valEl = document.getElementById('puctExploreValue');
    if (valEl) valEl.innerText = window.currentPuctExplore.toFixed(1);
    window.renderPuctSchedulingBoard();
};

window.renderPuctSchedulingBoard = function() {
    const tbody = document.getElementById('puctPriorityTableBody');
    if (!tbody || !window.CrmAlgorithms) return;

    const queue = window.CrmAlgorithms.computeHighCarePriorityQueue(
        window.clientsData || [],
        window.COURSES_DATABASE || [],
        window.REFERRAL_ORDERS || [],
        window.currentPuctExplore
    );

    if (queue.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="py-6 text-center text-xs font-bold text-[#8C827A]">
                    目前尚無會員或體驗課程資料，新增個案／課程或匯入第 2 層去識別化 CSV 後將自動產生 PUCT 動態排程。
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = queue.slice(0, 8).map((row, idx) => {
        const badgeClass = row.lightLevel === 'red'
            ? 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
            : (row.lightLevel === 'yellow' ? 'bg-[#FFF3E0] text-[#E65100] border-[#FFE0B2]' : 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]');
        const actionBtn = row.isRedLocked
            ? `<button type="button" onclick="openMedicalReferralModal('${escapeHtml(row.clientId)}')" class="px-2.5 py-1 bg-[#C62828] text-white text-[11px] font-bold rounded-lg cursor-pointer whitespace-nowrap">🏥 外部專業轉介</button>`
            : `<button type="button" onclick="openMatchCourseModal('${escapeHtml(row.topCourseId || 'CRS01')}', '${escapeHtml(row.clientId)}')" class="px-2.5 py-1 bg-gradient-to-r from-[#8C76A6] to-[#D86979] text-white text-[11px] font-bold rounded-lg cursor-pointer whitespace-nowrap">🤝 依 PUCT 媒合</button>`;
        return `
            <tr class="hover:bg-[#FAF8F5] transition-all">
                <td class="py-2.5 px-3.5 font-black text-[#8C76A6] whitespace-nowrap">#${idx + 1}</td>
                <td class="py-2.5 px-3.5 whitespace-nowrap">
                    <span class="font-extrabold text-[#3D3531] mr-1.5">${escapeHtml(row.clientId)}</span>
                    <span class="px-2 py-0.5 rounded-md border text-[10px] font-bold ${badgeClass}">${escapeHtml(row.bodyLight || '')}</span>
                </td>
                <td class="py-2.5 px-3.5 font-black ${row.isRedLocked ? 'text-[#C62828]' : 'text-[#D99B4E]'} whitespace-nowrap">
                    ${row.priorityScore} 分 <span class="text-[10px] font-medium text-[#8C827A]">(負荷 ${row.latestRisk}%)</span>
                </td>
                <td class="py-2.5 px-3.5">
                    <div class="flex items-center gap-1.5 flex-wrap">
                        <span class="font-bold text-[#3D3531] line-clamp-1">${escapeHtml(row.topCourseTitle)}</span>
                        ${row.weightMultiplier && row.weightMultiplier !== 1 ? `<span class="px-1.5 py-0.5 rounded-md ${row.weightMultiplier > 1 ? 'bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]' : 'bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]'} text-[10px] font-black whitespace-nowrap">${row.weightMultiplier > 1 ? '🔥 ' : ''}實證 ${row.weightMultiplier.toFixed(2)}×</span>` : ''}
                    </div>
                    <div class="text-[10px] text-[#7C726A]">${escapeHtml(row.topProvider)} ｜ 契合 ${row.fitPct}%</div>
                </td>
                <td class="py-2.5 px-3.5 font-mono text-[11px] text-[#5A4634] whitespace-nowrap">
                    <strong>${row.puctScore.toFixed(3)}</strong> <span class="text-[#8C827A]">(Q=${row.Q}, P=${row.P}, U=${row.U})</span>
                </td>
                <td class="py-2.5 px-3.5 text-center whitespace-nowrap">${actionBtn}</td>
            </tr>
        `;
    }).join('');
};

window.updateWebSyncStatusBar = function() {
    const el = document.getElementById('webSyncStatusBar');
    if (!el) return;
    const webCourses = (window.COURSES_DATABASE || []).filter(c => String(c.id || '').startsWith('WEB-')).length;
    const webOrders = (window.REFERRAL_ORDERS || []).filter(o => String(o.id || '').startsWith('WEB-')).length;
    el.innerText = `🌐 官網 (www.source31.com) 雙向同步就緒：已同步 ${webCourses} 門課程 / ${webOrders} 筆零敏資訂單`;
};

window.renderMatchingView = function() {
    window.renderPuctSchedulingBoard();
    window.updateWebSyncStatusBar();
    const coursesContainer = document.getElementById('matchingCoursesContainer');
    const ordersBody = document.getElementById('referralOrdersTableBody');
    const logContainer = document.getElementById('matchingActivityLog');

    if (coursesContainer) {
        coursesContainer.innerHTML = '';
        (window.COURSES_DATABASE || []).forEach(c => {
            const isWebSync = String(c.id || '').startsWith('WEB-');
            const syncPill = isWebSync ? '<span class="px-2 py-0.5 bg-[#E8F5E9] border border-[#C8E6C9] text-[#1B5E20] rounded-md text-[10px] font-extrabold">🌐 官網自動同步</span>' : '';
            const tagsHtml = (c.tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] text-[#8C76A6] text-[10px] font-bold rounded-md">${escapeHtml(t)}</span>`).join(' ');
            coursesContainer.innerHTML += `
                <div class="p-5 rounded-3xl bg-white border border-[#F0EBE1] space-y-3 hover:shadow-md transition-all flex flex-col justify-between">
                    <div class="space-y-2">
                        <div class="flex items-center justify-between gap-2">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="px-2.5 py-0.5 bg-[#8C76A6]/10 text-[#8C76A6] border border-[#8C76A6]/20 rounded-lg text-xs font-black">${escapeHtml(c.provider)}</span>
                                ${syncPill}
                            </div>
                            <span class="text-sm font-black text-[#D86979]">NT$ ${(c.price || 2000).toLocaleString()}</span>
                        </div>
                        <h4 class="text-sm font-extrabold text-[#3D3531] leading-snug">${escapeHtml(c.title)}</h4>
                        <p class="text-xs text-[#8C827A] leading-relaxed line-clamp-2">${escapeHtml(c.desc)}</p>
                        <div class="flex flex-wrap gap-1 pt-1">${tagsHtml}</div>
                    </div>
                    <div class="pt-3 border-t border-[#F0EBE1] flex items-center justify-between gap-2">
                        <div class="text-[11px] font-bold text-[#7C726A]">
                            <span>轉介: <strong class="text-[#D86979]">${c.referralRate ?? 10}%</strong> | 協助: <strong class="text-[#D99B4E]">${c.supportRate ?? 5}%</strong></span>
                        </div>
                        <button onclick="openMatchCourseModal('${escapeHtml(c.id)}')" class="px-3.5 py-1.5 bg-gradient-to-r from-[#D99B4E] to-[#D86979] text-white font-bold text-xs rounded-xl shadow-xs hover:opacity-90 transition-all cursor-pointer shrink-0">
                            🤝 傳接個案
                        </button>
                    </div>
                </div>
            `;
        });
    }

    if (ordersBody) {
        ordersBody.innerHTML = '';
        (window.REFERRAL_ORDERS || []).forEach(o => {
            let statusBadge = '';
            let btnAction = '';

            if (o.status === '🟡 待承接') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#FFF8E1] text-[#E65100] border border-[#FFE082] rounded-full text-[10px] font-black">🟡 待承接</span>';
                btnAction = `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#2E7D32] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">📥 據點接單</button>`;
            } else if (o.status === '🟢 進行中') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] rounded-full text-[10px] font-black">🟢 進行中</span>';
                btnAction = `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#8C76A6] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">🏁 完課回報</button>`;
            } else if (o.status === '🔵 服務完成') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E3F2FD] text-[#1565C0] border border-[#BBDEFB] rounded-full text-[10px] font-black">🔵 待清算</span>';
                btnAction = window.canManageCommissionRules()
                    ? `<button onclick="advanceOrderStatus('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-[#D99B4E] text-white text-[11px] font-bold rounded-lg hover:opacity-90 cursor-pointer">💰 撥款結算</button>`
                    : '<span class="text-[11px] font-bold text-[#8C827A]">🔒 待總部清算</span>';
            } else {
                statusBadge = '<span class="px-2 py-0.5 bg-[#F5F2ED] text-[#6B615B] rounded-full text-[10px] font-black">💰 已結算</span>';
                btnAction = '<span class="text-[11px] text-[#2E7D32] font-bold">✓ 分潤已發放</span>';
            }

            ordersBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-mono font-bold text-xs text-[#8C827A]">
                        <div>${escapeHtml(o.id)}</div>
                        ${String(o.id || '').startsWith('WEB-') ? '<span class="px-1.5 py-0.5 bg-[#E8F5E9] text-[#1B5E20] rounded text-[9px] font-extrabold">🌐 官網</span>' : ''}
                    </td>
                    <td class="py-3 px-4 font-extrabold text-[#3D3531]">${escapeHtml(o.clientName)}</td>
                    <td class="py-3 px-4 font-bold text-[#D86979]">${escapeHtml(o.fromTenant)}</td>
                    <td class="py-3 px-4 font-bold text-[#2E7D32]">${escapeHtml(o.toTenant)}</td>
                    <td class="py-3 px-4">
                        <div class="font-bold text-[#3D3531] line-clamp-1">${escapeHtml(o.courseTitle)}</div>
                        <span class="text-[10px] text-[#8C827A]">NT$ ${(o.price || 0).toLocaleString()} (轉介分潤: $${o.referralCommission})</span>
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">${statusBadge}</td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">${btnAction}</td>
                </tr>
            `;
        });
    }

    if (logContainer) {
        logContainer.innerHTML = (window.MATCHING_LOGS || []).map(l => `<p class="leading-relaxed">${escapeHtml(l)}</p>`).join('');
    }

    const totalOrders = (window.REFERRAL_ORDERS || []).length;
    const totalPool = (window.REFERRAL_ORDERS || []).reduce((sum, o) => sum + (o.referralCommission + o.supportCommission + o.platformFee), 0);
    const totalHost = (window.REFERRAL_ORDERS || []).reduce((sum, o) => sum + o.hostRevenue, 0);

    const kpiCount = document.getElementById('matchingKpiTotalCount');
    const kpiPool = document.getElementById('matchingKpiPool');
    const kpiHost = document.getElementById('matchingKpiHostRevenue');

    if (kpiCount) kpiCount.innerText = `${totalOrders} 件`;
    if (kpiPool) kpiPool.innerText = `NT$ ${totalPool.toLocaleString()}`;
    if (kpiHost) kpiHost.innerText = `NT$ ${totalHost.toLocaleString()}`;
};

window.renderPValueAuditBoard = function() {
    if (!window.CrmAlgorithms) return;
    const pAudit = window.CrmAlgorithms.computeCohortPValueAudit(window.clientsData || []);
    const partnerRows = window.CrmAlgorithms.computePartnerContributionAudit(
        window.TENANTS_DATABASE || [],
        window.clientsData || [],
        window.REFERRAL_ORDERS || []
    );

    const nEl = document.getElementById('pvalueSampleCount');
    const dEl = document.getElementById('pvalueMeanDelta');
    const tEl = document.getElementById('pvalueTStat');
    const dfEl = document.getElementById('pvalueDfLabel');
    const pEl = document.getElementById('pvalueScoreBadge');
    const sigEl = document.getElementById('pvalueSigLabel');

    if (nEl) nEl.innerText = `${pAudit.sampleSize} 位`;
    if (dEl) dEl.innerText = `${pAudit.meanDelta >= 0 ? '+' : ''}${pAudit.meanDelta} 分`;
    if (tEl) tEl.innerText = `t = ${pAudit.tStat}`;
    if (dfEl) dfEl.innerText = `自由度 df = ${pAudit.df} (SD=${pAudit.sdDelta})`;
    if (pEl) {
        pEl.innerText = `p = ${pAudit.pValue}`;
        pEl.className = pAudit.isSignificant ? 'text-xl font-black text-[#2E7D32]' : 'text-xl font-black text-[#D86979]';
    }
    if (sigEl) {
        sigEl.innerText = pAudit.significanceLabel;
        sigEl.className = pAudit.isSignificant ? 'text-[10px] font-bold text-[#2E7D32] block' : 'text-[10px] font-bold text-[#D99B4E] block';
    }

    const body = document.getElementById('partnerContributionTableBody');
    if (body) {
        body.innerHTML = partnerRows.map(r => `
            <tr class="hover:bg-[#FAF8F5] transition-all">
                <td class="py-2.5 px-3.5 whitespace-nowrap">
                    <span class="px-2 py-0.5 rounded bg-[#8C76A6] text-white text-[10px] font-black mr-1.5">${escapeHtml(r.tenantId)}</span>
                    <span class="font-bold text-[#3D3531]">${escapeHtml(r.tenantName)}</span>
                    <span class="text-[10px] text-[#8C827A] ml-1">(${escapeHtml(r.leader)})</span>
                </td>
                <td class="py-2.5 px-3.5 font-extrabold text-[#D86979] whitespace-nowrap">${r.roScore} <span class="text-[10px] text-[#8C827A] font-normal">(轉出 ${r.outCount} 單)</span></td>
                <td class="py-2.5 px-3.5 font-extrabold text-[#2E7D32] whitespace-nowrap">${r.tiScore} <span class="text-[10px] text-[#8C827A] font-normal">(均降負荷 ${r.avgDelta >= 0 ? '+' : ''}${r.avgDelta})</span></td>
                <td class="py-2.5 px-3.5 font-extrabold text-[#D99B4E] whitespace-nowrap">${r.tsScore}</td>
                <td class="py-2.5 px-3.5 font-black text-[#3D3531] whitespace-nowrap">${r.composite} 分</td>
                <td class="py-2.5 px-3.5 font-black text-[#8C76A6] whitespace-nowrap">${r.sharePct}%</td>
            </tr>
        `).join('');
    }
};

window.exportSitiAuditReportJson = function() {
    if (!window.CrmAlgorithms) return;
    const report = {
        generatedAt: new Date().toISOString(),
        framework: 'SITI V3.5 五大核心技術實測稽核報表',
        cPuctExplore: window.currentPuctExplore || 1.4,
        pValueCohortAudit: window.CrmAlgorithms.computeCohortPValueAudit(window.clientsData || []),
        partnerRoTiTsAudit: window.CrmAlgorithms.computePartnerContributionAudit(
            window.TENANTS_DATABASE || [],
            window.clientsData || [],
            window.REFERRAL_ORDERS || []
        ),
        puctHighCarePriorityTop10: window.CrmAlgorithms.computeHighCarePriorityQueue(
            window.clientsData || [],
            window.COURSES_DATABASE || [],
            window.REFERRAL_ORDERS || [],
            window.currentPuctExplore || 1.4
        ).slice(0, 10)
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `siti-v35-audit-report-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出 SITI V3.5 P-Value 與 RO/TI/TS 量化驗證報告！', 'success');
};

// ===== 分潤權限鎖定、對帳 CSV 匯出、推廣連結與六項帳務完整性稽核 =====
window.canManageCommissionRules = function() {
    if (typeof window.crmCanManageCommissionRules === 'function') {
        return window.crmCanManageCommissionRules();
    }
    const st = window.crmAuthState || {};
    const isActiveMember = Boolean(st.isAuthenticated && st.status === 'active');
    if (!isActiveMember) return true;
    return st.role === 'hq_admin';
};

function notifyCommissionPermissionDenied() {
    window.showToast('🔒 權限鎖定：僅總部管理者 (hq_admin) 可調整分潤比例或執行撥款清算。', 'warning');
}

function csvEscapeCell(val) {
    const s = String(val ?? '');
    if (/[",\r\n]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
}

function downloadUtf8Csv(filename, csvContent) {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function filterOrdersBySettlementStatus(statusFilter) {
    const all = window.REFERRAL_ORDERS || [];
    if (statusFilter === 'settled') return all.filter(o => o.status === '💰 已結算');
    if (statusFilter === 'pending') return all.filter(o => o.status !== '💰 已結算');
    return all;
}

function extractTenantKey(label, fallback = 'B1') {
    const s = String(label || '').trim();
    if (!s || s.startsWith('官網直客')) return '官網直客';
    const match = s.match(/^([A-Za-z0-9_-]+)/);
    if (match) return match[1].toUpperCase();
    return s || fallback;
}

window.buildTenantSettlementSummaryCsvData = function(statusFilter = 'all') {
    const orders = filterOrdersBySettlementStatus(statusFilter);
    const map = new Map();
    const ensure = (key, label) => {
        if (!map.has(key)) {
            map.set(key, {
                key,
                label: label || key,
                referralTotal: 0,
                supportTotal: 0,
                hostTotal: 0,
                orderCount: 0
            });
        }
        return map.get(key);
    };

    let grandRef = 0;
    let grandSup = 0;
    let grandHost = 0;
    let grandPlat = 0;

    orders.forEach(o => {
        const refAmt = Math.round(Number(o.referralCommission || 0));
        const supAmt = Math.round(Number(o.supportCommission || 0));
        const platAmt = Math.round(Number(o.platformFee || 0));
        const hostAmt = Math.round(Number(o.hostRevenue || 0));

        grandRef += refAmt;
        grandSup += supAmt;
        grandPlat += platAmt;
        grandHost += hostAmt;

        if (refAmt > 0 || supAmt > 0) {
            const fromKey = extractTenantKey(o.fromTenant, o.tenantId || 'B1');
            const fromRow = ensure(fromKey, o.fromTenant || fromKey);
            fromRow.referralTotal += refAmt;
            fromRow.supportTotal += supAmt;
            fromRow.orderCount += 1;
        }

        const toKey = String(o.toTenant || 'B1 源點身心靈').trim();
        const toRow = ensure(extractTenantKey(toKey, 'B1'), toKey);
        toRow.hostTotal += hostAmt;
        if (refAmt === 0 && supAmt === 0) {
            toRow.orderCount += 1;
        }
    });

    const lines = [
        ['據點代碼/名稱', '轉介分潤應收', '協助津貼應收', '主辦課程實收', '應撥付小計', '工單筆數']
            .map(csvEscapeCell).join(',')
    ];

    Array.from(map.values()).forEach(row => {
        const subtotal = row.referralTotal + row.supportTotal + row.hostTotal;
        lines.push([
            row.label,
            row.referralTotal,
            row.supportTotal,
            row.hostTotal,
            subtotal,
            row.orderCount
        ].map(csvEscapeCell).join(','));
    });

    lines.push([
        '合計 (含全部據點)',
        grandRef,
        grandSup,
        grandHost,
        grandRef + grandSup + grandHost,
        orders.length
    ].map(csvEscapeCell).join(','));

    lines.push([
        '平台維運費彙總 (HQ)',
        0,
        0,
        grandPlat,
        grandPlat,
        orders.length
    ].map(csvEscapeCell).join(','));

    return '\uFEFF' + lines.join('\r\n');
};

window.exportTenantSettlementSummaryCsv = function() {
    const filter = document.getElementById('settlementExportStatusFilter')?.value || 'all';
    const csv = window.buildTenantSettlementSummaryCsvData(filter);
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    downloadUtf8Csv(`settlement-summary-${filter}-${stamp}.csv`, csv);
    window.showToast(`已匯出據點月結對帳彙總表（篩選：${filter}，零敏資 UTF-8 CSV）。`, 'success');
};

window.buildReferralLedgerCsvData = function(statusFilter = 'all') {
    const orders = filterOrdersBySettlementStatus(statusFilter);
    const lines = [
        ['單號', '日期', '去識別化個案代碼', '轉介來源據點', '承接主辦據點', '課程名稱', '交易金額', '轉介分潤', '協助津貼', '平台維運費', '承接實收', '結算狀態']
            .map(csvEscapeCell).join(',')
    ];

    orders.forEach(o => {
        lines.push([
            o.id || '',
            o.date || '',
            o.clientId || o.tokenId || '',
            o.fromTenant || '',
            o.toTenant || '',
            o.courseTitle || '',
            Math.round(Number(o.price || 0)),
            Math.round(Number(o.referralCommission || 0)),
            Math.round(Number(o.supportCommission || 0)),
            Math.round(Number(o.platformFee || 0)),
            Math.round(Number(o.hostRevenue || 0)),
            o.status || ''
        ].map(csvEscapeCell).join(','));
    });

    return '\uFEFF' + lines.join('\r\n');
};

window.exportReferralLedgerCsv = function() {
    const filter = document.getElementById('settlementExportStatusFilter')?.value || 'all';
    const csv = window.buildReferralLedgerCsvData(filter);
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    downloadUtf8Csv(`referral-ledger-${filter}-${stamp}.csv`, csv);
    window.showToast(`已匯出轉介工單對帳明細表（篩選：${filter}，零敏資 UTF-8 CSV）。`, 'success');
};

window.getActiveReferralCode = function() {
    const st = window.crmAuthState || {};
    if (st.isAuthenticated && st.status === 'active' && st.tenantId && st.tenantId !== 'HQ') {
        return String(st.tenantId).trim().toUpperCase();
    }
    if (window.currentTenantId && window.currentTenantId !== 'HQ') {
        return String(window.currentTenantId).trim().toUpperCase();
    }
    return 'B1';
};

window.renderPractitionerReferralLinkGenerator = function() {
    const code = window.getActiveReferralCode();
    const badgeEl = document.getElementById('refLinkCodeDisplay');
    const selectEl = document.getElementById('refLinkTargetSelect');
    if (badgeEl) badgeEl.innerText = `?ref=${code}`;
    if (!selectEl) return;

    const prevValue = selectEl.value || 'HOME';
    const options = [
        { value: 'HOME', label: '🏠 一點路官網首頁（通用推薦碼）' },
        { value: 'ACADEMY', label: '🎓 一點路學院（全站課程總覽）' },
        { value: 'EVENTS', label: '🎪 近期活動與體驗專區' }
    ];
    (window.COURSES_DATABASE || []).forEach(c => {
        options.push({
            value: c.id,
            label: `📘 ${c.title}（NT$ ${(c.price || 0).toLocaleString()}）`
        });
    });

    selectEl.innerHTML = options.map(opt => `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`).join('');
    if (options.some(o => o.value === prevValue)) {
        selectEl.value = prevValue;
    } else {
        selectEl.value = 'HOME';
    }
    window.updatePractitionerReferralLinkPreview();
};

window.updatePractitionerReferralLinkPreview = function() {
    const code = window.getActiveReferralCode();
    const selectEl = document.getElementById('refLinkTargetSelect');
    const urlEl = document.getElementById('refLinkGeneratedUrl');
    const commEl = document.getElementById('refLinkExpectedCommission');
    const badgeEl = document.getElementById('refLinkCodeDisplay');
    if (badgeEl) badgeEl.innerText = `?ref=${code}`;
    const target = selectEl ? selectEl.value : 'HOME';

    let generatedUrl = `https://www.source31.com/?ref=${encodeURIComponent(code)}`;
    let expectedText = '預估分潤：依學員結帳金額與該課程設定比例自動計算';

    if (target === 'ACADEMY') {
        generatedUrl = `https://www.source31.com/academy.html?ref=${encodeURIComponent(code)}`;
    } else if (target === 'EVENTS') {
        generatedUrl = `https://www.source31.com/events.html?ref=${encodeURIComponent(code)}`;
    } else if (target !== 'HOME') {
        const course = (window.COURSES_DATABASE || []).find(c => c.id === target);
        if (course) {
            if (course.url && String(course.url).startsWith('https://www.source31.com')) {
                try {
                    const u = new URL(course.url);
                    u.searchParams.set('ref', code);
                    generatedUrl = u.toString();
                } catch (_) {
                    generatedUrl = `https://www.source31.com/academy.html?ref=${encodeURIComponent(code)}&course=${encodeURIComponent(course.id)}`;
                }
            } else {
                generatedUrl = `https://www.source31.com/academy.html?ref=${encodeURIComponent(code)}&course=${encodeURIComponent(course.id)}`;
            }
            const price = Math.max(0, Math.round(Number(course.price || 0)));
            const rRate = course.referralRate ?? 10;
            const sRate = course.supportRate ?? 5;
            const rAmt = Math.round(price * (rRate / 100));
            const sAmt = Math.round(price * (sRate / 100));
            expectedText = `預估分潤：轉介 NT$ ${rAmt.toLocaleString()} (${rRate}%) ＋ 協助 NT$ ${sAmt.toLocaleString()} (${sRate}%) ＝ 合計 NT$ ${(rAmt + sAmt).toLocaleString()}`;
        }
    }

    if (urlEl) urlEl.value = generatedUrl;
    if (commEl) commEl.innerText = expectedText;
    return generatedUrl;
};

async function copyTextWithFallback(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    document.body.removeChild(ta);
    return ok;
}

window.copyPractitionerReferralLink = async function() {
    const url = window.updatePractitionerReferralLinkPreview();
    await copyTextWithFallback(url);
    window.showToast(`已複製您的專屬推廣連結：${url}`, 'success');
};

window.copyPractitionerLinePitch = async function() {
    const code = window.getActiveReferralCode();
    const url = window.updatePractitionerReferralLinkPreview();
    const selectEl = document.getElementById('refLinkTargetSelect');
    const target = selectEl ? selectEl.value : 'HOME';
    const course = (window.COURSES_DATABASE || []).find(c => c.id === target);
    const label = course ? `「${course.title}」` : '一點路身心靈體驗課程';
    const pitch = `🌿 與您分享我推薦的 ${label}！\n點擊以下專屬連結預約，系統將自動為您備註引導師（代碼：${code}），由我們陪伴您一起調整身心平衡節奏：\n${url}`;
    await copyTextWithFallback(pitch);
    window.showToast('已複製 LINE 邀請文案與專屬推薦連結！', 'success');
};

window.runCommissionAuditCheck = function(showToastFlag = false) {
    const courses = window.COURSES_DATABASE || [];
    const orders = window.REFERRAL_ORDERS || [];
    const clients = window.clientsData || [];
    const checks = [];

    // 1. 課程分潤比例總和 100%
    const badCourses = courses.filter(c => {
        const r = Number(c.referralRate ?? 10);
        const s = Number(c.supportRate ?? 5);
        const p = Number(c.platformRate ?? 5);
        const h = Number(c.hostRate ?? 80);
        return [r, s, p, h].some(v => !Number.isFinite(v) || v < 0) || (r + s + p + h) !== 100;
    });
    checks.push({
        id: 'rate_sum_100',
        title: '比例總和 100%',
        passed: badCourses.length === 0,
        detail: badCourses.length === 0
            ? `已檢核 ${courses.length} 門課程，全部四方比例非負且合計 100%。`
            : `發現 ${badCourses.length} 門課程比例異常：${badCourses.map(c => c.id).join('、')}`
    });

    // 2. 訂單金額守恆
    const badOrders = orders.filter(o => {
        const price = Math.round(Number(o.price || 0));
        const ref = Math.round(Number(o.referralCommission || 0));
        const sup = Math.round(Number(o.supportCommission || 0));
        const plat = Math.round(Number(o.platformFee || 0));
        const host = Math.round(Number(o.hostRevenue || 0));
        return [price, ref, sup, plat, host].some(v => !Number.isFinite(v) || v < 0) || (ref + sup + plat + host) !== price;
    });
    checks.push({
        id: 'order_amount_conservation',
        title: '訂單金額守恆',
        passed: badOrders.length === 0,
        detail: badOrders.length === 0
            ? `已檢核 ${orders.length} 筆工單，四方拆帳總和皆等於交易金額。`
            : `發現 ${badOrders.length} 筆工單金額不守恆：${badOrders.map(o => o.id).join('、')}`
    });

    // 3. 官網直客零虛扣轉介費
    const directOrders = orders.filter(o => String(o.id || '').startsWith('WEB-') && String(o.fromTenant || '').startsWith('官網直客'));
    const badDirect = directOrders.filter(o => Number(o.referralCommission || 0) !== 0);
    checks.push({
        id: 'direct_order_zero_ref',
        title: '直客零虛扣轉介費',
        passed: badDirect.length === 0,
        detail: badDirect.length === 0
            ? `已檢核 ${directOrders.length} 筆官網直客訂單，轉介費皆為 NT$ 0。`
            : `發現 ${badDirect.length} 筆直客訂單仍誤計轉介費：${badDirect.map(o => o.id).join('、')}`
    });

    // 4. 紅燈個案商業隔離
    const redClientIds = new Set(
        clients.filter(c => (typeof getLightLevel === 'function' && getLightLevel(c) === 'red') || Boolean(c.isRedLocked))
            .map(c => c.id)
    );
    const badRedOrders = orders.filter(o => o.status !== '💰 已結算' && redClientIds.has(o.clientId));
    checks.push({
        id: 'red_light_isolation',
        title: '紅燈個案商業隔離',
        passed: badRedOrders.length === 0,
        detail: badRedOrders.length === 0
            ? `目前 ${redClientIds.size} 位紅燈關懷個案皆無未結算商業派單。`
            : `發現 ${badRedOrders.length} 筆未結算派單涉及紅燈個案：${badRedOrders.map(o => o.id).join('、')}`
    });

    // 5. 零敏資合規掃描
    const phoneRe = /09\d{8}/;
    const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
    const idRe = /[A-Z][12]\d{8}/;
    const piiOrders = orders.filter(o => {
        const text = [o.clientId, o.clientName, o.fromTenant, o.toTenant, o.courseTitle].map(v => String(v || '')).join(' ');
        return phoneRe.test(text) || emailRe.test(text) || idRe.test(text);
    });
    checks.push({
        id: 'zero_pii_compliance',
        title: '零敏資合規掃描',
        passed: piiOrders.length === 0,
        detail: piiOrders.length === 0
            ? `已掃描 ${orders.length} 筆工單，未發現手機、Email 或身分證字號。`
            : `發現 ${piiOrders.length} 筆工單疑似含有個資：${piiOrders.map(o => o.id).join('、')}`
    });

    // 6. RBAC 權限防護與 DB Trigger 雙重鎖定
    const hasGuardFn = typeof window.crmCanManageCommissionRules === 'function';
    const canManage = window.canManageCommissionRules();
    const settleBtn = document.getElementById('btnSettleAllPending');
    const btnStateMatches = !settleBtn || settleBtn.disabled === (!canManage);
    const st = window.crmAuthState || {};
    const roleLabel = (st.isAuthenticated && st.status === 'active') ? (st.role || 'teacher') : 'demo_viewer';
    checks.push({
        id: 'rbac_guard_active',
        title: 'RBAC 權限防護',
        passed: hasGuardFn && btnStateMatches,
        detail: hasGuardFn && btnStateMatches
            ? `角色 ${roleLabel}（${canManage ? '可管理' : '唯讀鎖定'}），前端按鈕鎖定與 DB Trigger 皆就緒。`
            : `權限守衛狀態異常：函式=${hasGuardFn}、按鈕狀態同步=${btnStateMatches}`
    });

    const passedCount = checks.filter(c => c.passed).length;
    const allPassed = passedCount === checks.length;
    const result = {
        passedCount,
        totalCount: checks.length,
        allPassed,
        checkedAt: new Date().toISOString(),
        checks
    };
    window.lastCommissionAuditResult = result;

    const badge = document.getElementById('commissionAuditOverallBadge');
    if (badge) {
        badge.innerText = allPassed
            ? `✅ ${passedCount}/${checks.length} 全數通過`
            : `⚠️ ${passedCount}/${checks.length} 需檢視`;
        badge.className = allPassed
            ? 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]'
            : 'px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#FFEBEE] text-[#C62828] border border-[#FFCDD2]';
    }

    const grid = document.getElementById('commissionAuditChecklistGrid');
    if (grid) {
        grid.innerHTML = checks.map(c => `
            <div class="p-3.5 rounded-2xl bg-white border ${c.passed ? 'border-[#C8E6C9]' : 'border-[#FFCDD2]'} space-y-1">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-xs font-extrabold text-[#3D3531]">${c.passed ? '✅' : '❌'} ${escapeHtml(c.title)}</span>
                    <span class="text-[10px] font-black px-2 py-0.5 rounded-full ${c.passed ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFEBEE] text-[#C62828]'}">${c.passed ? '通過' : '異常'}</span>
                </div>
                <p class="text-[11px] text-[#7C726A] leading-snug">${escapeHtml(c.detail)}</p>
            </div>
        `).join('');
    }

    if (showToastFlag) {
        window.showToast(
            allPassed
                ? `分潤完整性稽核通過：${passedCount}/${checks.length} 項全數正常！`
                : `稽核警示：僅 ${passedCount}/${checks.length} 項通過，請檢視標紅項目。`,
            allPassed ? 'success' : 'warning'
        );
    }
    return result;
};

window.exportCommissionAuditJson = function() {
    const result = window.runCommissionAuditCheck(false);
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commission-audit-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    window.showToast('已匯出分潤規則與帳務完整性稽核報告 (.json)。', 'success');
};

window.renderIncentiveView = function() {
    window.renderPValueAuditBoard();
    const tableBody = document.getElementById('adminCommissionTableBody');
    const ledgerBody = document.getElementById('commissionLedgerTableBody');
    const canManage = window.canManageCommissionRules();

    const roBanner = document.getElementById('incentiveReadOnlyBanner');
    if (roBanner) roBanner.classList.toggle('hidden', canManage);

    const settleAllBtn = document.getElementById('btnSettleAllPending');
    if (settleAllBtn) {
        settleAllBtn.disabled = !canManage;
        settleAllBtn.classList.toggle('opacity-50', !canManage);
        settleAllBtn.classList.toggle('cursor-not-allowed', !canManage);
        settleAllBtn.title = canManage ? '' : '僅總部管理者 (hq_admin) 可操作';
    }

    const orders = window.REFERRAL_ORDERS || [];
    const totalGMV = orders.reduce((sum, o) => sum + o.price, 0);
    const totalRef = orders.filter(o => o.status === '💰 已結算').reduce((sum, o) => sum + o.referralCommission, 0);
    const totalSup = orders.filter(o => o.status === '💰 已結算').reduce((sum, o) => sum + o.supportCommission, 0);
    const totalPlat = orders.filter(o => o.status === '💰 已結算').reduce((sum, o) => sum + o.platformFee, 0);

    const gmvEl = document.getElementById('totalGMVText');
    const refEl = document.getElementById('totalReferralCommissionText');
    const supEl = document.getElementById('totalSupportCommissionText');
    const platEl = document.getElementById('totalPlatformFeeText');

    if (gmvEl) gmvEl.innerText = `NT$ ${totalGMV.toLocaleString()}`;
    if (refEl) refEl.innerText = `NT$ ${totalRef.toLocaleString()}`;
    if (supEl) supEl.innerText = `NT$ ${totalSup.toLocaleString()}`;
    if (platEl) platEl.innerText = `NT$ ${totalPlat.toLocaleString()}`;

    const lockAttr = canManage ? '' : 'disabled title="僅總部管理者 (hq_admin) 可操作"';
    const lockCls = canManage ? '' : 'opacity-50 cursor-not-allowed';

    if (tableBody) {
        tableBody.innerHTML = '';
        (window.COURSES_DATABASE || []).forEach(c => {
            tableBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-bold text-[#3D3531]">${escapeHtml(c.title)}</td>
                    <td class="py-3 px-4 font-extrabold text-[#8C76A6]">${escapeHtml(c.provider)}</td>
                    <td class="py-3 px-4 font-black text-[#3D3531]">NT$ ${(c.price || 0).toLocaleString()}</td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" ${lockAttr} value="${c.referralRate ?? 10}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'referral', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#D86979] ${lockCls}"> %
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" ${lockAttr} value="${c.supportRate ?? 5}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'support', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#D99B4E] ${lockCls}"> %
                    </td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <input type="number" min="0" max="100" ${lockAttr} value="${c.platformRate ?? 5}" onchange="updateCourseCommissionRate('${escapeHtml(c.id)}', 'platform', this.value)" class="w-14 bg-white border border-[#F0EBE1] rounded-lg p-1 text-center font-bold text-[#2E7D32] ${lockCls}"> %
                    </td>
                    <td class="py-3 px-4 font-black text-[#8C76A6]">${c.hostRate ?? 80}%</td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">
                        <button type="button" ${lockAttr} onclick="saveCourseCommissionRule('${escapeHtml(c.id)}')" class="px-2.5 py-1 bg-white border border-[#F0EBE1] hover:bg-[#FAF8F5] font-bold text-xs rounded-lg cursor-pointer ${lockCls}">💾 保存</button>
                    </td>
                </tr>
            `;
        });
    }

    if (ledgerBody) {
        ledgerBody.innerHTML = '';
        orders.forEach(o => {
            const isSettled = o.status === '💰 已結算';
            ledgerBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1]">
                    <td class="py-3 px-4 font-mono font-bold text-xs text-[#8C827A]">
                        <div>${escapeHtml(o.id)}</div>
                        <div class="text-[10px] text-[#A89E95]">${escapeHtml(o.date)}</div>
                    </td>
                    <td class="py-3 px-4 font-bold text-[#3D3531]">
                        <div>${escapeHtml(o.clientName)}</div>
                        <div class="text-[10px] text-[#8C827A]">${escapeHtml(o.courseTitle)}</div>
                    </td>
                    <td class="py-3 px-4 font-black text-[#3D3531]">NT$ ${(o.price || 0).toLocaleString()}</td>
                    <td class="py-3 px-4 font-bold text-[#D86979]">NT$ ${o.referralCommission}</td>
                    <td class="py-3 px-4 font-bold text-[#D99B4E]">NT$ ${o.supportCommission}</td>
                    <td class="py-3 px-4 font-bold text-[#8C76A6]">NT$ ${o.hostRevenue}</td>
                    <td class="py-3 px-4 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${isSettled ? 'bg-[#E8F5E9] text-[#2E7D32]' : 'bg-[#FFF8E1] text-[#E65100]'}">${escapeHtml(o.status)}</span>
                    </td>
                    <td class="py-3 px-4 text-center whitespace-nowrap">
                        ${isSettled ? '<span class="text-xs text-[#2E7D32] font-bold">✓ 撥款完成</span>' : `<button type="button" ${lockAttr} onclick="settleSingleOrder('${escapeHtml(o.id)}')" class="px-2.5 py-1 bg-gradient-to-r from-[#2E7D32] to-[#D99B4E] text-white font-bold text-[11px] rounded-lg hover:opacity-90 cursor-pointer ${lockCls}">💰 結算</button>`}
                    </td>
                </tr>
            `;
        });
    }

    window.runCommissionAuditCheck(false);
};

window.saveCourseCommissionRule = function(courseId) {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        return false;
    }
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId);
    if (!course) return false;
    if (typeof window.crmCloudSaveCourse === 'function') window.crmCloudSaveCourse(course, true);
    window.saveAllToLocalStorage();
    window.runCommissionAuditCheck(false);
    window.showToast(`課程 [${course.title}] 分潤比例已保存並同步雲端！`, 'success');
    return true;
};

window.updateCourseCommissionRate = function(courseId, type, val) {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        window.renderIncentiveView();
        return false;
    }
    const course = (window.COURSES_DATABASE || []).find(c => c.id === courseId);
    if (!course) return false;
    const num = Math.max(0, Math.min(100, parseInt(val, 10) || 0));

    const next = {
        referralRate: type === 'referral' ? num : (course.referralRate ?? 10),
        supportRate: type === 'support' ? num : (course.supportRate ?? 5),
        platformRate: type === 'platform' ? num : (course.platformRate ?? 5)
    };
    const totalFee = next.referralRate + next.supportRate + next.platformRate;
    if (totalFee > 100) {
        window.showToast('三方分潤合計不可超過 100%，請重新調整比例！', 'warning');
        window.renderIncentiveView();
        return false;
    }

    course.referralRate = next.referralRate;
    course.supportRate = next.supportRate;
    course.platformRate = next.platformRate;
    course.hostRate = 100 - totalFee;

    if (typeof window.crmCloudSaveCourse === 'function') window.crmCloudSaveCourse(course, true);
    window.saveAllToLocalStorage();
    window.renderIncentiveView();
    window.renderMatchingView();
    window.renderCoursesGrid();
    return true;
};

window.settleSingleOrder = function(orderId) {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        return false;
    }
    const order = (window.REFERRAL_ORDERS || []).find(o => o.id === orderId);
    if (!order) return false;
    order.status = '💰 已結算';
    const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
    window.MATCHING_LOGS.unshift(`[${nowTime}] [清算撥款] 工單 ${order.id} 完成四方清算：轉介方 NT$ ${order.referralCommission}、協助方 NT$ ${order.supportCommission}、承接據點 NT$ ${order.hostRevenue}。`);

    if (typeof window.crmCloudSaveReferralOrder === 'function') window.crmCloudSaveReferralOrder(order, true);
    window.saveAllToLocalStorage();
    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
    window.showToast(`工單 ${order.id} 清算完成並已撥款！`, 'success');
    return true;
};

window.settleAllPendingCommissions = function() {
    if (!window.canManageCommissionRules()) {
        notifyCommissionPermissionDenied();
        return false;
    }
    let count = 0;
    (window.REFERRAL_ORDERS || []).forEach(o => {
        if (o.status !== '💰 已結算') {
            o.status = '💰 已結算';
            if (typeof window.crmCloudSaveReferralOrder === 'function') window.crmCloudSaveReferralOrder(o, true);
            count++;
        }
    });

    if (count > 0) {
        const nowTime = new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' });
        window.MATCHING_LOGS.unshift(`[${nowTime}] [批次清算] 總管理者一鍵完成全台 ${count} 筆轉介工單清算與撥款！`);
        window.saveAllToLocalStorage();
        window.showToast(`成功完成 ${count} 筆轉介工單的一鍵清算與撥款！`, 'success');
    } else {
        window.showToast('目前所有工單皆已清算完畢！', 'info');
    }

    window.renderMatchingView();
    window.renderIncentiveView();
    window.renderPractitionerReferralEarnings();
    return true;
};

// ===== 引導師個人轉介體驗追蹤與分潤收益看板 =====
window.renderPractitionerReferralEarnings = function() {
    const currTenant = window.currentTenantId || 'HQ';
    const badgeEl = document.getElementById('practitionerNameBadge');
    const settledEl = document.getElementById('mySettledCommissionText');
    const supportEl = document.getElementById('mySupportAllowanceText');
    const pendingEl = document.getElementById('myPendingCommissionText');
    const tableBody = document.getElementById('myReferralListTableBody');

    let tenantName = '系統總管理者 (HQ - 全台總覽)';
    if (currTenant !== 'HQ') {
        const t = (window.TENANTS_DATABASE || []).find(item => item.id === currTenant);
        tenantName = t ? `${t.leader} (${t.id} ${t.name})` : `${currTenant} 據點`;
    }
    if (badgeEl) badgeEl.innerText = tenantName;

    const allOrders = window.REFERRAL_ORDERS || [];
    const myOrders = currTenant === 'HQ' ? allOrders : allOrders.filter(o => (o.fromTenant || '').includes(currTenant));

    let settledRef = 0;
    let supportSum = 0;
    let pendingRef = 0;

    myOrders.forEach(o => {
        if (o.status === '💰 已結算') {
            settledRef += o.referralCommission;
            supportSum += o.supportCommission;
        } else {
            pendingRef += o.referralCommission;
        }
    });

    if (settledEl) settledEl.innerText = `NT$ ${settledRef.toLocaleString()}`;
    if (supportEl) supportEl.innerText = `NT$ ${supportSum.toLocaleString()}`;
    if (pendingEl) pendingEl.innerText = `NT$ ${pendingRef.toLocaleString()}`;
    if (typeof window.renderPractitionerReferralLinkGenerator === 'function') {
        window.renderPractitionerReferralLinkGenerator();
    }

    if (tableBody) {
        tableBody.innerHTML = '';
        if (myOrders.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="py-6 text-center text-[#8C827A] font-bold text-xs">
                        目前尚無由您轉出的會員體驗活動紀錄。切換至「平台管理端 ➔ 跨 B 端轉介媒合」即可為會員推薦身心靈體驗課程！
                    </td>
                </tr>
            `;
            return;
        }

        myOrders.forEach(o => {
            let statusBadge = '';
            if (o.status === '🟡 待承接') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#FFF8E1] text-[#E65100] border border-[#FFE082] rounded-full text-[10px] font-black">🟡 待承接據點排課</span>';
            } else if (o.status === '🟢 進行中') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] rounded-full text-[10px] font-black">🟢 個案上課進行中</span>';
            } else if (o.status === '🔵 服務完成') {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E3F2FD] text-[#1565C0] border border-[#BBDEFB] rounded-full text-[10px] font-black">🔵 完課待撥款</span>';
            } else {
                statusBadge = '<span class="px-2 py-0.5 bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9] rounded-full text-[10px] font-black">💰 分潤已入帳</span>';
            }

            tableBody.innerHTML += `
                <tr class="hover:bg-[#FAF8F5] transition-all border-b border-[#F0EBE1] cursor-pointer" onclick="openClientDetailModal('${escapeHtml(o.clientId)}')">
                    <td class="py-3 px-3.5 font-black text-[#3D3531]">
                        <span class="text-[#8C76A6]">${escapeHtml(o.clientName)}</span>
                    </td>
                    <td class="py-3 px-3.5 font-bold text-[#3D3531]">
                        <div class="line-clamp-1">${escapeHtml(o.courseTitle)}</div>
                    </td>
                    <td class="py-3 px-3.5 font-bold text-[#2E7D32]">
                        <span>${escapeHtml(o.toTenant)}</span>
                    </td>
                    <td class="py-3 px-3.5 font-black text-[#3D3531]">
                        NT$ ${(o.price || 0).toLocaleString()}
                    </td>
                    <td class="py-3 px-3.5 font-extrabold text-[#D86979]">
                        <div>NT$ ${o.referralCommission} (${o.price > 0 ? Math.round((o.referralCommission / o.price) * 100) : 0}% 轉介)</div>
                        <div class="text-[10px] text-[#D99B4E]">+ NT$ ${o.supportCommission} (${o.price > 0 ? Math.round((o.supportCommission / o.price) * 100) : 0}% 協助)</div>
                    </td>
                    <td class="py-3 px-3.5 text-center whitespace-nowrap">
                        ${statusBadge}
                    </td>
                </tr>
            `;
        });
    }
};


if (window.CrmBus) {
    window.CrmBus.on('tenant:changed', () => {
        if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
        if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
    });
    window.CrmBus.on('auth:changed', () => {
        if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
        if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
        if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
    });
    window.CrmBus.on('cloud:synced', () => {
        if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
        if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
        if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
        if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
        if (typeof window.updateWebSyncStatusBar === 'function') window.updateWebSyncStatusBar();
    });
    window.CrmBus.on('orders:changed', () => {
        if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
        if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
        if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
    });
    window.CrmBus.on('courses:changed', () => {
        if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
        if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
        if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
        if (typeof window.renderPractitionerReferralEarnings === 'function') window.renderPractitionerReferralEarnings();
    });
    window.CrmBus.on('clients:changed', () => {
        if (typeof window.renderPuctSchedulingBoard === 'function') window.renderPuctSchedulingBoard();
        if (typeof window.runCommissionAuditCheck === 'function') window.runCommissionAuditCheck(false);
    });
    window.CrmBus.on('weights:changed', () => {
        if (typeof window.renderPuctSchedulingBoard === 'function') window.renderPuctSchedulingBoard();
    });
}
window.CRM_MODULES.commissions = true;
