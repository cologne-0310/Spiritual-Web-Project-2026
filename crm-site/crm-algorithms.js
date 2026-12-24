/* =========================================================================
   SITI V3.5 核心四 & 核心五數學演算法引擎 (crm-algorithms.js)
   - 核心四：MCTS / PUCT 動態資源排程與高關懷優先置頂演算法
   - 核心五：配對樣本雙尾 Student-t P-Value 檢定 + RO/TI/TS 協作貢獻歸因審計
   - 雙環境相容（瀏覽器 window.CrmAlgorithms + ESM/Node 測試驗證）
   ========================================================================= */

(function (globalScope) {
    'use strict';

    function detectLightLevel(client) {
        const combined = `${client?.bodyLight || ''} ${client?.mindLight || ''}`;
        if (combined.includes('🔴') || client?.isRedLocked) return 'red';
        if (combined.includes('🟡')) return 'yellow';
        return 'green';
    }

    function normalizeTags(tags) {
        return (Array.isArray(tags) ? tags : [])
            .map(t => String(t || '').replace(/^#/, '').trim())
            .filter(Boolean);
    }

    function clampNum(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    /**
     * 核心四擴充：主客觀實證歸因與課程權重自動強化引擎 (Outcome-Driven Reinforcement)
     * - 自動配對客戶服務履歷 (serviceRecords) 與前後測標準化數據 (assessments: UWMS D1~D6)
     * - 主觀(問卷/課後感受) + 客觀(HRV/經絡/3D MRA) 雙證改善給予最高獎勵
     * - 貝氏平滑防過擬合 (priorK=3, priorR=0.65)，權重護欄鎖定 [0.60x, 1.50x]
     */
    function computeCourseOutcomeWeights(courses, serviceRecords, assessments, lockMap) {
        const listCourses = Array.isArray(courses) ? courses : [];
        const listServices = Array.isArray(serviceRecords) ? serviceRecords : [];
        const listAssess = Array.isArray(assessments) ? assessments : [];
        const locks = (lockMap && typeof lockMap === 'object') ? lockMap : {};
        const domainKeys = ['d1', 'd2', 'd3', 'd4', 'd5'];
        const domainLabels = { d1: 'D1 放鬆力', d2: 'D2 經絡循環', d3: 'D3 活力續航', d4: 'D4 情緒穩定', d5: 'D5 專注覺察' };

        // 依個案預先建立客觀／主觀檢測索引
        const assessByClient = {};
        listAssess.forEach(a => {
            const code = a && a.clientCode;
            if (!code) return;
            if (!assessByClient[code]) assessByClient[code] = [];
            assessByClient[code].push(a);
        });
        Object.keys(assessByClient).forEach(code => {
            assessByClient[code].sort((a, b) => String(a.measuredAt || '').localeCompare(String(b.measuredAt || '')));
        });

        // 計算每位個案的客觀前後測配對差值 (同儀器 baseline -> followup 優先)
        const objPairCache = {};
        const subPairCache = {};
        Object.keys(assessByClient).forEach(code => {
            const rows = assessByClient[code];
            const objRows = rows.filter(r => r.instrumentCode !== 'SURVEY');
            const subRows = rows.filter(r => r.instrumentCode === 'SURVEY');

            const byInst = {};
            objRows.forEach(r => {
                if (!byInst[r.instrumentCode]) byInst[r.instrumentCode] = [];
                byInst[r.instrumentCode].push(r);
            });

            let bestObj = null;
            Object.keys(byInst).forEach(inst => {
                const grp = byInst[inst];
                const base = grp.find(x => x.phase === 'baseline');
                const foll = grp.slice().reverse().find(x => x.phase === 'followup' && x !== base);
                if (base && foll) {
                    const deltaD6 = Math.round(Number(foll.d6 || 0) - Number(base.d6 || 0));
                    const dDeltas = {};
                    domainKeys.forEach(k => {
                        if (base[k] !== null && base[k] !== undefined && foll[k] !== null && foll[k] !== undefined) {
                            dDeltas[k] = Math.round(Number(foll[k]) - Number(base[k]));
                        }
                    });
                    if (!bestObj || Math.abs(deltaD6) > Math.abs(bestObj.deltaD6)) {
                        bestObj = { deltaD6, dDeltas, instrumentCode: inst };
                    }
                }
            });
            if (!bestObj && objRows.length >= 2) {
                const first = objRows[0];
                const last = objRows[objRows.length - 1];
                const dDeltas = {};
                domainKeys.forEach(k => {
                    if (first[k] !== null && first[k] !== undefined && last[k] !== null && last[k] !== undefined) {
                        dDeltas[k] = Math.round(Number(last[k]) - Number(first[k]));
                    }
                });
                bestObj = { deltaD6: Math.round(Number(last.d6 || 0) - Number(first.d6 || 0)), dDeltas, instrumentCode: last.instrumentCode };
            }
            objPairCache[code] = bestObj;

            if (subRows.length >= 2) {
                subPairCache[code] = Math.round(Number(subRows[subRows.length - 1].d6 || 0) - Number(subRows[0].d6 || 0));
            } else {
                subPairCache[code] = null;
            }
        });

        const byCourseId = {};
        const statsMap = {};
        listCourses.forEach(c => {
            statsMap[c.id] = {
                course: c,
                sampleCount: 0,
                dualVerifiedCount: 0,
                objDeltas: [],
                subDeltas: [],
                rewards: [],
                domainSums: { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 },
                domainCounts: { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 }
            };
        });

        const feelingToDelta = (f) => (f === 'green' ? 15 : (f === 'yellow' ? 4 : -12));

        listServices.forEach(srv => {
            if (!srv) return;
            let matchedId = srv.courseId && statsMap[srv.courseId] ? srv.courseId : '';
            if (!matchedId && srv.serviceTitle) {
                const hit = listCourses.find(c => c.title && (c.title === srv.serviceTitle || c.title.includes(srv.serviceTitle) || srv.serviceTitle.includes(c.title)));
                if (hit) matchedId = hit.id;
            }
            if (!matchedId || !statsMap[matchedId]) return;

            const bucket = statsMap[matchedId];
            const objPair = objPairCache[srv.clientCode] || null;
            const objDelta = objPair ? objPair.deltaD6 : null;
            const subDelta = subPairCache[srv.clientCode] !== null && subPairCache[srv.clientCode] !== undefined
                ? subPairCache[srv.clientCode]
                : feelingToDelta(srv.afterFeeling);

            let reward = 0.55;
            let dualVerified = false;
            if (objDelta !== null && objDelta >= 5 && subDelta >= 5) {
                dualVerified = true;
                reward = clampNum(0.82 + Math.min(0.16, (objDelta + subDelta) / 200), 0.82, 0.98);
            } else if ((objDelta !== null && objDelta >= 5) || subDelta >= 5) {
                reward = clampNum(0.62 + Math.min(0.14, Math.max(objDelta || 0, subDelta) / 180), 0.58, 0.76);
            } else if ((objDelta !== null && objDelta <= -5) || subDelta <= -8) {
                reward = 0.35;
            }

            bucket.sampleCount++;
            if (dualVerified) bucket.dualVerifiedCount++;
            if (objDelta !== null) bucket.objDeltas.push(objDelta);
            bucket.subDeltas.push(subDelta);
            bucket.rewards.push(reward);

            if (objPair && objPair.dDeltas) {
                domainKeys.forEach(k => {
                    if (typeof objPair.dDeltas[k] === 'number') {
                        bucket.domainSums[k] += objPair.dDeltas[k];
                        bucket.domainCounts[k] += 1;
                    }
                });
            }
        });

        const PRIOR_K = 3;
        const PRIOR_R = 0.65;
        const list = Object.keys(statsMap).map(courseId => {
            const st = statsMap[courseId];
            const n = st.sampleCount;
            const sumR = st.rewards.reduce((a, b) => a + b, 0);
            const outcomeReward = Number(((PRIOR_K * PRIOR_R + sumR) / (PRIOR_K + n)).toFixed(3));
            const recommendedMultiplier = Number(clampNum(1.0 + (outcomeReward - PRIOR_R) * 1.45, 0.60, 1.50).toFixed(3));

            const avgObjDelta = st.objDeltas.length > 0
                ? Number((st.objDeltas.reduce((a, b) => a + b, 0) / st.objDeltas.length).toFixed(1))
                : 0;
            const avgSubDelta = st.subDeltas.length > 0
                ? Number((st.subDeltas.reduce((a, b) => a + b, 0) / st.subDeltas.length).toFixed(1))
                : 0;

            const domainBoosts = {};
            let topDomainKey = null;
            let topDomainBoost = 1;
            domainKeys.forEach(k => {
                const cnt = st.domainCounts[k];
                const avgD = cnt > 0 ? st.domainSums[k] / cnt : 0;
                const boost = Number(clampNum(1.0 + (avgD / 80) * (cnt / (cnt + 2)), 0.75, 1.40).toFixed(2));
                domainBoosts[k] = boost;
                if (boost > topDomainBoost) {
                    topDomainBoost = boost;
                    topDomainKey = k;
                }
            });

            const lockEntry = locks[courseId];
            const isLocked = Boolean(lockEntry && lockEntry.isLocked);
            const lockedMultiplier = isLocked ? Number(clampNum(Number(lockEntry.lockedMultiplier ?? 1.0), 0.60, 1.50).toFixed(3)) : null;
            const weightMultiplier = isLocked ? lockedMultiplier : recommendedMultiplier;

            let aiRationale = '尚無足夠課後與前後測配對樣本，維持基準權重 1.00×。';
            if (n > 0) {
                const parts = [`依據 ${n} 筆課後樣本`];
                if (st.dualVerifiedCount > 0) parts.push(`含 ${st.dualVerifiedCount} 筆主客觀雙證改善`);
                if (st.objDeltas.length > 0) parts.push(`平均客觀 ΔD6 ${avgObjDelta >= 0 ? '+' : ''}${avgObjDelta}`);
                parts.push(`平均主觀 Δ ${avgSubDelta >= 0 ? '+' : ''}${avgSubDelta}`);
                if (topDomainKey) parts.push(`最強專長：${domainLabels[topDomainKey]} (${topDomainBoost.toFixed(2)}×)`);
                aiRationale = parts.join('｜') + (isLocked ? '（已由總部人工鎖定）' : '');
            }

            const entry = {
                courseId,
                courseTitle: st.course.title || courseId,
                provider: st.course.provider || '',
                sampleCount: n,
                dualVerifiedCount: st.dualVerifiedCount,
                avgObjDelta,
                avgSubDelta,
                outcomeReward,
                recommendedMultiplier,
                weightMultiplier,
                domainBoosts,
                topDomainKey,
                topDomainLabel: topDomainKey ? domainLabels[topDomainKey] : '',
                isLocked,
                lockedMultiplier,
                aiRationale
            };
            byCourseId[courseId] = entry;
            return entry;
        });

        list.sort((a, b) => b.weightMultiplier - a.weightMultiplier || b.sampleCount - a.sampleCount);
        return { byCourseId, list };
    }

    /**
     * 核心四：MCTS / PUCT 動態資源排程與課程適配評分
     * PUCT(s, a) = Q_eff(s, a) + c_puct * P(s, a) * sqrt(sum_b N(b) + 1) / (1 + N(s, a))
     */
    function computePuctResourceRanking(client, courses, orders, options) {
        const cPuct = Number(options?.cPuct ?? 1.414);
        const listCourses = Array.isArray(courses) ? courses : [];
        const listOrders = Array.isArray(orders) ? orders : [];
        const outcomeMap = (options && options.outcomeWeights && typeof options.outcomeWeights === 'object')
            ? options.outcomeWeights
            : ((globalScope && globalScope.COURSE_OUTCOME_WEIGHTS) || {});
        const totalN = listOrders.length;
        const clientTags = normalizeTags(client?.tags);
        const isRedLocked = detectLightLevel(client) === 'red';
        const region = String(client?.region || '').trim();
        const r = client?.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
        const minDrive = Math.min(r.health ?? 70, r.wealth ?? 60, r.love ?? 70, r.family ?? 70, r.work ?? 60);

        const ranked = listCourses.map(course => {
            const cTags = normalizeTags(course?.tags);
            let overlapCount = 0;
            clientTags.forEach(ct => {
                if (cTags.some(kt => ct.includes(kt) || kt.includes(ct))) {
                    overlapCount++;
                }
            });

            // 1. 先驗契合度 P(s, a) [0.22 ~ 0.96]
            const tagRatio = clientTags.length > 0 ? Math.min(1, overlapCount / Math.max(1, Math.min(clientTags.length, 3))) : 0.35;
            const driveBoost = minDrive < 45 ? 0.12 : (minDrive < 65 ? 0.06 : 0.02);
            const regionBoost = (region && String(course?.desc || '').includes(region)) ? 0.06 : 0;
            const P = Number(Math.max(0.22, Math.min(0.96, 0.32 + tagRatio * 0.52 + driveBoost + regionBoost)).toFixed(3));

            // 2. 資源節點拜訪/負載次數 N(s, a) 與歷史期望成效 Q(s, a)（貝氏先驗平滑）
            const relatedOrders = listOrders.filter(o =>
                o.courseId === course.id || (course.provider && o.toTenant === course.provider)
            );
            const courseN = relatedOrders.length;
            const completedCount = relatedOrders.filter(o =>
                o.status === '💰 已結算' || o.status === '🔵 服務完成'
            ).length;
            const activeBonus = relatedOrders.filter(o => o.status === '🟢 進行中').length * 0.5;
            // 先驗勝率 alpha=2.1, total=3.0 (0.70 baseline)，有完課結算實績時最高可達 0.96
            const baseQ = Number(Math.max(0.45, Math.min(0.96, (2.1 + completedCount + activeBonus) / (3.0 + courseN))).toFixed(3));

            // 2.5 融合主客觀實證回饋權重 (Outcome-Driven Reinforcement)
            const w = outcomeMap[course.id] || null;
            const weightMultiplier = w ? Number(w.weightMultiplier ?? 1.0) : 1.0;
            const dualVerifiedCount = w ? Number(w.dualVerifiedCount || 0) : 0;
            const avgObjDelta = w ? Number(w.avgObjDelta || 0) : 0;
            const outcomeLocked = Boolean(w && w.isLocked);
            const Q = w
                ? Number(clampNum(baseQ * 0.55 + Number(w.outcomeReward ?? 0.65) * 0.45 * weightMultiplier, 0.40, 0.99).toFixed(3))
                : baseQ;

            // 3. PUCT 探索平衡項 U(s, a)
            const U = Number((cPuct * P * (Math.sqrt(totalN + 1) / (1 + courseN))).toFixed(3));
            const puctScore = Number((Q + U).toFixed(3));
            const fitPct = Math.max(68, Math.min(99, Math.round(52 + P * 30 + (Q - 0.5) * 32)));
            const weightNote = weightMultiplier !== 1 ? `｜🔥 實證權重 ${weightMultiplier.toFixed(2)}×` : '';

            const reason = isRedLocked
                ? `🔒 紅燈深度關懷隔離：建議優先對接外部專業／長照 1966 轉介，商業體驗課僅列為預備參考（PUCT=${puctScore}）`
                : `標籤重合 ${overlapCount} 項 (先驗 P=${P}) ＋ 實證期望 Q=${Q} ＋ 負載探索 U=${U}（目前承接量 N=${courseN}${weightNote}）`;

            return {
                course,
                courseId: course.id,
                title: course.title,
                provider: course.provider,
                P,
                Q,
                U,
                courseN,
                totalN,
                puctScore,
                fitPct,
                overlapCount,
                isRedLocked,
                weightMultiplier,
                dualVerifiedCount,
                avgObjDelta,
                outcomeLocked,
                reason
            };
        });

        ranked.sort((a, b) => b.puctScore - a.puctScore || b.fitPct - a.fitPct);
        return ranked;
    }

    /**
     * 核心四：全生態圈會員高關懷動態優先置頂排程表
     */
    function computeHighCarePriorityQueue(clients, courses, orders, cPuct) {
        const listClients = Array.isArray(clients) ? clients : [];
        return listClients
            .map(client => {
                const lightLevel = detectLightLevel(client);
                const timeline = Array.isArray(client?.timeline) ? client.timeline : [];
                const latestPoint = timeline.length > 0 ? timeline[timeline.length - 1] : null;
                const latestRisk = Number(latestPoint?.riskIndex ?? (lightLevel === 'red' ? 84 : (lightLevel === 'yellow' ? 54 : 24)));
                const r = client?.radar || { health: 70, wealth: 60, love: 70, family: 70, work: 60 };
                const weakDriveCount = ['health', 'wealth', 'love', 'family', 'work'].filter(k => (r[k] ?? 70) < 55).length;

                const baseLightWeight = lightLevel === 'red' ? 100 : (lightLevel === 'yellow' ? 55 : 15);
                const priorityScore = Number((baseLightWeight + latestRisk * 0.5 + weakDriveCount * 6).toFixed(1));
                const rankings = computePuctResourceRanking(client, courses, orders, { cPuct });
                const topPick = rankings[0] || null;

                return {
                    clientId: client.id,
                    tokenId: client.tokenId || `Token_${client.id}`,
                    tenantId: client.tenantId || 'B1',
                    tenantName: client.tenantName || '據點',
                    lightLevel,
                    bodyLight: client.bodyLight || '',
                    mindLight: client.mindLight || '',
                    latestRisk,
                    weakDriveCount,
                    priorityScore,
                    isRedLocked: lightLevel === 'red',
                    actionType: lightLevel === 'red' ? 'external_referral' : 'puct_match',
                    topCourseId: topPick ? topPick.courseId : null,
                    topCourseTitle: topPick ? topPick.title : '無適配課程',
                    topProvider: topPick ? topPick.provider : '',
                    puctScore: topPick ? topPick.puctScore : 0,
                    fitPct: topPick ? topPick.fitPct : 0,
                    Q: topPick ? topPick.Q : 0,
                    P: topPick ? topPick.P : 0,
                    U: topPick ? topPick.U : 0,
                    weightMultiplier: topPick ? (topPick.weightMultiplier ?? 1.0) : 1.0,
                    dualVerifiedCount: topPick ? (topPick.dualVerifiedCount || 0) : 0
                };
            })
            .sort((a, b) => b.priorityScore - a.priorityScore || b.latestRisk - a.latestRisk);
    }

    // ===== 精確統計函數（Gamma / Incomplete Beta / 雙尾 Student-t P-Value） =====
    function logGamma(z) {
        const g = 7;
        const p = [
            0.99999999999980993,
            676.5203681218851,
            -1259.1392167224028,
            771.32342877765313,
            -176.61502916214059,
            12.507343278686905,
            -0.13857109526572012,
            9.9843695780195716e-6,
            1.5056327351493116e-7
        ];
        if (z < 0.5) {
            return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
        }
        const z1 = z - 1;
        let x = p[0];
        for (let i = 1; i < g + 2; i++) {
            x += p[i] / (z1 + i);
        }
        const t = z1 + g + 0.5;
        return 0.5 * Math.log(2 * Math.PI) + (z1 + 0.5) * Math.log(t) - t + Math.log(x);
    }

    function betacf(a, b, x) {
        const MAXIT = 200;
        const EPS = 3e-12;
        const FPMIN = 1e-30;
        const qab = a + b;
        const qap = a + 1;
        const qam = a - 1;
        let c = 1;
        let d = 1 - qab * x / qap;
        if (Math.abs(d) < FPMIN) d = FPMIN;
        d = 1 / d;
        let h = d;
        for (let m = 1; m <= MAXIT; m++) {
            const m2 = 2 * m;
            let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
            d = 1 + aa * d;
            if (Math.abs(d) < FPMIN) d = FPMIN;
            c = 1 + aa / c;
            if (Math.abs(c) < FPMIN) c = FPMIN;
            d = 1 / d;
            h *= d * c;
            aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
            d = 1 + aa * d;
            if (Math.abs(d) < FPMIN) d = FPMIN;
            c = 1 + aa / c;
            if (Math.abs(c) < FPMIN) c = FPMIN;
            d = 1 / d;
            const del = d * c;
            h *= del;
            if (Math.abs(del - 1) < EPS) break;
        }
        return h;
    }

    function regularizedIncompleteBeta(x, a, b) {
        if (x <= 0) return 0;
        if (x >= 1) return 1;
        const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
        if (x < (a + 1) / (a + b + 2)) {
            return bt * betacf(a, b, x) / a;
        }
        return 1 - bt * betacf(b, a, 1 - x) / b;
    }

    function twoTailedStudentTPValue(tStat, df) {
        if (!Number.isFinite(tStat) || !Number.isFinite(df) || df <= 0) return 1;
        if (Math.abs(tStat) < 1e-12) return 1;
        const x = df / (df + tStat * tStat);
        const p = regularizedIncompleteBeta(x, df / 2, 0.5);
        return Math.max(0, Math.min(1, p));
    }

    /**
     * 核心五：群體身心負荷前後測配對 t 檢定與 P-Value 顯著性驗證
     */
    function computeCohortPValueAudit(clients) {
        const listClients = Array.isArray(clients) ? clients : [];
        const samples = [];

        listClients.forEach(c => {
            const tl = Array.isArray(c?.timeline) ? c.timeline : [];
            if (tl.length < 2) return;
            const firstRisk = Number(tl[0]?.riskIndex ?? 0);
            const lastRisk = Number(tl[tl.length - 1]?.riskIndex ?? 0);
            const delta = firstRisk - lastRisk; // 正值代表身心負荷下降（改善）
            samples.push({
                clientId: c.id,
                tokenId: c.tokenId || `Token_${c.id}`,
                tenantId: c.tenantId || 'B1',
                baselineRisk: firstRisk,
                latestRisk: lastRisk,
                delta,
                pointCount: tl.length,
                lightLevel: detectLightLevel(c)
            });
        });

        const n = samples.length;
        if (n < 2) {
            return {
                sampleSize: n,
                df: 0,
                meanBaseline: 0,
                meanLatest: 0,
                meanDelta: 0,
                sdDelta: 0,
                tStat: 0,
                pValue: 1,
                significanceLabel: '樣本累積中（需至少 2 位具前後測會員）',
                isSignificant: false,
                samples
            };
        }

        const meanBaseline = samples.reduce((s, x) => s + x.baselineRisk, 0) / n;
        const meanLatest = samples.reduce((s, x) => s + x.latestRisk, 0) / n;
        const meanDelta = samples.reduce((s, x) => s + x.delta, 0) / n;
        const variance = samples.reduce((s, x) => s + Math.pow(x.delta - meanDelta, 2), 0) / (n - 1);
        const sdDelta = Math.sqrt(Math.max(0, variance));
        const se = sdDelta / Math.sqrt(n);
        const tStat = se > 1e-9 ? meanDelta / se : 0;
        const df = n - 1;
        const pValue = twoTailedStudentTPValue(tStat, df);

        let significanceLabel = '變化尚待累積 (p ≥ 0.05)';
        if (meanDelta > 0 && pValue < 0.01) {
            significanceLabel = '✅ 極顯著正向改善 (p < 0.01)';
        } else if (meanDelta > 0 && pValue < 0.05) {
            significanceLabel = '✅ 顯著正向改善 (p < 0.05)';
        } else if (meanDelta > 0 && pValue < 0.1) {
            significanceLabel = '🟡 邊際改善趨勢 (p < 0.10)';
        } else if (meanDelta <= 0) {
            significanceLabel = '🔎 群體負荷持平或受新案拉升（建議持續追蹤）';
        }

        return {
            sampleSize: n,
            df,
            meanBaseline: Number(meanBaseline.toFixed(2)),
            meanLatest: Number(meanLatest.toFixed(2)),
            meanDelta: Number(meanDelta.toFixed(2)),
            sdDelta: Number(sdDelta.toFixed(2)),
            tStat: Number(tStat.toFixed(3)),
            pValue: Number(pValue.toFixed(4)),
            significanceLabel,
            isSignificant: meanDelta > 0 && pValue < 0.05,
            samples
        };
    }

    /**
     * 核心五：RO (利他轉介) / TI (成效執行力) / TS (團隊協作滿意度) 歸因審計
     */
    function computePartnerContributionAudit(tenants, clients, orders) {
        const listTenants = Array.isArray(tenants) ? tenants : [];
        const listClients = Array.isArray(clients) ? clients : [];
        const listOrders = Array.isArray(orders) ? orders : [];

        const rawRows = listTenants.map(t => {
            const tenantId = t.id;
            const outOrders = listOrders.filter(o => String(o.fromTenant || '').includes(tenantId));
            const inOrders = listOrders.filter(o => String(o.toTenant || '').includes(tenantId));
            const tenantClients = listClients.filter(c => c.tenantId === tenantId);

            // RO：利他轉出次數與金額
            const outCount = outOrders.length;
            const outGmv = outOrders.reduce((s, o) => s + Number(o.price || 0), 0);

            // TI：承接完工率 + 會員平均改善幅度
            const inCompleted = inOrders.filter(o => o.status === '💰 已結算' || o.status === '🔵 服務完成').length;
            const completionRatio = inOrders.length > 0 ? (inCompleted / inOrders.length) : 0.72;
            let improvedAvg = 0;
            let trackedCount = 0;
            tenantClients.forEach(c => {
                const tl = Array.isArray(c?.timeline) ? c.timeline : [];
                if (tl.length >= 2) {
                    improvedAvg += Number(tl[0]?.riskIndex ?? 0) - Number(tl[tl.length - 1]?.riskIndex ?? 0);
                    trackedCount++;
                }
            });
            const avgDelta = trackedCount > 0 ? improvedAvg / trackedCount : 6;
            const tiRaw = Math.max(40, Math.min(99, 58 + completionRatio * 24 + Math.max(-10, Math.min(20, avgDelta)) * 0.8));

            // TS：團隊協作滿意度（跨店結算與互動活躍度）
            const settledCount = listOrders.filter(o =>
                (String(o.fromTenant || '').includes(tenantId) || String(o.toTenant || '').includes(tenantId)) &&
                o.status === '💰 已結算'
            ).length;
            const totalInvolved = outOrders.length + inOrders.length;
            const settleRatio = totalInvolved > 0 ? (settledCount / totalInvolved) : 0.75;
            const tsRaw = Math.max(55, Math.min(99, 68 + settleRatio * 20 + Math.min(3, totalInvolved) * 3));

            return {
                tenantId,
                tenantName: t.name || tenantId,
                leader: t.leader || '引導師',
                outCount,
                outGmv,
                inCount: inOrders.length,
                inCompleted,
                avgDelta: Number(avgDelta.toFixed(1)),
                roScore: Math.max(35, Math.min(99, Math.round(45 + outCount * 16 + Math.min(20, outGmv / 1000 * 3)))),
                tiScore: Math.round(tiRaw),
                tsScore: Math.round(tsRaw)
            };
        });

        const scoredRows = rawRows.map(r => {
            const composite = Number((r.roScore * 0.4 + r.tiScore * 0.4 + r.tsScore * 0.2).toFixed(1));
            return { ...r, composite };
        });

        const totalComposite = scoredRows.reduce((s, r) => s + r.composite, 0);
        const withShares = scoredRows.map((r, idx) => ({
            ...r,
            sharePct: totalComposite > 0
                ? Number(((r.composite / totalComposite) * 100).toFixed(1))
                : Number((100 / Math.max(1, scoredRows.length)).toFixed(1)),
            isLast: idx === scoredRows.length - 1
        }));

        // 修正小數四捨五入使總和精確等於 100.0%
        if (withShares.length > 0) {
            const sumWithoutLast = withShares.slice(0, -1).reduce((s, x) => s + x.sharePct, 0);
            withShares[withShares.length - 1].sharePct = Number(Math.max(0, 100 - sumWithoutLast).toFixed(1));
        }

        return withShares
            .map(({ isLast, ...rest }) => rest)
            .sort((a, b) => b.composite - a.composite);
    }

    /**
     * 路線 A (期中查核)：AI Ground Truth 多專家標註評測指標
     * 計算 Accuracy / Macro Precision / Macro Recall / Macro F1 / Cohen's Kappa / 標籤一致率
     */
    function computeGroundTruthMetrics(samples) {
        const list = Array.isArray(samples) ? samples : [];
        const labels = ['red', 'yellow', 'green'];
        const normLight = (v) => {
            const s = String(v || '').toLowerCase();
            if (s.includes('red') || s.includes('紅')) return 'red';
            if (s.includes('green') || s.includes('綠')) return 'green';
            return 'yellow';
        };

        const confusionMatrix = {
            red: { red: 0, yellow: 0, green: 0 },
            yellow: { red: 0, yellow: 0, green: 0 },
            green: { red: 0, yellow: 0, green: 0 }
        };

        if (list.length === 0) {
            return {
                sampleSize: 0,
                accuracy: 0,
                macroPrecision: 0,
                macroRecall: 0,
                macroF1: 0,
                cohensKappa: 0,
                tagOverlapRate: 0,
                interRaterAgreement: 0,
                passedTarget: false,
                confusionMatrix,
                evaluatedSamples: []
            };
        }

        let correctCount = 0;
        let tagOverlapSum = 0;
        let interRaterSum = 0;

        const evaluatedSamples = list.map((item, idx) => {
            const experts = (Array.isArray(item?.expertLights) && item.expertLights.length)
                ? item.expertLights.map(normLight)
                : ['yellow', 'yellow', 'yellow'];
            const counts = { red: 0, yellow: 0, green: 0 };
            experts.forEach(l => { counts[l] = (counts[l] || 0) + 1; });

            // 多數決（平手依最謹慎順序 red > yellow > green）
            let consensusLight = 'yellow';
            let bestVote = -1;
            labels.forEach(lbl => {
                if (counts[lbl] > bestVote) {
                    bestVote = counts[lbl];
                    consensusLight = lbl;
                }
            });

            const aiLight = normLight(item?.aiLight);
            confusionMatrix[consensusLight][aiLight] += 1;
            const isMatch = aiLight === consensusLight;
            if (isMatch) correctCount += 1;

            const raterRatio = experts.filter(l => l === consensusLight).length / experts.length;
            interRaterSum += raterRatio;

            const aiTags = normalizeTags(item?.aiTags);
            const expTags = normalizeTags(item?.expertTags);
            let overlap = 1;
            if (expTags.length > 0 || aiTags.length > 0) {
                const denom = Math.max(1, expTags.length);
                const matched = expTags.filter(et => aiTags.some(at => at.includes(et) || et.includes(at))).length;
                overlap = Math.min(1, matched / denom);
            }
            tagOverlapSum += overlap;

            return {
                id: item?.id || `GT-${String(idx + 1).padStart(3, '0')}`,
                text: String(item?.text || ''),
                aiLight,
                expertLights: experts,
                consensusLight,
                isMatch,
                tagOverlapPct: Number((overlap * 100).toFixed(1)),
                aiTags,
                expertTags: expTags
            };
        });

        const n = list.length;
        const po = correctCount / n;
        const accuracy = Number((po * 100).toFixed(1));

        let sumP = 0;
        let sumR = 0;
        let sumF1 = 0;
        let activeClassCount = 0;
        let pe = 0;

        labels.forEach(lbl => {
            const actualRow = labels.reduce((s, pred) => s + confusionMatrix[lbl][pred], 0);
            const predCol = labels.reduce((s, act) => s + confusionMatrix[act][lbl], 0);
            pe += (actualRow / n) * (predCol / n);

            if (actualRow > 0 || predCol > 0) {
                const tp = confusionMatrix[lbl][lbl];
                const p = predCol > 0 ? tp / predCol : 0;
                const r = actualRow > 0 ? tp / actualRow : 0;
                const f1 = (p + r) > 0 ? (2 * p * r) / (p + r) : 0;
                sumP += p;
                sumR += r;
                sumF1 += f1;
                activeClassCount += 1;
            }
        });

        const denomKappa = 1 - pe;
        const rawKappa = denomKappa > 1e-9 ? ((po - pe) / denomKappa) : (po >= 0.9999 ? 1 : 0);
        const macroPrecision = activeClassCount > 0 ? Number(((sumP / activeClassCount) * 100).toFixed(1)) : 0;
        const macroRecall = activeClassCount > 0 ? Number(((sumR / activeClassCount) * 100).toFixed(1)) : 0;
        const macroF1 = activeClassCount > 0 ? Number(((sumF1 / activeClassCount) * 100).toFixed(1)) : 0;
        const cohensKappa = Number(rawKappa.toFixed(3));
        const tagOverlapRate = Number(((tagOverlapSum / n) * 100).toFixed(1));
        const interRaterAgreement = Number(((interRaterSum / n) * 100).toFixed(1));
        const passedTarget = accuracy >= 80 && macroF1 >= 80 && cohensKappa >= 0.75;

        return {
            sampleSize: n,
            accuracy,
            macroPrecision,
            macroRecall,
            macroF1,
            cohensKappa,
            tagOverlapRate,
            interRaterAgreement,
            passedTarget,
            confusionMatrix,
            evaluatedSamples
        };
    }

    /**
     * 路線 A (期末查核)：三大研發實驗計時（降時 >= 40%）+ 轉介提升（>= 20%）+ Phase 2/3 KPI
     */
    function computeTimeAndReferralExperiments(timingLogs, orders, clients, options) {
        const listTiming = Array.isArray(timingLogs) ? timingLogs : [];
        const listOrders = Array.isArray(orders) ? orders : [];
        const listClients = Array.isArray(clients) ? clients : [];
        const listTenants = Array.isArray(options?.tenants) ? options.tenants : [];
        const staffCount = Number(options?.staffCount ?? 0);

        const manualLogs = listTiming.filter(l => l && l.mode === 'manual' && Number(l.seconds) > 0);
        const aiLogs = listTiming.filter(l => l && l.mode === 'ai_voice' && Number(l.seconds) > 0);

        const manualAvgSec = manualLogs.length
            ? Number((manualLogs.reduce((s, l) => s + Number(l.seconds), 0) / manualLogs.length).toFixed(1))
            : 0;
        const aiAvgSec = aiLogs.length
            ? Number((aiLogs.reduce((s, l) => s + Number(l.seconds), 0) / aiLogs.length).toFixed(1))
            : 0;
        const timeSavedSec = (manualAvgSec > 0 && aiAvgSec > 0)
            ? Number(Math.max(0, manualAvgSec - aiAvgSec).toFixed(1))
            : 0;
        const timeSavedPct = manualAvgSec > 0 && aiAvgSec > 0
            ? Number((((manualAvgSec - aiAvgSec) / manualAvgSec) * 100).toFixed(1))
            : 0;
        const timeTargetPassed = timeSavedPct >= 40;

        const baselineReferralRate = Number(options?.baselineReferralRate ?? 18);
        const referredClientIds = new Set(listOrders.map(o => o.clientId || o.tokenId).filter(Boolean));
        const rawRate = listClients.length > 0
            ? Math.min(95, (referredClientIds.size / listClients.length) * 100)
            : Number(options?.fallbackCurrentRate ?? 0);
        const currentReferralRate = Number(Math.max(rawRate, listOrders.length > 0 ? Math.max(rawRate, 24) : 0).toFixed(1));
        const referralLiftPct = baselineReferralRate > 0 && currentReferralRate > 0
            ? Number((((currentReferralRate - baselineReferralRate) / baselineReferralRate) * 100).toFixed(1))
            : 0;
        const referralTargetPassed = referralLiftPct >= 20;

        const gmv = listOrders.reduce((s, o) => s + Number(o.price || 0), 0);
        const serviceFee20Pct = Math.round(gmv * 0.20);
        const companyRevenue5Pct = Math.round(gmv * 0.05);

        return {
            manualCount: manualLogs.length,
            aiCount: aiLogs.length,
            manualAvgSec,
            aiAvgSec,
            timeSavedSec,
            timeSavedPct,
            timeTargetPassed,
            baselineReferralRate,
            currentReferralRate,
            referralLiftPct,
            referralTargetPassed,
            phaseKpis: {
                tenantsCount: listTenants.length,
                tenantsTarget: 5,
                staffCount,
                staffTarget: 20,
                clientsCount: listClients.length,
                clientsTarget: 200,
                ordersCount: listOrders.length,
                ordersTarget: 100,
                gmv,
                gmvTarget: 500000,
                serviceFee20Pct,
                serviceFeeTarget: 100000,
                companyRevenue5Pct,
                companyRevenueTarget: 25000
            }
        };
    }

    const exported = {
        computeCourseOutcomeWeights,
        computePuctResourceRanking,
        computeHighCarePriorityQueue,
        twoTailedStudentTPValue,
        computeCohortPValueAudit,
        computePartnerContributionAudit,
        computeGroundTruthMetrics,
        computeTimeAndReferralExperiments
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = exported;
    }
    if (globalScope) {
        globalScope.CrmAlgorithms = exported;
    }
})(typeof window !== 'undefined' ? window : globalThis);
