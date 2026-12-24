# 一點路 (Source 31) 平台架構、功能與進度總表

> **維護原則**：本檔為專案的「**單一現況總表（Living Status Ledger）**」。每次新增或修改模組、API、Supabase 資料表或完成里程碑功能後，均同步更新下方快照、模組表與變更紀錄，確保任何時間點與新對話都能即時掌握系統全貌。

---

## 一、 系統總覽快照

| 項目 | 目前現況 |
| :--- | :--- |
| **最後更新日期** | `2026-12-25` |
| **最新本機提交** | 待本次提交（前次：`0257f1b`） |
| **前端快取版號** | `?v=20261225e` |
| **CRM 前端檔案** | `10` 支業務模組（`crm-site/modules/*.js`）＋ `5` 支基礎 JS ＋ `2` 支 CSS（`app_v2.js` 僅 `59` 行） |
| **Serverless API** | `13` 支（`api/**/*.js`，含 AI 防護限流、LINE 安全寫入代理與總部 AI 月報） |
| **Supabase 資料表** | `23` 張（`8` 張官網表 ＋ `15` 張 CRM 表）＋ `4` 組關鍵 PostgreSQL Triggers |
| **靜態品質稽核** | `5 PASS / 0 WARN / 0 FAIL`（`run_static_audit.mjs`，28 支 JS 檔） |
| **系統架構藍圖** | [source31-platform-architecture.png](./architecture/source31-platform-architecture.png) ／ [SVG 原檔](./architecture/source31-platform-architecture.svg) |

---

## 二、 核心功能與進度總表

狀態說明：`✅ 已完成可用` ／ `🟡 基礎可用・可擴充` ／ `⏳ 待營運清場或後續規劃`

| 編號 | 功能領域 | 狀態 | 核心能力摘要 | 實務備註 |
| :---: | :--- | :---: | :--- | :--- |
| **F1** | **多站路由與跨站認證** | ✅ 已完成可用 | `vercel.json` 分流 `www` / `crm` / `sajeev`；支援 Google 與 LINE OAuth，並新增 `api/crm-line-write.js` 讓已核准 LINE 老師經 HMAC 驗證安全寫入雲端表。 | 正式環境需確認 Vercel 已設定 `SUPABASE_SERVICE_ROLE_KEY` 與 `LINE_LOGIN_CHANNEL_SECRET`。 |
| **F2** | **雙層 Zero-PII 解耦架構** | ✅ 已完成可用 | 第 1 層（老師本機／私人試算表 CSV）存真實姓名電話；第 2 層雲端中台僅存加密 Token、軟標籤與三色燈號。 | 含 `crm_private_identities` 據點獨立 RLS。 |
| **F3** | **官網 ➔ CRM 自動同步** | ✅ 已完成可用 | PostgreSQL Trigger 自動將 `courses` 同步至 `crm_courses (WEB-*)`、`orders` 剝離個資同步至 `crm_referral_orders`。 | 目前為單向（官網 ➔ CRM）；反向靠 `?ref=` 導流。 |
| **F4** | **四方分潤、推廣連結與稽核** | ✅ 已完成可用 | 預設 `10/5/5/80%`、直客自動 `0%` 轉介費、專屬 `?ref=` 推廣連結、月結對帳 UTF-8 CSV、DB Guard Triggers、`hq_admin` 雙層鎖定、六項即時稽核面板。 | 結算為真實記帳＋CSV，非自動銀行匯款；自檢 5/6（2 筆舊示範紅燈單待清場）。 |
| **F5** | **客戶問卷與五核心評估** | 🟡 基礎可用・可擴充 | 內建 BSRS-5、EAP、體驗前後感受、ISI 夜間休眠與五核心評量；提交後透過 `CrmBus` 自動同步入 UWMS 統一比對表。 | 尚未提供「客戶手機自助填寫連結」與動態自訂題庫。 |
| **F6** | **AI 多模態分析與對策庫** | ✅ 已完成可用 | 支援 LINE OA 對話、15 秒語音小卡、圖卡 Vision OCR（含上傳前頂部個資遮罩條）、六維度 18 條非醫療對策庫與 API 登入限流防護。 | 需確認 Vercel 設定 `GEMINI_API_KEY`。 |
| **F7** | **UWMS v1.0 多儀器共通比對** | ✅ 已完成可用 | 預置 5 種來源（可免改碼新增新儀器）；統一轉譯 D1～D6 (0～100)、報告圖頂部個資遮罩、誤填編輯／刪除、主客觀落差標記與研究長表 CSV 匯出。 | 支援圖片與文字/CSV；尚未支援多頁 PDF 整份解析。 |
| **F8** | **跨合夥老師共享服務履歷** | ✅ 已完成可用 | 個案列表顯示「已體驗 N 次」徽章；詳情卡整合所有據點課後觀察、偏好、修改／刪除誤填、複製交接摘要，並於轉介工單完課時自動建立。 | 僅共享去識別化內容，嚴守 Zero-PII。 |
| **F9** | **AI 實證歸因與 PUCT 權重強化** | ✅ 已完成可用 | 自動配對課後履歷與 UWMS 前後測並以 `0.60×～1.50×` 護欄回寫 PUCT 推薦排序；附「👑 總部 AI 去識別化營運洞察報告（週報／月報）」一鍵生成與 `.md` 下載。 | 實測 `C001` 配對已自動強化 `CRS01`/`CRS02` 至 `1.12×`。 |
| **F10** | **SITI V3.5 研發實驗室** | ✅ 已完成可用 | 100 筆 Ground Truth 評測、降時／轉介實驗追蹤、P-Value 顯著性檢定與 RO/TI/TS 貢獻審計報告匯出。 | 可獨立插拔，不影響其他營運模組。 |
| **F11** | **模組化架構與客觀審查工具** | ✅ 已完成可用 | `crm-theme.css` 主題變數層、`CrmBus` 事件匯流排、10 支獨立模組、`app_v2.js` 啟動入口僅 59 行，搭配 `source31-objective-review` Skill 與 `run_static_audit.mjs`。 | 舊版 `app.js` 與 13 支 `.py` 修補腳本已歸檔至 `crm-site/archive/`。 |

