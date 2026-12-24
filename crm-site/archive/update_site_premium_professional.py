import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"
app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"
style_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\style.css"

# ================= 1. 修改 style.css =================
with open(style_path, "r", encoding="utf-8") as f:
    style_content = f.read()

# 調整環境漸層光暈為淺灰藍專業色系
style_content = style_content.replace("rgba(232, 197, 200, 0.15)", "rgba(59, 130, 246, 0.08)")
style_content = style_content.replace("rgba(213, 198, 224, 0.18)", "rgba(99, 102, 241, 0.1)")
style_content = style_content.replace("rgba(201, 224, 213, 0.12)", "rgba(16, 185, 129, 0.06)")

# 調整卡片懸停高亮色 (從珊瑚粉改成皇家藍)
style_content = style_content.replace("border-color: rgba(212, 146, 142, 0.4);", "border-color: rgba(37, 99, 235, 0.4);")
style_content = style_content.replace("box-shadow: 0 20px 50px rgba(212, 146, 142, 0.08);", "box-shadow: 0 20px 50px rgba(37, 99, 235, 0.08);")

# 調整狀態脈衝發光的顏色 (綠、黃、紅)
style_content = style_content.replace("#D96B64", "#EF4444")
style_content = style_content.replace("rgba(217, 107, 100", "rgba(239, 68, 68")
style_content = style_content.replace("rgba(230, 184, 117", "rgba(245, 158, 11")

# 調整滾動條顏色
style_content = style_content.replace("#D4928E", "#2563EB")
style_content = style_content.replace("#B59CD4", "#6366F1")

# 調整 Q-Value 運算節點樣式與公式卡片虛線
style_content = style_content.replace("rgba(181, 156, 212, 0.25)", "rgba(99, 102, 241, 0.25)")
style_content = style_content.replace("rgba(212, 146, 142, 0.4)", "rgba(37, 99, 235, 0.4)")

with open(style_path, "w", encoding="utf-8") as f:
    f.write(style_content)
print("style.css 專業色系與效果更新成功。")


# ================= 2. 修改 index.html =================
with open(index_path, "r", encoding="utf-8") as f:
    html_content = f.read()

# 2.1 替換 Tailwind 莫蘭迪暖白色碼為 Indigo / Royal Blue 專業色碼
old_tailwind_colors = """                        colors: {
                            wellness: {
                                bg: '#FAF8F5',       // 暖白背景
                                card: '#FFFFFF',     // 卡片白
                                border: '#EAE4DC',   // 莫蘭迪溫柔邊框
                                textMain: '#3E3832', // 主體深褐
                                textSub: '#7E766C',  // 輔助灰褐
                                accent: '#D4928E',   // 珊瑚粉紅
                                lavender: '#B59CD4', // 柔和薰衣草紫
                                mint: '#76BFA6',     // 薄荷綠
                                sun: '#E6B875',      // 暖陽黃
                            }
                        }"""

new_tailwind_colors = """                        colors: {
                            wellness: {
                                bg: '#F4F6F9',       // 科技淺灰藍背景
                                card: '#FFFFFF',     // 卡片白
                                border: '#E2E8F0',   // 現代 Slate 灰色邊框
                                textMain: '#0F172A', // SaaS 標準深藍灰
                                textSub: '#475569',  // SaaS 標準中藍灰
                                accent: '#2563EB',   // 高級皇家藍 (Royal Blue)
                                lavender: '#6366F1', // 靛藍色 (Indigo)
                                mint: '#10B981',     // 翡翠綠 (Emerald)
                                sun: '#F59E0B',      // 琥珀黃 (Amber)
                            }
                        }"""

html_content = html_content.replace(old_tailwind_colors, new_tailwind_colors)

# 2.2 替換背景漸層光暈顏色
html_content = html_content.replace("bg-[#E8C5C8]/30", "bg-[#3B82F6]/10")
html_content = html_content.replace("bg-[#D5C6E0]/35", "bg-[#6366F1]/12")
html_content = html_content.replace("bg-[#C9E0D5]/30", "bg-[#10B981]/8")

# 2.3 替換據點名稱：「欣悅社群」 -> 「源點身心靈」
html_content = html_content.replace("B1欣悅社群", "B1源點身心靈")
html_content = html_content.replace("欣悅社群身心管理", "源點身心靈管理中心")
html_content = html_content.replace("B1 欣悅社群", "B1 源點身心靈")
html_content = html_content.replace("B1：欣悅社群", "B1：源點身心靈")
html_content = html_content.replace("我是欣悅社群的 AI 健康顧問", "我是源點身心靈的 AI 健康顧問")

# 2.4 在 Header 加入「健管師阿榮」個人頭像與名稱
old_header_end = """            <div class="h-8 w-px bg-wellness-border"></div>
            <div class="flex items-center space-x-2">
                <span class="inline-flex relative h-3 w-3">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-wellness-mint opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-3 w-3 bg-wellness-mint"></span>
                </span>
                <span class="text-xs font-semibold text-wellness-mint">AI 大腦正常連線</span>
            </div>"""

new_header_end = """            <div class="h-8 w-px bg-wellness-border"></div>
            <!-- 登入健管師個人頭像與資訊 -->
            <div class="flex items-center space-x-2 bg-white/80 border border-wellness-border rounded-xl px-2.5 py-1 shadow-sm select-none">
                <div class="w-6 h-6 rounded-full bg-wellness-accent flex items-center justify-center font-bold text-white text-[10px] shadow-sm">榮</div>
                <span class="text-xs font-bold text-wellness-textMain">健管師阿榮</span>
            </div>
            <div class="h-8 w-px bg-wellness-border"></div>
            <div class="flex items-center space-x-2">
                <span class="inline-flex relative h-3 w-3">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-wellness-mint opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-3 w-3 bg-wellness-mint"></span>
                </span>
                <span class="text-xs font-semibold text-wellness-mint">AI 大腦正常連線</span>
            </div>"""

html_content = html_content.replace(old_header_end, new_header_end)

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print("index.html 專業色系、據點更名與健管師阿榮加入成功。")


# ================= 3. 修改 app_v2.js =================
with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

unified_app = app_content.replace("\r\n", "\n")

# 3.1 替換據點名稱
unified_app = unified_app.replace("B1欣悅社群", "B1源點身心靈")
unified_app = unified_app.replace("欣悅社群身心管理", "源點身心靈管理中心")
unified_app = unified_app.replace("B1 欣悅社群", "B1 源點身心靈")
unified_app = unified_app.replace("B1：欣悅社群", "B1：源點身心靈")
unified_app = unified_app.replace("label: 'B1 欣悅社群'", "label: 'B1 源點身心靈'")
unified_app = unified_app.replace("'B1': { name: 'B1 欣悅社群'", "'B1': { name: 'B1 源點身心靈'")

# 3.2 調整雷達圖多邊形填充色為 Indigo / Royal Blue 的專業色彩配置
# 舊 values:
# fill="rgba(212, 146, 142, 0.38)" stroke="#D4928E"
# r="2" fill="#B59CD4"
# textColors: #3E3832 (改為 #0F172A)
unified_app = unified_app.replace('fill="rgba(212, 146, 142, 0.38)"', 'fill="rgba(99, 102, 241, 0.26)"')
unified_app = unified_app.replace('stroke="#D4928E"', 'stroke="#2563EB"')
unified_app = unified_app.replace('fill="#B59CD4"', 'fill="#6366F1"')
unified_app = unified_app.replace('fill="#3E3832"', 'fill="#0F172A"')

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_app)
print("app_v2.js 據點更名與 SVG 雷達圖專業配色套用成功。")
