import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"
app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"

# 1. 修改 index.html 中的 th，將最小寬度增加到 min-w-[280px]
with open(index_path, "r", encoding="utf-8") as f:
    html_content = f.read()

old_th = '<th class="px-4 py-3.5 min-w-[250px]">五核心人生動力比重 (❤️/🪙/🌸/🏡/💼)</th>'
new_th = '<th class="px-4 py-3.5 min-w-[290px]">五核心人生動力比重</th>'

if old_th in html_content:
    html_content = html_content.replace(old_th, new_th)
    print("成功在 index.html 中將人生動力欄位加大至 290px 寬度")
else:
    # 模糊尋找
    html_content = html_content.replace('五核心人生動力比重 (❤️/🪙/🌸/🏡/💼)', '五核心人生動力比重')
    html_content = html_content.replace('min-w-[250px]', 'min-w-[290px]')
    print("進行了模糊替換/寬度加大")

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html_content)


# 2. 修改 app_v2.js 中 driveHtml 宣告中的單字標籤為兩字標籤，並拓寬對照表寬度到 w-44
with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

unified_app = app_content.replace("\r\n", "\n")

old_drive_html = """                // 換成放大版 SVG 雷達圖 + 清晰文字圖標對照表與百分比數字
                const driveHtml = `
                    <div class="flex items-center space-x-5 py-1">
                        ${generateMiniRadarSvg(client.drives)}
                        <div class="grid grid-cols-2 gap-x-3.5 gap-y-1.5 text-[11px] font-extrabold text-wellness-textMain w-40 shrink-0 border-l border-wellness-border/80 pl-4 leading-none">
                            <div class="flex items-center justify-between"><span class="text-wellness-accent flex items-center">❤️ 健:</span><span class="font-mono">${Math.round(client.drives.health * 100)}%</span></div>
                            <div class="flex items-center justify-between"><span class="text-wellness-sun flex items-center">🪙 財:</span><span class="font-mono">${Math.round(client.drives.wealth * 100)}%</span></div>
                            <div class="flex items-center justify-between"><span class="text-wellness-lavender flex items-center">🌸 情:</span><span class="font-mono">${Math.round(client.drives.emotion * 100)}%</span></div>
                            <div class="flex items-center justify-between"><span class="text-[#79A0C1] flex items-center">🏡 家:</span><span class="font-mono">${Math.round(client.drives.family * 100)}%</span></div>
                            <div class="flex items-center justify-between col-span-2 border-t border-wellness-border/30 pt-1.5 mt-0.5"><span class="text-wellness-mint flex items-center">💼 業:</span><span class="font-mono">${Math.round(client.drives.career * 100)}%</span></div>
                        </div>
                    </div>
                `;"""

new_drive_html = """                // 換成放大版 SVG 雷達圖 + 清晰兩字項目文字圖標對照表與百分比數字 (效能最佳化)
                const driveHtml = `
                    <div class="flex items-center space-x-4 py-1">
                        ${generateMiniRadarSvg(client.drives)}
                        <div class="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px] font-extrabold text-wellness-textMain w-44 shrink-0 border-l border-wellness-border/80 pl-4 leading-none">
                            <div class="flex items-center justify-between"><span class="text-wellness-accent flex items-center">❤️ 健康:</span><span class="font-mono ml-2">${Math.round(client.drives.health * 100)}%</span></div>
                            <div class="flex items-center justify-between"><span class="text-wellness-sun flex items-center">🪙 財富:</span><span class="font-mono ml-2">${Math.round(client.drives.wealth * 100)}%</span></div>
                            <div class="flex items-center justify-between"><span class="text-wellness-lavender flex items-center">🌸 感情:</span><span class="font-mono ml-2">${Math.round(client.drives.emotion * 100)}%</span></div>
                            <div class="flex items-center justify-between"><span class="text-[#79A0C1] flex items-center">🏡 家庭:</span><span class="font-mono ml-2">${Math.round(client.drives.family * 100)}%</span></div>
                            <div class="flex items-center justify-between col-span-2 border-t border-wellness-border/30 pt-2 mt-0.5"><span class="text-wellness-mint flex items-center">💼 事業:</span><span class="font-mono ml-2">${Math.round(client.drives.career * 100)}%</span></div>
                        </div>
                    </div>
                `;"""

if old_drive_html in unified_app:
    unified_app = unified_app.replace(old_drive_html, new_drive_html)
    print("成功更新 driveHtml 宣告為兩字項目文字對照表")
else:
    print("未在 app_v2.js 中找到舊的 driveHtml 區塊")

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_app)

print("兩字項目優化完畢！")
