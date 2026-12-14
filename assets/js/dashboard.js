/**
 * داده‌ها و تعاملات داشبورد اصلی آکادمی MBA 3D
 */
const MBA_MODULES = [
    {
        id: "strategic-planning",
        icon: "🧭",
        title: "برنامه‌ریزی استراتژیک (Strategic Planning)",
        status: "live",
        statusText: "فعال • مجموعه کامل ابزارها و شبیه‌ساز 3D",
        desc: "پلتفرم جامع استراتژی شامل: شبیه‌ساز ماجراجویانه، تحلیل PESTEL و ۵ نیروی پورتر، ماتریس SWOT/TOWS، بوم اقیانوس آبی، نقشه استراتژی BSC و ماتریس انصاف/BCG.",
        topics: ["PESTEL & Porter", "SWOT / TOWS", "اقیانوس آبی", "ماتریس BCG", "کارت امتیازی متوازن", "اتاق جنگ"],
        url: "modules/strategic-planning/index.html"
    },
    {
        id: "marketing-management",
        icon: "🎯",
        title: "مدیریت بازاریابی و برندینگ (Marketing)",
        status: "soon",
        statusText: "در حال توسعه",
        desc: "طراحی قیف فروش، بخش‌بندی بازار (STP)، آمیخته بازاریابی (4P) و شبیه‌سازی کمپین‌های رشد.",
        topics: ["بخش‌بندی STP", "پرسونای مشتری", "استراتژی قیمت‌گذاری"],
        url: null
    },
    {
        id: "financial-management",
        icon: "💹",
        title: "مدیریت مالی و اقتصاد (Corporate Finance)",
        status: "soon",
        statusText: "در حال توسعه",
        desc: "تحلیل صورت‌های مالی، مدیریت جریان نقدینگی، بودجه‌بندی سرمایه‌ای و ارزیابی ریسک سرمایه‌گذاری.",
        topics: ["جریان نقدینگی", "نقطه سر‌به‌سر", "بازگشت سرمایه (ROI)"],
        url: null
    },
    {
        id: "leadership-ob",
        icon: "🧠",
        title: "رهبری و رفتار سازمانی (Leadership & OB)",
        status: "soon",
        statusText: "در حال توسعه",
        desc: "مدیریت تعارض، انگیزش تیم‌های چابک، تصمیم‌گیری تحت فشار و فرهنگ‌سازی سازمانی.",
        topics: ["هوش هیجانی", "مذاکره پیشرفته", "مدیریت تغییر"],
        url: null
    },
    {
        id: "operations-supply",
        icon: "⚙️",
        title: "مدیریت عملیات و زنجیره تأمین (Operations)",
        status: "soon",
        statusText: "در حال توسعه",
        desc: "بهینه‌سازی فرآیندها، مدیریت ناب (Lean)، کنترل کیفیت و لجستیک در بازارهای پرفشار.",
        topics: ["مدیریت ناب", "زنجیره ارزش", "کنترل گلوگاه‌ها"],
        url: null
    },
    {
        id: "entrepreneurship",
        icon: "🚀",
        title: "کارآفرینی و مدل کسب‌وکار (Entrepreneurship)",
        status: "soon",
        statusText: "در حال توسعه",
        desc: "طراحی بوم مدل کسب‌وکار (BMC)، اعتبارسنجی محصول اولیه (MVP) و جذب سرمایه خطرپذیر.",
        topics: ["بوم کسب‌وکار", "ناب‌استارتاپ", "ارزش پیشنهادی"],
        url: null
    }
];

document.addEventListener("DOMContentLoaded", () => {
    const stage = document.getElementById("mba-stage");
    const grid = document.getElementById("modules-grid");
    const savedScoreEl = document.getElementById("saved-strategy-score");

    try {
        const rawState = localStorage.getItem("mba_strategic_suite_v1");
        if (rawState) {
            const state = JSON.parse(rawState);
            const simScore = state.simulator?.score || 50;
            const simRank = state.simulator?.lastRank || "در حال پیشرفت";
            const toolsCount = [
                state.pestel?.factors?.length > 0,
                state.porter?.scores && Object.values(state.porter.scores).some(v => v !== 3),
                state.swot && (state.swot.S.length + state.swot.W.length + state.swot.O.length + state.swot.T.length > 0),
                state.blueOcean?.items?.length > 0,
                state.bcg?.units?.length > 0,
                state.bsc?.objectives?.length > 0
            ].filter(Boolean).length;

            savedScoreEl.textContent = `امتیاز بازی: ${simScore} (${simRank}) | ابزارهای تکمیل‌شده: ${toolsCount}/6`;
        }
    } catch (e) {
        console.warn("Storage read error", e);
    }

    document.addEventListener("mousemove", (e) => {
        const xAxis = (window.innerWidth / 2 - e.pageX) / 55;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 55;
        stage.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    });

    grid.innerHTML = MBA_MODULES.map(mod => {
        const isLive = mod.status === "live";
        const topicsHTML = mod.topics.map(t => `<span class="topic-tag">${t}</span>`).join("");

        return `
            <article class="module-card ${isLive ? "active-module" : "locked-module"}" 
                     ${isLive ? `onclick="window.location.href='${mod.url}'"` : ""}>
                <div>
                    <div class="card-top">
                        <span class="module-icon">${mod.icon}</span>
                        <span class="status-badge ${isLive ? "status-live" : "status-soon"}">${mod.statusText}</span>
                    </div>
                    <h3>${mod.title}</h3>
                    <p>${mod.desc}</p>
                    <div class="topics-list">${topicsHTML}</div>
                </div>
                <button class="enter-btn ${isLive ? "btn-live" : "btn-locked"}" type="button">
                    ${isLive ? "ورود به آزمایشگاه استراتژی 3D ⬅" : "🔒 به زودی در دسترس"}
                </button>
            </article>
        `;
    }).join("");
});
