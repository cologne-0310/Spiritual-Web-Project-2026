import os
import subprocess

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"
app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"
style_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\style.css"
git_exe = r"C:\Users\cologne\AppData\Local\GitHubDesktop\app-3.5.8\resources\app\git\cmd\git.exe"

# ================= 1. 修改 style.css =================
with open(style_path, "r", encoding="utf-8") as f:
    style_content = f.read()

# 更換環境漸層光暈為優雅的淡琥珀與淡陶土暖色光暈
style_content = style_content.replace("rgba(59, 130, 246, 0.08)", "rgba(217, 155, 78, 0.04)")
style_content = style_content.replace("rgba(99, 102, 241, 0.1)", "rgba(201, 122, 117, 0.06)")
style_content = style_content.replace("rgba(16, 185, 129, 0.06)", "rgba(96, 163, 141, 0.04)")

# 調整卡片樣式：加深邊框不透明度，並使用微量暖褐色陰影，使功能區隔非常明顯
old_glass_card = """.glass-card { 
    background: rgba(255, 255, 255, 0.75); 
    backdrop-filter: blur(16px); 
    -webkit-backdrop-filter: blur(16px); 
    border: 1px solid rgba(234, 228, 220, 0.8); 
    box-shadow: 0 10px 40px rgba(62, 56, 50, 0.02);
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}"""

new_glass_card = """.glass-card { 
    background: rgba(255, 255, 255, 0.96); 
    backdrop-filter: blur(16px); 
    -webkit-backdrop-filter: blur(16px); 
    border: 1px solid rgba(206, 196, 182, 0.9); /* 明確且較深的暖沙色邊框，區隔明顯 */
    box-shadow: 0 4px 20px rgba(74, 62, 61, 0.06); /* 清晰的暖灰柔和陰影 */
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}"""

style_content = style_content.replace(old_glass_card, new_glass_card)

# 調整 hover 卡片邊框 (改為大地陶土紅)
style_content = style_content.replace("border-color: rgba(37, 99, 235, 0.4);", "border-color: rgba(201, 122, 117, 0.5);")
style_content = style_content.replace("box-shadow: 0 20px 50px rgba(37, 99, 235, 0.08);", "box-shadow: 0 20px 40px rgba(201, 122, 117, 0.08);")

# 狀態發光燈號配色與新色系契合
style_content = style_content.replace("#EF4444", "#C97A75") # 大地紅
style_content = style_content.replace("rgba(239, 68, 68", "rgba(201, 122, 117")
style_content = style_content.replace("rgba(245, 158, 11", "rgba(217, 155, 78")

# 滾動條顏色
style_content = style_content.replace("#2563EB", "#C97A75")
style_content = style_content.replace("#6366F1", "#9C8BB5")

with open(style_path, "w", encoding="utf-8") as f:
    f.write(style_content)
print("style.css 專業暖色與清晰區隔優化成功。")


# ================= 2. 修改 index.html =================
with open(index_path, "r", encoding="utf-8") as f:
    html_content = f.read()

