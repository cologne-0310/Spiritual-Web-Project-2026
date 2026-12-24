import os
import re
import subprocess

root_dir = r"c:\Downloads\AG_TEST"
crm_dir = os.path.join(root_dir, "Spiritual-Web-Project-2026", "crm-site")
proposal_dir = os.path.join(root_dir, "政府計畫案", "SITI_服務創新_社區生態系")

index_path = os.path.join(crm_dir, "index.html")
app_path = os.path.join(crm_dir, "app_v2.js")
db_path = os.path.join(crm_dir, "wellness-diagnosis-db.js")
style_path = os.path.join(crm_dir, "style.css")

proposal_md_path = os.path.join(proposal_dir, "SITI_服務創新_創業補助計畫書_完整送件版.md")
ppt_md_path = os.path.join(proposal_dir, "siti_proposal_ppt_summary.md")
generator_py_path = os.path.join(proposal_dir, "generate_siti_docx.py")
git_exe = r"C:\Users\cologne\AppData\Local\GitHubDesktop\app-3.5.8\resources\app\git\cmd\git.exe"

print("================= 1. 修改 app_v2.js =================")
with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

# 替換 getInitialPresetData() 函數
old_preset_data = """        // 預置初始長者數據庫
        function getInitialPresetData() {
            return [
                { 
                    id: 'C001', 
                    name: '林大仙', 
                    age: 72, 
                    gender: '男', 
                    tags: { 
                        life: ['水分不足', '日常久坐'], 
                        state: ['焦慮不振', '失眠困擾'], 
                        interest: ['音療學習'] 
                    }, 
                    drives: { health: 0.8, wealth: 0.25, emotion: 0.85, family: 0.5, career: 0.15 }, 
                    lastActive: '5分鐘前', 
                    bodyStatus: 'red', 
                    bodyNote: '睡眠小於5h', 
                    mindStatus: 'red', 
                    mindNote: '焦慮不振',
                    history: '近期睡眠品質極差，每晚睡不到4小時。伴隨肌肉緊繃與頭痛等生理不適主訴。患者時常擔心退休收入不敷使用，心理焦慮偏高，對音療有興趣。',
                    prescription: '1. 安排 432Hz 頌缽音療課程放鬆神經 (評估契合度: 92%)\\n2. 每日補充 1500ml 溫水並進行戶外散步 30 分鐘 (評估契合度: 85%)'
                },
                { 
                    id: 'C002', 
                    name: '暖心媽', 
                    age: 68, 
                    gender: '女', 
                    tags: { 
                        life: ['運動習慣', '睡眠充足'], 
                        state: ['輕度焦慮'], 
                        interest: ['香氛療癒'] 
                    }, 
                    drives: { health: 0.9, wealth: 0.35, emotion: 0.7, family: 0.6, career: 0.4 }, 
                    lastActive: '今天 09:30', 
                    bodyStatus: 'green', 
                    bodyNote: '精神良好', 
                    mindStatus: 'yellow', 
                    mindNote: '有些掛念',
                    history: '日常生活極有規律，有固定早晨瑜珈與散步習慣。近期因為子女工作調動，心情有些許掛念與擔憂，其餘生理指數皆良好。',
                    prescription: '1. 建議使用薰衣草香氛進行睡前冥想 (評估契合度: 88%)\\n2. 擺脫情緒波動 (評估契合度: 95%)'
                },
                { 
                    id: 'C003', 
                    name: '張爺爺', 
                    age: 78, 
                    gender: '男', 
                    tags: { 
                        life: ['飲食清淡', '健走習慣'], 
                        state: ['高血壓'], 
                        interest: ['茶藝品茗'] 
                    }, 
                    drives: { health: 0.65, wealth: 0.45, emotion: 0.5, family: 0.4, career: 0.3 }, 
                    lastActive: '2小時前', 
                    bodyStatus: 'yellow', 
                    bodyNote: '血壓偏高', 
                    mindStatus: 'green', 
                    mindNote: '心情平穩',
                    history: '平日作息正常，注重清淡飲食。但因季節交替血壓有些波動。心理層面極度平穩，喜愛品茗與社交聊天。',
                    prescription: '1. 建議定期監測血壓，並維持清淡低鹽飲食 (評估契合度: 90%)\\n2. 安排溫和的太極拳體驗課程以舒緩心血管 (評估契合度: 80%)'
                },
                { 
                    id: 'C004', 
                    name: '快樂阿嬤', 
                    age: 75, 
                    gender: '女', 
                    tags: { 
                        life: ['水分不足', '睡眠不足'], 
                        state: ['關節痠痛'], 
                        interest: ['烘焙手作'] 
                    }, 
                    drives: { health: 0.5, wealth: 0.3, emotion: 0.75, family: 0.55, career: 0.35 }, 
                    lastActive: '昨天', 
                    bodyStatus: 'red', 
                    bodyNote: '關節發炎', 
                    mindStatus: 'green', 
                    mindNote: '樂觀開朗',
                    history: '心情保持極佳的樂觀態度，但平日水分攝取偏低，且偶爾有關節痠痛腫脹的主訴。喜歡烘焙手作活動。',
                    prescription: '1. 提醒每日飲水量需達到 1200ml 以上 (評估契合度: 95%)\\n2. 推薦低衝擊水中有氧活動或局部熱敷課程 (評估契合度: 85%)'
                },
                { 
                    id: 'C005', 
                    name: '養生達人', 
                    age: 71, 
                    gender: '男', 
                    tags: { 
                        life: ['太極運動', '睡眠充足'], 
                        state: ['健康良好'], 
                        interest: ['園藝種植'] 
                    }, 
                    drives: { health: 0.85, wealth: 0.4, emotion: 0.55, family: 0.6, career: 0.3 }, 
                    lastActive: '3天前', 
                    bodyStatus: 'green', 
                    bodyNote: '體能極佳', 
                    mindStatus: 'green', 
                    mindNote: '正念生活',
                    history: '生活習慣非常健康，每日練習太極拳與修剪花木。主訴身體狀況良好，心情愉悅穩定，無任何慢性病抱怨。',
                    prescription: '1. 建議可嘗試進階園藝治療以提昇生活富足感 (評估契合度: 90%)\\n2. 保持目前的運動與作息時間 (評估契合度: 98%)'
                },
                { 
                    id: 'C006', 
                    name: '憂鬱伯爵', 
                    age: 82, 
                    gender: '男', 
                    tags: { 
                        life: ['水分不足', '日常久坐'], 
                        state: ['焦慮不振', '失眠困擾'], 
                        interest: ['古典音樂'] 
                    }, 
                    drives: { health: 0.35, wealth: 0.2, emotion: 0.9, family: 0.45, career: 0.15 }, 
                    lastActive: '今天 08:20', 
                    bodyStatus: 'yellow', 
                    bodyNote: '體力衰退', 
                    mindStatus: 'red', 
                    mindNote: '嚴重焦慮',
                    history: '獨居長者，平時缺乏運動且有水分不足問題。睡眠品質差，且伴隨輕度失智與健忘症狀。心情時常感到低落、孤獨與焦慮不振。',
                    prescription: '1. 安排古典音樂正念聆聽以安定神智 (評估契合度: 94%)\\n2. 建議健管師增加關懷拜訪頻率 (評估契合度: 90%)'
                }
            ];
        }"""

