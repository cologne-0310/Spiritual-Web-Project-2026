import os

index_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\index.html"
app_path = r"c:\Downloads\AG_TEST\Spiritual-Web-Project-2026\crm-site\app_v2.js"

# 1. 修改 index.html 中的 th，增加最小寬度 (min-w-[240px])
with open(index_path, "r", encoding="utf-8") as f:
    html_content = f.read()

old_th = '<th class="px-4 py-3.5">五核心人生動力比重 (❤️/🪙/🌸/🏡/💼)</th>'
new_th = '<th class="px-4 py-3.5 min-w-[250px]">五核心人生動力比重 (❤️/🪙/🌸/🏡/💼)</th>'

if old_th in html_content:
    html_content = html_content.replace(old_th, new_th)
    print("成功在 index.html 中為人生動力欄位加入最小寬度限制")
else:
    print("未在 index.html 中找到對應的 th 標籤")

with open(index_path, "w", encoding="utf-8") as f:
    f.write(html_content)


# 2. 修改 app_v2.js 中的 generateMiniRadarSvg 函數與 driveHtml 宣告
with open(app_path, "r", encoding="utf-8") as f:
    app_content = f.read()

unified_app = app_content.replace("\r\n", "\n")

old_radar_func = """        // SVG 微型五核心人生動力雷達圖產生器 (效能極佳，不佔用任何 Canvas / WebGL 資源)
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

new_radar_func = """        // SVG 微型五核心人生動力雷達圖產生器 (放大版：更清晰，易於讀取，零資源消耗)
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

old_drive_html = """                // 換成 SVG 微型向量雷達圖 + 旁邊緊湊對齊數字標籤 (極高質感，完全不佔記憶體與 CPU 渲染資源)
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

new_drive_html = """                // 換成放大版 SVG 雷達圖 + 清晰文字圖標對照表與百分比數字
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

if old_radar_func in unified_app:
    unified_app = unified_app.replace(old_radar_func, new_radar_func)
    print("成功升級 generateMiniRadarSvg 函數 (半徑與尺寸放大)")
else:
    print("未在 app_v2.js 中找到舊的 generateMiniRadarSvg 函數")

if old_drive_html in unified_app:
    unified_app = unified_app.replace(old_drive_html, new_drive_html)
    print("成功更新 driveHtml 宣告為帶圖示與百分比的放大版對照表")
else:
    print("未在 app_v2.js 中找到舊的 driveHtml 區塊")

with open(app_path, "w", encoding="utf-8") as f:
    f.write(unified_app)

print("排版優化與欄位放大修改完畢！")