# 2.1 替換 Tailwind 顏色為專業暖色系 (大地與麥芽金)
old_tailwind_colors = """                        colors: {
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

new_tailwind_colors = """                        colors: {
                            wellness: {
                                bg: '#FAF9F6',       // 雪花暖白背景
                                card: '#FFFFFF',     // 卡片白
                                border: '#EAE5DB',   // 現代暖沙色邊框
                                textMain: '#4A3E3D', // 暖黑咖啡 (極具心理照護與健康信賴感)
                                textSub: '#7C6E6D',  // 中咖啡灰
                                accent: '#C97A75',   // 大地陶土暖紅 (Accent)
                                lavender: '#9C8BB5', // 柔和莫蘭迪紫
                                mint: '#60A38D',     // 靜謐森林綠 (健康綠)
                                sun: '#D99B4E',      // 琥珀暖陽黃 (警告黃)
                            }
                        }"""

html_content = html_content.replace(old_tailwind_colors, new_tailwind_colors)

# 2.2 替換背景光暈顏色
html_content = html_content.replace("bg-[#3B82F6]/10", "bg-[#D99B4E]/5")
html_content = html_content.replace("bg-[#6366F1]/12", "bg-[#C97A75]/6")
html_content = html_content.replace("bg-[#10B981]/8", "bg-[#60A38D]/4")

# 2.3 修改 Table 表頭 th，加寬欄位並加入 whitespace-nowrap 防折行
old_th_list = """                                    <th class="px-4 py-3.5">個案 ID</th>
                                    <th class="px-4 py-3.5">姓名</th>
                                    <th class="px-4 py-3.5">身心風險燈號</th>
                                    <th class="px-4 py-3.5 min-w-[170px]">五核心人生動力比重</th>
                                    <th class="px-4 py-3.5">健康標籤 (點擊可篩選)</th>
                                    <th class="px-4 py-3.5">最近活動</th>
                                    <th class="px-4 py-3.5 text-center">詳細資料</th>"""

new_th_list = """                                    <th class="px-4 py-3.5 whitespace-nowrap">個案 ID</th>
                                    <th class="px-4 py-3.5 min-w-[120px] whitespace-nowrap">個案姓名與屬性</th>
                                    <th class="px-4 py-3.5 min-w-[190px] whitespace-nowrap">身心風險燈號</th>
                                    <th class="px-4 py-3.5 min-w-[185px] whitespace-nowrap">五核心人生動力比重</th>
                                    <th class="px-4 py-3.5 min-w-[200px] whitespace-nowrap">健康標籤 (點擊可篩選)</th>
                                    <th class="px-4 py-3.5 whitespace-nowrap">最近活動</th>
                                    <th class="px-4 py-3.5 text-center whitespace-nowrap">詳細資料</th>"""

html_content = html_content.replace(old_th_list, new_th_list)

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print("index.html 表頭防折行與專業暖色優化成功。")


# ================= 3. 修改 app_v2.js =================
with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

unified_app = app_content.replace("\r\n", "\n")

# 3.1 替換 SVG 雷達圖配色：
# 填充色改為半透明陶土紅，邊框改為大地紅，端點圓點改為莫蘭迪紫，文字改為暖黑咖啡色
unified_app = unified_app.replace('fill="rgba(99, 102, 241, 0.26)"', 'fill="rgba(201, 122, 117, 0.26)"')
unified_app = unified_app.replace('stroke="#2563EB"', 'stroke="#C97A75"')
unified_app = unified_app.replace('fill="#6366F1"', 'fill="#9C8BB5"')
unified_app = unified_app.replace('fill="#0F172A"', 'fill="#4A3E3D"')

# 3.2 修改 renderClientTable() 中的 Row 渲染，將姓名和燈號改為「橫向單行並排，完全不折行」
old_row_render = """                tr.innerHTML = `
                    <td class="px-4 py-3 font-bold text-wellness-textMain font-mono">${client.id}</td>
                    <td class="px-4 py-3">
                        <div class="font-bold text-sm">${client.name}</div>
                        <div class="text-[10px] text-wellness-textSub">${client.gender} / ${client.age}歲</div>
                    </td>
                    <td class="px-4 py-3 space-y-1">${bodyBadge}<br>${mindBadge}</td>
                    <td class="px-4 py-3">${driveHtml}</td>
                    <td class="px-4 py-3">${tagsHtml || '<span class="text-wellness-textSub/50 italic">無</span>'}</td>
                    <td class="px-4 py-3 text-[10px] text-wellness-textSub font-semibold">${client.lastActive}</td>
                    <td class="px-4 py-3 text-center" onclick="event.stopPropagation()">
                        <button onclick="openClientDetailModal('${client.id}')" class="px-3 py-1.5 bg-wellness-bg hover:bg-wellness-border text-wellness-accent font-bold text-[10px] rounded-lg transition-all border border-wellness-border shadow-xs">
                            <i data-lucide="eye" class="w-3.5 h-3.5 inline mr-1"></i>查看
                        </button>
                    </td>
                `;"""

new_row_render = """                tr.innerHTML = `
                    <td class="px-4 py-3 font-bold text-wellness-textMain font-mono whitespace-nowrap">${client.id}</td>
                    <td class="px-4 py-3 whitespace-nowrap">
                        <span class="font-bold text-sm text-wellness-textMain">${client.name}</span>
                        <span class="text-[10px] text-wellness-textSub ml-1.5 font-bold">(${client.gender}, ${client.age}歲)</span>
                    </td>
                    <td class="px-4 py-3 whitespace-nowrap">
                        <div class="flex items-center space-x-1.5">${bodyBadge}${mindBadge}</div>
                    </td>
                    <td class="px-4 py-3">${driveHtml}</td>
                    <td class="px-4 py-3">${tagsHtml || '<span class="text-wellness-textSub/50 italic whitespace-nowrap">無</span>'}</td>
                    <td class="px-4 py-3 text-[10px] text-wellness-textSub font-semibold whitespace-nowrap">${client.lastActive}</td>
                    <td class="px-4 py-3 text-center whitespace-nowrap" onclick="event.stopPropagation()">
                        <button onclick="openClientDetailModal('${client.id}')" class="px-3 py-1.5 bg-wellness-bg hover:bg-wellness-border text-wellness-accent font-bold text-[10px] rounded-lg transition-all border border-wellness-border shadow-xs whitespace-nowrap">
                            <i data-lucide="eye" class="w-3.5 h-3.5 inline mr-1"></i>查看
                        </button>
                    </td>
                `;"""

unified_app = unified_app.replace(old_row_render, new_row_render)

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_app)
print("app_v2.js 橫向單行與防折行排版修改成功。")


# ================= 4. 推送到 GitHub =================
print("準備執行 Git Commit 與 Push...")
# 為了避免指令在 Windows 背景因為路徑問題出錯，我們使用 subprocess
try:
    # 4.1 Git Add
    subprocess.run([git_exe, "add", "crm-site/index.html", "crm-site/app_v2.js", "crm-site/style.css"], check=True)
    print("Git Add 成功")
    
    # 4.2 Git Commit
    subprocess.run([git_exe, "commit", "-m", "優化色系為專業暖色系、增強功能區隔並徹底排除文字跳列排"], check=True)
    print("Git Commit 成功")
    
    # 4.3 Git Push
    subprocess.run([git_exe, "push", "origin", "main"], check=True)
    print("Git Push 成功！代碼已順利上傳至 GitHub，將自動觸發 Vercel 部署。")
except Exception as e:
    print("Git 自動推送時出錯：", e)
