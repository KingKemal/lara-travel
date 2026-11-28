/**
 * Lara Travel — Modular Travel Catalog & Agency Configuration
 *
 * Maintain all destinations, departure cities, KZ tour operators, seasons,
 * flight types, and curated hot offers here without touching HTML or CSS.
 * Local imagery resides in `docs/assets/` (zero external hotlinks).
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
    address: "г. Шымкент, пр. Тауке хана 92, БЦ Altura, 1 этаж, офис 105",
    hours: "Пн–Сб 10:00–19:00, перерыв 13:00–14:00",
    hoursNote: "Вс — выходной • Онлайн-заявки ежедневно",
    twoGisUrl: "https://2gis.kz/shymkent/firm/70000001079852648?m=69.610802%2C42.315005%2F16",
    twoGisRating: "5.0",
    twoGisRatingsCount: 94,
    twoGisReviewsCount: 90,
    // Drop your circular logo at docs/assets/logo.jpg and set customLogoPath: "assets/logo.jpg"
    customLogoPath: ""
  },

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

  // Strictly 4 curated hot tour cards displayed on the main page
  hotOffers: [
    {
      id: "hot-turkey",
      countryId: "turkey",
      country: "Турция",
      resort: "Анталья / Белек",
      cityId: "CIT",
      cityLabel: "Шымкент (CIT)",
      flightType: "Прямой чартер",
      seasonLabel: "Лето 2027",
      nights: "7 ночей",
      hotelCategory: "5*",
      meal: "AI (всё включено)",
      priceFrom: "от 385 000 ₸",
      priceNote: "за человека • отель 5* AI",
      image: "assets/cat-family.jpg",
      imageAlt: "Семейный отель и побережье Турции"
    },
    {
      id: "hot-egypt",
      countryId: "egypt",
      country: "Египет",
      resort: "Шарм-эль-Шейх",
      cityId: "CIT",
      cityLabel: "Шымкент (CIT)",
      flightType: "Прямой чартер",
      seasonLabel: "Зима 2026–2027",
      nights: "7 ночей",
      hotelCategory: "5*",
      meal: "AI (всё включено)",
      priceFrom: "от 340 000 ₸",
      priceNote: "за человека • Красное море",
      image: "assets/cat-beach.jpg",
      imageAlt: "Пляжный курорт Шарм-эль-Шейх в Египте"
    },
    {
      id: "hot-uae",
      countryId: "uae",
      country: "ОАЭ",
      resort: "Дубай",
      cityId: "CIT",
      cityLabel: "Шымкент (CIT)",
      flightType: "Прямой регулярный",
      seasonLabel: "Круглый год",
      nights: "5–6 ночей",
      hotelCategory: "4*",
      meal: "BB (завтраки)",
      priceFrom: "от 315 000 ₸",
      priceNote: "за человека • перелёт и отель",
      image: "assets/cat-city.jpg",
      imageAlt: "Современный Дубай и набережная Персидского залива"
    },
    {
      id: "hot-vietnam",
      countryId: "vietnam",
      country: "Вьетнам",
      resort: "Фукуок",
      cityId: "ALA",
      cityLabel: "Алматы (ALA)",
      flightType: "Прямой чартер",
      seasonLabel: "Зима 2026–2027",
      nights: "8–10 ночей",
      hotelCategory: "4*",
      meal: "BB (завтраки)",
      priceFrom: "от 460 000 ₸",
      priceNote: "за человека • тропический остров",
      image: "assets/cat-tropical.jpg",
      imageAlt: "Тропический остров Фукуок во Вьетнаме"
    }
  ],

  // All 16 destinations (first 8 are primary hero tiles; remaining 8 expand cleanly)
  destinations: [
    {
      id: "turkey",
      featured: true,
      country: "Турция",
      label: "Турция",
      tag: "Лето 2027 • Чартер",
      resorts: ["Анталья", "Кемер", "Белек", "Бодрум", "Аланья"],
      defaultCity: "CIT",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-family.jpg"
    },
    {
      id: "egypt",
      featured: true,
      country: "Египет",
      label: "Египет",
      tag: "Зима 2026–2027 • Чартер",
      resorts: ["Шарм-эль-Шейх", "Хургада"],
      defaultCity: "CIT",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-beach.jpg"
    },
    {
      id: "uae",
      featured: true,
      country: "ОАЭ",
      label: "ОАЭ",
      tag: "Круглый год • Прямой",
      resorts: ["Дубай", "Абу-Даби", "Шарджа", "Рас-эль-Хайма"],
      defaultCity: "CIT",
      defaultFlight: "Прямой регулярный",
      image: "assets/cat-city.jpg"
    },
    {
      id: "thailand",
      featured: true,
      country: "Таиланд",
      label: "Таиланд",
      tag: "Зима 2026–2027 • Пхукет",
      resorts: ["Пхукет", "Паттайя"],
      defaultCity: "ALA",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-tropical.jpg"
    },
    {
      id: "vietnam",
      featured: true,
      country: "Вьетнам",
      label: "Вьетнам",
      tag: "Зима 2026–2027 • Чартер",
      resorts: ["Фукуок", "Нячанг"],
      defaultCity: "CIT",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-tropical.jpg"
    },
    {
      id: "china",
      featured: true,
      country: "Китай",
      label: "Китай • Хайнань",
      tag: "Круглый год • Санья",
      resorts: ["Хайнань", "Санья"],
      defaultCity: "ALA",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-tropical.jpg"
    },
    {
      id: "maldives",
      featured: true,
      country: "Мальдивы",
      label: "Мальдивы",
      tag: "Зима и круглый год",
      resorts: ["Мале / атоллы"],
      defaultCity: "ALA",
      defaultFlight: "Прямой регулярный",
      image: "assets/cat-tropical.jpg"
    },
    {
      id: "georgia",
      featured: true,
      country: "Грузия",
      label: "Грузия",
      tag: "Море и горы • Прямой",
      resorts: ["Батуми", "Тбилиси"],
      defaultCity: "CIT",
      defaultFlight: "Прямой регулярный",
      image: "assets/cat-mountains.jpg"
    },
    {
      id: "india",
      featured: false,
      country: "Индия",
      label: "Индия • Гоа",
      tag: "Зима 2026–2027",
      resorts: ["Гоа"],
      defaultCity: "ALA",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-beach.jpg"
    },
    {
      id: "sri-lanka",
      featured: false,
      country: "Шри-Ланка",
      label: "Шри-Ланка",
      tag: "Зима 2026–2027",
      resorts: ["Бентота", "Унаватуна", "Хиккадува"],
      defaultCity: "ALA",
      defaultFlight: "Прямой чартер",
      image: "assets/cat-tropical.jpg"
    },
    {
      id: "azerbaijan",
      featured: false,
      country: "Азербайджан",
      label: "Азербайджан",
      tag: "Круглый год • Прямой",
      resorts: ["Баку"],
      defaultCity: "CIT",
      defaultFlight: "Прямой регулярный",
      image: "assets/cat-city.jpg"
    },
    {
      id: "qatar",
      featured: false,
      country: "Катар",
      label: "Катар • Доха",
      tag: "Круглый год • Залив",
      resorts: ["Доха"],
      defaultCity: "ALA",
      defaultFlight: "Прямой регулярный",
      image: "assets/cat-city.jpg"
    },
    {
      id: "indonesia",
      featured: false,
      country: "Индонезия",
      label: "Индонезия • Бали",
      tag: "Круглый год • Стыковка",
      resorts: ["Бали"],
      defaultCity: "ALA",
      defaultFlight: "Стыковочный перелёт",
      image: "assets/cat-tropical.jpg"
    },
    {
      id: "malaysia",
      featured: false,
      country: "Малайзия",
      label: "Малайзия",
      tag: "Круглый год • Комби",
      resorts: ["Куала-Лумпур", "Лангкави"],
      defaultCity: "ALA",
      defaultFlight: "Прямой регулярный",
      image: "assets/cat-city.jpg"
    },
    {
      id: "singapore",
      featured: false,
      country: "Сингапур",
      label: "Сингапур",
      tag: "Круглый год • Сити-тур",
      resorts: ["Сингапур"],
      defaultCity: "ALA",
      defaultFlight: "Стыковочный перелёт",
      image: "assets/cat-city.jpg"
    },
    {
      id: "other",
      featured: false,
      country: "Другие направления",
      label: "Европа и мир",
      tag: "Индивидуальный подбор",
      resorts: ["Европа / индивидуальный подбор"],
      defaultCity: "CIT",
      defaultFlight: "Стыковочный перелёт",
      image: "assets/cat-mountains.jpg"
    }
  ]
};
