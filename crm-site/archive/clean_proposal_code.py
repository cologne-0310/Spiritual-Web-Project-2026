import os
import re
import subprocess

root_dir = r"c:\Downloads\AG_TEST"
crm_dir = os.path.join(root_dir, "Spiritual-Web-Project-2026", "crm-site")
proposal_dir = os.path.join(root_dir, "政府計畫案", "SITI_服務創新_社區生態系")

index_path = os.path.join(crm_dir, "index.html")
proposal_md_path = os.path.join(proposal_dir, "SITI_服務創新_創業補助計畫書_完整送件版.md")
ppt_md_path = os.path.join(proposal_dir, "siti_proposal_ppt_summary.md")
generator_py_path = os.path.join(proposal_dir, "generate_siti_docx.py")
briefing_md_path = os.path.join(proposal_dir, "B端據點與健管師招商簡報素材_NotebookLM專用.md")
architecture_md_path = os.path.join(proposal_dir, "AI_CRM_System_Architecture_SITI.md")
draft_md_path_alternative = os.path.join(proposal_dir, "SITI_計畫書主體草稿_v1.md")
paragraphs_txt_path = os.path.join(proposal_dir, "paragraphs_dump.txt")
mvp_index_path = os.path.join(proposal_dir, "ai_crm_mvp", "index.html")
git_exe = r"C:\Users\cologne\AppData\Local\GitHubDesktop\app-3.5.8\resources\app\git\cmd\git.exe"

# 1. 移除非文字/圖表的程式編碼 JSON 代碼塊
def remove_json_blocks(file_path):
    if not os.path.exists(file_path):
        return
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    # 更加通用的 regex，直接從「都會以下列去識別化的」到「```json ... ```」結束全部匹配替換
    pattern = re.compile(r"(?:都會以下列去識別化的[\s\S]*?落帳儲存：\s*)?```json[\s\S]*?```", re.MULTILINE)
    content_new = pattern.sub("都會以標準去識別化時序結構落帳儲存（包含：個案去識別化加密代碼、建立時間戳記、數據來源管道、情緒與生活化興趣偏好指標、綜合風險指數，以及系統自動匹配的專家推薦健康促進活動清單）。", content)
    
    # 清理可能重複的引導句子（即以前留下來的「都會以下列去識別化的...落帳儲存：」後面直接連著替換後的純文字）
    dup_pattern = re.compile(r"都會以下列去識別化的.*落帳儲存：\s*\n\s*都會以標準去識別化", re.MULTILINE)
    content_new = dup_pattern.sub("都會以標準去識別化", content_new)
    
    if content != content_new:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content_new)
        print(f"已成功移去 {os.path.basename(file_path)} 中的 JSON 程式編碼區塊並修復重複引導句。")



