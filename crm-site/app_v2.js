// =========================================================================
// 🚀 一點路 AI CRM 精簡啟動入口檔 (app_v2.js)
// 各功能模組已拆至 modules/*.js，透過 window.CrmBus 事件匯流排鬆耦合連動
// =========================================================================
// ===== Esc 鍵關閉 Modal =====
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    window.closeClientDetailModal();
    window.closeAddClientModal();
    window.closeSurveyModal();
    window.closeEvalFiveCoreModal();
    window.closeAddCourseModal();
    window.closeMatchModal();
    window.closeAddTenantModal();
    window.closeEditMyProfileModal();
    window.closeMedicalReferralModal();
    window.closeExpertRulesModal();
    window.closeLocalVaultModal();
    window.closeOpsGuideModal();
    window.closeGoLiveWizardModal();
    if (typeof window.closeCrmLoginModal === 'function') window.closeCrmLoginModal();
    if (typeof window.closeManageMemberModal === 'function') window.closeManageMemberModal();
});


// ===== 系統啟動初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    if (typeof window.loadAllFromLocalStorage === 'function') window.loadAllFromLocalStorage();
    (window.clientsData || []).forEach(c => {
        if (!c.aiPrescription && typeof window.rebuildClientPrescription === 'function') window.rebuildClientPrescription(c);
    });
    if (typeof window.ensureSitiLabDataLoaded === 'function') window.ensureSitiLabDataLoaded();
    if (typeof window.updateOperatingModeBadge === 'function') window.updateOperatingModeBadge();
    if (typeof window.updateLocalVaultUiState === 'function') window.updateLocalVaultUiState();
    if (typeof window.syncTenantSelects === 'function') window.syncTenantSelects();
    if (typeof window.syncAllClientSelects === 'function') window.syncAllClientSelects();
    if (typeof window.changeTenantContext === 'function') window.changeTenantContext(window.currentTenantId || 'HQ');
    if (typeof window.renderCoursesGrid === 'function') window.renderCoursesGrid();
    if (typeof window.renderEcoDirectory === 'function') window.renderEcoDirectory();
    if (typeof window.renderMatchingView === 'function') window.renderMatchingView();
    if (typeof window.renderIncentiveView === 'function') window.renderIncentiveView();
    if (typeof window.renderTenantsList === 'function') window.renderTenantsList();
    if (typeof window.renderTenantMembersSection === 'function') window.renderTenantMembersSection();
    if (typeof window.renderMeshBroadcasts === 'function') window.renderMeshBroadcasts();
    if (typeof window.renderAnalyticsView === 'function') window.renderAnalyticsView();

    const nlpSelect = document.getElementById('nlpClientSelect');
    const voiceFieldId = document.getElementById('voiceFieldClientId');
    if (nlpSelect && voiceFieldId) {
        voiceFieldId.value = nlpSelect.value || 'C001';
        nlpSelect.addEventListener('change', () => {
            voiceFieldId.value = nlpSelect.value || 'C001';
        });
    }

    if (typeof window.crmCloudBootstrap === 'function') {
        window.crmCloudBootstrap();
    }
});
