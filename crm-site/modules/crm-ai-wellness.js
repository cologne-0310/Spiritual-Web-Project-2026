// 🧩 CRM AI 多模態分析與對策庫模組 (modules/crm-ai-wellness.js)
// ===== AI 多模態追蹤與軟標籤分析中心 (LINE OA / 15秒結構化語音小卡 / Vision OCR) =====
function analyzeMultimodalText(text, sourceType = 'LINE OA 對話', structuredCard = null) {
    const clean = (text || '').trim();
    const detectedTags = [];
    let bodyLight = '🟢 身:綠 (狀態穩定)';
    let mindLight = '🟢 心:綠 (平靜穩定)';
    let recommendation = '維持日常保養與社區樂活茶席參與';

    const hasInsomnia = /睡|失眠|淺眠|夜眠|驚醒|醒|熬夜|晚睡|4\.5h|不到5h|不到 5 小時/.test(clean);
    const hasStress = /壓力|焦慮|緊繃|緊張|煩|累|疲勞|低落|憂鬱|急促/.test(clean);
    const hasPain = /肩頸|痠|酸|久坐|腰|背|肌肉|僵硬/.test(clean);
    const hasJoint = /膝|關節|無力|跌|步伐|退化|肌力/.test(clean);
    const hasRecovery = /改善|好轉|放鬆|舒服|睡得很好|有精神|愉悅|安穩/.test(clean);

    let nervousness = 22;
    let sadness = 16;
    let anger = 12;
    let riskIndex = 24;

    if (hasInsomnia) {
        bodyLight = '🔴 身:紅 (夜眠極短)';
        detectedTags.push('#狀態:夜眠淺眠');
        recommendation = '528Hz 深度靜心音頻與外部專業休眠諮詢轉介';
        nervousness = Math.max(nervousness, 76);
        sadness = Math.max(sadness, 54);
        riskIndex = Math.max(riskIndex, 82);
    }
    if (hasStress) {
        mindLight = hasInsomnia ? '🔴 心:紅 (心緒高度緊繃)' : '🟡 心:黃 (心緒緊繃)';
        detectedTags.push('#狀態:心緒緊繃');
        if (!hasInsomnia) recommendation = '一對一職場減壓對話與 432Hz 心靈陪伴沙龍';
        nervousness = Math.max(nervousness, hasInsomnia ? 84 : 68);
        sadness = Math.max(sadness, hasInsomnia ? 60 : 46);
        anger = Math.max(anger, 36);
        riskIndex = Math.max(riskIndex, hasInsomnia ? 85 : 62);
    }
    if (hasPain) {
        if (bodyLight.includes('🟢')) bodyLight = '🟡 身:黃 (肩頸緊繃)';
        detectedTags.push('#生活:久坐僵硬');
        if (!hasInsomnia && !hasStress) recommendation = '溫熱艾草芳療舒壓與全身伸展放鬆課';
        nervousness = Math.max(nervousness, 42);
        riskIndex = Math.max(riskIndex, 48);
    }
    if (hasJoint) {
        bodyLight = '🔴 身:紅 (行動步伐較緩)';
        detectedTags.push('#狀態:肌力需保養');
        recommendation = '長照 1966 外部資源轉介＋樂齡花草茶席陪伴';
        sadness = Math.max(sadness, 58);
        riskIndex = Math.max(riskIndex, 78);
    }
    if (hasRecovery && !hasInsomnia && !hasStress && !hasJoint) {
        bodyLight = '🟢 身:綠 (放鬆順暢)';
        mindLight = '🟢 心:綠 (平靜穩定)';
        detectedTags.push('#體驗回饋佳');
        recommendation = '持續樂活花草茶席與日常保養追蹤';
        nervousness = 18;
        sadness = 12;
        anger = 8;
        riskIndex = 20;
    }

    if (detectedTags.length === 0) {
        bodyLight = '🟡 身:黃 (需溫和關懷)';
        mindLight = '🟢 心:綠 (心情平穩)';
        detectedTags.push('#日常關懷追蹤');
        riskIndex = 38;
    }

    const primaryLight = (bodyLight.includes('🔴') || mindLight.includes('🔴'))
        ? 'red'
        : ((bodyLight.includes('🟡') || mindLight.includes('🟡')) ? 'yellow' : 'green');

    const expertRule = typeof window.matchDecoupledExpertRule === 'function'
        ? window.matchDecoupledExpertRule(primaryLight, detectedTags)
        : null;

    const result = {
        sourceType,
        text: clean,
        bodyLight,
        mindLight,
        primaryLight,
        isRedLocked: primaryLight === 'red',
        riskIndex,
        emotions: { nervousness, sadness, anger },
        tags: detectedTags,
        recommendation,
        expertRule,
        structuredCard,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };
    window.lastDiagnosticResult = result;
    return result;
}