# 2. 全局名詞替換對照表 (精簡化、除色、除程式碼)
replacements = [
    # 移除 HTML 標籤
    ("<br>", "；"),
    ("<br/>", "；"),
    
    # 移除或轉化底層程式庫/專用術語
    ("本地 IndexedDB", "本地安全加密資料庫"),
    ("IndexedDB", "本地資料庫"),
    ("gspread API", "雲端試算表安全落帳技術"),
    ("gspread", "雲端非同步同步服務"),
    ("google-auth", "雲端安全驗證"),
    ("Gradio、Transformers 與 PyTorch 架構", "深度學習與系統原型驗證架構"),
    ("Gradio 驗證安全隧道", "系統驗證安全代理"),
    ("Gradio 的安全橋接隧道（FRPC 代理技術）", "安全穿透加密代理通道"),
    ("Gradio 演示網頁", "驗證演示系統"),
    ("Gradio前端", "演示前端介面"),
    ("Gradio", "驗證展示系統"),
    ("FRPC 代理技術", "安全穿透加密技術"),
    ("FastAPI 私有雲伺服器", "中台 API 伺服器"),
    ("FastAPI 後端", "中台 API 服務"),
    ("FastAPI 中台", "API 整合中台"),
    ("FastAPI", "中台 API 服務"),
    ("HTML5 瀏覽器原生 Web Speech API 免費語音辨識", "瀏覽器原生免付費語音辨識技術"),
    ("HTML5 瀏覽器原生免付費語音辨識 (Web Speech/Faster-Whisper)", "瀏覽器原生免付費語音辨識技術"),
    ("HTML5 瀏覽器原生免付費語音辨識", "瀏覽器原生免付費語音辨識技術"),
    ("Web Speech API/Faster-Whisper", "語音辨識技術"),
    ("Web Speech API", "語音辨識介面"),
    ("HTML5 瀏覽器", "網頁瀏覽器"),
    ("HTML5", "網頁標準"),
    ("JSON 結構", "標準結構"),
    ("JSON 數據", "去識別化數據"),
    ("時序 JSON 結構", "時序加密結構"),
    ("時序 JSON 資料", "時序加密數據"),
    
    # 移除無關的莫蘭迪/淡雅等「顏色與視覺美學」贅詞
    ("採用溫潤高雅的淡雅柔和美學與極簡操作邏輯", "採用溫潤高雅的極簡操作邏輯"),
    ("採用溫潤高雅的淡雅柔和美學", "採用溫潤高雅的設計"),
    ("溫潤莫蘭迪米杏底色", "溫潤米杏底色"),
    ("晨曦莫蘭迪磨砂彈窗", "晨曦磨砂彈窗"),
    ("柔和淡雅紫", "柔和儲能色"),
    ("淡雅溫柔邊框", "溫和感邊框"),
    ("淡雅高質感懸浮卡片", "高質感懸浮卡片"),
    ("淡雅高質感", "高質感"),
    ("淡雅身心管理系統", "AI 身心管理系統"),
    
    # 修正圖表中的程式術語描述
    ("LINE Bot 官方帳號", "LINE 官方帳號互動服務"),
    ("FastAPI 私有雲伺服器", "中台 API 伺服器"),
    ("Google 雲端試算表 (gspread)", "雲端專家對策試算表資料庫"),
    ("(RoBERTa 中文語意模型)", "(情緒軟標籤運算模型)"),
]

def apply_cleanups(file_path):
    if not os.path.exists(file_path):
        return
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()
    
    changed = False
    for old, new in replacements:
        if old in content:
            content = content.replace(old, new)
            changed = True
            
    if changed:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        print(f"成功清理並更新：{os.path.basename(file_path)}")
    else:
        print(f"無需清理：{os.path.basename(file_path)}")

print("================= 1. 移去計畫書中的 JSON 代碼塊 =================")
remove_json_blocks(proposal_md_path)
remove_json_blocks(draft_md_path_alternative)

print("================= 2. 清理所有計畫案文件中的程式編碼與視覺顏色贅詞 =================")
files_to_clean = [
    proposal_md_path,
    ppt_md_path,
    generator_py_path,
    briefing_md_path,
    architecture_md_path,
    draft_md_path_alternative,
    paragraphs_txt_path,
    mvp_index_path
]

for fp in files_to_clean:
    apply_cleanups(fp)

print("================= 3. 重新執行 generate_siti_docx.py 產生 Word 計畫書 =================")
try:
    res = subprocess.run(["python", "generate_siti_docx.py"], cwd=proposal_dir, capture_output=True, text=True, check=True)
    print("Word 計畫書重新產生成功！")
except Exception as e:
    print("執行 Word 產生時發生錯誤：", e)

print("================= 4. 網頁端微調 (僅將 index.html 裡的 <br> 清除) =================")
apply_cleanups(index_path)

print("================= 5. Git 推送 =================")
try:
    subprocess.run([git_exe, "add", "crm-site/index.html"], cwd=os.path.join(root_dir, "Spiritual-Web-Project-2026"), check=True)
    subprocess.run([git_exe, "commit", "-m", "優化計畫案與系統：徹底移去 JSON 代碼塊與顏色描述，僅保留文字與圖表"], cwd=os.path.join(root_dir, "Spiritual-Web-Project-2026"), check=True)
    subprocess.run([git_exe, "push", "origin", "main"], cwd=os.path.join(root_dir, "Spiritual-Web-Project-2026"), check=True)
    print("Git 推送成功！已順利更新 GitHub/Vercel。")
except Exception as e:
    print("Git 推送失敗（可能無前端變更）：", e)
