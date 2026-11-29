/**
 * Lara Travel — Two-Mode Apple Admin Cabinet («Простой» & «Профи») (`docs/admin.js`)
 *
 * - Mode «Простой»: fast daily tour management (search, filters, Active/Hot switches,
 *   Edit, 1-click Duplicate, Delete, Add/Edit sheet with custom Apple Calendar)
 * - Mode «Профи»: full no-code customizer in 6 Apple Liquid Glass cards
 *   (Logo avatar & favicon, Hero backdrop + dimming + orbs + default theme + accent palette,
 *   Texts + advantages + section visibility, Active services + hot limit + featured countries,
 *   Contacts + WhatsApp greeting + 2GIS + Instagram/Telegram, GitHub publish + payload KB + JSON export/import + reset)
 */

(function () {
  "use strict";

  const catalog = window.LARA_CATALOG;
  const ui = window.LARA_UI;
  if (!catalog || !ui) return;

  const {
    MONTHS_RU,
    WEEKDAYS_RU,
    escapeHtml: esc,
    toIso,
    isoToRuDate,
    ruDateToIso,
    formatPrice,
    showToast,
    syncSegmentedIndicators,
    applyBrandAndAppearance,
    compressImageFile,
    isTourExpired
  } = ui;

  const STORAGE_THEME_KEY = "lara_travel_theme";
  const DRAFT_STORAGE_KEY = "lara_travel_content_draft_v1";
  const AUTH_SESSION_KEY = "lara_admin_auth_v1";
  const ADMIN_MODE_KEY = "lara_admin_mode_v1";
  const GITHUB_PAT_KEY = "lara_github_pat_v1";
  const GH_REPO = "KingKemal/lara-travel";
  const GH_FILE_PATH = "docs/data/content.json";
  const GH_BRANCH = "main";

  const PROMO_BADGES = ["", "Хит", "Акция", "Горящий", "Рассрочка 0%"];
  const STARS_LIST = ["3*", "4*", "5*", "5* DeLuxe"];
  const MEALS_LIST = ["RO", "BB", "HB", "FB", "AI", "UAI"];

  const TEXT_SETTING_KEYS = [
    "agencyName",
    "agencySub",
    "manager",
    "promoBanner",
    "tagline",
    "subtitle",
    "hotSectionTitle",
    "hotSectionSub",
    "installmentsTitle",
    "installmentsText",
    "footerDisclaimer",
    "phoneDisplay",
    "whatsappNumber",
    "whatsappGreeting",
    "email",
    "address",
    "district",
    "hours",
    "hoursNote",
    "twoGisRating",
    "twoGisRatingsCount",
    "twoGisReviewsCount",
    "twoGisUrl",
    "twoGisQuote",
    "twoGisQuoteAuthor",
    "instagramUrl",
    "telegramUrl"
  ];
  const NUMERIC_SETTINGS = new Set(["twoGisRatingsCount", "twoGisReviewsCount"]);

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  const state = {
    mode: window.localStorage.getItem(ADMIN_MODE_KEY) === "pro" ? "pro" : "simple",
    content: { settings: catalog.cloneDefaults(), tours: [] },
    liveSnapshotJson: "",
    filter: "all",
    search: "",
    editingTour: null,
    confirmResetDefaults: false,
    edCalView: { year: new Date().getFullYear(), month: new Date().getMonth(), flipDir: "" }
  };

  window.addEventListener("resize", () => syncSegmentedIndicators(document), { passive: true });

  /* ------------------------------------------------------------------------
     Theme Switcher (Synced with Main Site)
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
     Canonical Content Normalization, Sync Status & Payload Size
     ------------------------------------------------------------------------ */

  function normalizeContent(raw) {
    return {
      settings: catalog.mergeSettings(raw && raw.settings),
      tours: Array.isArray(raw && raw.tours) ? raw.tours.map((t) => Object.assign({}, t)) : []
    };
  }

  function isContentUnsynced() {
    if (!state.liveSnapshotJson) return Boolean(window.localStorage.getItem(DRAFT_STORAGE_KEY));
    return JSON.stringify(state.content) !== state.liveSnapshotJson;
  }

  function updatePayloadIndicator() {
    const jsonBytes = new TextEncoder().encode(JSON.stringify(state.content, null, 2)).length;
    const kb = (jsonBytes / 1024).toFixed(1);
    const txt = $("#payload-size-text");
    const badge = $("#payload-size-badge");
    const isWarn = jsonBytes > 650 * 1024;
    if (txt) txt.textContent = `Размер content.json: ${kb} КБ`;
    if (badge) {
      badge.classList.toggle("is-warn", isWarn);
      badge.textContent = isWarn ? "Много тяжёлых фото (>650 КБ)" : "Оптимально";
    }
  }

  function refreshAdminBrandPreview() {
    const s = state.content.settings;
    applyBrandAndAppearance(s);
    $$("[data-admin-brand-name]").forEach((el) => {
      el.textContent = s.agencyName || "Lara Travel";
    });
    const logoLabel = $("#logo-status-label");
    if (logoLabel) {
      logoLabel.textContent = s.logoDataUrl
        ? "Установлен свой логотип (обновлён везде + favicon)"
        : "Стандартный векторный логотип";
    }
  }

  function syncDraftAndStatus() {
    const unsynced = isContentUnsynced();
    if (unsynced) {
      try {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state.content));
      } catch (e) {
        showToast("Превышен лимит памяти браузера — уменьшите количество загруженных фото");
      }
    } else {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    }
    refreshAdminBrandPreview();
    updateStatusIndicator();
    updatePublishStats();
    updatePayloadIndicator();
  }

  async function loadContent(ignoreDraft = false) {
    let remote = normalizeContent({});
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
          if (draft && typeof draft === "object") working = normalizeContent(draft);
        }
      } catch (e) {
        console.warn("Draft parse ignored.");
      }
    }

    state.content = working;
    refreshAdminBrandPreview();
    updateStatusIndicator();
    renderToursList();
    populateProForm();
    updatePublishStats();
    updatePayloadIndicator();
    applyAdminMode(state.mode);
  }

  function updateStatusIndicator() {
    const pill = $("#admin-sync-pill");
    const pillText = $("#admin-sync-pill-text");
    const desc = $("#admin-draft-indicator");
    const unsynced = isContentUnsynced();

    if (pill && pillText) {
      pill.classList.toggle("is-unsynced", unsynced);
      pill.classList.toggle("is-synced", !unsynced);
      pillText.textContent = unsynced ? "Есть неопубликованные правки" : "Синхронизировано с сайтом";
    }
    if (desc) {
      desc.textContent = unsynced
        ? "Черновик мгновенно применён локально — проверьте главную страницу или опубликуйте для всех"
        : "Все изменения совпадают с опубликованным docs/data/content.json";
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

  /* ------------------------------------------------------------------------
     Mode Switcher: «Простой» ↔ «Профи»
     ------------------------------------------------------------------------ */

  function applyAdminMode(mode) {
    state.mode = mode === "pro" ? "pro" : "simple";
    window.localStorage.setItem(ADMIN_MODE_KEY, state.mode);

    $$("[data-admin-mode]").forEach((btn) => {
      const active = btn.dataset.adminMode === state.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    $$("[data-mode-panel]").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.modePanel === state.mode);
    });

    const hint = $("#admin-mode-hint");
    if (hint) {
      hint.textContent =
        state.mode === "simple"
          ? "Ежедневный режим: обновляйте горящие туры, цены и даты за 30 секунд."
          : "Режим «Профи»: полная настройка логотипа, фона, цветовой палитры, секций, услуг и резервных копий.";
    }

    window.requestAnimationFrame(() => {
      syncSegmentedIndicators(document);
      window.setTimeout(() => syncSegmentedIndicators(document), 60);
    });
  }

  /* ------------------------------------------------------------------------
     Mode A («Простой»): Tours & Promos CRUD + 1-Click Duplicate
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
      .map((t) => {
        const expired = isTourExpired(t);
        const realIdx = state.content.tours.findIndex((x) => x.id === t.id);
        const canUp = realIdx > 0;
        const canDown = realIdx >= 0 && realIdx < state.content.tours.length - 1;
        const perText = t.pricePer === "2" ? "за 2 чел." : "за 1 чел.";
        return `
          <article class="admin-tour-card glass-card ${t.active ? "" : "is-inactive"} ${expired ? "is-expired" : ""}" data-card-id="${esc(t.id)}">
            <div class="admin-tour-top">
              <img class="admin-tour-thumb" src="${esc(t.image || "assets/cat-beach.jpg")}" alt="${esc(t.title || t.country)}" />
              <div class="admin-tour-meta">
                <div class="tour-card-head-row">
                  <div class="tour-badges-inline">
                    ${expired ? `<span class="expired-tour-chip">Дата прошла</span>` : ""}
                    ${t.promoBadge ? `<span class="hot-promo-chip">${esc(t.promoBadge)}</span>` : ""}
                    <span style="font-size: 12px; color: var(--text-tertiary);">${esc(t.departureCity)} • ${esc(t.flightType)}</span>
                  </div>
                  <div class="tour-sort-group" role="group" aria-label="Порядок карточки">
                    <button type="button" class="tour-sort-btn tactile" data-move-tour="${esc(t.id)}:-1" ${canUp ? "" : "disabled"} title="Поднять выше" aria-label="Поднять выше">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>
                    </button>
                    <button type="button" class="tour-sort-btn tactile" data-move-tour="${esc(t.id)}:1" ${canDown ? "" : "disabled"} title="Опустить ниже" aria-label="Опустить ниже">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
                    </button>
                  </div>
                </div>
                <h3 class="admin-tour-title">${esc(t.country)}${t.resort ? ` • ${esc(t.resort)}` : ""} — ${esc(t.hotelName || t.title)}</h3>
                <div class="admin-tour-sub">${esc(t.hotelStars)} • ${esc(t.meal)} • ${esc(t.dateFrom || "Даты по запросу")} • ${esc(t.nights)} ноч. • ${esc(t.operator)}</div>
                <div class="admin-tour-price">от ${esc(formatPrice(t.price, t.currency))} <span class="admin-tour-price-per">• ${perText}</span></div>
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
                <button type="button" class="btn btn-glass tactile admin-card-btn" data-dup-tour="${esc(t.id)}">Дублировать</button>
                <button type="button" class="btn btn-danger-soft tactile admin-card-btn" data-delete-tour="${esc(t.id)}">Удалить</button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    $$("[data-move-tour]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        const [tourId, deltaStr] = btn.dataset.moveTour.split(":");
        const delta = Number(deltaStr);
        const idx = state.content.tours.findIndex((x) => x.id === tourId);
        const nextIdx = idx + delta;
        if (idx < 0 || nextIdx < 0 || nextIdx >= state.content.tours.length) return;
        const temp = state.content.tours[idx];
        state.content.tours[idx] = state.content.tours[nextIdx];
        state.content.tours[nextIdx] = temp;
        syncDraftAndStatus();
        renderToursList();
        showToast("Порядок карточек обновлён");
      });
    });

    $$("[data-toggle-active]", listEl).forEach((chk) => {
      chk.addEventListener("change", () => {
        const tour = state.content.tours.find((x) => x.id === chk.dataset.toggleActive);
        if (tour) {
          tour.active = chk.checked;
          syncDraftAndStatus();
          renderToursList();
          showToast(tour.active ? "Тур активирован" : "Тур скрыт с витрины");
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

    $$("[data-dup-tour]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = state.content.tours.findIndex((x) => x.id === btn.dataset.dupTour);
        if (idx < 0) return;
        const src = state.content.tours[idx];
        const copy = Object.assign({}, src, {
          id: `tour-${Date.now()}`,
          title: `${src.title || src.country} (копия)`
        });
        state.content.tours.splice(idx + 1, 0, copy);
        syncDraftAndStatus();
        renderToursList();
        showToast("Карточка тура продублирована");
      });
    });

    $$("[data-delete-tour]", listEl).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.content.tours = state.content.tours.filter((x) => x.id !== btn.dataset.deleteTour);
        syncDraftAndStatus();
        renderToursList();
        showToast("Тур удалён из черновика");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Tour Editor Modal + Custom Apple Calendar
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
    const todayIso = toIso(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
    const { year, month, flipDir } = state.edCalView;
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    let dayCells = "<span></span>".repeat(startOffset);
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = toIso(new Date(year, month, d));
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
          <div class="ed-date-sub">Выберите день в календаре или оставьте «По запросу»</div>
        </div>
        ${selectedRuDate ? `<button type="button" class="choice-pill" id="ed-clear-date">По запросу</button>` : ""}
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
        <div class="cal-weekdays">${WEEKDAYS_RU.map((w) => `<span>${w}</span>`).join("")}</div>
        <div class="cal-days${flipClass}">${dayCells}</div>
      </div>
    `;
  }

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
      pricePer: "1",
      promoBadge: "Горящий",
      description: "",
      image: "assets/cat-family.jpg",
      _isNew: true
    };
  }

  function openTourModal(existingTour) {
    state.editingTour = existingTour
      ? Object.assign({ pricePer: "1" }, existingTour, {
          pricePer: existingTour.pricePer === "2" ? "2" : "1",
          _isNew: false
        })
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

    const catalogCountries = catalog.destinations.map((d) => d.country);
    const operators = catalog.tourOperators;
    const seasons = catalog.seasons.map((s) => s.label);
    const flightTypes = ["Прямой чартер", "Прямой регулярный", "Стыковочный перелёт"];

    const isKnownStandardCountry =
      catalogCountries.includes(t.country) && t.country !== "Другие направления";
    const showCustomCountryInput = !isKnownStandardCountry;
    const selectedDest = catalog.destinations.find((d) => d.country === t.country);
    const suggestedResorts = selectedDest && Array.isArray(selectedDest.resorts) ? selectedDest.resorts : [];
    const hotLimit = state.content.settings.hotToursLimit || 4;

    const prevScroll = body.scrollTop;

    body.innerHTML = `
      <div class="step-stage" style="animation: none;">
        <div class="group-block">
          <span class="group-label">Страна и курорт</span>
          <div class="choice-grid">
            ${catalogCountries
              .map((c) => {
                const isSel = c === "Другие направления" ? showCustomCountryInput : t.country === c;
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
                    .map((r) => `<button type="button" class="choice-pill ${t.resort === r ? "is-selected" : ""}" data-ed-resort-pill="${esc(r)}">${esc(r)}</button>`)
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
            ${flightTypes.map((ft) => `<button type="button" class="choice-pill ${t.flightType === ft ? "is-selected" : ""}" data-ed-flight="${esc(ft)}">${esc(ft)}</button>`).join("")}
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Сезон и туроператор РК</span>
          <div class="choice-grid">
            ${seasons.map((s) => `<button type="button" class="choice-pill ${t.season === s ? "is-selected" : ""}" data-ed-season="${esc(s)}">${esc(s)}</button>`).join("")}
          </div>
          <div class="choice-grid">
            ${operators.map((op) => `<button type="button" class="choice-pill ${t.operator === op ? "is-selected" : ""}" data-ed-op="${esc(op)}">${esc(op)}</button>`).join("")}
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
            <div class="apple-field full">
              <label>Расчёт цены</label>
              <div class="ios-segmented">
                <button type="button" class="ios-seg-btn ${(t.pricePer || "1") !== "2" ? "is-active" : ""}" data-ed-priceper="1">За 1 чел.</button>
                <button type="button" class="ios-seg-btn ${t.pricePer === "2" ? "is-active" : ""}" data-ed-priceper="2">За 2 чел.</button>
              </div>
            </div>
          </div>
        </div>

        <div class="group-block">
          <span class="group-label">Промо-бейдж и описание</span>
          <div class="choice-grid">
            ${PROMO_BADGES.map((b) => `<button type="button" class="choice-pill ${t.promoBadge === b ? "is-selected" : ""}" data-ed-badge="${esc(b)}">${b ? esc(b) : "Без бейджа"}</button>`).join("")}
          </div>
          <textarea id="ed-desc-input" class="apple-textarea" placeholder="Краткие преимущества отеля и перелёта...">${esc(t.description)}</textarea>
        </div>

        <div class="group-block">
          <span class="group-label">Фотография карточки</span>
          <div class="asset-gallery">
            ${catalog.builtinPhotos
              .map(
                (img) => `
                  <button type="button" class="asset-option ${t.image === img.path ? "is-selected" : ""}" data-ed-img="${esc(img.path)}" title="${esc(img.label)}">
                    <img src="${esc(img.path)}" alt="${esc(img.label)}" />
                    <span class="asset-option-caption">${esc(img.label)}</span>
                  </button>
                `
              )
              .join("")}
          </div>
          <div class="upload-row">
            <label class="btn btn-glass tactile btn-compact" style="cursor: pointer;">
              Загрузить своё фото (авто-сжатие)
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
              <div class="stepper-title">Показывать в «Горящие подборки»</div>
              <div class="stepper-sub">Выводится на главной странице (до ${hotLimit} карточек)</div>
            </div>
            <input type="checkbox" id="ed-hot-chk" class="ios-switch" ${t.isHot ? "checked" : ""} />
          </label>
        </div>
      </div>
    `;

    body.scrollTop = prevScroll;
    state.edCalView.flipDir = "";

    $$("[data-ed-country]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.country = b.dataset.edCountry;
        const found = catalog.destinations.find((d) => d.country === t.country);
        if (found && found.resorts && found.resorts.length) t.resort = found.resorts[0];
        else if (t.country === "Другие направления") t.resort = "";
        renderTourModalBody();
      })
    );
    $$("[data-ed-resort-pill]", body).forEach((b) => b.addEventListener("click", () => { t.resort = b.dataset.edResortPill; renderTourModalBody(); }));
    $$("[data-ed-city]", body).forEach((b) => b.addEventListener("click", () => { t.departureCity = b.dataset.edCity; renderTourModalBody(); }));
    $$("[data-ed-flight]", body).forEach((b) => b.addEventListener("click", () => { t.flightType = b.dataset.edFlight; renderTourModalBody(); }));
    $$("[data-ed-season]", body).forEach((b) => b.addEventListener("click", () => { t.season = b.dataset.edSeason; renderTourModalBody(); }));
    $$("[data-ed-op]", body).forEach((b) => b.addEventListener("click", () => { t.operator = b.dataset.edOp; renderTourModalBody(); }));
    $$("[data-ed-stars]", body).forEach((b) => b.addEventListener("click", () => { t.hotelStars = b.dataset.edStars; renderTourModalBody(); }));
    $$("[data-ed-meal]", body).forEach((b) => b.addEventListener("click", () => { t.meal = b.dataset.edMeal; renderTourModalBody(); }));
    $$("[data-ed-curr]", body).forEach((b) => b.addEventListener("click", () => { t.currency = b.dataset.edCurr; renderTourModalBody(); }));
    $$("[data-ed-priceper]", body).forEach((b) => b.addEventListener("click", () => { t.pricePer = b.dataset.edPriceper; renderTourModalBody(); }));
    $$("[data-ed-badge]", body).forEach((b) => b.addEventListener("click", () => { t.promoBadge = b.dataset.edBadge; renderTourModalBody(); }));
    $$("[data-ed-img]", body).forEach((b) => b.addEventListener("click", () => { t.image = b.dataset.edImg; renderTourModalBody(); }));

    $$("[data-ed-cal-nav]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = Number(btn.dataset.edCalNav);
        state.edCalView.flipDir = delta > 0 ? "next" : "prev";
        const next = new Date(state.edCalView.year, state.edCalView.month + delta, 1);
        state.edCalView.year = next.getFullYear();
        state.edCalView.month = next.getMonth();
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
    if (clearDateBtn) clearDateBtn.addEventListener("click", () => { t.dateFrom = ""; renderTourModalBody(); });

    [
      ["#ed-country-input", "country"],
      ["#ed-resort-input", "resort"],
      ["#ed-hotel-input", "hotelName"],
      ["#ed-title-input", "title"],
      ["#ed-desc-input", "description"]
    ].forEach(([id, key]) => {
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

    const fileInput = $("#ed-upload-file", body);
    if (fileInput) {
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        try {
          t.image = await compressImageFile(file, { maxWidth: 800, maxHeight: 800, preserveAlpha: false, quality: 0.78 });
          renderTourModalBody();
          showToast("Фото сжато и прикреплено к туру");
        } catch (err) {
          showToast(err.message || "Ошибка загрузки фото");
        }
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

    if (isNew) state.content.tours.unshift(clean);
    else {
      const idx = state.content.tours.findIndex((x) => x.id === clean.id);
      if (idx >= 0) state.content.tours[idx] = clean;
      else state.content.tours.unshift(clean);
    }

    closeTourModal();
    syncDraftAndStatus();
    renderToursList();
    showToast(isNew ? "Тур добавлен в черновик" : "Изменения тура сохранены");
  }

  /* ------------------------------------------------------------------------
     Mode B («Профи»): Full No-Code Site Customizer Population & Sync
     ------------------------------------------------------------------------ */

  function renderBackdropGallery() {
    const wrap = $("#pro-backdrop-gallery");
    if (!wrap) return;
    const cur = state.content.settings.heroBackdrop || "";
    const isCustomData = cur.startsWith("data:image/");

    const itemsHtml = catalog.builtinPhotos
      .map(
        (p) => `
          <button type="button" class="asset-option ${cur === p.path ? "is-selected" : ""}" data-pro-bg="${esc(p.path)}" title="${esc(p.label)}">
            <img src="${esc(p.path)}" alt="${esc(p.label)}" />
            <span class="asset-option-caption">${esc(p.label)}</span>
          </button>
        `
      )
      .join("");

    const customHtml = isCustomData
      ? `
        <button type="button" class="asset-option is-selected" data-pro-bg="${esc(cur)}">
          <img src="${esc(cur)}" alt="Свой загруженный фон" />
          <span class="asset-option-caption">Свой фон</span>
        </button>
      `
      : "";

    wrap.innerHTML = itemsHtml + customHtml;
    $$("[data-pro-bg]", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.content.settings.heroBackdrop = btn.dataset.proBg;
        syncDraftAndStatus();
        renderBackdropGallery();
        showToast("Фон главного экрана обновлён");
      });
    });
  }

  function renderAccentPresets() {
    const grid = $("#pro-accent-grid");
    if (!grid) return;
    const cur = state.content.settings.accentPreset || "lara";
    grid.innerHTML = Object.values(catalog.accentPresets)
      .map(
        (p) => `
          <button type="button" class="accent-preset-btn tactile ${cur === p.id ? "is-selected" : ""}" data-accent-id="${esc(p.id)}">
            <span class="accent-swatch" style="background: ${p.swatch};"></span>
            <span>${esc(p.label)}</span>
          </button>
        `
      )
      .join("");

    $$("[data-accent-id]", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        state.content.settings.accentPreset = btn.dataset.accentId;
        syncDraftAndStatus();
        renderAccentPresets();
      });
    });
  }

  function renderAdvantagesEditor() {
    const box = $("#pro-advantages-list");
    if (!box) return;
    const list = Array.isArray(state.content.settings.advantages)
      ? state.content.settings.advantages
      : [];

    box.innerHTML = list
      .map(
        (val, idx) => `
          <div class="adv-item-row">
            <input type="text" class="apple-input" data-adv-idx="${idx}" value="${esc(val)}" placeholder="Короткое преимущество агентства" />
            <button type="button" class="adv-remove-btn tactile" data-adv-remove="${idx}" aria-label="Удалить пункт" ${list.length <= 1 ? "disabled" : ""}>
              <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        `
      )
      .join("");

    $$("[data-adv-idx]", box).forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.advIdx);
        state.content.settings.advantages[idx] = inp.value;
        syncDraftAndStatus();
      });
    });

    $$("[data-adv-remove]", box).forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.content.settings.advantages.length <= 1) return;
        state.content.settings.advantages.splice(Number(btn.dataset.advRemove), 1);
        syncDraftAndStatus();
        renderAdvantagesEditor();
      });
    });
  }

  function renderFeaturedCountriesPicker() {
    const box = $("#pro-featured-countries");
    const countEl = $("#featured-countries-count");
    if (!box) return;

    const selected = new Set(state.content.settings.featuredCountries || []);
    if (countEl) countEl.textContent = `${selected.size} из ${catalog.destinations.length}`;

    box.innerHTML = catalog.destinations
      .map((d) => {
        const isSel = selected.has(d.country);
        return `<button type="button" class="choice-pill ${isSel ? "is-selected" : ""}" data-feat-country="${esc(d.country)}">${esc(d.country)}</button>`;
      })
      .join("");

    $$("[data-feat-country]", box).forEach((btn) => {
      btn.addEventListener("click", () => {
        const country = btn.dataset.featCountry;
        const set = new Set(state.content.settings.featuredCountries || []);
        if (set.has(country)) {
          if (set.size <= 2) {
            showToast("Оставьте минимум 2 страны на первом экране");
            return;
          }
          set.delete(country);
        } else {
          set.add(country);
        }
        state.content.settings.featuredCountries = catalog.destinations
          .map((d) => d.country)
          .filter((c) => set.has(c));
        syncDraftAndStatus();
        renderFeaturedCountriesPicker();
      });
    });
  }

  function populateProForm() {
    const s = state.content.settings;

    TEXT_SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (el && s[key] !== undefined) el.value = s[key];
    });

    // Hero dimming slider
    const dimSlider = $("#set-heroDimming");
    const dimVal = $("#hero-dimming-val");
    if (dimSlider) dimSlider.value = String(s.heroDimming ?? 30);
    if (dimVal) dimVal.textContent = `${s.heroDimming ?? 30}%`;

    // Ambient orbs & Language Switcher
    const orbsChk = $("#set-ambientOrbs");
    if (orbsChk) orbsChk.checked = s.ambientOrbs !== false;
    const langChk = $("#set-showLanguageSwitcher");
    if (langChk) langChk.checked = s.showLanguageSwitcher !== false;
    const autoTrChk = $("#set-autoTranslate");
    if (autoTrChk) autoTrChk.checked = s.autoTranslate !== false;

    // Default theme segmented
    $$("[data-def-theme]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.defTheme === (s.defaultTheme || "system"));
    });

    // Hot tours limit segmented
    $$("[data-hot-limit]").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.hotLimit) === Number(s.hotToursLimit || 4));
    });

    // Section toggles
    $$("[data-sec-toggle]").forEach((chk) => {
      const key = chk.dataset.secToggle;
      chk.checked = !(s.sections && s.sections[key] === false);
    });

    // Service toggles
    $$("[data-svc-toggle]").forEach((chk) => {
      const key = chk.dataset.svcToggle;
      chk.checked = !(s.services && s.services[key] === false);
    });

    renderBackdropGallery();
    renderAccentPresets();
    renderAdvantagesEditor();
    renderFeaturedCountriesPicker();
    window.requestAnimationFrame(() => {
      syncSegmentedIndicators(document);
      window.setTimeout(() => syncSegmentedIndicators(document), 60);
    });
  }

  function readTextSettingsIntoState() {
    const s = state.content.settings;
    TEXT_SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (!el) return;
      s[key] = NUMERIC_SETTINGS.has(key) ? Number(el.value) || 0 : el.value.trim();
    });
  }

  /* ------------------------------------------------------------------------
     GitHub Publishing, JSON Backup Export / Import & Safe Resets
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
    const savedToken = window.localStorage.getItem(GITHUB_PAT_KEY) || "";
    const token = (tokenInput && tokenInput.value.trim()) || savedToken.trim();

    if (!token) {
      applyAdminMode("pro");
      const pubCard = $("#pro-publish-card");
      if (pubCard) pubCard.scrollIntoView({ behavior: "smooth", block: "center" });
      if (tokenInput) tokenInput.focus();
      setPublishStatus("info", "Вставьте GitHub Fine-Grained Token один раз — далее публикация будет работать в 1 клик.");
      showToast("Вставьте GitHub Token в карточке «Публикация»");
      return;
    }

    window.localStorage.setItem(GITHUB_PAT_KEY, token);
    if (tokenInput) tokenInput.value = token;
    readTextSettingsIntoState();
    const jsonString = JSON.stringify(state.content, null, 2) + "\n";

    setPublishStatus("info", "Публикуем обновлённый content.json в GitHub...");
    showToast("Публикуем изменения на сайт...");

    try {
      const apiUrl = `https://api.github.com/repos/${GH_REPO}/contents/${GH_FILE_PATH}`;
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28"
      };

      const getRes = await fetch(`${apiUrl}?ref=${GH_BRANCH}`, { headers });
      let sha = undefined;
      if (getRes.ok) {
        const meta = await getRes.json();
        sha = meta.sha;
      } else if (getRes.status !== 404) {
        const errBody = await getRes.json().catch(() => ({}));
        throw new Error(errBody.message || `Ошибка чтения файла (${getRes.status})`);
      }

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
      setPublishStatus("success", "Опубликовано! Сайт обновится для всех посетителей через ~1 минуту.");
      showToast("Опубликовано в GitHub Pages");
    } catch (err) {
      applyAdminMode("pro");
      setPublishStatus("error", `Не удалось опубликовать: ${err.message}`);
      showToast("Ошибка публикации — проверьте токен в карточке «Публикация»");
    }
  }

  function downloadContentJson() {
    readTextSettingsIntoState();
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
    showToast("Резервная копия content.json скачана");
  }

  function handleImportJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target.result || ""));
        if (!parsed || typeof parsed !== "object" || (!parsed.settings && !Array.isArray(parsed.tours))) {
          throw new Error("Некорректная структура JSON (ожидаются поля settings и tours)");
        }
        state.content = normalizeContent(parsed);
        syncDraftAndStatus();
        renderToursList();
        populateProForm();
        setPublishStatus("success", `Импортировано туров: ${state.content.tours.length}. Проверьте предпросмотр или опубликуйте.`);
        showToast("Резервная копия успешно загружена");
      } catch (err) {
        setPublishStatus("error", `Ошибка импорта JSON: ${err.message}`);
        showToast("Не удалось импортировать файл JSON");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  /* ------------------------------------------------------------------------
     Mobile Swipe-Down Sheet Dismiss
     ------------------------------------------------------------------------ */

  function initSheetSwipeDismiss() {
    const sheet = $("#tour-modal-sheet");
    const topHandle = $("#tour-modal-top");
    if (!sheet || !topHandle) return;

    let startY = 0;
    let deltaY = 0;
    let dragging = false;

    topHandle.addEventListener("touchstart", (e) => {
      if (window.innerWidth > 767 || !e.touches.length || e.target.closest("button")) return;
      startY = e.touches[0].clientY;
      deltaY = 0;
      dragging = true;
      sheet.classList.add("is-dragging");
    }, { passive: true });

    topHandle.addEventListener("touchmove", (e) => {
      if (!dragging || !e.touches.length) return;
      deltaY = Math.max(0, e.touches[0].clientY - startY);
      if (deltaY > 4) sheet.style.transform = `translateY(${deltaY}px)`;
    }, { passive: true });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove("is-dragging");
      if (deltaY > 110) closeTourModal();
      else sheet.style.transform = "";
    };

    topHandle.addEventListener("touchend", endDrag, { passive: true });
    topHandle.addEventListener("touchcancel", endDrag, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Auth Gate & Event Wiring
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
    // Draft login gate: admin / admin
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

    // Simple / Pro Mode Switcher
    $$("[data-admin-mode]").forEach((btn) => {
      btn.addEventListener("click", () => applyAdminMode(btn.dataset.adminMode));
    });

    // Quick Preview & Publish triggers
    const openPreview = () => {
      readTextSettingsIntoState();
      syncDraftAndStatus();
      window.location.href = "index.html";
    };
    const qPrev = $("#quick-preview-btn");
    if (qPrev) qPrev.addEventListener("click", openPreview);
    $$("[data-trigger-preview]").forEach((b) => b.addEventListener("click", openPreview));

    const qPub = $("#quick-publish-btn");
    if (qPub) qPub.addEventListener("click", publishToGitHub);
    $$("[data-trigger-publish]").forEach((b) => b.addEventListener("click", publishToGitHub));

    // Mode A: Search, Filter & Modal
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

    // Mode B Card 1: Logo upload & reset
    const logoFile = $("#pro-logo-file");
    if (logoFile) {
      logoFile.addEventListener("change", async () => {
        const file = logoFile.files && logoFile.files[0];
        if (!file) return;
        try {
          state.content.settings.logoDataUrl = await compressImageFile(file, {
            maxWidth: 256,
            maxHeight: 256,
            preserveAlpha: true,
            quality: 0.9
          });
          syncDraftAndStatus();
          showToast("Новый логотип установлен");
        } catch (err) {
          showToast(err.message || "Не удалось обработать логотип");
        }
        logoFile.value = "";
      });
    }

    const logoReset = $("#pro-logo-reset");
    if (logoReset) {
      logoReset.addEventListener("click", () => {
        state.content.settings.logoDataUrl = "";
        syncDraftAndStatus();
        showToast("Восстановлен стандартный логотип Lara Travel");
      });
    }

    // Mode B Card 2: Hero backdrop upload, pure gradient, dimming, orbs, default theme, accent reset
    const bgFile = $("#pro-backdrop-file");
    if (bgFile) {
      bgFile.addEventListener("change", async () => {
        const file = bgFile.files && bgFile.files[0];
        if (!file) return;
        try {
          state.content.settings.heroBackdrop = await compressImageFile(file, {
            maxWidth: 1600,
            maxHeight: 1000,
            preserveAlpha: false,
            quality: 0.78
          });
          syncDraftAndStatus();
          renderBackdropGallery();
          showToast("Свой фон сжат и установлен");
        } catch (err) {
          showToast(err.message || "Ошибка загрузки фона");
        }
        bgFile.value = "";
      });
    }

    const bgNone = $("#pro-backdrop-none");
    if (bgNone) {
      bgNone.addEventListener("click", () => {
        state.content.settings.heroBackdrop = "none";
        syncDraftAndStatus();
        renderBackdropGallery();
        showToast("Включён чистый градиент без фото");
      });
    }

    const dimSlider = $("#set-heroDimming");
    const dimVal = $("#hero-dimming-val");
    if (dimSlider) {
      dimSlider.addEventListener("input", () => {
        const val = Number(dimSlider.value) || 0;
        state.content.settings.heroDimming = val;
        if (dimVal) dimVal.textContent = `${val}%`;
        syncDraftAndStatus();
      });
    }

    const orbsChk = $("#set-ambientOrbs");
    if (orbsChk) {
      orbsChk.addEventListener("change", () => {
        state.content.settings.ambientOrbs = orbsChk.checked;
        syncDraftAndStatus();
      });
    }

    const langSwitchChk = $("#set-showLanguageSwitcher");
    if (langSwitchChk) {
      langSwitchChk.addEventListener("change", () => {
        state.content.settings.showLanguageSwitcher = langSwitchChk.checked;
        syncDraftAndStatus();
        showToast(langSwitchChk.checked ? "Переключатель RU / KZ / UZ включён" : "Переключатель языка скрыт");
      });
    }

    const autoTranslateChk = $("#set-autoTranslate");
    if (autoTranslateChk) {
      autoTranslateChk.addEventListener("change", () => {
        state.content.settings.autoTranslate = autoTranslateChk.checked;
        syncDraftAndStatus();
        showToast(autoTranslateChk.checked ? "Автоперевод новых текстов включён" : "Автоперевод выключен — свои тексты показываются на русском");
      });
    }

    $$("[data-def-theme]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.content.settings.defaultTheme = btn.dataset.defTheme;
        $$("[data-def-theme]").forEach((b) => b.classList.toggle("is-active", b === btn));
        syncSegmentedIndicators($("#pro-default-theme-seg").parentElement);
        syncDraftAndStatus();
      });
    });

    const accentReset = $("#pro-accent-reset");
    if (accentReset) {
      accentReset.addEventListener("click", () => {
        state.content.settings.accentPreset = "lara";
        syncDraftAndStatus();
        renderAccentPresets();
        showToast("Возвращён фирменный акцент Lara Travel");
      });
    }

    // Mode B Card 3: Text inputs, advantages add, section toggles
    TEXT_SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (el) {
        el.addEventListener("input", () => {
          readTextSettingsIntoState();
          syncDraftAndStatus();
        });
      }
    });

    const addAdvBtn = $("#pro-add-advantage");
    if (addAdvBtn) {
      addAdvBtn.addEventListener("click", () => {
        if (!Array.isArray(state.content.settings.advantages)) {
          state.content.settings.advantages = [];
        }
        state.content.settings.advantages.push("Новое преимущество агентства");
        syncDraftAndStatus();
        renderAdvantagesEditor();
      });
    }

    $$("[data-sec-toggle]").forEach((chk) => {
      chk.addEventListener("change", () => {
        state.content.settings.sections[chk.dataset.secToggle] = chk.checked;
        syncDraftAndStatus();
      });
    });

    // Mode B Card 4: Services toggles & Hot tours limit
    $$("[data-svc-toggle]").forEach((chk) => {
      chk.addEventListener("change", () => {
        const key = chk.dataset.svcToggle;
        const nextServices = Object.assign({}, state.content.settings.services, { [key]: chk.checked });
        if (!Object.values(nextServices).some(Boolean)) {
          chk.checked = true;
          showToast("Хотя бы одна услуга должна оставаться активной");
          return;
        }
        state.content.settings.services = nextServices;
        syncDraftAndStatus();
      });
    });

    $$("[data-hot-limit]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.content.settings.hotToursLimit = Number(btn.dataset.hotLimit);
        $$("[data-hot-limit]").forEach((b) => b.classList.toggle("is-active", b === btn));
        syncSegmentedIndicators($("#pro-hot-limit-seg").parentElement);
        syncDraftAndStatus();
      });
    });

    // Mode B Card 6: GitHub Publish, Backup Export/Import & Safe Resets
    const tokenInput = $("#gh-token-input");
    if (tokenInput) tokenInput.value = window.localStorage.getItem(GITHUB_PAT_KEY) || "";

    const pubGhBtn = $("#pub-github-btn");
    if (pubGhBtn) pubGhBtn.addEventListener("click", publishToGitHub);

    const clearTokenBtn = $("#gh-clear-token-btn");
    if (clearTokenBtn) {
      clearTokenBtn.addEventListener("click", () => {
        window.localStorage.removeItem(GITHUB_PAT_KEY);
        if (tokenInput) tokenInput.value = "";
        showToast("GitHub-токен удалён из браузера");
      });
    }

    const dlBtn = $("#pub-download-btn");
    if (dlBtn) dlBtn.addEventListener("click", downloadContentJson);

    const importInput = $("#pub-import-file");
    if (importInput) {
      importInput.addEventListener("change", () => {
        const file = importInput.files && importInput.files[0];
        if (file) handleImportJsonFile(file);
        importInput.value = "";
      });
    }

    const resetDraftBtn = $("#pub-reset-draft-btn");
    if (resetDraftBtn) {
      resetDraftBtn.addEventListener("click", async () => {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        await loadContent(true);
        showToast("Локальный черновик сброшен к опубликованной версии");
      });
    }

    // Two-tap non-blocking reset to factory defaults
    const resetDefBtn = $("#pub-reset-defaults-btn");
    if (resetDefBtn) {
      resetDefBtn.addEventListener("click", () => {
        if (!state.confirmResetDefaults) {
          state.confirmResetDefaults = true;
          resetDefBtn.textContent = "Нажмите ещё раз для подтверждения сброса";
          window.clearTimeout(resetDefBtn._t);
          resetDefBtn._t = window.setTimeout(() => {
            state.confirmResetDefaults = false;
            resetDefBtn.textContent = "Сбросить настройки к стандартным";
          }, 4000);
          return;
        }
        state.confirmResetDefaults = false;
        resetDefBtn.textContent = "Сбросить настройки к стандартным";
        state.content.settings = catalog.cloneDefaults();
        syncDraftAndStatus();
        populateProForm();
        showToast("Настройки сайта возвращены к стандартным");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    if (ui.initHeaderScroll) ui.initHeaderScroll();
    initAdminEvents();
    if (window.sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
      showCabinet();
    } else {
      showLogin();
    }
  });
})();
