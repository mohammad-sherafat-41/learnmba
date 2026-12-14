/**
 * رندر و تعاملات ۶ آزمایشگاه تحلیلی برنامه‌ریزی استراتژیک با اتصال مستقیم به StrategyStorage
 */
const StrategyTools = (() => {

    /* =========================================================================
       بخش ۲: تحلیل محیط کلان و صنعت (PESTEL + مدل ۵ نیروی رقابتی پورتر)
       ========================================================================= */
    function renderEnvironment(container) {
        const state = StrategyStorage.getState();
        const factors = state.pestel.factors;
        const p = state.porter.scores;

        const avgPorter = ((p.rivalry + p.newEntrants + p.substitutes + p.buyerPower + p.supplierPower) / 5).toFixed(1);
        let attractiveness = "جذابیت متوسط صنعت";
        if (avgPorter <= 2.6) attractiveness = "🟢 صنعت بسیار جذاب با حاشیه سود بالا";
        else if (avgPorter >= 3.8) attractiveness = "🔴 صنعت پررقابت و پرفشار (نیازمند تمایز شدید)";

        const factorsHTML = factors.map(f => `
            <li class="list-item">
                <div>
                    <span class="badge-tag">${f.category}</span>
                    <span style="margin-right:6px;">${f.text}</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                    <span class="badge-tag" style="color:var(--neon-amber);">${f.impact}</span>
                    <button class="del-btn" onclick="StrategyTools.removePestel(${f.id})" title="حذف">✖</button>
                </div>
            </li>
        `).join("");

        container.innerHTML = `
            <div class="stage-badge">بخش ۲ • اسکن محیطی و تحلیل ساختار صنعت</div>
            <h2 class="scenario-title">تحلیل کلان PESTEL و ۵ نیروی رقابتی پورتر (Porter's 5 Forces)</h2>
            <p class="scenario-desc">پیش از تدوین استراتژی، نیروهای کلان محیطی و فشارهای رقابتی صنعت خود را مدل‌سازی کنید. تمامی تغییرات به صورت آنی در حافظه مرورگر ذخیره می‌شوند.</p>

            <div class="tool-grid-2">
                <!-- پنل PESTEL -->
                <div class="tool-panel">
                    <h3>🌐 تحلیل عوامل کلان (PESTEL)</h3>
                    <div class="input-row">
                        <select id="pestel-cat" class="cyber-select">
                            <option value="سیاسی (P)">سیاسی (P)</option>
                            <option value="اقتصادی (E)">اقتصادی (E)</option>
                            <option value="اجتماعی (S)">اجتماعی (S)</option>
                            <option value="فناوری (T)">فناوری (T)</option>
                            <option value="زیست‌محیطی (E)">زیست‌محیطی (E)</option>
                            <option value="قانونی (L)">قانونی (L)</option>
                        </select>
                        <select id="pestel-imp" class="cyber-select">
                            <option value="فرصت کلیدی">فرصت کلیدی</option>
                            <option value="تهدید بالا">تهدید بالا</option>
                            <option value="خنثی / در حال رصد">خنثی</option>
                        </select>
                    </div>
                    <div class="input-row">
                        <input type="text" id="pestel-text" class="cyber-input" placeholder="شرح عامل محیطی (مثلاً: تغییر قوانین گمرکی)...">
                        <button class="btn-action" onclick="StrategyTools.addPestel()">+ افزودن</button>
                    </div>
                    <ul class="item-list">${factorsHTML || '<li class="list-item">هنوز عاملی ثبت نشده است.</li>'}</ul>
                </div>

                <!-- پنل ۵ نیروی پورتر -->
                <div class="tool-panel">
                    <h3>⚔️ مدل ۵ نیروی رقابتی پورتر <span class="badge-tag">شدت فشار: ${avgPorter}/5</span></h3>
                    ${renderSlider("rivalry", "۱. شدت رقابت بین رقبای فعلی", p.rivalry)}
                    ${renderSlider("newEntrants", "۲. تهدید ورود رقبای تازه‌وارد", p.newEntrants)}
                    ${renderSlider("substitutes", "۳. تهدید محصولات یا خدمات جایگزین", p.substitutes)}
                    ${renderSlider("buyerPower", "۴. قدرت چانه‌زنی مشتریان / خریداران", p.buyerPower)}
                    ${renderSlider("supplierPower", "۵. قدرت چانه‌زنی تأمین‌کنندگان", p.supplierPower)}
                    <div class="engraved-tablet" style="margin-top:14px;margin-bottom:0;font-size:0.9rem;">
                        ارزیابی خودکار صنعت: <strong>${attractiveness}</strong>
                    </div>
                </div>
            </div>
        `;
    }

    function renderSlider(key, label, val) {
        return `
            <div class="slider-group">
                <div class="slider-label">
                    <span>${label}</span>
                    <strong style="color:var(--neon-cyan);">${val} از 5</strong>
                </div>
                <input type="range" min="1" max="5" value="${val}" class="cyber-slider"
                       onchange="StrategyTools.updatePorter('${key}', this.value)">
            </div>
        `;
    }

    function addPestel() {
        const cat = document.getElementById("pestel-cat").value;
        const imp = document.getElementById("pestel-imp").value;
        const text = document.getElementById("pestel-text").value.trim();
        if (!text) return;

        SoundEngine.play("click");
        const state = StrategyStorage.getState();
        state.pestel.factors.push({ id: Date.now(), category: cat, text, impact: imp });
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function removePestel(id) {
        SoundEngine.play("click");
        const state = StrategyStorage.getState();
        state.pestel.factors = state.pestel.factors.filter(f => f.id !== id);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function updatePorter(key, val) {
        SoundEngine.play("ping");
        const state = StrategyStorage.getState();
        state.porter.scores[key] = Number(val);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    /* =========================================================================
       بخش ۳: ماتریس SWOT و موتور استخراج استراتژی‌های TOWS
       ========================================================================= */
    function renderSWOT(container) {
        const swot = StrategyStorage.getState().swot;

        const renderQuadrant = (key, title, cls, placeholder) => `
            <div class="swot-box ${cls}">
                <h4>${title}</h4>
                <div class="input-row">
                    <input type="text" id="swot-in-${key}" class="cyber-input" placeholder="${placeholder}">
                    <button class="btn-small" onclick="StrategyTools.addSwot('${key}')">+ ثبت</button>
                </div>
                <ul class="item-list">
                    ${swot[key].map((item, idx) => `
                        <li class="list-item">
                            <span>${item}</span>
                            <button class="del-btn" onclick="StrategyTools.removeSwot('${key}', ${idx})">✖</button>
                        </li>
                    `).join("")}
                </ul>
            </div>
        `;

        // تولید خودکار پیشنهادهای استراتژیک ماتریس TOWS بر اساس داده‌های کاربر
        const s0 = swot.S[0] || "نقاط قوت داخلی";
        const w0 = swot.W[0] || "نقاط ضعف داخلی";
        const o0 = swot.O[0] || "فرصت‌های محیطی";
        const t0 = swot.T[0] || "تهدیدهای محیطی";

        container.innerHTML = `
            <div class="stage-badge">بخش ۳ • تحلیل یکپارچه داخلی و خارجی</div>
            <h2 class="scenario-title">ماتریس SWOT و موتور تولید استراتژی TOWS</h2>
            <p class="scenario-desc">عوامل داخلی (قوت‌ها و ضعف‌ها) و عوامل خارجی (فرصت‌ها و تهدیدها) را وارد کنید تا سیستم به صورت خودکار <strong>چهار استراتژی ترکیبی TOWS</strong> را پیشنهاد دهد.</p>

            <div class="swot-matrix">
                ${renderQuadrant("S", "💪 نقاط قوت (Strengths)", "swot-S", "مزیت رقابتی یا توانمندی...")}
                ${renderQuadrant("W", "⚠️ نقاط ضعف (Weaknesses)", "swot-W", "محدودیت یا گلوگاه داخلی...")}
                ${renderQuadrant("O", "🌟 فرصت‌ها (Opportunities)", "swot-O", "روند رو به رشد بازار...")}
                ${renderQuadrant("T", "🔥 تهدیدها (Threats)", "swot-T", "ریسک یا فشار رقبا...")}
            </div>

            <div class="tool-panel">
                <h3>⚡ استراتژی‌های استخراج‌شده ماتریس TOWS (پیشنهاد هوشمند)</h3>
                <div class="tows-grid">
                    <div class="tows-card">
                        <strong>🚀 استراتژی تهاجمی (SO):</strong>
                        بهره‌گیری از «${s0}» برای تسخیر حداکثری «${o0}».
                    </div>
                    <div class="tows-card">
                        <strong>🔄 استراتژی بازنگری (WO):</strong>
                        استفاده از «${o0}» جهت جبران و پوشش «${w0}».
                    </div>
                    <div class="tows-card">
                        <strong>🛡️ استراتژی تنوع / دفاعی (ST):</strong>
                        به‌کارگیری «${s0}» به عنوان سپر در برابر «${t0}».
                    </div>
                    <div class="tows-card">
                        <strong>⚓ استراتژی تدافعی بقا (WT):</strong>
                        کاهش آسیب‌پذیری «${w0}» برای جلوگیری از اثر «${t0}».
                    </div>
                </div>
            </div>
        `;
    }

    function addSwot(key) {
        const input = document.getElementById(`swot-in-${key}`);
        const val = input.value.trim();
        if (!val) return;
        SoundEngine.play("click");
        StrategyStorage.getState().swot[key].push(val);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function removeSwot(key, idx) {
        SoundEngine.play("click");
        StrategyStorage.getState().swot[key].splice(idx, 1);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    /* =========================================================================
       بخش ۴: بوم استراتژی اقیانوس آبی (Strategy Canvas + چارچوب ERRC)
       ========================================================================= */
    function renderPositioning(container) {
        const bo = StrategyStorage.getState().blueOcean;

        // ساخت نمودار خطی SVG بوم استراتژی (مقایسه منحنی ارزش شرکت با صنعت)
        const svgW = 540, svgH = 220, padX = 45, padY = 25;
        const count = Math.max(bo.items.length, 2);
        const stepX = (svgW - padX * 2) / (count - 1);

        const getY = (score) => svgH - padY - ((score / 10) * (svgH - padY * 2));

        let indPoints = "";
        let compPoints = "";
        let labelsSVG = "";

        bo.items.forEach((item, i) => {
            const x = padX + i * stepX;
            const yInd = getY(item.industry);
            const yComp = getY(item.company);
            indPoints += `${x},${yInd} `;
            compPoints += `${x},${yComp} `;
            labelsSVG += `
                <line x1="${x}" y1="${padY}" x2="${x}" y2="${svgH - padY}" stroke="rgba(255,255,255,0.1)" />
                <circle cx="${x}" cy="${yInd}" r="4.5" fill="#f43f5e" />
                <circle cx="${x}" cy="${yComp}" r="5" fill="#00f3ff" />
                <text x="${x}" y="${svgH - 6}" fill="#cbd5e1" font-size="10" text-anchor="middle">${item.factor.slice(0, 14)}</text>
            `;
        });

        const canvasSVG = `
            <svg width="100%" viewBox="0 0 ${svgW} ${svgH}" style="background:rgba(6,11,28,0.85);border-radius:14px;border:1px solid rgba(0,243,255,0.25);">
                ${labelsSVG}
                <polyline fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-dasharray="5,4" points="${indPoints.trim()}" />
                <polyline fill="none" stroke="#00f3ff" stroke-width="3" points="${compPoints.trim()}" />
            </svg>
        `;

        const factorsList = bo.items.map(it => `
            <li class="list-item">
                <span><strong>${it.factor}</strong> (صنعت: ${it.industry} | ما: ${it.company})</span>
                <button class="del-btn" onclick="StrategyTools.removeBlueFactor(${it.id})">✖</button>
            </li>
        `).join("");

        container.innerHTML = `
            <div class="stage-badge">بخش ۴ • خلق فضای بدون رقیب (Blue Ocean Strategy)</div>
            <h2 class="scenario-title">بوم استراتژی (Strategy Canvas) و ماتریس چهار اقدام (ERRC)</h2>
            <p class="scenario-desc">منحنی ارزش کسب‌وکار خود (خط آبی فیروزه‌ای) را در برابر استاندارد رقبا (خط قرمز نقطه‌چین) طراحی کنید تا واگرایی ارزشی خلق شود.</p>

            <div class="tool-grid-2">
                <div class="tool-panel">
                    <h3>📈 منحنی ارزش اقیانوس آبی</h3>
                    ${canvasSVG}
                    <div style="display:flex;gap:16px;font-size:0.8rem;margin-top:8px;justify-content:center;">
                        <span style="color:#00f3ff;">━━ منحنی ارزش ما</span>
                        <span style="color:#f43f5e;">┅┅ استاندارد رقبا</span>
                    </div>
                </div>

                <div class="tool-panel">
                    <h3>🎛️ مدیریت عوامل رقابتی</h3>
                    <div class="input-row">
                        <input type="text" id="bo-factor" class="cyber-input" placeholder="عامل رقابتی (مثلاً: پشتیبانی ۲۴ ساعته)">
                    </div>
                    <div class="input-row">
                        <input type="number" id="bo-ind" min="1" max="10" value="6" class="cyber-input" placeholder="امتیاز رقبا (1-10)">
                        <input type="number" id="bo-comp" min="1" max="10" value="9" class="cyber-input" placeholder="امتیاز ما (1-10)">
                        <button class="btn-action" onclick="StrategyTools.addBlueFactor()">+ ثبت عامل</button>
                    </div>
                    <ul class="item-list">${factorsList}</ul>
                </div>
            </div>

            <div class="errc-grid">
                <div class="errc-col">
                    <h5>❌ حذف کنید (Eliminate)</h5>
                    <textarea class="cyber-textarea" onchange="StrategyTools.updateErrc('eliminate', this.value)">${bo.errc.eliminate}</textarea>
                </div>
                <div class="errc-col">
                    <h5>📉 کاهش دهید (Reduce)</h5>
                    <textarea class="cyber-textarea" onchange="StrategyTools.updateErrc('reduce', this.value)">${bo.errc.reduce}</textarea>
                </div>
                <div class="errc-col">
                    <h5>📈 افزایش دهید (Raise)</h5>
                    <textarea class="cyber-textarea" onchange="StrategyTools.updateErrc('raise', this.value)">${bo.errc.raise}</textarea>
                </div>
                <div class="errc-col">
                    <h5>✨ خلق کنید (Create)</h5>
                    <textarea class="cyber-textarea" onchange="StrategyTools.updateErrc('create', this.value)">${bo.errc.create}</textarea>
                </div>
            </div>
        `;
    }

    function addBlueFactor() {
        const factor = document.getElementById("bo-factor").value.trim();
        const industry = Math.min(10, Math.max(1, Number(document.getElementById("bo-ind").value) || 5));
        const company = Math.min(10, Math.max(1, Number(document.getElementById("bo-comp").value) || 5));
        if (!factor) return;
        SoundEngine.play("ping");
        StrategyStorage.getState().blueOcean.items.push({ id: Date.now(), factor, industry, company });
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function removeBlueFactor(id) {
        SoundEngine.play("click");
        const bo = StrategyStorage.getState().blueOcean;
        bo.items = bo.items.filter(i => i.id !== id);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function updateErrc(key, val) {
        SoundEngine.play("engrave");
        StrategyStorage.getState().blueOcean.errc[key] = val;
        StrategyStorage.save();
    }

    /* =========================================================================
       بخش ۵: منشور هویت و بیانیه استراتژیک (Values, Mission, Vision, BHAG)
       ========================================================================= */
    function renderStatement(container) {
        const st = StrategyStorage.getState().statements;

        container.innerHTML = `
            <div class="stage-badge">بخش ۵ • معماری هویت و جهت‌گیری کلان</div>
            <h2 class="scenario-title">منشور استراتژیک سازمان (ارزش‌ها، مأموریت، چشم‌انداز و هدف جسورانه)</h2>
            <p class="scenario-desc">متن هر بخش را ویرایش کنید؛ تغییرات بلافاصله در لوح منشور سازمان حکاکی و در حافظه ذخیره می‌شوند.</p>

            <div class="tool-grid-2">
                <div class="tool-panel">
                    <h3>✍️ تدوین ارکان بیانیه</h3>
                    <div style="margin-bottom:12px;">
                        <label style="font-size:0.84rem;color:var(--neon-amber);">۱. ارزش‌های بنیادین (Core Values):</label>
                        <input type="text" class="cyber-input" style="width:100%;margin-top:4px;" value="${st.values}"
                               oninput="StrategyTools.updateStatement('values', this.value)">
                    </div>
                    <div style="margin-bottom:12px;">
                        <label style="font-size:0.84rem;color:var(--neon-amber);">۲. بیانیه مأموریت (Mission - فلسفه وجودی و مشتریان):</label>
                        <textarea class="cyber-textarea" style="margin-top:4px;"
                                  oninput="StrategyTools.updateStatement('mission', this.value)">${st.mission}</textarea>
                    </div>
                    <div style="margin-bottom:12px;">
                        <label style="font-size:0.84rem;color:var(--neon-amber);">۳. بیانیه چشم‌انداز (Vision - تصویر آینده):</label>
                        <textarea class="cyber-textarea" style="margin-top:4px;"
                                  oninput="StrategyTools.updateStatement('vision', this.value)">${st.vision}</textarea>
                    </div>
                    <div>
                        <label style="font-size:0.84rem;color:var(--neon-amber);">۴. هدف کلان استراتژیک (Strategic Goal):</label>
                        <input type="text" class="cyber-input" style="width:100%;margin-top:4px;" value="${st.coreGoal}"
                               oninput="StrategyTools.updateStatement('coreGoal', this.value)">
                    </div>
                </div>

                <div class="tool-panel" style="display:flex;flex-direction:column;justify-content:center;">
                    <h3>🏛️ پیش‌نمایش لوح منشور سازمانی</h3>
                    <div class="engraved-tablet" id="charter-live-box" style="text-align:right;line-height:1.8;">
                        <p><strong style="color:var(--neon-cyan);">💎 ارزش‌ها:</strong> ${st.values}</p>
                        <hr style="border-color:rgba(255,255,255,0.12);margin:10px 0;">
                        <p><strong style="color:var(--neon-cyan);">🧭 مأموریت:</strong> ${st.mission}</p>
                        <hr style="border-color:rgba(255,255,255,0.12);margin:10px 0;">
                        <p><strong style="color:var(--neon-cyan);">🔭 چشم‌انداز:</strong> ${st.vision}</p>
                        <hr style="border-color:rgba(255,255,255,0.12);margin:10px 0;">
                        <p><strong style="color:var(--neon-amber);">🎯 هدف کلان:</strong> ${st.coreGoal}</p>
                    </div>
                </div>
            </div>
        `;
    }

    function updateStatement(key, val) {
        const st = StrategyStorage.getState().statements;
        st[key] = val;
        StrategyStorage.save();
        const box = document.getElementById("charter-live-box");
        if (box) {
            box.innerHTML = `
                <p><strong style="color:var(--neon-cyan);">💎 ارزش‌ها:</strong> ${st.values}</p>
                <hr style="border-color:rgba(255,255,255,0.12);margin:10px 0;">
                <p><strong style="color:var(--neon-cyan);">🧭 مأموریت:</strong> ${st.mission}</p>
                <hr style="border-color:rgba(255,255,255,0.12);margin:10px 0;">
                <p><strong style="color:var(--neon-cyan);">🔭 چشم‌انداز:</strong> ${st.vision}</p>
                <hr style="border-color:rgba(255,255,255,0.12);margin:10px 0;">
                <p><strong style="color:var(--neon-amber);">🎯 هدف کلان:</strong> ${st.coreGoal}</p>
            `;
        }
    }

    /* =========================================================================
       بخش ۶: تحلیل پرتفوی کسب‌وکار (ماتریس BCG + ماتریس رشد آنسوف Ansoff)
       ========================================================================= */
    function renderPortfolio(container) {
        const pf = StrategyStorage.getState().portfolio;

        const quads = { star: [], cashCow: [], question: [], dog: [] };
        pf.units.forEach(u => {
            if (u.growth >= 10 && u.share >= 1.0) quads.star.push(u);
            else if (u.growth < 10 && u.share >= 1.0) quads.cashCow.push(u);
            else if (u.growth >= 10 && u.share < 1.0) quads.question.push(u);
            else quads.dog.push(u);
        });

        const renderQuadItems = (arr) => arr.map(u => `
            <div class="list-item" style="margin-bottom:6px;">
                <span>${u.name} <small style="color:#94a3b8;">(رشد ${u.growth}% | سهم ${u.share})</small></span>
                <button class="del-btn" onclick="StrategyTools.removeBcgUnit(${u.id})">✖</button>
            </div>
        `).join("") || '<small style="color:#64748b;">واحدی در این خانه نیست</small>';

        const ansoffOptions = [
            "نفوذ در بازار (Market Penetration): افزایش فروش محصولات فعلی در بازار فعلی.",
            "توسعه بازار (Market Development): ورود با محصولات فعلی به بازارهای جغرافیایی و بخش‌های جدید.",
            "توسعه محصول (Product Development): ارائه محصولات نوآورانه جدید به مشتریان فعلی.",
            "تنوع‌بخشی (Diversification): ورود به کسب‌وکار و بازارهای کاملاً جدید."
        ];

        container.innerHTML = `
            <div class="stage-badge">بخش ۶ • تخصیص منابع و استراتژی رشد</div>
            <h2 class="scenario-title">ماتریس پرتفوی BCG و ماتریس رشد آنسوف (Ansoff Matrix)</h2>
            <p class="scenario-desc">واحدهای کسب‌وکار یا محصولات خود را بر اساس «نرخ رشد بازار» و «سهم نسبی بازار» ثبت کنید تا جایگاه آن‌ها در ماتریس BCG مشخص شود.</p>

            <div class="tool-grid-2">
                <div class="tool-panel">
                    <h3>📊 افزودن واحد کسب‌وکار به ماتریس BCG</h3>
                    <div class="input-row">
                        <input type="text" id="bcg-name" class="cyber-input" placeholder="نام محصول یا واحد کسب‌وکار...">
                    </div>
                    <div class="input-row">
                        <input type="number" id="bcg-growth" class="cyber-input" placeholder="رشد بازار % (مثلاً 15)">
                        <input type="number" step="0.1" id="bcg-share" class="cyber-input" placeholder="سهم نسبی (مثلاً 1.2)">
                        <button class="btn-action" onclick="StrategyTools.addBcgUnit()">+ دسته‌بندی</button>
                    </div>

                    <div class="bcg-grid" style="margin-top:14px;">
                        <div class="bcg-quad">
                            <h5>⭐ ستاره‌ها (Stars)</h5>
                            ${renderQuadItems(quads.star)}
                        </div>
                        <div class="bcg-quad">
                            <h5>❓ علامت سؤال (Question Marks)</h5>
                            ${renderQuadItems(quads.question)}
                        </div>
                        <div class="bcg-quad">
                            <h5>🐄 گاوهای شیرده (Cash Cows)</h5>
                            ${renderQuadItems(quads.cashCow)}
                        </div>
                        <div class="bcg-quad">
                            <h5>🐕 سگ‌ها (Dogs)</h5>
                            ${renderQuadItems(quads.dog)}
                        </div>
                    </div>
                </div>

                <div class="tool-panel">
                    <h3>🧭 انتخاب بردار رشد در ماتریس آنسوف (Ansoff)</h3>
                    <p style="font-size:0.85rem;color:#94a3b8;margin-bottom:12px;">استراتژی اصلی توسعه کسب‌وکار خود را انتخاب کنید:</p>
                    ${ansoffOptions.map(opt => `
                        <button class="chip-btn ${pf.ansoffChoice === opt ? "selected" : ""}"
                                onclick="StrategyTools.selectAnsoff('${opt}')">
                            ${opt}
                        </button>
                    `).join("")}
                    <div class="engraved-tablet" style="margin-top:14px;font-size:0.88rem;">
                        بردار رشد منتخب سازمان:<br><strong>${pf.ansoffChoice}</strong>
                    </div>
                </div>
            </div>
        `;
    }

    function addBcgUnit() {
        const name = document.getElementById("bcg-name").value.trim();
        const growth = Number(document.getElementById("bcg-growth").value);
        const share = Number(document.getElementById("bcg-share").value);
        if (!name || isNaN(growth) || isNaN(share)) return;
        SoundEngine.play("click");
        StrategyStorage.getState().portfolio.units.push({ id: Date.now(), name, growth, share });
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function removeBcgUnit(id) {
        SoundEngine.play("click");
        const pf = StrategyStorage.getState().portfolio;
        pf.units = pf.units.filter(u => u.id !== id);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function selectAnsoff(opt) {
        SoundEngine.play("engrave");
        StrategyStorage.getState().portfolio.ansoffChoice = opt;
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    /* =========================================================================
       بخش ۷: کارت امتیازی متوازن (Balanced Scorecard - BSC) و پایش KPI
       ========================================================================= */
    function renderExecution(container) {
        const bsc = StrategyStorage.getState().bsc;
        const avgProgress = bsc.objectives.length
            ? Math.round(bsc.objectives.reduce((s, o) => s + Math.min(100, (o.current / o.target) * 100), 0) / bsc.objectives.length)
            : 0;

        const objsHTML = bsc.objectives.map(obj => {
            const pct = Math.min(100, Math.round((obj.current / obj.target) * 100));
            return `
                <div class="list-item" style="flex-direction:column;align-items:stretch;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                        <div>
                            <span class="badge-tag">${obj.perspective}</span>
                            <strong style="margin-right:6px;">${obj.title}</strong>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <span style="color:var(--neon-amber);font-size:0.82rem;">تحقق: ${pct}%</span>
                            <button class="del-btn" onclick="StrategyTools.removeKpi(${obj.id})">✖</button>
                        </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
                        <input type="range" min="0" max="${obj.target}" value="${obj.current}" class="cyber-slider"
                               onchange="StrategyTools.updateKpiProgress(${obj.id}, this.value)">
                        <span style="font-size:0.8rem;white-space:nowrap;">${obj.current} / ${obj.target}</span>
                    </div>
                    <div class="kpi-bar-bg">
                        <div class="kpi-bar-fill" style="width:${pct}%"></div>
                    </div>
                </div>
            `;
        }).join("");

        container.innerHTML = `
            <div class="stage-badge">بخش ۷ • ترجمه استراتژی به عمل (Balanced Scorecard)</div>
            <h2 class="scenario-title">کارت امتیازی متوازن (BSC) و پایش شاخص‌های کلیدی (KPI)</h2>
            <p class="scenario-desc">اهداف استراتژیک خود را در ۴ منظر مالی، مشتری، فرآیندهای داخلی و یادگیری و رشد تعریف و میزان پیشرفت آن‌ها را پایش کنید.</p>

            <div class="tool-panel" style="margin-bottom:18px;">
                <h3>
                    <span>🎯 افزودن هدف و شاخص کلیدی عملکرد (KPI)</span>
                    <span class="badge-tag" style="font-size:0.85rem;">میانگین تحقق استراتژی: ${avgProgress}%</span>
                </h3>
                <div class="input-row">
                    <select id="kpi-persp" class="cyber-select">
                        <option value="مالی (Financial)">منظر مالی (Financial)</option>
                        <option value="مشتری (Customer)">منظر مشتری (Customer)</option>
                        <option value="فرآیندهای داخلی (Internal)">فرآیندهای داخلی (Internal)</option>
                        <option value="یادگیری و رشد (Learning)">یادگیری و رشد (Learning)</option>
                    </select>
                    <input type="text" id="kpi-title" class="cyber-input" placeholder="عنوان هدف استراتژیک یا KPI...">
                    <input type="number" id="kpi-target" class="cyber-input" style="max-width:120px;" value="100" placeholder="هدف عددی">
                    <button class="btn-action" onclick="StrategyTools.addKpi()">+ ثبت KPI</button>
                </div>
            </div>

            <div class="item-list" style="max-height:420px;">
                ${objsHTML}
            </div>
        `;
    }

    function addKpi() {
        const perspective = document.getElementById("kpi-persp").value;
        const title = document.getElementById("kpi-title").value.trim();
        const target = Math.max(1, Number(document.getElementById("kpi-target").value) || 100);
        if (!title) return;
        SoundEngine.play("click");
        StrategyStorage.getState().bsc.objectives.push({
            id: Date.now(),
            perspective,
            title,
            target,
            current: 0
        });
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    function updateKpiProgress(id, val) {
        SoundEngine.play("ping");
        const obj = StrategyStorage.getState().bsc.objectives.find(o => o.id === id);
        if (obj) {
            obj.current = Number(val);
            StrategyStorage.save();
            StrategyApp.renderCurrentTab();
        }
    }

    function removeKpi(id) {
        SoundEngine.play("click");
        const bsc = StrategyStorage.getState().bsc;
        bsc.objectives = bsc.objectives.filter(o => o.id !== id);
        StrategyStorage.save();
        StrategyApp.renderCurrentTab();
    }

    return {
        renderEnvironment,
        addPestel,
        removePestel,
        updatePorter,
        renderSWOT,
        addSwot,
        removeSwot,
        renderPositioning,
        addBlueFactor,
        removeBlueFactor,
        updateErrc,
        renderStatement,
        updateStatement,
        renderPortfolio,
        addBcgUnit,
        removeBcgUnit,
        selectAnsoff,
        renderExecution,
        addKpi,
        updateKpiProgress,
        removeKpi
    };
})();
