import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"
app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"

if not os.path.exists(index_path) or not os.path.exists(app_path):
    print("Error: 檔案不存在")
    exit(1)

# ==================== 1. 修改 index.html ====================
print("正在讀取並修改 index.html...")
with open(index_path, "r", encoding="utf-8", errors="ignore") as f:
    html = f.read()

# 插入大數據需求聚集看板的 HTML (插入在表格大卡片容器 <div class="glass-card rounded-[2rem] ... 的上方)
old_table_card = '<div class="glass-card rounded-[2rem] border border-wellness-border p-4 md:p-6 shadow-xl shadow-wellness-border/20 flex flex-col space-y-4">'

new_table_card = """<!-- 🔮 勞動部工作生活平衡 - 標籤需求聚集看板（動態反向開課推薦） -->
        <div id="laborDemandPanel" class="glass-card p-6 rounded-3xl border border-wellness-border shadow-xl bg-wellness-card/90 mb-6 hidden">
            <div class="flex items-center justify-between mb-4 pb-3 border-b border-wellness-border">
                <div class="flex items-center space-x-3">
                    <div class="p-2.5 rounded-xl bg-wellness-accent/10 text-wellness-accent flex items-center justify-center">
                        <i data-lucide="layers" class="w-5 h-5 animate-pulse"></i>
                    </div>
                    <div>
                        <h4 class="text-sm font-bold text-wellness-textMain tracking-wide">🔮 勞動部工作生活平衡網 — 大數據需求聚集預警看板</h4>
                        <p class="text-[11px] text-wellness-textSub mt-0.5">動態分析企業/據點個案標籤，當同類需求達到開班門檻時，自動建議開辦對應之非藥物處方或 EAP 活動</p>
                    </div>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-wellness-accent/10 text-wellness-accent border border-wellness-accent/20">大數據反向開課</span>
            </div>
            <div id="laborDemandList" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <!-- 動態插入標籤聚集警告卡片 -->
            </div>
        </div>

        <div class="glass-card rounded-[2rem] border border-wellness-border p-4 md:p-6 shadow-xl shadow-wellness-border/20 flex flex-col space-y-4">"""

if old_table_card in html:
    html = html.replace(old_table_card, new_table_card)
    print("  - 已成功插入大數據需求聚集看板 HTML 結構")

# 修改個案詳情彈窗底部按鈕區 (更新 LINE OA 為發起 B2B 合作，並新增取得邀請卡按鈕)
old_modal_buttons = """<div class="flex space-x-2">
<button onclick="triggerPushFromModal()" class="px-5 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all">
LINE OA 
</button>
<button onclick="closeClientDetailModal()" class="px-4 py-2.5 bg-white border border-wellness-border text-wellness-textMain font-bold text-xs rounded-xl hover:bg-wellness-bg transition-all">"""

# 為了避免可能因為編碼翻譯產生的空白，我們先提取關鍵特徵進行替換
# 尋找 triggerPushFromModal() 並替換整個 div class="flex space-x-2" 包覆的按鈕
target_buttons_block = """<div class="flex space-x-2">
<button onclick="triggerPushFromModal()" class="px-5 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all">"""

# 我們改用更簡潔的直接替換法：
# 搜尋：<button onclick="triggerPushFromModal()" class="px-5 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all">
# 替換為：
# <button id="copyInviteBtn" class="px-4 py-2.5 bg-wellness-mint text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-mint/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="copy" class="w-3.5 h-3.5"></i><span>取得熟人活動邀請卡</span></button>
# <button onclick="triggerPushFromModal()" class="px-4 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="send" class="w-3.5 h-3.5"></i><span>發起 B2B 跨店合作媒合</span></button>

old_push_btn = 'onclick="triggerPushFromModal()" class="px-5 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all">'
new_push_btns = 'id="copyInviteBtn" class="px-4 py-2.5 bg-wellness-mint text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-mint/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="copy" class="w-3.5 h-3.5"></i><span>取得熟人活動邀請卡</span></button>\n<button onclick="triggerPushFromModal()" class="px-4 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="send" class="w-3.5 h-3.5"></i><span>發起 B2B 跨店合作媒合'

if old_push_btn in html:
    html = html.replace(old_push_btn, new_push_btns)
    print("  - 已成功更新詳情彈窗底部按鈕配置")

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html)