---

## 三、 前端模組與 `CrmBus` 事件對照清單

### 3.1 業務模組（`crm-site/modules/`，共 10 支）

| 模組檔案 | 行數 | 責任範圍 | 主要訂閱／發布之 `CrmBus` 事件 |
| :--- |---:| :--- | :--- |
| `crm-core.js` | 1,024 | `CrmBus` 事件匯流排、`CRM_MODULES` 註冊表、Toast/安全工具、全域狀態、Tab/據點切換、LocalStorage | 發布：`tenant:changed`、`tab:switched` |
| `crm-clients.js` | 1,137 | 個案清單、五核心雷達圖、個人波動曲線、4 大自評表、標籤選擇器 | 訂閱：`tenant:changed`、`cloud:synced`、`clients:changed`、`services:changed`；發布：`survey:submitted`、`client:detail-opened` |
| `crm-ai-wellness.js` | 885 | AI 多模態分析（文字／15 秒語音小卡／Vision OCR）與專家對策庫 Modal | 訂閱：`cloud:synced`、`rules:changed` |
| `crm-assessments.js` | 996 | UWMS v1.0 儀器註冊表、報告上傳轉譯、統一跨儀器比對清單表格與研究 CSV/JSON 匯出 | 訂閱：`tab:switched`、`tenant:changed`、`cloud:synced`、`clients:changed`、`assessments:changed`、`survey:submitted`；發布：`assessments:changed` |
| `crm-service-passport.js` | 449 | 跨合夥老師共享上課／服務履歷、累積偏好、複製去識別化交接摘要與課後引導筆記 | 訂閱：`client:detail-opened`、`service:completed`、`services:changed`、`cloud:synced`、`orders:changed`；發布：`services:changed`、`clients:changed` |
| `crm-outcome-learning.js` | 234 | 主客觀實證歸因看板、課程權重強化控制（鎖定／重置）、權重報告 JSON 匯出 | 訂閱：`assessments:changed`、`services:changed`、`courses:changed`、`cloud:synced`、`auth:changed`、`tab:switched`；發布：`weights:changed` |
| `crm-commissions.js` | 1,350 | 課程上架、PUCT 動態排程、跨店派單、四方分潤清算、月結 CSV、推廣連結、六項即時稽核 | 訂閱：`tenant:changed`、`auth:changed`、`cloud:synced`、`orders:changed`、`courses:changed`、`clients:changed`、`weights:changed`；發布：`service:completed` |
| `crm-ecosystem.js` | 565 | BI Chart.js 雙圖表、生態圈據點名冊、租戶／成員權限與共學網狀廣播 | 訂閱：`tenant:changed`、`cloud:synced`、`clients:changed`、`orders:changed`、`tenants:changed`、`broadcasts:changed` |
| `crm-ops-vault.js` | 463 | 合作老師本機零知識對照庫、營運操作指南抽屜與正式開張精靈 | 訂閱：`cloud:synced` |
| `crm-siti-lab.js` | 398 | SITI V3.5 研發實驗室（Ground Truth、降時／轉介實驗與報告匯出） | 訂閱：`tab:switched`、`cloud:synced` |

