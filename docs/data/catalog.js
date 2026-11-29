/**
 * Lara Travel — Static Catalog, Default Settings, RU/KZ/UZ Dictionary & Shared UI Helpers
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
    showLanguageSwitcher: true,
    autoTranslate: true,

    promoBanner: "Шымкент (CIT) и Алматы (ALA) • Все туроператоры РК",
    tagline: "Отдых, который собирается за минуту",
    subtitle: "Выберите услугу или страну — пошаговый мастер соберёт заявку для Лауры с точными параметрами и рассрочкой.",
    hotSectionTitle: "Горящие подборки",
    hotSectionSub: "Актуальные направления из Шымкента и Алматы — нажмите, чтобы уточнить даты и цену",
    installmentsTitle: "Рассрочка Kaspi (12/24 мес.) и Halyk Bank",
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
    hoursNote: "Воскресенье — выходной",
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
    const svcVals = Object.values(base.services);
    if (!svcVals.some(Boolean)) base.services.tours = true;
    if (![3, 4, 6].includes(Number(base.hotToursLimit))) base.hotToursLimit = 4;
    else base.hotToursLimit = Number(base.hotToursLimit);
    base.heroDimming = Math.min(75, Math.max(0, Number(base.heroDimming ?? 30)));
    base.showLanguageSwitcher = base.showLanguageSwitcher !== false;
    base.autoTranslate = base.autoTranslate !== false;
    return base;
  }

  /* ------------------------------------------------------------------------
     Semantic Multilingual Dictionary (RU / KZ / UZ)
     ------------------------------------------------------------------------ */

  const LARA_I18N = {
    ru: {
      htmlLang: "ru",
      navDest: "Направления",
      navHot: "Горящие",
      navContacts: "Контакты",
      themeDay: "День",
      themeNight: "Ночь",
      agencySub: "Шымкент • Менеджер Лаура",
      promoBanner: "Шымкент (CIT) и Алматы (ALA) • Все туроператоры РК",
      tagline: "Отдых, который собирается за минуту",
      subtitle: "Выберите услугу или страну — пошаговый мастер соберёт заявку для Лауры с точными параметрами и рассрочкой.",
      svcTours: "Туры",
      svcToursSub: "Прямые чартеры и регулярные из CIT / ALA",
      svcFlights: "Авиабилеты",
      svcFlightsSub: "Перелёты по миру, багаж и удобные стыковки",
      svcVisas: "Визы",
      svcVisasSub: "Шенген, США, Великобритания, Азия под ключ",
      svcInsurance: "Медстраховка",
      svcInsuranceSub: "Полисы для путешествий, виз и активного отдыха",
      choose: "Выбрать",
      destTitle: "Куда хотите полететь?",
      destHint: "Нажмите на страну — мастер откроется с этим направлением",
      allDirs: (n) => `Все ${n} направлений`,
      collapseDirs: "Свернуть список",
      seasonsSummary: "Зима 2026–2027 • Лето 2027 • Круглый год",
      hotSectionTitle: "Горящие подборки",
      hotSectionSub: "Актуальные направления из Шымкента и Алматы — нажмите, чтобы уточнить даты и цену",
      hotCustomBtn: "Свой подбор тура",
      heroHotJump: "Смотреть горящие туры",
      hotEmptyTitle: "Горящие предложения обновляются",
      hotEmptySub: "Оставьте заявку в мастере — Лаура пришлёт актуальные вылеты на сегодня.",
      priceFrom: (val) => `от ${val}`,
      pricePerLabel: (pp) => (String(pp) === "2" ? "за 2 чел." : "за 1 чел."),
      nightsShort: (n) => `${n} ноч.`,
      bentoSectionSuffix: "в Шымкенте",
      bentoSectionSub: "Рассрочка, проверенные туроператоры РК, офис в БЦ Altura и рейтинг 5.0 в 2GIS",
      instKicker: "Рассрочка без переплаты",
      installmentsTitle: "Рассрочка Kaspi (12/24 мес.) и Halyk Bank",
      installmentsText: "Оформляем пакетные туры в рассрочку онлайн или в офисе за несколько минут — удобно для раннего бронирования и горящих вылетов.",
      kaspiChip: "Kaspi • 12 и 24 мес.",
      halykChip: "Halyk Bank • Рассрочка",
      instCalcBtn: "Рассчитать тур в рассрочку",
      instToast: "Опция рассрочки Kaspi / Halyk уже включена",
      whyPrefix: "Почему",
      whyTitle: "Все туроператоры РК в одном окне",
      advantages: [
        "Сравниваем прямые чартеры и регулярные рейсы из CIT и ALA",
        "Туры, авиабилеты, визы и страховки без лишней беготни",
        "Личное сопровождение Лауры до возвращения домой"
      ],
      contactsKicker: "Контакты и офис",
      contactsTitle: "Ждём вас в офисе или онлайн",
      address: "г. Шымкент, пр. Тауке хана 92, БЦ Altura, 1 этаж, офис 105",
      district: "Аль-Фарабийский район",
      hours: "Пн–Сб 10:00–19:00, перерыв 13:00–14:00",
      hoursNote: "Воскресенье — выходной",
      waCallsLabel: "WhatsApp и звонки",
      twoGisKicker: "Подтверждено в 2GIS",
      twoGisTitle: "Высокий рейтинг клиентов",
      twoGisCounts: (r, rev) => `<strong>${r} оценки</strong> • <strong>${rev} отзывов</strong> в 2GIS`,
      twoGisBtn: "Отзывы и маршрут в 2GIS",
      leaveReqBtn: "Оставить заявку",
      footerCabinet: "Кабинет",
      footerDisclaimer: "Цены на сайте носят ознакомительный характер — точный расчёт на ваши даты уточняйте у менеджера.",
      launcherLaura: "Подобрать с Лаурой",
      launcherMgr: (m) => `Подобрать (${m})`,
      draftLabel: "Черновик",
      draftReset: "Сбросить",
      // Wizard & buttons
      stepOf: (s, t) => `Шаг ${s} из ${t}`,
      back: "Назад",
      next: "Далее",
      copy: "Скопировать заявку",
      copied: "Скопировано ✓",
      sendWaLaura: "Отправить Лауре в WhatsApp",
      sendWaGeneric: "Отправить в WhatsApp",
      insuranceRangeHint: "Выберите дату начала и дату окончания поездки",
      flightRangeHint: "Выберите дату вылета туда и дату возвращения",
      calPickHint: "Выберите дату на календаре",
      calPickedPrefix: "Выбрано",
      calStartPickEnd: (d) => `Начало: ${d} • выберите дату окончания`,
      calSinglePicked: (d) => `Выбранная дата: ${d}`,
      quickDates: ["Ближайшая неделя", "В этом месяце", "Гибкие даты"],
      months: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"],
      weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
      step1CountryQ: "Куда отправимся отдыхать?",
      step1CountrySub: "Выберите страну — сразу покажем курорты и готовые предложения.",
      step1CountryGroup: "Направления из Казахстана",
      changeBtn: "Сменить",
      step1ResortQ: "Выберите курорт или готовый тур",
      resortsLabel: "Курорты",
      anyResort: "Любой курорт",
      matchedTitle: "Подходящие предложения агентства",
      matchedCount: (n) => `${n} ${n === 1 ? "тур" : n < 5 ? "тура" : "туров"}`,
      matchedWaBtn: "Хочу этот тур → WhatsApp",
      matchedAltBtn: "Нужен другой вариант — подобрать индивидуально",
      matchedEmptyTitle: "По этим параметрам подберём актуальные варианты вручную",
      matchedEmptySub: (m) => `Оставьте заявку в мастере — ${m} проверит базы туроператоров РК и пришлёт подборку в WhatsApp.`,
      step2ToursQ: "Откуда вылетаем и какой перелёт?",
      step2ToursSub: "Подберём оптимальные рейсы из Шымкента или Алматы.",
      depCityLabel: "Город вылета",
      flightTypeLabel: "Тип перелёта",
      operatorLabel: "Туроператор РК (необязательно)",
      step3ToursQ: "Даты вылета и длительность",
      nightsLabel: "Количество ночей",
      step4ToursQ: "Кто едет и какой отель ищем?",
      adultsTitle: "Взрослые",
      adultsSub18: "От 18 лет",
      adultsSub12: "От 12 лет",
      childrenTitle: "Дети",
      childrenSub17: "От 0 до 17 лет",
      childrenSub11: "От 0 до 11 лет",
      childLabel: (i) => `Ребёнок ${i}`,
      ageUnit: (a) => `${a} ${a === 1 ? "год" : a >= 2 && a <= 4 ? "года" : "лет"}`,
      starsLabel: "Категория отеля",
      mealLabel: "Питание",
      step5ToursQ: "Подходящие туры и ваши контакты",
      budgetLabel: "Ориентировочный бюджет",
      customBudgetPh: "Или укажите свою сумму (например: 2 500 $)",
      instToggleSub: "Менеджер сразу рассчитает ежемесячный платёж",
      flightsStep1Q: "Маршрут авиаперелёта",
      flightDirLabel: "Направление",
      roundTrip: "Туда и обратно",
      oneWay: "В одну сторону",
      fromLabel: "Откуда",
      toLabel: "Куда",
      toPh: "Город прилёта",
      popularCitiesLabel: "Популярные города прилёта",
      flightsStep2RangeQ: "Даты туда и обратно",
      flightsStep2OneQ: "Дата вылета",
      flightsStep3Q: "Пассажиры и класс перелёта",
      cabinLabel: "Класс обслуживания",
      flightsStep4Q: "Контакты для отправки билетов",
      visasStep1Q: "В какую страну нужна виза?",
      popularDirsLabel: "Популярные направления",
      otherCountryPh: "Или введите другую страну",
      visaPurposeLabel: "Цель поездки",
      visasStep2Q: "Сроки и состав заявителей",
      approxDatesLabel: "Примерные даты поездки",
      applicantsTitle: "Количество заявителей",
      applicantsSub: "Взрослые и дети",
      agesLabel: "Возраст заявителей",
      visasStep3Q: "Контакты для консультации по визе",
      insStep1Q: "Страна и даты полиса",
      insCountryPh: "Укажите страну поездки",
      insStep2Q: "Застрахованные и опции",
      insuredCountTitle: "Количество застрахованных",
      insuredCountSub: "Полис на всю семью или 1 человека",
      insuredAgesLabel: "Возраст застрахованных",
      activeRestTitle: "Активный отдых / спорт",
      activeRestSub: "Горные лыжи, дайвинг, серфинг, экскурсии",
      insStep3Q: "Контакты для оформления полиса",
      contactsGroup: "Ваши контакты",
      firstNameLabel: "Имя *",
      firstNamePh: "Например: Айдана",
      lastNameLabel: "Фамилия",
      optionalPh: "Необязательно",
      phoneLabel: "Телефон / WhatsApp (необязательно)",
      notesLabel: "Пожелания",
      notesPh: "Первая линия, аквапарк, багаж или любые детали...",
      summaryTitle: (m) => `Резюме заявки (${m})`,
      errNameRequired: "Пожалуйста, укажите ваше имя перед отправкой",
      toastWaOpen: "Открываем WhatsApp с готовой заявкой",
      toastCopied: "Заявка скопирована в буфер обмена",
      countries: {}
    },

    kz: {
      htmlLang: "kk",
      navDest: "Бағыттар",
      navHot: "Қызу турлар",
      navContacts: "Байланыс",
      themeDay: "Күн",
      themeNight: "Түн",
      agencySub: "Шымкент • Менеджер Лаура",
      promoBanner: "Шымкент (CIT) және Алматы (ALA) • ҚР барлық туроператорлары",
      tagline: "Бір минутта жиналатын демалыс",
      subtitle: "Қызметті немесе елді таңдаңыз — шебер нақты параметрлері мен бөліп төлеуі бар өтінімді Лаураға дайындайды.",
      svcTours: "Турлар",
      svcToursSub: "CIT / ALA-дан тікелей чартер және тұрақты рейстер",
      svcFlights: "Әуе билеттері",
      svcFlightsSub: "Әлем бойынша ұшулар, жолжүк және ыңғайлы түйісулер",
      svcVisas: "Визалар",
      svcVisasSub: "Шенген, АҚШ, Ұлыбритания, Азия визалары",
      svcInsurance: "Медсақтандыру",
      svcInsuranceSub: "Сапарға, визаға және белсенді демалысқа полис",
      choose: "Таңдау",
      destTitle: "Қай елге ұшқыңыз келеді?",
      destHint: "Елді басыңыз — шебер осы бағытпен ашылады",
      allDirs: (n) => `Барлық ${n} бағыт`,
      collapseDirs: "Тізімді жинау",
      seasonsSummary: "Қыс 2026–2027 • Жаз 2027 • Жыл бойы",
      hotSectionTitle: "Қызу турлар топтамасы",
      hotSectionSub: "Шымкент пен Алматыдан өзекті бағыттар — күндері мен бағасын нақтылау үшін басыңыз",
      hotCustomBtn: "Жеке тур таңдау",
      heroHotJump: "Қызу турларды көру",
      hotEmptyTitle: "Қызу ұсыныстар жаңартылуда",
      hotEmptySub: "Шеберде өтінім қалдырыңыз — Лаура бүгінгі өзекті ұшуларды жібереді.",
      priceFrom: (val) => `${val} бастап`,
      pricePerLabel: (pp) => (String(pp) === "2" ? "2 адамға" : "1 адамға"),
      nightsShort: (n) => `${n} түн`,
      bentoSectionSuffix: "Шымкентте",
      bentoSectionSub: "Бөліп төлеу, ҚР сенімді туроператорлары, Altura БО кеңсесі және 2GIS-те 5.0 рейтингі",
      instKicker: "Артық төлемсіз бөліп төлеу",
      installmentsTitle: "Kaspi (12/24 ай) және Halyk Bank бөліп төлеуі",
      installmentsText: "Пакеттік турларды онлайн немесе кеңседе бірнеше минутта бөліп төлеуге рәсімдейміз.",
      kaspiChip: "Kaspi • 12 және 24 ай",
      halykChip: "Halyk Bank • Бөліп төлеу",
      instCalcBtn: "Бөліп төлеумен есептеу",
      instToast: "Kaspi / Halyk бөліп төлеу опциясы қосылды",
      whyPrefix: "Неліктен",
      whyTitle: "ҚР барлық туроператорлары бір терезеде",
      advantages: [
        "CIT және ALA-дан тікелей чартерлер мен тұрақты рейстерді салыстырамыз",
        "Турлар, әуе билеттері, визалар және сақтандыру бір жерде",
        "Үйге оралғанша Лаураның жеке сүйемелдеуі"
      ],
      contactsKicker: "Байланыс және кеңсе",
      contactsTitle: "Кеңседе немесе онлайн күтеміз",
      address: "Шымкент қ., Тәуке хан даңғылы 92, Altura БО, 1-қабат, 105-офис",
      district: "Әл-Фараби ауданы",
      hours: "Дс–Сб 10:00–19:00, үзіліс 13:00–14:00",
      hoursNote: "Жексенбі — демалыс",
      waCallsLabel: "WhatsApp және қоңыраулар",
      twoGisKicker: "2GIS-те расталған",
      twoGisTitle: "Клиенттердің жоғары бағасы",
      twoGisCounts: (r, rev) => `2GIS-те <strong>${r} баға</strong> • <strong>${rev} пікір</strong>`,
      twoGisBtn: "2GIS-тегі пікірлер мен бағыт",
      leaveReqBtn: "Өтінім қалдыру",
      footerCabinet: "Кабинет",
      footerDisclaimer: "Сайттағы бағалар таныстыру сипатында — нақты есепті менеджерден сұраңыз.",
      launcherLaura: "Лаурамен таңдау",
      launcherMgr: (m) => `Таңдау (${m})`,
      draftLabel: "Жоба",
      draftReset: "Қалпына келтіру",
      // Wizard & buttons
      stepOf: (s, t) => `${s} / ${t} қадам`,
      back: "Артқа",
      next: "Келесі",
      copy: "Өтінімді көшіру",
      copied: "Көшірілді ✓",
      sendWaLaura: "Лаураға WhatsApp-қа жіберу",
      sendWaGeneric: "WhatsApp-қа жіберу",
      insuranceRangeHint: "Сапардың басталу және аяқталу күнін таңдаңыз",
      flightRangeHint: "Ұшу және қайту күнін таңдаңыз",
      calPickHint: "Күнтізбеден күнді таңдаңыз",
      calPickedPrefix: "Таңдалды",
      calStartPickEnd: (d) => `Басталуы: ${d} • аяқталу күнін таңдаңыз`,
      calSinglePicked: (d) => `Таңдалған күн: ${d}`,
      quickDates: ["Жақын аптада", "Осы айда", "Икемді күндер"],
      months: ["Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым", "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан"],
      weekdays: ["Дс", "Сс", "Ср", "Бс", "Жм", "Сб", "Жс"],
      step1CountryQ: "Қай елге демалуға барамыз?",
      step1CountrySub: "Елді таңдаңыз — курорттар мен дайын ұсыныстарды бірден көрсетеміз.",
      step1CountryGroup: "Қазақстаннан бағыттар",
      changeBtn: "Өзгерту",
      step1ResortQ: "Курортты немесе дайын турды таңдаңыз",
      resortsLabel: "Курорттар",
      anyResort: "Кез келген курорт",
      matchedTitle: "Лайықты тур ұсыныстары",
      matchedCount: (n) => `${n} тур`,
      matchedWaBtn: "Осы турды қалаймын → WhatsApp",
      matchedAltBtn: "Басқа нұсқа керек — жеке таңдау",
      matchedEmptyTitle: "Осы параметрлер бойынша нұсқаларды қолмен таңдаймыз",
      matchedEmptySub: (m) => `Өтінім қалдырыңыз — ${m} ҚР туроператорлары базасын тексеріп, WhatsApp-қа жібереді.`,
      step2ToursQ: "Қай қаладан ұшамыз?",
      step2ToursSub: "Шымкент немесе Алматыдан қолайлы рейстерді таңдаймыз.",
      depCityLabel: "Ұшу қаласы",
      flightTypeLabel: "Ұшу түрі",
      operatorLabel: "ҚР туроператоры (міндетті емес)",
      step3ToursQ: "Ұшу күні мен ұзақтығы",
      nightsLabel: "Түн саны",
      step4ToursQ: "Кім барады және қандай қонақүй іздейміз?",
      adultsTitle: "Ересектер",
      adultsSub18: "18 жастан бастап",
      adultsSub12: "12 жастан бастап",
      childrenTitle: "Балалар",
      childrenSub17: "0–17 жас",
      childrenSub11: "0–11 жас",
      childLabel: (i) => `Бала ${i}`,
      ageUnit: (a) => `${a} жас`,
      starsLabel: "Қонақүй санаты",
      mealLabel: "Тамақтану",
      step5ToursQ: "Лайықты турлар және байланыс деректеріңіз",
      budgetLabel: "Болжамды бюджет",
      customBudgetPh: "Немесе өз сомаңызды жазыңыз (мысалы: 2 500 $)",
      instToggleSub: "Менеджер ай сайынғы төлемді бірден есептейді",
      flightsStep1Q: "Әуе бағыты",
      flightDirLabel: "Бағыт",
      roundTrip: "Бару-қайту",
      oneWay: "Бір бағытқа",
      fromLabel: "Қайдан",
      toLabel: "Қайда",
      toPh: "Қону қаласы",
      popularCitiesLabel: "Танымал қалалар",
      flightsStep2RangeQ: "Бару және қайту күндері",
      flightsStep2OneQ: "Ұшу күні",
      flightsStep3Q: "Жолаушылар мен қызмет класы",
      cabinLabel: "Қызмет класы",
      flightsStep4Q: "Билеттерді жіберуге арналған байланыс",
      visasStep1Q: "Қай елге виза қажет?",
      popularDirsLabel: "Танымал бағыттар",
      otherCountryPh: "Немесе басқа елді жазыңыз",
      visaPurposeLabel: "Сапар мақсаты",
      visasStep2Q: "Мерзімі мен өтініш берушілер",
      approxDatesLabel: "Болжамды сапар уақыты",
      applicantsTitle: "Өтініш берушілер саны",
      applicantsSub: "Ересектер мен балалар",
      agesLabel: "Жастары",
      visasStep3Q: "Виза бойынша кеңес алу деректері",
      insStep1Q: "Сапар елі мен полис күндері",
      insCountryPh: "Сапар елін көрсетіңіз",
      insStep2Q: "Сақтандырылушылар мен опциялар",
      insuredCountTitle: "Сақтандырылушылар саны",
      insuredCountSub: "Бүкіл отбасыға немесе 1 адамға полис",
      insuredAgesLabel: "Жастары",
      activeRestTitle: "Белсенді демалыс / спорт",
      activeRestSub: "Тау шаңғысы, дайвинг, серфинг, экскурсиялар",
      insStep3Q: "Полисті рәсімдеу деректері",
      contactsGroup: "Байланыс деректеріңіз",
      firstNameLabel: "Атыңыз *",
      firstNamePh: "Мысалы: Айдана",
      lastNameLabel: "Тегіңіз",
      optionalPh: "Міндетті емес",
      phoneLabel: "Телефон / WhatsApp (міндетті емес)",
      notesLabel: "Тілектеріңіз",
      notesPh: "Бірінші жағалау, аквапарк, жолжүк немесе басқа тілектер...",
      summaryTitle: (m) => `Өтінім түйіндемесі (${m})`,
      errNameRequired: "Жібермес бұрын атыңызды жазыңыз",
      toastWaOpen: "Дайын өтініммен WhatsApp ашылуда",
      toastCopied: "Өтінім алмасу буферіне көшірілді",
      countries: {
        "Турция": "Түркия",
        "Египет": "Мысыр",
        "ОАЭ": "БАӘ",
        "Таиланд": "Таиланд",
        "Вьетнам": "Вьетнам",
        "Китай": "Қытай • Хайнань",
        "Мальдивы": "Мальдив",
        "Грузия": "Грузия",
        "Индия": "Үндістан • Гоа",
        "Шри-Ланка": "Шри-Ланка",
        "Азербайджан": "Әзербайжан",
        "Катар": "Катар • Доха",
        "Индонезия": "Индонезия • Бали",
        "Малайзия": "Малайзия",
        "Сингапур": "Сингапур",
        "Другие направления": "Еуропа және әлем"
      }
    },

    uz: {
      htmlLang: "uz",
      navDest: "Yoʻnalishlar",
      navHot: "Qaynoq turlar",
      navContacts: "Aloqa",
      themeDay: "Kun",
      themeNight: "Tun",
      agencySub: "Chimkent • Menejer Laura",
      promoBanner: "Chimkent (CIT) va Olmaota (ALA) • Barcha turoperatorlar",
      tagline: "Bir daqiqada yigʻiladigan dam olish",
      subtitle: "Xizmat yoki mamlakatni tanlang — bosqichma-bosqich yordamchi Laura uchun aniq soʻrovni tayyorlaydi.",
      svcTours: "Turlar",
      svcToursSub: "CIT / ALA dan toʻgʻridan-toʻgʻri charter va doimiy reyslar",
      svcFlights: "Aviachiptalar",
      svcFlightsSub: "Dunyo boʻylab parvozlar, yuk va qulay ulanishlar",
      svcVisas: "Vizalar",
      svcVisasSub: "Shengen, AQSh, Buyuk Britaniya, Osiyo vizalari",
      svcInsurance: "Tibbiy sugʻurta",
      svcInsuranceSub: "Sayohat, viza va faol dam olish uchun polislar",
      choose: "Tanlash",
      destTitle: "Qayerga uchmoqchisiz?",
      destHint: "Mamlakatni bosing — usta shu yoʻnalish bilan ochiladi",
      allDirs: (n) => `Barcha ${n} yoʻnalish`,
      collapseDirs: "Roʻyxatni yopish",
      seasonsSummary: "Qish 2026–2027 • Yoz 2027 • Yil davomida",
      hotSectionTitle: "Qaynoq turlar toʻplami",
      hotSectionSub: "Chimkent va Olmaotadan dolzarb yoʻnalishlar — sana va narxni aniqlash uchun bosing",
      hotCustomBtn: "Shaxsiy tur tanlash",
      heroHotJump: "Qaynoq turlarni koʻrish",
      hotEmptyTitle: "Qaynoq takliflar yangilanmoqda",
      hotEmptySub: "Soʻrov qoldiring — Laura bugungi dolzarb reyslarni yuboradi.",
      priceFrom: (val) => `${val} dan`,
      pricePerLabel: (pp) => (String(pp) === "2" ? "2 kishiga" : "1 kishiga"),
      nightsShort: (n) => `${n} kecha`,
      bentoSectionSuffix: "Chimkentda",
      bentoSectionSub: "Boʻlib toʻlash, ishonchli turoperatorlar, Altura BM ofisi va 2GISʼda 5.0 reyting",
      instKicker: "Ortiqcha toʻlovsiz boʻlib toʻlash",
      installmentsTitle: "Kaspi (12/24 oy) va Halyk Bank boʻlib toʻlash",
      installmentsText: "Paketli turlarni onlayn yoki ofisda bir necha daqiqada boʻlib toʻlashga rasmiylashtiramiz.",
      kaspiChip: "Kaspi • 12 va 24 oy",
      halykChip: "Halyk Bank • Boʻlib toʻlash",
      instCalcBtn: "Boʻlib toʻlashga hisoblash",
      instToast: "Kaspi / Halyk boʻlib toʻlash opsiyasi yoqildi",
      whyPrefix: "Nega aynan",
      whyTitle: "Barcha turoperatorlar bitta oynada",
      advantages: [
        "CIT va ALA dan toʻgʻridan-toʻgʻri charter va doimiy reyslarni solishtiramiz",
        "Turlar, aviachiptalar, vizalar va sugʻurta ortiqcha ovoragarchiliksiz",
        "Uyga qaytgunga qadar Lauraning shaxsiy hamrohligi"
      ],
      contactsKicker: "Aloqa va ofis",
      contactsTitle: "Sizni ofisda yoki onlayn kutamiz",
      address: "Chimkent sh., Tavke xon shoh koʻchasi 92, Altura BM, 1-qavat, 105-ofis",
      district: "Al-Farobiy tumani",
      hours: "Du–Sha 10:00–19:00, tanaffus 13:00–14:00",
      hoursNote: "Yakshanba — dam olish kuni",
      waCallsLabel: "WhatsApp va qoʻngʻiroqlar",
      twoGisKicker: "2GISʼda tasdiqlangan",
      twoGisTitle: "Mijozlarning yuqori bahosi",
      twoGisCounts: (r, rev) => `2GISʼda <strong>${r} baho</strong> • <strong>${rev} sharh</strong>`,
      twoGisBtn: "2GISʼda sharhlar va yoʻnalish",
      leaveReqBtn: "Soʻrov qoldirish",
      footerCabinet: "Kabinet",
      footerDisclaimer: "Saytdagi narxlar tanishtiruv xarakteriga ega — aniq hisobni menejerdan aniqlashtiring.",
      launcherLaura: "Laura bilan tanlash",
      launcherMgr: (m) => `Tanlash (${m})`,
      draftLabel: "Qoralama",
      draftReset: "Tiklash",
      // Wizard & buttons
      stepOf: (s, t) => `${s} / ${t} qadam`,
      back: "Orqaga",
      next: "Keyingi",
      copy: "Soʻrovni nusxalash",
      copied: "Nusxalandi ✓",
      sendWaLaura: "Lauraʼga WhatsAppʼda yuborish",
      sendWaGeneric: "WhatsAppʼda yuborish",
      insuranceRangeHint: "Safar boshlanish va tugash sanasini tanlang",
      flightRangeHint: "Ketish va qaytish sanasini tanlang",
      calPickHint: "Taqvimdan sanani tanlang",
      calPickedPrefix: "Tanlandi",
      calStartPickEnd: (d) => `Boshlanishi: ${d} • tugash sanasini tanlang`,
      calSinglePicked: (d) => `Tanlangan sana: ${d}`,
      quickDates: ["Yaqin haftada", "Shu oyda", "Moslashuvchan sanalar"],
      months: ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"],
      weekdays: ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"],
      step1CountryQ: "Qayerga dam olishga boramiz?",
      step1CountrySub: "Mamlakatni tanlang — kurortlar va tayyor takliflarni darhol koʻrsatamiz.",
      step1CountryGroup: "Qozogʻistondan yoʻnalishlar",
      changeBtn: "Oʻzgartirish",
      step1ResortQ: "Kurortni yoki tayyor turni tanlang",
      resortsLabel: "Kurortlar",
      anyResort: "Istalgan kurort",
      matchedTitle: "Mos tur takliflari",
      matchedCount: (n) => `${n} ta tur`,
      matchedWaBtn: "Shu turni xohlayman → WhatsApp",
      matchedAltBtn: "Boshqa variant kerak — shaxsiy tanlash",
      matchedEmptyTitle: "Shu parametrlar boʻyicha variantlarni qoʻlda tanlaymiz",
      matchedEmptySub: (m) => `Soʻrov qoldiring — ${m} turoperatorlar bazasini tekshirib, WhatsAppʼga yuboradi.`,
      step2ToursQ: "Qayerdan uchamiz va qanday parvoz?",
      step2ToursSub: "Chimkent yoki Olmaotadan qulay reyslarni tanlaymiz.",
      depCityLabel: "Uchish shahri",
      flightTypeLabel: "Parvoz turi",
      operatorLabel: "Turoperator (ixtiyoriy)",
      step3ToursQ: "Uchish sanasi va davomiyligi",
      nightsLabel: "Kechalar soni",
      step4ToursQ: "Kim boradi va qanday mehmonxona?",
      adultsTitle: "Kattalar",
      adultsSub18: "18 yoshdan",
      adultsSub12: "12 yoshdan",
      childrenTitle: "Bolalar",
      childrenSub17: "0–17 yosh",
      childrenSub11: "0–11 yosh",
      childLabel: (i) => `Bola ${i}`,
      ageUnit: (a) => `${a} yosh`,
      starsLabel: "Mehmonxona toifasi",
      mealLabel: "Ovqatlanish",
      step5ToursQ: "Mos turlar va aloqa maʼlumotlaringiz",
      budgetLabel: "Taxminiy byudjet",
      customBudgetPh: "Yoki oʻz summangizni kiriting (masalan: 2 500 $)",
      instToggleSub: "Menejer oylik toʻlovni darhol hisoblab beradi",
      flightsStep1Q: "Parvoz yoʻnalishi",
      flightDirLabel: "Yoʻnalish",
      roundTrip: "Borish va qaytish",
      oneWay: "Bir tomonga",
      fromLabel: "Qayerdan",
      toLabel: "Qayerga",
      toPh: "Qoʻnish shahri",
      popularCitiesLabel: "Mashhur shaharlar",
      flightsStep2RangeQ: "Borish va qaytish sanalari",
      flightsStep2OneQ: "Uchish sanasi",
      flightsStep3Q: "Yoʻlovchilar va xizmat klassi",
      cabinLabel: "Xizmat klassi",
      flightsStep4Q: "Chiptalarni yuborish uchun aloqa",
      visasStep1Q: "Qaysi davlatga viza kerak?",
      popularDirsLabel: "Mashhur yoʻnalishlar",
      otherCountryPh: "Yoki boshqa davlatni kiriting",
      visaPurposeLabel: "Safar maqsadi",
      visasStep2Q: "Muddatlar va ariza beruvchilar",
      approxDatesLabel: "Taxminiy safar sanalari",
      applicantsTitle: "Ariza beruvchilar soni",
      applicantsSub: "Kattalar va bolalar",
      agesLabel: "Yoshlari",
      visasStep3Q: "Viza maslahati uchun aloqa",
      insStep1Q: "Safar davlati va polis sanalari",
      insCountryPh: "Safar davlatini kiriting",
      insStep2Q: "Sugʻurtalanuvchilar va opsiyalar",
      insuredCountTitle: "Sugʻurtalanuvchilar soni",
      insuredCountSub: "Butun oila yoki 1 kishi uchun polis",
      insuredAgesLabel: "Yoshlari",
      activeRestTitle: "Faol dam olish / sport",
      activeRestSub: "Changʻi, dayving, serfing, ekskursiyalar",
      insStep3Q: "Polisni rasmiylashtirish uchun aloqa",
      contactsGroup: "Aloqa maʼlumotlaringiz",
      firstNameLabel: "Ismingiz *",
      firstNamePh: "Masalan: Aydana",
      lastNameLabel: "Familiyangiz",
      optionalPh: "Ixtiyoriy",
      phoneLabel: "Telefon / WhatsApp (ixtiyoriy)",
      notesLabel: "Istaklaringiz",
      notesPh: "Birinchi qirgʻoq, akvapark, yuk yoki boshqa tafsilotlar...",
      summaryTitle: (m) => `Soʻrov xulosasi (${m})`,
      errNameRequired: "Yuborishdan oldin ismingizni kiriting",
      toastWaOpen: "Tayyor soʻrov bilan WhatsApp ochilmoqda",
      toastCopied: "Soʻrov buferga nusxalandi",
      countries: {
        "Турция": "Turkiya",
        "Египет": "Misr",
        "ОАЭ": "BAA",
        "Таиланд": "Tailand",
        "Вьетнам": "Vyetnam",
        "Китай": "Xitoy • Xaynan",
        "Мальдивы": "Maldiv",
        "Грузия": "Gruziya",
        "Индия": "Hindiston • Goa",
        "Шри-Ланка": "Shri-Lanka",
        "Азербайджан": "Ozarbayjon",
        "Катар": "Qatar • Doha",
        "Индонезия": "Indoneziya • Bali",
        "Малайзия": "Malayziya",
        "Сингапур": "Singapur",
        "Другие направления": "Yevropa va dunyo"
      }
    }
  };

  window.LARA_I18N = LARA_I18N;

  /* ------------------------------------------------------------------------
     Pre-Translated Terms Dictionary (Resorts, Tags, Flights, Badges, Options)
     Always used first for KZ / UZ — zero network requests for standard UI.
     ------------------------------------------------------------------------ */

  const LARA_TERMS = {
    kz: {
      // Resorts (all destinations)
      "Любой курорт": "Кез келген курорт",
      "Анталья": "Анталия",
      "Кемер": "Кемер",
      "Белек": "Белек",
      "Бодрум": "Бодрум",
      "Аланья": "Аланья",
      "Шарм-эль-Шейх": "Шарм-эш-Шейх",
      "Хургада": "Хургада",
      "Дубай": "Дубай",
      "Абу-Даби": "Абу-Даби",
      "Шарджа": "Шарджа",
      "Рас-эль-Хайма": "Рас-әл-Хайма",
      "Пхукет": "Пхукет",
      "Паттайя": "Паттайя",
      "Фукуок": "Фукуок",
      "Нячанг": "Нячанг",
      "Хайнань": "Хайнань",
      "Санья": "Санья",
      "Мале / атоллы": "Мале / атолдар",
      "Батуми": "Батуми",
      "Тбилиси": "Тбилиси",
      "Гоа": "Гоа",
      "Бентота": "Бентота",
      "Унаватуна": "Унаватуна",
      "Хиккадува": "Хиккадува",
      "Баку": "Баку",
      "Доха": "Доха",
      "Бали": "Бали",
      "Куала-Лумпур": "Куала-Лумпур",
      "Лангкави": "Лангкави",
      "Сингапур": "Сингапур",
      "Европа / индивидуальный подбор": "Еуропа / жеке іріктеу",
      // Destination tags
      "Лето 2027": "Жаз 2027",
      "Зима 2026–2027": "Қыс 2026–2027",
      "Круглый год": "Жыл бойы",
      "Зима и круглый год": "Қыс және жыл бойы",
      "Море и горы": "Теңіз және таулар",
      "Чартер": "Чартер",
      "Прямой": "Тікелей",
      "Стыковка": "Ауыстырып отыру",
      "Комби": "Комби",
      "Сити-тур": "Сити-тур",
      "Залив": "Шығанақ",
      "Индивидуальный подбор": "Жеке іріктеу",
      // Departure cities & flight types
      "Шымкент (CIT)": "Шымкент (CIT)",
      "Алматы (ALA)": "Алматы (ALA)",
      "Шымкент": "Шымкент",
      "Алматы": "Алматы",
      "Любой": "Кез келген",
      "Прямой чартер": "Тікелей чартер",
      "Прямой регулярный": "Тікелей тұрақты рейс",
      "Стыковочный перелёт": "Ауыстырып отыратын рейс",
      "Другие туроператоры РК": "ҚР басқа туроператорлары",
      // Promo badges
      "Хит": "Хит",
      "Акция": "Акция",
      "Горящий": "Қызу",
      "Рассрочка 0%": "Бөліп төлеу 0%",
      // Hotel, meal, nights & budget options
      "Не важно": "Маңызды емес",
      "Любое": "Кез келген",
      "RO (без питания)": "RO (тамақсыз)",
      "BB (завтраки)": "BB (таңғы ас)",
      "HB (завтрак+ужин)": "HB (таңғы + кешкі ас)",
      "FB (полный пансион)": "FB (толық пансион)",
      "AI (всё включено)": "AI (бәрі қосылған)",
      "UAI (ультра всё включено)": "UAI (ультра бәрі қосылған)",
      "До 500 000 ₸": "500 000 ₸ дейін",
      "500–900 тыс. ₸": "500–900 мың ₸",
      "900 тыс.–1.5 млн ₸": "900 мың–1.5 млн ₸",
      "1.5 млн+ ₸": "1.5 млн+ ₸",
      "Уточним в чате": "Чатта нақтылаймыз",
      // Flights
      "Эконом": "Эконом",
      "Комфорт": "Комфорт",
      "Бизнес": "Бизнес",
      "Стамбул": "Стамбул",
      "Астана": "Астана",
      // Visas & insurance
      "Шенген (Европа)": "Шенген (Еуропа)",
      "США": "АҚШ",
      "Великобритания": "Ұлыбритания",
      "Канада": "Канада",
      "Япония": "Жапония",
      "Китай": "Қытай",
      "Индия": "Үндістан",
      "Туризм": "Туризм",
      "Гостевая": "Қонақтық",
      "В ближайшие 1–2 месяца": "Жақын 1–2 айда",
      "Через 3–6 месяцев": "3–6 айдан кейін",
      "Срочная подача": "Шұғыл тапсыру",
      "Пока уточняем": "Әзірге нақтылаудамыз",
      "Шенген / Европа": "Шенген / Еуропа",
      "Весь мир": "Бүкіл әлем"
    },
    uz: {
      "Любой курорт": "Istalgan kurort",
      "Анталья": "Antaliya",
      "Кемер": "Kemer",
      "Белек": "Belek",
      "Бодрум": "Bodrum",
      "Аланья": "Alanya",
      "Шарм-эль-Шейх": "Sharm-ash-Shayx",
      "Хургада": "Hurgada",
      "Дубай": "Dubay",
      "Абу-Даби": "Abu-Dabi",
      "Шарджа": "Shorja",
      "Рас-эль-Хайма": "Ras-al-Xayma",
      "Пхукет": "Phuket",
      "Паттайя": "Pattayya",
      "Фукуок": "Fukuok",
      "Нячанг": "Nyachang",
      "Хайнань": "Xaynan",
      "Санья": "Sanya",
      "Мале / атоллы": "Male / atollar",
      "Батуми": "Batumi",
      "Тбилиси": "Tbilisi",
      "Гоа": "Goa",
      "Бентота": "Bentota",
      "Унаватуна": "Unavatuna",
      "Хиккадува": "Xikkaduva",
      "Баку": "Boku",
      "Доха": "Doha",
      "Бали": "Bali",
      "Куала-Лумпур": "Kuala-Lumpur",
      "Лангкави": "Langkavi",
      "Сингапур": "Singapur",
      "Европа / индивидуальный подбор": "Yevropa / individual tanlov",
      "Лето 2027": "Yoz 2027",
      "Зима 2026–2027": "Qish 2026–2027",
      "Круглый год": "Yil boʻyi",
      "Зима и круглый год": "Qish va yil boʻyi",
      "Море и горы": "Dengiz va togʻlar",
      "Чартер": "Charter",
      "Прямой": "Toʻgʻridan-toʻgʻri",
      "Стыковка": "Ulanish",
      "Комби": "Kombi",
      "Сити-тур": "Siti-tur",
      "Залив": "Qoʻltiq",
      "Индивидуальный подбор": "Individual tanlov",
      "Шымкент (CIT)": "Chimkent (CIT)",
      "Алматы (ALA)": "Olmaota (ALA)",
      "Шымкент": "Chimkent",
      "Алматы": "Olmaota",
      "Любой": "Istalgan",
      "Прямой чартер": "Toʻgʻridan-toʻgʻri charter",
      "Прямой регулярный": "Toʻgʻridan-toʻgʻri muntazam reys",
      "Стыковочный перелёт": "Ulanishli parvoz",
      "Другие туроператоры РК": "QR boshqa turoperatorlari",
      "Хит": "Xit",
      "Акция": "Aksiya",
      "Горящий": "Qaynoq",
      "Рассрочка 0%": "Muddatli toʻlov 0%",
      "Не важно": "Muhim emas",
      "Любое": "Istalgan",
      "RO (без питания)": "RO (ovqatsiz)",
      "BB (завтраки)": "BB (nonushta)",
      "HB (завтрак+ужин)": "HB (nonushta + kechki ovqat)",
      "FB (полный пансион)": "FB (toʻliq pansion)",
      "AI (всё включено)": "AI (hammasi kiritilgan)",
      "UAI (ультра всё включено)": "UAI (ultra hammasi kiritilgan)",
      "До 500 000 ₸": "500 000 ₸ gacha",
      "500–900 тыс. ₸": "500–900 ming ₸",
      "900 тыс.–1.5 млн ₸": "900 ming–1.5 mln ₸",
      "1.5 млн+ ₸": "1.5 mln+ ₸",
      "Уточним в чате": "Chatda aniqlaymiz",
      "Эконом": "Ekonom",
      "Комфорт": "Komfort",
      "Бизнес": "Biznes",
      "Стамбул": "Istanbul",
      "Астана": "Astana",
      "Шенген (Европа)": "Shengen (Yevropa)",
      "США": "AQSH",
      "Великобритания": "Buyuk Britaniya",
      "Канада": "Kanada",
      "Япония": "Yaponiya",
      "Китай": "Xitoy",
      "Индия": "Hindiston",
      "Туризм": "Turizm",
      "Гостевая": "Mehmon",
      "В ближайшие 1–2 месяца": "Yaqin 1–2 oy ichida",
      "Через 3–6 месяцев": "3–6 oydan keyin",
      "Срочная подача": "Shoshilinch topshirish",
      "Пока уточняем": "Hozircha aniqlanmoqda",
      "Шенген / Европа": "Shengen / Yevropa",
      "Весь мир": "Butun dunyo"
    }
  };

  const NIGHTS_WORD = { kz: "түн", uz: "kecha" };

  // Synchronous dictionary lookup: exact term → country map → "N ночей" → " • " parts.
  // Returns null when the dictionary has no entry (identity entries like "Акция" still count as found).
  function lookupTerm(lang, ruText) {
    if (ruText === undefined || ruText === null || lang === "ru") return null;
    const src = String(ruText).trim();
    if (!src) return null;
    const terms = LARA_TERMS[lang];
    if (!terms) return null;
    if (Object.prototype.hasOwnProperty.call(terms, src)) return terms[src];
    const dictCountries = LARA_I18N[lang] && LARA_I18N[lang].countries;
    if (dictCountries && dictCountries[src]) return dictCountries[src];
    const nights = src.match(/^(\d[\d–+-]*)\s+ноч(?:ей|и|ь)$/);
    if (nights) return `${nights[1]} ${NIGHTS_WORD[lang]}`;
    if (src.includes(" • ")) {
      const parts = src.split(" • ").map((part) => lookupTerm(lang, part));
      if (parts.some((p) => p !== null)) {
        return src.split(" • ").map((part, i) => (parts[i] !== null ? parts[i] : part)).join(" • ");
      }
    }
    return null;
  }

  function translateTerm(lang, ruText) {
    const hit = lookupTerm(lang, ruText);
    return hit !== null ? hit : ruText;
  }

  /* ------------------------------------------------------------------------
     Safe RU → KZ / UZ Auto-Translator for Custom Cabinet Texts
     - localStorage cache keyed by language + source string
     - Protects prices, currencies, IATA codes, Latin brand / hotel names
     - Strict UTF-8 decoding, rejects U+FFFD / empty / mangled placeholders
     - Any error or timeout → original Russian text is kept
     ------------------------------------------------------------------------ */

  const TR_CACHE_PREFIX = "lara_tr_v1|";
  const TR_API_LANG = { kz: "kk", uz: "uz" };
  const TR_TIMEOUT_MS = 4500;
  const TR_MAX_CHUNK = 420;
  const TR_MAX_PARALLEL = 2;
  const CYRILLIC_RE = /[А-Яа-яЁё]/;
  // Numbers with currency/units, stars, currency symbols, Latin words (brands, hotels, CIT/ALA, AI/UAI)
  const PROTECT_RE =
    /\d[\d\s.,–-]*\s?(?:₸|\$|€|тг\.?|тенге|млн|тыс\.?|%|\*)?(?:\s?DeLuxe)?|[₸$€]|[A-Za-z][A-Za-z0-9&'’.\-]*(?:\s+[A-Z0-9][A-Za-z0-9&'’.\-]*)*/g;

  function protectTokens(text) {
    const tokens = [];
    const masked = text.replace(PROTECT_RE, (m) => {
      const lead = m.match(/^\s*/)[0];
      const trail = m.match(/\s*$/)[0];
      const core = m.trim();
      if (!core) return m;
      tokens.push(core);
      return `${lead}⟦${tokens.length - 1}⟧${trail}`;
    });
    return { masked, tokens };
  }

  function restoreTokens(text, tokens) {
    let out = text;
    for (let i = 0; i < tokens.length; i += 1) {
      const re = new RegExp(`⟦\\s*${i}\\s*⟧`, "g");
      const hits = out.match(re);
      if (!hits || hits.length !== 1) return null;
      out = out.replace(re, tokens[i]);
    }
    if (/[⟦⟧]/.test(out)) return null;
    return out;
  }

  function decodeBasicEntities(str) {
    return String(str)
      .replace(/&#39;|&#x27;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  }

  function isSafeTranslation(src, out) {
    if (typeof out !== "string") return false;
    const trimmed = out.trim();
    if (!trimmed) return false;
    if (trimmed.includes("\uFFFD")) return false;
    if (/MYMEMORY|QUERY LENGTH|INVALID|PLEASE SELECT/i.test(trimmed)) return false;
    if (/<[a-z/][^>]*>/i.test(trimmed)) return false;
    const ratio = trimmed.length / Math.max(1, src.length);
    return ratio > 0.3 && ratio < 3.2;
  }

  function splitChunks(text) {
    if (text.length <= TR_MAX_CHUNK) return [text];
    const sentences = (text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]).map((s) => s.trim()).filter(Boolean);
    const chunks = [];
    let cur = "";
    sentences.forEach((s) => {
      if ((cur + " " + s).trim().length > TR_MAX_CHUNK && cur) {
        chunks.push(cur.trim());
        cur = s;
      } else {
        cur = `${cur} ${s}`;
      }
    });
    if (cur.trim()) chunks.push(cur.trim());
    return chunks.every((c) => c.length <= TR_MAX_CHUNK) ? chunks : null;
  }

  async function fetchChunkTranslation(chunk, apiLang) {
    const { masked, tokens } = protectTokens(chunk);
    if (!CYRILLIC_RE.test(masked)) return chunk;
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), TR_TIMEOUT_MS) : null;
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(masked)}&langpair=ru|${apiLang}`;
      const res = await fetch(url, { signal: controller ? controller.signal : undefined, cache: "force-cache" });
      if (!res.ok) return null;
      const buf = await res.arrayBuffer();
      // Strict UTF-8: throws on malformed byte sequences ("кракозябры")
      const rawText = new TextDecoder("utf-8", { fatal: true }).decode(buf);
      const json = JSON.parse(rawText);
      if (!json || Number(json.responseStatus) !== 200 || !json.responseData) return null;
      const translated = decodeBasicEntities(json.responseData.translatedText || "");
      if (!isSafeTranslation(masked, translated)) return null;
      const restored = restoreTokens(translated, tokens);
      if (!restored || !isSafeTranslation(chunk, restored)) return null;
      return restored;
    } catch (err) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function createAutoTranslator({ onUpdate } = {}) {
    const memory = new Map();
    const pending = new Set();
    const failed = new Set();
    const queue = [];
    let active = 0;

    const cacheKey = (lang, src) => `${TR_CACHE_PREFIX}${lang}|${src}`;

    function readCache(lang, src) {
      const key = cacheKey(lang, src);
      if (memory.has(key)) return memory.get(key);
      try {
        const val = window.localStorage.getItem(key);
        if (val && isSafeTranslation(src, val)) {
          memory.set(key, val);
          return val;
        }
      } catch (e) {}
      return null;
    }

    function writeCache(lang, src, val) {
      const key = cacheKey(lang, src);
      memory.set(key, val);
      try {
        window.localStorage.setItem(key, val);
      } catch (e) {}
    }

    function pump() {
      while (active < TR_MAX_PARALLEL && queue.length) {
        const { lang, src } = queue.shift();
        active += 1;
        runJob(lang, src).finally(() => {
          active -= 1;
          pump();
        });
      }
    }

    async function runJob(lang, src) {
      const key = cacheKey(lang, src);
      const chunks = splitChunks(src);
      let result = null;
      if (chunks) {
        const parts = [];
        for (const chunk of chunks) {
          const part = await fetchChunkTranslation(chunk, TR_API_LANG[lang]);
          if (part === null) {
            parts.length = 0;
            break;
          }
          parts.push(part);
        }
        if (parts.length === chunks.length) result = parts.join(" ");
      }
      pending.delete(key);
      if (result && isSafeTranslation(src, result)) {
        writeCache(lang, src, result);
        if (typeof onUpdate === "function") onUpdate(lang, src, result);
      } else {
        failed.add(key);
      }
    }

    // Synchronous: returns cached translation or original text and schedules a background request
    function translate(lang, text) {
      if (lang === "ru" || !TR_API_LANG[lang] || text === undefined || text === null) return text;
      const src = String(text).trim();
      if (!src || !CYRILLIC_RE.test(src)) return text;
      const cached = readCache(lang, src);
      if (cached) return cached;
      const key = cacheKey(lang, src);
      if (!pending.has(key) && !failed.has(key) && typeof fetch === "function") {
        pending.add(key);
        queue.push({ lang, src });
        pump();
      }
      return text;
    }

    return { translate, readCache };
  }

  window.LARA_TERMS = LARA_TERMS;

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

  function isTourExpired(tour) {
    if (!tour || !tour.dateFrom) return false;
    const raw = String(tour.dateFrom).trim();
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : ruDateToIso(raw);
    if (!iso) return false;
    const [y, m, d] = iso.split("-").map(Number);
    if (!y || !m || !d) return false;
    const depDate = new Date(y, m - 1, d);
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return depDate < todayStart;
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

  // 2D-aware sliding indicator (supports both single-row and wrapped multi-row segmented controls)
  function syncSegmentedIndicators(scope = document) {
    const groups = scope && scope.querySelectorAll ? scope.querySelectorAll(".ios-segmented") : [];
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
      const h = activeBtn.offsetHeight;
      const x = activeBtn.offsetLeft;
      const y = activeBtn.offsetTop;
      if (w > 0 && h > 0) {
        group.classList.add("has-indicator");
        ind.style.width = `${w}px`;
        ind.style.height = `${h}px`;
        ind.style.top = "0";
        ind.style.bottom = "auto";
        ind.style.transform = `translate(${x}px, ${y}px)`;
        ind.style.opacity = "1";
      }
    });
  }

  function initHeaderScroll() {
    const headers = document.querySelectorAll(".floating-header");
    if (!headers.length) return;
    const sync = () => {
      const scrolled = window.scrollY > 8;
      headers.forEach((h) => h.classList.toggle("is-scrolled", scrolled));
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
  }

  function defaultSvgFaviconDataUrl() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#fff"/><circle cx="60" cy="60" r="53" fill="none" stroke="#00A8B5" stroke-width="8"/><text x="60" y="72" text-anchor="middle" fill="#F7941D" font-family="Georgia,serif" font-weight="700" font-size="42">L</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }

  function applyBrandAndAppearance(settings) {
    const s = settings || DEFAULT_SETTINGS;
    const root = document.documentElement;

    const preset = ACCENT_PRESETS[s.accentPreset] || ACCENT_PRESETS.lara;
    root.style.setProperty("--brand-orange", preset.orange);
    root.style.setProperty("--brand-teal", preset.teal);
    root.style.setProperty("--brand-teal-deep", preset.tealDeep);
    root.style.setProperty("--brand-navy", preset.navy);
    root.style.setProperty("--brand-gradient", preset.gradient);
    root.style.setProperty("--brand-gradient-subtle", preset.gradientSubtle);
    root.style.setProperty("--orb-orange", preset.orbA);
    root.style.setProperty("--orb-teal", preset.orbB);

    const orbs = document.querySelector(".ambient-orbs");
    if (orbs) orbs.style.display = s.ambientOrbs === false ? "none" : "";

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
          const dataUrl = preserveAlpha ? canvas.toDataURL("image/webp", 0.88) : canvas.toDataURL("image/jpeg", quality);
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
    MONTHS_RU: LARA_I18N.ru.months,
    WEEKDAYS_RU: LARA_I18N.ru.weekdays,
    escapeHtml,
    pad2,
    toIso,
    isoToRuDate,
    ruDateToIso,
    isTourExpired,
    translateTerm,
    lookupTerm,
    createAutoTranslator,
    formatPrice,
    showToast,
    syncSegmentedIndicators,
    initHeaderScroll,
    applyBrandAndAppearance,
    compressImageFile
  };
})();