# ==================== 2. 修改 app_v2.js ====================
print("正在讀取並修改 app_v2.js...")
with open(app_path, "r", encoding="utf-8", errors="ignore") as f:
    code = f.read()

# (1) 更新模擬 CSV 個案標籤，加入書法與高壓工時等標籤
old_csv = """C001,,72,,;,;,,80,25,85,50,15,red,5h,red,
C002,,68,,;,,,90,35,70,60,40,green,,yellow,
C003,,78,,;,,,65,45,50,40,30,yellow,,green,
C004,,75,,;,,,50,30,75,55,35,red,,green,
C005,,71,,;,,,85,40,55,60,30,green,,green,
C006,,82,,;,;,,35,20,90,45,15,yellow,,red,"""

new_csv = """C001,林大仙,72,男,生活:水分不足;生活:日常久坐,狀態:焦慮不振;狀態:失眠困擾,興趣:音樂學習;興趣:書法禪風;興趣:茶道文化;工作:空巢照顧,80,25,85,50,15,red,睡眠小於5h,red,焦慮不振
C002,暖心媽,68,女,生活:運動習慣;生活:輕微充足,狀態:輕度焦慮,興趣:香氛療癒;工作:高壓高工時,90,35,70,60,40,green,精神良好,yellow,有些倦怠
C003,張樂活,78,男,生活:血壓波動,狀態:有些焦慮,興趣:太極養生;工作:高壓高工時,65,45,50,40,30,yellow,血壓波動,green,心境穩定
C004,陳芳療,75,女,生活:慢性痠痛,狀態:喜愛芳療,興趣:精油手作,50,30,75,55,35,red,慢性痠痛,green,喜愛芳療
C005,劉棋雅,71,男,生活:生理健康,狀態:心境豁達,興趣:棋藝交流;工作:高壓高工時,85,40,55,60,30,green,生理健康,green,心境穩定
C006,黃阿婆,82,女,生活:行動緩慢,狀態:焦慮失眠,興趣:園藝手作;工作:空巢照顧,35,20,90,45,15,yellow,行動緩慢,red,焦慮失眠"""

if old_csv in code:
    code = code.replace(old_csv, new_csv)
    print("  - 已成功更新模擬 CSV 個案標籤！")
else:
    # 模糊替換 (用林大仙與暖心媽名字特徵)
    # 直接在 getSimulatedSheetsCsv 內替換
    start_csv_idx = code.find("function getSimulatedSheetsCsv() {")
    if start_csv_idx != -1:
        end_csv_idx = code.find("}", start_csv_idx)
        # 用新 CSV 重構
        code = code[:start_csv_idx] + f"function getSimulatedSheetsCsv() {{\nreturn `ID,姓名,年齡,性別,身體標籤,心理標籤,生活興趣標籤,健康力,財富力,情緒力,家庭力,事業力,身體健康燈號,身體健康描述,心理健康燈號,心理健康描述\n{new_csv}`;\n}}" + code[end_csv_idx+1:]
        print("  - 模糊匹配更新模擬 CSV 個案標籤！")

# (2) 在 renderClientTable() 結尾處掛載 updateLaborDemandAggregation()
old_table_render_end = """    safeCreateIcons();
}"""

new_table_render_end = """    safeCreateIcons();
    updateLaborDemandAggregation();
}"""

if old_table_render_end in code:
    code = code.replace(old_table_render_end, new_table_render_end)
    print("  - 已成功在 renderClientTable 結尾掛載聚集統計呼叫！")

# (3) 更新 openClientDetailModal(clientId) 函數，在彈窗開啟時為取得邀請卡按鈕綁定 click 事件
# 尋找 safeCreateIcons();
# } (在 openClientDetailModal 函數內，L621 左右)
old_modal_end = """    const modal = document.getElementById('clientDetailModal');
    modal.classList.remove('hidden');
    safeCreateIcons();
}"""

new_modal_end = """    const modal = document.getElementById('clientDetailModal');
    modal.classList.remove('hidden');
    safeCreateIcons();
    
    // B2B 取得邀請卡綁定
    const copyBtn = document.getElementById('copyInviteBtn');
    if (copyBtn) {
        copyBtn.onclick = (e) => {
            e.stopPropagation();
            copyHobbyInviteCard(client.name);
        };
    }
}"""

if old_modal_end in code:
    code = code.replace(old_modal_end, new_modal_end)
    print("  - 已成功為詳情彈窗內取得邀請卡按鈕綁定 onclick 事件")

