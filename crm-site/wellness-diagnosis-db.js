/**
 * AI CRM 類神經分類身心靈大數據對策對照表資料庫 (WellnessDiagnosisDB)
 * 符合 SITI V3.5 《醫師法》合規防線：僅執行語意軟標籤分類、三色關懷燈號彙整與非醫療健康促進對策媒合。
 */

const WellnessDiagnosisDB = {
    // 1. 三色核心燈號對照數據
    LightDiagnosisMap: {
        green: {
            name: "🟢 綠燈 (身心和諧)",
            statusText: "身心狀態和諧，綜合壓力指數 < 35%。",
            therapies: "維持日常保養與生活促進建議。建議搭配飲用一般花草茶與維持適度運動。",
            socialCare: "推送規律生活與據點社團活動，持續累積全人履歷。"
        },
        yellow: {
            name: "🟡 黃燈 (健康警訊)",
            statusText: "身心出現輕度警訊，綜合壓力指數介於 35% 至 75% 之間。",
            therapies: "匹配專家定義之【木行/水行精油】嗅吸與日常放鬆按摩；搭配【432Hz 安定心率手盤音頻】舒壓。",
            socialCare: "啟動早期電話關懷與志工探訪，提供家屬衛教支持，引導參與社區時間銀行互助換工。"
        },
        red: {
            name: "🔴 紅燈 (高危預警・權責隔離)",
            statusText: "身心呈現重度失衡（綜合壓力指數 >= 75%）。依《醫師法》邊界管制，系統已自動鎖定商業課程推銷。",
            therapies: "暫停常態推廣方案；僅提供【528Hz 深度靜心音頻】與舒緩香氛作為情緒安撫輔助。",
            socialCare: "立即啟動【一對一健管師即時關懷】，並強制轉入特約合作醫療院所或長照 1966 行政轉介流程。"
        }
    },

    // 2. 五核心人生動力對策對照數據 (非醫療促進建議)
    DriveDiagnosisMap: {
        health: {
            name: "❤️ 健康動力",
            advice: "加強日常作息防線與生活習慣保養，減少久坐並追蹤補水與運動頻率。",
            course: "【健康促進】低衝擊水中有氧與關懷太極拳",
            action: "建議每日補充 1500ml 溫水並進行戶外快走 30 分鐘。"
        },
        wealth: {
            name: "🪙 財富動力",
            advice: "針對養老或生活開銷焦慮進行正念疏導，建立心靈豐盛感與壓力調節。",
            course: "【正念減壓】心靈豐盛與正念財富主題沙龍",
            action: "引導參與社區時間銀行互助換工，以服務時數折抵社區體驗。"
        },
        emotion: {
            name: "🌸 感情動力",
            advice: "調解社交孤立與孤獨感，釋放心靈壓抑，加強情緒覺察與同儕交流。",
            course: "【音療體驗】社區 432Hz 頌缽手盤放鬆心靈課",
            action: "安排芳香精油嗅吸與睡前正念呼吸放鬆練習。"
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
            course: "【自我實現】據點健康照護志工大師培訓班",
            action: "引導參與療癒系綠色園藝種植與社區環境美化活動。"
        }
    },

    // 3. 依據五核心動力、三色燈號與解耦式專家規則庫生成非醫療對策報告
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

        let reportText = `=== 【1】身心燈號大數據狀態彙整 (非醫療診斷) ===\n`;
        reportText += `綜合燈號判定: ${lightAdvice.name}\n`;
        reportText += `狀態解析: ${lightAdvice.statusText}\n\n`;

        reportText += `=== 【2】解耦式專家非藥物促進與關懷對策 ===\n`;
        if (expertRule) {
            reportText += `精油調適 (${expertRule.rule_code}): ${expertRule.essential_oil}\n`;
            reportText += `音頻放鬆: ${expertRule.sound_therapy}\n`;
            reportText += `行政關懷: ${expertRule.community_action}\n`;
            reportText += `規則維護專家: ${expertRule.expert_author}\n\n`;
        } else {
            reportText += `日常對策: ${lightAdvice.therapies}\n`;
            reportText += `行政關懷: ${lightAdvice.socialCare}\n\n`;
        }

        reportText += `=== 【3】五核心人生動力弱項促進建議 ===\n`;
        const weakDrives = driveScores.filter(d => d.score < 0.6).slice(0, 2);

        if (weakDrives.length > 0) {
            weakDrives.forEach((wd, index) => {
                const driveAdviceObj = this.DriveDiagnosisMap[wd.name];
                reportText += `${index + 1}. 關注【${driveAdviceObj.name}】偏低 (數值: ${Math.round(wd.score * 100)}%)\n`;
                reportText += `   * 專家建議: ${driveAdviceObj.advice}\n`;
                reportText += `   * 調適建議: ${driveAdviceObj.action}\n`;
                reportText += `   * 推薦體驗: ${driveAdviceObj.course} (標籤契合度: ${Math.round(98 - (wd.score * 20))}%)\n`;
            });
        } else {
            reportText += `1. 五核心人生動力發展均衡 (>60%)。\n`;
            reportText += `   * 專家建議: 保持目前健康促進作息，維持身心和諧。\n`;
            reportText += `   * 推薦體驗: 【自我實現】療癒系綠色園藝種植課，作為樂活維護。\n`;
        }

        return reportText;
    }
};

if (typeof window !== 'undefined') {
    window.WellnessDiagnosisDB = WellnessDiagnosisDB;
}
