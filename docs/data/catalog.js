/**
 * Lara Travel — Static Reference Catalog, Default Settings & Shared UI Helpers
 *
 * - `docs/data/content.json` is the single source of truth for all editable
 *   agency settings, visual customization, section toggles, and tours.
 * - `catalog.js` holds static reference lists (16 destinations, departure cities,
 *   KZ operators, seasons, flight types, built-in gallery photos, accent presets),
 *   canonical fallback defaults, and shared lightweight UI helpers.
 */

(function () {
  "use strict";

  const BUILTIN_PHOTOS = [
    { id: "hero", label: "Побережье на закате", path: "assets/hero-backdrop.jpg" },
    { id: "family", label: "Семейный курорт 5*", path: "assets/cat-family.jpg" },
    { id: "beach", label: "Красное и Средиземное море", path: "assets/cat-beach.jpg" },
    { id: "city", label: "Мегаполис у залива", path: "assets/cat-city.jpg" },
    { id: "tropical", label: "Тропические острова", path: "assets/cat-tropical.jpg" },
    { id: "mountains", label: "Море и горы", path: "assets/cat-mountains.jpg" }
  ];

  const ACCENT_PRESETS = {
    lara: {
      id: "lara",
      label: "Фирменный Lara",
      swatch: "linear-gradient(135deg, #f7941d 0%, #00a8b5 100%)",
      orange: "#f7941d",
      teal: "#00a8b5",
      tealDeep: "#007d88",
      navy: "#0b3b52",
      gradient: "linear-gradient(135deg, #f7941d 0%, #f5a623 34%, #00a8b5 100%)",
      gradientSubtle: "linear-gradient(135deg, rgba(247, 148, 29, 0.13) 0%, rgba(0, 168, 181, 0.13) 100%)",
      orbA: "rgba(247, 148, 29, 0.16)",
      orbB: "rgba(0, 168, 181, 0.16)"
    },
    ocean: {
      id: "ocean",
      label: "Океан",
      swatch: "linear-gradient(135deg, #0284c7 0%, #0d9488 100%)",
      orange: "#0284c7",
      teal: "#0d9488",
      tealDeep: "#0f766e",
      navy: "#0c2d48",
      gradient: "linear-gradient(135deg, #0284c7 0%, #0ea5e9 40%, #0d9488 100%)",
      gradientSubtle: "linear-gradient(135deg, rgba(2, 132, 199, 0.13) 0%, rgba(13, 148, 136, 0.13) 100%)",
      orbA: "rgba(2, 132, 199, 0.16)",
      orbB: "rgba(13, 148, 136, 0.16)"
    },
    sunset: {
      id: "sunset",
      label: "Закат",
      swatch: "linear-gradient(135deg, #f97316 0%, #e11d48 100%)",
      orange: "#f97316",
      teal: "#e11d48",
      tealDeep: "#be123c",
      navy: "#3b172b",
      gradient: "linear-gradient(135deg, #f97316 0%, #fb7185 45%, #e11d48 100%)",
      gradientSubtle: "linear-gradient(135deg, rgba(249, 115, 22, 0.13) 0%, rgba(225, 29, 72, 0.13) 100%)",
      orbA: "rgba(249, 115, 22, 0.16)",
      orbB: "rgba(225, 29, 72, 0.14)"
    },
    graphite: {
      id: "graphite",
      label: "Графит",
      swatch: "linear-gradient(135deg, #334155 0%, #0f766e 100%)",
      orange: "#475569",
      teal: "#0f766e",
      tealDeep: "#115e59",
      navy: "#1e293b",
      gradient: "linear-gradient(135deg, #334155 0%, #0f766e 100%)",
      gradientSubtle: "linear-gradient(135deg, rgba(71, 85, 105, 0.13) 0%, rgba(15, 118, 110, 0.13) 100%)",
      orbA: "rgba(71, 85, 105, 0.15)",
      orbB: "rgba(15, 118, 110, 0.15)"
    }
  };

  const DEFAULT_SETTINGS = {
    logoDataUrl: "",
    agencyName: "Lara Travel",
    agencySub: "Шымкент • Менеджер Лаура",
    manager: "Лаура",

    heroBackdrop: "assets/hero-backdrop.jpg",
    heroDimming: 30,
    ambientOrbs: true,
    defaultTheme: "system",
    accentPreset: "lara",

    promoBanner: "Шымкент (CIT) и Алматы (ALA) • Все туроператоры РК",
    tagline: "Отдых, который собирается за минуту",
    subtitle: "Выберите услугу или страну — пошаговый мастер соберёт заявку для Лауры с точными параметрами и рассрочкой.",
    hotSectionTitle: "Горящие подборки",
    hotSectionSub: "Актуальные направления из Шымкента и Алматы — нажмите, чтобы уточнить даты и цену",
    installmentsTitle: "Kaspi Bank (12 / 24 мес.) и Halyk Bank",
    installmentsText: "Оформляем пакетные туры в рассрочку онлайн или в офисе за несколько минут — удобно для раннего бронирования и горящих вылетов.",
    footerDisclaimer: "Цены на сайте носят ознакомительный характер — точный расчёт на ваши даты уточняйте у менеджера.",
    advantages: [
      "Сравниваем прямые чартеры и регулярные рейсы из CIT и ALA",
      "Туры, авиабилеты, визы и страховки без лишней беготни",
      "Личное сопровождение Лауры до возвращения домой"
    ],

    sections: {
      promoBanner: true,
      hotTours: true,
      bentoInstallments: true,
      twoGisCard: true,
      floatingLauncher: true
    },

    services: {
      tours: true,
      flights: true,
      visas: true,
      insurance: true
    },

    hotToursLimit: 4,
    featuredCountries: [
      "Турция",
      "Египет",
      "ОАЭ",
      "Таиланд",
      "Вьетнам",
      "Китай",
      "Мальдивы",
      "Грузия"
    ],

    phoneDisplay: "+7 775 541 44 48",
    whatsappNumber: "77755414448",
    whatsappGreeting: "Здравствуйте, Лаура! Заявка с сайта Lara Travel:",
    email: "Laratravel@mail.ru",
    address: "г. Шымкент, пр. Тауке хана 92, БЦ Altura, 1 этаж, офис 105",
    district: "Аль-Фарабийский район",
    hours: "Пн–Сб 10:00–19:00, перерыв 13:00–14:00",
    hoursNote: "Воскресенье — выходной • Онлайн ежедневно",
    twoGisRating: "5.0",
    twoGisRatingsCount: 94,
    twoGisReviewsCount: 90,
    twoGisUrl: "https://2gis.kz/shymkent/firm/70000001079852648?m=69.610802%2C42.315005%2F16",
    twoGisQuote: "Лаура отзывчивый доброжелательный менеджер, всегда находится на связи, неоднократно ездили отдыхать с ней. Благодарю!",
    twoGisQuoteAuthor: "Aygul Esengeldieva, отзыв в 2GIS (28 января 2026)",
    instagramUrl: "",
    telegramUrl: ""
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  }

  function mergeSettings(raw) {
    const base = cloneDefaults();
    if (!raw || typeof raw !== "object") return base;
    Object.keys(base).forEach((k) => {
      if (raw[k] === undefined || raw[k] === null) return;
      if (k === "sections" || k === "services") {
        if (typeof raw[k] === "object" && !Array.isArray(raw[k])) {
          Object.assign(base[k], raw[k]);
        }
      } else if (k === "advantages" || k === "featuredCountries") {
        if (Array.isArray(raw[k]) && raw[k].length) {
          base[k] = raw[k].map((x) => String(x || "").trim()).filter(Boolean);
        }
      } else {
        base[k] = raw[k];
      }
    });
    // Guarantee at least one active service
    const svcVals = Object.values(base.services);
    if (!svcVals.some(Boolean)) base.services.tours = true;
    if (![3, 4, 6].includes(Number(base.hotToursLimit))) base.hotToursLimit = 4;
    else base.hotToursLimit = Number(base.hotToursLimit);
    base.heroDimming = Math.min(75, Math.max(0, Number(base.heroDimming ?? 30)));
    return base;
  }

  window.LARA_CATALOG = {
    defaultSettings: DEFAULT_SETTINGS,
    cloneDefaults,
    mergeSettings,
    builtinPhotos: BUILTIN_PHOTOS,
    accentPresets: ACCENT_PRESETS,

    departureCities: [
      { id: "CIT", name: "Шымкент (CIT)", shortName: "Шымкент", iata: "CIT" },
      { id: "ALA", name: "Алматы (ALA)", shortName: "Алматы", iata: "ALA" }
    ],

    tourOperators: [
      "Selfie Travel",
      "Kazunion",
      "PEGAS Touristik",
      "ANEX Tour",
      "KOMPAS",
      "ABK",
      "Другие туроператоры РК"
    ],

    seasons: [
      { id: "winter-2026-2027", label: "Зимний сезон 2026–2027", shortLabel: "Зима 2026–2027" },
      { id: "summer-2027", label: "Летний сезон 2027", shortLabel: "Лето 2027" },
      { id: "year-round", label: "Круглогодичные", shortLabel: "Круглый год" }
    ],

    flightTypes: [
      { id: "any", label: "Любой", shortLabel: "Любой" },
      { id: "direct-charter", label: "Прямой чартер", shortLabel: "Прямой чартер" },
      { id: "direct-regular", label: "Прямой регулярный", shortLabel: "Прямой регулярный" },
      { id: "connecting", label: "Стыковочный перелёт", shortLabel: "Стыковочный" }
    ],

    destinations: [
      { id: "turkey", country: "Турция", label: "Турция", tag: "Лето 2027 • Чартер", resorts: ["Анталья", "Кемер", "Белек", "Бодрум", "Аланья"], defaultCity: "CIT", defaultFlight: "Прямой чартер", image: "assets/cat-family.jpg" },
      { id: "egypt", country: "Египет", label: "Египет", tag: "Зима 2026–2027 • Чартер", resorts: ["Шарм-эль-Шейх", "Хургада"], defaultCity: "CIT", defaultFlight: "Прямой чартер", image: "assets/cat-beach.jpg" },
      { id: "uae", country: "ОАЭ", label: "ОАЭ", tag: "Круглый год • Прямой", resorts: ["Дубай", "Абу-Даби", "Шарджа", "Рас-эль-Хайма"], defaultCity: "CIT", defaultFlight: "Прямой регулярный", image: "assets/cat-city.jpg" },
      { id: "thailand", country: "Таиланд", label: "Таиланд", tag: "Зима 2026–2027 • Пхукет", resorts: ["Пхукет", "Паттайя"], defaultCity: "ALA", defaultFlight: "Прямой чартер", image: "assets/cat-tropical.jpg" },
      { id: "vietnam", country: "Вьетнам", label: "Вьетнам", tag: "Зима 2026–2027 • Чартер", resorts: ["Фукуок", "Нячанг"], defaultCity: "CIT", defaultFlight: "Прямой чартер", image: "assets/cat-tropical.jpg" },
      { id: "china", country: "Китай", label: "Китай • Хайнань", tag: "Круглый год • Санья", resorts: ["Хайнань", "Санья"], defaultCity: "ALA", defaultFlight: "Прямой чартер", image: "assets/cat-tropical.jpg" },
      { id: "maldives", country: "Мальдивы", label: "Мальдивы", tag: "Зима и круглый год", resorts: ["Мале / атоллы"], defaultCity: "ALA", defaultFlight: "Прямой регулярный", image: "assets/cat-tropical.jpg" },
      { id: "georgia", country: "Грузия", label: "Грузия", tag: "Море и горы • Прямой", resorts: ["Батуми", "Тбилиси"], defaultCity: "CIT", defaultFlight: "Прямой регулярный", image: "assets/cat-mountains.jpg" },
      { id: "india", country: "Индия", label: "Индия • Гоа", tag: "Зима 2026–2027", resorts: ["Гоа"], defaultCity: "ALA", defaultFlight: "Прямой чартер", image: "assets/cat-beach.jpg" },
      { id: "sri-lanka", country: "Шри-Ланка", label: "Шри-Ланка", tag: "Зима 2026–2027", resorts: ["Бентота", "Унаватуна", "Хиккадува"], defaultCity: "ALA", defaultFlight: "Прямой чартер", image: "assets/cat-tropical.jpg" },
      { id: "azerbaijan", country: "Азербайджан", label: "Азербайджан", tag: "Круглый год • Прямой", resorts: ["Баку"], defaultCity: "CIT", defaultFlight: "Прямой регулярный", image: "assets/cat-city.jpg" },
      { id: "qatar", country: "Катар", label: "Катар • Доха", tag: "Круглый год • Залив", resorts: ["Доха"], defaultCity: "ALA", defaultFlight: "Прямой регулярный", image: "assets/cat-city.jpg" },
      { id: "indonesia", country: "Индонезия", label: "Индонезия • Бали", tag: "Круглый год • Стыковка", resorts: ["Бали"], defaultCity: "ALA", defaultFlight: "Стыковочный перелёт", image: "assets/cat-tropical.jpg" },
      { id: "malaysia", country: "Малайзия", label: "Малайзия", tag: "Круглый год • Комби", resorts: ["Куала-Лумпур", "Лангкави"], defaultCity: "ALA", defaultFlight: "Прямой регулярный", image: "assets/cat-city.jpg" },
      { id: "singapore", country: "Сингапур", label: "Сингапур", tag: "Круглый год • Сити-тур", resorts: ["Сингапур"], defaultCity: "ALA", defaultFlight: "Стыковочный перелёт", image: "assets/cat-city.jpg" },
      { id: "other", country: "Другие направления", label: "Европа и мир", tag: "Индивидуальный подбор", resorts: ["Европа / индивидуальный подбор"], defaultCity: "CIT", defaultFlight: "Стыковочный перелёт", image: "assets/cat-mountains.jpg" }
    ]
  };

  /* ------------------------------------------------------------------------
     Shared Pure UI Utilities (`window.LARA_UI`)
     ------------------------------------------------------------------------ */

  const MONTHS_RU = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ];
  const WEEKDAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function toIso(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function isoToRuDate(iso) {
    if (!iso) return "";
    const parts = String(iso).split("-");
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
  }

  function ruDateToIso(ruStr) {
    const m = String(ruStr || "").trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
  }

  function formatPrice(amount, currency = "₸") {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return "по запросу";
    return `${num.toLocaleString("ru-RU")} ${currency}`;
  }

  function showToast(msg) {
    const el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  function syncSegmentedIndicators(scope = document) {
    const groups = scope.querySelectorAll ? scope.querySelectorAll(".ios-segmented") : [];
    groups.forEach((group) => {
      const visibleBtns = Array.from(group.querySelectorAll(".ios-seg-btn")).filter(
        (b) => b.style.display !== "none" && !b.hidden
      );
      const activeBtn = visibleBtns.find((b) => b.classList.contains("is-active")) || visibleBtns[0];
      let ind = group.querySelector(".ios-seg-indicator");
      if (!activeBtn) {
        if (ind) ind.style.opacity = "0";
        return;
      }
      if (!ind) {
        ind = document.createElement("span");
        ind.className = "ios-seg-indicator";
        ind.setAttribute("aria-hidden", "true");
        group.prepend(ind);
      }
      const w = activeBtn.offsetWidth;
      const x = activeBtn.offsetLeft;
      if (w > 0) {
        group.classList.add("has-indicator");
        ind.style.width = `${w}px`;
        ind.style.transform = `translateX(${x}px)`;
        ind.style.opacity = "1";
      }
    });
  }

  function defaultSvgFaviconDataUrl() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#fff"/><circle cx="60" cy="60" r="53" fill="none" stroke="#00A8B5" stroke-width="8"/><text x="60" y="72" text-anchor="middle" fill="#F7941D" font-family="Georgia,serif" font-weight="700" font-size="42">L</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  function applyBrandAndAppearance(settings) {
    const s = settings || DEFAULT_SETTINGS;
    const root = document.documentElement;

    // 1. Accent Preset
    const preset = ACCENT_PRESETS[s.accentPreset] || ACCENT_PRESETS.lara;
    root.style.setProperty("--brand-orange", preset.orange);
    root.style.setProperty("--brand-teal", preset.teal);
    root.style.setProperty("--brand-teal-deep", preset.tealDeep);
    root.style.setProperty("--brand-navy", preset.navy);
    root.style.setProperty("--brand-gradient", preset.gradient);
    root.style.setProperty("--brand-gradient-subtle", preset.gradientSubtle);
    root.style.setProperty("--orb-orange", preset.orbA);
    root.style.setProperty("--orb-teal", preset.orbB);

    // 2. Ambient Orbs
    const orbs = document.querySelector(".ambient-orbs");
    if (orbs) orbs.style.display = s.ambientOrbs === false ? "none" : "";

    // 3. Logo Avatar Slots + Dynamic Favicon
    const logoSrc = String(s.logoDataUrl || "").trim();
    document.querySelectorAll("[data-logo-slot]").forEach((slot) => {
      const fb = slot.querySelector("[data-logo-fallback]");
      let customImg = slot.querySelector("img[data-custom-logo]");
      if (logoSrc) {
        if (!customImg) {
          customImg = document.createElement("img");
          customImg.setAttribute("data-custom-logo", "1");
          customImg.alt = s.agencyName || "Lara Travel";
          slot.appendChild(customImg);
        }
        customImg.onload = () => {
          if (fb) fb.style.display = "none";
          customImg.style.display = "block";
        };
        customImg.onerror = () => {
          customImg.remove();
          if (fb) fb.style.display = "";
        };
        customImg.src = logoSrc;
      } else {
        if (customImg) customImg.remove();
        if (fb) fb.style.display = "";
      }
    });

    let fav = document.querySelector('link[rel="icon"]');
    if (!fav) {
      fav = document.createElement("link");
      fav.rel = "icon";
      document.head.appendChild(fav);
    }
    fav.href = logoSrc || defaultSvgFaviconDataUrl();
  }

  // Client-side Canvas image resizer/compressor
  function compressImageFile(file, { maxWidth = 800, maxHeight = 800, preserveAlpha = false, quality = 0.8 } = {}) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("Файл не выбран"));
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Неподдерживаемый формат изображения"));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth || h > maxHeight) {
            const ratio = Math.min(maxWidth / w, maxHeight / h);
            w = Math.max(1, Math.round(w * ratio));
            h = Math.max(1, Math.round(h * ratio));
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!preserveAlpha) {
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, w, h);
          }
          ctx.drawImage(img, 0, 0, w, h);
          const mime = preserveAlpha ? "image/png" : "image/jpeg";
          const dataUrl = preserveAlpha ? canvas.toDataURL("image/webp", 0.88) : canvas.toDataURL(mime, quality);
          // Fallback to PNG if browser doesn't encode WebP
          const finalUrl = preserveAlpha && !dataUrl.startsWith("data:image/webp")
            ? canvas.toDataURL("image/png")
            : dataUrl;
          resolve(finalUrl);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => syncSegmentedIndicators(document));
  }

  window.LARA_UI = {
    MONTHS_RU,
    WEEKDAYS_RU,
    escapeHtml,
    pad2,
    toIso,
    isoToRuDate,
    ruDateToIso,
    formatPrice,
    showToast,
    syncSegmentedIndicators,
    applyBrandAndAppearance,
    compressImageFile
  };
})();
