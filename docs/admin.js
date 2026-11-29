/**
 * Lara Travel — Apple-Style Admin Cabinet Logic (`docs/admin.html`)
 *
 * Upgraded in full UX audit:
 * - Zero native `<select>` and zero native `<input type="date">`: custom Apple Calendar
 *   with month-flip animation inside the Tour Editor modal
 * - No duplicate country text field: custom country input renders ONLY for "Другие направления"
 *   or custom countries outside the catalog
 * - Persistent Sync Status Pill (amber "Есть неопубликованные правки" vs green "Синхронизировано с сайтом")
 *   + instant localStorage draft sync on every tour/setting edit so Admin and Main Site never diverge
 * - Full 2GIS count controls (`twoGisRatingsCount` + `twoGisReviewsCount` + `twoGisQuoteAuthor`)
 * - Sliding `UISegmentedControl` indicators + mobile swipe-down bottom sheet dismiss
 */

(function () {
  "use strict";

  const catalog = window.LARA_CATALOG;
  const STORAGE_THEME_KEY = "lara_travel_theme";
  const DRAFT_STORAGE_KEY = "lara_travel_content_draft_v1";
  const AUTH_SESSION_KEY = "lara_admin_auth_v1";
  const GITHUB_PAT_KEY = "lara_github_pat_v1";
  const GH_REPO = "KingKemal/lara-travel";
  const GH_FILE_PATH = "docs/data/content.json";
  const GH_BRANCH = "main";

  const MONTHS_RU = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ];
  const WEEKDAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

  const BUILTIN_IMAGES = [
    { label: "Семейный отель", path: "assets/cat-family.jpg" },
    { label: "Пляж и море", path: "assets/cat-beach.jpg" },
    { label: "Дубай / Город", path: "assets/cat-city.jpg" },
    { label: "Тропики / Остров", path: "assets/cat-tropical.jpg" },
    { label: "Горы и бухта", path: "assets/cat-mountains.jpg" },
    { label: "Закат у моря", path: "assets/hero-backdrop.jpg" }
  ];

  const PROMO_BADGES = ["", "Хит", "Акция", "Горящий", "Рассрочка 0%"];
  const STARS_LIST = ["3*", "4*", "5*", "5* DeLuxe"];
  const MEALS_LIST = ["RO", "BB", "HB", "FB", "AI", "UAI"];

  const SETTING_KEYS = [
    "promoBanner",
    "tagline",
    "subtitle",
    "phoneDisplay",
    "whatsappNumber",
    "email",
    "address",
    "hours",
    "hoursNote",
    "installmentsTitle",
    "installmentsText",
    "twoGisRating",
    "twoGisRatingsCount",
    "twoGisReviewsCount",
    "twoGisUrl",
    "twoGisQuote",
    "twoGisQuoteAuthor"
  ];

  const NUMERIC_SETTINGS = new Set(["twoGisRatingsCount", "twoGisReviewsCount"]);

  let state = {
    content: { settings: {}, tours: [] },
    liveSnapshotJson: "",
    filter: "all",
    search: "",
    editingTour: null,
    edCalView: {
      year: new Date().getFullYear(),
      month: new Date().getMonth(),
      flipDir: ""
    }
  };

  function $(sel, scope = document) {
    return scope.querySelector(sel);
  }

  function $$(sel, scope = document) {
    return Array.from(scope.querySelectorAll(sel));
  }

  function esc(str) {
    return String(str || "")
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
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }

  function ruDateToIso(ruStr) {
    const m = String(ruStr || "").trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
    if (!m) return "";
    return `${m[3]}-${m[2]}-${m[1]}`;
  }

  function formatPrice(amount, currency = "₸") {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return "по запросу";
    return `${num.toLocaleString("ru-RU")} ${currency}`;
  }

  function showToast(msg) {
    const el = $("#app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  /* ------------------------------------------------------------------------
     Sliding UISegmentedControl Indicator Engine
     ------------------------------------------------------------------------ */

  function syncSegmentedIndicators(scope = document) {
    $$(".ios-segmented", scope).forEach((group) => {
      const activeBtn = group.querySelector(".ios-seg-btn.is-active");
      if (!activeBtn) return;
      let ind = group.querySelector(".ios-seg-indicator");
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

  window.addEventListener("resize", () => syncSegmentedIndicators(document), { passive: true });

  /* ------------------------------------------------------------------------
     Theme Switcher (Sliding Segmented Control synced with Main Site)
     ------------------------------------------------------------------------ */

  function initTheme() {
    const root = document.documentElement;
    const themeMeta = $('meta[name="theme-color"]');
    const seg = $("#theme-segmented");

    function apply(theme) {
      root.setAttribute("data-theme", theme);
      if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#080D16" : "#F5F5F7");
      if (seg) {
        $$("[data-set-theme]", seg).forEach((b) => {
          const active = b.dataset.setTheme === theme;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        window.requestAnimationFrame(() => syncSegmentedIndicators(seg.parentElement || document));
      }
    }

    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    const dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    apply(saved || (dark ? "dark" : "light"));

    if (seg) {
      $$("[data-set-theme]", seg).forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = btn.dataset.setTheme;
          window.localStorage.setItem(STORAGE_THEME_KEY, next);
          apply(next);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Canonical Content Snapshot & Instant Draft Sync
     ------------------------------------------------------------------------ */

  function normalizeContent(raw) {
    return {
      settings: Object.assign({}, (raw && raw.settings) || {}),
      tours: Array.isArray(raw && raw.tours) ? raw.tours.map((t) => Object.assign({}, t)) : []
    };
  }

  function isContentUnsynced() {
    if (!state.liveSnapshotJson) return Boolean(window.localStorage.getItem(DRAFT_STORAGE_KEY));
    return JSON.stringify(state.content) !== state.liveSnapshotJson;
  }

  function syncDraftAndStatus() {
    const unsynced = isContentUnsynced();
    if (unsynced) {
      try {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state.content));
      } catch (e) {
        console.warn("Failed saving draft to localStorage:", e);
      }
    } else {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    }
    updateStatusIndicator();
    updatePublishStats();
  }

  async function loadContent(ignoreDraft = false) {
    let remote = { settings: {}, tours: [] };
    try {
      const res = await fetch(`data/content.json?v=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json && typeof json === "object") remote = normalizeContent(json);
      }
    } catch (err) {
      console.warn("Failed loading data/content.json:", err);
    }

    state.liveSnapshotJson = JSON.stringify(remote);
    let working = normalizeContent(remote);

    if (!ignoreDraft) {
      try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const draft = JSON.parse(raw);
          if (draft && typeof draft === "object") {
            working = normalizeContent(draft);
          }
        }
      } catch (e) {
        console.warn("Draft parse ignored.");
      }
    }

    state.content = working;
    updateStatusIndicator();
    renderToursList();
    populateSettingsForm();
    updatePublishStats();
    window.requestAnimationFrame(() => syncSegmentedIndicators(document));
  }

  function updateStatusIndicator() {
    const pill = $("#admin-sync-pill");
    const pillText = $("#admin-sync-pill-text");
    const desc = $("#admin-draft-indicator");
    const goPubBtn = $("#quick-go-publish-btn");
    const unsynced = isContentUnsynced();

    if (pill && pillText) {
      pill.classList.toggle("is-unsynced", unsynced);
      pill.classList.toggle("is-synced", !unsynced);
      pillText.textContent = unsynced
        ? "Есть неопубликованные правки"
        : "Синхронизировано с сайтом";
    }
    if (desc) {
      desc.textContent = unsynced
        ? "Черновик уже применён локально — проверьте главную страницу или опубликуйте для всех в GitHub"
        : "Все изменения совпадают с опубликованным docs/data/content.json";
    }
    if (goPubBtn) {
      goPubBtn.style.display = unsynced ? "inline-flex" : "none";
    }
  }

  function updatePublishStats() {
    const tours = state.content.tours || [];
    const total = $("#stat-total");
    const active = $("#stat-active");
    const hot = $("#stat-hot");
    if (total) total.textContent = String(tours.length);
    if (active) active.textContent = String(tours.filter((t) => t.active).length);
    if (hot) hot.textContent = String(tours.filter((t) => t.active && t.isHot).length);
  }

  function switchAdminTab(target) {
    $$("[data-admin-tab]").forEach((b) => {
      const active = b.dataset.adminTab === target;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    $$("[data-admin-panel]").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.adminPanel === target);
    });
    if (target === "publish") {
      readSettingsFromForm();
      syncDraftAndStatus();
    }
    window.requestAnimationFrame(() => syncSegmentedIndicators($("#admin-tabs-segmented").parentElement));
  }

  /* ------------------------------------------------------------------------
     Tab 1: Tours & Promos List
     ------------------------------------------------------------------------ */

  function renderToursList() {
    const listEl = $("#admin-tours-list");
    if (!listEl) return;

    const q = state.search.trim().toLowerCase();
    const filtered = state.content.tours.filter((t) => {
      if (state.filter === "active" && !t.active) return false;
      if (state.filter === "hot" && !(t.active && t.isHot)) return false;
      if (q) {
        const hay = `${t.country} ${t.resort} ${t.hotelName} ${t.title} ${t.operator}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="glass-card" style="padding: 28px; grid-column: 1 / -1; text-align: center;">
          <div style="font-weight: 700; margin-bottom: 6px;">Туры не найдены</div>
          <div style="font-size: 13.5px; color: var(--text-secondary);">Измените фильтр или нажмите «+ Добавить тур / акцию».</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = filtered
      .map(
        (t) => `
          <article class="admin-tour-card glass-card ${t.active ? "" : "is-inactive"}" data-card-id="${esc(t.id)}">
            <div class="admin-tour-top">
              <img class="admin-tour-thumb" src="${esc(t.image || "assets/cat-beach.jpg")}" alt="${esc(t.title || t.country)}" />
              <div class="admin-tour-meta">
                <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">
                  ${t.promoBadge ? `<span class="hot-promo-chip">${esc(t.promoBadge)}</span>` : ""}
                  <span style="font-size: 12px; color: var(--text-tertiary);">${esc(t.departureCity)} • ${esc(t.flightType)}</span>
                </div>
                <h3 class="admin-tour-title">${esc(t.country)}${t.resort ? ` • ${esc(t.resort)}` : ""} — ${esc(t.hotelName || t.title)}</h3>
                <div class="admin-tour-sub">${esc(t.hotelStars)} • ${esc(t.meal)} • ${esc(t.dateFrom || "Даты по запросу")} • ${esc(t.nights)} ноч. • ${esc(t.operator)}</div>
                <div class="admin-tour-price">от ${esc(formatPrice(t.price, t.currency))}</div>
              </div>
            </div>

            <div class="admin-tour-controls">
              <div class="admin-toggle-group">
                <label class="mini-toggle-label">
                  <input type="checkbox" class="ios-switch" data-toggle-active="${esc(t.id)}" ${t.active ? "checked" : ""} />
                  <span>Активен</span>
                </label>
                <label class="mini-toggle-label">
                  <input type="checkbox" class="ios-switch" data-toggle-hot="${esc(t.id)}" ${t.isHot ? "checked" : ""} />
                  <span>В горящих</span>
                </label>
              </div>

              <div class="admin-card-actions">
                <button type="button" class="btn btn-glass tactile admin-card-btn" data-edit-tour="${esc(t.id)}">Редактировать</button>
                <button type="button" class="btn btn-danger-soft tactile admin-card-btn" data-delete-tour="${esc(t.id)}">Удалить</button>
              </div>
            </div>
          </article>
        `
      )
      .join("");

    $$("[data-toggle-active]", listEl).forEach((chk) => {
      chk.addEventListener("change", () => {
        const tour = state.content.tours.find((x) => x.id === chk.dataset.toggleActive);
        if (tour) {
          tour.active = chk.checked;
          syncDraftAndStatus();
          renderToursList();
          showToast(tour.active ? "Тур активирован в черновике" : "Тур скрыт в черновике");
        }
      });
    });

    $$("[data-toggle-hot]", listEl).forEach((chk) => {
      chk.addEventListener("change", () => {
        const tour = state.content.tours.find((x) => x.id === chk.dataset.toggleHot);
        if (tour) {
          tour.isHot = chk.checked;
          syncDraftAndStatus();
          showToast(tour.isHot ? "Тур добавлен в «Горящие»" : "Тур убран из «Горящих»");
        }
      });
    });

    $$("[data-edit-tour]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        const tour = state.content.tours.find((x) => x.id === btn.dataset.editTour);
        if (tour) openTourModal(tour);
      });
    });

    $$("[data-delete-tour]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteTour;
        state.content.tours = state.content.tours.filter((x) => x.id !== id);
        syncDraftAndStatus();
        renderToursList();
        showToast("Тур удалён из черновика");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Custom Apple Calendar inside Tour Editor (Zero Native `<input type="date">`)
     ------------------------------------------------------------------------ */

  function syncEditorCalendarToDate(ruDateStr) {
    const iso = ruDateToIso(ruDateStr);
    if (iso) {
      const [y, m] = iso.split("-").map(Number);
      state.edCalView = { year: y, month: m - 1, flipDir: "" };
    } else {
      const now = new Date();
      state.edCalView = { year: now.getFullYear(), month: now.getMonth(), flipDir: "" };
    }
  }

  function renderEditorCalendarHtml(selectedRuDate) {
    const selectedIso = ruDateToIso(selectedRuDate);
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayIso = toIso(todayStart);

    const { year, month, flipDir } = state.edCalView;
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0

    let dayCells = "";
    for (let i = 0; i < startOffset; i += 1) {
      dayCells += `<span aria-hidden="true"></span>`;
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dt = new Date(year, month, d);
      const iso = toIso(dt);
      const cls = ["cal-day"];
      if (iso === todayIso) cls.push("is-today");
      if (iso === selectedIso) cls.push("is-selected");
      dayCells += `<button type="button" class="${cls.join(" ")}" data-ed-cal-day="${iso}">${d}</button>`;
    }

    const flipClass = flipDir === "next" ? " flip-next" : flipDir === "prev" ? " flip-prev" : "";

    return `
      <div class="ed-date-bar">
        <div>
          <div class="ed-date-value">${selectedRuDate ? `Вылет: ${esc(selectedRuDate)}` : "Дата вылета: по запросу"}</div>
          <div class="ed-date-sub">Выберите день в календаре ниже или оставьте «По запросу»</div>
        </div>
        ${
          selectedRuDate
            ? `<button type="button" class="choice-pill" id="ed-clear-date">По запросу</button>`
            : ""
        }
      </div>
      <div class="apple-cal">
        <div class="cal-head">
          <button type="button" class="cal-nav-btn" data-ed-cal-nav="-1" aria-label="Предыдущий месяц">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <span class="cal-month">${MONTHS_RU[month]} ${year}</span>
          <button type="button" class="cal-nav-btn" data-ed-cal-nav="1" aria-label="Следующий месяц">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
        <div class="cal-weekdays">
          ${WEEKDAYS_RU.map((w) => `<span>${w}</span>`).join("")}
        </div>
        <div class="cal-days${flipClass}">
          ${dayCells}
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Add / Edit Tour Modal Sheet (Zero Native <select>, Zero Native Date)
     ------------------------------------------------------------------------ */

  function createBlankTour() {
    return {
      id: `tour-${Date.now()}`,
      active: true,
      isHot: true,
      country: "Турция",
      resort: "Белек",
      departureCity: "Шымкент (CIT)",
      season: "Летний сезон 2027",
      flightType: "Прямой чартер",
      operator: "Selfie Travel",
      title: "",
      hotelName: "",
      hotelStars: "5*",
      meal: "AI",
      dateFrom: "",
      nights: 7,
      price: 390000,
      currency: "₸",
      promoBadge: "Горящий",
      description: "",
      image: "assets/cat-family.jpg",
      _isNew: true
    };
  }

  function openTourModal(existingTour) {
    state.editingTour = existingTour
      ? Object.assign({}, existingTour, { _isNew: false })
      : createBlankTour();
    syncEditorCalendarToDate(state.editingTour.dateFrom);

    const titleEl = $("#tour-modal-title");
    if (titleEl) titleEl.textContent = existingTour ? "Редактировать тур" : "Новый тур / акция";
    renderTourModalBody();

    const backdrop = $("#tour-modal-backdrop");
    if (backdrop) {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }
    document.body.classList.add("modal-open");
    const body = $("#tour-modal-body");
    if (body) body.scrollTop = 0;
  }

  function closeTourModal() {
    const backdrop = $("#tour-modal-backdrop");
    const sheet = $("#tour-modal-sheet");
    if (sheet) sheet.style.transform = "";
    if (backdrop) {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }
    document.body.classList.remove("modal-open");
    state.editingTour = null;
  }

  function renderTourModalBody() {
    const t = state.editingTour;
    const body = $("#tour-modal-body");
    if (!t || !body) return;

    const catalogCountries = catalog
      ? catalog.destinations.map((d) => d.country)
      : ["Турция", "Египет", "ОАЭ", "Таиланд", "Вьетнам", "Другие направления"];
    const operators = catalog
      ? catalog.tourOperators
      : ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"];
    const seasons = catalog
      ? catalog.seasons.map((s) => s.label)
      : ["Зимний сезон 2026–2027", "Летний сезон 2027", "Круглогодичные"];
    const flightTypes = ["Прямой чартер", "Прямой регулярный", "Стыковочный перелёт"];

    const isKnownStandardCountry =
      catalogCountries.includes(t.country) && t.country !== "Другие направления";
    const showCustomCountryInput = !isKnownStandardCountry;
    const selectedDest = catalog ? catalog.destinations.find((d) => d.country === t.country) : null;
    const suggestedResorts = selectedDest && Array.isArray(selectedDest.resorts) ? selectedDest.resorts : [];

    const prevScroll = body.scrollTop;

    body.innerHTML = `
      <div class="step-stage" style="animation: none;">
        <div class="group-block">
          <span class="group-label">Страна и курорт</span>
          <div class="choice-grid">
            ${catalogCountries
              .map((c) => {
                const isSel =
                  c === "Другие направления"
                    ? showCustomCountryInput
                    : t.country === c;
                return `<button type="button" class="choice-pill ${isSel ? "is-selected" : ""}" data-ed-country="${esc(c)}">${esc(c)}</button>`;
              })
              .join("")}
          </div>

          ${
            showCustomCountryInput
              ? `
                <div class="apple-field" style="margin-top: 6px;">
                  <label for="ed-country-input">Своя страна *</label>
                  <input type="text" id="ed-country-input" class="apple-input" value="${esc(t.country === "Другие направления" ? "" : t.country)}" placeholder="Например: Марокко, Кипр, Сейшелы..." />
                </div>
              `
              : ""
          }

          ${
            suggestedResorts.length
              ? `
                <div class="choice-grid" style="margin-top: 4px;">
                  ${suggestedResorts
                    .map(
                      (r) =>
                        `<button type="button" class="choice-pill ${t.resort === r ? "is-selected" : ""}" data-ed-resort-pill="${esc(r)}">${esc(r)}</button>`
                    )
                    .join("")}
                </div>
              `
              : ""
          }

          <div class="apple-field" style="margin-top: 4px;">
            <label for="ed-resort-input">Курорт *</label>
            <input type="text" id="ed-resort-input" class="apple-input" value="${esc(t.resort)}" placeholder="Белек, Дубай, Пхукет..." />
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Город вылета и тип перелёта</span>
          <div class="ios-segmented">
            <button type="button" class="ios-seg-btn ${t.departureCity === "Шымкент (CIT)" ? "is-active" : ""}" data-ed-city="Шымкент (CIT)">Шымкент (CIT)</button>
            <button type="button" class="ios-seg-btn ${t.departureCity === "Алматы (ALA)" ? "is-active" : ""}" data-ed-city="Алматы (ALA)">Алматы (ALA)</button>
          </div>
          <div class="choice-grid">
            ${flightTypes
              .map((ft) => `<button type="button" class="choice-pill ${t.flightType === ft ? "is-selected" : ""}" data-ed-flight="${esc(ft)}">${esc(ft)}</button>`)
              .join("")}
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Сезон и туроператор РК</span>
          <div class="choice-grid">
            ${seasons
              .map((s) => `<button type="button" class="choice-pill ${t.season === s ? "is-selected" : ""}" data-ed-season="${esc(s)}">${esc(s)}</button>`)
              .join("")}
          </div>
          <div class="choice-grid">
            ${operators
              .map((op) => `<button type="button" class="choice-pill ${t.operator === op ? "is-selected" : ""}" data-ed-op="${esc(op)}">${esc(op)}</button>`)
              .join("")}
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Отель, звёздность и питание</span>
          <div class="apple-input-grid">
            <div class="apple-field">
              <label for="ed-hotel-input">Название отеля *</label>
              <input type="text" id="ed-hotel-input" class="apple-input" value="${esc(t.hotelName)}" placeholder="Например: Rixos Premium Belek" />
            </div>
            <div class="apple-field">
              <label for="ed-title-input">Короткий заголовок</label>
              <input type="text" id="ed-title-input" class="apple-input" value="${esc(t.title)}" placeholder="Семейный отдых 5* на первой линии" />
            </div>
          </div>
          <div class="choice-grid">
            ${STARS_LIST.map((st) => `<button type="button" class="choice-pill ${t.hotelStars === st ? "is-selected" : ""}" data-ed-stars="${esc(st)}">${esc(st)}</button>`).join("")}
          </div>
          <div class="choice-grid">
            ${MEALS_LIST.map((m) => `<button type="button" class="choice-pill ${t.meal === m ? "is-selected" : ""}" data-ed-meal="${esc(m)}">${esc(m)}</button>`).join("")}
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Дата вылета (календарь)</span>
          ${renderEditorCalendarHtml(t.dateFrom)}
        </div>

        <div class="group-block">
          <span class="group-label">Ночи, цена и валюта</span>
          <div class="apple-input-grid">
            <div class="apple-field">
              <label for="ed-nights-input">Ночей</label>
              <input type="number" id="ed-nights-input" class="apple-input" min="1" max="30" value="${esc(t.nights)}" />
            </div>
            <div class="apple-field">
              <label for="ed-price-input">Цена (число)</label>
              <input type="number" id="ed-price-input" class="apple-input" min="0" value="${esc(t.price)}" />
            </div>
            <div class="apple-field full">
              <label>Валюта</label>
              <div class="ios-segmented">
                <button type="button" class="ios-seg-btn ${t.currency === "₸" ? "is-active" : ""}" data-ed-curr="₸">Тенге (₸)</button>
                <button type="button" class="ios-seg-btn ${t.currency === "$" ? "is-active" : ""}" data-ed-curr="$">Доллар ($)</button>
              </div>
            </div>
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Промо-бейдж и описание</span>
          <div class="choice-grid">
            ${PROMO_BADGES.map(
              (b) => `<button type="button" class="choice-pill ${t.promoBadge === b ? "is-selected" : ""}" data-ed-badge="${esc(b)}">${b ? esc(b) : "Без бейджа"}</button>`
            ).join("")}
          </div>
          <textarea id="ed-desc-input" class="apple-textarea" placeholder="Краткие преимущества отеля и перелёта...">${esc(t.description)}</textarea>
        </div>

        <div class="group-block">
          <span class="group-label">Фотография карточки</span>
          <div class="asset-gallery">
            ${BUILTIN_IMAGES.map(
              (img) => `
                <button type="button" class="asset-option ${t.image === img.path ? "is-selected" : ""}" data-ed-img="${esc(img.path)}" title="${esc(img.label)}">
                  <img src="${esc(img.path)}" alt="${esc(img.label)}" />
                </button>
              `
            ).join("")}
          </div>
          <div class="upload-row">
            <label class="btn btn-glass tactile" style="min-height: 44px; padding: 0 14px; font-size: 13px; cursor: pointer;">
              Загрузить своё фото (сжатие авто)
              <input type="file" id="ed-upload-file" accept="image/*" style="display: none;" />
            </label>
            ${t.image ? `<img src="${esc(t.image)}" alt="Превью" class="upload-preview" id="ed-upload-preview" />` : ""}
          </div>
        </div>

        <div class="group-block">
          <label class="ios-toggle-row">
            <div>
              <div class="stepper-title">Активен на сайте</div>
              <div class="stepper-sub">Участвует в поиске мастера и подборках</div>
            </div>
            <input type="checkbox" id="ed-active-chk" class="ios-switch" ${t.active ? "checked" : ""} />
          </label>
          <label class="ios-toggle-row">
            <div>
              <div class="stepper-title">Показывать в «Горящие туры»</div>
              <div class="stepper-sub">Выводится на главной странице (до 4 карточек)</div>
            </div>
            <input type="checkbox" id="ed-hot-chk" class="ios-switch" ${t.isHot ? "checked" : ""} />
          </label>
        </div>
      </div>
    `;

    // Restore scroll position on internal re-renders
    body.scrollTop = prevScroll;
    state.edCalView.flipDir = "";

    // Bind editor controls
    $$("[data-ed-country]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.country = b.dataset.edCountry;
        const found = catalog && catalog.destinations.find((d) => d.country === t.country);
        if (found && found.resorts && found.resorts.length) {
          t.resort = found.resorts[0];
        } else if (t.country === "Другие направления") {
          t.resort = "";
        }
        renderTourModalBody();
      })
    );

    $$("[data-ed-resort-pill]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.resort = b.dataset.edResortPill;
        renderTourModalBody();
      })
    );

    $$("[data-ed-city]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.departureCity = b.dataset.edCity;
        renderTourModalBody();
      })
    );
    $$("[data-ed-flight]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.flightType = b.dataset.edFlight;
        renderTourModalBody();
      })
    );
    $$("[data-ed-season]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.season = b.dataset.edSeason;
        renderTourModalBody();
      })
    );
    $$("[data-ed-op]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.operator = b.dataset.edOp;
        renderTourModalBody();
      })
    );
    $$("[data-ed-stars]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.hotelStars = b.dataset.edStars;
        renderTourModalBody();
      })
    );
    $$("[data-ed-meal]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.meal = b.dataset.edMeal;
        renderTourModalBody();
      })
    );
    $$("[data-ed-curr]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.currency = b.dataset.edCurr;
        renderTourModalBody();
      })
    );
    $$("[data-ed-badge]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.promoBadge = b.dataset.edBadge;
        renderTourModalBody();
      })
    );
    $$("[data-ed-img]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.image = b.dataset.edImg;
        renderTourModalBody();
      })
    );

    // Custom Apple Calendar inside Editor
    $$("[data-ed-cal-nav]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = Number(btn.dataset.edCalNav);
        state.edCalView.flipDir = delta > 0 ? "next" : "prev";
        let m = state.edCalView.month + delta;
        let y = state.edCalView.year;
        if (m < 0) { m = 11; y -= 1; }
        if (m > 11) { m = 0; y += 1; }
        state.edCalView.month = m;
        state.edCalView.year = y;
        renderTourModalBody();
      });
    });

    $$("[data-ed-cal-day]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        t.dateFrom = isoToRuDate(btn.dataset.edCalDay);
        renderTourModalBody();
      });
    });

    const clearDateBtn = $("#ed-clear-date", body);
    if (clearDateBtn) {
      clearDateBtn.addEventListener("click", () => {
        t.dateFrom = "";
        renderTourModalBody();
      });
    }

    // Text inputs sync
    const syncMap = [
      ["#ed-country-input", "country"],
      ["#ed-resort-input", "resort"],
      ["#ed-hotel-input", "hotelName"],
      ["#ed-title-input", "title"],
      ["#ed-desc-input", "description"]
    ];
    syncMap.forEach(([id, key]) => {
      const el = $(id, body);
      if (el) el.addEventListener("input", () => (t[key] = el.value));
    });

    const nightsEl = $("#ed-nights-input", body);
    if (nightsEl) nightsEl.addEventListener("input", () => (t.nights = Number(nightsEl.value) || 7));
    const priceEl = $("#ed-price-input", body);
    if (priceEl) priceEl.addEventListener("input", () => (t.price = Number(priceEl.value) || 0));

    const actChk = $("#ed-active-chk", body);
    if (actChk) actChk.addEventListener("change", () => (t.active = actChk.checked));
    const hotChk = $("#ed-hot-chk", body);
    if (hotChk) hotChk.addEventListener("change", () => (t.isHot = hotChk.checked));

    // Client-side Canvas compression for uploaded photos
    const fileInput = $("#ed-upload-file", body);
    if (fileInput) {
      fileInput.addEventListener("change", () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const img = new Image();
          img.onload = () => {
            const maxDim = 800;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              const ratio = Math.min(maxDim / w, maxDim / h);
              w = Math.round(w * ratio);
              h = Math.round(h * ratio);
            }
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);
            t.image = canvas.toDataURL("image/jpeg", 0.78);
            renderTourModalBody();
            showToast("Фото сжато и добавлено к карточке");
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    window.requestAnimationFrame(() => syncSegmentedIndicators($("#tour-modal-sheet")));
  }

  function saveEditedTour() {
    const t = state.editingTour;
    if (!t) return;
    const countryVal = String(t.country || "").trim();
    if (!countryVal || countryVal === "Другие направления") {
      showToast("Укажите страну тура");
      return;
    }
    const clean = Object.assign({}, t, { country: countryVal });
    const isNew = Boolean(clean._isNew);
    delete clean._isNew;
    if (!clean.title.trim()) {
      clean.title = `${clean.country}${clean.resort ? ` • ${clean.resort}` : ""}`;
    }

    if (isNew) {
      state.content.tours.unshift(clean);
    } else {
      const idx = state.content.tours.findIndex((x) => x.id === clean.id);
      if (idx >= 0) state.content.tours[idx] = clean;
      else state.content.tours.unshift(clean);
    }

    closeTourModal();
    syncDraftAndStatus();
    renderToursList();
    showToast(
      isNew
        ? "Тур добавлен в локальный черновик — можно смотреть на сайте или публиковать"
        : "Изменения сохранены в локальный черновик"
    );
  }

  /* ------------------------------------------------------------------------
     Tab 2: Site Settings
     ------------------------------------------------------------------------ */

  function populateSettingsForm() {
    const s = state.content.settings || {};
    SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (el && s[key] !== undefined) el.value = s[key];
    });
  }

  function readSettingsFromForm() {
    SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (!el) return;
      state.content.settings[key] = NUMERIC_SETTINGS.has(key)
        ? Number(el.value) || 0
        : el.value.trim();
    });
  }

  /* ------------------------------------------------------------------------
     Tab 3: Publishing (Draft Preview, GitHub Contents API, JSON Backup)
     ------------------------------------------------------------------------ */

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return window.btoa(binary);
  }

  function setPublishStatus(kind, msg) {
    const box = $("#publish-status");
    if (!box) return;
    box.className = `publish-status is-${kind}`;
    box.textContent = msg;
  }

  async function publishToGitHub() {
    const tokenInput = $("#gh-token-input");
    const token = tokenInput ? tokenInput.value.trim() : "";
    if (!token) {
      setPublishStatus("error", "Вставьте GitHub Fine-Grained Token перед публикацией.");
      return;
    }

    window.localStorage.setItem(GITHUB_PAT_KEY, token);
    readSettingsFromForm();
    const jsonString = JSON.stringify(state.content, null, 2) + "\n";

    setPublishStatus("info", "Публикуем обновлённый content.json в GitHub...");

    try {
      const apiUrl = `https://api.github.com/repos/${GH_REPO}/contents/${GH_FILE_PATH}`;
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
      };

      // Fetch current file SHA
      const getRes = await fetch(`${apiUrl}?ref=${GH_BRANCH}`, { headers });
      let sha = undefined;
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      } else if (getRes.status !== 404) {
        const errBody = await getRes.json().catch(() => ({}));
        throw new Error(errBody.message || `Ошибка чтения файла (${getRes.status})`);
      }

      // PUT updated content.json
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: Object.assign({ "Content-Type": "application/json" }, headers),
        body: JSON.stringify({
          message: "Update Lara Travel tours and settings via Admin Cabinet",
          content: utf8ToBase64(jsonString),
          branch: GH_BRANCH,
          sha
        })
      });

      if (!putRes.ok) {
        const errBody = await putRes.json().catch(() => ({}));
        throw new Error(errBody.message || `Ошибка публикации (${putRes.status})`);
      }

      state.liveSnapshotJson = JSON.stringify(state.content);
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      updateStatusIndicator();
      setPublishStatus("success", "Опубликовано! Сайт обновится для всех через ~1 минуту.");
      showToast("Изменения опубликованы в GitHub");
    } catch (err) {
      setPublishStatus("error", `Не удалось опубликовать: ${err.message}`);
    }
  }

  function downloadContentJson() {
    readSettingsFromForm();
    const blob = new Blob([JSON.stringify(state.content, null, 2) + "\n"], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "content.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Файл content.json скачан");
  }

  /* ------------------------------------------------------------------------
     Mobile Swipe-Down to Dismiss Tour Editor Sheet
     ------------------------------------------------------------------------ */

  function initSheetSwipeDismiss() {
    const sheet = $("#tour-modal-sheet");
    const topHandle = $("#tour-modal-top");
    if (!sheet || !topHandle) return;

    let startY = 0;
    let deltaY = 0;
    let dragging = false;

    topHandle.addEventListener(
      "touchstart",
      (e) => {
        if (window.innerWidth > 767 || !e.touches.length) return;
        if (e.target.closest("button")) return;
        startY = e.touches[0].clientY;
        deltaY = 0;
        dragging = true;
        sheet.classList.add("is-dragging");
      },
      { passive: true }
    );

    topHandle.addEventListener(
      "touchmove",
      (e) => {
        if (!dragging || !e.touches.length) return;
        deltaY = Math.max(0, e.touches[0].clientY - startY);
        if (deltaY > 4) {
          sheet.style.transform = `translateY(${deltaY}px)`;
        }
      },
      { passive: true }
    );

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove("is-dragging");
      if (deltaY > 110) {
        closeTourModal();
      } else {
        sheet.style.transform = "";
      }
    };

    topHandle.addEventListener("touchend", endDrag, { passive: true });
    topHandle.addEventListener("touchcancel", endDrag, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Auth Gate & App Bootstrap
     ------------------------------------------------------------------------ */

  function showCabinet() {
    $("#admin-login-screen").style.display = "none";
    $("#admin-app").style.display = "block";
    loadContent(false);
  }

  function showLogin() {
    $("#admin-app").style.display = "none";
    $("#admin-login-screen").style.display = "flex";
  }

  function initAdminEvents() {
    // Login form (temporary draft credentials: admin / admin)
    const loginForm = $("#admin-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const user = ($("#login-username").value || "").trim();
        const pass = ($("#login-password").value || "").trim();
        const errBox = $("#login-error");
        if (user === "admin" && pass === "admin") {
          window.sessionStorage.setItem(AUTH_SESSION_KEY, "1");
          if (errBox) errBox.style.display = "none";
          showCabinet();
        } else if (errBox) {
          errBox.textContent = "Неверный логин или пароль (черновой доступ: admin / admin).";
          errBox.style.display = "block";
        }
      });
    }

    const logoutBtn = $("#admin-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        window.sessionStorage.removeItem(AUTH_SESSION_KEY);
        showLogin();
      });
    }

    // Tabs
    $$("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchAdminTab(btn.dataset.adminTab));
    });

    const quickPubBtn = $("#quick-go-publish-btn");
    if (quickPubBtn) {
      quickPubBtn.addEventListener("click", () => switchAdminTab("publish"));
    }

    // Search & filter
    const searchInput = $("#admin-tour-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.search = searchInput.value;
        renderToursList();
      });
    }

    $$("[data-tour-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filter = btn.dataset.tourFilter;
        $$("[data-tour-filter]").forEach((b) => b.classList.toggle("is-selected", b === btn));
        renderToursList();
      });
    });

    // Add / Edit Tour modal
    const addBtn = $("#add-tour-btn");
    if (addBtn) addBtn.addEventListener("click", () => openTourModal(null));
    const closeBtn = $("#tour-modal-close");
    const cancelBtn = $("#tour-modal-cancel");
    const saveBtn = $("#tour-modal-save");
    const backdrop = $("#tour-modal-backdrop");
    if (closeBtn) closeBtn.addEventListener("click", closeTourModal);
    if (cancelBtn) cancelBtn.addEventListener("click", closeTourModal);
    if (saveBtn) saveBtn.addEventListener("click", saveEditedTour);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeTourModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.editingTour) closeTourModal();
    });
    initSheetSwipeDismiss();

    // Instant Settings sync into local draft
    SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (el) {
        el.addEventListener("input", () => {
          readSettingsFromForm();
          syncDraftAndStatus();
        });
      }
    });

    // Draft preview & open site buttons
    const handleOpenPreview = () => {
      readSettingsFromForm();
      syncDraftAndStatus();
      window.location.href = "index.html";
    };

    const quickSaveBtn = $("#quick-save-draft-btn");
    const pubSaveBtn = $("#pub-save-preview-btn");
    if (quickSaveBtn) quickSaveBtn.addEventListener("click", handleOpenPreview);
    if (pubSaveBtn) pubSaveBtn.addEventListener("click", handleOpenPreview);

    // Download & Reset
    const dlBtn = $("#pub-download-btn");
    if (dlBtn) dlBtn.addEventListener("click", downloadContentJson);

    const resetBtn = $("#pub-reset-draft-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        await loadContent(true);
        showToast("Локальный черновик сброшен до опубликованной версии");
      });
    }

    // GitHub token restore & publish
    const tokenInput = $("#gh-token-input");
    if (tokenInput) {
      tokenInput.value = window.localStorage.getItem(GITHUB_PAT_KEY) || "";
    }

    const pubGhBtn = $("#pub-github-btn");
    if (pubGhBtn) pubGhBtn.addEventListener("click", publishToGitHub);

    const clearTokenBtn = $("#gh-clear-token-btn");
    if (clearTokenBtn) {
      clearTokenBtn.addEventListener("click", () => {
        window.localStorage.removeItem(GITHUB_PAT_KEY);
        if (tokenInput) tokenInput.value = "";
        showToast("Токен удалён из браузера");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initAdminEvents();
    if (window.sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
      showCabinet();
    } else {
      showLogin();
    }
  });
})();