# (4) 更新 triggerPushFromModal() 的實作，將其改為發起 B2B 跨店合作媒合提示
old_push_js = """function triggerPushFromModal() {
    const name = window.currentModalClientName || '';
    alert(` AI  ${name}  LINE OA`);
    closeClientDetailModal();
}"""

new_push_js = """function triggerPushFromModal() {
    const name = window.currentModalClientName || '';
    let courseTitle = "溫熱艾草深層背部調理";
    let shopName = "大安精油芳療據點";
    if (name === "林大仙") {
        courseTitle = "樂齡禪風書法與養生茶席";
        shopName = "松山樂齡書院";
    } else if (name === "劉棋雅") {
        courseTitle = "懷舊音樂與黑膠故事茶話會";
        shopName = "信義心靈正念工坊";
    } else if (name === "暖心媽") {
        courseTitle = "老幼共學綠色園藝療癒課";
        shopName = "文山生態園藝據點";
    } else if (name === "張樂活") {
        courseTitle = "個人化銀髮膳食營養工作坊";
        shopName = "信義社會實現據點";
    } else if (name === "黃阿婆") {
        courseTitle = "432Hz大提琴與水晶缽睡眠共振";
        shopName = "文山音療與正念中心";
    }
    
    alert(`🔮 B2B 跨店合作媒合成功！\\n已成功向【${shopName}】發起個案「${name}」的【${courseTitle}】轉介媒合合作提案！\\n平台已在 B2B 轉介協作中轉池中落帳，您可隨時與對方據點進行對接。`);
    closeClientDetailModal();
    switchTab('matching');
}"""

if old_push_js in code:
    code = code.replace(old_push_js, new_push_js)
    print("  - 已成功更新 triggerPushFromModal 函數")