new_preset_data = """        // 預置初始亞健康社會大眾數據庫 (涵蓋20-60歲多元角色)
        function getInitialPresetData() {
            return [
                { 
                    id: 'C001', 
                    name: '林大仙', 
                    age: 28, 
                    gender: '男', 
                    tags: { 
                        life: ['水分不足', '日常久坐'], 
                        state: ['焦慮不振', '失眠困擾'], 
                        interest: ['音療學習'] 
                    }, 
                    drives: { health: 0.8, wealth: 0.25, emotion: 0.85, family: 0.5, career: 0.15 }, 
                    lastActive: '5分鐘前', 
                    bodyStatus: 'red', 
                    bodyNote: '睡眠小於5h', 
                    mindStatus: 'red', 
                    mindNote: '焦慮不振',
                    history: '科技業軟體工程師，長期面臨專案時程與加班壓力，近期睡眠品質極差，每晚睡不到4小時。伴隨肌肉緊繃與頭痛等生理不適主訴。對頌缽音療與壓力釋放方法感興趣。',
                    prescription: '1. 安排 432Hz 頌缽音療課程釋放深層壓力 (評估契合度: 92%)\\n2. 每日補充 1500ml 溫水並進行戶外散步 30 分鐘 (評估契合度: 85%)'
                },
                { 
                    id: 'C002', 
                    name: '暖心媽', 
                    age: 38, 
                    gender: '女', 
                    tags: { 
                        life: ['運動習慣', '睡眠充足'], 
                        state: ['輕度焦慮'], 
                        interest: ['香氛療癒'] 
                    }, 
                    drives: { health: 0.9, wealth: 0.35, emotion: 0.7, family: 0.6, career: 0.4 }, 
                    lastActive: '今天 09:30', 
                    bodyStatus: 'green', 
                    bodyNote: '精神良好', 
                    mindStatus: 'yellow', 
                    mindNote: '有些掛念',
                    history: '全職家庭主婦，平時照顧多位學齡孩童。近期因為育兒工作繁重，心情有些許掛念與輕度焦慮，日常喜愛香氛與手作放鬆，其餘生理健康指數良好。',
                    prescription: '1. 建議使用薰衣草香氛進行睡前冥想與情緒平穩 (評估契合度: 88%)\\n2. 參加社區手作療癒香氛工作坊 (評估契合度: 95%)'
                },
                { 
                    id: 'C003', 
                    name: '張大同', 
                    age: 45, 
                    gender: '男', 
                    tags: { 
                        life: ['飲食清淡', '健走習慣'], 
                        state: ['高血壓'], 
                        interest: ['茶藝品茗'] 
                    }, 
                    drives: { health: 0.65, wealth: 0.45, emotion: 0.5, family: 0.4, career: 0.3 }, 
                    lastActive: '2小時前', 
                    bodyStatus: 'yellow', 
                    bodyNote: '血壓偏高', 
                    mindStatus: 'green', 
                    mindNote: '心情平穩',
                    history: '企業高階主管，工作步調極快且高壓。平日注重清淡飲食與慢跑，但近期因季節交替血壓有些微波動。心理層面穩定度佳，喜愛茶藝品茗與商務社交。',
                    prescription: '1. 建議定期監測血壓，並維持清淡低鹽之健管飲食 (評估契合度: 90%)\\n2. 安排溫和的太極拳或放鬆伸展課程以舒緩心血管壓力 (評估契合度: 80%)'
                },
                { 
                    id: 'C004', 
                    name: '李小花', 
                    age: 32, 
                    gender: '女', 
                    tags: { 
                        life: ['水分不足', '睡眠不足'], 
                        state: ['關節痠痛'], 
                        interest: ['烘焙手作'] 
                    }, 
                    drives: { health: 0.5, wealth: 0.3, emotion: 0.75, family: 0.55, career: 0.35 }, 
                    lastActive: '昨天', 
                    bodyStatus: 'red', 
                    bodyNote: '關節發炎', 
                    mindStatus: 'green', 
                    mindNote: '樂觀開朗',
                    history: '自由接案設計師，日常久坐電腦前，水分攝取嚴重不足。近期主訴關節痠痛與局部發炎。性格保持極佳的樂觀開朗態度，喜歡烘焙與手作活動。',
                    prescription: '1. 提醒每日飲水量需強制達到 1200ml 以上 (評估契合度: 95%)\\n2. 推薦低衝擊水中有氧或關懷據點的烘焙手作社交活動 (評估契合度: 85%)'
                },
                { 
                    id: 'C005', 
                    name: '養生達人', 
                    age: 52, 
                    gender: '男', 
                    tags: { 
                        life: ['太極運動', '睡眠充足'], 
                        state: ['健康良好'], 
                        interest: ['園藝種植'] 
                    }, 
                    drives: { health: 0.85, wealth: 0.4, emotion: 0.55, family: 0.6, career: 0.3 }, 
                    lastActive: '3天前', 
                    bodyStatus: 'green', 
                    bodyNote: '體能極佳', 
                    mindStatus: 'green', 
                    mindNote: '正念生活',
                    history: '自由職業者，生活作息極有規律，每日練習太極拳與修剪花木。主訴身體狀況良好，心情愉悅穩定，無任何慢性病抱怨。對身心預防健康管理有高度興趣。',
                    prescription: '1. 建議可嘗試進階園藝治療以提昇生活富足感 (評估契合度: 90%)\\n2. 保持目前的運動與作息時間 (評估契合度: 98%)'
                },
                { 
                    id: 'C006', 
                    name: '趙子龍', 
                    age: 24, 
                    gender: '男', 
                    tags: { 
                        life: ['水分不足', '日常久坐'], 
                        state: ['焦慮不振', '失眠困擾'], 
                        interest: ['古典音樂'] 
                    }, 
                    drives: { health: 0.35, wealth: 0.2, emotion: 0.9, family: 0.45, career: 0.15 }, 
                    lastActive: '今天 08:20', 
                    bodyStatus: 'yellow', 
                    bodyNote: '體力衰退', 
                    mindStatus: 'red', 
                    mindNote: '嚴重焦慮',
                    history: '剛畢業的求職新鮮人，面臨龐大的就業壓力與不確定性，平時缺乏運動且有水分不足問題。睡眠品質差，且伴隨輕度憂鬱與健忘抱怨。心情時常感到孤獨與焦慮不振。',
                    prescription: '1. 安排古典音樂正念聆聽以安定神智與舒緩情緒 (評估契合度: 94%)\\n2. 建議健管師增加日常關懷與心理諮商轉介頻率 (評估契合度: 90%)'
                }
            ];
        }"""

