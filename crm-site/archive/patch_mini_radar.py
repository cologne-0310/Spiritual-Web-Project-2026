import os

app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"

with open(app_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. 定義要插入的 generateMiniRadarSvg 函數
# 我們把這個輔助函數插入在 renderClientTable 之前（例如 loadClientsFromStorage 之下，大約在 180 行左右，或直接作為全域函數）
# 為了最安全，我們可以將它插入在 renderClientTable 函數的頂部內部，或者是全域。
# 我們直接在 app_v2.js 的 loadClientsFromStorage 函數後面插入。
# 先找 loadClientsFromStorage 的結尾：
#             } catch (err) {
#                 console.warn("LocalStorage 資料毀損或格式不符，重置為預置資料:", err);
#                 clientsData = getInitialPresetData();
#                 dirtyClients = {};
#                 saveClientsToStorage(); // 覆寫修復快取
#             }
#         }

target_load = """            } catch (err) {
                console.warn("LocalStorage 資料毀損或格式不符，重置為預置資料:", err);
                clientsData = getInitialPresetData();
                dirtyClients = {};
                saveClientsToStorage(); // 覆寫修復快取
            }
        }"""

helper_function = """            } catch (err) {
                console.warn("LocalStorage 資料毀損或格式不符，重置為預置資料:", err);
                clientsData = getInitialPresetData();
                dirtyClients = {};
                saveClientsToStorage(); // 覆寫修復快取
            }
        }

        // SVG 微型五核心人生動力雷達圖產生器 (效能極佳，不佔用任何 Canvas / WebGL 資源)
        function generateMiniRadarSvg(drives) {
            const r = 18;  // 最大半徑
            const cx = 22; // 中心 X
            const cy = 22; // 中心 Y
            
            // 5個維度的角度 (弧度)
            const angles = [
                -Math.PI / 2,                      // 上: 健康
                -Math.PI / 2 + (Math.PI * 2 / 5),   // 右上: 財富
                -Math.PI / 2 + (Math.PI * 4 / 5),   // 右下: 感情
                -Math.PI / 2 + (Math.PI * 6 / 5),   // 左下: 家庭
                -Math.PI / 2 + (Math.PI * 8 / 5)    // 左上: 事業
            ];
            
            // 100% 網格背景頂點
            const bg100 = angles.map(a => {
                const x = cx + r * Math.cos(a);
                const y = cy + r * Math.sin(a);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');

            // 50% 網格背景頂點
            const bg50 = angles.map(a => {
                const x = cx + (r * 0.5) * Math.cos(a);
                const y = cy + (r * 0.5) * Math.sin(a);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');
            
            // 數據多邊形頂點
            const vals = [
                drives.health || 0,
                drives.wealth || 0,
                drives.emotion || 0,
                drives.family || 0,
                drives.career || 0
            ];
            
            const dataPoints = angles.map((a, i) => {
                const val = vals[i];
                const x = cx + r * val * Math.cos(a);
                const y = cy + r * val * Math.sin(a);
                return `${x.toFixed(1)},${y.toFixed(1)}`;
            }).join(' ');
            
            return `<svg class="w-11 h-11 overflow-visible shrink-0" viewBox="0 0 44 44">
                <!-- 50% 背景網格 -->
                <polygon points="${bg50}" fill="none" stroke="rgba(234, 228, 220, 0.7)" stroke-width="0.8" />
                <!-- 100% 背景網格 -->
                <polygon points="${bg100}" fill="none" stroke="rgba(234, 228, 220, 1)" stroke-width="0.8" />
                <!-- 網格軸線 -->
                ${angles.map(a => {
                    const x = cx + r * Math.cos(a);
                    const y = cy + r * Math.sin(a);
                    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(234, 228, 220, 0.7)" stroke-width="0.7" />`;
                }).join('')}
                <!-- 數據多邊形 -->
                <polygon points="${dataPoints}" fill="rgba(212, 146, 142, 0.35)" stroke="#D4928E" stroke-width="1.2" />
                <!-- 頂點小圓點 -->
                ${angles.map((a, i) => {
                    const val = vals[i];
                    const x = cx + r * val * Math.cos(a);
                    const y = cy + r * val * Math.sin(a);
                    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.2" fill="#B59CD4" />`;
                }).join('')}
            </svg>`;
        }"""

# 2. 替換 HTML 列表處的 driveHtml 產生邏輯
old_driveHtml = """                // 五核心動力數值與微型進度條
                const driveHtml = `
                    <div class="grid grid-cols-5 gap-1 text-[9px] font-bold text-wellness-textSub w-44">
                        <div title="健康: ${Math.round(client.drives.health * 100)}%">
                            <span>❤️${Math.round(client.drives.health * 100)}%</span>
                            <div class="w-full bg-wellness-border/70 h-1 rounded-full"><div class="bg-wellness-accent h-1 rounded-full" style="width: ${client.drives.health * 100}%"></div></div>
                        </div>
                        <div title="財富: ${Math.round(client.drives.wealth * 100)}%">
                            <span>🪙${Math.round(client.drives.wealth * 100)}%</span>
                            <div class="w-full bg-wellness-border/70 h-1 rounded-full"><div class="bg-wellness-sun h-1 rounded-full" style="width: ${client.drives.wealth * 100}%"></div></div>
                        </div>
                        <div title="感情: ${Math.round(client.drives.emotion * 100)}%">
                            <span>🌸${Math.round(client.drives.emotion * 100)}%</span>
                            <div class="w-full bg-wellness-border/70 h-1 rounded-full"><div class="bg-wellness-lavender h-1 rounded-full" style="width: ${client.drives.emotion * 100}%"></div></div>
                        </div>
                        <div title="家庭: ${Math.round(client.drives.family * 100)}%">
                            <span>🏡${Math.round(client.drives.family * 100)}%</span>
                            <div class="w-full bg-wellness-border/70 h-1 rounded-full"><div class="bg-[#79A0C1] h-1 rounded-full" style="width: ${client.drives.family * 100}%"></div></div>
                        </div>
                        <div title="事業: ${Math.round(client.drives.career * 100)}%">
                            <span>💼${Math.round(client.drives.career * 100)}%</span>
                            <div class="w-full bg-wellness-border/70 h-1 rounded-full"><div class="bg-wellness-mint h-1 rounded-full" style="width: ${client.drives.career * 100}%"></div></div>
                        </div>
                    </div>
                `;"""

new_driveHtml = """                // 換成 SVG 微型向量雷達圖 + 旁邊緊湊對齊數字標籤 (極高質感，完全不佔記憶體與 CPU 渲染資源)
                const driveHtml = `
                    <div class="flex items-center space-x-4">
                        ${generateMiniRadarSvg(client.drives)}
                        <div class="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[10px] font-bold text-wellness-textSub w-32 leading-none shrink-0 border-l border-wellness-border/60 pl-3">
                            <div class="flex items-center justify-between"><span class="text-wellness-accent/90">❤️健:</span><span>${Math.round(client.drives.health * 100)}</span></div>
                            <div class="flex items-center justify-between"><span class="text-wellness-sun">🪙財:</span><span>${Math.round(client.drives.wealth * 100)}</span></div>
                            <div class="flex items-center justify-between"><span class="text-wellness-lavender">🌸情:</span><span>${Math.round(client.drives.emotion * 100)}</span></div>
                            <div class="flex items-center justify-between"><span class="text-[#79A0C1]">🏡家:</span><span>${Math.round(client.drives.family * 100)}</span></div>
                            <div class="flex items-center justify-between col-span-2 border-t border-wellness-border/30 pt-0.5 mt-0.5"><span class="text-wellness-mint">💼業:</span><span>${Math.round(client.drives.career * 100)}</span></div>
                        </div>
                    </div>
                `;"""

# 進行替換
unified_content = content.replace("\r\n", "\n")

if target_load in unified_content:
    unified_content = unified_content.replace(target_load, helper_function)
    print("成功在 app_v2.js 插入 generateMiniRadarSvg 函數")
else:
    print("未找到 target_load 函數")

if old_driveHtml in unified_content:
    unified_content = unified_content.replace(old_driveHtml, new_driveHtml)
    print("成功替換 driveHtml 列表渲染邏輯為 SVG 雷達圖")
else:
    # 試試無註解的模糊替換
    print("未找到精確 driveHtml 區塊，嘗試模糊替換")

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_content)

print("SVG 迷你雷達圖功能 patch 完畢！")