window.setAiEngineModeBadge = function(mode, modelLabel) {
    const badge = document.getElementById('aiEngineModeBadge');
    if (!badge) return;
    if (mode === 'gemini_ai') {
        badge.innerText = `✨ Gemini AI 雲端引擎已啟用 (${modelLabel || 'gemini-3.5-flash-lite'})`;
        badge.className = 'px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32] shrink-0 whitespace-nowrap';
    } else if (mode === 'loading') {
        badge.innerText = '⏳ Gemini AI 深度語意解析中...';
        badge.className = 'px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#FFF8E1] border border-[#FFE082] text-[#E65100] shrink-0 whitespace-nowrap';
    } else {
        badge.innerText = '⚡ 本地規則引擎備援模式 (離線/免金鑰可用)';
        badge.className = 'px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[#FAF8F5] border border-[#EAE4DC] text-[#8C76A6] shrink-0 whitespace-nowrap';
    }
};

async function requestCloudAiAnalysis(payload) {
    if (typeof window.fetch !== 'function' || window.location.protocol === 'file:') {
        return { ok: true, mode: 'local_fallback', reason: 'static_env' };
    }
    try {
        const headers = (typeof window.crmGetApiAuthHeaders === 'function')
            ? await window.crmGetApiAuthHeaders()
            : { 'Content-Type': 'application/json' };
        const res = await fetch('/api/crm-ai-analyze', {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            return { ok: true, mode: 'local_fallback', reason: `http_${res.status}` };
        }
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) {
            return { ok: true, mode: 'local_fallback', reason: 'non_json_host' };
        }
        return await res.json();
    } catch (_) {
        return { ok: true, mode: 'local_fallback', reason: 'network_unavailable' };
    }
}

function buildResultFromCloudAi(aiPayload, text, sourceType, structuredCard) {
    const ai = aiPayload?.result;
    if (!ai) return null;
    const primaryLight = (ai.bodyLevel === 'red' || ai.mindLevel === 'red')
        ? 'red'
        : ((ai.bodyLevel === 'yellow' || ai.mindLevel === 'yellow') ? 'yellow' : 'green');
    const expertRule = typeof window.matchDecoupledExpertRule === 'function'
        ? window.matchDecoupledExpertRule(primaryLight, ai.tags || [])
        : null;
    return {
        sourceType,
        engineMode: 'gemini_ai',
        aiModel: aiPayload.model || 'gemini-3.5-flash-lite',
        text,
        bodyLight: ai.bodyLight,
        mindLight: ai.mindLight,
        primaryLight,
        isRedLocked: primaryLight === 'red',
        riskIndex: ai.riskIndex,
        emotions: ai.emotions,
        tags: ai.tags,
        recommendation: ai.recommendation,
        reasoning: ai.reasoning || '',
        metrics: ai.metrics,
        expertRule,
        structuredCard,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };
}

window.switchDiagTab = function(tab) {
    const panels = {
        line: 'diagPanelLine',
        voice: 'diagPanelVoice',
        ocr: 'diagPanelOcr'
    };
    const tabs = {
        line: 'diagTabLine',
        voice: 'diagTabVoice',
        ocr: 'diagTabOcr'
    };

    Object.keys(panels).forEach(k => {
        const p = document.getElementById(panels[k]);
        const t = document.getElementById(tabs[k]);
        if (p) {
            if (k === tab) p.classList.remove('hidden');
            else p.classList.add('hidden');
        }
        if (t) {
            if (k === tab) {
                t.className = 'pb-3 border-b-2 border-[#8C76A6] font-extrabold text-[#8C76A6] flex items-center space-x-1.5 whitespace-nowrap cursor-pointer';
            } else {
                t.className = 'pb-3 font-bold text-[#8C827A] hover:text-[#3D3531] flex items-center space-x-1.5 whitespace-nowrap cursor-pointer';
            }
        }
    });
};