# 由於我們之前對 getInitialPresetData() 做了極細微的字串更動，所以我們用正則或較保險的 string replace
# 先把 app_v2.js 的換行統一
unified_app = app_content.replace("\r\n", "\n")

# 尋找 getInitialPresetData() 區塊並替換
# 我們直接利用正則替換該函數，這樣最為保險
unified_app = re.sub(
    r"function getInitialPresetData\(\)\s*\{.*?return\s*\[.*?\];\s*\}",
    new_preset_data.replace("        // 預置初始亞健康社會大眾數據庫 (涵蓋20-60歲多元角色)\n", ""),
    unified_app,
    flags=re.DOTALL
)

# 替換 B2 據點標題
unified_app = unified_app.replace("暖光苑樂齡健管中心", "暖光苑身心管理據點")

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_app)
print("app_v2.js 數據庫與據點名稱優化完成。")


print("================= 2. 修改 index.html =================")
with open(index_path, "r", encoding="utf-8") as f:
    html_content = f.read()

# 替換右上角 B2 據點名稱
html_content = html_content.replace("B2：暖光苑 - 社區樂齡健管中心", "B2：暖光苑 - 亞健康身心調理據點")
# 替換安全隱私宣告的「長者」為「個案」
html_content = html_content.replace("確保長者身心資料受到最高規格之隱私保護", "確保個案身心隱私資料受到最高規格之隱私保護")

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print("index.html 選單與法規文案優化完成。")


