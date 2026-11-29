/**
 * AI CRM 類神經分類身心靈大數據對策對照表資料庫 (WellnessDiagnosisDB)
 * 嚴格遵守非醫療邊界：僅作為身心靈平衡狀態判讀、軟標籤分類、三色關懷燈號彙整與舒壓活動媒合。
 */

const WellnessDiagnosisDB = {
    // 1. 三色核心燈號對照數據 (純身心靈生活關懷)
    LightDiagnosisMap: {
        green: {
            name: "🟢 綠燈 (身心靈和諧穩定)",
            statusText: "身心靈平衡良好，身心負荷指數 < 35%。",
            therapies: "維持日常保養與舒心生活節奏。建議搭配一般花草茶席與規律戶外活動。",
            socialCare: "推送規律生活與據點社團交流，持續累積身心靈全人履歷。"
        },
        yellow: {
            name: "🟡 黃燈 (節奏微調・溫和陪伴)",
            statusText: "近期作息與情緒出現輕度緊繃，身心負荷指數介於 35% 至 75% 之間。",
            therapies: "匹配專家定義之【木行/水行精油】嗅吸與日常放鬆伸展；搭配【432Hz 手盤靜心音頻】舒壓。",
            socialCare: "啟動早期電話關懷與志工陪伴，提供家屬衛教支持，引導參與社區時間銀行互助換工。"
        },
        red: {
            name: "🔴 紅燈 (深度關懷・外部資源轉介)",
            statusText: "身心靈負荷顯著偏高（身心負荷指數 >= 75%）。為嚴守非醫療邊界，系統已自動鎖定一般商業活動推銷。",
            therapies: "暫停常態體驗推廣；僅提供【528Hz 深度靜心音頻】與溫和植萃薰香作為情緒安撫輔助。",
            socialCare: "立即啟動【一對一引導師關懷】，並轉入外部特約專業資源或長照 1966 行政轉介協助。"
        }
    },

    // 2. 五核心人生動力對策對照數據 (非醫療身心靈生活建議)
    DriveDiagnosisMap: {
        health: {
            name: "❤️ 身心活力動力",
            advice: "加強日常作息平衡與生活習慣保養，減少久坐僵硬並維持補水與伸展頻率。",
            course: "【樂活伸展】低衝擊水中有氧與關懷太極拳",
            action: "建議每日補充 1500ml 溫水並進行戶外散步 30 分鐘。"
        },
        wealth: {
            name: "🪙 財富動力",
            advice: "針對養老或生活開銷煩憂進行正念疏導，建立心靈豐盛感與步調調節。",
            course: "【正念減壓】心靈豐盛與正念財富主題沙龍",
            action: "引導參與社區時間銀行互助換工，以服務時數折抵社區體驗。"
        },
        emotion: {
            name: "🌸 感情動力",
            advice: "調解孤單感與心情低潮，釋放內在壓抑，加強自我覺察與同儕交流。",
            course: "【音頻靜心】社區 432Hz 頌缽手盤放鬆心靈課",
            action: "安排芳香精油嗅吸與睡前正念呼吸靜心練習。"
        },
        family: {
            name: "🏡 家庭動力",
            advice: "補強社區社交支持網，結合據點同儕或志工夥伴建立熟人關懷網絡。",
            course: "【烘焙手作】青銀共創趣味烘焙與手作下午茶",
            action: "安排社區身心靈共餐與生命故事分享交流座談會。"
        },
        career: {
            name: "💼 事業動力",
            advice: "提升退休後自我價值感，建立新的生活重心與社區貢獻機會。",
            course: "【自我實現】據點樂活陪伴志工培訓班",
            action: "引導參與療癒系綠色園藝種植與社區環境美化活動。"
        }
    },

    // 3. 依據五核心動力、三色燈號與解耦式專家規則庫生成身心靈生活對策報告
    generatePrescription: function(drives, bodyStatus, mindStatus, tags) {
        let primaryLight = 'green';
        if (bodyStatus === 'red' || mindStatus === 'red') {
            primaryLight = 'red';
        } else if (bodyStatus === 'yellow' || mindStatus === 'yellow') {
            primaryLight = 'yellow';
        }

        const lightAdvice = this.LightDiagnosisMap[primaryLight];
        const expertRule = (typeof window !== 'undefined' && typeof window.matchDecoupledExpertRule === 'function')
            ? window.matchDecoupledExpertRule(primaryLight, tags || [])
            : null;

        const driveScores = [
            { name: 'health', score: drives.health },
            { name: 'wealth', score: drives.wealth },
            { name: 'emotion', score: drives.emotion },
            { name: 'family', score: drives.family },
            { name: 'career', score: drives.career }
        ].sort((a, b) => a.score - b.score);

        let reportText = `=== 【1】身心靈平衡燈號彙整 (非醫療判讀) ===\n`;
        reportText += `綜合燈號判讀: ${lightAdvice.name}\n`;
        reportText += `狀態解析: ${lightAdvice.statusText}\n\n`;

        reportText += `=== 【2】解耦式專家非醫療舒壓與關懷對策 ===\n`;
        if (expertRule) {
            reportText += `精油調適 (${expertRule.rule_code}): ${expertRule.essential_oil}\n`;
            reportText += `音頻放鬆: ${expertRule.sound_therapy}\n`;
            reportText += `社區/關懷: ${expertRule.community_action}\n`;
            reportText += `規則維護專家: ${expertRule.expert_author}\n\n`;
        } else {
            reportText += `日常對策: ${lightAdvice.therapies}\n`;
            reportText += `關懷指引: ${lightAdvice.socialCare}\n\n`;
        }

        reportText += `=== 【3】五核心人生動力弱項平衡建議 ===\n`;
        const weakDrives = driveScores.filter(d => d.score < 0.6).slice(0, 2);

        if (weakDrives.length > 0) {
            weakDrives.forEach((wd, index) => {
                const driveAdviceObj = this.DriveDiagnosisMap[wd.name];
                reportText += `${index + 1}. 關注【${driveAdviceObj.name}】偏低 (數值: ${Math.round(wd.score * 100)}%)\n`;
                reportText += `   * 專家建議: ${driveAdviceObj.advice}\n`;
                reportText += `   * 生活調整: ${driveAdviceObj.action}\n`;
                reportText += `   * 推薦體驗: ${driveAdviceObj.course} (標籤契合度: ${Math.round(98 - (wd.score * 20))}%)\n`;
            });
        } else {
            reportText += `1. 五核心人生動力發展均衡 (>60%)。\n`;
            reportText += `   * 專家建議: 保持目前樂活生活作息，維持身心靈和諧。\n`;
            reportText += `   * 推薦體驗: 【自我實現】療癒系綠色園藝種植課，作為日常保養。\n`;
        }

        return reportText;
    }
};

if (typeof window !== 'undefined') {
    window.WellnessDiagnosisDB = WellnessDiagnosisDB;
}
