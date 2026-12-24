import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"

if not os.path.exists(index_path):
    print("Error: index.html not found!")
    exit(1)

with open(index_path, "r", encoding="utf-8") as f:
    html = f.read()

# 尋找受損的按鈕區段，將其替換為完美閉合的 HTML
# 受損特徵
bad_block = """                    <button id="copyInviteBtn" class="px-4 py-2.5 bg-wellness-mint text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-mint/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="copy" class="w-3.5 h-3.5"></i><span>"""

# 我們定位整個彈窗底部的 flex space-x-2
# 原始的關閉按鈕是 <button onclick="closeClientDetailModal()" class="px-4 py-2.5 bg-white border border-wellness-border text-wellness-textMain font-bold text-xs rounded-xl hover:bg-wellness-bg transition-all">
# 關閉
# </button>

# 我們用正則表達式或直接字串替換，將整個從 <div class="flex space-x-2"> 到 </div> 的區塊進行完美重構
start_tag = '<div class="flex space-x-2">'
end_tag = '</div>\n            </div>\n        </div>\n    </div>' # 彈窗尾端

# 我們可以直接精準鎖定並替換這整段按鈕
target_old_segment = """                <div class="flex space-x-2">
                    <button id="copyInviteBtn" class="px-4 py-2.5 bg-wellness-mint text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-mint/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="copy" class="w-3.5 h-3.5"></i><span>取得熟人活動邀請卡</span></button>
<button onclick="triggerPushFromModal()" class="px-4 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all flex items-center space-x-1.5"><i data-lucide="send" class="w-3.5 h-3.5"></i><span>發起 B2B 跨店合作媒合"""

# 檢查一下後續有沒有 "</button>"
# 既然之前截斷了，它後面可能直接跟著原本的 "LINE OA \n </button>" 或 "關閉" 按鈕

# 我們直接使用最保險的「段落覆寫」！
# 我們讀取整個 clientDetailModal 底部按鈕區的原始結構並全新寫入！
# 我們來看看原本從 <div class="bg-wellness-bg border-t border-wellness-border px-8 py-5 flex items-center justify-between"> 開始到 </main> 的內容

# 我們來定位並直接替換整個按鈕列：
html_lines = html.splitlines()
start_replace_idx = -1
end_replace_idx = -1

for idx, line in enumerate(html_lines):
    if 'id="copyInviteBtn"' in line:
        start_replace_idx = idx - 1 # 也就是 <div class="flex space-x-2"> 那行
    if start_replace_idx != -1 and 'closeClientDetailModal()' in line and idx > start_replace_idx:
        # 尋找下一個 </div>
        for j in range(idx + 1, len(html_lines)):
            if '</div>' in html_lines[j]:
                end_replace_idx = j
                break
        break

if start_replace_idx != -1 and end_replace_idx != -1:
    print(f"定位到按鈕區間: 行 {start_replace_idx+1} 到 行 {end_replace_idx+1}")
    new_buttons_html = """                <div class="flex space-x-2">
                    <button id="copyInviteBtn" class="px-4 py-2.5 bg-wellness-mint text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-mint/20 hover:scale-105 transition-all flex items-center space-x-1.5">
                        <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                        <span>取得熟人活動邀請卡</span>
                    </button>
                    <button onclick="triggerPushFromModal()" class="px-4 py-2.5 bg-gradient-to-r from-wellness-accent to-wellness-lavender text-white font-bold text-xs rounded-xl shadow-md shadow-wellness-accent/20 hover:scale-105 transition-all flex items-center space-x-1.5">
                        <i data-lucide="send" class="w-3.5 h-3.5"></i>
                        <span>發起 B2B 跨店合作媒合</span>
                    </button>
                    <button onclick="closeClientDetailModal()" class="px-4 py-2.5 bg-white border border-wellness-border text-wellness-textMain font-bold text-xs rounded-xl hover:bg-wellness-bg transition-all">
                        關閉
                    </button>
                </div>"""
    
    html_lines[start_replace_idx:end_replace_idx+1] = [new_buttons_html]
    html = "\n".join(html_lines)
    print("成功修復 HTML 未閉合標籤與重構按鈕！")
else:
    print("無法精確定位，改用字串直接取代")
    # 模糊取代
    html = html.replace(target_old_segment, "") # 先清空

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html)

print("修復完成。")