print("================= 3. 修改 wellness-diagnosis-db.js =================")
with open(db_path, "r", encoding="utf-8") as f:
    db_content = f.read()

# 替換「社區長者樂齡共餐」為「社區身心靈共餐與交流」
db_content = db_content.replace("安排社區長者樂齡共餐", "安排社區身心靈共餐與交流")

with open(db_path, "w", encoding="utf-8") as f:
    f.write(db_content)
print("wellness-diagnosis-db.js 處方數據庫優化完成。")


print("================= 4. 修改 SITI_服務創新_創業補助計畫書_完整送件版.md =================")
with open(proposal_md_path, "r", encoding="utf-8") as f:
    md_content = f.read()

# 4.1 新增 V1.5 修訂版次紀錄
# 尋找 V1.4 版修訂紀錄：
# | V1.4 | 2026-06-18 | 全文 | 昕原點有限公司 | 1. 配合「Q-Value 照護成效分配機制」... |
old_revision = "| V1.4 | 2026-06-18 | 全文 | 昕原點有限公司 | 1. 配合「Q-Value 照護成效分配機制」改寫商業模式。<br>2. 修改 C 端分成與平台收費比例為 30%/70% 分配。<br>3. 於各財務、收費與系統模組章節對齊最新 Q-Value 演算法機制。 |"
new_revision = """| V1.4 | 2026-06-18 | 全文 | 昕原點有限公司 | 1. 配合「Q-Value 照護成效分配機制」改寫商業模式。<br>2. 修改 C 端分成與平台收費比例為 30%/70% 分配。<br>3. 於各財務、收費與系統模組章節對齊最新 Q-Value 演算法機制。 |
| V1.5 | 2026-06-18 | 全文 | 昕原點有限公司 | 1. 擴大計畫定位受眾，將偏向長者/樂齡之單一描述升級為以「社會大眾與亞健康群體」為核心。<br>2. 將各章節內「長者」與「樂齡中心」更名為「社區居民與亞健康大眾」、「身心調理據點」。 |"""

