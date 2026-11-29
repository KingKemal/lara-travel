/**
 * Lara Travel — Main Storefront & Guided Step-by-Step Wizard (`docs/app.js`)
 *
 * Fully synchronized with `docs/data/content.json` and local Admin Draft:
 * - Dynamic logo avatar & favicon, hero backdrop + contrast dimming, ambient orbs,
 *   default theme & accent palette, visible/hidden sections with Bento auto-symmetry,
 *   active services, hot tours limit (3/4/6), featured countries, advantages list,
 *   custom WhatsApp greeting, and optional Instagram / Telegram SF-Symbols pills.
 */

(function () {
  "use strict";

  const catalog = window.LARA_CATALOG;
  const ui = window.LARA_UI;
  if (!catalog || !ui) {
    console.error("LARA_CATALOG / LARA_UI missing.");
    return;
  }

  const {
    MONTHS_RU,
    WEEKDAYS_RU,
    escapeHtml,
    toIso,
    isoToRuDate: formatRuDate,
    formatPrice,
    showToast,
    syncSegmentedIndicators,
    applyBrandAndAppearance
  } = ui;

  const STORAGE_THEME_KEY = "lara_travel_theme";
  const DRAFT_STORAGE_KEY = "lara_travel_content_draft_v1";
  const REDUCED_MOTION =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE_POINTER =
    window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let siteContent = {
    settings: catalog.cloneDefaults(),
    tours: []
  };
  let hasLocalDraft = false;

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  // Live Kazakhstan phone mask: +7 (7XX) XXX-XX-XX
  function formatKzPhone(raw) {
    const trimmed = String(raw || "").trim();
    const allDigits = trimmed.replace(/\D/g, "");
    if (!allDigits) return "";

    let sub = "";
    if (trimmed.startsWith("+7")) {
      sub = allDigits.slice(1);
      if (!sub) return "";
    } else if (trimmed.startsWith("+")) {
      sub = allDigits.startsWith("7") ? allDigits.slice(1) : allDigits;
    } else if (allDigits.startsWith("8")) {
      sub = allDigits.slice(1);
      if (!sub) return "+7";
    } else {
      sub = allDigits;
    }

    if (sub.length >= 11 && (sub[0] === "7" || sub[0] === "8")) {
      sub = sub.slice(1);
    }
    sub = sub.slice(0, 10);

    let out = "+7";
    if (sub.length > 0) out += ` (${sub.slice(0, 3)}`;
    if (sub.length >= 3) out += ")";
    if (sub.length > 3) out += ` ${sub.slice(3, 6)}`;
    if (sub.length > 6) out += `-${sub.slice(6, 8)}`;
    if (sub.length > 8) out += `-${sub.slice(8, 10)}`;
    return out;
  }

  function getWaBaseUrl() {
    const num = String(siteContent.settings.whatsappNumber || "77755414448").replace(/\D/g, "");
    return `https://wa.me/${num || "77755414448"}?text=`;
  }

  function getTodayStart() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  async function copyClipboard(text) {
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

  const findDest = (countryName) => catalog.destinations.find((d) => d.country === countryName);
  const findCity = (id) => catalog.departureCities.find((c) => c.id === id);
  const extractCityId = (cityStr) =>
    cityStr && (cityStr.includes("ALA") || cityStr.includes("Алматы")) ? "ALA" : "CIT";

  function getEnabledServices() {
    const svc = siteContent.settings.services || {};
    const order = ["tours", "flights", "visas", "insurance"].filter((k) => svc[k] !== false);
    return order.length ? order : ["tours"];
  }

  window.addEventListener("resize", () => syncSegmentedIndicators(document), { passive: true });

  /* ------------------------------------------------------------------------
     1. Load content.json + Overlay Local Draft + Hydrate Storefront
     ------------------------------------------------------------------------ */

  async function loadSiteContent() {
    let rawSettings = {};
    let tours = [];

    try {
      const res = await fetch(`data/content.json?v=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        const remote = await res.json();
        if (remote && typeof remote === "object") {
          if (remote.settings) rawSettings = remote.settings;
          if (Array.isArray(remote.tours)) tours = remote.tours;
        }
      }
    } catch (err) {
      console.warn("Could not fetch data/content.json:", err);
    }

    try {
      const rawDraft = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (rawDraft) {
        const parsed = JSON.parse(rawDraft);
        if (parsed && typeof parsed === "object") {
          if (parsed.settings) rawSettings = Object.assign({}, rawSettings, parsed.settings);
          if (Array.isArray(parsed.tours)) tours = parsed.tours;
          hasLocalDraft = true;
        }
      }
    } catch (e) {
      console.warn("Invalid draft ignored.");
    }

    siteContent = {
      settings: catalog.mergeSettings(rawSettings),
      tours
    };
  }

  function applyTheme(explicitTheme) {
    const root = document.documentElement;
    const segGroup = $("#theme-segmented");
    const metaTheme = $('meta[name="theme-color"]');

    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    const def = siteContent.settings.defaultTheme || "system";
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme =
      explicitTheme ||
      saved ||
      (def === "dark" || def === "light" ? def : sysDark ? "dark" : "light");

    root.setAttribute("data-theme", theme);
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#080D16" : "#F5F5F7");
    if (segGroup) {
      $$("[data-set-theme]", segGroup).forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.setTheme === theme);
      });
      window.requestAnimationFrame(() => syncSegmentedIndicators(segGroup.parentElement));
    }
  }

  function initThemeEvents() {
    const segGroup = $("#theme-segmented");
    if (!segGroup) return;
    $$("[data-set-theme]", segGroup).forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.dataset.setTheme;
        window.localStorage.setItem(STORAGE_THEME_KEY, next);
        applyTheme(next);
      });
    });
  }

  function renderSocialLinks(s) {
    const ig = String(s.instagramUrl || "").trim();
    const tg = String(s.telegramUrl || "").trim();
    const contactBox = $("#contact-socials");
    const footerBox = $("#footer-socials");

    const igSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;
    const tgSvg = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21.5 3.5-19 7.5 6.8 2.6 2.7 6.9 3.6-4.4 4.4 3.4 1.5-16Z"/><path d="m9.3 13.6 12.2-10.1"/></svg>`;

    const pills = [];
    const footLinks = [];
    if (ig) {
      pills.push(`<a href="${escapeHtml(ig)}" target="_blank" rel="noopener noreferrer" class="social-pill tactile">${igSvg}<span>Instagram</span></a>`);
      footLinks.push(`<a href="${escapeHtml(ig)}" target="_blank" rel="noopener noreferrer">Instagram</a>`);
    }
    if (tg) {
      pills.push(`<a href="${escapeHtml(tg)}" target="_blank" rel="noopener noreferrer" class="social-pill tactile">${tgSvg}<span>Telegram</span></a>`);
      footLinks.push(`<a href="${escapeHtml(tg)}" target="_blank" rel="noopener noreferrer">Telegram</a>`);
    }

    if (contactBox) {
      contactBox.innerHTML = pills.join("");
      contactBox.style.display = pills.length ? "flex" : "none";
    }
    if (footerBox) {
      footerBox.innerHTML = footLinks.join("");
    }
  }

  function applySettingsToDom() {
    const s = siteContent.settings;

    // Appearance: accent palette, ambient orbs, logo avatar + favicon, theme
    applyBrandAndAppearance(s);
    applyTheme();

    // Hero backdrop & contrast dimming
    const root = document.documentElement;
    root.style.setProperty("--hero-dim", ((Number(s.heroDimming) || 0) / 100).toFixed(2));
    const heroImg = $("#hero-backdrop-img");
    if (heroImg) {
      const bg = String(s.heroBackdrop || "").trim();
      if (!bg || bg === "none") {
        heroImg.style.display = "none";
      } else {
        heroImg.style.display = "block";
        heroImg.src = bg;
      }
    }

    // Text bindings
    $$("[data-setting]").forEach((el) => {
      const key = el.dataset.setting;
      if (s[key] === undefined || s[key] === null) return;
      if (key === "tagline") {
        const words = String(s.tagline).trim().split(/\s+/);
        if (words.length > 2) {
          const tail = words.slice(-2).join(" ");
          const head = words.slice(0, -2).join(" ");
          el.innerHTML = `${escapeHtml(head)} <span class="hero-accent">${escapeHtml(tail)}</span>`;
        } else {
          el.textContent = s.tagline;
        }
      } else {
        el.textContent = String(s[key]);
      }
    });

    if (s.agencyName) {
      document.title = `${s.agencyName} — Турагентство в Шымкенте | Туры, авиабилеты, визы и страховки`;
    }

    const launcherLabel = $("#floating-launcher-label");
    if (launcherLabel) {
      launcherLabel.textContent =
        s.manager && s.manager.trim().toLowerCase() !== "лаура"
          ? `Подобрать (${s.manager.trim()})`
          : "Подобрать с Лаурой";
    }

    // Section visibility + Bento auto-symmetry
    const sec = s.sections || {};
    $$("[data-section-block]").forEach((el) => {
      const key = el.dataset.sectionBlock;
      el.style.display = sec[key] === false ? "none" : "";
    });
    const navHot = $("#nav-hot-link");
    if (navHot) navHot.style.display = sec.hotTours === false ? "none" : "";

    const contactsCard = $("#bento-contacts-card");
    if (contactsCard) {
      contactsCard.classList.toggle("is-full", sec.twoGisCard === false);
    }

    // Enabled Services + Symmetrical Service Grid
    const enabledServices = getEnabledServices();
    const svcGrid = $("#service-grid");
    if (svcGrid) {
      svcGrid.dataset.cols = String(enabledServices.length);
      $$("[data-service-card]", svcGrid).forEach((card) => {
        const active = enabledServices.includes(card.dataset.serviceCard);
        card.style.display = active ? "" : "none";
      });
    }

    // Destination panel hides only if Tours service is disabled
    const destPanel = $("#destination-panel");
    const hotCustomBtn = $("#hot-custom-btn");
    const toursOn = enabledServices.includes("tours");
    if (destPanel) destPanel.style.display = toursOn ? "" : "none";
    if (hotCustomBtn) hotCustomBtn.style.display = toursOn ? "" : "none";

    // Wizard service tabs sync
    const wizTabs = $("#wizard-service-tabs");
    if (wizTabs) {
      $$("[data-wizard-service]", wizTabs).forEach((tab) => {
        const active = enabledServices.includes(tab.dataset.wizardService);
        tab.style.display = active ? "" : "none";
        tab.hidden = !active;
      });
      wizTabs.style.display = enabledServices.length <= 1 ? "none" : "";
    }

    // Why Lara Travel advantages list
    const whyList = $("#why-list");
    if (whyList) {
      const items = Array.isArray(s.advantages) && s.advantages.length
        ? s.advantages
        : catalog.defaultSettings.advantages;
      whyList.innerHTML = items
        .map(
          (item) => `
            <li>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>
              <span>${escapeHtml(item)}</span>
            </li>
          `
        )
        .join("");
    }

    // Phone, WhatsApp, Email, 2GIS & Socials
    const cleanPhone = String(s.whatsappNumber || "77755414448").replace(/\D/g, "");
    const telHref = `tel:+${cleanPhone}`;
    const waHello = s.whatsappGreeting
      ? s.whatsappGreeting.replace(/:$/, "")
      : `Здравствуйте, ${s.manager || "Лаура"}! Хочу подобрать тур.`;
    const headerWa = $("#header-wa-link");
    if (headerWa) headerWa.href = `${getWaBaseUrl()}${encodeURIComponent(waHello)}`;

    const cPhone = $("#contact-phone-link");
    const fPhone = $("#footer-phone-link");
    if (cPhone) cPhone.href = telHref;
    if (fPhone) {
      fPhone.href = telHref;
      fPhone.textContent = s.phoneDisplay;
    }

    const cEmail = $("#contact-email-link");
    const fEmail = $("#footer-email-link");
    if (cEmail) cEmail.href = `mailto:${s.email}`;
    if (fEmail) {
      fEmail.href = `mailto:${s.email}`;
      fEmail.textContent = s.email;
    }

    const countsEl = $("#twogis-counts");
    if (countsEl) {
      countsEl.innerHTML = `<strong>${escapeHtml(s.twoGisRatingsCount)} оценки</strong> • <strong>${escapeHtml(s.twoGisReviewsCount)} отзывов</strong> в 2GIS`;
    }
    const quoteText = $("#twogis-quote-text");
    const quoteAuthor = $("#twogis-quote-author");
    if (quoteText) quoteText.textContent = `«${s.twoGisQuote}»`;
    if (quoteAuthor) quoteAuthor.textContent = `— ${s.twoGisQuoteAuthor}`;

    const gisMain = $("#twogis-main-link");
    const gisFooter = $("#footer-2gis-link");
    if (gisMain && s.twoGisUrl) gisMain.href = s.twoGisUrl;
    if (gisFooter && s.twoGisUrl) gisFooter.href = s.twoGisUrl;
    if (gisFooter) gisFooter.style.display = sec.twoGisCard === false ? "none" : "";

    const footerAddr = $("#footer-copy-address");
    if (footerAddr) {
      footerAddr.textContent = `© 2026 ${s.agencyName}, Шымкент • ${s.address}`;
    }

    renderSocialLinks(s);

    const draftPill = $("#draft-preview-pill");
    const clearBtn = $("#draft-clear-btn");
    if (draftPill) draftPill.style.display = hasLocalDraft ? "inline-flex" : "none";
    if (clearBtn && !clearBtn.dataset.bound) {
      clearBtn.dataset.bound = "1";
      clearBtn.addEventListener("click", () => {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        window.location.reload();
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Cursor Sheen, 3D Micro-Tilt & Scroll Reveal
     ------------------------------------------------------------------------ */

  function bindSheenAndTilt(scope = document) {
    if (REDUCED_MOTION || !FINE_POINTER) return;
    $$(".sheen", scope).forEach((el) => {
      if (el.dataset.sheenBound) return;
      el.dataset.sheenBound = "1";
      const allowTilt = el.classList.contains("service-card") || el.classList.contains("hot-card");

      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        if (allowTilt && r.width > 0 && r.height > 0) {
          const rx = ((y / r.height) - 0.5) * -4.0;
          const ry = ((x / r.width) - 0.5) * 4.0;
          el.style.transform = `perspective(720px) translateY(-3px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.012)`;
        }
      });

      if (allowTilt) {
        el.addEventListener("pointerleave", () => {
          el.style.transform = "";
        });
      }
    });
  }

  function observeReveals(scope = document) {
    const reveals = $$(".reveal:not(.is-visible)", scope);
    if ("IntersectionObserver" in window && !REDUCED_MOTION) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -16px 0px" }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ------------------------------------------------------------------------
     3. Render Country Tiles, Curated Hot Tours & Bento Operators
     ------------------------------------------------------------------------ */

  function renderHotTours() {
    const hotGrid = $("#hot-grid");
    if (!hotGrid) return;

    const limit = Number(siteContent.settings.hotToursLimit) || 4;
    hotGrid.dataset.limit = String(limit);

    const hotList = (siteContent.tours || [])
      .filter((t) => t.active && t.isHot)
      .slice(0, limit);

    if (!hotList.length) {
      hotGrid.innerHTML = `
        <div class="glass-card" style="padding: 24px; grid-column: 1 / -1;">
          <div style="font-weight: 700; margin-bottom: 6px;">Горящие предложения обновляются</div>
          <div style="font-size: 14px; color: var(--text-secondary);">Оставьте заявку в мастере — менеджер пришлёт актуальные горящие вылеты на сегодня.</div>
        </div>
      `;
      return;
    }

    // Match grid symmetry to actual rendered count if fewer than limit exist
    const effectiveCols = hotList.length === 3 ? 3 : hotList.length <= 2 ? 3 : limit;
    hotGrid.dataset.limit = String(effectiveCols);

    hotGrid.innerHTML = hotList
      .map((tour, idx) => {
        const badgeTone = String(tour.flightType || "").toLowerCase().includes("чартер") ? "accent" : "teal";
        const nightsText = tour.nights ? `${tour.nights} ноч.` : "";
        const datePart = tour.dateFrom ? `${tour.dateFrom} • ` : "";
        return `
          <button
            type="button"
            class="hot-card glass-card sheen tactile reveal"
            style="--d: ${idx * 50}ms;"
            data-hot-tour-id="${escapeHtml(tour.id)}"
          >
            <div class="hot-media">
              <img src="${escapeHtml(tour.image || "assets/cat-beach.jpg")}" alt="${escapeHtml(tour.title || tour.country)}" loading="lazy" />
              <div class="hot-badges">
                <span class="glass-badge">${escapeHtml(tour.departureCity || "Шымкент (CIT)")}</span>
                <span class="glass-badge ${badgeTone}">${escapeHtml(tour.flightType || "Прямой")}</span>
              </div>
              <span class="hot-season-tag">${escapeHtml(datePart)}${escapeHtml(nightsText)}</span>
            </div>
            <div class="hot-body">
              ${tour.promoBadge ? `<span class="hot-promo-chip">${escapeHtml(tour.promoBadge)}</span>` : ""}
              <h3 class="hot-title">${escapeHtml(tour.country)}${tour.resort ? ` • ${escapeHtml(tour.resort)}` : ""}</h3>
              <div class="hot-resort">${escapeHtml(tour.hotelName || tour.title || "")} ${escapeHtml(tour.hotelStars || "")} • ${escapeHtml(tour.meal || "")}</div>
              <div class="hot-footer">
                <div>
                  <div class="hot-price">от ${escapeHtml(formatPrice(tour.price, tour.currency))}</div>
                  <div class="hot-price-sub">${escapeHtml(tour.operator || "за человека")}</div>
                </div>
                <span class="hot-cta-pill">
                  Выбрать
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                </span>
              </div>
            </div>
          </button>
        `;
      })
      .join("");

    $$("[data-hot-tour-id]", hotGrid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const tour = siteContent.tours.find((t) => t.id === btn.dataset.hotTourId);
        if (!tour) return;
        openWizard({
          service: "tours",
          step: 3,
          resetTours: true,
          confirmedSteps: [1, 2, 4],
          tours: {
            country: tour.country,
            resort: tour.resort || "Любой курорт",
            pickingCountry: false,
            city: extractCityId(tour.departureCity),
            flightType: tour.flightType || "Прямой чартер",
            operator: tour.operator || "Любой",
            nights: tour.nights ? `${tour.nights} ночей` : "7 ночей",
            stars: tour.hotelStars || "5*",
            meal: tour.meal || "AI",
            selectedTourId: tour.id
          }
        });
      });
    });

    bindSheenAndTilt(hotGrid);
    observeReveals(hotGrid);
  }

  function renderMainSections() {
    const featuredSet = new Set(siteContent.settings.featuredCountries || []);
    const orderedDests = [
      ...catalog.destinations.filter((d) => featuredSet.has(d.country)),
      ...catalog.destinations.filter((d) => !featuredSet.has(d.country))
    ];
    const hasExtra = orderedDests.some((d) => !featuredSet.has(d.country));

    const tilesGrid = $("#country-tiles-grid");
    if (tilesGrid) {
      tilesGrid.innerHTML = orderedDests
        .map((dest, idx) => {
          const isFeatured = featuredSet.size ? featuredSet.has(dest.country) : idx < 8;
          return `
            <button
              type="button"
              class="country-tile tactile ${isFeatured ? "" : "is-extra"}"
              data-pick-country="${escapeHtml(dest.country)}"
              style="--d: ${Math.min(idx * 25, 180)}ms;"
            >
              <div>
                <div class="country-tile-name">${escapeHtml(dest.label)}</div>
                <div class="country-tile-meta">${escapeHtml(dest.tag)}</div>
              </div>
              <svg class="country-tile-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M9 18l6-6-6-6"></path>
              </svg>
            </button>
          `;
        })
        .join("");

      $$("[data-pick-country]", tilesGrid).forEach((btn) => {
        btn.addEventListener("click", () => {
          const dest = findDest(btn.dataset.pickCountry);
          openWizard({
            service: "tours",
            step: 1,
            resetTours: true,
            confirmedSteps: [1],
            tours: {
              country: dest ? dest.country : btn.dataset.pickCountry,
              resort: "Любой курорт",
              pickingCountry: false,
              city: dest ? dest.defaultCity : "CIT",
              flightType: dest ? dest.defaultFlight : "Любой"
            }
          });
        });
      });
    }

    const expandRow = $("#country-expand-row");
    const toggleBtn = $("#toggle-all-countries");
    const toggleLabel = $("#toggle-all-label");
    if (toggleBtn) toggleBtn.style.display = hasExtra ? "" : "none";
    if (toggleBtn && tilesGrid && !toggleBtn.dataset.bound) {
      toggleBtn.dataset.bound = "1";
      toggleBtn.addEventListener("click", () => {
        const expanded = tilesGrid.classList.toggle("is-expanded");
        toggleBtn.setAttribute("aria-expanded", String(expanded));
        if (toggleLabel) {
          toggleLabel.textContent = expanded ? "Свернуть список" : `Все ${catalog.destinations.length} направлений`;
        }
      });
    }

    renderHotTours();

    const opWrap = $("#bento-operators");
    if (opWrap) {
      opWrap.innerHTML = catalog.tourOperators
        .map((op) => `<span class="op-chip">${escapeHtml(op)}</span>`)
        .join("");
    }

    $$("[data-open-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const requested = btn.dataset.openService;
        const enabled = getEnabledServices();
        const svc = enabled.includes(requested) ? requested : enabled[0];
        openWizard({
          service: svc,
          step: 1,
          resetAll: true,
          tours: svc === "tours" ? { pickingCountry: true, country: "" } : undefined
        });
      });
    });

    $$("[data-open-wizard-any]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const svc = getEnabledServices()[0];
        openWizard({
          service: svc,
          step: 1,
          resetAll: true,
          tours: svc === "tours" ? { pickingCountry: true, country: "" } : undefined
        });
      });
    });

    const floatingLauncher = $("#floating-launcher");
    if (floatingLauncher) {
      floatingLauncher.addEventListener("click", () => {
        const svc = getEnabledServices()[0];
        openWizard({
          service: svc,
          step: 1,
          resetAll: true,
          tours: svc === "tours" ? { pickingCountry: true, country: "" } : undefined
        });
      });
    }

    const bentoInstallmentBtn = $("#bento-installment-btn");
    if (bentoInstallmentBtn) {
      bentoInstallmentBtn.addEventListener("click", () => {
        const svc = getEnabledServices().includes("tours") ? "tours" : getEnabledServices()[0];
        openWizard({
          service: svc,
          step: 1,
          resetAll: true,
          confirmedSteps: svc === "tours" ? [5] : [],
          tours: { pickingCountry: true, country: "", installment: true }
        });
        showToast("Опция рассрочки Kaspi / Halyk уже включена");
      });
    }

    observeReveals();
    bindSheenAndTilt();
    window.requestAnimationFrame(() => syncSegmentedIndicators(document));
  }

  /* ------------------------------------------------------------------------
     4. Custom Apple Calendar Component
     ------------------------------------------------------------------------ */

  const calView = {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    flipDir: ""
  };

  function renderAppleCalendarHtml({ mode, startIso, endIso, quickMode, rangeHint }) {
    const today = getTodayStart();
    const firstOfMonth = new Date(calView.year, calView.month, 1);
    const daysInMonth = new Date(calView.year, calView.month + 1, 0).getDate();
    const startWeekday = (firstOfMonth.getDay() + 6) % 7;
    const canGoPrev =
      calView.year > today.getFullYear() ||
      (calView.year === today.getFullYear() && calView.month > today.getMonth());

    const emptyCells = Array.from({ length: startWeekday }, () => `<span></span>`).join("");
    const dayCells = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const cellDate = new Date(calView.year, calView.month, dayNum);
      const iso = toIso(cellDate);
      const isPast = cellDate < today;
      const isToday = cellDate.getTime() === today.getTime();
      const isStart = startIso === iso;
      const isEnd = mode === "range" && endIso === iso;
      const isSelected = isStart || isEnd;
      const isInRange = mode === "range" && startIso && endIso && iso > startIso && iso < endIso;

      const classes = ["cal-day"];
      if (isToday) classes.push("is-today");
      if (isInRange) classes.push("is-in-range");
      if (isSelected) classes.push("is-selected");

      return `<button type="button" class="${classes.join(" ")}" data-cal-day="${iso}" ${isPast ? "disabled" : ""}>${dayNum}</button>`;
    }).join("");

    const quickPills = ["Ближайшая неделя", "В этом месяце", "Гибкие даты"];

    let rangeText = "Выберите дату на календаре";
    if (quickMode) {
      rangeText = `Выбрано: ${quickMode}`;
    } else if (mode === "range") {
      if (startIso && endIso) rangeText = `${formatRuDate(startIso)} — ${formatRuDate(endIso)}`;
      else if (startIso) rangeText = `Начало: ${formatRuDate(startIso)} • выберите дату окончания`;
      else rangeText = rangeHint || "Выберите дату туда и дату обратно";
    } else if (startIso) {
      rangeText = `Выбранная дата: ${formatRuDate(startIso)}`;
    }

    const flipClass = calView.flipDir === "next" ? "flip-next" : calView.flipDir === "prev" ? "flip-prev" : "";
    calView.flipDir = "";

    return `
      <div class="choice-grid" style="margin-bottom: 6px;">
        ${quickPills
          .map(
            (label) =>
              `<button type="button" class="choice-pill ${quickMode === label ? "is-selected" : ""}" data-cal-quick="${escapeHtml(label)}">${escapeHtml(label)}</button>`
          )
          .join("")}
      </div>

      <div class="apple-cal">
        <div class="cal-head">
          <button type="button" class="cal-nav-btn" data-cal-nav="-1" ${canGoPrev ? "" : "disabled"} aria-label="Предыдущий месяц">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <span class="cal-month">${MONTHS_RU[calView.month]} ${calView.year}</span>
          <button type="button" class="cal-nav-btn" data-cal-nav="1" aria-label="Следующий месяц">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>

        <div class="cal-weekdays">
          ${WEEKDAYS_RU.map((d) => `<span>${d}</span>`).join("")}
        </div>

        <div class="cal-days ${flipClass}">
          ${emptyCells}${dayCells}
        </div>

        <div class="cal-range-status">
          <span>${escapeHtml(rangeText)}</span>
        </div>
      </div>
    `;
  }

  function bindCalendarEvents(container, { onSelectDay, onSelectQuick }) {
    $$("[data-cal-nav]", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        const delta = Number(btn.dataset.calNav);
        const nextDate = new Date(calView.year, calView.month + delta, 1);
        calView.year = nextDate.getFullYear();
        calView.month = nextDate.getMonth();
        calView.flipDir = delta > 0 ? "next" : "prev";
        renderWizardStep("none");
      });
    });
    $$("[data-cal-day]", container).forEach((btn) => btn.addEventListener("click", () => onSelectDay(btn.dataset.calDay)));
    $$("[data-cal-quick]", container).forEach((btn) => btn.addEventListener("click", () => onSelectQuick(btn.dataset.calQuick)));
  }

  /* ------------------------------------------------------------------------
     5. Smart Live Tour Matching Engine
     ------------------------------------------------------------------------ */

  function getMatchingToursForWizard() {
    const t = wizardState.tours;
    const activeTours = (siteContent.tours || []).filter((item) => item.active);
    if (!t.country) return [];

    const matches = activeTours.filter(
      (item) => String(item.country || "").toLowerCase() === String(t.country).toLowerCase()
    );
    if (!matches.length) return [];

    return matches
      .map((item) => {
        let score = 0;
        if (t.selectedTourId && item.id === t.selectedTourId) score += 20;
        if (t.resort && t.resort !== "Любой курорт" && String(item.resort || "").toLowerCase().includes(t.resort.toLowerCase())) score += 8;
        if (extractCityId(item.departureCity) === t.city) score += 4;
        if (t.flightType && t.flightType !== "Любой" && item.flightType === t.flightType) score += 3;
        if (t.stars && t.stars !== "Не важно" && item.hotelStars === t.stars) score += 2;
        if (t.meal && t.meal !== "Любое" && String(t.meal).startsWith(String(item.meal))) score += 1;
        if (item.isHot) score += 1;
        return { item, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((s) => s.item);
  }

  function buildExactOfferWhatsAppMessage(tour) {
    const t = wizardState.tours;
    const c = wizardState.contact;
    const s = siteContent.settings;
    const childrenText =
      t.children > 0
        ? `, ${t.children} дет. (возраст: ${t.childAges.map((a) => `${a} лет`).join(", ")})`
        : "";
    const lines = [
      `Здравствуйте, ${s.manager || "Лаура"}! Интересует готовое предложение с сайта ${s.agencyName || "Lara Travel"}:`,
      "",
      `Тур: ${tour.title || `${tour.country} • ${tour.resort}`}`,
      `Отель: ${tour.hotelName || ""} ${tour.hotelStars || ""} | Питание: ${tour.meal || ""}`,
      `Направление: ${tour.country}${tour.resort ? ` (${tour.resort})` : ""}`,
      `Вылет: ${tour.departureCity || ""} (${tour.flightType || ""})`,
      `Дата / ночи: ${tour.dateFrom || "По запросу"}, ${tour.nights || 7} ноч.`,
      `Туроператор: ${tour.operator || "РК"}`,
      `Ориентир цены: от ${formatPrice(tour.price, tour.currency)}`,
      `Состав: ${t.adults} взр.${childrenText}`,
      `Рассрочка Kaspi / Halyk: ${t.installment ? "Да, рассчитать" : "Уточнить"}`
    ];
    const fullName = [c.firstName.trim(), c.lastName.trim()].filter(Boolean).join(" ");
    if (fullName) lines.push(`Клиент: ${fullName}`);
    if (c.phone.trim()) lines.push(`Телефон: ${c.phone.trim()}`);
    if (c.notes.trim()) lines.push(`Комментарий: ${c.notes.trim()}`);
    return lines.join("\n");
  }

  function renderMatchedToursBlockHtml(step) {
    if (!wizardState.tours.country) return "";
    const matches = getMatchingToursForWizard();
    const mgr = siteContent.settings.manager || "Лаура";
    if (!matches.length) {
      return `
        <div class="matched-empty-box" id="wizard-matched-empty">
          <strong>По этим параметрам подберём актуальные варианты вручную</strong>
          <span>Оставьте заявку в мастере — ${escapeHtml(mgr)} проверит все базы туроператоров РК и пришлёт подборку в WhatsApp.</span>
        </div>
      `;
    }

    const visible = matches.slice(0, 3);
    return `
      <div class="matched-tours-box" id="wizard-matched-tours">
        <div class="matched-tours-head">
          <span class="matched-tours-title">Подходящие предложения агентства</span>
          <span class="matched-tours-count">${matches.length} ${matches.length === 1 ? "тур" : matches.length < 5 ? "тура" : "туров"}</span>
        </div>
        <div class="matched-list">
          ${visible
            .map(
              (tour) => `
                <div class="matched-card" data-matched-id="${escapeHtml(tour.id)}">
                  <img class="matched-thumb" src="${escapeHtml(tour.image || "assets/cat-beach.jpg")}" alt="${escapeHtml(tour.hotelName || tour.country)}" />
                  <div class="matched-info">
                    <div class="matched-top-row">
                      ${tour.promoBadge ? `<span class="hot-promo-chip">${escapeHtml(tour.promoBadge)}</span>` : ""}
                      <span class="matched-meta">${escapeHtml(tour.flightType || "")} • ${escapeHtml(tour.departureCity || "")}</span>
                    </div>
                    <div class="matched-hotel">${escapeHtml(tour.hotelName || tour.title)} ${escapeHtml(tour.hotelStars || "")}</div>
                    <div class="matched-meta">${escapeHtml(tour.resort || tour.country)} • ${escapeHtml(tour.dateFrom || "")} • ${escapeHtml(tour.nights || 7)} ноч. • ${escapeHtml(tour.meal || "")}</div>
                    <div class="matched-bottom">
                      <span class="matched-price">от ${escapeHtml(formatPrice(tour.price, tour.currency))}</span>
                      <a
                        href="${getWaBaseUrl()}${encodeURIComponent(buildExactOfferWhatsAppMessage(tour))}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="matched-wa-btn tactile"
                        data-pick-matched-wa="${escapeHtml(tour.id)}"
                      >Хочу этот тур → WhatsApp</a>
                    </div>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
        ${step < 5 ? `<button type="button" class="matched-alt-btn tactile" id="matched-custom-btn">Нужен другой вариант — подобрать индивидуально</button>` : ""}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     6. Step-by-Step Interactive Wizard
     ------------------------------------------------------------------------ */

  const TOTAL_STEPS = { tours: 5, flights: 4, visas: 3, insurance: 3 };

  const createDefaultToursState = () => ({
    country: "",
    resort: "Любой курорт",
    pickingCountry: true,
    city: "CIT",
    flightType: "Прямой чартер",
    operator: "Любой",
    dateIso: "",
    dateQuick: "Ближайшая неделя",
    nights: "7 ночей",
    adults: 2,
    children: 0,
    childAges: [],
    stars: "5*",
    meal: "AI (всё включено)",
    budget: "500–900 тыс. ₸",
    customBudget: "",
    installment: false,
    selectedTourId: ""
  });

  const createDefaultFlightsState = () => ({
    direction: "Туда и обратно",
    from: "Шымкент (CIT)",
    to: "",
    departIso: "",
    returnIso: "",
    dateQuick: "",
    adults: 1,
    children: 0,
    childAges: [],
    cabin: "Эконом"
  });

  const createDefaultVisasState = () => ({
    country: "",
    purpose: "Туризм",
    approxDates: "В ближайшие 1–2 месяца",
    applicants: 1,
    ages: ""
  });

  const createDefaultInsuranceState = () => ({
    country: "",
    startIso: "",
    endIso: "",
    dateQuick: "",
    insuredCount: 1,
    ages: "",
    activeRest: false
  });

  const wizardState = {
    isOpen: false,
    service: "tours",
    step: 1,
    error: "",
    confirmed: { tours: new Set(), flights: new Set(), visas: new Set(), insurance: new Set() },
    tours: createDefaultToursState(),
    flights: createDefaultFlightsState(),
    visas: createDefaultVisasState(),
    insurance: createDefaultInsuranceState(),
    contact: { firstName: "", lastName: "", phone: "", notes: "" }
  };

  const markConfirmed = (stepNum) => wizardState.confirmed[wizardState.service].add(stepNum);
  const isConfirmed = (stepNum) => wizardState.confirmed[wizardState.service].has(stepNum);

  function syncChildAgesArray(obj) {
    while (obj.childAges.length < obj.children) obj.childAges.push(5);
    while (obj.childAges.length > obj.children) obj.childAges.pop();
  }

  function openWizard(preset = {}) {
    const enabled = getEnabledServices();
    const targetSvc = preset.service && enabled.includes(preset.service) ? preset.service : enabled[0];
    wizardState.service = targetSvc;

    if (preset.resetAll) {
      wizardState.tours = createDefaultToursState();
      wizardState.flights = createDefaultFlightsState();
      wizardState.visas = createDefaultVisasState();
      wizardState.insurance = createDefaultInsuranceState();
      wizardState.confirmed = { tours: new Set(), flights: new Set(), visas: new Set(), insurance: new Set() };
    } else if (preset.resetTours) {
      wizardState.tours = createDefaultToursState();
      wizardState.confirmed.tours = new Set();
    }

    if (preset.tours) Object.assign(wizardState.tours, preset.tours);
    if (preset.flights) Object.assign(wizardState.flights, preset.flights);
    if (preset.visas) Object.assign(wizardState.visas, preset.visas);
    if (preset.insurance) Object.assign(wizardState.insurance, preset.insurance);
    if (Array.isArray(preset.confirmedSteps)) {
      preset.confirmedSteps.forEach((s) => wizardState.confirmed[wizardState.service].add(s));
    }

    wizardState.step = preset.step || 1;
    wizardState.error = "";
    wizardState.isOpen = true;

    const backdrop = $("#wizard-backdrop");
    if (backdrop) {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
    }
    document.body.classList.add("modal-open");
    renderWizardStep("forward");
    const body = $("#wizard-body");
    if (body) body.scrollTop = 0;
  }

  function closeWizard() {
    wizardState.isOpen = false;
    const backdrop = $("#wizard-backdrop");
    const sheet = $("#wizard-sheet");
    if (sheet) sheet.style.transform = "";
    if (backdrop) {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }
    document.body.classList.remove("modal-open");
  }

  function buildSummaryChips() {
    const s = wizardState.service;
    const chips = [];
    if (s === "tours") {
      const t = wizardState.tours;
      if (isConfirmed(1) && t.country) {
        chips.push({ step: 1, label: `${t.country}${t.resort && t.resort !== "Любой курорт" ? ` • ${t.resort}` : ""}` });
      }
      if (isConfirmed(2)) {
        const cityObj = findCity(t.city);
        chips.push({ step: 2, label: `${cityObj ? cityObj.shortName : t.city} • ${t.flightType}` });
      }
      if (isConfirmed(3)) {
        const dateStr = t.dateIso ? formatRuDate(t.dateIso) : t.dateQuick || "Гибкие даты";
        chips.push({ step: 3, label: `${dateStr} • ${t.nights}` });
      }
      if (isConfirmed(4)) {
        chips.push({ step: 4, label: `${t.adults} взр.${t.children ? ` + ${t.children} дет.` : ""} • ${t.stars}` });
      }
      if (t.installment) chips.push({ step: 5, label: "Рассрочка Kaspi / Halyk" });
    } else if (s === "flights") {
      const f = wizardState.flights;
      if (isConfirmed(1) && f.to.trim()) chips.push({ step: 1, label: `${f.from} → ${f.to}` });
      if (isConfirmed(2)) {
        const d = f.departIso
          ? `${formatRuDate(f.departIso)}${f.direction === "Туда и обратно" && f.returnIso ? ` – ${formatRuDate(f.returnIso)}` : ""}`
          : f.dateQuick || "Гибкие даты";
        chips.push({ step: 2, label: d });
      }
      if (isConfirmed(3)) chips.push({ step: 3, label: `${f.adults} взр.${f.children ? ` + ${f.children} дет.` : ""} • ${f.cabin}` });
    } else if (s === "visas") {
      const v = wizardState.visas;
      if (isConfirmed(1) && v.country.trim()) chips.push({ step: 1, label: `${v.country} • ${v.purpose}` });
      if (isConfirmed(2)) chips.push({ step: 2, label: `${v.applicants} чел. • ${v.approxDates}` });
    } else if (s === "insurance") {
      const ins = wizardState.insurance;
      if (isConfirmed(1) && ins.country.trim()) {
        const period = ins.startIso && ins.endIso
          ? ` • ${formatRuDate(ins.startIso)}–${formatRuDate(ins.endIso)}`
          : ins.dateQuick
          ? ` • ${ins.dateQuick}`
          : "";
        chips.push({ step: 1, label: `${ins.country}${period}` });
      }
      if (isConfirmed(2)) chips.push({ step: 2, label: `${ins.insuredCount} чел.${ins.activeRest ? " • Активный отдых" : ""}` });
    }
    return chips;
  }

  function buildWhatsAppMessage() {
    const c = wizardState.contact;
    const s = siteContent.settings;
    const fullName = [c.firstName.trim(), c.lastName.trim()].filter(Boolean).join(" ") || "Не указано";
    const greeting = String(s.whatsappGreeting || "").trim() || `Здравствуйте, ${s.manager || "Лаура"}! Заявка с сайта ${s.agencyName || "Lara Travel"}:`;
    const lines = [greeting, ""];

    if (wizardState.service === "tours") {
      const t = wizardState.tours;
      const city = findCity(t.city);
      const dateVal = t.dateIso ? formatRuDate(t.dateIso) : t.dateQuick || "Гибкие даты";
      const childrenText =
        t.children > 0
          ? `${t.children} (возраст: ${t.childAges.map((a) => `${a} лет`).join(", ")})`
          : "без детей";
      lines.push("Услуга: Подбор тура");
      lines.push(`Страна и курорт: ${t.country || "Подберите варианты"} (${t.resort})`);
      lines.push(`Город вылета: ${city ? city.name : t.city}`);
      lines.push(`Тип перелёта: ${t.flightType}`);
      if (t.operator && t.operator !== "Любой") lines.push(`Туроператор РК: ${t.operator}`);
      lines.push(`Дата вылета: ${dateVal} | Длительность: ${t.nights}`);
      lines.push(`Состав: взрослых — ${t.adults}, детей — ${childrenText}`);
      lines.push(`Отель и питание: ${t.stars}, ${t.meal}`);
      lines.push(`Бюджет: ${t.customBudget.trim() || t.budget}`);
      lines.push(`Рассрочка Kaspi / Halyk: ${t.installment ? "Да, рассчитать в рассрочку" : "Нет"}`);
    } else if (wizardState.service === "flights") {
      const f = wizardState.flights;
      const childrenText =
        f.children > 0
          ? `${f.children} (возраст: ${f.childAges.map((a) => `${a} лет`).join(", ")})`
          : "без детей";
      lines.push("Услуга: Авиабилеты");
      lines.push(`Маршрут: ${f.from || "Не указано"} → ${f.to || "Не указано"} (${f.direction})`);
      if (f.direction === "В одну сторону") {
        lines.push(`Дата вылета: ${f.departIso ? formatRuDate(f.departIso) : f.dateQuick || "Гибкие даты"}`);
      } else {
        const dep = f.departIso ? formatRuDate(f.departIso) : f.dateQuick || "Гибкие даты";
        const ret = f.returnIso ? formatRuDate(f.returnIso) : "уточнить";
        lines.push(`Даты перелёта: туда ${dep}, обратно ${ret}`);
      }
      lines.push(`Пассажиры: взрослых — ${f.adults}, детей — ${childrenText}`);
      lines.push(`Класс обслуживания: ${f.cabin}`);
    } else if (wizardState.service === "visas") {
      const v = wizardState.visas;
      lines.push("Услуга: Оформление визы");
      lines.push(`Страна и цель: ${v.country || "Не указана"} (${v.purpose})`);
      lines.push(`Примерные сроки поездки: ${v.approxDates || "Уточняются"}`);
      lines.push(`Количество заявителей: ${v.applicants}${v.ages.trim() ? ` (возраст: ${v.ages.trim()})` : ""}`);
    } else if (wizardState.service === "insurance") {
      const ins = wizardState.insurance;
      const period = ins.startIso && ins.endIso
        ? `${formatRuDate(ins.startIso)} — ${formatRuDate(ins.endIso)}`
        : ins.dateQuick || "Уточнить даты";
      lines.push("Услуга: Медицинская страховка");
      lines.push(`Страна поездки: ${ins.country || "Не указана"}`);
      lines.push(`Период полиса: ${period}`);
      lines.push(`Застрахованных: ${ins.insuredCount}${ins.ages.trim() ? ` (возраст: ${ins.ages.trim()})` : ""}`);
      lines.push(`Активный отдых / спорт: ${ins.activeRest ? "Да" : "Нет"}`);
    }

    lines.push("");
    lines.push(`Клиент: ${fullName}`);
    if (c.phone.trim()) lines.push(`Телефон: ${c.phone.trim()}`);
    if (c.notes.trim()) lines.push(`Пожелания: ${c.notes.trim()}`);
    return lines.join("\n");
  }

  function renderChildAgesHtml(obj, prefix) {
    if (!obj.children) return "";
    syncChildAgesArray(obj);
    return `
      <div class="child-ages-panel">
        ${obj.childAges
          .map(
            (age, idx) => `
              <div class="child-age-card">
                <div class="child-age-head">
                  <span>Ребёнок ${idx + 1}</span>
                  <strong>${age} ${age === 1 ? "год" : age >= 2 && age <= 4 ? "года" : "лет"}</strong>
                </div>
                <div class="ios-stepper" style="justify-content: space-between;">
                  <button type="button" class="stepper-btn" data-child-step="${prefix}:${idx}:-1" ${age <= 0 ? "disabled" : ""} aria-label="Уменьшить возраст ребёнка ${idx + 1}">−</button>
                  <span class="stepper-val">${age}</span>
                  <button type="button" class="stepper-btn" data-child-step="${prefix}:${idx}:1" ${age >= 17 ? "disabled" : ""} aria-label="Увеличить возраст ребёнка ${idx + 1}">+</button>
                </div>
              </div>
            `
          )
          .join("")}
      </div>
    `;
  }

  function renderContactAndSummaryHtml(extraTopHtml = "") {
    const c = wizardState.contact;
    const msg = buildWhatsAppMessage();
    const mgr = siteContent.settings.manager || "Лаура";
    return `
      ${extraTopHtml}
      <div class="group-block">
        <span class="group-label">Ваши контакты</span>
        <div class="apple-input-grid">
          <div class="apple-field">
            <label for="wiz-first-name">Имя *</label>
            <input type="text" id="wiz-first-name" class="apple-input ${wizardState.error && !c.firstName.trim() ? "is-invalid" : ""}" placeholder="Например: Айдана" value="${escapeHtml(c.firstName)}" />
          </div>
          <div class="apple-field">
            <label for="wiz-last-name">Фамилия</label>
            <input type="text" id="wiz-last-name" class="apple-input" placeholder="Необязательно" value="${escapeHtml(c.lastName)}" />
          </div>
          <div class="apple-field full">
            <label for="wiz-phone">Телефон / WhatsApp</label>
            <input type="tel" id="wiz-phone" class="apple-input" placeholder="+7 (7XX) XXX-XX-XX" inputmode="tel" value="${escapeHtml(c.phone)}" />
          </div>
          <div class="apple-field full">
            <label for="wiz-notes">Пожелания</label>
            <textarea id="wiz-notes" class="apple-textarea" placeholder="Первая линия, аквапарк, багаж или любые детали...">${escapeHtml(c.notes)}</textarea>
          </div>
        </div>
        ${wizardState.error ? `<div class="wizard-error">${escapeHtml(wizardState.error)}</div>` : ""}
      </div>

      <div class="summary-box">
        <span class="summary-box-title">Резюме заявки (${escapeHtml(mgr)})</span>
        <pre class="summary-pre" id="wizard-summary-pre">${escapeHtml(msg)}</pre>
      </div>
    `;
  }

  function renderWizardStep(direction = "forward") {
    const total = TOTAL_STEPS[wizardState.service];
    const step = Math.min(Math.max(1, wizardState.step), total);
    wizardState.step = step;

    const stepLabel = $("#wizard-step-label");
    if (stepLabel) stepLabel.textContent = `Шаг ${step} из ${total}`;

    const dotsWrap = $("#wizard-step-dots");
    if (dotsWrap) {
      dotsWrap.innerHTML = Array.from({ length: total }, (_, idx) => {
        const sNum = idx + 1;
        const isCurrent = sNum === step;
        const isDone = sNum < step || isConfirmed(sNum);
        const cls = isCurrent ? "step-dot is-current" : isDone ? "step-dot is-done" : "step-dot";
        return `<button type="button" class="${cls}" data-dot-step="${sNum}" ${isDone && !isCurrent ? "" : "disabled"} aria-label="Шаг ${sNum}"></button>`;
      }).join("");
      $$("[data-dot-step]:not(:disabled)", dotsWrap).forEach((dot) => {
        dot.addEventListener("click", () => {
          const target = Number(dot.dataset.dotStep);
          wizardState.step = target;
          wizardState.error = "";
          renderWizardStep(target < step ? "back" : "forward");
        });
      });
    }

    const fill = $("#wizard-progress-fill");
    if (fill) fill.style.width = `${(step / total) * 100}%`;

    $$("[data-wizard-service]").forEach((btn) => {
      const active = btn.dataset.wizardService === wizardState.service;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    const chipsWrap = $("#wizard-chips");
    if (chipsWrap) {
      const chips = buildSummaryChips();
      chipsWrap.innerHTML = chips
        .map((ch) => `<button type="button" class="summary-chip" data-jump-step="${ch.step}">${escapeHtml(ch.label)}</button>`)
        .join("");
      $$("[data-jump-step]", chipsWrap).forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = Number(btn.dataset.jumpStep);
          const dir = target < wizardState.step ? "back" : "forward";
          wizardState.step = target;
          wizardState.error = "";
          renderWizardStep(dir);
        });
      });
    }

    const body = $("#wizard-body");
    let contentHtml = "";

    if (wizardState.service === "tours") {
      const t = wizardState.tours;
      if (step === 1) {
        if (t.pickingCountry || !t.country) {
          contentHtml = `
            <h2 class="step-question">Куда отправимся отдыхать?</h2>
            <p class="step-desc">Выберите страну — сразу покажем курорты и готовые предложения.</p>
            <div class="group-block">
              <span class="group-label">Направления из Казахстана</span>
              <div class="choice-grid">
                ${catalog.destinations
                  .map(
                    (d) =>
                      `<button type="button" class="choice-pill ${t.country === d.country ? "is-selected" : ""}" data-tour-country="${escapeHtml(d.country)}">${escapeHtml(d.label)}</button>`
                  )
                  .join("")}
              </div>
            </div>
          `;
        } else {
          const dest = findDest(t.country) || catalog.destinations[0];
          const resorts = ["Любой курорт", ...dest.resorts];
          contentHtml = `
            <div class="active-country-bar">
              <div class="active-country-info">
                <span>${escapeHtml(dest.label)}</span>
                <span style="font-size: 12px; font-weight: 500; color: var(--text-tertiary);">${escapeHtml(dest.tag)}</span>
              </div>
              <button type="button" class="active-country-change tactile" id="btn-change-country">${escapeHtml(dest.country)} • Сменить</button>
            </div>
            <h2 class="step-question">Выберите курорт или готовый тур</h2>
            <div class="group-block">
              <span class="group-label">Курорты • ${escapeHtml(dest.country)}</span>
              <div class="choice-grid">
                ${resorts
                  .map(
                    (r) =>
                      `<button type="button" class="choice-pill ${t.resort === r ? "is-selected" : ""}" data-tour-resort="${escapeHtml(r)}">${escapeHtml(r)}</button>`
                  )
                  .join("")}
              </div>
            </div>
            ${renderMatchedToursBlockHtml(1)}
          `;
        }
      } else if (step === 2) {
        const operators = ["Любой", ...catalog.tourOperators];
        contentHtml = `
          <h2 class="step-question">Откуда вылетаем и какой перелёт?</h2>
          <p class="step-desc">Подберём оптимальные рейсы из Шымкента или Алматы.</p>
          <div class="group-block">
            <span class="group-label">Город вылета</span>
            <div class="ios-segmented">
              ${catalog.departureCities
                .map((c) => `<button type="button" class="ios-seg-btn ${t.city === c.id ? "is-active" : ""}" data-tour-city="${c.id}">${escapeHtml(c.name)}</button>`)
                .join("")}
            </div>
          </div>
          <div class="group-block">
            <span class="group-label">Тип перелёта</span>
            <div class="choice-grid">
              ${catalog.flightTypes
                .map((f) => `<button type="button" class="choice-pill ${t.flightType === f.label ? "is-selected" : ""}" data-tour-flight="${escapeHtml(f.label)}">${escapeHtml(f.label)}</button>`)
                .join("")}
            </div>
          </div>
          <div class="group-block">
            <span class="group-label">Туроператор РК (необязательно)</span>
            <div class="choice-grid">
              ${operators
                .map((op) => `<button type="button" class="choice-pill ${t.operator === op ? "is-selected" : ""}" data-tour-op="${escapeHtml(op)}">${escapeHtml(op)}</button>`)
                .join("")}
            </div>
          </div>
        `;
      } else if (step === 3) {
        const nightsOptions = ["5–6 ночей", "7 ночей", "8–10 ночей", "11–14 ночей", "15+ ночей"];
        contentHtml = `
          <h2 class="step-question">Даты вылета и длительность</h2>
          <div class="group-block">
            ${renderAppleCalendarHtml({ mode: "single", startIso: t.dateIso, endIso: "", quickMode: t.dateQuick })}
          </div>
          <div class="group-block">
            <span class="group-label">Количество ночей</span>
            <div class="choice-grid">
              ${nightsOptions
                .map((n) => `<button type="button" class="choice-pill ${t.nights === n ? "is-selected" : ""}" data-tour-nights="${escapeHtml(n)}">${escapeHtml(n)}</button>`)
                .join("")}
            </div>
          </div>
        `;
      } else if (step === 4) {
        const starOptions = ["Не важно", "3*", "4*", "5*", "5* DeLuxe"];
        const mealOptions = [
          "Любое",
          "RO (без питания)",
          "BB (завтраки)",
          "HB (завтрак+ужин)",
          "FB (полный пансион)",
          "AI (всё включено)",
          "UAI (ультра всё включено)"
        ];
        contentHtml = `
          <h2 class="step-question">Кто едет и какой отель ищем?</h2>
          <div class="group-block">
            <div class="stepper-row">
              <div class="stepper-info">
                <span class="stepper-title">Взрослые</span>
                <span class="stepper-sub">От 18 лет</span>
              </div>
              <div class="ios-stepper">
                <button type="button" class="stepper-btn" data-step-count="tours:adults:-1" ${t.adults <= 1 ? "disabled" : ""} aria-label="Уменьшить количество взрослых">−</button>
                <span class="stepper-val">${t.adults}</span>
                <button type="button" class="stepper-btn" data-step-count="tours:adults:1" ${t.adults >= 8 ? "disabled" : ""} aria-label="Увеличить количество взрослых">+</button>
              </div>
            </div>

            <div class="stepper-row">
              <div class="stepper-info">
                <span class="stepper-title">Дети</span>
                <span class="stepper-sub">От 0 до 17 лет</span>
              </div>
              <div class="ios-stepper">
                <button type="button" class="stepper-btn" data-step-count="tours:children:-1" ${t.children <= 0 ? "disabled" : ""} aria-label="Уменьшить количество детей">−</button>
                <span class="stepper-val">${t.children}</span>
                <button type="button" class="stepper-btn" data-step-count="tours:children:1" ${t.children >= 5 ? "disabled" : ""} aria-label="Увеличить количество детей">+</button>
              </div>
            </div>
            ${renderChildAgesHtml(t, "tours")}
          </div>

          <div class="group-block">
            <span class="group-label">Категория отеля</span>
            <div class="choice-grid">
              ${starOptions.map((st) => `<button type="button" class="choice-pill ${t.stars === st ? "is-selected" : ""}" data-tour-stars="${escapeHtml(st)}">${escapeHtml(st)}</button>`).join("")}
            </div>
          </div>

          <div class="group-block">
            <span class="group-label">Питание</span>
            <div class="choice-grid">
              ${mealOptions.map((m) => `<button type="button" class="choice-pill ${t.meal === m ? "is-selected" : ""}" data-tour-meal="${escapeHtml(m)}">${escapeHtml(m)}</button>`).join("")}
            </div>
          </div>
        `;
      } else if (step === 5) {
        const budgets = ["До 500 000 ₸", "500–900 тыс. ₸", "900 тыс.–1.5 млн ₸", "1.5 млн+ ₸", "Уточним в чате"];
        const extraTop = `
          <h2 class="step-question">Подходящие туры и ваши контакты</h2>
          ${renderMatchedToursBlockHtml(5)}
          <div class="group-block">
            <span class="group-label">Ориентировочный бюджет</span>
            <div class="choice-grid">
              ${budgets.map((b) => `<button type="button" class="choice-pill ${t.budget === b && !t.customBudget ? "is-selected" : ""}" data-tour-budget="${escapeHtml(b)}">${escapeHtml(b)}</button>`).join("")}
            </div>
            <input type="text" id="wiz-custom-budget" class="apple-input" placeholder="Или укажите свою сумму (например: 2 500 $)" value="${escapeHtml(t.customBudget)}" />
          </div>

          <label class="ios-toggle-row" for="wiz-installment">
            <div>
              <div class="stepper-title">Нужна рассрочка Kaspi (12/24 мес.) или Halyk Bank</div>
              <div class="stepper-sub">Менеджер сразу рассчитает ежемесячный платёж</div>
            </div>
            <input type="checkbox" id="wiz-installment" class="ios-switch" ${t.installment ? "checked" : ""} />
          </label>
        `;
        contentHtml = renderContactAndSummaryHtml(extraTop);
      }
    } else if (wizardState.service === "flights") {
      const f = wizardState.flights;
      if (step === 1) {
        const popularTo = ["Дубай", "Стамбул", "Анталья", "Астана", "Алматы", "Тбилиси", "Баку", "Пхукет"];
        contentHtml = `
          <h2 class="step-question">Маршрут авиаперелёта</h2>
          <div class="group-block">
            <span class="group-label">Направление</span>
            <div class="ios-segmented">
              <button type="button" class="ios-seg-btn ${f.direction === "Туда и обратно" ? "is-active" : ""}" data-flight-dir="Туда и обратно">Туда и обратно</button>
              <button type="button" class="ios-seg-btn ${f.direction === "В одну сторону" ? "is-active" : ""}" data-flight-dir="В одну сторону">В одну сторону</button>
            </div>
          </div>
          <div class="apple-input-grid">
            <div class="apple-field">
              <label for="wiz-flight-from">Откуда</label>
              <input type="text" id="wiz-flight-from" class="apple-input" value="${escapeHtml(f.from)}" placeholder="Шымкент (CIT)" />
            </div>
            <div class="apple-field">
              <label for="wiz-flight-to">Куда</label>
              <input type="text" id="wiz-flight-to" class="apple-input" value="${escapeHtml(f.to)}" placeholder="Город прилёта" />
            </div>
          </div>
          <div class="group-block">
            <span class="group-label">Популярные города прилёта</span>
            <div class="choice-grid">
              ${popularTo.map((city) => `<button type="button" class="choice-pill ${f.to === city ? "is-selected" : ""}" data-flight-to-chip="${escapeHtml(city)}">${escapeHtml(city)}</button>`).join("")}
            </div>
          </div>
        `;
      } else if (step === 2) {
        const isRange = f.direction === "Туда и обратно";
        contentHtml = `
          <h2 class="step-question">${isRange ? "Даты туда и обратно" : "Дата вылета"}</h2>
          <div class="group-block">
            ${renderAppleCalendarHtml({
              mode: isRange ? "range" : "single",
              startIso: f.departIso,
              endIso: isRange ? f.returnIso : "",
              quickMode: f.dateQuick,
              rangeHint: "Выберите дату вылета туда и дату возвращения"
            })}
          </div>
        `;
      } else if (step === 3) {
        const cabins = ["Эконом", "Комфорт", "Бизнес"];
        contentHtml = `
          <h2 class="step-question">Пассажиры и класс перелёта</h2>
          <div class="group-block">
            <div class="stepper-row">
              <div class="stepper-info">
                <span class="stepper-title">Взрослые</span>
                <span class="stepper-sub">От 12 лет</span>
              </div>
              <div class="ios-stepper">
                <button type="button" class="stepper-btn" data-step-count="flights:adults:-1" ${f.adults <= 1 ? "disabled" : ""} aria-label="Уменьшить количество взрослых">−</button>
                <span class="stepper-val">${f.adults}</span>
                <button type="button" class="stepper-btn" data-step-count="flights:adults:1" ${f.adults >= 8 ? "disabled" : ""} aria-label="Увеличить количество взрослых">+</button>
              </div>
            </div>
            <div class="stepper-row">
              <div class="stepper-info">
                <span class="stepper-title">Дети</span>
                <span class="stepper-sub">От 0 до 11 лет</span>
              </div>
              <div class="ios-stepper">
                <button type="button" class="stepper-btn" data-step-count="flights:children:-1" ${f.children <= 0 ? "disabled" : ""} aria-label="Уменьшить количество детей">−</button>
                <span class="stepper-val">${f.children}</span>
                <button type="button" class="stepper-btn" data-step-count="flights:children:1" ${f.children >= 5 ? "disabled" : ""} aria-label="Увеличить количество детей">+</button>
              </div>
            </div>
            ${renderChildAgesHtml(f, "flights")}
          </div>
          <div class="group-block">
            <span class="group-label">Класс обслуживания</span>
            <div class="ios-segmented">
              ${cabins.map((c) => `<button type="button" class="ios-seg-btn ${f.cabin === c ? "is-active" : ""}" data-flight-cabin="${c}">${c}</button>`).join("")}
            </div>
          </div>
        `;
      } else if (step === 4) {
        contentHtml = renderContactAndSummaryHtml(`<h2 class="step-question">Контакты для отправки билетов</h2>`);
      }
    } else if (wizardState.service === "visas") {
      const v = wizardState.visas;
      if (step === 1) {
        const visaCountries = ["Шенген (Европа)", "США", "Великобритания", "Канада", "Япония", "Китай", "Индия", "Сингапур"];
        const purposes = ["Туризм", "Бизнес", "Гостевая"];
        contentHtml = `
          <h2 class="step-question">В какую страну нужна виза?</h2>
          <div class="group-block">
            <span class="group-label">Популярные направления</span>
            <div class="choice-grid">
              ${visaCountries.map((c) => `<button type="button" class="choice-pill ${v.country === c ? "is-selected" : ""}" data-visa-country="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
            </div>
            <input type="text" id="wiz-visa-country" class="apple-input" value="${escapeHtml(v.country)}" placeholder="Или введите другую страну" />
          </div>
          <div class="group-block">
            <span class="group-label">Цель поездки</span>
            <div class="ios-segmented">
              ${purposes.map((p) => `<button type="button" class="ios-seg-btn ${v.purpose === p ? "is-active" : ""}" data-visa-purpose="${p}">${p}</button>`).join("")}
            </div>
          </div>
        `;
      } else if (step === 2) {
        const datePresets = ["В ближайшие 1–2 месяца", "Через 3–6 месяцев", "Срочная подача", "Пока уточняем"];
        contentHtml = `
          <h2 class="step-question">Сроки и состав заявителей</h2>
          <div class="group-block">
            <span class="group-label">Примерные даты поездки</span>
            <div class="choice-grid">
              ${datePresets.map((d) => `<button type="button" class="choice-pill ${v.approxDates === d ? "is-selected" : ""}" data-visa-dates="${escapeHtml(d)}">${escapeHtml(d)}</button>`).join("")}
            </div>
            <input type="text" id="wiz-visa-dates" class="apple-input" value="${escapeHtml(v.approxDates)}" placeholder="Например: май 2027" />
          </div>
          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Количество заявителей</span>
              <span class="stepper-sub">Взрослые и дети</span>
            </div>
            <div class="ios-stepper">
              <button type="button" class="stepper-btn" data-step-count="visas:applicants:-1" ${v.applicants <= 1 ? "disabled" : ""} aria-label="Уменьшить количество заявителей">−</button>
              <span class="stepper-val">${v.applicants}</span>
              <button type="button" class="stepper-btn" data-step-count="visas:applicants:1" ${v.applicants >= 10 ? "disabled" : ""} aria-label="Увеличить количество заявителей">+</button>
            </div>
          </div>
          <div class="apple-field">
            <label for="wiz-visa-ages">Возраст заявителей</label>
            <input type="text" id="wiz-visa-ages" class="apple-input" value="${escapeHtml(v.ages)}" placeholder="Например: 34, 31 и ребёнок 6 лет" />
          </div>
        `;
      } else if (step === 3) {
        contentHtml = renderContactAndSummaryHtml(`<h2 class="step-question">Контакты для консультации по визе</h2>`);
      }
    } else if (wizardState.service === "insurance") {
      const ins = wizardState.insurance;
      if (step === 1) {
        const insCountries = ["Шенген / Европа", "Турция", "Египет", "ОАЭ", "Таиланд", "Вьетнам", "Весь мир"];
        contentHtml = `
          <h2 class="step-question">Страна и даты полиса</h2>
          <div class="group-block">
            <div class="choice-grid">
              ${insCountries.map((c) => `<button type="button" class="choice-pill ${ins.country === c ? "is-selected" : ""}" data-ins-country="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("")}
            </div>
            <input type="text" id="wiz-ins-country" class="apple-input" value="${escapeHtml(ins.country)}" placeholder="Укажите страну поездки" />
          </div>
          <div class="group-block">
            ${renderAppleCalendarHtml({
              mode: "range",
              startIso: ins.startIso,
              endIso: ins.endIso,
              quickMode: ins.dateQuick,
              rangeHint: "Выберите дату начала и дату окончания поездки"
            })}
          </div>
        `;
      } else if (step === 2) {
        contentHtml = `
          <h2 class="step-question">Застрахованные и опции</h2>
          <div class="stepper-row">
            <div class="stepper-info">
              <span class="stepper-title">Количество застрахованных</span>
              <span class="stepper-sub">Полис на всю семью или 1 человека</span>
            </div>
            <div class="ios-stepper">
              <button type="button" class="stepper-btn" data-step-count="insurance:insuredCount:-1" ${ins.insuredCount <= 1 ? "disabled" : ""} aria-label="Уменьшить количество застрахованных">−</button>
              <span class="stepper-val">${ins.insuredCount}</span>
              <button type="button" class="stepper-btn" data-step-count="insurance:insuredCount:1" ${ins.insuredCount >= 10 ? "disabled" : ""} aria-label="Увеличить количество застрахованных">+</button>
            </div>
          </div>
          <div class="apple-field">
            <label for="wiz-ins-ages">Возраст застрахованных</label>
            <input type="text" id="wiz-ins-ages" class="apple-input" value="${escapeHtml(ins.ages)}" placeholder="Например: 35, 32, 7" />
          </div>
          <label class="ios-toggle-row" for="wiz-active-rest">
            <div>
              <div class="stepper-title">Активный отдых / спорт</div>
              <div class="stepper-sub">Горные лыжи, дайвинг, серфинг, экскурсии</div>
            </div>
            <input type="checkbox" id="wiz-active-rest" class="ios-switch" ${ins.activeRest ? "checked" : ""} />
          </label>
        `;
      } else if (step === 3) {
        contentHtml = renderContactAndSummaryHtml(`<h2 class="step-question">Контакты для оформления полиса</h2>`);
      }
    }

    const animClass = direction === "back" ? "step-stage is-back" : "step-stage";
    body.innerHTML = `<div class="${animClass}">${contentHtml}</div>`;
    if (direction === "none") body.firstElementChild.style.animation = "none";

    const footer = $("#wizard-footer");
    const isFinal = step === total;
    const mgr = String(siteContent.settings.manager || "Лаура").trim();
    const waCtaText = mgr.toLowerCase() === "лаура" ? "Отправить Лауре в WhatsApp" : "Отправить в WhatsApp";

    footer.classList.toggle("is-final", isFinal);
    footer.classList.toggle("has-prev", step > 1);
    footer.innerHTML = isFinal
      ? `
        <div class="wizard-footer-secondary">
          <button type="button" class="btn btn-glass tactile" id="wiz-prev">Назад</button>
          <button type="button" class="btn btn-glass tactile" id="wiz-copy">Скопировать заявку</button>
        </div>
        <button type="button" class="btn btn-whatsapp tactile wizard-footer-primary" id="wiz-submit-wa">${escapeHtml(waCtaText)}</button>
      `
      : `
        ${step > 1 ? `<button type="button" class="btn btn-glass tactile" id="wiz-prev">Назад</button>` : ""}
        <div class="wizard-footer-right">
          <button type="button" class="btn btn-primary tactile" id="wiz-next">Далее</button>
        </div>
      `;

    bindStepInteractions(body);
    bindFooterInteractions();
    window.requestAnimationFrame(() => syncSegmentedIndicators($("#wizard-sheet")));
  }

  function refreshLiveSummary() {
    const pre = $("#wizard-summary-pre");
    if (pre) pre.textContent = buildWhatsAppMessage();
    $$("[data-pick-matched-wa]").forEach((a) => {
      const tour = siteContent.tours.find((t) => t.id === a.dataset.pickMatchedWa);
      if (tour) a.href = `${getWaBaseUrl()}${encodeURIComponent(buildExactOfferWhatsAppMessage(tour))}`;
    });
  }

  function bindStepInteractions(body) {
    const changeCountryBtn = $("#btn-change-country", body);
    if (changeCountryBtn) {
      changeCountryBtn.addEventListener("click", () => {
        wizardState.tours.pickingCountry = true;
        renderWizardStep("none");
      });
    }

    const matchedAlt = $("#matched-custom-btn", body);
    if (matchedAlt) {
      matchedAlt.addEventListener("click", () => {
        wizardState.tours.selectedTourId = "";
        markConfirmed(wizardState.step);
        wizardState.step = Math.min(TOTAL_STEPS.tours, wizardState.step + 1);
        renderWizardStep("forward");
      });
    }

    $$("[data-tour-country]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const dest = findDest(btn.dataset.tourCountry);
        wizardState.tours.country = btn.dataset.tourCountry;
        wizardState.tours.resort = "Любой курорт";
        wizardState.tours.pickingCountry = false;
        wizardState.tours.selectedTourId = "";
        if (dest) {
          wizardState.tours.city = dest.defaultCity;
          wizardState.tours.flightType = dest.defaultFlight;
        }
        markConfirmed(1);
        renderWizardStep("forward");
      });
    });

    $$("[data-tour-resort]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        wizardState.tours.resort = btn.dataset.tourResort;
        markConfirmed(1);
        wizardState.step = 2;
        renderWizardStep("forward");
      });
    });

    $$("[data-tour-city]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.city = btn.dataset.tourCity; markConfirmed(2); renderWizardStep("none"); }));
    $$("[data-tour-flight]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.flightType = btn.dataset.tourFlight; markConfirmed(2); renderWizardStep("none"); }));
    $$("[data-tour-op]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.operator = btn.dataset.tourOp; markConfirmed(2); renderWizardStep("none"); }));
    $$("[data-tour-nights]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.nights = btn.dataset.tourNights; markConfirmed(3); renderWizardStep("none"); }));
    $$("[data-tour-stars]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.stars = btn.dataset.tourStars; markConfirmed(4); renderWizardStep("none"); }));
    $$("[data-tour-meal]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.meal = btn.dataset.tourMeal; markConfirmed(4); renderWizardStep("none"); }));
    $$("[data-tour-budget]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.tours.budget = btn.dataset.tourBudget; wizardState.tours.customBudget = ""; renderWizardStep("none"); }));

    const customBudget = $("#wiz-custom-budget", body);
    if (customBudget) customBudget.addEventListener("input", () => { wizardState.tours.customBudget = customBudget.value; refreshLiveSummary(); });

    const instChk = $("#wiz-installment", body);
    if (instChk) instChk.addEventListener("change", () => { wizardState.tours.installment = instChk.checked; renderWizardStep("none"); });

    // Flights
    $$("[data-flight-dir]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.flights.direction = btn.dataset.flightDir; renderWizardStep("none"); }));
    const fFrom = $("#wiz-flight-from", body);
    const fTo = $("#wiz-flight-to", body);
    if (fFrom) fFrom.addEventListener("input", () => (wizardState.flights.from = fFrom.value));
    if (fTo) fTo.addEventListener("input", () => { wizardState.flights.to = fTo.value; if (fTo.value.trim()) markConfirmed(1); });
    $$("[data-flight-to-chip]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.flights.to = btn.dataset.flightToChip; markConfirmed(1); renderWizardStep("none"); }));
    $$("[data-flight-cabin]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.flights.cabin = btn.dataset.flightCabin; markConfirmed(3); renderWizardStep("none"); }));

    // Visas
    $$("[data-visa-country]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.visas.country = btn.dataset.visaCountry; markConfirmed(1); renderWizardStep("none"); }));
    const vCountry = $("#wiz-visa-country", body);
    if (vCountry) vCountry.addEventListener("input", () => { wizardState.visas.country = vCountry.value; if (vCountry.value.trim()) markConfirmed(1); });
    $$("[data-visa-purpose]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.visas.purpose = btn.dataset.visaPurpose; markConfirmed(1); renderWizardStep("none"); }));
    $$("[data-visa-dates]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.visas.approxDates = btn.dataset.visaDates; markConfirmed(2); renderWizardStep("none"); }));
    const vDates = $("#wiz-visa-dates", body);
    if (vDates) vDates.addEventListener("input", () => { wizardState.visas.approxDates = vDates.value; markConfirmed(2); });
    const vAges = $("#wiz-visa-ages", body);
    if (vAges) vAges.addEventListener("input", () => (wizardState.visas.ages = vAges.value));

    // Insurance
    $$("[data-ins-country]", body).forEach((btn) => btn.addEventListener("click", () => { wizardState.insurance.country = btn.dataset.insCountry; markConfirmed(1); renderWizardStep("none"); }));
    const insCountry = $("#wiz-ins-country", body);
    if (insCountry) insCountry.addEventListener("input", () => { wizardState.insurance.country = insCountry.value; if (insCountry.value.trim()) markConfirmed(1); });
    const insAges = $("#wiz-ins-ages", body);
    if (insAges) insAges.addEventListener("input", () => (wizardState.insurance.ages = insAges.value));
    const activeRest = $("#wiz-active-rest", body);
    if (activeRest) activeRest.addEventListener("change", () => { wizardState.insurance.activeRest = activeRest.checked; markConfirmed(2); renderWizardStep("none"); });

    // Calendar wiring
    if (wizardState.service === "tours" && wizardState.step === 3) {
      bindCalendarEvents(body, {
        onSelectDay: (iso) => { wizardState.tours.dateIso = iso; wizardState.tours.dateQuick = ""; markConfirmed(3); renderWizardStep("none"); },
        onSelectQuick: (label) => { wizardState.tours.dateQuick = label; wizardState.tours.dateIso = ""; markConfirmed(3); renderWizardStep("none"); }
      });
    } else if (wizardState.service === "flights" && wizardState.step === 2) {
      const isRange = wizardState.flights.direction === "Туда и обратно";
      bindCalendarEvents(body, {
        onSelectDay: (iso) => {
          wizardState.flights.dateQuick = "";
          if (!isRange) wizardState.flights.departIso = iso;
          else if (!wizardState.flights.departIso || (wizardState.flights.departIso && wizardState.flights.returnIso)) {
            wizardState.flights.departIso = iso;
            wizardState.flights.returnIso = "";
          } else if (iso < wizardState.flights.departIso) wizardState.flights.departIso = iso;
          else wizardState.flights.returnIso = iso;
          markConfirmed(2);
          renderWizardStep("none");
        },
        onSelectQuick: (label) => { wizardState.flights.dateQuick = label; wizardState.flights.departIso = ""; wizardState.flights.returnIso = ""; markConfirmed(2); renderWizardStep("none"); }
      });
    } else if (wizardState.service === "insurance" && wizardState.step === 1) {
      bindCalendarEvents(body, {
        onSelectDay: (iso) => {
          wizardState.insurance.dateQuick = "";
          if (!wizardState.insurance.startIso || (wizardState.insurance.startIso && wizardState.insurance.endIso)) {
            wizardState.insurance.startIso = iso;
            wizardState.insurance.endIso = "";
          } else if (iso < wizardState.insurance.startIso) wizardState.insurance.startIso = iso;
          else wizardState.insurance.endIso = iso;
          markConfirmed(1);
          renderWizardStep("none");
        },
        onSelectQuick: (label) => { wizardState.insurance.dateQuick = label; wizardState.insurance.startIso = ""; wizardState.insurance.endIso = ""; markConfirmed(1); renderWizardStep("none"); }
      });
    }

    // Steppers
    $$("[data-step-count]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const [scopeKey, fieldKey, deltaStr] = btn.dataset.stepCount.split(":");
        const delta = Number(deltaStr);
        const target = wizardState[scopeKey];
        const min = fieldKey === "children" ? 0 : 1;
        const max = fieldKey === "children" ? 5 : fieldKey === "adults" ? 8 : 10;
        target[fieldKey] = Math.min(max, Math.max(min, target[fieldKey] + delta));
        if (fieldKey === "children") syncChildAgesArray(target);
        markConfirmed(wizardState.step);
        renderWizardStep("none");
      });
    });

    $$("[data-child-step]", body).forEach((btn) => {
      btn.addEventListener("click", () => {
        const [scopeKey, idxStr, deltaStr] = btn.dataset.childStep.split(":");
        const target = wizardState[scopeKey];
        const idx = Number(idxStr);
        target.childAges[idx] = Math.min(17, Math.max(0, target.childAges[idx] + Number(deltaStr)));
        renderWizardStep("none");
      });
    });

    // Contact inputs + live KZ phone formatting
    const fn = $("#wiz-first-name", body);
    const ln = $("#wiz-last-name", body);
    const ph = $("#wiz-phone", body);
    const nt = $("#wiz-notes", body);
    if (fn) {
      fn.addEventListener("input", () => {
        wizardState.contact.firstName = fn.value;
        if (wizardState.error && fn.value.trim()) {
          wizardState.error = "";
          fn.classList.remove("is-invalid");
          const errEl = $(".wizard-error", body);
          if (errEl) errEl.remove();
        }
        refreshLiveSummary();
      });
    }
    if (ln) ln.addEventListener("input", () => { wizardState.contact.lastName = ln.value; refreshLiveSummary(); });
    if (ph) {
      ph.addEventListener("input", () => {
        const formatted = formatKzPhone(ph.value);
        ph.value = formatted;
        wizardState.contact.phone = formatted;
        refreshLiveSummary();
      });
    }
    if (nt) nt.addEventListener("input", () => { wizardState.contact.notes = nt.value; refreshLiveSummary(); });
  }

  function bindFooterInteractions() {
    const prev = $("#wiz-prev");
    const next = $("#wiz-next");
    const submitWa = $("#wiz-submit-wa");
    const copyBtn = $("#wiz-copy");

    if (prev) {
      prev.addEventListener("click", () => {
        wizardState.step = Math.max(1, wizardState.step - 1);
        wizardState.error = "";
        renderWizardStep("back");
      });
    }
    if (next) {
      next.addEventListener("click", () => {
        markConfirmed(wizardState.step);
        wizardState.step = Math.min(TOTAL_STEPS[wizardState.service], wizardState.step + 1);
        wizardState.error = "";
        renderWizardStep("forward");
      });
    }
    if (submitWa) {
      submitWa.addEventListener("click", () => {
        if (!wizardState.contact.firstName.trim()) {
          wizardState.error = "Пожалуйста, укажите ваше имя перед отправкой";
          renderWizardStep("none");
          const fn = $("#wiz-first-name");
          if (fn) fn.focus();
          return;
        }
        window.open(`${getWaBaseUrl()}${encodeURIComponent(buildWhatsAppMessage())}`, "_blank", "noopener,noreferrer");
        showToast("Открываем WhatsApp с готовой заявкой");
      });
    }
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (!wizardState.contact.firstName.trim()) {
          wizardState.error = "Укажите ваше имя, чтобы скопировать полную заявку";
          renderWizardStep("none");
          const fn = $("#wiz-first-name");
          if (fn) fn.focus();
          return;
        }
        try {
          await copyClipboard(buildWhatsAppMessage());
          copyBtn.textContent = "Скопировано ✓";
          showToast("Заявка скопирована в буфер обмена");
          window.setTimeout(() => {
            if (copyBtn) copyBtn.textContent = "Скопировать заявку";
          }, 2200);
        } catch (err) {
          console.error(err);
        }
      });
    }
  }

  function initWizardShell() {
    const backdrop = $("#wizard-backdrop");
    const closeBtn = $("#wizard-close");
    if (closeBtn) closeBtn.addEventListener("click", closeWizard);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeWizard();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && wizardState.isOpen) closeWizard();
    });

    const sheet = $("#wizard-sheet");
    const topBar = $("#wizard-top");
    if (sheet && topBar) {
      let startY = 0;
      let dragY = 0;
      let dragging = false;

      topBar.addEventListener("touchstart", (e) => {
        if (window.innerWidth > 767 || e.target.closest("button")) return;
        startY = e.touches[0].clientY;
        dragY = 0;
        dragging = true;
        sheet.classList.add("is-dragging");
      }, { passive: true });

      topBar.addEventListener("touchmove", (e) => {
        if (!dragging) return;
        dragY = Math.max(0, e.touches[0].clientY - startY);
        sheet.style.transform = `translateY(${dragY}px)`;
      }, { passive: true });

      const finishDrag = () => {
        if (!dragging) return;
        dragging = false;
        sheet.classList.remove("is-dragging");
        if (dragY > 95) closeWizard();
        else sheet.style.transform = "";
      };

      topBar.addEventListener("touchend", finishDrag, { passive: true });
      topBar.addEventListener("touchcancel", finishDrag, { passive: true });
    }

    $$("[data-wizard-service]").forEach((btn) => {
      btn.addEventListener("click", () => {
        wizardState.service = btn.dataset.wizardService;
        wizardState.step = 1;
        wizardState.error = "";
        renderWizardStep("forward");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    initThemeEvents();
    await loadSiteContent();
    applySettingsToDom();
    renderMainSections();
    initWizardShell();
  });
})();
