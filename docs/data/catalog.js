/**
 * Lara Travel — Data-Driven Tour & Direction Catalog
 *
 * How to maintain this file:
 * - Update departure cities, Kazakhstan tour operators, seasons, flight types,
 *   local visuals, indicative offers, or active departure windows directly here —
 *   no HTML or CSS edits required.
 * - Local images live in `docs/assets/`:
 *     - hero-backdrop.jpg
 *     - cat-beach.jpg, cat-city.jpg, cat-tropical.jpg, cat-mountains.jpg, cat-family.jpg
 * - To connect an official Tourvisor search module later, set `tourvisor.moduleId`
 *   to your numeric module ID (e.g. "123456") — it will mount automatically.
 * - To hide a closed seasonal charter without deleting it, set `active: false`.
 */

window.LARA_CATALOG = {
  agency: {
    name: "Lara Travel",
    manager: "Лаура",
    city: "Шымкент",
    whatsappNumber: "77755414448",
    phoneDisplay: "+7 775 541 44 48",
    phoneAlt: "8 775 541 44 48",
    email: "Laratravel@mail.ru",
    address: "г. Шымкент, проспект Тауке хана 92, БЦ Altura, 1 этаж, офис 105",
    twoGisUrl: "https://2gis.kz/shymkent/firm/70000001079852648?m=69.610802%2C42.315005%2F16",
    // Place your circular logo at docs/assets/logo.jpg and set customLogoPath: "assets/logo.jpg"
    customLogoPath: ""
  },

  tourvisor: {
    // Optional official Tourvisor module ID from your cabinet (e.g. "998123").
    // Leave empty to use the native interactive search + direct Tourvisor launcher.
    moduleId: "",
    searchUrl: "https://tourvisor.ru/search.php"
  },

  themeVisuals: {
    hero: {
      image: "assets/hero-backdrop.jpg",
      fallbackGradient: "linear-gradient(135deg, #0B3B52 0%, #00A8B5 55%, #F7941D 100%)"
    },
    family: {
      image: "assets/cat-family.jpg",
      fallbackImage: "assets/theme-beach.svg",
      fallbackGradient: "linear-gradient(135deg, #0B3B52 0%, #00A8B5 52%, #F7941D 100%)"
    },
    beach: {
      image: "assets/cat-beach.jpg",
      fallbackImage: "assets/theme-beach.svg",
      fallbackGradient: "linear-gradient(135deg, #0B3B52 0%, #00A8B5 55%, #F7941D 100%)"
    },
    city: {
      image: "assets/cat-city.jpg",
      fallbackImage: "assets/theme-city.svg",
      fallbackGradient: "linear-gradient(135deg, #071E2E 0%, #0E4A63 55%, #F7941D 100%)"
    },
    tropical: {
      image: "assets/cat-tropical.jpg",
      fallbackImage: "assets/theme-tropical.svg",
      fallbackGradient: "linear-gradient(135deg, #008996 0%, #38C6D0 60%, #F9B233 100%)"
    },
    mountains: {
      image: "assets/cat-mountains.jpg",
      fallbackImage: "assets/theme-mountains.svg",
      fallbackGradient: "linear-gradient(135deg, #0B3B52 0%, #227A8E 58%, #F7B766 100%)"
    }
  },

  departureCities: [
    {
      id: "CIT",
      name: "Шымкент (CIT)",
      shortName: "Шымкент",
      iata: "CIT"
    },
    {
      id: "ALA",
      name: "Алматы (ALA)",
      shortName: "Алматы",
      iata: "ALA"
    }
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
    {
      id: "winter-2026-2027",
      label: "Зимний сезон 2026–2027",
      shortLabel: "Зима 2026–2027"
    },
    {
      id: "summer-2027",
      label: "Летний сезон 2027",
      shortLabel: "Лето 2027"
    },
    {
      id: "year-round",
      label: "Круглогодичные направления",
      shortLabel: "Круглый год"
    }
  ],

  flightTypes: [
    {
      id: "direct-charter",
      label: "Прямой чартер",
      shortLabel: "Прямой чартер",
      badgeClass: "badge-charter"
    },
    {
      id: "direct-regular",
      label: "Прямой регулярный",
      shortLabel: "Прямой регулярный",
      badgeClass: "badge-regular"
    },
    {
      id: "connecting",
      label: "Стыковочный перелёт",
      shortLabel: "Стыковочный",
      badgeClass: "badge-connecting"
    }
  ],

  destinations: [
    {
      id: "turkey",
      country: "Турция",
      region: "Средиземное и Эгейское море",
      theme: "family",
      image: "assets/cat-family.jpg",
      imageAlt: "Семейные отели и пляжные курорты Турции",
      resorts: ["Анталья", "Кемер", "Бодрум", "Белек", "Аланья"],
      visaInfo: "Без визы до 90 дней для граждан РК",
      offerHint: "Семейные отели 4*–5* AI / UAI • Аквапарки и 1-я линия",
      departures: [
        {
          id: "tr-cit-summer-charter",
          active: true,
          city: "CIT",
          resorts: ["Анталья", "Кемер", "Белек", "Аланья"],
          season: "summer-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"],
          windowLabel: "Май – Октябрь 2027",
          nightsHint: "6–14 ночей",
          note: "Сезонная чартерная программа из Шымкента"
        },
        {
          id: "tr-ala-summer-charter",
          active: true,
          city: "ALA",
          resorts: ["Анталья", "Кемер", "Бодрум", "Белек", "Аланья"],
          season: "summer-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"],
          windowLabel: "Апрель – Октябрь 2027",
          nightsHint: "6–14 ночей",
          note: "Частые вылеты в Анталью и на Эгейское побережье"
        },
        {
          id: "tr-ala-year-regular",
          active: true,
          city: "ALA",
          resorts: ["Анталья", "Белек"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "5–14 ночей",
          note: "Регулярные рейсы на межсезонье, SPA и гольф-отели"
        }
      ]
    },
    {
      id: "egypt",
      country: "Египет",
      region: "Красное море",
      theme: "beach",
      image: "assets/cat-beach.jpg",
      imageAlt: "Красное море и курорты Египта",
      resorts: ["Шарм-эль-Шейх", "Хургада"],
      visaInfo: "Синайский штамп в Шарме / виза по прилёту",
      offerHint: "Формат All Inclusive • Рифы и тёплое море круглый год",
      departures: [
        {
          id: "eg-cit-winter-charter",
          active: true,
          city: "CIT",
          resorts: ["Шарм-эль-Шейх"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "ANEX Tour", "KOMPAS"],
          windowLabel: "Октябрь 2026 – Май 2027",
          nightsHint: "6–14 ночей",
          note: "Прямые чартеры из Шымкента на Красное море"
        },
        {
          id: "eg-cit-year-charter",
          active: true,
          city: "CIT",
          resorts: ["Шарм-эль-Шейх"],
          season: "year-round",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS"],
          windowLabel: "Круглый год",
          nightsHint: "6–12 ночей",
          note: "Популярное направление с регулярными блоками мест"
        },
        {
          id: "eg-ala-winter-charter",
          active: true,
          city: "ALA",
          resorts: ["Шарм-эль-Шейх", "Хургада"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"],
          windowLabel: "Октябрь 2026 – Май 2027",
          nightsHint: "6–14 ночей",
          note: "Широкий выбор отелей в Шарм-эль-Шейхе и Хургаде"
        },
        {
          id: "eg-ala-summer-charter",
          active: true,
          city: "ALA",
          resorts: ["Шарм-эль-Шейх", "Хургада"],
          season: "summer-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "ANEX Tour", "KOMPAS"],
          windowLabel: "Май – Октябрь 2027",
          nightsHint: "6–14 ночей",
          note: "Летние чартерные вылеты из Алматы"
        }
      ]
    },
    {
      id: "uae",
      country: "ОАЭ",
      region: "Персидский залив",
      theme: "city",
      image: "assets/cat-city.jpg",
      imageAlt: "Современные курорты ОАЭ, Дубай и Абу-Даби",
      resorts: ["Дубай", "Абу-Даби", "Шарджа", "Рас-эль-Хайма"],
      visaInfo: "Без визы до 30 дней для граждан РК",
      offerHint: "Городские и пляжные отели 4*–5* • BB / HB / AI",
      departures: [
        {
          id: "ae-cit-year-regular",
          active: true,
          city: "CIT",
          resorts: ["Дубай", "Шарджа", "Абу-Даби", "Рас-эль-Хайма"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ANEX Tour", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "4–12 ночей",
          note: "Прямые регулярные рейсы из Шымкента"
        },
        {
          id: "ae-cit-winter-charter",
          active: true,
          city: "CIT",
          resorts: ["Дубай", "Рас-эль-Хайма"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "6–10 ночей",
          note: "Высокий пляжный сезон с комфортной погодой"
        },
        {
          id: "ae-ala-year-regular",
          active: true,
          city: "ALA",
          resorts: ["Дубай", "Абу-Даби", "Шарджа", "Рас-эль-Хайма"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"],
          windowLabel: "Круглый год (ежедневно)",
          nightsHint: "4–14 ночей",
          note: "Ежедневные прямые вылеты в Дубай, Абу-Даби и Шарджу"
        }
      ]
    },
    {
      id: "thailand",
      country: "Таиланд",
      region: "Юго-Восточная Азия",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Тропические острова Таиланда, Пхукет и Паттайя",
      resorts: ["Пхукет", "Паттайя"],
      visaInfo: "Без визы до 30 дней для граждан РК",
      offerHint: "Тропические пляжи • Отели 3*–5* BB / HB",
      departures: [
        {
          id: "th-ala-winter-charter",
          active: true,
          city: "ALA",
          resorts: ["Пхукет", "Паттайя"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "7–14 ночей",
          note: "Прямые зимние чартеры на Пхукет и в Паттайю"
        },
        {
          id: "th-ala-winter-regular",
          active: true,
          city: "ALA",
          resorts: ["Пхукет"],
          season: "winter-2026-2027",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "7–14 ночей",
          note: "Прямые регулярные рейсы на Пхукет"
        },
        {
          id: "th-cit-winter-connecting",
          active: true,
          city: "CIT",
          resorts: ["Пхукет", "Паттайя"],
          season: "winter-2026-2027",
          flightType: "connecting",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ANEX Tour"],
          windowLabel: "Ноябрь 2026 – Апрель 2027",
          nightsHint: "8–14 ночей",
          note: "Удобная стыковка через Алматы или Дубай"
        }
      ]
    },
    {
      id: "vietnam",
      country: "Вьетнам",
      region: "Юго-Восточная Азия",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Тропическое побережье Вьетнама, Фукуок и Нячанг",
      resorts: ["Нячанг", "Фукуок"],
      visaInfo: "Без визы до 30 дней для граждан РК",
      offerHint: "Пляжи Фукуока и Нячанга • Парки VinWonders",
      departures: [
        {
          id: "vn-cit-winter-charter",
          active: true,
          city: "CIT",
          resorts: ["Фукуок", "Нячанг"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ANEX Tour"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "7–14 ночей",
          note: "Прямые зимние чартерные вылеты из Шымкента"
        },
        {
          id: "vn-ala-winter-charter",
          active: true,
          city: "ALA",
          resorts: ["Фукуок", "Нячанг"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"],
          windowLabel: "Октябрь 2026 – Май 2027",
          nightsHint: "7–14 ночей",
          note: "Широкая полётная программа на Фукуок и в Нячанг"
        },
        {
          id: "vn-ala-summer-charter",
          active: true,
          city: "ALA",
          resorts: ["Нячанг"],
          season: "summer-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS"],
          windowLabel: "Май – Сентябрь 2027",
          nightsHint: "7–12 ночей",
          note: "Комфортный летний пляжный сезон в Нячанге"
        }
      ]
    },
    {
      id: "china",
      country: "Китай",
      region: "Остров Хайнань",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Тропический остров Хайнань и бухты Саньи",
      resorts: ["Хайнань", "Санья"],
      visaInfo: "Без визы до 30 дней для граждан РК",
      offerHint: "Термальные источники, оздоровление и бухты Саньи",
      departures: [
        {
          id: "cn-ala-year-charter",
          active: true,
          city: "ALA",
          resorts: ["Хайнань", "Санья"],
          season: "year-round",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ANEX Tour", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "6–14 ночей",
          note: "Прямые чартеры из Алматы в Санью"
        },
        {
          id: "cn-ala-winter-regular",
          active: true,
          city: "ALA",
          resorts: ["Санья", "Хайнань"],
          season: "winter-2026-2027",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "7–14 ночей",
          note: "Комфортные регулярные рейсы на тропический юг"
        },
        {
          id: "cn-cit-winter-connecting",
          active: true,
          city: "CIT",
          resorts: ["Хайнань", "Санья"],
          season: "winter-2026-2027",
          flightType: "connecting",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS"],
          windowLabel: "Ноябрь 2026 – Апрель 2027",
          nightsHint: "7–14 ночей",
          note: "Перелёт с удобной стыковкой через Алматы"
        }
      ]
    },
    {
      id: "india",
      country: "Индия",
      region: "Аравийское море",
      theme: "beach",
      image: "assets/cat-beach.jpg",
      imageAlt: "Пляжи Гоа и Аравийское море",
      resorts: ["Гоа"],
      visaInfo: "Электронная виза (e-Visa) — поможем оформить",
      offerHint: "Пляжный отдых, закаты и аюрведа",
      departures: [
        {
          id: "in-ala-winter-charter",
          active: true,
          city: "ALA",
          resorts: ["Гоа"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "PEGAS Touristik", "KOMPAS"],
          windowLabel: "Ноябрь 2026 – Март 2027",
          nightsHint: "7–14 ночей",
          note: "Сезонные прямые чартеры из Алматы"
        },
        {
          id: "in-cit-winter-connecting",
          active: true,
          city: "CIT",
          resorts: ["Гоа"],
          season: "winter-2026-2027",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Ноябрь 2026 – Март 2027",
          nightsHint: "8–14 ночей",
          note: "Стыковочные рейсы через Дели, Шарджу или Алматы"
        }
      ]
    },
    {
      id: "maldives",
      country: "Мальдивы",
      region: "Индийский океан",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Острова и виллы над водой на Мальдивах",
      resorts: ["Мале / атоллы"],
      visaInfo: "Бесплатная виза по прилёту до 30 дней",
      offerHint: "Резорты 4*–5* DeLuxe • Виллы на пляже и воде",
      departures: [
        {
          id: "mv-ala-winter-regular",
          active: true,
          city: "ALA",
          resorts: ["Мале / атоллы"],
          season: "winter-2026-2027",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "ANEX Tour", "ABK"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "6–12 ночей",
          note: "Прямые сезонные рейсы Алматы – Мале"
        },
        {
          id: "mv-ala-year-connecting",
          active: true,
          city: "ALA",
          resorts: ["Мале / атоллы"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "6–14 ночей",
          note: "Ежедневные стыковки через Дубай, Доху и Абу-Даби"
        },
        {
          id: "mv-cit-year-connecting",
          active: true,
          city: "CIT",
          resorts: ["Мале / атоллы"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "7–14 ночей",
          note: "Удобная стыковка из Шымкента + трансфер на резорт"
        }
      ]
    },
    {
      id: "sri-lanka",
      country: "Шри-Ланка",
      region: "Индийский океан",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Побережье Индийского океана на Шри-Ланке",
      resorts: ["Бентота", "Унаватуна", "Хиккадува"],
      visaInfo: "Электронное разрешение ETA / по прилёту",
      offerHint: "Океанские пляжи + экскурсии по острову",
      departures: [
        {
          id: "lk-ala-winter-charter",
          active: true,
          city: "ALA",
          resorts: ["Бентота", "Унаватуна", "Хиккадува"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ANEX Tour"],
          windowLabel: "Ноябрь 2026 – Апрель 2027",
          nightsHint: "7–14 ночей",
          note: "Прямой зимний чартер на юго-западное побережье"
        },
        {
          id: "lk-cit-winter-connecting",
          active: true,
          city: "CIT",
          resorts: ["Бентота", "Унаватуна", "Хиккадува"],
          season: "winter-2026-2027",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel"],
          windowLabel: "Ноябрь 2026 – Апрель 2027",
          nightsHint: "8–14 ночей",
          note: "Стыковочные рейсы через Дубай, Доху или Алматы"
        }
      ]
    },
    {
      id: "georgia",
      country: "Грузия",
      region: "Кавказ и Чёрное море",
      theme: "mountains",
      image: "assets/cat-mountains.jpg",
      imageAlt: "Горы Кавказа и побережье Батуми",
      resorts: ["Батуми", "Тбилиси"],
      visaInfo: "Без визы для граждан РК",
      offerHint: "Море в Батуми, гастротуры и прогулки в Тбилиси",
      departures: [
        {
          id: "ge-cit-summer-regular",
          active: true,
          city: "CIT",
          resorts: ["Батуми", "Тбилиси"],
          season: "summer-2027",
          flightType: "direct-regular",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Май – Сентябрь 2027",
          nightsHint: "5–10 ночей",
          note: "Прямые летние рейсы на черноморское побережье и в столицу"
        },
        {
          id: "ge-cit-year-connecting",
          active: true,
          city: "CIT",
          resorts: ["Тбилиси", "Батуми"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "4–10 ночей",
          note: "Экскурсионные и винные туры в любой сезон"
        },
        {
          id: "ge-ala-summer-regular",
          active: true,
          city: "ALA",
          resorts: ["Батуми", "Тбилиси"],
          season: "summer-2027",
          flightType: "direct-regular",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ABK"],
          windowLabel: "Май – Октябрь 2027",
          nightsHint: "5–12 ночей",
          note: "Прямые регулярные рейсы из Алматы"
        },
        {
          id: "ge-ala-year-regular",
          active: true,
          city: "ALA",
          resorts: ["Тбилиси"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "4–8 ночей",
          note: "Уикенд-туры, экскурсии и термы Тбилиси"
        }
      ]
    },
    {
      id: "azerbaijan",
      country: "Азербайджан",
      region: "Каспийское море",
      theme: "city",
      image: "assets/cat-city.jpg",
      imageAlt: "Набережная Каспия и архитектура Баку",
      resorts: ["Баку"],
      visaInfo: "Без визы до 90 дней для граждан РК",
      offerHint: "Сити-туры, Старый город, санатории и кухня",
      departures: [
        {
          id: "az-cit-year-regular",
          active: true,
          city: "CIT",
          resorts: ["Баку"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "3–8 ночей",
          note: "Удобные прямые рейсы из Шымкента для короткого отдыха"
        },
        {
          id: "az-ala-year-regular",
          active: true,
          city: "ALA",
          resorts: ["Баку"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "3–10 ночей",
          note: "Регулярные вылеты из Алматы, сити-туры и оздоровление"
        }
      ]
    },
    {
      id: "qatar",
      country: "Катар",
      region: "Персидский залив",
      theme: "city",
      image: "assets/cat-city.jpg",
      imageAlt: "Современная Доха и побережье Катара",
      resorts: ["Доха"],
      visaInfo: "Без визы до 30 дней для граждан РК",
      offerHint: "Пляжные отели 5*, музеи и семейные парки",
      departures: [
        {
          id: "qa-ala-year-regular",
          active: true,
          city: "ALA",
          resorts: ["Доха"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS", "ANEX Tour", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "5–10 ночей",
          note: "Прямые регулярные рейсы Алматы – Доха"
        },
        {
          id: "qa-ala-winter-charter",
          active: true,
          city: "ALA",
          resorts: ["Доха"],
          season: "winter-2026-2027",
          flightType: "direct-charter",
          operators: ["Selfie Travel", "Kazunion", "KOMPAS"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "6–10 ночей",
          note: "Выгодные пакетные туры на зимний пляжный сезон"
        },
        {
          id: "qa-cit-winter-connecting",
          active: true,
          city: "CIT",
          resorts: ["Доха"],
          season: "winter-2026-2027",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel"],
          windowLabel: "Октябрь 2026 – Апрель 2027",
          nightsHint: "6–10 ночей",
          note: "Подбор стыковочных билетов и отелей 4*–5*"
        }
      ]
    },
    {
      id: "indonesia",
      country: "Индонезия",
      region: "Остров Бали",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Тропический остров Бали",
      resorts: ["Бали"],
      visaInfo: "Виза по прилёту (VOA) / e-VOA",
      offerHint: "Виллы в Убуде, пляжи Нуса-Дуа и серфинг",
      departures: [
        {
          id: "id-ala-year-connecting",
          active: true,
          city: "ALA",
          resorts: ["Бали"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "ABK", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "9–16 ночей",
          note: "Оптимальные стыковки через Куала-Лумпур, Доху или Дубай"
        },
        {
          id: "id-cit-year-connecting",
          active: true,
          city: "CIT",
          resorts: ["Бали"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "10–16 ночей",
          note: "Полный пакет с перелётом, трансферами и отелями"
        }
      ]
    },
    {
      id: "malaysia",
      country: "Малайзия",
      region: "Юго-Восточная Азия",
      theme: "tropical",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Остров Лангкави и Малайзия",
      resorts: ["Куала-Лумпур", "Лангкави"],
      visaInfo: "Без визы до 30 дней для граждан РК",
      offerHint: "Комби-туры: мегаполис + тропический остров",
      departures: [
        {
          id: "my-ala-year-regular",
          active: true,
          city: "ALA",
          resorts: ["Куала-Лумпур", "Лангкави"],
          season: "year-round",
          flightType: "direct-regular",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "7–14 ночей",
          note: "Прямой рейс Алматы – Куала-Лумпур + перелёт на Лангкави"
        },
        {
          id: "my-cit-year-connecting",
          active: true,
          city: "CIT",
          resorts: ["Куала-Лумпур", "Лангкави"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "8–14 ночей",
          note: "Удобные стыковки с вылетом из Шымкента"
        }
      ]
    },
    {
      id: "singapore",
      country: "Сингапур",
      region: "Юго-Восточная Азия",
      theme: "city",
      image: "assets/cat-city.jpg",
      imageAlt: "Современный Сингапур и бухта Марина-Бэй",
      resorts: ["Сингапур"],
      visaInfo: "Электронная виза — полное сопровождение",
      offerHint: "Сити-туры и комбинации с Бали / Лангкави",
      departures: [
        {
          id: "sg-ala-year-connecting",
          active: true,
          city: "ALA",
          resorts: ["Сингапур"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Selfie Travel", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "4–10 ночей",
          note: "Комби-туры Сингапур + острова или самостоятельный сити-тур"
        },
        {
          id: "sg-cit-year-connecting",
          active: true,
          city: "CIT",
          resorts: ["Сингапур"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Kazunion", "KOMPAS", "Другие туроператоры РК"],
          windowLabel: "Круглый год",
          nightsHint: "5–10 ночей",
          note: "Перелёт, визовая поддержка и отели в центре города"
        }
      ]
    },
    {
      id: "other",
      country: "Другие направления",
      region: "Европа и мир",
      theme: "mountains",
      image: "assets/cat-mountains.jpg",
      imageAlt: "Индивидуальные маршруты по Европе и миру",
      resorts: ["Европа / индивидуальный подбор"],
      visaInfo: "Оформляем шенген, визы в США, Великобританию и др.",
      offerHint: "Европа, круизы, Япония, Корея — под ваш запрос",
      departures: [
        {
          id: "other-cit-year-connecting",
          active: true,
          city: "CIT",
          resorts: ["Европа / индивидуальный подбор"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Другие туроператоры РК", "Kazunion", "KOMPAS"],
          windowLabel: "Круглый год",
          nightsHint: "Индивидуально",
          note: "Индивидуальный расчёт маршрута, авиабилетов, отелей и виз"
        },
        {
          id: "other-ala-year-connecting",
          active: true,
          city: "ALA",
          resorts: ["Европа / индивидуальный подбор"],
          season: "year-round",
          flightType: "connecting",
          operators: ["Другие туроператоры РК", "Kazunion", "KOMPAS", "ABK"],
          windowLabel: "Круглый год",
          nightsHint: "Индивидуально",
          note: "Европа, Азия, Америка и круизы с подбором под даты"
        }
      ]
    }
  ]
};
