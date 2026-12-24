import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"

if not os.path.exists(index_path):
    print("Error: index.html not found!")
    exit(1)

with open(index_path, "r", encoding="utf-8") as f:
    html = f.read()

# 1. 替換 Client Journey 標題
old_journey = '<span class="text-xs font-bold text-wellness-textMain uppercase tracking-wider"> (  )</span>'
new_journey = '<span class="text-xs font-bold text-wellness-textMain uppercase tracking-wider">跨據點去識別化轉介協作歷程 (Client Journey)</span>'
if old_journey in html:
    html = html.replace(old_journey, new_journey)
    print("成功修復 Client Journey 標題！")

# 2. 替換 B3 服務成效卡片的空缺文字
old_b3_card = """<div class="bg-gradient-to-tr from-white to-wellness-bg rounded-3xl p-5 border border-wellness-border shadow-xs flex flex-col justify-between relative overflow-hidden group">
                                <div class="absolute -right-4 -bottom-4 w-16 h-16 bg-wellness-mint/5 rounded-full blur-xl group-hover:scale-120 transition-all"></div>
                                <div>
                                    <div class="flex items-center justify-between mb-3">
                                        <span class="text-[9px] font-bold text-wellness-mint uppercase tracking-widest bg-wellness-mint/10 px-2.5 py-0.5 rounded-full border border-wellness-mint/20"></span>
                                        <span class="text-xs font-bold text-wellness-textSub">B3 </span>
                                    </div>
                                    <h4 class="text-sm font-bold text-wellness-textMain"></h4>
                                    <p class="text-[11px] text-wellness-textSub mt-2 leading-relaxed font-medium"><b></b></p>
                                    <p class="text-[11px] text-wellness-textSub mt-1 leading-relaxed font-medium"><b></b></p>
                                </div>
                                <div class="mt-4 pt-3 border-t border-wellness-border/60 flex items-center justify-between text-[10px] text-wellness-textSub font-semibold">
                                    <span></span>
                                    <span class="text-wellness-mint"></span>
                                </div>
                            </div>"""

new_b3_card = """<div class="bg-gradient-to-tr from-white to-wellness-bg rounded-3xl p-5 border border-wellness-border shadow-xs flex flex-col justify-between relative overflow-hidden group">
                                <div class="absolute -right-4 -bottom-4 w-16 h-16 bg-wellness-mint/5 rounded-full blur-xl group-hover:scale-120 transition-all"></div>
                                <div>
                                    <div class="flex items-center justify-between mb-3">
                                        <span class="text-[9px] font-bold text-wellness-mint uppercase tracking-widest bg-wellness-mint/10 px-2.5 py-0.5 rounded-full border border-wellness-mint/20">社會處方</span>
                                        <span class="text-xs font-bold text-wellness-textSub">B3 綠野健管</span>
                                    </div>
                                    <h4 class="text-sm font-bold text-wellness-textMain">跨店服務成效追蹤</h4>
                                    <p class="text-[11px] text-wellness-textSub mt-2 leading-relaxed font-medium">個案已於據點完成老幼共學園藝療癒課程</p>
                                    <p class="text-[11px] text-wellness-textSub mt-1 leading-relaxed font-medium">成效評估：焦慮燈號轉綠，社交活躍度提升</p>
                                </div>
                                <div class="mt-4 pt-3 border-t border-wellness-border/60 flex items-center justify-between text-[10px] text-wellness-textSub font-semibold">
                                    <span>數據回傳狀態：</span>
                                    <span class="text-wellness-mint">已核銷並更新標籤</span>
                                </div>
                            </div>"""

if old_b3_card in html:
    html = html.replace(old_b3_card, new_b3_card)
    print("成功修復 B3 服務成效卡片！")
else:
    # 模糊替換
    html = html.replace('text-xs font-bold text-wellness-textSub">B3 </span>', 'text-xs font-bold text-wellness-textSub">B3 綠野健管</span>')
    print("模糊修復卡片文字。")

# 3. 檢查並修復 B1 與 B2 歷程小卡片中被洗掉的文字
# B1 歷程卡片原本有空標籤
old_b1_badge = '<span class="px-2 py-0.5 rounded-md text-[9px] font-extrabold bg-wellness-accent/15 text-wellness-accent border border-wellness-accent/25"></span>'
new_b1_badge = '<span class="px-2 py-0.5 rounded-md text-[9px] font-extrabold bg-wellness-accent/15 text-wellness-accent border border-wellness-accent/25">需求分析</span>'
html = html.replace(old_b1_badge, new_b1_badge)

old_b2_badge = '<span class="px-2 py-0.5 rounded-md text-[9px] font-extrabold bg-wellness-lavender/15 text-wellness-lavender border border-wellness-lavender/25"></span>'
new_b2_badge = '<span class="px-2 py-0.5 rounded-md text-[9px] font-extrabold bg-wellness-lavender/15 text-wellness-lavender border border-wellness-lavender/25">轉介履約</span>'
html = html.replace(old_b2_badge, new_b2_badge)

# B2 歷程卡底部的空 span
old_b2_foot = '<div class="mt-3 text-[9px] font-bold text-wellness-lavender flex items-center space-x-1">\n                                    <i data-lucide="activity" class="w-3 h-3"></i>\n                                    <span></span>\n                                </div>'
new_b2_foot = '<div class="mt-3 text-[9px] font-bold text-wellness-lavender flex items-center space-x-1">\n                                    <i data-lucide="activity" class="w-3 h-3"></i>\n                                    <span>活動自主簽到完成</span>\n                                </div>'
html = html.replace(old_b2_foot, new_b2_foot)

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html)

print("中文字損毀修復大獲成功！")
