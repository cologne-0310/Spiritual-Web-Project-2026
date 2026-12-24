import subprocess
import os
import socket
import time
import sys

print("正在尋找並終止 7860 埠的佔用進程...")
# 檢查並殺死 7860 佔用進程
res = subprocess.run(["netstat", "-ano"], capture_output=True, text=True, errors="ignore")
lines = res.stdout.splitlines()
pid_found = None
for line in lines:
    if ":7860" in line:
        parts = line.strip().split()
        if len(parts) >= 5:
            pid_found = parts[-1]
            break

if pid_found:
    print(f"找到佔用進程 PID: {pid_found}，強制終止中...")
    subprocess.run(["taskkill", "/F", "/PID", pid_found], capture_output=True)
    time.sleep(1)

# 搜尋 app.py 路徑
search_dir = r"c:\Downloads\AG_TEST"
target_app_path = None
for root, dirs, files in os.walk(search_dir):
    for file in files:
        if file.lower() == "app.py" and "gradio" in root.lower():
            target_app_path = os.path.join(root, file)
            break
    if target_app_path:
        break

if not target_app_path:
    print("找不到 app.py 後端！")
    sys.exit(1)

print(f"啟動後端 (PYTHONUNBUFFERED=1): {target_app_path}")
log_path = r"C:\Users\cologne\.gemini\antigravity-ide\brain\d7745612-f4ab-443f-b10a-efb0829f473c\scratch\backend_server.log"
log_file = open(log_path, "w", encoding="utf-8")

# 設置環境變數
env = os.environ.copy()
env["PYTHONUNBUFFERED"] = "1"

p = subprocess.Popen(
    [sys.executable, target_app_path],
    cwd=os.path.dirname(target_app_path),
    stdout=log_file,
    stderr=subprocess.STDOUT,
    env=env,
    creationflags=subprocess.CREATE_NEW_PROCESS_GROUP | subprocess.DETACHED_PROCESS if os.name == 'nt' else 0
)

print(f"已啟動背景進程 (PID: {p.pid})")

# 開始輪詢檢測 7860 埠連線
port = 7860
host = "127.0.0.1"
success = False
print("等待後端監聽 7860 連接埠...")
for i in range(12):
    time.sleep(5)
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.settimeout(2)
    try:
        s.connect((host, port))
        print(f"成功連線！第 {(i+1)*5} 秒後端服務器已正常在 7860 埠運作！")
        s.close()
        success = True
        break
    except Exception:
        print(f"第 {(i+1)*5} 秒連線超時，繼續等待...")
        s.close()

if not success:
    print("等待超時。")
    # 印出最新日誌
    log_file.close()
    with open(log_path, "r", encoding="utf-8", errors="ignore") as f:
        print("=== 最新日誌內容 ===")
        print(f.read())