# (5) 在檔案結尾處，寫入 copyHobbyInviteCard 與 updateLaborDemandAggregation 函數
extra_js = """

// 🔮 勞動部工作生活平衡 - 標籤需求聚集與反向開班邏輯
function updateLaborDemandAggregation() {
    const panel = document.getElementById('laborDemandPanel');
    const list = document.getElementById('laborDemandList');
    if (!panel || !list) return;

    // 1. 統計所有個案的標籤人數 (多維結構支援)
    const tagCounts = {};
    clientsData.forEach(c => {
        const allTags = [
            ...(c.tags.life || []),
            ...(c.tags.state || []),
            ...(c.tags.interest || [])
        ];
        allTags.forEach(t => {
            const cleanTag = t.includes(':') ? t.split(':')[1] : t;
            tagCounts[cleanTag] = (tagCounts[cleanTag] || 0) + 1;
        });
    });

    // 2. 定義大數據反向開班門檻與對應的課程建議
    const demandRules = [
        {
            tag: '高壓高工時',
            threshold: 3,
            title: '職場減壓與工作生活平衡正念工作坊',
            shop: '信義心靈正念工坊',
            desc: '針對在職高壓高工時之企業員工，引導正念呼吸與壓力管理，釋放職場緊繃。',
            policy: '勞動部「工作生活平衡網」EAP 專案支援',
            bgClass: 'from-[#6E9E88]/10 to-wellness-lavender/5 border-[#6E9E88]/20',
            iconClass: 'text-[#6E9E88] bg-[#6E9E88]/10'
        },
        {
            tag: '空巢照顧',
            threshold: 2,
            title: '老幼共學綠色園藝與黑膠唱片茶話會',
            shop: '文山生態園藝據點 / 信義正念工坊',
            desc: '結合社區植物盆栽種植與經典懷舊老歌分享，消除長輩空巢落差與孤獨感。',
            policy: '勞動部中高齡關懷與健康台灣社會處方',
            bgClass: 'from-[#4D7C9A]/10 to-wellness-accent/5 border-[#4D7C9A]/20',
            iconClass: 'text-[#4D7C9A] bg-[#4D7C9A]/10'
        },
        {
            tag: '日常久坐',
            threshold: 1,
            title: '企業 EAP 久坐肩頸放鬆與核心肌力班',
            shop: '松山防護與復健中心',
            desc: '配合健康台灣運動處方「離家近、做得久」，針對久坐上班族進行核心肌力重塑。',
            policy: '勞動部「工作生活平衡網」運動促進方案',
            bgClass: 'from-[#C5A880]/10 to-wellness-accent/5 border-[#C5A880]/20',
            iconClass: 'text-[#C5A880] bg-[#C5A880]/10'
        }
    ];

    let htmlContent = '';
    let showPanel = false;

    demandRules.forEach(rule => {
        const count = tagCounts[rule.tag] || 0;
        if (count >= rule.threshold) {
            showPanel = true;
            htmlContent += `
                <div class="relative overflow-hidden rounded-2xl border p-4.5 bg-gradient-to-br ${rule.bgClass} flex flex-col justify-between transition-all duration-300 hover:shadow-md">
                    <div>
                        <div class="flex items-center justify-between mb-2.5">
                            <span class="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${rule.iconClass}">
                                <i data-lucide="alert-circle" class="w-3 h-3"></i>
                                <span>需求已聚集 (${count}位符合)</span>
                            </span>
                            <span class="text-[9px] text-wellness-textSub font-semibold tracking-wide">${rule.policy}</span>
                        </div>
                        <h5 class="text-xs font-bold text-wellness-textMain tracking-wide">💡 建議開辦課程：${rule.title}</h5>
                        <p class="text-[11px] text-wellness-textSub mt-1.5 leading-relaxed">${rule.desc}</p>
                    </div>
                    <div class="mt-4 pt-3 border-t border-wellness-border/50 flex items-center justify-between">
                        <span class="text-[10px] text-wellness-textSub">主辦據點：<span class="font-bold text-wellness-textMain">${rule.shop}</span></span>
                        <button onclick="alert('已發送開班提案至大中台！平台將媒合該據點並發送活動邀請卡給這 ${count} 位個案。')" class="px-3 py-1 bg-wellness-accent text-white text-[10px] font-bold rounded-lg hover:bg-wellness-accent/90 transition-all flex items-center space-x-1">
                            <i data-lucide="plus-circle" class="w-3 h-3"></i>
                            <span>一鍵開班招生</span>
                        </button>
                    </div>
                </div>
            `;
                }
            });

            list.innerHTML = htmlContent;
            if (showPanel) {
                panel.classList.remove('hidden');
                safeCreateIcons();
            } else {
                panel.classList.add('hidden');
            }
        }

        // ✉️ 取得熟人活動邀請卡 (複製剪貼簿)
        function copyHobbyInviteCard(name) {
            let courseTitle = "溫熱艾草深層背部調理";
            let shopName = "大安精油芳療據點";
            if (name === "林大仙") {
                courseTitle = "樂齡禪風書法與養生茶席";
                shopName = "松山樂齡書院";
            } else if (name === "劉棋雅") {
                courseTitle = "懷舊音樂與黑膠故事茶話會";
                shopName = "信義心靈正念工坊";
            } else if (name === "暖心媽") {
                courseTitle = "老幼共學綠色園藝療癒課";
                shopName = "文山生態園藝據點";
            } else if (name === "張樂活") {
                courseTitle = "個人化銀髮膳食營養工作坊";
                shopName = "信義社會實現據點";
            } else if (name === "黃阿婆") {
                courseTitle = "432Hz大提琴與水晶缽睡眠共振";
                shopName = "文山音療與正念中心";
            }
            
            const inviteText = `【熟人關懷活動邀請卡】\\n${name}您好！我們最近與鄰近的【${shopName}】據點合作，他們開辦了超棒的【${courseTitle}】活動，感覺非常契合您的生活興趣與身心健康調理！\\n這項活動是 100% 自主決定是否報名參加的，如果您有興趣，歡迎點擊以下連結填寫報名表，我們期待在活動中與您見面：\\n👉 點擊報名：[專屬活動連結]`;
            
            navigator.clipboard.writeText(inviteText).then(() => {
                alert(`✉️ 已生成專屬活動邀請卡並複製到剪貼簿！\\n健管師可直接將此卡片透過 LINE 傳送給「${name}」以尊重其隱私自主權。\\n\\n【邀請卡內容】：\\n${inviteText}`);
            }).catch(err => {
                alert(`✉️ 專屬活動邀請卡：\\n${inviteText}`);
            });
        }
"""

code = code + extra_js
print("  - 已成功將新增函數寫入 app_v2.js 結尾")

with open(app_path, "w", encoding="utf-8") as f:
    f.write(code)

print("SUCCESS: 正確開發目錄下的 index.html 與 app_v2.js 重構完成！")