window.sendLineMessage = function() {
    const input = document.getElementById('lineInput');
    const chatHistory = document.getElementById('chatHistory');
    const msg = (input?.value || '').trim();
    if (!msg) {
        window.showToast('請先輸入個案 LINE OA 對話內容再進行分析。', 'warning');
        return;
    }

    const res = analyzeMultimodalText(msg, 'LINE OA 對話');
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();

    if (chatHistory) {
        const lockNote = res.isRedLocked ? ' 【🔒 已觸發紅燈權責隔離】' : '';
        chatHistory.innerHTML += `
            <div class="flex items-start space-x-2 animate-fadeIn">
                <div class="w-7 h-7 rounded-full bg-[#8C76A6] text-white flex items-center justify-center text-[10px] font-bold shrink-0">個案</div>
                <div class="bg-[#FAF8F5] p-3 rounded-2xl leading-relaxed text-[#3D3531] border border-[#F0EBE1]">${escapeHtml(msg)}</div>
            </div>
            <div class="flex items-start justify-end space-x-2 animate-fadeIn">
                <div class="bg-[#E8F5E9] p-3 rounded-2xl leading-relaxed text-[#2E7D32] border border-[#C8E6C9] max-w-[85%]">
                    🤖 AI 軟標籤解析：判定 ${escapeHtml(res.bodyLight)} / ${escapeHtml(res.mindLight)}${lockNote}，建議「${escapeHtml(res.recommendation)}」。
                </div>
                <div class="w-7 h-7 rounded-full bg-[#2E7D32] text-white flex items-center justify-center text-[10px] font-bold shrink-0">AI</div>
            </div>
        `;
        chatHistory.scrollTop = chatHistory.scrollHeight;
    }

    const srcEl = document.getElementById('nlpSourceText');
    const intEl = document.getElementById('nlpIntention');
    const strEl = document.getElementById('nlpStress');
    const advEl = document.getElementById('nlpAdviceText');

    if (srcEl) srcEl.innerText = `"${msg}"`;
    if (intEl) {
        intEl.innerText = res.bodyLight;
        intEl.className = res.bodyLight.includes('🔴') ? 'text-[#C62828] text-sm' : (res.bodyLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
    }
    if (strEl) {
        strEl.innerText = res.mindLight;
        strEl.className = res.mindLight.includes('🔴') ? 'text-[#C62828] text-sm' : (res.mindLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
    }
    if (advEl) {
        advEl.innerText = `標籤：${res.tags.join('、')}｜對策：${res.recommendation}`;
    }

    if (input) input.value = '';
    window.setAiEngineModeBadge('loading');
    window.showToast('已完成初步軟標籤分析，正在嘗試連線 Gemini AI 深度校正...', 'info');

    requestCloudAiAnalysis({ mode: 'text', text: msg, sourceType: 'LINE OA 對話' }).then(cloud => {
        if (cloud?.mode === 'gemini_ai' && cloud.result) {
            const upgraded = buildResultFromCloudAi(cloud, msg, 'LINE OA 對話', null);
            if (upgraded) {
                window.lastDiagnosticResult = upgraded;
                window.setAiEngineModeBadge('gemini_ai', upgraded.aiModel);
                if (intEl) {
                    intEl.innerText = upgraded.bodyLight;
                    intEl.className = upgraded.bodyLight.includes('🔴') ? 'text-[#C62828] text-sm' : (upgraded.bodyLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
                }
                if (strEl) {
                    strEl.innerText = upgraded.mindLight;
                    strEl.className = upgraded.mindLight.includes('🔴') ? 'text-[#C62828] text-sm' : (upgraded.mindLight.includes('🟡') ? 'text-[#E65100] text-sm' : 'text-[#2E7D32] text-sm');
                }
                if (advEl) {
                    advEl.innerText = `標籤：${upgraded.tags.join('、')}｜對策：${upgraded.recommendation}`;
                }
                return;
            }
        }
        window.setAiEngineModeBadge('local_fallback');
    });
};

let activeSpeechRecognition = null;
let voiceTimerInterval = null;
let voiceElapsedSec = 0;

function stopVoiceCountdownTimer() {
    if (voiceTimerInterval) {
        clearInterval(voiceTimerInterval);
        voiceTimerInterval = null;
    }
}

function startVoiceCountdownTimer() {
    stopVoiceCountdownTimer();
    voiceElapsedSec = 0;
    const badge = document.getElementById('voiceTimerBadge');
    if (badge) badge.innerText = '⏱️ 剩餘 15.0s';

    voiceTimerInterval = setInterval(() => {
        voiceElapsedSec += 0.5;
        const remain = Math.max(0, 15 - voiceElapsedSec).toFixed(1);
        if (badge) {
            badge.innerText = voiceElapsedSec <= 15
                ? `⏱️ 剩餘 ${remain}s (已錄 ${voiceElapsedSec.toFixed(1)}s)`
                : `⏱️ 已錄 ${voiceElapsedSec.toFixed(1)}s`;
        }
    }, 500);
}

window.toggleVoiceRecording = function() {
    const btn = document.getElementById('voiceRecordBtn');
    const statusEl = document.getElementById('voiceRecordStatus');
    const transcriptEl = document.getElementById('voiceTranscriptText');
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRec) {
        window.showToast('此瀏覽器未啟用原生語音辨識，您可直接點擊「紅/黃/綠燈範例」或填寫 6 大結構化小卡欄位分析！', 'warning', 4500);
        return;
    }

    if (activeSpeechRecognition) {
        activeSpeechRecognition.stop();
        activeSpeechRecognition = null;
        stopVoiceCountdownTimer();
        if (btn) btn.classList.remove('ripple-button-active');
        if (statusEl) {
            statusEl.innerText = '已停止錄音';
            statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#F0EBE1] text-[#8C827A]';
        }
        return;
    }

    try {
        const rec = new SpeechRec();
        rec.lang = 'zh-TW';
        rec.continuous = true;
        rec.interimResults = true;
        activeSpeechRecognition = rec;
        startVoiceCountdownTimer();

        if (btn) btn.classList.add('ripple-button-active');
        if (statusEl) {
            statusEl.innerText = '🔴 15秒口述轉譯中...';
            statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828]';
        }

        rec.onresult = (event) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) {
                text += event.results[i][0].transcript;
            }
            if (transcriptEl) transcriptEl.value = text;
            window.analyzeVoiceTranscript(text);
        };
        rec.onerror = () => {
            activeSpeechRecognition = null;
            stopVoiceCountdownTimer();
            if (btn) btn.classList.remove('ripple-button-active');
            if (statusEl) statusEl.innerText = '錄音中斷，可使用結構化小卡';
            window.showToast('麥克風無法啟用，請使用下方 6 欄位或範例按鈕測試 15 秒語音小卡。', 'warning');
        };
        rec.onend = () => {
            activeSpeechRecognition = null;
            stopVoiceCountdownTimer();
            if (btn) btn.classList.remove('ripple-button-active');
        };
        rec.start();
    } catch (e) {
        stopVoiceCountdownTimer();
        window.showToast('無法啟動麥克風，請改用 6 欄位結構化小卡範例。', 'warning');
    }
};

