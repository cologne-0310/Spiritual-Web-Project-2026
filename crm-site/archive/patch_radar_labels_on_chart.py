import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"
app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"

# 1. 修改 index.html 中的 th，將最小寬度設定為 170px，因為雷達圖自帶標籤，寬度需求大幅縮減
with open(index_path, "r", encoding="utf-8") as f:
    html_content = f.read()

html_content = html_content.replace('min-w-[290px]', 'min-w-[170px]')
with open(index_path, "w", encoding="utf-8") as f:
    f.write(html_content)
print("成功調整 index.html 欄位最小寬度為 170px")


# 2. 修改 app_v2.js 內的 generateMiniRadarSvg 函數與 driveHtml 宣告
with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

unified_app = app_content.replace("\r\n", "\n")

old_radar_func = """        // SVG 微型五核心人生動力雷達圖產生器 (放大版：更清晰，易於讀取，零資源消耗)
        function generateMiniRadarSvg(drives) {
            const r = 20;  // 放大最大半徑為 20 (直徑 40)
            const cx = 24; // 中心 X (視窗寬度 48 的中點)
            const cy = 24; // 中心 Y
            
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
            
            return `<svg class="w-14 h-14 overflow-visible shrink-0" viewBox="0 0 48 48">
                <!-- 50% 背景網格 -->
                <polygon points="${bg50}" fill="none" stroke="rgba(212, 146, 142, 0.25)" stroke-width="1" />
                <!-- 100% 背景網格 -->
                <polygon points="${bg100}" fill="none" stroke="rgba(62, 56, 50, 0.15)" stroke-width="1.2" />
                <!-- 網格軸線 -->
                ${angles.map(a => {
                    const x = cx + r * Math.cos(a);
                    const y = cy + r * Math.sin(a);
                    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(62, 56, 50, 0.1)" stroke-width="0.8" />`;
                }).join('')}
                <!-- 數據多邊形 -->
                <polygon points="${dataPoints}" fill="rgba(212, 146, 142, 0.38)" stroke="#D4928E" stroke-width="1.5" />
                <!-- 頂點小圓點 -->
                ${angles.map((a, i) => {
                    const val = vals[i];
                    const x = cx + r * val * Math.cos(a);
                    const y = cy + r * val * Math.sin(a);
                    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" fill="#B59CD4" />`;
                }).join('')}
            </svg>`;
        }"""

new_radar_func = """        // SVG 微型五核心人生動力雷達圖產生器 (升級版：文字與圖示直接標註在雷達圖頂點四周，極度直觀且效能優異)
        function generateMiniRadarSvg(drives) {
            const r = 26;  // 雷達圖最大半徑
            const cx = 65; // 中心 X
            const cy = 55; // 中心 Y
            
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

            // 各頂角文字標籤的對齊與微調偏移
            const textOffsets = [
                { x: 0, y: -7, anchor: 'middle' },  // 上: 健康
                { x: 5, y: 3, anchor: 'start' },    // 右上: 財富
                { x: 4, y: 9, anchor: 'start' },    // 右下: 感情
                { x: -4, y: 9, anchor: 'end' },     // 左下: 家庭
                { x: -5, y: 3, anchor: 'end' }      // 左上: 事業
            ];
            
            const labelNames = [
                `❤️健康 ${Math.round(vals[0]*100)}%`,
                `🪙財富 ${Math.round(vals[1]*100)}%`,
                `🌸感情 ${Math.round(vals[2]*100)}%`,
                `🏡家庭 ${Math.round(vals[3]*100)}%`,
                `💼事業 ${Math.round(vals[4]*100)}%`
            ];
            
            return `<svg class="w-32 h-28 overflow-visible shrink-0 mx-auto" viewBox="0 0 130 110">
                <!-- 50% 背景網格 -->
                <polygon points="${bg50}" fill="none" stroke="rgba(212, 146, 142, 0.25)" stroke-width="1" />
                <!-- 100% 背景網格 -->
                <polygon points="${bg100}" fill="none" stroke="rgba(62, 56, 50, 0.15)" stroke-width="1.2" />
                <!-- 網格軸線 -->
                ${angles.map((a, i) => {
                    const x = cx + r * Math.cos(a);
                    const y = cy + r * Math.sin(a);
                    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(62, 56, 50, 0.08)" stroke-width="0.8" />`;
                }).join('')}
                <!-- 數據多邊形 -->
                <polygon points="${dataPoints}" fill="rgba(212, 146, 142, 0.38)" stroke="#D4928E" stroke-width="1.5" />
                <!-- 頂點小圓點 -->
                ${angles.map((a, i) => {
                    const val = vals[i];
                    const x = cx + r * val * Math.cos(a);
                    const y = cy + r * val * Math.sin(a);
                    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2" fill="#B59CD4" />`;
                }).join('')}
                <!-- 頂點文字與圖示標籤 -->
                ${angles.map((a, i) => {
                    const gridX = cx + r * Math.cos(a);
                    const gridY = cy + r * Math.sin(a);
                    const textX = gridX + textOffsets[i].x;
                    const textY = gridY + textOffsets[i].y;
                    return `<text x="${textX.toFixed(1)}" y="${textY.toFixed(1)}" text-anchor="${textOffsets[i].anchor}" font-size="8.5" font-weight="900" fill="#3E3832">${labelNames[i]}</text>`;
                }).join('')}
            </svg>`;
        }"""

old_drive_html = """                // 換成放大版 SVG 雷達圖 + 清晰兩字項目項目文字圖標對照表與百分比數字 (效能最佳化)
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

# 還有可能因為我們先前做過替換，在 app_v2.js 裡的舊代碼長這樣：
# (因為我們在 patch_radar_adjust.py 裡面用的是 "換成放大版 SVG 雷達圖 + 清晰兩字項目文字圖標對照表與百分比數字")
# 所以我們用更精確的 old_drive_html_fuzzy 進行替換

fuzzy_old_drive_html = """                // 換成放大版 SVG 雷達圖 + 清晰兩字項目文字圖標對照表與百分比數字 (效能最佳化)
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

new_drive_html = """                // 換成直接將文字、圖示與百分比標記在雷達圖端點上的超直觀大雷達圖 (極省空間且效能最優)
                const driveHtml = `
                    <div class="flex justify-center items-center py-1 select-none">
                        ${generateMiniRadarSvg(client.drives)}
                    </div>
                `;"""

if old_radar_func in unified_app:
    unified_app = unified_app.replace(old_radar_func, new_radar_func)
    print("成功更新 generateMiniRadarSvg (端點標籤直標版)")
else:
    print("未在 app_v2.js 中找到 generateMiniRadarSvg 函數")

if fuzzy_old_drive_html in unified_app:
    unified_app = unified_app.replace(fuzzy_old_drive_html, new_drive_html)
    print("成功更新 driveHtml 宣告為端點直標版")
else:
    # 試試另一種
    unified_app = unified_app.replace(old_drive_html, new_drive_html)
    print("成功使用舊備份替換 driveHtml 宣告")

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_app)

print("端點文字雷達圖功能 patch 完畢！")
