/**
 * Lara Travel — Production Interactive Application Script
 * Handles:
 * 1. Day / Night theme toggle (prefers-color-scheme + localStorage)
 * 2. Tactile UI micro-animations (cursor glow sheen, magnetic primary CTAs, touch ripples, scroll reveals)
 * 3. Optional official Tourvisor module auto-mount + live Tourvisor launcher
 * 4. Hero quick search & Data-driven Direction Explorer with local visual fallback
 * 5. Synchronized 4-tab WhatsApp Inquiry Builder with dynamic child ages
 * 6. Built-in zero-backend interactive Chat Assistant -> live WhatsApp with Laura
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
  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE_POINTER =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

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

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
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
      image: "assets/cat-beach.jpg",
      fallbackImage: "assets/theme-beach.svg",
      fallbackGradient: "linear-gradient(135deg, #0B3B52 0%, #00A8B5 55%, #F7941D 100%)"
    };
    return {
      image: (dep && dep.image) || dest.image || preset.image,
      fallbackImage: preset.fallbackImage || "",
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
      if (labelEl) labelEl.textContent = theme === "dark" ? "Ночь" : "День";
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
     2. Tactile Micro-Animations (Cursor Glow, Magnetic CTAs, Ripples, Reveal)
     ------------------------------------------------------------------------ */

  function bindGlowSurfaces(rootScope = document) {
    if (REDUCED_MOTION || !FINE_POINTER) return;
    $$(".glow-surface", rootScope).forEach((el) => {
      if (el.dataset.glowBound) return;
      el.dataset.glowBound = "1";
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
      });
    });
  }

  function bindMagneticButtons(rootScope = document) {
    if (REDUCED_MOTION || !FINE_POINTER) return;
    $$(".btn-magnetic", rootScope).forEach((btn) => {
      if (btn.dataset.magneticBound) return;
      btn.dataset.magneticBound = "1";
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        const relY = (e.clientY - rect.top) / rect.height - 0.5;
        const moveX = relX * 10;
        const moveY = relY * 8;
        btn.style.transform = `translate(${moveX.toFixed(1)}px, ${(moveY - 2).toFixed(1)}px) scale(1.025)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  function initGlobalRipples() {
    if (REDUCED_MOTION) return;
    document.addEventListener("pointerdown", (e) => {
      const host = e.target.closest(".ripple-host");
      if (!host) return;
      const rect = host.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 0.9;
      const wave = document.createElement("span");
      wave.className = "ripple-wave";
      wave.style.width = `${size}px`;
      wave.style.height = `${size}px`;
      wave.style.left = `${e.clientX - rect.left - size / 2}px`;
      wave.style.top = `${e.clientY - rect.top - size / 2}px`;
      host.appendChild(wave);
      window.setTimeout(() => wave.remove(), 560);
    });
  }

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
    if ("IntersectionObserver" in window && revealEls.length && !REDUCED_MOTION) {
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

    bindGlowSurfaces();
    bindMagneticButtons();
    initGlobalRipples();
  }

  /* ------------------------------------------------------------------------
     3. Optional Official Tourvisor Auto-Mount
     ------------------------------------------------------------------------ */

  function initTourvisor() {
    const tvCfg = catalog.tourvisor || {};
    const directLink = $("#tourvisor-direct-link");
    if (directLink && tvCfg.searchUrl) {
      directLink.href = tvCfg.searchUrl;
    }

    const moduleId = tvCfg.moduleId ? String(tvCfg.moduleId).trim() : "";
    const host = $("#tourvisor-host");
    if (!moduleId || !host) return;

    host.classList.add("is-mounted");
    const widgetDiv = document.createElement("div");
    widgetDiv.className = `tv-search-form tv-moduleid-${moduleId}`;
    host.appendChild(widgetDiv);

    const script = document.createElement("script");
    script.src = "https://tourvisor.ru/module/init.js";
    script.async = true;
    host.appendChild(script);
  }

  /* ------------------------------------------------------------------------
     4. Shared Catalog Selectors & Operator Strip
     ------------------------------------------------------------------------ */

  function populateSharedCatalogUI() {
    const quickCountry = $("#quick-country");
    if (quickCountry) {
      quickCountry.innerHTML =
        `<option value="all">Все направления (${catalog.destinations.length})</option>` +
        catalog.destinations.map((d) => `<option value="${d.id}">${d.country}</option>`).join("");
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
        catalog.tourOperators.map((op) => `<option value="${op}">${op}</option>`).join("");
    }

    const expCountry = $("#filter-country");
    if (expCountry) {
      expCountry.innerHTML =
        `<option value="all">Все страны (${catalog.destinations.length})</option>` +
        catalog.destinations.map((d) => `<option value="${d.id}">${d.country}</option>`).join("");
    }

    const expOperator = $("#filter-operator");
    if (expOperator) {
      expOperator.innerHTML =
        `<option value="all">Все туроператоры РК</option>` +
        catalog.tourOperators.map((op) => `<option value="${op}">${op}</option>`).join("");
    }

    const strip = $("#operators-strip");
    if (strip) {
      strip.innerHTML =
        `<span class="operators-strip-label">Работаем с туроператорами РК:</span>` +
        catalog.tourOperators.map((op) => `<span class="operator-pill">${op}</span>`).join("");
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
     5. Dynamic Child Age Inputs (Tours & Flights)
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
     6. Direction Explorer & Hero Quick Search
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
          fallbackImage: visual.fallbackImage,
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
          <p>Попробуйте другой город вылета (Шымкент или Алматы), стыковочный перелёт или сбросьте фильтры — мы также подбираем индивидуальные маршруты.</p>
          <button type="button" class="btn btn-secondary btn-sm ripple-host" id="empty-reset-btn">Сбросить фильтры</button>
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
          <article class="dest-card glow-surface">
            <div class="dest-media" style="background: ${item.fallbackGradient};">
              <img
                src="${item.image}"
                data-fallback="${item.fallbackImage}"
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
                class="btn btn-secondary btn-sm ripple-host dest-card-cta"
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

    // Two-tier resilient image fallback (JPG -> SVG -> CSS gradient)
    $$("[data-card-visual]", grid).forEach((img) => {
      img.addEventListener("error", () => {
        if (!img.dataset.fallbackUsed && img.dataset.fallback) {
          img.dataset.fallbackUsed = "1";
          img.src = img.dataset.fallback;
        } else {
          img.style.display = "none";
        }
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

    bindGlowSurfaces(grid);
  }

  function prefillTourInquiry({ city, country, resort, flight, operator, installment }) {
    switchServiceTab("tours");

    const cityEl = $("#tour-city");
    const countryEl = $("#tour-country");
    const flightEl = $("#tour-flight-type");
    const operatorEl = $("#tour-operator");
    const instEl = $("#tour-installment");

    if (cityEl && city && city !== "all") cityEl.value = city;
    if (countryEl && country) {
      countryEl.value = country;
      updateTourResorts(country, resort || "");
    }
    if (flightEl && flight) flightEl.value = flight;
    if (operatorEl && operator) operatorEl.value = operator;
    if (instEl && typeof installment === "boolean") instEl.checked = installment;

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
     7. Smart Multi-Service Inquiry Builder & WhatsApp Delivery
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
      if (!$("#tour-country").value.trim()) fail("tour-country", "Выберите страну отдыха");
      if (!$("#tour-first-name").value.trim()) fail("tour-first-name", "Укажите ваше имя");
    } else if (activeService === "flights") {
      if (!$("#flight-from").value.trim()) fail("flight-from", "Укажите город вылета");
      if (!$("#flight-to").value.trim()) fail("flight-to", "Укажите город прилёта");
      if (!$("#flight-first-name").value.trim()) fail("flight-first-name", "Укажите ваше имя");
    } else if (activeService === "visas") {
      if (!$("#visa-country").value.trim()) fail("visa-country", "Укажите страну для визы");
      if (!$("#visa-first-name").value.trim()) fail("visa-first-name", "Укажите ваше имя");
    } else if (activeService === "insurance") {
      if (!$("#ins-country").value.trim()) fail("ins-country", "Укажите страну поездки");
      if (!$("#ins-first-name").value.trim()) fail("ins-first-name", "Укажите ваше имя");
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
      if (budgetVal) lines.push(`Бюджет: ${budgetVal} ${budgetCurrency}`);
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
      if (flightRouteMode === "roundtrip") lines.push(`Вылет обратно: ${returnDate}`);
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
    if (pre) pre.textContent = buildWhatsAppMessage();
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
        prefillTourInquiry({ installment: true });
        showToast("Опция рассрочки Kaspi / Halyk включена в заявке");
      });
    }

    const waBtn = $("#submit-whatsapp-btn");
    if (waBtn) {
      waBtn.addEventListener("click", () => {
        if (!validateActiveForm()) return;
        const text = buildWhatsAppMessage();
        window.open(`${WA_BASE_URL}${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");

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
          await copyTextToClipboard(text);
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
     8. Free Built-In Interactive Chat Assistant ("Чат с Лаурой • Онлайн")
     ------------------------------------------------------------------------ */

  function initLauraChatWidget() {
    const launcher = $("#chat-launcher");
    const drawer = $("#laura-chat-drawer");
    const closeBtn = $("#chat-close-btn");
    const resetBtn = $("#chat-reset-btn");
    const messagesEl = $("#chat-messages");
    const quickRepliesEl = $("#chat-quick-replies");
    const inputForm = $("#chat-input-form");
    const textInput = $("#chat-text-input");
    const previewEl = $("#chat-preview-summary");
    const waLink = $("#chat-whatsapp-link");
    const copyBtn = $("#chat-copy-btn");
    const openFromSearchBtn = $("#open-chat-from-search");

    if (!launcher || !drawer || !messagesEl) return;

    const state = {
      step: "service",
      service: "",
      city: "",
      destination: "",
      travelers: "",
      childAges: "",
      installment: "",
      freeMessages: []
    };

    function buildChatWhatsAppText() {
      const lines = [`Здравствуйте, ${catalog.agency.manager}! Пишу из быстрого чата на сайте Lara Travel.`];
      if (state.service) lines.push(`Услуга: ${state.service}`);
      if (state.city) lines.push(`Город вылета: ${state.city}`);
      if (state.destination) lines.push(`Направление: ${state.destination}`);
      if (state.travelers) {
        const agesPart = state.childAges ? ` (возраст детей: ${state.childAges})` : "";
        lines.push(`Туристы: ${state.travelers}${agesPart}`);
      }
      if (state.installment) lines.push(`Оплата / рассрочка: ${state.installment}`);
      if (state.freeMessages.length) {
        lines.push(`Комментарий: ${state.freeMessages.join(" | ")}`);
      }
      if (lines.length === 1) {
        lines.push("Хочу проконсультироваться по подбору тура и актуальным ценам.");
      }
      return lines.join("\n");
    }

    function syncChatOutputs() {
      const text = buildChatWhatsAppText();
      if (previewEl) previewEl.textContent = text;
      if (waLink) waLink.href = `${WA_BASE_URL}${encodeURIComponent(text)}`;
    }

    function appendBubble(text, sender) {
      const div = document.createElement("div");
      div.className = `chat-bubble ${sender === "user" ? "chat-bubble-user" : "chat-bubble-bot"}`;
      div.textContent = text;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function setQuickReplies(options) {
      quickRepliesEl.innerHTML = "";
      options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chat-chip ripple-host";
        btn.textContent = opt.label;
        btn.addEventListener("click", () => opt.onClick(opt.label));
        quickRepliesEl.appendChild(btn);
      });
    }

    function advanceStep(nextStep) {
      state.step = nextStep;
      syncChatOutputs();

      if (nextStep === "service") {
        appendBubble(
          "Здравствуйте! Я помогу собрать заявку для Лауры за 30 секунд. Выберите услугу или сразу напишите свой вопрос ниже:",
          "bot"
        );
        setQuickReplies([
          { label: "Тур", onClick: handleServiceChoice },
          { label: "Авиабилеты", onClick: handleServiceChoice },
          { label: "Виза", onClick: handleServiceChoice },
          { label: "Медстраховка", onClick: handleServiceChoice }
        ]);
      } else if (nextStep === "city") {
        appendBubble("Откуда планируете вылет?", "bot");
        setQuickReplies([
          { label: "Шымкент (CIT)", onClick: handleCityChoice },
          { label: "Алматы (ALA)", onClick: handleCityChoice },
          { label: "Другой город", onClick: handleCityChoice }
        ]);
      } else if (nextStep === "destination") {
        const promptText =
          state.service === "Виза"
            ? "В какую страну нужна виза?"
            : "Какое направление рассматриваете? Можно выбрать или написать ниже:";
        appendBubble(promptText, "bot");
        setQuickReplies([
          { label: "Турция", onClick: handleDestinationChoice },
          { label: "Египет", onClick: handleDestinationChoice },
          { label: "ОАЭ", onClick: handleDestinationChoice },
          { label: "Вьетнам", onClick: handleDestinationChoice },
          { label: "Таиланд", onClick: handleDestinationChoice },
          { label: "Мальдивы", onClick: handleDestinationChoice },
          { label: "Грузия", onClick: handleDestinationChoice },
          { label: "Европа / другое", onClick: handleDestinationChoice }
        ]);
      } else if (nextStep === "travelers") {
        appendBubble("Сколько человек поедет?", "bot");
        setQuickReplies([
          { label: "2 взрослых", onClick: handleTravelersChoice },
          { label: "2 взр. + 1 ребёнок", onClick: handleTravelersChoice },
          { label: "2 взр. + 2 детей", onClick: handleTravelersChoice },
          { label: "1 взрослый", onClick: handleTravelersChoice },
          { label: "Компания 3+", onClick: handleTravelersChoice }
        ]);
      } else if (nextStep === "childAges") {
        appendBubble("Укажите возраст детей (выберите или введите цифрами, например: 4 и 9 лет):", "bot");
        setQuickReplies([
          { label: "До 2 лет", onClick: handleChildAgesChoice },
          { label: "3–6 лет", onClick: handleChildAgesChoice },
          { label: "7–12 лет", onClick: handleChildAgesChoice },
          { label: "13–17 лет", onClick: handleChildAgesChoice }
        ]);
      } else if (nextStep === "installment") {
        appendBubble("Нужна ли рассрочка на оплату?", "bot");
        setQuickReplies([
          { label: "Kaspi 12 / 24 мес.", onClick: handleInstallmentChoice },
          { label: "Halyk Bank", onClick: handleInstallmentChoice },
          { label: "Оплата сразу", onClick: handleInstallmentChoice }
        ]);
      } else if (nextStep === "done") {
        appendBubble(
          "Готово! Сообщение собрано. Нажмите «Перейти в WhatsApp к Лауре», чтобы сразу получить расчёт и подборку вариантов, или допишите пожелания ниже.",
          "bot"
        );
        setQuickReplies([
          {
            label: "Перенести в полную форму",
            onClick: () => {
              syncChatToMainForm();
              toggleDrawer(false);
            }
          },
          {
            label: "Начать заново",
            onClick: resetChat
          }
        ]);
      }
    }

    function handleServiceChoice(label) {
      state.service = label;
      appendBubble(label, "user");
      if (label === "Виза" || label === "Медстраховка") {
        advanceStep("destination");
      } else {
        advanceStep("city");
      }
    }

    function handleCityChoice(label) {
      state.city = label;
      appendBubble(label, "user");
      advanceStep("destination");
    }

    function handleDestinationChoice(label) {
      state.destination = label;
      appendBubble(label, "user");
      advanceStep("travelers");
    }

    function handleTravelersChoice(label) {
      state.travelers = label;
      appendBubble(label, "user");
      if (label.includes("реб") || label.includes("дет")) {
        advanceStep("childAges");
      } else {
        advanceStep("installment");
      }
    }

    function handleChildAgesChoice(label) {
      state.childAges = label;
      appendBubble(label, "user");
      advanceStep("installment");
    }

    function handleInstallmentChoice(label) {
      state.installment = label;
      appendBubble(label, "user");
      advanceStep("done");
    }

    function syncChatToMainForm() {
      const tabMap = {
        "Тур": "tours",
        "Авиабилеты": "flights",
        "Виза": "visas",
        "Медстраховка": "insurance"
      };
      const tab = tabMap[state.service] || "tours";
      switchServiceTab(tab);

      if (tab === "tours") {
        if (state.city.includes("CIT")) $("#tour-city").value = "CIT";
        if (state.city.includes("ALA")) $("#tour-city").value = "ALA";
        const matchedDest = findDestinationByCountry(state.destination);
        if (matchedDest) {
          $("#tour-country").value = matchedDest.country;
          updateTourResorts(matchedDest.country);
        }
        if (state.installment.includes("Kaspi") || state.installment.includes("Halyk")) {
          $("#tour-installment").checked = true;
        }
        if (state.freeMessages.length) {
          $("#tour-notes").value = state.freeMessages.join(". ");
        }
      } else if (tab === "flights" && state.destination) {
        $("#flight-to").value = state.destination;
      } else if (tab === "visas" && state.destination) {
        $("#visa-country").value = state.destination;
      } else if (tab === "insurance" && state.destination) {
        $("#ins-country").value = state.destination;
      }

      updateMessagePreview();
      const card = $("#inquiry-card");
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "start" });
        card.classList.add("is-highlighted");
        window.setTimeout(() => card.classList.remove("is-highlighted"), 1600);
      }
      showToast("Данные из чата перенесены в форму заявки");
    }

    function resetChat() {
      state.step = "service";
      state.service = "";
      state.city = "";
      state.destination = "";
      state.travelers = "";
      state.childAges = "";
      state.installment = "";
      state.freeMessages = [];
      messagesEl.innerHTML = "";
      advanceStep("service");
    }

    function toggleDrawer(forceOpen) {
      const willOpen = typeof forceOpen === "boolean" ? forceOpen : !drawer.classList.contains("is-open");
      drawer.classList.toggle("is-open", willOpen);
      drawer.setAttribute("aria-hidden", String(!willOpen));
      launcher.setAttribute("aria-expanded", String(willOpen));
      if (willOpen && textInput) {
        window.setTimeout(() => textInput.focus(), 220);
      }
    }

    launcher.addEventListener("click", () => toggleDrawer());
    if (closeBtn) closeBtn.addEventListener("click", () => toggleDrawer(false));
    if (resetBtn) resetBtn.addEventListener("click", resetChat);

    if (openFromSearchBtn) {
      openFromSearchBtn.addEventListener("click", () => {
        if (explorerState.city !== "all") {
          const c = findCity(explorerState.city);
          if (c) state.city = c.name;
        }
        if (explorerState.country !== "all") {
          const d = findDestinationById(explorerState.country);
          if (d) state.destination = d.country;
        }
        syncChatOutputs();
        toggleDrawer(true);
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        toggleDrawer(false);
      }
    });

    if (inputForm && textInput) {
      inputForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = textInput.value.trim();
        if (!val) return;
        textInput.value = "";
        appendBubble(val, "user");

        if (state.step === "childAges") {
          state.childAges = val;
          advanceStep("installment");
        } else if (state.step === "destination") {
          state.destination = val;
          advanceStep("travelers");
        } else {
          state.freeMessages.push(val);
          syncChatOutputs();
          appendBubble(
            "Записала! Вы можете нажать «Перейти в WhatsApp к Лауре» прямо сейчас или уточнить ещё детали.",
            "bot"
          );
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = buildChatWhatsAppText();
        try {
          await copyTextToClipboard(text);
          copyBtn.textContent = "Скопировано ✓";
          showToast("Сообщение из чата скопировано");
          window.setTimeout(() => {
            copyBtn.textContent = "Скопировать";
          }, 2000);
        } catch (err) {
          console.error("Chat copy failed:", err);
        }
      });
    }

    resetChat();
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initChrome();
    initTourvisor();
    populateSharedCatalogUI();
    initExplorerAndHeroSearch();
    initInquiryBuilder();
    initLauraChatWidget();
  });
})();