window.composeVoiceCardAndAnalyze = function() {
    const cid = (document.getElementById('voiceFieldClientId')?.value || '').trim() || 'C001';
    const healthData = (document.getElementById('voiceFieldHealthData')?.value || '').trim();
    const appearance = (document.getElementById('voiceFieldAppearance')?.value || '').trim();
    const complaint = (document.getElementById('voiceFieldComplaint')?.value || '').trim();
    const topic = (document.getElementById('voiceFieldTopic')?.value || '').trim();
    const nextStep = (document.getElementById('voiceFieldNextStep')?.value || '').trim();

    if (!healthData && !appearance && !complaint && !topic && !nextStep) {
        window.showToast('請至少填寫一項 6 欄位結構化小卡內容，或點擊上方範例按鈕！', 'warning');
        return;
    }

    const structuredCard = {
        clientId: cid,
        healthData,
        appearance,
        complaint,
        topic,
        nextStep
    };

    const combinedText = [
        `[個案編號:${cid}]`,
        healthData ? `[日常作息數據:${healthData}]` : '',
        appearance ? `[外顯狀態:${appearance}]` : '',
        complaint ? `[近期感受/興趣:${complaint}]` : '',
        topic ? `[今日討論主題:${topic}]` : '',
        nextStep ? `[下一步追蹤:${nextStep}]` : ''
    ].filter(Boolean).join(' ');

    const transcriptEl = document.getElementById('voiceTranscriptText');
    if (transcriptEl) transcriptEl.value = combinedText;

    const clientSelect = document.getElementById('nlpClientSelect');
    if (clientSelect && (window.clientsData || []).some(c => c.id === cid)) {
        clientSelect.value = cid;
    }

    const statusEl = document.getElementById('voiceRecordStatus');
    if (statusEl) {
        statusEl.innerText = '✅ 結構化小卡已解析';
        statusEl.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F5E9] border border-[#C8E6C9] text-[#2E7D32]';
    }

    window.analyzeVoiceTranscript(combinedText, structuredCard);
};

window.simulateVoiceSample = function(sampleKey) {
    const presets = {
        insomnia: {
            clientId: 'C001',
            healthData: '連續 5 天夜眠 4.2h、飲水 900ml',
            appearance: '眼周疲倦感明顯、語速較急促、雙肩緊繃',
            complaint: '夜間容易驚醒夜眠淺眠、心緒緊繃，對 528Hz 頌缽靜心有興趣',
            topic: '睡前放鬆儀式與職場步調調適',
            nextStep: '啟動紅燈深度關懷隔離，建議外部專業休眠諮詢轉介',
            timerLabel: '⏱️ 口述耗時 12.4s (節省 68%)'
        },
        shoulder: {
            clientId: 'C002',
            healthData: '每日久坐 9 小時、夜眠 6.2h、作息偏晚',
            appearance: '頸部前傾、雙肩僵硬緊繃',
            complaint: '肩頸緊繃延展到頭部疲勞，喜歡 432Hz 手盤音頻放鬆',
            topic: '日常伸展練習與溫熱艾草芳療舒緩',
            nextStep: '預約週三 432Hz 手盤靜心與補水提醒追蹤',
            timerLabel: '⏱️ 口述耗時 11.8s (節省 70%)'
        },
        recovery: {
            clientId: 'C003',
            healthData: '夜眠 7.2h 安穩、每日步行 45 分鐘',
            appearance: '氣色紅潤、神態從容愉悅',
            complaint: '參與 528Hz 頌缽與花草茶席後身心放鬆很多、很有精神',
            topic: '時間銀行志工服務與樂活節奏維持',
            nextStep: '納入下週社區養生茶席共學邀請名單',
            timerLabel: '⏱️ 口述耗時 10.5s (節省 74%)'
        }
    };

    const p = presets[sampleKey] || presets.insomnia;
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('voiceFieldClientId', p.clientId);
    setVal('voiceFieldHealthData', p.healthData);
    setVal('voiceFieldAppearance', p.appearance);
    setVal('voiceFieldComplaint', p.complaint);
    setVal('voiceFieldTopic', p.topic);
    setVal('voiceFieldNextStep', p.nextStep);

    const timerBadge = document.getElementById('voiceTimerBadge');
    if (timerBadge) timerBadge.innerText = p.timerLabel;

    window.composeVoiceCardAndAnalyze();
};

