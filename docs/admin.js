/**
 * Lara Travel — Apple-Style Admin Cabinet Logic (`docs/admin.html`)
 *
 * Features:
 * - Draft login gate (`admin` / `admin`, session persisted in `sessionStorage`)
 * - Full CRUD for tours & promos with quick Active / Hot iOS switches
 * - Client-side Canvas image compression + built-in local `docs/assets/` gallery
 * - Editable site settings (promo banner, contacts, installments, 2GIS)
 * - Draft preview in `localStorage` (`lara_travel_content_draft_v1`), JSON download,
 *   and 1-click GitHub Contents API publishing (token stored ONLY in localStorage)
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

  let state = {
    content: { settings: {}, tours: [] },
    filter: "all",
    search: "",
    editingTour: null,
    isDirty: false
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
     Theme Switcher
     ------------------------------------------------------------------------ */

  function initTheme() {
    const root = document.documentElement;
    const btn = $("#theme-toggle");
    const label = $("#theme-toggle-label");
    const sun = $("#icon-sun");
    const moon = $("#icon-moon");

    function apply(theme) {
      root.setAttribute("data-theme", theme);
      if (label) label.textContent = theme === "dark" ? "Ночь" : "День";
      if (sun && moon) {
        sun.style.display = theme === "dark" ? "none" : "block";
        moon.style.display = theme === "dark" ? "block" : "none";
      }
    }

    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    const dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    apply(saved || (dark ? "dark" : "light"));

    if (btn) {
      btn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        window.localStorage.setItem(STORAGE_THEME_KEY, next);
        apply(next);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Load Content (content.json + localStorage draft)
     ------------------------------------------------------------------------ */

  async function loadContent(ignoreDraft = false) {
    let base = { settings: {}, tours: [] };
    try {
      const res = await fetch(`data/content.json?v=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (json && typeof json === "object") base = json;
      }
    } catch (err) {
      console.warn("Failed loading data/content.json:", err);
    }

    let draftLoaded = false;
    if (!ignoreDraft) {
      try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const draft = JSON.parse(raw);
          if (draft && typeof draft === "object") {
            base = draft;
            draftLoaded = true;
          }
        }
      } catch (e) {
        console.warn("Draft parse ignored.");
      }
    }

    state.content = {
      settings: Object.assign({}, base.settings || {}),
      tours: Array.isArray(base.tours) ? base.tours.map((t) => Object.assign({}, t)) : []
    };
    state.isDirty = draftLoaded;

    updateStatusIndicator();
    renderToursList();
    populateSettingsForm();
    updatePublishStats();
  }

  function updateStatusIndicator() {
    const el = $("#admin-draft-indicator");
    if (!el) return;
    if (window.localStorage.getItem(DRAFT_STORAGE_KEY)) {
      el.textContent = "Есть локальный черновик — виден на этом устройстве до публикации в GitHub";
    } else if (state.isDirty) {
      el.textContent = "Есть несохранённые изменения — сохраните черновик или опубликуйте";
    } else {
      el.textContent = "Синхронизировано с docs/data/content.json";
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

  function saveDraftToLocalStorage() {
    readSettingsFromForm();
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state.content));
    state.isDirty = true;
    updateStatusIndicator();
    updatePublishStats();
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
                <h3 class="admin-tour-title">${esc(t.country)} • ${esc(t.resort)} — ${esc(t.hotelName || t.title)}</h3>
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
                <button type="button" class="btn btn-glass tactile" style="min-height: 38px; padding: 0 14px; font-size: 13px;" data-edit-tour="${esc(t.id)}">Редактировать</button>
                <button type="button" class="btn btn-danger-soft tactile" style="min-height: 38px; padding: 0 14px; font-size: 13px;" data-delete-tour="${esc(t.id)}">Удалить</button>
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
          state.isDirty = true;
          updateStatusIndicator();
          updatePublishStats();
          renderToursList();
        }
      });
    });

    $$("[data-toggle-hot]", listEl).forEach((chk) => {
      chk.addEventListener("change", () => {
        const tour = state.content.tours.find((x) => x.id === chk.dataset.toggleHot);
        if (tour) {
          tour.isHot = chk.checked;
          state.isDirty = true;
          updateStatusIndicator();
          updatePublishStats();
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
        state.isDirty = true;
        updateStatusIndicator();
        updatePublishStats();
        renderToursList();
        showToast("Тур удалён (сохраните черновик или опубликуйте)");
      });
    });
  }

  /* ------------------------------------------------------------------------
     Add / Edit Tour Modal Sheet (Zero Native <select>)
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
    state.editingTour = existingTour ? Object.assign({}, existingTour, { _isNew: false }) : createBlankTour();
    const titleEl = $("#tour-modal-title");
    if (titleEl) titleEl.textContent = existingTour ? "Редактировать тур" : "Новый тур / акция";
    renderTourModalBody();
    const backdrop = $("#tour-modal-backdrop");
    if (backdrop) {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }
    document.body.classList.add("modal-open");
  }

  function closeTourModal() {
    const backdrop = $("#tour-modal-backdrop");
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

    const countries = catalog ? catalog.destinations.map((d) => d.country) : ["Турция", "Египет", "ОАЭ", "Таиланд", "Вьетнам"];
    const operators = catalog ? catalog.tourOperators : ["Selfie Travel", "Kazunion", "PEGAS Touristik", "ANEX Tour", "KOMPAS", "ABK"];
    const seasons = catalog ? catalog.seasons.map((s) => s.label) : ["Зимний сезон 2026–2027", "Летний сезон 2027", "Круглогодичные"];
    const flightTypes = ["Прямой чартер", "Прямой регулярный", "Стыковочный перелёт"];

    body.innerHTML = `
      <div class="step-stage" style="animation: none;">
        <div class="group-block">
          <span class="group-label">Страна</span>
          <div class="choice-grid">
            ${countries
              .map(
                (c) => `<button type="button" class="choice-pill ${t.country === c ? "is-selected" : ""}" data-ed-country="${esc(c)}">${esc(c)}</button>`
              )
              .join("")}
          </div>
          <div class="apple-input-grid" style="margin-top: 6px;">
            <div class="apple-field">
              <label for="ed-country-input">Страна *</label>
              <input type="text" id="ed-country-input" class="apple-input" value="${esc(t.country)}" />
            </div>
            <div class="apple-field">
              <label for="ed-resort-input">Курорт *</label>
              <input type="text" id="ed-resort-input" class="apple-input" value="${esc(t.resort)}" placeholder="Белек, Дубай, Пхукет..." />
            </div>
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
          <span class="group-label">Дата вылета, ночи и цена</span>
          <div class="apple-input-grid">
            <div class="apple-field">
              <label for="ed-date-input">Дата вылета</label>
              <input type="text" id="ed-date-input" class="apple-input" value="${esc(t.dateFrom)}" placeholder="Например: 15.05.2027" />
            </div>
            <div class="apple-field">
              <label for="ed-nights-input">Ночей</label>
              <input type="number" id="ed-nights-input" class="apple-input" min="1" max="30" value="${esc(t.nights)}" />
            </div>
            <div class="apple-field">
              <label for="ed-price-input">Цена (число)</label>
              <input type="number" id="ed-price-input" class="apple-input" min="0" value="${esc(t.price)}" />
            </div>
            <div class="apple-field">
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
            <label class="btn btn-glass tactile" style="min-height: 40px; padding: 0 14px; font-size: 13px; cursor: pointer;">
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
              <div class="stepper-sub">Выводится на главной странице (до 6 карточек)</div>
            </div>
            <input type="checkbox" id="ed-hot-chk" class="ios-switch" ${t.isHot ? "checked" : ""} />
          </label>
        </div>
      </div>
    `;

    // Bind editor controls
    $$("[data-ed-country]", body).forEach((b) =>
      b.addEventListener("click", () => {
        t.country = b.dataset.edCountry;
        const found = catalog && catalog.destinations.find((d) => d.country === t.country);
        if (found && found.resorts.length) t.resort = found.resorts[0];
        renderTourModalBody();
      })
    );
    $$("[data-ed-city]", body).forEach((b) => b.addEventListener("click", () => { t.departureCity = b.dataset.edCity; renderTourModalBody(); }));
    $$("[data-ed-flight]", body).forEach((b) => b.addEventListener("click", () => { t.flightType = b.dataset.edFlight; renderTourModalBody(); }));
    $$("[data-ed-season]", body).forEach((b) => b.addEventListener("click", () => { t.season = b.dataset.edSeason; renderTourModalBody(); }));
    $$("[data-ed-op]", body).forEach((b) => b.addEventListener("click", () => { t.operator = b.dataset.edOp; renderTourModalBody(); }));
    $$("[data-ed-stars]", body).forEach((b) => b.addEventListener("click", () => { t.hotelStars = b.dataset.edStars; renderTourModalBody(); }));
    $$("[data-ed-meal]", body).forEach((b) => b.addEventListener("click", () => { t.meal = b.dataset.edMeal; renderTourModalBody(); }));
    $$("[data-ed-curr]", body).forEach((b) => b.addEventListener("click", () => { t.currency = b.dataset.edCurr; renderTourModalBody(); }));
    $$("[data-ed-badge]", body).forEach((b) => b.addEventListener("click", () => { t.promoBadge = b.dataset.edBadge; renderTourModalBody(); }));
    $$("[data-ed-img]", body).forEach((b) => b.addEventListener("click", () => { t.image = b.dataset.edImg; renderTourModalBody(); }));

    // Text inputs sync
    const syncMap = [
      ["#ed-country-input", "country"],
      ["#ed-resort-input", "resort"],
      ["#ed-hotel-input", "hotelName"],
      ["#ed-title-input", "title"],
      ["#ed-date-input", "dateFrom"],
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
  }

  function saveEditedTour() {
    const t = state.editingTour;
    if (!t) return;
    if (!t.country.trim()) {
      showToast("Укажите страну тура");
      return;
    }
    const clean = Object.assign({}, t);
    const isNew = Boolean(clean._isNew);
    delete clean._isNew;
    if (!clean.title.trim()) {
      clean.title = `${clean.country} • ${clean.resort || clean.hotelName || "Тур"}`;
    }

    if (isNew) {
      state.content.tours.unshift(clean);
    } else {
      const idx = state.content.tours.findIndex((x) => x.id === clean.id);
      if (idx >= 0) state.content.tours[idx] = clean;
      else state.content.tours.unshift(clean);
    }

    state.isDirty = true;
    closeTourModal();
    renderToursList();
    updateStatusIndicator();
    updatePublishStats();
    showToast(isNew ? "Новый тур добавлен" : "Изменения тура сохранены");
  }

  /* ------------------------------------------------------------------------
     Tab 2: Site Settings
     ------------------------------------------------------------------------ */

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
    "twoGisReviewsCount",
    "twoGisUrl",
    "twoGisQuote"
  ];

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
      state.content.settings[key] =
        key === "twoGisReviewsCount" ? Number(el.value) || 0 : el.value.trim();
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

      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      state.isDirty = false;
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
      btn.addEventListener("click", () => {
        const target = btn.dataset.adminTab;
        $$("[data-admin-tab]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        $$("[data-admin-panel]").forEach((p) => {
          p.classList.toggle("is-active", p.dataset.adminPanel === target);
        });
        if (target === "publish") {
          readSettingsFromForm();
          updatePublishStats();
        }
      });
    });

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

    // Add Tour modal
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

    // Settings dirty tracking
    SETTING_KEYS.forEach((key) => {
      const el = $(`#set-${key}`);
      if (el) {
        el.addEventListener("input", () => {
          state.isDirty = true;
          updateStatusIndicator();
        });
      }
    });

    // Draft preview & open site buttons
    const handleSaveAndOpen = () => {
      saveDraftToLocalStorage();
      showToast("Черновик сохранён — открываем сайт для предпросмотра");
      window.location.href = "index.html";
    };

    const quickSaveBtn = $("#quick-save-draft-btn");
    const pubSaveBtn = $("#pub-save-preview-btn");
    if (quickSaveBtn) quickSaveBtn.addEventListener("click", handleSaveAndOpen);
    if (pubSaveBtn) pubSaveBtn.addEventListener("click", handleSaveAndOpen);

    // Download & Reset
    const dlBtn = $("#pub-download-btn");
    if (dlBtn) dlBtn.addEventListener("click", downloadContentJson);

    const resetBtn = $("#pub-reset-draft-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", async () => {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        await loadContent(true);
        showToast("Локальный черновик сброшен");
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
