/**
 * Lara Travel — Interactive Application Script
 * Handles:
 * 1. Day / Night theme toggle (prefers-color-scheme + localStorage)
 * 2. Scroll progress bar, mobile menu, reveal observer & optional custom logo swap
 * 3. Hero quick search / jump bar synced with Direction Explorer & Inquiry Builder
 * 4. Data-driven Direction Explorer with local thematic visuals & graceful fallback
 * 5. Smart Multi-Service Inquiry Builder (Tours, Flights, Visas, Insurance)
 *    with dynamic child age inputs, live validation, WhatsApp deep-link & copy
 */

(function () {
  "use strict";

  const catalog = window.LARA_CATALOG;
  if (!catalog) {
    console.error("LARA_CATALOG is missing. Ensure data/catalog.js loads before app.js.");
    return;
  }

  const STORAGE_THEME_KEY = "lara_travel_theme";
  const WA_BASE_URL = `https://wa.me/${catalog.agency.whatsappNumber}?text=`;

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */

  function $(selector, scope = document) {
    return scope.querySelector(selector);
  }

  function $$(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  }

  function formatDateRu(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }

  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function showToast(message) {
    const toast = $("#app-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  function findCity(cityId) {
    return catalog.departureCities.find((c) => c.id === cityId);
  }

  function findSeason(seasonId) {
    return catalog.seasons.find((s) => s.id === seasonId);
  }

  function findFlightType(typeId) {
    return catalog.flightTypes.find((f) => f.id === typeId);
  }

  function findDestinationByCountry(countryName) {
    return catalog.destinations.find((d) => d.country === countryName);
  }

  function findDestinationById(destId) {
    return catalog.destinations.find((d) => d.id === destId);
  }

  function getVisualMeta(dest, dep) {
    const preset = (catalog.themeVisuals && catalog.themeVisuals[dest.theme]) || {
      image: "assets/theme-beach.svg",
      fallbackGradient: "linear-gradient(135deg, #0B3B52 0%, #00A8B5 55%, #F7941D 100%)"
    };
    return {
      image: (dep && dep.image) || dest.image || preset.image,
      alt: (dep && dep.imageAlt) || dest.imageAlt || dest.country,
      fallbackGradient: preset.fallbackGradient
    };
  }

  function getMediaFlightPillClass(flightTypeId) {
    if (flightTypeId === "direct-charter") return "media-pill-charter";
    if (flightTypeId === "direct-regular") return "media-pill-regular";
    return "media-pill-connecting";
  }

  /* ------------------------------------------------------------------------
     1. Theme Management (Day / Night)
     ------------------------------------------------------------------------ */

  function initTheme() {
    const root = document.documentElement;
    const toggleBtn = $("#theme-toggle");
    const labelEl = $("#theme-toggle-label");
    const sunIcon = $("#icon-sun");
    const moonIcon = $("#icon-moon");

    function applyTheme(theme) {
      root.setAttribute("data-theme", theme);
      if (labelEl) {
        labelEl.textContent = theme === "dark" ? "Ночь" : "День";
      }
      if (sunIcon && moonIcon) {
        sunIcon.style.display = theme === "dark" ? "none" : "block";
        moonIcon.style.display = theme === "dark" ? "block" : "none";
      }
      if (toggleBtn) {
        toggleBtn.setAttribute(
          "aria-label",
          theme === "dark" ? "Переключить на дневную тему" : "Переключить на ночную тему"
        );
      }
    }

    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        window.localStorage.setItem(STORAGE_THEME_KEY, next);
        applyTheme(next);
      });
    }

    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        if (!window.localStorage.getItem(STORAGE_THEME_KEY)) {
          applyTheme(e.matches ? "dark" : "light");
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress, Mobile Menu, Reveal Observer & Custom Logo
     ------------------------------------------------------------------------ */

  function initChrome() {
    const progressEl = $("#scroll-progress");
    if (progressEl) {
      const updateProgress = () => {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const pct = maxScroll > 0 ? Math.min(100, (scrollTop / maxScroll) * 100) : 0;
        progressEl.style.width = `${pct}%`;
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      updateProgress();
    }

    const menuBtn = $("#mobile-menu-btn");
    const drawer = $("#mobile-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      $$("a", drawer).forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window && revealEls.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // Optional custom logo swap (configure agency.customLogoPath in docs/data/catalog.js)
    const customLogo = catalog.agency.customLogoPath && catalog.agency.customLogoPath.trim();
    if (customLogo) {
      $$("[data-logo-slot]").forEach((slot) => {
        const img = document.createElement("img");
        img.src = customLogo;
        img.alt = "Логотип Lara Travel";
        img.className = "brand-logo-img";
        img.addEventListener("load", () => {
          if (img.naturalWidth > 0) {
            const fallback = slot.querySelector("[data-logo-fallback]");
            if (fallback) fallback.style.display = "none";
            slot.appendChild(img);
          }
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Populate Shared Catalog Selectors & Operator Strip
     ------------------------------------------------------------------------ */

  function populateSharedCatalogUI() {
    const quickCountry = $("#quick-country");
    if (quickCountry) {
      quickCountry.innerHTML =
        `<option value="all">Все направления (${catalog.destinations.length})</option>` +
        catalog.destinations
          .map((d) => `<option value="${d.id}">${d.country}</option>`)
          .join("");
    }

    const tourCity = $("#tour-city");
    if (tourCity) {
      tourCity.innerHTML = catalog.departureCities
        .map((c) => `<option value="${c.id}">${c.name}</option>`)
        .join("");
    }

    const tourCountry = $("#tour-country");
    if (tourCountry) {
      tourCountry.innerHTML =
        `<option value="">Выберите страну</option>` +
        catalog.destinations
          .map((d) => `<option value="${d.country}">${d.country}</option>`)
          .join("");
    }

    const tourOperator = $("#tour-operator");
    if (tourOperator) {
      tourOperator.innerHTML =
        `<option value="Любой">Любой туроператор РК</option>` +
        catalog.tourOperators
          .map((op) => `<option value="${op}">${op}</option>`)
          .join("");
    }

    const expCountry = $("#filter-country");
    if (expCountry) {
      expCountry.innerHTML =
        `<option value="all">Все страны (${catalog.destinations.length})</option>` +
        catalog.destinations
          .map((d) => `<option value="${d.id}">${d.country}</option>`)
          .join("");
    }

    const expOperator = $("#filter-operator");
    if (expOperator) {
      expOperator.innerHTML =
        `<option value="all">Все туроператоры РК</option>` +
        catalog.tourOperators
          .map((op) => `<option value="${op}">${op}</option>`)
          .join("");
    }

    const strip = $("#operators-strip");
    if (strip) {
      strip.innerHTML =
        `<span class="operators-strip-label">Работаем с туроператорами РК:</span>` +
        catalog.tourOperators
          .map((op) => `<span class="operator-pill">${op}</span>`)
          .join("");
    }

    const today = getTodayIso();
    $$('input[type="date"]').forEach((input) => {
      input.min = today;
    });
  }

  function updateTourResorts(countryName, preferredResort = "") {
    const resortSelect = $("#tour-resort");
    if (!resortSelect) return;
    const dest = findDestinationByCountry(countryName);
    if (!dest) {
      resortSelect.innerHTML = `<option value="Любой">Сначала выберите страну</option>`;
      return;
    }
    resortSelect.innerHTML =
      `<option value="Любой">Любой курорт</option>` +
      dest.resorts.map((r) => `<option value="${r}">${r}</option>`).join("");

    if (preferredResort && dest.resorts.includes(preferredResort)) {
      resortSelect.value = preferredResort;
    } else {
      resortSelect.value = "Любой";
    }
  }

  /* ------------------------------------------------------------------------
     4. Dynamic Child Age Inputs (Tours & Flights)
     ------------------------------------------------------------------------ */

  function renderChildAges(count, containerId, gridId, inputPrefix) {
    const box = $(containerId);
    const grid = $(gridId);
    if (!box || !grid) return;

    const existingValues = $$("input", grid).map((el) => el.value);

    if (count <= 0) {
      box.classList.remove("is-visible");
      grid.innerHTML = "";
      return;
    }

    box.classList.add("is-visible");
    grid.innerHTML = Array.from({ length: count }, (_, idx) => {
      const prevVal = existingValues[idx] !== undefined ? existingValues[idx] : "";
      const id = `${inputPrefix}-child-age-${idx + 1}`;
      return `
        <div class="field" style="grid-column: auto;">
          <label for="${id}">Возраст ребёнка ${idx + 1} (лет)</label>
          <input
            type="number"
            id="${id}"
            class="input child-age-input"
            min="0"
            max="17"
            placeholder="Напр.: 5"
            value="${prevVal}"
            inputmode="numeric"
          />
        </div>
      `;
    }).join("");
  }

  function collectChildAges(gridId, count) {
    if (count <= 0) return [];
    const inputs = $$(`${gridId} .child-age-input`);
    return inputs.map((el, i) => {
      const val = el.value.trim();
      return val !== "" ? `${val} лет` : `ребёнок ${i + 1} (возраст уточним)`;
    });
  }

  /* ------------------------------------------------------------------------
     5. Direction Explorer & Hero Quick Search Sync
     ------------------------------------------------------------------------ */

  const explorerState = {
    city: "all",
    season: "all",
    flightType: "all",
    country: "all",
    resort: "all",
    operator: "all"
  };

  function getActiveDepartureWindows() {
    const rows = [];
    catalog.destinations.forEach((dest) => {
      dest.departures.forEach((dep) => {
        if (!dep.active) return;
        const visual = getVisualMeta(dest, dep);
        rows.push({
          ...dep,
          countryId: dest.id,
          country: dest.country,
          region: dest.region,
          visaInfo: dest.visaInfo,
          offerHint: dest.offerHint || "",
          image: visual.image,
          imageAlt: visual.alt,
          fallbackGradient: visual.fallbackGradient
        });
      });
    });
    return rows;
  }

  function syncFilterControlsUI() {
    ["city", "season", "flightType"].forEach((group) => {
      $$(`[data-filter-group="${group}"]`).forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.filterValue === explorerState[group]);
      });
    });

    const expCountry = $("#filter-country");
    const expOperator = $("#filter-operator");
    if (expCountry) expCountry.value = explorerState.country;
    if (expOperator) expOperator.value = explorerState.operator;
  }

  function updateExplorerResorts() {
    const resortSelect = $("#filter-resort");
    if (!resortSelect) return;

    const allResorts = new Set();
    catalog.destinations.forEach((dest) => {
      if (explorerState.country !== "all" && dest.id !== explorerState.country) return;
      dest.resorts.forEach((r) => allResorts.add(r));
    });

    const sorted = Array.from(allResorts);
    resortSelect.innerHTML =
      `<option value="all">Все курорты</option>` +
      sorted.map((r) => `<option value="${r}">${r}</option>`).join("");

    if (!sorted.includes(explorerState.resort)) {
      explorerState.resort = "all";
    }
    resortSelect.value = explorerState.resort;
  }

  function renderExplorer() {
    const grid = $("#destinations-grid");
    const countEl = $("#results-count");
    if (!grid) return;

    const allWindows = getActiveDepartureWindows();
    const filtered = allWindows.filter((item) => {
      if (explorerState.city !== "all" && item.city !== explorerState.city) return false;
      if (explorerState.season !== "all" && item.season !== explorerState.season) return false;
      if (explorerState.flightType !== "all" && item.flightType !== explorerState.flightType) {
        return false;
      }
      if (explorerState.country !== "all" && item.countryId !== explorerState.country) {
        return false;
      }
      if (explorerState.resort !== "all" && !item.resorts.includes(explorerState.resort)) {
        return false;
      }
      if (explorerState.operator !== "all" && !item.operators.includes(explorerState.operator)) {
        return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = `Активных программ вылета: ${filtered.length}`;
    }

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>По выбранным фильтрам программ не найдено</h3>
          <p>Попробуйте выбрать другой город вылета (Шымкент или Алматы), стыковочный перелёт или сбросьте фильтры — мы также подбираем индивидуальные маршруты.</p>
          <button type="button" class="btn btn-secondary btn-sm" id="empty-reset-btn">Сбросить фильтры</button>
        </div>
      `;
      const resetBtn = $("#empty-reset-btn");
      if (resetBtn) resetBtn.addEventListener("click", resetExplorerFilters);
      return;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const city = findCity(item.city);
        const season = findSeason(item.season);
        const flight = findFlightType(item.flightType);
        const primaryResort =
          explorerState.resort !== "all" && item.resorts.includes(explorerState.resort)
            ? explorerState.resort
            : item.resorts[0];

        return `
          <article class="dest-card">
            <div class="dest-media" style="background: ${item.fallbackGradient};">
              <img
                src="${item.image}"
                alt="${item.imageAlt}"
                class="dest-media-img"
                loading="lazy"
                data-card-visual
              />
              <div class="dest-media-badges">
                <span class="media-pill media-pill-city">${city ? city.name : item.city}</span>
                <span class="media-pill ${getMediaFlightPillClass(item.flightType)}">
                  ${flight ? flight.shortLabel : item.flightType}
                </span>
              </div>
              <span class="dest-media-season">${season ? season.shortLabel : item.season} • ${item.nightsHint}</span>
            </div>

            <div class="dest-body">
              <div>
                <div class="dest-head">
                  <h3 class="dest-country">${item.country}</h3>
                  <span class="dest-region">${item.region}</span>
                </div>
                ${item.offerHint ? `<div class="dest-offer-hint">${item.offerHint}</div>` : ""}
              </div>

              <div class="dest-resorts">
                ${item.resorts.map((r) => `<span class="resort-chip">${r}</span>`).join("")}
              </div>

              <div class="dest-meta">
                <div><strong>Период вылетов:</strong> ${item.windowLabel}</div>
                <div>${item.note}</div>
                <div class="dest-operators"><strong>Туроператоры:</strong> ${item.operators.join(", ")}</div>
              </div>

              <button
                type="button"
                class="btn btn-secondary btn-sm dest-card-cta"
                data-select-direction
                data-country="${item.country}"
                data-resort="${primaryResort}"
                data-city="${item.city}"
                data-flight="${flight ? flight.label : ""}"
              >
                Выбрать направление
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    // Graceful fallback if any local/custom image ever fails to load
    $$("[data-card-visual]", grid).forEach((img) => {
      img.addEventListener("error", () => {
        img.style.display = "none";
      });
    });

    $$("[data-select-direction]", grid).forEach((btn) => {
      btn.addEventListener("click", () => {
        prefillTourInquiry({
          city: btn.dataset.city,
          country: btn.dataset.country,
          resort: btn.dataset.resort,
          flight: btn.dataset.flight,
          operator: explorerState.operator !== "all" ? explorerState.operator : ""
        });
      });
    });
  }

  function prefillTourInquiry({ city, country, resort, flight, operator }) {
    switchServiceTab("tours");

    const cityEl = $("#tour-city");
    const countryEl = $("#tour-country");
    const flightEl = $("#tour-flight-type");
    const operatorEl = $("#tour-operator");

    if (cityEl && city && city !== "all") cityEl.value = city;
    if (countryEl && country) {
      countryEl.value = country;
      updateTourResorts(country, resort || "");
    }
    if (flightEl && flight) flightEl.value = flight;
    if (operatorEl && operator) operatorEl.value = operator;

    updateMessagePreview();

    const builderCard = $("#inquiry-card");
    if (builderCard) {
      builderCard.scrollIntoView({ behavior: "smooth", block: "start" });
      builderCard.classList.add("is-highlighted");
      window.setTimeout(() => builderCard.classList.remove("is-highlighted"), 1600);
    }

    if (country) {
      const suffix = resort ? ` (${resort})` : "";
      const cityLabel = city && city !== "all" ? ` из ${city}` : "";
      showToast(`Выбрано: ${country}${suffix}${cityLabel}`);
    }
  }

  function resetExplorerFilters() {
    explorerState.city = "all";
    explorerState.season = "all";
    explorerState.flightType = "all";
    explorerState.country = "all";
    explorerState.resort = "all";
    explorerState.operator = "all";

    syncFilterControlsUI();
    updateExplorerResorts();
    renderExplorer();
  }

  function initExplorerAndHeroSearch() {
    // Explorer filter pills
    $$("[data-filter-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.dataset.filterGroup;
        explorerState[group] = btn.dataset.filterValue;
        syncFilterControlsUI();
        renderExplorer();
      });
    });

    const expCountry = $("#filter-country");
    const expResort = $("#filter-resort");
    const expOperator = $("#filter-operator");
    const resetBtn = $("#filter-reset");

    if (expCountry) {
      expCountry.addEventListener("change", () => {
        explorerState.country = expCountry.value;
        updateExplorerResorts();
        renderExplorer();
      });
    }

    if (expResort) {
      expResort.addEventListener("change", () => {
        explorerState.resort = expResort.value;
        renderExplorer();
      });
    }

    if (expOperator) {
      expOperator.addEventListener("change", () => {
        explorerState.operator = expOperator.value;
        renderExplorer();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetExplorerFilters);
    }

    // Hero Quick Search actions
    const quickFilterBtn = $("#quick-filter-btn");
    if (quickFilterBtn) {
      quickFilterBtn.addEventListener("click", () => {
        explorerState.city = $("#quick-city").value;
        explorerState.country = $("#quick-country").value;
        explorerState.season = $("#quick-season").value;
        explorerState.resort = "all";

        syncFilterControlsUI();
        updateExplorerResorts();
        renderExplorer();

        const destSection = $("#destinations");
        if (destSection) {
          destSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    const quickInquiryBtn = $("#quick-inquiry-btn");
    if (quickInquiryBtn) {
      quickInquiryBtn.addEventListener("click", () => {
        const city = $("#quick-city").value;
        const countryId = $("#quick-country").value;
        const dest = countryId !== "all" ? findDestinationById(countryId) : null;
        prefillTourInquiry({
          city: city !== "all" ? city : "CIT",
          country: dest ? dest.country : "",
          resort: "",
          flight: "",
          operator: ""
        });
      });
    }

    updateExplorerResorts();
    renderExplorer();
  }

  /* ------------------------------------------------------------------------
     6. Smart Multi-Service Inquiry Builder & WhatsApp Delivery
     ------------------------------------------------------------------------ */

  let activeService = "tours";
  let flightRouteMode = "roundtrip";
  let insuranceActiveRest = "Нет";

  function switchServiceTab(tabId) {
    activeService = tabId;
    $$(".service-tab").forEach((btn) => {
      const active = btn.dataset.tab === tabId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    $$(".tab-panel").forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === tabId);
    });
    clearFeedback();
    updateMessagePreview();
  }

  function clearFeedback() {
    const fb = $("#form-feedback");
    if (fb) {
      fb.className = "form-feedback";
      fb.textContent = "";
    }
    $$(".field.has-error").forEach((f) => f.classList.remove("has-error"));
    $$(".field-error").forEach((el) => (el.textContent = ""));
  }

  function setFieldError(inputId, message) {
    const input = $(`#${inputId}`);
    if (!input) return;
    const field = input.closest(".field");
    if (field) {
      field.classList.add("has-error");
      const err = field.querySelector(".field-error");
      if (err) err.textContent = message;
    }
  }

  function validateActiveForm() {
    clearFeedback();
    let firstErrorInput = null;
    const errors = [];

    function fail(inputId, msg) {
      setFieldError(inputId, msg);
      errors.push(msg);
      if (!firstErrorInput) firstErrorInput = $(`#${inputId}`);
    }

    if (activeService === "tours") {
      if (!$("#tour-country").value.trim()) {
        fail("tour-country", "Выберите страну отдыха");
      }
      if (!$("#tour-first-name").value.trim()) {
        fail("tour-first-name", "Укажите ваше имя");
      }
    } else if (activeService === "flights") {
      if (!$("#flight-from").value.trim()) {
        fail("flight-from", "Укажите город вылета");
      }
      if (!$("#flight-to").value.trim()) {
        fail("flight-to", "Укажите город прилёта");
      }
      if (!$("#flight-first-name").value.trim()) {
        fail("flight-first-name", "Укажите ваше имя");
      }
    } else if (activeService === "visas") {
      if (!$("#visa-country").value.trim()) {
        fail("visa-country", "Укажите страну для визы");
      }
      if (!$("#visa-first-name").value.trim()) {
        fail("visa-first-name", "Укажите ваше имя");
      }
    } else if (activeService === "insurance") {
      if (!$("#ins-country").value.trim()) {
        fail("ins-country", "Укажите страну поездки");
      }
      if (!$("#ins-first-name").value.trim()) {
        fail("ins-first-name", "Укажите ваше имя");
      }
    }

    if (errors.length) {
      const fb = $("#form-feedback");
      if (fb) {
        fb.className = "form-feedback is-error";
        fb.textContent = "Пожалуйста, заполните обязательные поля перед отправкой заявки.";
      }
      if (firstErrorInput) firstErrorInput.focus();
      return false;
    }
    return true;
  }

  function buildWhatsAppMessage() {
    const lines = [`Здравствуйте, ${catalog.agency.manager}! Оставляю заявку с сайта Lara Travel.`];
    lines.push("");

    if (activeService === "tours") {
      const city = findCity($("#tour-city").value);
      const country = $("#tour-country").value || "Не указана";
      const resort = $("#tour-resort").value || "Любой";
      const flightType = $("#tour-flight-type").value;
      const operator = $("#tour-operator").value;
      const date = formatDateRu($("#tour-date").value) || "Гибкие даты";
      const nights = $("#tour-nights").value;
      const adults = Number($("#tour-adults").value || 2);
      const children = Number($("#tour-children").value || 0);
      const childAges = collectChildAges("#tour-child-ages-grid", children);
      const stars = $("#tour-stars").value;
      const meal = $("#tour-meal").value;
      const budgetVal = $("#tour-budget").value.trim();
      const budgetCurrency = $("#tour-currency").value;
      const installment = $("#tour-installment").checked;
      const firstName = $("#tour-first-name").value.trim();
      const lastName = $("#tour-last-name").value.trim();
      const phone = $("#tour-phone").value.trim();
      const notes = $("#tour-notes").value.trim();

      lines.push("Услуга: Подбор тура");
      lines.push(`Город вылета: ${city ? city.name : $("#tour-city").value}`);
      lines.push(`Направление: ${country}${resort && resort !== "Любой" ? ` (${resort})` : ""}`);
      lines.push(`Тип перелёта: ${flightType}`);
      lines.push(`Туроператор: ${operator}`);
      lines.push(`Дата вылета: ${date} | Ночей: ${nights}`);
      lines.push(
        `Туристы: ${adults} взр.${children > 0 ? `, ${children} дет. (возраст: ${childAges.join(", ")})` : ""}`
      );
      lines.push(`Отель: ${stars} | Питание: ${meal}`);
      if (budgetVal) {
        lines.push(`Бюджет: ${budgetVal} ${budgetCurrency}`);
      }
      lines.push(
        `Рассрочка Kaspi (12/24 мес.) / Halyk Bank: ${installment ? "Да, нужна рассрочка" : "Не требуется"}`
      );
      lines.push("");
      lines.push(`Клиент: ${[firstName, lastName].filter(Boolean).join(" ") || "Не указано"}`);
      if (phone) lines.push(`Телефон: ${phone}`);
      if (notes) lines.push(`Пожелания: ${notes}`);
    } else if (activeService === "flights") {
      const from = $("#flight-from").value.trim() || "Не указан";
      const to = $("#flight-to").value.trim() || "Не указан";
      const departDate = formatDateRu($("#flight-depart").value) || "Уточнить";
      const returnDate =
        flightRouteMode === "roundtrip"
          ? formatDateRu($("#flight-return").value) || "Уточнить"
          : "В одну сторону";
      const adults = Number($("#flight-adults").value || 1);
      const children = Number($("#flight-children").value || 0);
      const childAges = collectChildAges("#flight-child-ages-grid", children);
      const cabin = $("#flight-class").value;
      const firstName = $("#flight-first-name").value.trim();
      const lastName = $("#flight-last-name").value.trim();
      const phone = $("#flight-phone").value.trim();
      const notes = $("#flight-notes").value.trim();

      lines.push("Услуга: Авиабилеты");
      lines.push(`Маршрут: ${from} → ${to} (${flightRouteMode === "roundtrip" ? "Туда и обратно" : "В одну сторону"})`);
      lines.push(`Вылет туда: ${departDate}`);
      if (flightRouteMode === "roundtrip") {
        lines.push(`Вылет обратно: ${returnDate}`);
      }
      lines.push(
        `Пассажиры: ${adults} взр.${children > 0 ? `, ${children} дет. (возраст: ${childAges.join(", ")})` : ""}`
      );
      lines.push(`Класс обслуживания: ${cabin}`);
      lines.push("");
      lines.push(`Клиент: ${[firstName, lastName].filter(Boolean).join(" ") || "Не указано"}`);
      if (phone) lines.push(`Телефон: ${phone}`);
      if (notes) lines.push(`Комментарий: ${notes}`);
    } else if (activeService === "visas") {
      const country = $("#visa-country").value.trim() || "Не указана";
      const purpose = $("#visa-purpose").value;
      const dates = $("#visa-dates").value.trim() || "Уточнить";
      const count = $("#visa-count").value || "1";
      const ages = $("#visa-ages").value.trim() || "Уточнить";
      const firstName = $("#visa-first-name").value.trim();
      const lastName = $("#visa-last-name").value.trim();
      const phone = $("#visa-phone").value.trim();
      const notes = $("#visa-notes").value.trim();

      lines.push("Услуга: Оформление визы");
      lines.push(`Страна: ${country}`);
      lines.push(`Цель поездки: ${purpose}`);
      lines.push(`Примерные даты: ${dates}`);
      lines.push(`Заявителей: ${count} | Возраст: ${ages}`);
      lines.push("");
      lines.push(`Клиент: ${[firstName, lastName].filter(Boolean).join(" ") || "Не указано"}`);
      if (phone) lines.push(`Телефон: ${phone}`);
      if (notes) lines.push(`Комментарий: ${notes}`);
    } else if (activeService === "insurance") {
      const country = $("#ins-country").value.trim() || "Не указана";
      const startDate = formatDateRu($("#ins-start").value) || "Уточнить";
      const endDate = formatDateRu($("#ins-end").value) || "Уточнить";
      const count = $("#ins-count").value || "1";
      const ages = $("#ins-ages").value.trim() || "Уточнить";
      const firstName = $("#ins-first-name").value.trim();
      const lastName = $("#ins-last-name").value.trim();
      const phone = $("#ins-phone").value.trim();
      const notes = $("#ins-notes").value.trim();

      lines.push("Услуга: Медицинская страховка");
      lines.push(`Страна поездки: ${country}`);
      lines.push(`Период: ${startDate} — ${endDate}`);
      lines.push(`Застрахованных: ${count} | Возраст: ${ages}`);
      lines.push(`Активный отдых / спорт: ${insuranceActiveRest}`);
      lines.push("");
      lines.push(`Клиент: ${[firstName, lastName].filter(Boolean).join(" ") || "Не указано"}`);
      if (phone) lines.push(`Телефон: ${phone}`);
      if (notes) lines.push(`Комментарий: ${notes}`);
    }

    return lines.join("\n");
  }

  function updateMessagePreview() {
    const pre = $("#message-preview-pre");
    if (pre) {
      pre.textContent = buildWhatsAppMessage();
    }
  }

  function initInquiryBuilder() {
    $$(".service-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchServiceTab(btn.dataset.tab));
    });

    const tourCountry = $("#tour-country");
    if (tourCountry) {
      tourCountry.addEventListener("change", () => {
        updateTourResorts(tourCountry.value);
        updateMessagePreview();
      });
    }

    const nightsSelect = $("#tour-nights");
    $$("[data-nights-preset]").forEach((pill) => {
      pill.addEventListener("click", () => {
        if (nightsSelect) nightsSelect.value = pill.dataset.nightsPreset;
        $$("[data-nights-preset]").forEach((p) => p.classList.toggle("is-active", p === pill));
        updateMessagePreview();
      });
    });

    const tourChildren = $("#tour-children");
    if (tourChildren) {
      tourChildren.addEventListener("change", () => {
        renderChildAges(
          Number(tourChildren.value || 0),
          "#tour-child-ages-box",
          "#tour-child-ages-grid",
          "tour"
        );
        updateMessagePreview();
      });
    }

    const flightChildren = $("#flight-children");
    if (flightChildren) {
      flightChildren.addEventListener("change", () => {
        renderChildAges(
          Number(flightChildren.value || 0),
          "#flight-child-ages-box",
          "#flight-child-ages-grid",
          "flight"
        );
        updateMessagePreview();
      });
    }

    $$("[data-route-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        flightRouteMode = btn.dataset.routeMode;
        $$("[data-route-mode]").forEach((b) => b.classList.toggle("is-active", b === btn));
        const returnField = $("#flight-return-field");
        if (returnField) {
          returnField.style.display = flightRouteMode === "roundtrip" ? "flex" : "none";
        }
        updateMessagePreview();
      });
    });

    $$("[data-active-rest]").forEach((btn) => {
      btn.addEventListener("click", () => {
        insuranceActiveRest = btn.dataset.activeRest;
        $$("[data-active-rest]").forEach((b) => b.classList.toggle("is-active", b === btn));
        updateMessagePreview();
      });
    });

    const builderCard = $("#inquiry-card");
    if (builderCard) {
      builderCard.addEventListener("input", updateMessagePreview);
      builderCard.addEventListener("change", updateMessagePreview);
    }

    const installmentCta = $("#installments-apply-btn");
    if (installmentCta) {
      installmentCta.addEventListener("click", () => {
        switchServiceTab("tours");
        const checkbox = $("#tour-installment");
        if (checkbox) checkbox.checked = true;
        updateMessagePreview();
        const card = $("#inquiry-card");
        if (card) {
          card.scrollIntoView({ behavior: "smooth", block: "start" });
          card.classList.add("is-highlighted");
          window.setTimeout(() => card.classList.remove("is-highlighted"), 1600);
        }
        showToast("Опция рассрочки Kaspi / Halyk включена в заявке");
      });
    }

    const waBtn = $("#submit-whatsapp-btn");
    if (waBtn) {
      waBtn.addEventListener("click", () => {
        if (!validateActiveForm()) return;
        const text = buildWhatsAppMessage();
        const url = `${WA_BASE_URL}${encodeURIComponent(text)}`;
        window.open(url, "_blank", "noopener,noreferrer");

        const fb = $("#form-feedback");
        if (fb) {
          fb.className = "form-feedback is-success";
          fb.textContent = "Открываем WhatsApp с готовой заявкой для Лауры (+7 775 541 44 48).";
        }
      });
    }

    const copyBtn = $("#copy-inquiry-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!validateActiveForm()) return;
        const text = buildWhatsAppMessage();
        const originalLabel = copyBtn.dataset.originalLabel || copyBtn.textContent.trim();
        copyBtn.dataset.originalLabel = originalLabel;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
          }

          copyBtn.textContent = "Скопировано ✓";
          showToast("Текст заявки скопирован в буфер обмена");
          window.setTimeout(() => {
            copyBtn.textContent = originalLabel;
          }, 2200);
        } catch (err) {
          console.error("Copy failed:", err);
          showToast("Не удалось скопировать — откройте предпросмотр ниже");
        }
      });
    }

    updateMessagePreview();
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initChrome();
    populateSharedCatalogUI();
    initExplorerAndHeroSearch();
    initInquiryBuilder();
  });
})();