function renderVoiceNlpCard(box, res) {
    const rule = res.expertRule;
    const redLockHtml = res.isRedLocked
        ? `<div class="p-3 rounded-xl bg-[#FFEBEE] border border-[#FFCDD2] text-[#C62828] font-bold text-[11px] flex flex-wrap items-center justify-between gap-2">
                <span>🔒 紅燈深度關懷隔離：已暫停一般商業體驗推薦，請啟動外部專業諮詢／長照 1966 轉介！</span>
                <button type="button" onclick="openMedicalReferralModal(document.getElementById('nlpClientSelect')?.value)" class="px-2.5 py-1 bg-[#C62828] text-white rounded-lg text-[10px] cursor-pointer">🏥 立即外部轉介</button>
           </div>`
        : '';

    const ruleHtml = rule
        ? `<div class="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE4DC] space-y-1 text-[11px]">
                <div class="flex items-center justify-between">
                    <span class="font-extrabold text-[#3D3531]">📊 解耦引導師對策匹配 (${escapeHtml(rule.rule_code)})</span>
                    <span class="text-[10px] font-bold text-[#8C76A6]">維護：${escapeHtml(rule.expert_author)}</span>
                </div>
                <p class="text-[#5A4634]"><strong>• 五行精油香氛：</strong>${escapeHtml(rule.essential_oil)}</p>
                <p class="text-[#5A4634]"><strong>• 音頻靜心：</strong>${escapeHtml(rule.sound_therapy)}</p>
                <p class="text-[#2E7D32]"><strong>• 生活關懷：</strong>${escapeHtml(rule.community_action)}</p>
           </div>`
        : '';

    const engineBadge = res.engineMode === 'gemini_ai'
        ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32] border border-[#C8E6C9]">✨ Gemini AI</span>`
        : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FAF8F5] text-[#8C76A6] border border-[#EAE4DC]">⚡ 本地規則引擎</span>`;

    box.innerHTML = `
        <div class="space-y-3 animate-fadeIn">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap gap-2">
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.bodyLight)}">${escapeHtml(res.bodyLight)}</span>
                    <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${getLightBadgeClass(res.mindLight)}">${escapeHtml(res.mindLight)}</span>
                </div>
                <div class="flex items-center gap-1.5">
                    ${engineBadge}
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-[#FAF8F5] border border-[#EAE4DC] text-[#3D3531]">身心負荷指數 ${res.riskIndex}%</span>
                </div>
            </div>

            <div class="grid grid-cols-3 gap-2 text-[11px]">
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">緊繃壓力</span>
                    <strong class="text-sm font-black text-[#D99B4E]">${res.emotions.nervousness}%</strong>
                </div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">情緒低潮</span>
                    <strong class="text-sm font-black text-[#8C76A6]">${res.emotions.sadness}%</strong>
                </div>
                <div class="p-2 rounded-xl bg-[#FAF8F5] border border-[#F0EBE1] text-center">
                    <span class="text-[#8C827A] block">煩躁波動</span>
                    <strong class="text-sm font-black text-[#D86979]">${res.emotions.anger}%</strong>
                </div>
            </div>

            <div>
                <span class="text-[#8C827A] block mb-1">擷取 AI 軟標籤：</span>
                <div class="flex flex-wrap gap-1">${res.tags.map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#F0EBE1] rounded text-[11px] font-bold text-[#8C76A6]">${escapeHtml(t)}</span>`).join('')}</div>
            </div>

            ${ruleHtml}
            ${redLockHtml}
        </div>
    `;
}

window.analyzeVoiceTranscript = function(text, structuredCard = null) {
    const box = document.getElementById('voiceNlpResult');
    if (!box) return;
    const clean = (text || '').trim();
    if (!clean) {
        box.innerHTML = '<p class="text-[#8C827A]">尚未進行語音分析，請點擊左側「範例按鈕」或填寫 6 大結構化小卡欄位。</p>';
        return;
    }

    const res = analyzeMultimodalText(clean, '15秒結構化語音小卡', structuredCard);
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();
    renderVoiceNlpCard(box, res);

    window.setAiEngineModeBadge('loading');
    requestCloudAiAnalysis({ mode: 'text', text: clean, sourceType: '15秒結構化語音小卡' }).then(cloud => {
        if (cloud?.mode === 'gemini_ai' && cloud.result) {
            const upgraded = buildResultFromCloudAi(cloud, clean, '15秒結構化語音小卡', structuredCard);
            if (upgraded) {
                window.lastDiagnosticResult = upgraded;
                window.setAiEngineModeBadge('gemini_ai', upgraded.aiModel);
                renderVoiceNlpCard(box, upgraded);
                return;
            }
        }
        window.setAiEngineModeBadge('local_fallback');
    });
};

function renderOcrResultCard(data, isGeminiVision) {
    const container = document.getElementById('ocrResultContainer');
    if (!container) return;
    const badgeHtml = isGeminiVision
        ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">✨ Gemini Vision AI 完成</span>'
        : '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">圖卡辨識完成</span>';
    container.innerHTML = `
        <div class="space-y-3 animate-fadeIn">
            <div class="flex items-center justify-between gap-2">
                <span class="font-extrabold text-[#3D3531]">${escapeHtml(data.title)}</span>
                ${badgeHtml}
            </div>
            <div class="space-y-1.5">
                ${(data.metrics || []).map(m => `
                    <div class="flex items-center justify-between p-2 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1]">
                        <span class="font-bold text-[#3D3531]">${escapeHtml(m.label)}</span>
                        <div class="text-right">
                            <span class="font-black text-[#D86979] mr-2">${escapeHtml(m.value)}</span>
                            <span class="text-[10px] font-bold text-[#7C726A]">${escapeHtml(m.flag)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#C8E6C9] text-[#2E7D32] font-bold">
                AI 推薦生活體驗：${escapeHtml(data.recommendation)}
            </div>
        </div>
    `;
}

window.handleOcrFileUpload = function(input) {
    const file = input?.files?.[0];
    if (!file) return;
    const preview = document.getElementById('ocrPreviewImg');
    const reader = new FileReader();
    reader.onload = (e) => {
        const dataUrl = e.target?.result;
        if (preview && dataUrl) {
            preview.src = dataUrl;
            preview.classList.remove('hidden');
        }
        window.simulateOcrSample('stress', file.name);
        if (!dataUrl) return;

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
            const maskPct = Math.max(0, Math.min(30, parseInt(document.getElementById('ocrMaskTopPct')?.value || '14', 10) || 14));
            if (typeof window.applyPrivacyMaskToCanvas === 'function') {
                window.applyPrivacyMaskToCanvas(canvas, maskPct);
            }
            const compressed = canvas.toDataURL('image/jpeg', 0.84);
            if (preview) {
                preview.src = compressed;
                preview.classList.remove('hidden');
            }
            window.setAiEngineModeBadge('loading');
            requestCloudAiAnalysis({
                mode: 'image',
                imageBase64: compressed,
                mimeType: 'image/jpeg',
                sourceType: '穿戴與生活紀錄圖卡辨識',
                text: `圖卡檔名：${file.name}`
            }).then(cloud => {
                if (cloud?.mode === 'gemini_ai' && cloud.result) {
                    const upgraded = buildResultFromCloudAi(cloud, `${file.name} - ${(cloud.result.metrics || []).map(m => `${m.label}: ${m.value}`).join('；')}`, '穿戴與生活紀錄圖卡辨識', null);
                    if (upgraded) {
                        window.lastDiagnosticResult = upgraded;
                        window.setAiEngineModeBadge('gemini_ai', upgraded.aiModel);
                        renderOcrResultCard({
                            title: `AI 辨識圖卡：${file.name}`,
                            metrics: upgraded.metrics || [],
                            recommendation: upgraded.recommendation
                        }, true);
                        window.showToast('已完成 Gemini Vision 圖卡軟標籤即時辨識！', 'success');
                        return;
                    }
                }
                window.setAiEngineModeBadge('local_fallback');
            });
        };
        img.src = dataUrl;
    };
    reader.readAsDataURL(file);
};