### 3.2 基礎引擎與主題檔（`crm-site/` 根層）

| 檔案 | 行數 | 說明 |
| :--- |---:| :--- |
| `app_v2.js` | 59 | 精簡啟動入口（`Esc` 關閉 Modal + 安全 `DOMContentLoaded` 啟動，禁止塞入業務邏輯） |
| `crm-theme.css` | 76 | 主題 CSS 變數層（預設暖玫 ＋ `zen-sage`、`warm-gold`） |
| `crm-style.css` | 403 | 共用樣式與版面規則（已串接 `var(--crm-*)`） |
| `crm-algorithms.js` | 843 | `computeCourseOutcomeWeights`、PUCT 動態排程、Student-t P-Value、RO/TI/TS 貢獻審計 |
| `crm-cloud-sync.js` | 1,809 | Supabase Auth、Google/LINE 登入、RBAC UI 鎖定、全表雲端同步與 `CrmBus` 廣播 |
| `crm-local-vault.js` | 517 | 老師端第 1 層本機 IndexedDB／CSV 零知識對照庫 |
| `wellness-diagnosis-db.js` | 123 | 身心靈平衡對策基礎資料庫 |

---

## 四、 後端 API 與 Supabase 資料庫清單

### 4.1 Vercel Serverless API（`api/`，共 13 檔）

| 端點檔案 | 用途 |
| :--- | :--- |
| `api/_crm-api-guard.js` | 共用安全守衛（CORS、滑動視窗限流、Google JWT 與 LINE HMAC 驗證） |
| `api/crm-line-write.js` | LINE 已核准老師／據點雲端安全寫入與刪除代理（白名單＋Zero-PII＋RBAC＋據點隔離） |
| `api/crm-hq-report.js` | 總部 AI 去識別化營運洞察報告（週報／月報）API |
| `api/crm-ai-analyze.js` | 對話／語音／單圖 Gemini AI 多模態軟標籤分析（含登入限流與非醫療淨化） |
| `api/crm-instrument-normalize.js` | UWMS v1.0 多儀器報告圖片／文字轉譯 D1～D6 標準分（含登入限流與 Zero-PII） |
| `api/crm-expert-rules.js` | 六維度身心靈專家對策規則 API |
| `api/parse-dm.js` | 課程 DM 圖片解析 |
| `api/notify-order.js` | 官網預約結帳通知 |
| `api/gh-proxy.js` | `sajeev.source31.com` 子站靜態資源代理 |
| `api/auth/line.js` / `line-callback.js` / `line-verify.js` / `_line-oauth-utils.js` | LINE OAuth 跨站登入發起、回呼、驗簽與共用工具 |

### 4.2 Supabase `public` 資料表（共 23 張）

