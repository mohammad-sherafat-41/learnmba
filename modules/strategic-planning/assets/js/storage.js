/**
 * سیستم مدیریت متمرکز وضعیت (State Management) و ذخیره‌سازی در LocalStorage
 */
const StrategyStorage = (() => {
    const STORAGE_KEY = "mba_strategic_suite_v1";

    const DEFAULT_STATE = {
        activeTab: "simulator",
        simulator: {
            campaignKey: null,
            phase: 0,
            energy: 100,
            score: 50,
            lastRank: "",
            skillMetrics: { swot: 50, positioning: 50, mission: 50, execution: 50 },
            posCoords: { x: 50, y: 50, zoneScore: 0, zoneName: "مرکز بازار (خنثی)", skill: 50 },
            selectedMissionIndices: [null, null, null]
        },
        pestel: {
            factors: [
                { id: 1, category: "اقتصادی (E)", text: "نوسانات نرخ ارز و تورم مواد اولیه", impact: "تهدید بالا" },
                { id: 2, category: "فناوری (T)", text: "ظهور هوش مصنوعی و اتوماسیون فرآیندها", impact: "فرصت کلیدی" }
            ]
        },
        porter: {
            scores: {
                rivalry: 4,
                newEntrants: 3,
                substitutes: 3,
                buyerPower: 4,
                supplierPower: 2
            }
        },
        swot: {
            S: ["تیم فنی چابک و مسلط به فناوری‌های روز", "ارتباط مستقیم با تأمین‌کنندگان اصلی"],
            W: ["محدودیت بودجه بازاریابی بین‌المللی"],
            O: ["رشد تقاضا در بازارهای همسایه و دیجیتال"],
            T: ["ورود رقبای بزرگ با تخفیف‌های سنگین"]
        },
        blueOcean: {
            items: [
                { id: 1, factor: "قیمت و هزینه تمام‌شده", industry: 8, company: 5 },
                { id: 2, factor: "سرعت تحویل و چابکی", industry: 4, company: 9 },
                { id: 3, factor: "سفارشی‌سازی مهندسی", industry: 3, company: 8 },
                { id: 4, factor: "پیچیدگی قراردادها", industry: 7, company: 2 }
            ],
            errc: {
                eliminate: "کاغذبازی و فرآیندهای سنتی فروش",
                reduce: "هزینه‌های ثابت انبارداری و واسطه‌ها",
                raise: "سرعت پاسخ‌گویی و شفافیت داده‌ها",
                create: "پنل شبیه‌سازی و مشاوره اختصاصی مشتری"
            }
        },
        statements: {
            values: "نوآوری چابک، شفافیت، مسئولیت‌پذیری، ارزش‌آفرینی پایدار",
            mission: "ما با ترکیب فناوری و مهندسی ارزش، راهکارهای هوشمند و رقابتی برای رشد پایدار مشتریان منطقه‌ای خلق می‌کنیم.",
            vision: "تبدیل شدن به مرجع نخست و مورد اعتمادترین شریک استراتژیک در بازار منطقه تا افق ۱۴۰۸.",
            coreGoal: "کسب ۳۰٪ سهم بازار در بخش مشتریان B2B طی ۱۸ ماه آینده"
        },
        portfolio: {
            units: [
                { id: 1, name: "محصول پرچم‌دار ابری", growth: 18, share: 1.6 },
                { id: 2, name: "خدمات مشاوره سنتی", growth: 4, share: 1.4 },
                { id: 3, name: "پلتفرم هوش مصنوعی جدید", growth: 22, share: 0.5 }
            ],
            ansoffChoice: "توسعه بازار (Market Development): ورود با محصولات فعلی به بازارهای جغرافیایی و بخش‌های جدید."
        },
        bsc: {
            objectives: [
                { id: 1, perspective: "مالی (Financial)", title: "افزایش ۲۵٪ حاشیه سود خالص", target: 100, current: 65 },
                { id: 2, perspective: "مشتری (Customer)", title: "نرخ حفظ مشتریان کلیدی (Retention)", target: 90, current: 78 },
                { id: 3, perspective: "فرآیندهای داخلی (Internal)", title: "کاهش ۴۰٪ زمان تحویل پروژه", target: 100, current: 55 },
                { id: 4, perspective: "یادگیری و رشد (Learning)", title: "تسلط ۱۰۰٪ تیم بر ابزارهای تحلیلی", target: 100, current: 80 }
            ]
        }
    };

    let state = load();

    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
            const parsed = JSON.parse(raw);
            // ادغام ایمن با ساختار پیش‌فرض برای جلوگیری از خطا در کلیدهای جدید
            return {
                ...DEFAULT_STATE,
                ...parsed,
                simulator: { ...DEFAULT_STATE.simulator, ...(parsed.simulator || {}) },
                pestel: { ...DEFAULT_STATE.pestel, ...(parsed.pestel || {}) },
                porter: { ...DEFAULT_STATE.porter, ...(parsed.porter || {}) },
                swot: { ...DEFAULT_STATE.swot, ...(parsed.swot || {}) },
                blueOcean: {
                    ...DEFAULT_STATE.blueOcean,
                    ...(parsed.blueOcean || {}),
                    errc: { ...DEFAULT_STATE.blueOcean.errc, ...(parsed.blueOcean?.errc || {}) }
                },
                statements: { ...DEFAULT_STATE.statements, ...(parsed.statements || {}) },
                portfolio: { ...DEFAULT_STATE.portfolio, ...(parsed.portfolio || {}) },
                bsc: { ...DEFAULT_STATE.bsc, ...(parsed.bsc || {}) }
            };
        } catch (err) {
            console.error("Failed to load state:", err);
            return JSON.parse(JSON.stringify(DEFAULT_STATE));
        }
    }

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            flashSaveIndicator();
        } catch (err) {
            console.error("Failed to save state:", err);
        }
    }

    function flashSaveIndicator() {
        const el = document.getElementById("save-status");
        if (!el) return;
        const now = new Date().toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        el.textContent = `✅ ذخیره شد (${now})`;
        el.style.boxShadow = "0 0 12px rgba(16, 185, 129, 0.5)";
        setTimeout(() => {
            el.style.boxShadow = "none";
        }, 800);
    }

    function getState() {
        return state;
    }

    function resetAll() {
        state = JSON.parse(JSON.stringify(DEFAULT_STATE));
        save();
        return state;
    }

    function exportJSON() {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
        const a = document.createElement("a");
        a.setAttribute("href", dataStr);
        a.setAttribute("download", "strategic-planning-backup.json");
        document.body.appendChild(a);
        a.click();
        a.remove();
    }

    return { getState, save, resetAll, exportJSON };
})();
