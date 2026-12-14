/**
 * هسته مرکزی ماژول برنامه‌ریزی استراتژیک (هماهنگ‌کننده تب‌های ۷گانه و شبیه‌ساز 3D)
 */
const StrategyApp = (() => {
    const stage = document.getElementById("stage");
    const workspace = document.getElementById("workspace-container");
    const tabButtons = document.querySelectorAll(".tab-btn");
    const soundBtn = document.getElementById("sound-btn");
    const exportBtn = document.getElementById("export-json-btn");
    const resetBtn = document.getElementById("reset-all-btn");

    function init() {
        // افکت سه‌بعدی با حرکت ماوس
        document.addEventListener("mousemove", (e) => {
            const xAxis = (window.innerWidth / 2 - e.pageX) / 48;
            const yAxis = (window.innerHeight / 2 - e.pageY) / 48;
            stage.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });

        // مدیریت کلیک تب‌ها و ذخیره تب فعال در LocalStorage
        tabButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                SoundEngine.play("click");
                const tab = btn.getAttribute("data-tab");
                StrategyStorage.getState().activeTab = tab;
                StrategyStorage.save();
                renderCurrentTab();
            });
        });

        // کنترل صدا
        soundBtn.addEventListener("click", () => {
            const enabled = SoundEngine.toggle();
            soundBtn.textContent = enabled ? "🔊 صدا" : "🔇 بی‌صدا";
        });

        // خروجی پشتیبان JSON
        exportBtn.addEventListener("click", () => {
            SoundEngine.play("click");
            StrategyStorage.exportJSON();
        });

        // بازنشانی کل وضعیت ذخیره‌شده
        resetBtn.addEventListener("click", () => {
            if (confirm("آیا از بازنشانی تمام داده‌ها و پیشرفت‌های ذخیره‌شده مطمئن هستید؟")) {
                SoundEngine.play("click");
                StrategyStorage.resetAll();
                renderCurrentTab();
            }
        });

        renderCurrentTab();
    }

    function renderCurrentTab() {
        const state = StrategyStorage.getState();
        const activeTab = state.activeTab || "simulator";

        tabButtons.forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-tab") === activeTab);
        });

        switch (activeTab) {
            case "simulator":
                renderSimulator();
                break;
            case "environment":
                StrategyTools.renderEnvironment(workspace);
                break;
            case "swot":
                StrategyTools.renderSWOT(workspace);
                break;
            case "positioning":
                StrategyTools.renderPositioning(workspace);
                break;
            case "statement":
                StrategyTools.renderStatement(workspace);
                break;
            case "portfolio":
                StrategyTools.renderPortfolio(workspace);
                break;
            case "execution":
                StrategyTools.renderExecution(workspace);
                break;
            default:
                renderSimulator();
        }
    }

    /* =========================================================================
       بخش ۱: شبیه‌ساز ماجراجویانه 3D (با حفظ وضعیت مرحله و امتیاز در LocalStorage)
       ========================================================================= */
    function renderSimulator() {
        const sim = StrategyStorage.getState().simulator;

        const roadmapHTML = `
            <div class="section-header">
                <div class="roadmap" style="margin-bottom:0;">
                    <div class="step-dot ${sim.phase === 0 ? 'active' : (sim.phase > 0 ? 'done' : '')}">۰. مأموریت</div>
                    <div class="step-dot ${sim.phase === 1 ? 'active' : (sim.phase > 1 ? 'done' : '')}">۱. SWOT</div>
                    <div class="step-dot ${sim.phase === 2 ? 'active' : (sim.phase > 2 ? 'done' : '')}">۲. موقعیت 3D</div>
                    <div class="step-dot ${sim.phase === 3 ? 'active' : (sim.phase > 3 ? 'done' : '')}">۳. بیانیه</div>
                    <div class="step-dot ${sim.phase === 4 ? 'active' : (sim.phase > 4 ? 'done' : '')}">۴. اتاق جنگ</div>
                    <div class="step-dot ${sim.phase === 5 ? 'active' : ''}">۵. رادار نهایی</div>
                </div>
                <div class="sim-hud-mini">
                    <div>⚡ انرژی: <span>${sim.energy}</span></div>
                    <div>🛡️ امتیاز: <span>${sim.score}</span></div>
                </div>
            </div>
        `;

        if (!sim.campaignKey || sim.phase === 0) {
            const campaignCards = Object.keys(CAMPAIGNS_DATA).map(key => {
                const c = CAMPAIGNS_DATA[key];
                return `
                    <div class="choice-card" onmouseenter="SoundEngine.play('hover')" onclick="StrategyApp.startCampaign('${key}')">
                        <h4>${c.name}</h4>
                        <p>${c.shortDesc}</p>
                        <span class="tag-impact">${c.tag}</span>
                    </div>
                `;
            }).join("");

            workspace.innerHTML = `
                ${roadmapHTML}
                <div class="stage-badge">بخش ۱ • شبیه‌ساز سناریوی استراتژیک</div>
                <h2 class="scenario-title">میدان نبرد استراتژیک خود را انتخاب کنید</h2>
                <p class="scenario-desc">پیشرفت شما در هر مرحله به صورت خودکار ذخیره می‌شود تا در هر زمان بتوانید مأموریت را ادامه دهید.</p>
                <div class="cards-grid">${campaignCards}</div>
            `;
            return;
        }

        const campaign = CAMPAIGNS_DATA[sim.campaignKey];

        if (sim.phase === 1) {
            const data = campaign.swot;
            workspace.innerHTML = `
                ${roadmapHTML}
                <div class="stage-badge">${data.badge}</div>
                <h2 class="scenario-title">${data.title}</h2>
                <p class="scenario-desc">${data.desc}</p>
                <div class="cards-grid">
                    ${data.options.map((opt, idx) => `
                        <div class="choice-card" onmouseenter="SoundEngine.play('hover')" onclick="StrategyApp.selectSimOption('swot', ${idx})">
                            <h4>${opt.title}</h4>
                            <p>${opt.desc}</p>
                            <span class="tag-impact">${opt.tag}</span>
                        </div>
                    `).join("")}
                </div>
                <div class="feedback-box" id="fb-box"></div>
            `;
        } else if (sim.phase === 2) {
            const data = campaign.positioning;
            workspace.innerHTML = `
                ${roadmapHTML}
                <div class="stage-badge">${data.badge}</div>
                <h2 class="scenario-title">${data.title}</h2>
                <p class="scenario-desc">${data.desc}</p>
                <div class="radar-wrapper">
                    <div class="positioning-board" id="pos-board" onclick="StrategyApp.handleBoardClick(event)">
                        <span class="axis-label axis-top">${data.axisTop}</span>
                        <span class="axis-label axis-bottom">${data.axisBottom}</span>
                        <span class="axis-label axis-right">${data.axisRight}</span>
                        <span class="axis-label axis-left">${data.axisLeft}</span>
                        <span class="zone-tag red-ocean-tag">🔥 اقیانوس قرمز</span>
                        <span class="zone-tag blue-ocean-tag">💎 اقیانوس آبی</span>
                        <div class="player-beacon" id="beacon" style="left:${sim.posCoords.x}%;top:${sim.posCoords.y}%;"></div>
                    </div>
                    <div class="engraved-tablet" id="pos-readout" style="margin-bottom:0;">
                        مختصات فعلی: <strong>${sim.posCoords.zoneName}</strong> (روی نقشه کلیک کنید)
                    </div>
                    <button class="btn-action" id="confirm-pos-btn" onclick="StrategyApp.confirmPositioning()">تثبیت موقعیت و رفتن به گام بعد ⬅</button>
                </div>
            `;
        } else if (sim.phase === 3) {
            const data = campaign.missionBuilder;
            const sel = sim.selectedMissionIndices;
            const p0 = sel[0] !== null ? data.cols[0].items[sel[0]].text : "[مخاطب هدف]";
            const p1 = sel[1] !== null ? data.cols[1].items[sel[1]].text : "[ارزش متمایز]";
            const p2 = sel[2] !== null ? data.cols[2].items[sel[2]].text : "[چشم‌انداز آینده]";
            const allPicked = sel[0] !== null && sel[1] !== null && sel[2] !== null;

            workspace.innerHTML = `
                ${roadmapHTML}
                <div class="stage-badge">${data.badge}</div>
                <h2 class="scenario-title">${data.title}</h2>
                <p class="scenario-desc">${data.desc}</p>
                <div class="builder-grid">
                    ${data.cols.map((col, cIdx) => `
                        <div class="builder-col">
                            <h5>${col.label}</h5>
                            ${col.items.map((item, iIdx) => `
                                <button class="chip-btn ${sel[cIdx] === iIdx ? 'selected' : ''}"
                                        onmouseenter="SoundEngine.play('hover')"
                                        onclick="StrategyApp.pickMissionPart(${cIdx}, ${iIdx})">
                                    ${item.text}
                                </button>
                            `).join("")}
                        </div>
                    `).join("")}
                </div>
                <div class="engraved-tablet">
                    « <strong>${p0}</strong>، با <strong>${p1}</strong>، <strong>${p2}</strong>. »
                </div>
                <div style="text-align:center;">
                    <button class="btn-action" style="display:${allPicked ? 'inline-block' : 'none'};" onclick="StrategyApp.confirmMission()">
                        حکاکی نهایی بیانیه و ورود به اتاق جنگ ⬅
                    </button>
                </div>
            `;
        } else if (sim.phase === 4) {
            const data = campaign.warRoom;
            workspace.innerHTML = `
                ${roadmapHTML}
                <div class="stage-badge">${data.badge}</div>
                <h2 class="scenario-title">${data.title}</h2>
                <p class="scenario-desc">${data.desc}</p>
                <div class="cards-grid">
                    ${data.options.map((opt, idx) => `
                        <div class="choice-card" onmouseenter="SoundEngine.play('hover')" onclick="StrategyApp.selectSimOption('warRoom', ${idx})">
                            <h4>${opt.title}</h4>
                            <p>${opt.desc}</p>
                            <span class="tag-impact">${opt.tag}</span>
                        </div>
                    `).join("")}
                </div>
                <div class="feedback-box" id="fb-box"></div>
            `;
        } else {
            renderFinalRadar(roadmapHTML, sim);
        }
    }

    function startCampaign(key) {
        SoundEngine.play("click");
        const sim = StrategyStorage.getState().simulator;
        sim.campaignKey = key;
        sim.phase = 1;
        sim.energy = 100;
        sim.score = 50;
        sim.skillMetrics = { swot: 50, positioning: 50, mission: 50, execution: 50 };
        sim.selectedMissionIndices = [null, null, null];
        StrategyStorage.save();
        renderCurrentTab();
    }

    function selectSimOption(section, idx) {
        SoundEngine.play("click");
        const sim = StrategyStorage.getState().simulator;
        const opt = CAMPAIGNS_DATA[sim.campaignKey][section].options[idx];

        sim.energy = Math.max(0, sim.energy + opt.energy);
        sim.score = Math.max(0, sim.score + opt.score);
        if (section === "swot") sim.skillMetrics.swot = opt.skill;
        if (section === "warRoom") sim.skillMetrics.execution = opt.skill;

        const fb = document.getElementById("fb-box");
        if (fb) {
            fb.style.display = "block";
            fb.innerHTML = `<strong>تحلیل اتاق فرماندهی:</strong> ${opt.feedback}`;
        }

        document.querySelectorAll(".choice-card").forEach(c => c.style.pointerEvents = "none");
        setTimeout(() => {
            sim.phase++;
            StrategyStorage.save();
            renderCurrentTab();
        }, 1800);
    }

    function handleBoardClick(e) {
        SoundEngine.play("ping");
        const board = document.getElementById("pos-board");
        const rect = board.getBoundingClientRect();
        const xPct = Math.min(92, Math.max(8, Math.round(((e.clientX - rect.left) / rect.width) * 100)));
        const yPct = Math.min(92, Math.max(8, Math.round(((e.clientY - rect.top) / rect.height) * 100)));

        let zoneName = "⚖️ منطقه میانی (تمایز متوسط)";
        let zoneScore = 10;
        let skill = 65;

        if (xPct >= 55 && yPct <= 45) {
            zoneName = "💎 اقیانوس آبی (تمایز بالا + ارزش افزوده عالی)";
            zoneScore = 30;
            skill = 96;
        } else if (xPct <= 45 && yPct >= 55) {
            zoneName = "🔥 اقیانوس قرمز (درگیری مستقیم قیمتی با رقبا)";
            zoneScore = -10;
            skill = 30;
        }

        const sim = StrategyStorage.getState().simulator;
        sim.posCoords = { x: xPct, y: yPct, zoneScore, zoneName, skill };
        StrategyStorage.save();

        const beacon = document.getElementById("beacon");
        if (beacon) {
            beacon.style.left = xPct + "%";
            beacon.style.top = yPct + "%";
        }
        const readout = document.getElementById("pos-readout");
        if (readout) {
            readout.innerHTML = `مختصات انتخابی: <strong>${zoneName}</strong>`;
        }
    }

    function confirmPositioning() {
        SoundEngine.play("click");
        const sim = StrategyStorage.getState().simulator;
        sim.score = Math.max(0, sim.score + sim.posCoords.zoneScore);
        sim.energy = Math.max(0, sim.energy - 10);
        sim.skillMetrics.positioning = sim.posCoords.skill;
        sim.phase++;
        StrategyStorage.save();
        renderCurrentTab();
    }

    function pickMissionPart(colIdx, itemIdx) {
        SoundEngine.play("engrave");
        const sim = StrategyStorage.getState().simulator;
        sim.selectedMissionIndices[colIdx] = itemIdx;
        StrategyStorage.save();
        renderCurrentTab();
    }

    function confirmMission() {
        SoundEngine.play("click");
        const sim = StrategyStorage.getState().simulator;
        const cols = CAMPAIGNS_DATA[sim.campaignKey].missionBuilder.cols;
        const totalPts = sim.selectedMissionIndices.reduce((sum, itemIdx, cIdx) => sum + cols[cIdx].items[itemIdx].pts, 0);

        sim.score += (totalPts - 15);
        sim.skillMetrics.mission = Math.min(100, Math.round((totalPts / 45) * 100));
        sim.phase++;
        StrategyStorage.save();
        renderCurrentTab();
    }

    function buildRadarSVG(m) {
        const cx = 120, cy = 120, r = 75;
        const pTop = `${cx},${cy - (r * m.swot / 100)}`;
        const pRight = `${cx + (r * m.positioning / 100)},${cy}`;
        const pBottom = `${cx},${cy + (r * m.mission / 100)}`;
        const pLeft = `${cx - (r * m.execution / 100)},${cy}`;

        return `
            <svg width="230" height="230" viewBox="0 0 240 240">
                <polygon points="120,45 195,120 120,195 45,120" fill="none" stroke="rgba(0,243,255,0.25)" stroke-width="1"/>
                <polygon points="120,70 170,120 120,170 70,120" fill="none" stroke="rgba(0,243,255,0.18)" stroke-width="1"/>
                <polygon points="120,95 145,120 120,145 95,120" fill="none" stroke="rgba(0,243,255,0.12)" stroke-width="1"/>
                <line x1="120" y1="45" x2="120" y2="195" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
                <line x1="45" y1="120" x2="195" y2="120" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
                <polygon points="${pTop} ${pRight} ${pBottom} ${pLeft}" fill="rgba(0, 243, 255, 0.28)" stroke="#00f3ff" stroke-width="2.5"/>
                <circle cx="${pTop.split(',')[0]}" cy="${pTop.split(',')[1]}" r="4" fill="#ffaa00"/>
                <circle cx="${pRight.split(',')[0]}" cy="${pRight.split(',')[1]}" r="4" fill="#ffaa00"/>
                <circle cx="${pBottom.split(',')[0]}" cy="${pBottom.split(',')[1]}" r="4" fill="#ffaa00"/>
                <circle cx="${pLeft.split(',')[0]}" cy="${pLeft.split(',')[1]}" r="4" fill="#ffaa00"/>
                <text x="120" y="32" fill="#cbd5e1" font-size="11" text-anchor="middle">تحلیل SWOT</text>
                <text x="202" y="124" fill="#cbd5e1" font-size="11" text-anchor="start">موقعیت</text>
                <text x="120" y="214" fill="#cbd5e1" font-size="11" text-anchor="middle">بیانیه</text>
                <text x="38" y="124" fill="#cbd5e1" font-size="11" text-anchor="end">اجرا</text>
            </svg>
        `;
    }

    function renderFinalRadar(roadmapHTML, sim) {
        SoundEngine.play("victory");
        let rank = "⚠️ نیازمند بازنگری استراتژیک (رتبه B)";
        let shortRank = "رتبه B";
        let analysis = "ورود به رقابت قیمتی یا نبود هم‌راستایی میان بیانیه و اجرا باعث تحلیل رفتن منابع شد.";

        if (sim.score >= 135 && sim.energy >= 35) {
            rank = "🏆 معمار بزرگ استراتژی (رتبه S)";
            shortRank = "رتبه S";
            analysis = "تطابق بی‌نظیر میان تحلیل محیطی، موقعیت‌یابی در اقیانوس آبی، تدوین بیانیه شفاف و تصمیم‌گیری هوشمندانه در بحران.";
        } else if (sim.score >= 90) {
            rank = "🎖️ استراتژیست موفق (رتبه A)";
            shortRank = "رتبه A";
            analysis = "شما با موفقیت از طوفان عبور کردید و جایگاه خوبی ساختید.";
        }

        sim.lastRank = shortRank;
        StrategyStorage.save();

        workspace.innerHTML = `
            ${roadmapHTML}
            <div class="stage-badge">گام ۵ • کارنامه تحلیلی و رادار شایستگی</div>
            <div class="final-layout">
                <div>
                    <h2 class="scenario-title">${rank}</h2>
                    <div class="scenario-desc">
                        ${analysis}<br><br>
                        • امتیاز نهایی: <strong>${sim.score}</strong> | منابع باقیمانده: <strong>${sim.energy}</strong><br>
                        • جایگاه انتخابی: <strong>${sim.posCoords.zoneName}</strong>
                    </div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <button class="btn-action" onclick="StrategyApp.resetSimulator()">🔄 انتخاب مأموریت جدید</button>
                        <button class="btn-small" onclick="StrategyApp.switchTab('environment')">ادامه در آزمایشگاه تحلیل PESTEL ⬅</button>
                    </div>
                </div>
                <div class="radar-chart-card">
                    <div style="font-size:0.86rem;color:var(--neon-cyan);font-weight:bold;margin-bottom:6px;">📡 رادار ۴ بُعدی تفکر استراتژیک</div>
                    ${buildRadarSVG(sim.skillMetrics)}
                    <div class="metric-pills">
                        <div class="metric-pill">ارزیابی SWOT: <strong>${sim.skillMetrics.swot}%</strong></div>
                        <div class="metric-pill">موقعیت‌یابی: <strong>${sim.skillMetrics.positioning}%</strong></div>
                        <div class="metric-pill">تدوین بیانیه: <strong>${sim.skillMetrics.mission}%</strong></div>
                        <div class="metric-pill">اجرا و بحران: <strong>${sim.skillMetrics.execution}%</strong></div>
                    </div>
                </div>
            </div>
        `;
    }

    function resetSimulator() {
        SoundEngine.play("click");
        const sim = StrategyStorage.getState().simulator;
        sim.campaignKey = null;
        sim.phase = 0;
        sim.energy = 100;
        sim.score = 50;
        StrategyStorage.save();
        renderCurrentTab();
    }

    function switchTab(tabName) {
        SoundEngine.play("click");
        StrategyStorage.getState().activeTab = tabName;
        StrategyStorage.save();
        renderCurrentTab();
    }

    return {
        init,
        renderCurrentTab,
        startCampaign,
        selectSimOption,
        handleBoardClick,
        confirmPositioning,
        pickMissionPart,
        confirmMission,
        resetSimulator,
        switchTab
    };
})();

document.addEventListener("DOMContentLoaded", StrategyApp.init);