- **官網前後台（8 張）**：`courses`、`orders`、`members`、`categories`、`regions`、`news`、`affiliates`、`instructor_invites`
- **CRM 智慧中台（15 張）**：`crm_hub_profiles`、`crm_client_timelines`、`crm_medical_referrals`、`crm_private_identities`、`crm_courses`、`crm_referral_orders`、`crm_tenants`、`crm_tenant_members`、`crm_expert_rules`、`crm_mesh_broadcasts`、`crm_audit_logs`、`crm_instrument_catalog`、`crm_standardized_assessments`、`crm_service_records`、`crm_course_outcome_weights`
- **關鍵 PostgreSQL Triggers（4 組）**：
  1. `trg_sync_web_course_to_crm`（`courses ➔ crm_courses WEB-*`）
  2. `trg_sync_web_order_to_crm`（`orders ➔ Token_WEB_* 殼檔 + crm_referral_orders`，直客 `0%` 轉介費）
  3. `trg_guard_course_commission_rates`（四方比例非負且總和 = `100%` ＋ 限 `hq_admin` 修改）
  4. `trg_guard_referral_order_settlement`（四方金額加總 = `price` ＋ 限 `hq_admin` 結算與改金額）

---

## 五、 正式營運前待辦與後續演進清單

| 優先級 | 項目 | 說明 |
| :---: | :--- | :--- |
| **P0** | 清除雲端舊示範資料 | 清空 `crm_courses`（`CRS01~04`）、`crm_referral_orders`（`REF20260801~04`，含 2 筆紅燈舊單），讓分潤六項稽核在純真實資料下達 `6/6` 全綠。 |
| **P0** | 開通真實合作老師／據點帳號 | 將實際據點與合作老師的 Google 信箱加入 `crm_tenant_members`（目前僅 2 位 `hq_admin`、0 位合作夥伴）。 |
| **P1** | 真實儀器報告版面微調 | 收集去個資之實際自律神經／經絡儀／3D MRA 報告圖，強化 `/api/crm-instrument-normalize` 辨識提示與欄位對應。 |
| **P1** | 客戶手機自助填寫問卷連結 | 讓客戶在手機端以 Token 填完問卷後直接寫入 `crm_standardized_assessments` 與時序追蹤。 |
| **P2** | 多頁 PDF 報告解析與動態問卷題庫 | 補齊多頁儀器報告 PDF 整份解析與可後台自訂題目之問卷產生器。 |
| **P2** | CRM ➔ 官網雙向同步／外部 Webhook | 若日後需從 CRM 直接上架課程至官網或串接第三方電商／金流分帳，新增對應 API 端點。 |

---

## 六、 變更紀錄（Changelog）

*(每次重大功能、模組、API 或資料表異動後，請於最上方新增一列)*

| 日期 | Commit | 變更摘要 |
| :--- | :--- | :--- |
| `2026-12-25` | `(本次)` | 補齊優化 #1/#3/#4/#5：LINE 雲端安全寫入代理、AI API 登入限流防護、UWMS 與服務履歷誤填編刪、總部 AI 週/月報與報告圖頂部個資遮罩 |
| `2026-12-25` | `0257f1b` | 新增主客觀實證歸因與 PUCT 課程推薦權重自動強化引擎（`crm-outcome-learning.js` ＋ `crm_course_outcome_weights`） |
| `2026-12-25` | `819aaaa` | 新增跨合夥老師共享之客戶上課服務履歷與課後引導交接卡（`crm-service-passport.js` ＋ `crm_service_records`） |
| `2026-12-25` | `961494a` | 新增 UWMS v1.0 多儀器共通標準化與統一跨儀器比對清單模組（`crm-assessments.js` ＋ `api/crm-instrument-normalize.js` ＋ 2 張表） |
| `2026-12-25` | `8532b4e` | 模組化重構：抽離 `crm-theme.css`、`CrmBus` 事件匯流排、7 支獨立模組，精簡 `app_v2.js` 至 59 行並歸檔 14 支舊檔 |
| `2026-12-23` | `88a1a2b` | 補齊轉介紹分潤實務機制（直客 0%、推廣連結、月結 CSV、`hq_admin` 雙層鎖定）與六項帳務即時稽核面板 |
| `2026-12-10` | `c3af91a` | 完成 P0 全表雲端寫入與 RBAC 權限鎖定，以及 P1 官網與 CRM 課程／零敏資訂單自動同步 |
| `2026-12-09` | `358d8ce` | 建置路線 A SITI 研發實驗驗證中心與路線 B 六維度 18 條身心靈多元對策庫 |
| `2026-12-08` | `1967f81` | 新增標籤晶片防呆、CSV 匯入預覽、操作指南抽屜、正式開張精靈與合作老師 A4 手冊 |