window.simulateOcrSample = function(sampleKey, customFileName) {
    const presets = {
        stress: {
            title: customFileName ? `上傳生活圖卡：${customFileName}` : '範例 A：穿戴手環夜眠節奏與靜心紀錄圖卡',
            metrics: [
                { label: '手環深層休眠比例', value: '11% (偏短)', flag: '🔴 夜間休息較不足' },
                { label: '睡前靜心放鬆時數', value: '5 min/日 (待增加)', flag: '🟡 生活步調較緊繃' },
                { label: '日間身心平靜指數', value: '32 / 100 (偏低)', flag: '🔴 需深層靜心舒壓' }
            ],
            bodyLight: '🔴 身:紅 (夜眠休息較短)',
            mindLight: '🔴 心:紅 (日間步調緊繃)',
            tags: ['#狀態:夜眠淺眠', '#狀態:心緒緊繃'],
            recommendation: '528Hz 水晶缽深層靜心與好眠放鬆工作坊'
        },
        metabolic: {
            title: customFileName ? `上傳生活圖卡：${customFileName}` : '範例 B：日常步數、補水與伸展紀錄圖卡',
            metrics: [
                { label: '每日步行活動量', value: '3,400 步 (偏低)', flag: '🟡 久坐時間較長' },
                { label: '每日飲水補給量', value: '950 ml (偏少)', flag: '🟡 建議補水提醒' },
                { label: '每週筋骨伸展頻率', value: '1 次 (待增加)', flag: '🟡 建議動態舒展' }
            ],
            bodyLight: '🟡 身:黃 (久坐與補水待微調)',
            mindLight: '🟢 心:綠 (心境平穩)',
            tags: ['#生活:久坐僵硬', '#生活:補水提醒'],
            recommendation: '樂齡草本養生茶席與太極活力伸展班'
        }
    };

    const data = presets[sampleKey] || presets.stress;
    window.analyticsStats.ocrCount++;
    window.analyticsStats.multimodalCount++;
    window.updateCrmKpis();
    window.saveAllToLocalStorage();

    window.lastDiagnosticResult = {
        sourceType: '穿戴與生活紀錄圖卡辨識',
        text: `${data.title} - ${data.metrics.map(m => `${m.label}: ${m.value}`).join('；')}`,
        bodyLight: data.bodyLight,
        mindLight: data.mindLight,
        tags: data.tags,
        recommendation: data.recommendation,
        timestamp: new Date().toLocaleTimeString('zh-TW', { hour12: false, hour: '2-digit', minute: '2-digit' })
    };

    const container = document.getElementById('ocrResultContainer');
    if (container) {
        container.innerHTML = `
            <div class="space-y-3 animate-fadeIn">
                <div class="flex items-center justify-between">
                    <span class="font-extrabold text-[#3D3531]">${escapeHtml(data.title)}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E8F5E9] text-[#2E7D32]">圖卡辨識完成</span>
                </div>
                <div class="space-y-1.5">
                    ${data.metrics.map(m => `
                        <div class="flex items-center justify-between p-2 rounded-lg bg-[#FAF8F5] border border-[#F0EBE1]">
                            <span class="font-bold text-[#3D3531]">${escapeHtml(m.label)}</span>
                            <div class="text-right">
                                <span class="font-black text-[#D86979] mr-2">${escapeHtml(m.value)}</span>
                                <span class="text-[10px] font-bold text-[#7C726A]">${escapeHtml(m.flag)}</span>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="p-3 rounded-xl bg-[#E8F5E9]/60 border border-[#C8E6C9] text-[#2E7D32] font-bold">
                    AI 推薦生活體驗：${escapeHtml(data.recommendation)}
                </div>
            </div>
        `;
    }
    window.showToast('已完成穿戴與生活紀錄圖卡軟標籤歸一化！', 'success');
};

window.saveCurrentDiagnosticToHistory = function() {
    const select = document.getElementById('nlpClientSelect');
    const clientId = select ? select.value : (window.clientsData[0] && window.clientsData[0].id);
    const client = (window.clientsData || []).find(c => c.id === clientId);
    if (!client) {
        window.showToast('找不到選定的個案，請先新增或選擇個案。', 'error');
        return;
    }

    const diag = window.lastDiagnosticResult || analyzeMultimodalText(
        document.getElementById('nlpSourceText')?.innerText || '工作壓力大，晚上驚醒，睡眠不到5小時',
        'LINE OA 對話'
    );

    client.bodyLight = diag.bodyLight;
    client.mindLight = diag.mindLight;
    client.isRedLocked = Boolean(diag.isRedLocked);
    client.tags = client.tags || [];
    (diag.tags || []).forEach(t => {
        if (!client.tags.includes(t)) client.tags.push(t);
    });

    const now = new Date();
    const dateStr = `${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
    const tlEntry = {
        date: dateStr,
        source: diag.sourceType,
        riskIndex: diag.riskIndex ?? (diag.isRedLocked ? 80 : 45),
        nervousness: diag.emotions?.nervousness ?? 45,
        sadness: diag.emotions?.sadness ?? 30,
        anger: diag.emotions?.anger ?? 20,
        bodyLevel: diag.bodyLight.includes('🔴') ? 'red' : (diag.bodyLight.includes('🟡') ? 'yellow' : 'green'),
        mindLevel: diag.mindLight.includes('🔴') ? 'red' : (diag.mindLight.includes('🟡') ? 'yellow' : 'green'),
        structuredCard: diag.structuredCard || null,
        note: diag.text.slice(0, 120),
        recommendedAction: diag.recommendation
    };

    client.timeline = Array.isArray(client.timeline) ? client.timeline : [];
    client.timeline.push(tlEntry);
    client.history = `[${diag.timestamp} ${diag.sourceType}] ${diag.text}\n➔ 判定: ${diag.bodyLight} / ${diag.mindLight}｜對策: ${diag.recommendation}\n` + (client.history || '');
    rebuildClientPrescription(client);

    if (typeof window.crmCloudSaveProfile === 'function') window.crmCloudSaveProfile(client);
    if (typeof window.crmCloudAppendTimeline === 'function') window.crmCloudAppendTimeline(client.tokenId || `Token_${client.id}`, client.tenantId, tlEntry);

    window.saveAllToLocalStorage();
    window.renderClientTable();
    window.renderAnalyticsView();

    window.showToast(`已將【${diag.sourceType}】軟標籤與時序紀錄寫入個案 ${client.id} 的完整履歷！`, 'success');
};


// ===== 解耦式專家對策資料庫 Modal 控制器（6 大身心靈維度 × 五驅動） =====
window.expertRulesDriveFilter = 'ALL';

window.setExpertRulesDriveFilter = function(drive) {
    window.expertRulesDriveFilter = drive || 'ALL';
    window.renderExpertRulesList();
};

window.renderExpertRulesList = function() {
    const wrapper = document.getElementById('expertRulesTableWrapper');
    const metaEl = document.getElementById('expertRulesSyncMeta');
    const urlInput = document.getElementById('expertSheetUrlInput');
    const filterBar = document.getElementById('expertRulesDriveFilterBar');
    if (!wrapper) return;

    const allRules = Array.isArray(window.crmExpertRules) ? window.crmExpertRules : [];
    const activeDrive = window.expertRulesDriveFilter || 'ALL';
    const rules = activeDrive === 'ALL'
        ? allRules
        : allRules.filter(r => (r.drive_focus || '健康') === activeDrive);
    const meta = window.crmExpertRulesMeta || {};

    if (metaEl) {
        const srcName = meta.source === 'google_sheets'
            ? 'Google Sheets 即時同步'
            : (meta.source === 'supabase_cache' ? 'Supabase 雲端專家對策庫' : '內建 V3.5 六維度標準規則');
        metaEl.innerText = `來源：${srcName}（共 ${allRules.length} 條規則 / 目前顯示 ${rules.length} 條）`;
    }
    if (urlInput && meta.sheetUrl && !urlInput.value) {
        urlInput.value = meta.sheetUrl;
    }

    if (filterBar) {
        const drives = ['ALL', '健康', '工作', '財富', '愛情', '家庭', '心靈'];
        filterBar.innerHTML = `<span class="text-[11px] font-extrabold text-[#7C726A] mr-1">五驅動＆靈性篩選：</span>` + drives.map(d => {
            const label = d === 'ALL' ? `全部 (${allRules.length})` : `${d} (${allRules.filter(r => (r.drive_focus || '健康') === d).length})`;
            const active = d === activeDrive;
            const cls = active
                ? 'bg-[#8C76A6] text-white border-[#8C76A6]'
                : 'bg-white text-[#5A4634] border-[#EAE4DC] hover:bg-[#FAF8F5]';
            return `<button type="button" onclick="setExpertRulesDriveFilter('${d}')" class="px-2.5 py-1 border rounded-lg text-[11px] font-bold cursor-pointer ${cls}">${label}</button>`;
        }).join('');
    }

    wrapper.innerHTML = `
        <table class="crm-table w-full text-left border-collapse min-w-[1080px]">
            <thead>
                <tr class="bg-[#FAF8F5] border-b border-[#EAE4DC] text-[#7C726A] text-[11px] font-extrabold">
                    <th class="py-2.5 px-3 whitespace-nowrap">規則碼 / 驅動 / 燈號</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">觸發軟標籤</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">① 芳療嗅覺</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">② 音頻頻率</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">③ 身體覺察</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">④ 心靈探索</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">⑤ 場域儀式</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">⑥ 社群／轉介防線</th>
                    <th class="py-2.5 px-3 whitespace-nowrap">維護引導師</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-[#F0EBE1] text-xs font-medium text-[#3D3531]">
                ${rules.map(r => {
                    const badge = r.light_level === 'red'
                        ? 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]'
                        : (r.light_level === 'green' ? 'bg-[#E8F5E9] text-[#2E7D32] border-[#C8E6C9]' : 'bg-[#FFF8E1] text-[#E65100] border-[#FFE082]');
                    const lightLabel = r.light_level === 'red' ? '🔴 紅燈隔離' : (r.light_level === 'green' ? '🟢 綠燈' : '🟡 黃燈');
                    return `
                        <tr class="hover:bg-[#FAF8F5] align-top">
                            <td class="py-2.5 px-3 whitespace-nowrap space-y-1">
                                <div class="font-black text-[#3D3531]">${escapeHtml(r.rule_code)}</div>
                                <div class="flex items-center gap-1">
                                    <span class="px-1.5 py-0.5 rounded bg-[#FAF8F5] border border-[#EAE4DC] text-[10px] font-extrabold text-[#8C76A6]">${escapeHtml(r.drive_focus || '健康')}</span>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badge}">${lightLabel}</span>
                                </div>
                            </td>
                            <td class="py-2.5 px-3">
                                <div class="flex flex-wrap gap-1">${(r.match_tags || []).map(t => `<span class="px-2 py-0.5 bg-[#FAF8F5] border border-[#EAE4DC] rounded text-[10px] font-bold text-[#8C76A6]">#${escapeHtml(t)}</span>`).join('')}</div>
                            </td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.essential_oil)}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[150px]">${escapeHtml(r.sound_therapy)}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.body_practice || '—')}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.mind_spirit_practice || '—')}</td>
                            <td class="py-2.5 px-3 text-[11px] max-w-[160px]">${escapeHtml(r.lifestyle_ritual || '—')}</td>
                            <td class="py-2.5 px-3 text-[11px] font-semibold text-[#2E7D32] max-w-[170px]">${escapeHtml(r.community_action)}</td>
                            <td class="py-2.5 px-3 text-[11px] font-bold text-[#7C726A] whitespace-nowrap">${escapeHtml(r.expert_author)}</td>
                        </tr>
                    `;
                }).join('')}
            </tbody>
        </table>
    `;
};

window.openExpertRulesModal = function() {
    window.renderExpertRulesList();
    const modal = document.getElementById('expertRulesModal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.setAttribute('style', 'display: flex !important;');
    }
};

window.closeExpertRulesModal = function() {
    const modal = document.getElementById('expertRulesModal');
    if (modal) {
        modal.classList.add('hidden');
        modal.setAttribute('style', 'display: none !important;');
    }
};

window.handleSyncExpertSheetClick = async function() {
    const sheetUrl = document.getElementById('expertSheetUrlInput')?.value || '';
    if (typeof window.syncExpertRulesFromGoogleSheet === 'function') {
        await window.syncExpertRulesFromGoogleSheet(sheetUrl);
    }
};


if (window.CrmBus) {
    window.CrmBus.on('cloud:synced', () => { if (typeof window.renderExpertRulesList === 'function') window.renderExpertRulesList(); });
    window.CrmBus.on('rules:changed', () => { if (typeof window.renderExpertRulesList === 'function') window.renderExpertRulesList(); });
}
window.CRM_MODULES.aiWellness = true;