md_content = md_content.replace(old_revision, new_revision)

# 4.2 全局替換長者與樂齡相關詞彙
md_content = md_content.replace("針對不擅使用智慧型手機的長者", "針對不擅使用智慧系統的受評估大眾")
md_content = md_content.replace("確保長者身心資料受到最高規格之隱私保護", "確保個案身心隱私資料受到最高規格之隱私保護")
md_content = md_content.replace("參與計畫之長者與使用者", "參與計畫之社區居民與使用者")
md_content = md_content.replace("我們懇請 評審委員給予支持，讓我們共同為台灣的長者與社會大眾", "我們懇請 評審委員給予支持，讓我們共同為台灣的社會大眾與亞健康群體")
md_content = md_content.replace("社區樂齡健管中心", "社區身心管理據點")
md_content = md_content.replace("樂齡共餐", "身心靈共餐")

with open(proposal_md_path, "w", encoding="utf-8") as f:
    f.write(md_content)
print("SITI計畫書 Markdown 內容受眾更名完成。")


print("================= 5. 修改 siti_proposal_ppt_summary.md =================")
with open(ppt_md_path, "r", encoding="utf-8") as f:
    ppt_content = f.read()

# 替換簡報摘要中的長者與樂齡詞彙
ppt_content = ppt_content.replace("社區長者身心健康", "社會大眾與亞健康群體身心健康")
ppt_content = ppt_content.replace("實體諮詢出行次數多，長者行動不便", "實體諮詢出行次數多，亞健康大眾出行")
ppt_content = ppt_content.replace("不擅使用智慧型手機的長者", "不擅使用智慧系統的受訪大眾")
ppt_content = ppt_content.replace("長者活躍度高", "大眾活躍度高")
ppt_content = ppt_content.replace("吸引更多長者參與", "吸引更多居民參與")
ppt_content = ppt_content.replace("社區樂齡健管中心", "社區身心管理據點")

with open(ppt_md_path, "w", encoding="utf-8") as f:
    f.write(ppt_content)
print("簡報 PPT 摘要受眾更名完成。")


print("================= 6. 修改 generate_siti_docx.py =================")
with open(generator_py_path, "r", encoding="utf-8") as f:
    py_content = f.read()

# 替換 Python 代碼中硬編碼的長者/樂齡詞彙
py_content = py_content.replace("針對不擅使用智慧型手機的長者", "針對不擅使用智慧系統的受評估大眾")
py_content = py_content.replace("參與計畫之長者與使用者", "參與計畫之社區居民與使用者")
py_content = py_content.replace("共同為台灣的長者與社會大眾", "共同為台灣的社會大眾與亞健康群體")
py_content = py_content.replace("社區樂齡健管中心", "社區身心管理據點")

with open(generator_py_path, "w", encoding="utf-8") as f:
    f.write(py_content)
print("generate_siti_docx.py 代碼受眾優化完成。")


print("================= 7. 重新執行 generate_siti_docx.py 產生 Word 計畫書 =================")
# 在 proposal_dir 底下執行 python generate_siti_docx.py
try:
    res = subprocess.run(["python", "generate_siti_docx.py"], cwd=proposal_dir, capture_output=True, text=True, check=True)
    print("Word 計畫書重新產生成功！")
except Exception as e:
    print("執行 Word 產生時發生錯誤：", e)


print("================= 8. Git Commit 與 Push =================")
try:
    # 8.1 Git Add
    subprocess.run([git_exe, "add", "crm-site/index.html", "crm-site/app_v2.js", "crm-site/wellness-diagnosis-db.js"], cwd=os.path.join(root_dir, "Spiritual-Web-Project-2026"), check=True)
    print("Git Add 成功")
    
    # 8.2 Git Commit
    subprocess.run([git_exe, "commit", "-m", "將專案與範例個案受眾全面由長者調整為社會大眾及亞健康群體"], cwd=os.path.join(root_dir, "Spiritual-Web-Project-2026"), check=True)
    print("Git Commit 成功")
    
    # 8.3 Git Push
    subprocess.run([git_exe, "push", "origin", "main"], cwd=os.path.join(root_dir, "Spiritual-Web-Project-2026"), check=True)
    print("Git Push 成功！已順利上傳至 GitHub，Vercel 雲端將自動更新。")
except Exception as e:
    print("Git 推送失敗：", e)
