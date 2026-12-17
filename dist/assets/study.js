(function () {
  "use strict";

  const tocLinks = Array.from(document.querySelectorAll(".toc a"));
  const sections = tocLinks
    .map((link) => {
      const href = link.getAttribute("href") || "";
      const id = href.startsWith("#") ? href.slice(1) : "";
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (!tocLinks.length || !sections.length) return;

  const tocNav = document.querySelector(".toc");
  const tocList = document.getElementById("toc-list") || (tocNav ? tocNav.querySelector(".toc-list") : null);
  const mobileTrigger = document.getElementById("mobile-toc-trigger");
  const mobileBadge = document.getElementById("mobile-toc-badge");
  const mobileLabel = document.getElementById("mobile-toc-label");
  const mobileCount = document.getElementById("mobile-toc-count");
  const mobileMq = window.matchMedia("(max-width: 860px)");

  let mobileBackdrop = null;
  let activeId = "";

  function ensureMobileBackdrop() {
    if (!mobileBackdrop) {
      mobileBackdrop = document.createElement("div");
      mobileBackdrop.className = "mobile-toc-backdrop";
      mobileBackdrop.hidden = true;
      mobileBackdrop.addEventListener("click", () => setMobileTocOpen(false));
      document.body.appendChild(mobileBackdrop);
    }
    return mobileBackdrop;
  }

  function setMobileTocOpen(open) {
    if (!tocNav || !mobileTrigger) return;
    const shouldOpen = Boolean(open) && mobileMq.matches;
    tocNav.classList.toggle("is-mobile-open", shouldOpen);
    document.documentElement.classList.toggle("mobile-toc-open", shouldOpen);
    mobileTrigger.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    const backdrop = ensureMobileBackdrop();
    backdrop.hidden = !shouldOpen;
    if (shouldOpen && tocList) {
      const activeLink = tocLinks.find((link) => link.classList.contains("active"));
      if (activeLink) {
        const top = activeLink.offsetTop - Math.max(0, (tocList.clientHeight - activeLink.offsetHeight) / 2);
        tocList.scrollTo({ top: Math.max(0, top), behavior: "auto" });
      }
    }
  }

  function updateMobileTrigger(activeLink, activeIndex) {
    if (!activeLink) return;
    if (mobileBadge) {
      const badgeEl = activeLink.querySelector(".toc-badge");
      mobileBadge.textContent = badgeEl ? badgeEl.textContent.trim() : "";
    }
    if (mobileLabel) {
      const textEl = activeLink.querySelector(".toc-text");
      mobileLabel.textContent = textEl ? textEl.textContent.trim() : activeLink.textContent.trim();
    }
    if (mobileCount && activeIndex >= 0) {
      mobileCount.textContent = (activeIndex + 1) + "/" + tocLinks.length;
    }
  }

  if (mobileTrigger) {
    mobileTrigger.addEventListener("click", () => {
      setMobileTocOpen(!tocNav.classList.contains("is-mobile-open"));
    });
  }

  tocLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const href = link.getAttribute("href") || "";
      if (href.startsWith("#") && href.length > 1) {
        setActive(href.slice(1));
      }
      if (mobileMq.matches && tocNav && tocNav.classList.contains("is-mobile-open")) {
        setMobileTocOpen(false);
        link.blur();
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && tocNav && tocNav.classList.contains("is-mobile-open")) {
      setMobileTocOpen(false);
      if (mobileTrigger) mobileTrigger.focus();
    }
  });

  const baseTitle = document.title;
  const topbarBreadcrumb = document.querySelector(".topbar-breadcrumb");
  let topbarTopicEl = null;
  if (topbarBreadcrumb) {
    topbarTopicEl = document.createElement("span");
    topbarTopicEl.className = "topbar-current-topic";
    topbarTopicEl.id = "topbar-current-topic";
    topbarTopicEl.setAttribute("aria-live", "polite");
    topbarBreadcrumb.appendChild(topbarTopicEl);
  }

  let hasScrolledIntoSections = false;

  function syncTopicContext(activeLink, sectionId, isInitialActivation) {
    const firstSectionTop = sections.length ? sections[0].getBoundingClientRect().top : 0;
    const line = mobileMq.matches ? 128 : 170;
    const beforeFirstSection = window.scrollY < 140 && firstSectionTop > line;

    if (beforeFirstSection) {
      if (document.title !== baseTitle) document.title = baseTitle;
      if (topbarTopicEl) {
        topbarTopicEl.classList.remove("is-visible");
        topbarTopicEl.textContent = "";
      }
      if (hasScrolledIntoSections && window.location.hash && window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      return;
    }

    hasScrolledIntoSections = true;
    const textEl = activeLink ? activeLink.querySelector(".toc-text") : null;
    const topicLabel = textEl ? textEl.textContent.trim() : "";

    if (topicLabel) {
      const nextTitle = `${topicLabel} · ${baseTitle}`;
      if (document.title !== nextTitle) document.title = nextTitle;
      if (topbarTopicEl) {
        topbarTopicEl.textContent = `· ${topicLabel}`;
        topbarTopicEl.title = topicLabel;
        topbarTopicEl.classList.add("is-visible");
      }
    }

    if (!isInitialActivation && sectionId && window.history && window.history.replaceState) {
      const targetHash = "#" + sectionId;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    }
  }

  function setActive(sectionId) {
    const isInitialActivation = activeId === "";
    const changed = activeId !== sectionId;
    activeId = sectionId;
    let activeLink = null;
    let activeIndex = -1;
    tocLinks.forEach((link, index) => {
      const isMatch = !activeLink && link.getAttribute("href") === "#" + sectionId;
      if (changed || link.classList.contains("active") !== isMatch) {
        link.classList.toggle("active", isMatch);
        if (isMatch) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      if (isMatch) {
        activeLink = link;
        activeIndex = index;
      }
      if (changed && isMatch && !isInitialActivation && !mobileMq.matches) {
        if (tocNav) {
          const linkRect = link.getBoundingClientRect();
          const tocRect = tocNav.getBoundingClientRect();
          const padding = 24;
          if (linkRect.top < tocRect.top + padding || linkRect.bottom > tocRect.bottom - padding) {
            link.scrollIntoView({ behavior: "smooth", block: "nearest" });
          }
        }
      }
    });
    if (activeLink) {
      if (changed) updateMobileTrigger(activeLink, activeIndex);
      syncTopicContext(activeLink, sectionId, isInitialActivation);
    }
  }

  function updateActiveSection() {
    // Se o usuário rolou até próximo ao final do documento, ativa a última seção
    const scrollBottom = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    if (documentHeight - scrollBottom < 80) {
      setActive(sections[sections.length - 1].id);
      return;
    }

    const line = mobileMq.matches ? 128 : 170;
    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    if (current) setActive(current.id);
  }

  window.addEventListener("scroll", updateActiveSection, { passive: true });
  window.addEventListener("resize", () => {
    if (!mobileMq.matches) setMobileTocOpen(false);
    updateActiveSection();
  });
  updateActiveSection();

  if (tocNav) {
    tocNav.addEventListener(
      "wheel",
      function (e) {
        if (mobileMq.matches) return;
        const scrollTop = tocNav.scrollTop;
        const scrollHeight = tocNav.scrollHeight;
        const height = tocNav.clientHeight;
        const delta = e.deltaY;

        if (scrollHeight <= height) {
          return;
        }

        if (delta < 0 && scrollTop <= 0) {
          e.preventDefault();
        } else if (delta > 0 && scrollTop + height >= scrollHeight - 1) {
          e.preventDefault();
        }
      },
      { passive: false }
    );
  }

  document.querySelectorAll('a[href^="http://"], a[href^="https://"]').forEach((link) => {
    if (!link.getAttribute("target")) {
      link.setAttribute("target", "_blank");
    }
    const rel = link.getAttribute("rel") || "";
    if (!rel.includes("noopener")) {
      link.setAttribute("rel", (rel + " noopener noreferrer").trim());
    }
  });
  const tocToggleBtn = document.getElementById("toc-toggle-btn");
  if (tocToggleBtn) {
    const TOC_STORAGE_KEY = "estudos_toc_collapsed_v1";

    function applyTocCollapsed(collapsed) {
      document.body.classList.toggle("toc-collapsed", collapsed);
      tocToggleBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
      const label = collapsed ? "Expandir índice lateral" : "Recolher índice lateral";
      tocToggleBtn.setAttribute("aria-label", label);
      tocToggleBtn.setAttribute("title", label);
      window.dispatchEvent(new Event("study:layout-change"));
    }

    try {
      if (window.localStorage.getItem(TOC_STORAGE_KEY) === "1") {
        applyTocCollapsed(true);
      }
    } catch {
      // Ignora indisponibilidade de localStorage
    }

    tocToggleBtn.addEventListener("click", () => {
      const nextCollapsed = !document.body.classList.contains("toc-collapsed");
      applyTocCollapsed(nextCollapsed);
      try {
        window.localStorage.setItem(TOC_STORAGE_KEY, nextCollapsed ? "1" : "0");
      } catch {
        // Ignora indisponibilidade de localStorage
      }
    });
  }
})();

(function () {
  "use strict";

  const terms = Array.from(document.querySelectorAll(".lex-term[data-tooltip]"));
  if (!terms.length) return;

  const tooltip = document.createElement("div");
  tooltip.className = "lex-tooltip";
  tooltip.id = "lex-tooltip";
  tooltip.setAttribute("role", "tooltip");
  tooltip.hidden = true;
  document.body.appendChild(tooltip);

  let activeTerm = null;
  let pinnedByClick = false;

  terms.forEach((term) => {
    if (!term.hasAttribute("tabindex")) {
      term.setAttribute("tabindex", "0");
    }
  });

  function positionTooltip(term) {
    const rect = term.getBoundingClientRect();
    const margin = 12;
    const gap = 10;
    const topbar = document.querySelector(".topbar");
    const minTop = (topbar ? topbar.getBoundingClientRect().bottom : 0) + 8;

    tooltip.style.left = "0px";
    tooltip.style.top = "0px";
    const tipRect = tooltip.getBoundingClientRect();

    let placement = "top";
    let top = rect.top - tipRect.height - gap;
    if (top < minTop) {
      placement = "bottom";
      top = rect.bottom + gap;
    }

    const centerX = rect.left + rect.width / 2;
    let left = centerX - tipRect.width / 2;
    const maxLeft = window.innerWidth - tipRect.width - margin;
    left = Math.max(margin, Math.min(left, maxLeft));

    const arrowLeft = Math.max(14, Math.min(centerX - left, tipRect.width - 14));
    tooltip.dataset.placement = placement;
    tooltip.style.setProperty("--arrow-left", arrowLeft + "px");
    tooltip.style.left = left + "px";
    tooltip.style.top = top + "px";
  }

  function showTooltip(term, pin) {
    const text = (term.getAttribute("data-tooltip") || "").trim();
    if (!text) return;
    if (activeTerm && activeTerm !== term) {
      activeTerm.classList.remove("is-tooltip-open");
      activeTerm.removeAttribute("aria-describedby");
    }
    activeTerm = term;
    pinnedByClick = Boolean(pin);
    tooltip.textContent = text;
    tooltip.hidden = false;
    positionTooltip(term);
    tooltip.classList.add("is-visible");
    term.classList.add("is-tooltip-open");
    term.setAttribute("aria-describedby", tooltip.id);
  }

  function hideTooltip() {
    if (!activeTerm) return;
    activeTerm.classList.remove("is-tooltip-open");
    activeTerm.removeAttribute("aria-describedby");
    activeTerm = null;
    pinnedByClick = false;
    tooltip.classList.remove("is-visible");
    tooltip.hidden = true;
  }

  terms.forEach((term) => {
    term.addEventListener("mouseenter", () => {
      if (!pinnedByClick) showTooltip(term, false);
    });
    term.addEventListener("mouseleave", () => {
      if (!pinnedByClick && activeTerm === term) hideTooltip();
    });
    term.addEventListener("focusin", () => {
      if (!pinnedByClick) showTooltip(term, false);
    });
    term.addEventListener("focusout", () => {
      if (!pinnedByClick && activeTerm === term) hideTooltip();
    });
    term.addEventListener("click", (e) => {
      e.stopPropagation();
      if (activeTerm === term && pinnedByClick) {
        hideTooltip();
      } else {
        showTooltip(term, true);
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (activeTerm && !e.target.closest(".lex-term")) {
      hideTooltip();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeTerm) {
      hideTooltip();
    }
  });

  window.addEventListener(
    "scroll",
    () => {
      if (activeTerm) positionTooltip(activeTerm);
    },
    { passive: true }
  );
  window.addEventListener("resize", () => {
    if (activeTerm) positionTooltip(activeTerm);
  });
})();

(function () {
  "use strict";

  const THEME_STORAGE_KEY = "estudos_theme_v1";
  const toggleButtons = Array.from(
    document.querySelectorAll("#theme-toggle-btn, .theme-toggle-btn")
  ).filter((btn, index, arr) => arr.indexOf(btn) === index);
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const colorSchemeMq = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  function readSavedTheme() {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Ignora indisponibilidade de localStorage
    }
    return null;
  }

  function getPreferredTheme() {
    const saved = readSavedTheme();
    if (saved) return saved;
    return colorSchemeMq && colorSchemeMq.matches ? "dark" : "light";
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", theme);
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#111613" : "#20372a");
    }
    toggleButtons.forEach((btn) => {
      const label = isDark ? "Ativar modo claro" : "Ativar modo escuro";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.setAttribute("title", label);
    });
  }

  applyTheme(getPreferredTheme());

  toggleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignora indisponibilidade de localStorage
      }
    });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY && (event.newValue === "dark" || event.newValue === "light")) {
      applyTheme(event.newValue);
    }
  });

  if (colorSchemeMq) {
    const handleSchemeChange = (event) => {
      if (!readSavedTheme()) {
        applyTheme(event.matches ? "dark" : "light");
      }
    };
    if (typeof colorSchemeMq.addEventListener === "function") {
      colorSchemeMq.addEventListener("change", handleSchemeChange);
    } else if (typeof colorSchemeMq.addListener === "function") {
      colorSchemeMq.addListener(handleSchemeChange);
    }
  }
})();

(function () {
  "use strict";

  const topbar = document.querySelector(".topbar");
  if (!topbar || !document.body.classList.contains("study-document")) return;

  const bar = document.createElement("div");
  bar.className = "reading-progress";
  bar.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  fill.className = "reading-progress-fill";
  bar.appendChild(fill);
  topbar.appendChild(bar);

  const topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "back-to-top-btn";
  topBtn.setAttribute("aria-label", "Voltar ao topo");
  topBtn.setAttribute("title", "Voltar ao topo");
  topBtn.innerHTML =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="m18 15-6-6-6 6"/>' +
    "</svg>";
  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.body.appendChild(topBtn);

  let rafPending = false;
  function updateScrollChrome() {
    rafPending = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
    fill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    topBtn.classList.toggle("is-visible", scrollTop > 460);
  }

  function scheduleUpdate() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(updateScrollChrome);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  updateScrollChrome();
})();

(function () {
  "use strict";

  let activeDeskTeardown = null;

  function mountReadingDesk() {
    if (typeof activeDeskTeardown === "function") {
      activeDeskTeardown();
      activeDeskTeardown = null;
    }

  const desk = document.querySelector(".reading-desk");
  const dataScript = document.getElementById("desk-catalog-data");
  const listEl = document.getElementById("desk-list");
  const viewportEl = document.getElementById("desk-sheet-viewport");
  let sheetEl = document.getElementById("desk-sheet");
  if (!desk || !dataScript || !listEl || !viewportEl || !sheetEl) return;

  let cards = [];
  try {
    cards = JSON.parse(dataScript.textContent || "[]");
  } catch {
    return;
  }
  if (!Array.isArray(cards) || !cards.length) return;

  const studyPrefix = desk.getAttribute("data-study-prefix") || "../";
  const stageEl = document.getElementById("desk-stage");
  const searchInput = document.getElementById("desk-search-input");
  const searchInputClearBtn = document.getElementById("desk-search-input-clear");
  const searchEmpty = document.getElementById("desk-search-empty");
  const clearSearchBtn = document.getElementById("desk-search-clear");
  const countEl = document.getElementById("desk-count");
  const filterButtons = Array.from(desk.querySelectorAll(".desk-filter-btn[data-filter-type]"));
  const mobileBackBtn = document.getElementById("desk-mobile-back");
  const mobilePrevBtn = document.getElementById("desk-prev-btn");
  const mobileNextBtn = document.getElementById("desk-next-btn");
  const mobilePositionEl = document.getElementById("desk-position");
  const stagePrevBtn = document.getElementById("desk-stage-prev");
  const stageNextBtn = document.getElementById("desk-stage-next");
  const stagePrevZone = stagePrevBtn ? stagePrevBtn.closest(".desk-edge-nav") : null;
  const stageNextZone = stageNextBtn ? stageNextBtn.closest(".desk-edge-nav") : null;
  const items = Array.from(listEl.querySelectorAll(".desk-item"));
  const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileDeskMq = window.matchMedia("(max-width: 899px)");

  const DESKTOP_TURN_DURATION_MS = 1000;
  const MOBILE_TURN_DURATION_MS = 820;
  const DESKTOP_LEAF_STAGGER_MS = 230;
  const MOBILE_LEAF_STAGGER_MS = 190;
  const MAX_MULTI_LEAVES = 5;
  const REDUCED_REVEAL_MS = 160;
  const DESKTOP_NUM_SLICES = 16;
  const MOBILE_NUM_SLICES = 10;
  const PHASE_LEAD = 0.28;
  const MAX_TURN_DEG = 176;

  const OUTLINE_FALLBACKS = {
    pregacao: "Estrutura do esboço",
    devocional: "Caminho da meditação",
    estudo_exegetico: "Estrutura do estudo",
    estudo_tematico: "Percurso do tema",
  };

  const CTA_FALLBACKS = {
    pregacao: "Abrir pregação",
    devocional: "Ler devocional",
    estudo_exegetico: "Abrir estudo",
    estudo_tematico: "Abrir estudo",
  };

  let currentIndex = Number(sheetEl.getAttribute("data-current-index") || 0);
  if (!Number.isFinite(currentIndex) || currentIndex < 0 || currentIndex >= cards.length) {
    currentIndex = 0;
  }
  let activeTypeFilter = "all";
  let visibleIndices = cards.map((_, idx) => idx);

  let activeRigs = [];
  let activeShadows = [];
  let underSheetEl = null;
  let stageEmptyEl = null;
  let turnRafId = 0;
  let reducedMotionTimerId = 0;

  function clamp01(value) {
    return Math.min(1, Math.max(0, value));
  }

  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * clamp01(t)) - 1) / 2;
  }

  function createCubicBezier(x1, y1, x2, y2) {
    const cx = 3 * x1;
    const bx = 3 * (x2 - x1) - cx;
    const ax = 1 - cx - bx;
    const cy = 3 * y1;
    const by = 3 * (y2 - y1) - cy;
    const ay = 1 - cy - by;

    function sampleX(u) {
      return ((ax * u + bx) * u + cx) * u;
    }
    function sampleY(u) {
      return ((ay * u + by) * u + cy) * u;
    }
    function sampleDerivX(u) {
      return (3 * ax * u + 2 * bx) * u + cx;
    }

    return function (t) {
      const target = clamp01(t);
      if (target === 0 || target === 1) return target;
      let u = target;
      for (let i = 0; i < 6; i += 1) {
        const err = sampleX(u) - target;
        if (Math.abs(err) < 1e-5) break;
        const deriv = sampleDerivX(u);
        if (Math.abs(deriv) < 1e-5) break;
        u = clamp01(u - err / deriv);
      }
      return clamp01(sampleY(u));
    };
  }

  // Strictly symmetric organic paper ease: easePaper(1 - u) === 1 - easePaper(u),
  // guaranteeing 100% identical speed and silky deceleration in both next and prev turns.
  const easePaper = createCubicBezier(0.4, 0.0, 0.6, 1.0);

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function sanitizeClassToken(value) {
    return String(value || "").replace(/[^a-z0-9_-]/gi, "");
  }

  function stripDescendantIds(rootNode) {
    rootNode.removeAttribute("id");
    rootNode.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  }

  function fallbackSheetKicker(card) {
    if (card.sheet_kicker) return card.sheet_kicker;
    if (card.tipo === "pregacao") {
      if (card.igreja && card.data_formatada) {
        return card.igreja + " · Pregada em " + card.data_formatada;
      }
      if (card.data_formatada) return "Pregada em " + card.data_formatada;
      if (card.igreja) return card.igreja;
      return "Esboço de púlpito";
    }
    const parts = [];
    if (card.tipo_label) parts.push(card.tipo_label);
    if (card.igreja) parts.push(card.igreja);
    if (card.data_formatada) parts.push(card.data_formatada);
    return parts.join(" · ");
  }

  function fallbackSheetBadge(card) {
    if (card.sheet_badge) return card.sheet_badge;
    if (card.tipo === "pregacao") {
      const parts = [];
      if (card.revisao) parts.push("Revisão " + card.revisao);
      if (Number(card.revisoes_total || 0) > 1) {
        parts.push(card.revisoes_total + " revisões");
      }
      return parts.join(" · ");
    }
    return card.traducao || "";
  }

  function getVisiblePosition(itemIndex) {
    return visibleIndices.indexOf(itemIndex);
  }

  function updatePagerControls() {
    const total = visibleIndices.length;
    const pos = getVisiblePosition(currentIndex);
    const hasPrev = total > 1 && pos > 0;
    const hasNext = total > 1 && pos >= 0 && pos < total - 1;
    const mobileCounter = total > 0 && pos >= 0 ? pos + 1 + "/" + total : "0/0";

    if (stagePrevBtn) {
      stagePrevBtn.disabled = !hasPrev;
      stagePrevBtn.hidden = !hasPrev;
    }
    if (stageNextBtn) {
      stageNextBtn.disabled = !hasNext;
      stageNextBtn.hidden = !hasNext;
    }
    // Keep .desk-edge-nav zones in layout (never hidden/display:none) so .desk-sheet-stack
    // stays dead-centered regardless of first/last item; .is-unavailable disables hover/pointer.
    if (stagePrevZone) {
      stagePrevZone.classList.toggle("is-unavailable", !hasPrev);
    }
    if (stageNextZone) {
      stageNextZone.classList.toggle("is-unavailable", !hasNext);
    }

    if (mobilePrevBtn) mobilePrevBtn.disabled = !hasPrev;
    if (mobileNextBtn) mobileNextBtn.disabled = !hasNext;
    if (mobilePositionEl) mobilePositionEl.textContent = mobileCounter;
  }

  function createSheetContent(card, index) {
    const tipoToken = sanitizeClassToken(card.tipo);
    const article = document.createElement("article");
    article.className = tipoToken
      ? "desk-preview-sheet desk-preview-sheet--" + tipoToken
      : "desk-preview-sheet";
    article.id = "desk-sheet";
    article.setAttribute("data-current-index", String(index));
    article.setAttribute("aria-live", "polite");

    const meta = document.createElement("div");
    meta.className = "desk-sheet-meta";
    const kicker = document.createElement("span");
    kicker.className = "desk-sheet-kicker";
    kicker.textContent = fallbackSheetKicker(card);
    meta.appendChild(kicker);

    const badgeText = fallbackSheetBadge(card);
    if (badgeText) {
      const badge = document.createElement("span");
      badge.className = "desk-sheet-badge";
      badge.textContent = badgeText;
      meta.appendChild(badge);
    }
    article.appendChild(meta);

    const title = document.createElement("h2");
    title.className = "desk-sheet-title";
    title.textContent = card.titulo || "";
    article.appendChild(title);

    const refParts = [];
    if (card.tipo === "estudo_tematico") {
      if (card.tema) refParts.push({ label: "Tema:", value: card.tema });
      if (card.passagem) refParts.push({ label: "Textos bíblicos:", value: card.passagem });
    } else {
      if (card.passagem) refParts.push({ label: "Passagem:", value: card.passagem });
      if (card.tema) refParts.push({ label: "Tema:", value: card.tema });
    }
    if (refParts.length) {
      const ref = document.createElement("p");
      ref.className = "desk-sheet-ref";
      refParts.forEach((part, idx) => {
        if (idx > 0) ref.appendChild(document.createTextNode(" · "));
        const strong = document.createElement("strong");
        strong.textContent = part.label;
        ref.appendChild(strong);
        ref.appendChild(document.createTextNode(" " + part.value));
      });
      article.appendChild(ref);
    }

    if (card.resumo) {
      const summary = document.createElement("p");
      summary.className = "desk-sheet-summary";
      summary.textContent = card.resumo;
      article.appendChild(summary);
    }

    const outlineItems = Array.isArray(card.estrutura) ? card.estrutura.filter(Boolean) : [];
    if (outlineItems.length) {
      const divider = document.createElement("hr");
      divider.className = "desk-sheet-divider";
      article.appendChild(divider);

      const outlineWrap = document.createElement("div");
      outlineWrap.className = "desk-sheet-outline";

      const outlineTitle = document.createElement("h3");
      outlineTitle.textContent =
        card.outline_label || OUTLINE_FALLBACKS[card.tipo] || "Estrutura da leitura";
      outlineWrap.appendChild(outlineTitle);

      const list = document.createElement("ol");
      list.className =
        outlineItems.length >= 5
          ? "desk-sheet-outline-list desk-sheet-outline-list--two-col"
          : "desk-sheet-outline-list";
      outlineItems.forEach((heading) => {
        const li = document.createElement("li");
        li.textContent = heading;
        list.appendChild(li);
      });
      outlineWrap.appendChild(list);
      article.appendChild(outlineWrap);
    }

    const originStudy =
      card.origin_study && card.origin_study.html ? card.origin_study : null;
    const relatedSermons = Array.isArray(card.related_sermons)
      ? card.related_sermons.filter((item) => item && item.html)
      : [];

    if (originStudy || relatedSermons.length) {
      const relatedWrap = document.createElement("div");
      relatedWrap.className = "desk-sheet-related";

      if (originStudy) {
        const label = document.createElement("span");
        label.className = "desk-sheet-related-label";
        label.textContent = "Estudo base";
        relatedWrap.appendChild(label);

        const linksBox = document.createElement("div");
        linksBox.className = "desk-sheet-related-links";
        const originLink = document.createElement("a");
        originLink.className = "desk-sheet-related-link";
        originLink.href = studyPrefix + originStudy.html;
        originLink.appendChild(
          document.createTextNode((originStudy.titulo || "Abrir estudo base") + " ")
        );
        const originArrow = document.createElement("span");
        originArrow.setAttribute("aria-hidden", "true");
        originArrow.textContent = "→";
        originLink.appendChild(originArrow);
        linksBox.appendChild(originLink);
        relatedWrap.appendChild(linksBox);
      } else if (relatedSermons.length) {
        const label = document.createElement("span");
        label.className = "desk-sheet-related-label";
        label.textContent =
          relatedSermons.length === 1 ? "Pregação vinculada" : "Pregações vinculadas";
        relatedWrap.appendChild(label);

        const linksBox = document.createElement("div");
        linksBox.className = "desk-sheet-related-links";
        relatedSermons.forEach((sermon) => {
          const link = document.createElement("a");
          link.className = "desk-sheet-related-link";
          link.href = studyPrefix + sermon.html;
          link.appendChild(document.createTextNode(sermon.titulo || "Pregação"));
          if (sermon.revisao) {
            link.appendChild(document.createTextNode(" "));
            const rev = document.createElement("span");
            rev.className = "desk-sheet-related-rev";
            rev.textContent = sermon.revisao;
            link.appendChild(rev);
          }
          link.appendChild(document.createTextNode(" "));
          const relArrow = document.createElement("span");
          relArrow.setAttribute("aria-hidden", "true");
          relArrow.textContent = "→";
          link.appendChild(relArrow);
          linksBox.appendChild(link);
        });
        relatedWrap.appendChild(linksBox);
      }

      article.appendChild(relatedWrap);
    }

    const actions = document.createElement("div");
    actions.className = "desk-sheet-actions";

    const ctaGroup = document.createElement("div");
    ctaGroup.className = "desk-sheet-cta-group";

    const readLink = document.createElement("a");
    readLink.className = "desk-sheet-primary-btn";
    readLink.href = studyPrefix + (card.html || "");
    const ctaText = card.cta_label || CTA_FALLBACKS[card.tipo] || "Abrir para leitura";
    readLink.appendChild(document.createTextNode(ctaText + " "));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    readLink.appendChild(arrow);
    ctaGroup.appendChild(readLink);

    if (card.pdf) {
      const pdfLink = document.createElement("a");
      pdfLink.className = "desk-sheet-pdf-link";
      const suffix = card.pdf_version ? "?v=" + card.pdf_version : "";
      pdfLink.href = studyPrefix + card.pdf + suffix;
      pdfLink.target = "_blank";
      pdfLink.rel = "noopener noreferrer";
      pdfLink.textContent = "Abrir PDF";
      ctaGroup.appendChild(pdfLink);
    }
    actions.appendChild(ctaGroup);

    article.appendChild(actions);
    return article;
  }

  function clearPageTurn() {
    if (turnRafId) {
      window.cancelAnimationFrame(turnRafId);
      turnRafId = 0;
    }
    if (reducedMotionTimerId) {
      window.clearTimeout(reducedMotionTimerId);
      reducedMotionTimerId = 0;
    }
    activeRigs.forEach((rig) => {
      if (rig && rig.parentNode) rig.parentNode.removeChild(rig);
    });
    activeShadows.forEach((shadow) => {
      if (shadow && shadow.parentNode) shadow.parentNode.removeChild(shadow);
    });
    if (underSheetEl && underSheetEl.parentNode) underSheetEl.parentNode.removeChild(underSheetEl);
    activeRigs = [];
    activeShadows = [];
    underSheetEl = null;

    viewportEl.classList.remove("is-turning");
    viewportEl.style.minHeight = "";
    if (sheetEl) {
      sheetEl.style.visibility = "";
      sheetEl.style.minHeight = "";
      sheetEl.classList.remove("is-reduced-reveal", "is-turning-under");
    }
  }

  function ensureStageEmptyEl() {
    if (stageEmptyEl) return stageEmptyEl;
    const box = document.createElement("div");
    box.className = "desk-stage-empty";
    box.id = "desk-stage-empty";
    box.setAttribute("role", "status");
    box.hidden = true;

    const heading = document.createElement("h3");
    heading.textContent = "Nenhuma leitura correspondente";
    box.appendChild(heading);

    const copy = document.createElement("p");
    copy.textContent =
      "Ajuste os termos da busca ou limpe o filtro ativo para voltar a folhear o acervo.";
    box.appendChild(copy);

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "desk-clear-btn";
    resetBtn.textContent = "Limpar filtros";
    resetBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      activeTypeFilter = "all";
      applyFilters();
      if (searchInput) searchInput.focus();
    });
    box.appendChild(resetBtn);

    viewportEl.appendChild(box);
    stageEmptyEl = box;
    return stageEmptyEl;
  }

  function buildPaperCurlRig(sourceSheet, turnWidth, turnHeight, direction, numSlices) {
    const width = Math.max(240, Math.round(turnWidth));
    const height = Math.max(240, Math.round(turnHeight));

    const sliceLefts = new Array(numSlices + 1);
    const sliceWidths = new Array(numSlices);
    for (let i = 0; i <= numSlices; i += 1) {
      sliceLefts[i] = Math.round((i * width) / numSlices);
    }
    for (let i = 0; i < numSlices; i += 1) {
      sliceWidths[i] = Math.max(1, sliceLefts[i + 1] - sliceLefts[i]);
    }

    const rig = document.createElement("div");
    rig.className = "paper-curl-rig paper-curl-rig--" + direction;
    rig.setAttribute("aria-hidden", "true");
    rig.style.width = width + "px";
    rig.style.height = height + "px";

    const slices = new Array(numSlices);
    const frontSheens = new Array(numSlices);
    const backFaces = new Array(numSlices);
    const backShades = new Array(numSlices);
    const clones = new Array(numSlices);
    let firstFrontFace = null;

    let parentNode = rig;
    for (let i = 0; i < numSlices; i += 1) {
      const slice = document.createElement("div");
      slice.className = "paper-curl-slice";
      slice.style.width = sliceWidths[i] + "px";
      slice.style.transformOrigin = "left center";
      slice.style.left = (i === 0 ? 0 : sliceWidths[i - 1]) + "px";

      const front = document.createElement("div");
      front.className = "paper-curl-face paper-curl-front";
      if (i === 0) {
        front.classList.add("paper-curl-face--edge-left");
        firstFrontFace = front;
      }
      if (i === numSlices - 1) {
        front.classList.add("paper-curl-face--edge-right");
      }

      const clone = sourceSheet.cloneNode(true);
      stripDescendantIds(clone);
      clone.classList.add("paper-curl-clone");
      clone.classList.remove("is-reduced-reveal", "is-turning-under");
      clone.hidden = false;
      clone.style.visibility = "visible";
      clone.style.width = width + "px";
      clone.style.height = height + "px";
      clone.style.minHeight = height + "px";
      clone.style.margin = "0";
      clone.style.left = -sliceLefts[i] + "px";
      front.appendChild(clone);

      const frontSheen = document.createElement("div");
      frontSheen.className = "paper-curl-front-sheen";
      frontSheen.style.zIndex = "5";
      front.appendChild(frontSheen);

      const back = document.createElement("div");
      back.className = "paper-curl-face paper-curl-back";
      if (i === 0) back.classList.add("paper-curl-face--edge-left");
      if (i === numSlices - 1) back.classList.add("paper-curl-face--edge-right");

      const backShade = document.createElement("div");
      backShade.className = "paper-curl-back-shade";
      backShade.style.zIndex = "5";
      back.appendChild(backShade);

      slice.appendChild(front);
      slice.appendChild(back);
      parentNode.appendChild(slice);

      slices[i] = slice;
      frontSheens[i] = frontSheen;
      backFaces[i] = back;
      backShades[i] = backShade;
      clones[i] = clone;
      parentNode = slice;
    }

    const castShadow = document.createElement("div");
    castShadow.className = "paper-curl-cast-shadow";
    castShadow.setAttribute("aria-hidden", "true");

    return {
      rig,
      slices,
      sliceLefts,
      sliceWidths,
      frontSheens,
      backFaces,
      backShades,
      clones,
      firstFrontFace,
      castShadow,
      width,
      height,
      numSlices,
    };
  }

  function startPaperCurl(
    previousSheet,
    nextSheet,
    prevRect,
    nextRect,
    direction,
    isMobile,
    leafSheets
  ) {
    const numSlices = isMobile ? MOBILE_NUM_SLICES : DESKTOP_NUM_SLICES;
    const leafDuration = isMobile ? MOBILE_TURN_DURATION_MS : DESKTOP_TURN_DURATION_MS;
    const staggerMs = isMobile ? MOBILE_LEAF_STAGGER_MS : DESKTOP_LEAF_STAGGER_MS;
    const sheets =
      Array.isArray(leafSheets) && leafSheets.length
        ? leafSheets
        : [direction === "next" ? previousSheet : nextSheet];
    const leafCount = sheets.length;

    const stageWidth = Math.max(
      240,
      Math.round(Math.max(prevRect.width || 0, nextRect.width || 0))
    );
    const stageHeight = Math.max(
      240,
      Math.round(Math.max(prevRect.height || 0, nextRect.height || 0))
    );

    // Lock both outgoing and incoming folios to identical height during the turn so actions/buttons never stack.
    viewportEl.style.minHeight = stageHeight + "px";
    nextSheet.style.minHeight = stageHeight + "px";
    viewportEl.classList.add("is-turning");
    viewportEl.setAttribute("data-last-turn", direction);

    if (direction === "prev") {
      // Keep the outgoing sheet visibly resting on the desk while incoming folios sweep back from the left spine.
      const underClone = previousSheet.cloneNode(true);
      stripDescendantIds(underClone);
      underClone.classList.add("paper-curl-under-sheet");
      underClone.setAttribute("aria-hidden", "true");
      underClone.hidden = false;
      underClone.style.position = "absolute";
      underClone.style.top = "0";
      underClone.style.left = "0";
      underClone.style.zIndex = "2";
      underClone.style.pointerEvents = "none";
      underClone.style.width = stageWidth + "px";
      underClone.style.height = stageHeight + "px";
      underClone.style.minHeight = stageHeight + "px";
      underClone.style.margin = "0";
      nextSheet.style.visibility = "hidden";
      viewportEl.appendChild(underClone);
      underSheetEl = underClone;
    } else {
      nextSheet.classList.add("is-turning-under");
    }

    // Measure available left breathing room inside .desk-stage so only the extreme left overflow
    // feathers softly before hitting overflow-x: clip, preserving full rich silkiness across the curl.
    const viewportLeft = viewportEl.getBoundingClientRect().left;
    const stageLeft = stageEl ? stageEl.getBoundingClientRect().left : 0;
    const rawMarginRoom = Math.max(0, viewportLeft - stageLeft);
    const leftMarginRoom = isMobile
      ? Math.max(18, Math.min(84, rawMarginRoom + 14))
      : Math.max(56, Math.min(240, rawMarginRoom));
    const fadeStartX = -leftMarginRoom * (isMobile ? 0.35 : 0.58);
    const fadeEndX = -leftMarginRoom * 0.98;

    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const shadowRgb = isDark ? "4, 7, 5" : "44, 34, 22";
    const sheenRgb = isDark ? "232, 224, 206" : "255, 252, 244";
    const shadowScale = leafCount > 1 ? 1 / Math.sqrt(leafCount) : 1;

    const leaves = sheets.map((sourceSheet, k) => {
      const built = buildPaperCurlRig(sourceSheet, stageWidth, stageHeight, direction, numSlices);
      // Layer rigs and shadows cleanly so each leaf casts its shadow onto the sheet directly beneath it.
      const rigZ = direction === "next" ? 10 + (leafCount - k) * 2 : 10 + k * 2;
      built.rig.style.zIndex = String(rigZ);
      built.castShadow.style.zIndex = String(rigZ - 1);
      built.castShadow.style.width = built.width + "px";
      built.castShadow.style.height = stageHeight + "px";

      if (built.firstFrontFace) {
        const faceLeftOffset = parseFloat(window.getComputedStyle(built.firstFrontFace).left) || 0;
        if (faceLeftOffset !== 0) {
          for (let i = 0; i < numSlices; i += 1) {
            built.clones[i].style.left = -(built.sliceLefts[i] + faceLeftOffset) + "px";
          }
        }
      }

      viewportEl.appendChild(built.castShadow);
      viewportEl.appendChild(built.rig);
      activeShadows.push(built.castShadow);
      activeRigs.push(built.rig);
      return built;
    });

    const edgeDegs = new Array(numSlices + 1);
    const frontColors = new Array(numSlices + 1);
    const backColors = new Array(numSlices + 1);

    function worldAngleAt(s, t) {
      if (direction === "next") {
        const u = clamp01(t * (1 + PHASE_LEAD) - (1 - s) * PHASE_LEAD);
        return -MAX_TURN_DEG * easePaper(u);
      }
      const u = clamp01(t * (1 + PHASE_LEAD) - s * PHASE_LEAD);
      return -MAX_TURN_DEG * (1 - easePaper(u));
    }

    function applyLeafFrame(leaf, t, isStarted, isFinished) {
      const {
        rig,
        slices,
        sliceWidths,
        frontSheens,
        backFaces,
        backShades,
        castShadow,
        width,
      } = leaf;

      if (direction === "prev" && !isStarted) {
        rig.style.opacity = "0";
        castShadow.style.opacity = "0";
        return;
      }
      if (direction === "next" && isFinished) {
        rig.style.opacity = "0";
        castShadow.style.opacity = "0";
        return;
      }

      const sinT = Math.sin(Math.PI * t);

      for (let b = 0; b <= numSlices; b += 1) {
        const sEdge = b / numSlices;
        const deg = worldAngleAt(sEdge, t);
        edgeDegs[b] = deg;
        const absDeg = Math.abs(deg);

        const liftRamp = clamp01(absDeg / 18);
        const specular = liftRamp * Math.exp(-Math.pow((absDeg - 28) / 22, 2));
        const grazing = Math.pow(clamp01((absDeg - 44) / 46), 1.4);
        const spineCrease = sEdge < 0.14 ? (1 - sEdge / 0.14) * sinT : 0;
        const netFront =
          specular * (isDark ? 0.1 : 0.22) -
          grazing * (isDark ? 0.34 : 0.15) -
          spineCrease * (isDark ? 0.12 : 0.05);

        if (netFront >= 0) {
          frontColors[b] = "rgba(" + sheenRgb + ", " + netFront.toFixed(4) + ")";
        } else {
          frontColors[b] = "rgba(" + shadowRgb + ", " + (-netFront).toFixed(4) + ")";
        }

        const versoVis = clamp01((absDeg - 82) / 14);
        const rim = versoVis * Math.exp(-Math.pow((absDeg - 104) / 18, 2));
        const concave = versoVis * Math.sin(clamp01((absDeg - 94) / 82) * Math.PI);
        const flatDepth = versoVis * clamp01((absDeg - 130) / 46);
        const netBack =
          rim * (isDark ? 0.11 : 0.18) -
          concave * (isDark ? 0.24 : 0.12) -
          flatDepth * (isDark ? 0.08 : 0.035);

        if (netBack >= 0) {
          backColors[b] = "rgba(" + sheenRgb + ", " + netBack.toFixed(4) + ")";
        } else {
          backColors[b] = "rgba(" + shadowRgb + ", " + (-netBack).toFixed(4) + ")";
        }
      }

      let prevMidDeg = 0;
      let xPos = 0;
      let maxX = 0;

      for (let i = 0; i < numSlices; i += 1) {
        const midDeg = 0.5 * (edgeDegs[i] + edgeDegs[i + 1]);
        const segDeg = i === 0 ? midDeg : midDeg - prevMidDeg;
        prevMidDeg = midDeg;
        slices[i].style.transform = "rotateY(" + segDeg.toFixed(3) + "deg)";

        const rad = (midDeg * Math.PI) / 180;
        const dx = sliceWidths[i] * Math.cos(rad);
        const midX = xPos + dx * 0.5;
        xPos += dx;
        if (xPos > maxX) maxX = xPos;

        const absMid = Math.abs(midDeg);
        if (absMid <= 96) {
          frontSheens[i].style.opacity = "1";
          frontSheens[i].style.background =
            "linear-gradient(90deg, " + frontColors[i] + " 0%, " + frontColors[i + 1] + " 100%)";
        } else {
          frontSheens[i].style.opacity = "0";
        }

        if (absMid >= 82) {
          let backEdgeFade = 1;
          if (midX < fadeStartX) {
            backEdgeFade = 1 - easeInOutSine(clamp01((fadeStartX - midX) / (fadeStartX - fadeEndX)));
          }
          backFaces[i].style.opacity = backEdgeFade.toFixed(3);
          backShades[i].style.opacity = "1";
          backShades[i].style.background =
            "linear-gradient(270deg, " + backColors[i] + " 0%, " + backColors[i + 1] + " 100%)";
        } else {
          backFaces[i].style.opacity = "1";
          backShades[i].style.opacity = "0";
        }
      }

      rig.style.transform = "translate3d(0, 0, 2px)";

      const FADE_TAIL = 0.14;
      let rigOpacity = 1;
      if (direction === "next") {
        rigOpacity = t <= 1 - FADE_TAIL ? 1 : 1 - easeInOutSine((t - (1 - FADE_TAIL)) / FADE_TAIL);
      } else {
        rigOpacity = t < FADE_TAIL ? easeInOutSine(t / FADE_TAIL) : 1;
      }
      rig.style.opacity = rigOpacity.toFixed(3);

      const foldPct = clamp01(maxX / width) * 100;
      const creaseAlpha = sinT * shadowScale * (isDark ? 0.42 : 0.18);
      const underAlpha = sinT * shadowScale * (isDark ? 0.16 : 0.065);
      const featherAlpha = sinT * shadowScale * (isDark ? 0.15 : 0.06);

      const leftStop = Math.max(0, foldPct - 14);
      const midRightStop = Math.min(100, foldPct + 6);
      const farRightStop = Math.min(100, foldPct + 19);

      castShadow.style.opacity = sinT > 0.004 ? "1" : "0";
      castShadow.style.background =
        "linear-gradient(90deg, " +
        "rgba(" + shadowRgb + ", " + (underAlpha * 0.45).toFixed(3) + ") 0%, " +
        "rgba(" + shadowRgb + ", " + underAlpha.toFixed(3) + ") " + leftStop.toFixed(2) + "%, " +
        "rgba(" + shadowRgb + ", " + creaseAlpha.toFixed(3) + ") " + foldPct.toFixed(2) + "%, " +
        "rgba(" + shadowRgb + ", " + featherAlpha.toFixed(3) + ") " + midRightStop.toFixed(2) + "%, " +
        "rgba(" + shadowRgb + ", 0) " + farRightStop.toFixed(2) + "%)";
    }

    const totalDuration = (leafCount - 1) * staggerMs + leafDuration;
    const startTime = performance.now();

    function applyAll(elapsed) {
      for (let k = 0; k < leafCount; k += 1) {
        const localElapsed = elapsed - k * staggerMs;
        const isStarted = localElapsed >= 0;
        const isFinished = localElapsed >= leafDuration;
        const localT = clamp01(localElapsed / leafDuration);
        applyLeafFrame(leaves[k], localT, isStarted, isFinished);
      }
    }

    applyAll(0);

    function step(now) {
      const elapsed = Math.max(0, now - startTime);
      applyAll(elapsed);
      if (elapsed < totalDuration) {
        turnRafId = window.requestAnimationFrame(step);
      } else {
        clearPageTurn();
      }
    }

    turnRafId = window.requestAnimationFrame(step);
  }

  function startReducedMotionReveal(nextSheet, direction) {
    viewportEl.setAttribute("data-last-turn", direction);
    nextSheet.classList.add("is-reduced-reveal");
    reducedMotionTimerId = window.setTimeout(() => {
      if (sheetEl === nextSheet) {
        nextSheet.classList.remove("is-reduced-reveal");
      }
      reducedMotionTimerId = 0;
    }, REDUCED_REVEAL_MS + 30);
  }

  function updateSidebarSelection(nextIndex) {
    items.forEach((item) => {
      const idx = Number(item.getAttribute("data-item-index"));
      const isSelected = idx === nextIndex;
      item.classList.toggle("is-selected", isSelected);
      const trigger = item.querySelector(".desk-trigger");
      if (trigger) {
        trigger.setAttribute("aria-selected", isSelected ? "true" : "false");
      }
    });
  }

  function isMobileSheetOpen() {
    return desk.classList.contains("is-mobile-sheet-open");
  }

  function openMobileSheet() {
    if (!mobileDeskMq.matches) return;
    desk.classList.add("is-mobile-sheet-open");
    document.documentElement.classList.add("desk-mobile-open");
    if (stageEl) {
      stageEl.scrollTop = 0;
    }
    if (mobileBackBtn) {
      window.requestAnimationFrame(() => {
        mobileBackBtn.focus({ preventScroll: true });
      });
    } else if (stageEl) {
      stageEl.setAttribute("tabindex", "-1");
      stageEl.focus({ preventScroll: true });
    }
  }

  function closeMobileSheet(options) {
    const opts = options || {};
    if (!isMobileSheetOpen() && !document.documentElement.classList.contains("desk-mobile-open")) {
      return;
    }
    clearPageTurn();
    desk.classList.remove("is-mobile-sheet-open");
    document.documentElement.classList.remove("desk-mobile-open");
    if (opts.restoreFocus) {
      const selectedItem = items.find(
        (item) => Number(item.getAttribute("data-item-index")) === currentIndex && !item.hidden
      );
      const trigger = selectedItem ? selectedItem.querySelector(".desk-trigger") : null;
      if (trigger) {
        trigger.focus();
      }
    }
  }

  function syncHash(card) {
    if (!card || !card.id || !window.history || !window.history.replaceState) return;
    const nextHash = "#" + encodeURIComponent(card.id);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + nextHash);
    }
  }

  function buildCurlLeafSheets(previousSheet, nextSheet, prevPos, nextPos, direction) {
    if (prevPos < 0 || nextPos < 0) {
      return [direction === "next" ? previousSheet : nextSheet];
    }
    const rawSteps = Math.abs(nextPos - prevPos);
    const leafCount = Math.min(MAX_MULTI_LEAVES, Math.max(1, rawSteps));
    if (leafCount === 1) {
      return [direction === "next" ? previousSheet : nextSheet];
    }

    const sheets = [];
    if (direction === "next") {
      sheets.push(previousSheet);
      for (let k = 1; k < leafCount; k += 1) {
        const visPos =
          rawSteps <= MAX_MULTI_LEAVES
            ? prevPos + k
            : Math.round(prevPos + (nextPos - prevPos) * (k / leafCount));
        const itemIdx = visibleIndices[visPos];
        sheets.push(createSheetContent(cards[itemIdx], itemIdx));
      }
    } else {
      for (let k = 0; k < leafCount - 1; k += 1) {
        const visPos =
          rawSteps <= MAX_MULTI_LEAVES
            ? prevPos - (k + 1)
            : Math.round(prevPos + (nextPos - prevPos) * ((k + 1) / leafCount));
        const itemIdx = visibleIndices[visPos];
        sheets.push(createSheetContent(cards[itemIdx], itemIdx));
      }
      sheets.push(nextSheet);
    }
    return sheets;
  }

  function selectItem(nextIndex, options) {
    const opts = options || {};
    if (nextIndex < 0 || nextIndex >= cards.length) return;

    const isSame = nextIndex === currentIndex;
    if (isSame && !opts.force) {
      if (opts.openMobile && mobileDeskMq.matches) {
        openMobileSheet();
      }
      return;
    }

    const prevPos = getVisiblePosition(currentIndex);
    const nextPos = getVisiblePosition(nextIndex);
    const direction =
      opts.direction ||
      (prevPos >= 0 && nextPos >= 0
        ? nextPos >= prevPos
          ? "next"
          : "prev"
        : nextIndex >= currentIndex
          ? "next"
          : "prev");

    const card = cards[nextIndex];
    const shouldAnimate = !opts.skipAnimation && !isSame;

    clearPageTurn();

    const previousSheet = sheetEl;
    const prevRect = shouldAnimate ? previousSheet.getBoundingClientRect() : null;
    const nextSheet = createSheetContent(card, nextIndex);

    sheetEl.replaceWith(nextSheet);
    sheetEl = nextSheet;
    currentIndex = nextIndex;
    updateSidebarSelection(nextIndex);
    updatePagerControls();

    if (opts.updateHash !== false) {
      syncHash(card);
    }

    if (opts.openMobile && mobileDeskMq.matches) {
      openMobileSheet();
    }

    if (!shouldAnimate) return;

    if (reducedMotionMq.matches) {
      startReducedMotionReveal(nextSheet, direction);
    } else {
      const nextRect = nextSheet.getBoundingClientRect();
      const leafSheets = buildCurlLeafSheets(previousSheet, nextSheet, prevPos, nextPos, direction);
      startPaperCurl(
        previousSheet,
        nextSheet,
        prevRect,
        nextRect,
        direction,
        mobileDeskMq.matches,
        leafSheets
      );
    }
  }

  function stepVisible(delta, options) {
    if (visibleIndices.length <= 1) return;
    const pos = getVisiblePosition(currentIndex);
    if (pos < 0) {
      selectItem(visibleIndices[0], { skipAnimation: true });
      return;
    }
    const targetPos = pos + delta;
    if (targetPos < 0 || targetPos >= visibleIndices.length) return;
    const targetIndex = visibleIndices[targetPos];
    selectItem(targetIndex, {
      direction: delta > 0 ? "next" : "prev",
      openMobile: Boolean(options && options.openMobile),
    });
    if (options && options.scrollSidebar) {
      const targetItem = items.find(
        (item) => Number(item.getAttribute("data-item-index")) === targetIndex
      );
      if (targetItem && !mobileDeskMq.matches) {
        targetItem.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  function formatCountLabel(visibleCount, totalCount, isFiltered) {
    if (!isFiltered) {
      if (totalCount === 0) return "Nenhuma leitura disponível";
      if (totalCount === 1) return "1 leitura disponível";
      return totalCount + " leituras disponíveis";
    }
    return visibleCount + " de " + totalCount + (totalCount === 1 ? " leitura" : " leituras");
  }

  function applyFilters() {
    const rawQuery = searchInput ? searchInput.value : "";
    const needle = normalizeText(rawQuery);
    const isFiltered = Boolean(needle) || activeTypeFilter !== "all";

    if (searchInputClearBtn) {
      searchInputClearBtn.hidden = !rawQuery.trim();
    }

    filterButtons.forEach((btn) => {
      const btnType = btn.getAttribute("data-filter-type") || "all";
      const isActive = btnType === activeTypeFilter;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.classList.toggle("is-active", isActive);
    });

    const nextVisible = [];
    let currentStillVisible = false;

    items.forEach((item) => {
      const idx = Number(item.getAttribute("data-item-index"));
      const card = cards[idx];
      if (!card) return;

      const typeMatches = activeTypeFilter === "all" || card.tipo === activeTypeFilter;
      let textMatches = true;
      if (needle) {
        // Strictly match title and biblical passage only (accent-insensitive, case-insensitive).
        const haystack = normalizeText([card.titulo, card.passagem].join(" "));
        textMatches = haystack.includes(needle);
      }

      const matches = typeMatches && textMatches;
      item.hidden = !matches;
      if (matches) {
        nextVisible.push(idx);
        if (idx === currentIndex) currentStillVisible = true;
      }
    });

    visibleIndices = nextVisible;
    const isEmpty = visibleIndices.length === 0;

    listEl.hidden = isEmpty;
    desk.classList.toggle("is-search-empty", isEmpty);

    if (searchEmpty) {
      searchEmpty.hidden = !isEmpty;
    }
    if (stageEl) {
      stageEl.classList.toggle("is-empty", isEmpty);
    }
    if (isEmpty) {
      closeMobileSheet({ restoreFocus: false });
      clearPageTurn();
      if (sheetEl) sheetEl.hidden = true;
      ensureStageEmptyEl().hidden = false;
    } else {
      if (stageEmptyEl) stageEmptyEl.hidden = true;
      if (sheetEl) sheetEl.hidden = false;
    }
    if (countEl) {
      countEl.textContent = formatCountLabel(visibleIndices.length, cards.length, isFiltered);
    }

    if (!isEmpty && !currentStillVisible) {
      selectItem(visibleIndices[0], { skipAnimation: true, updateHash: false });
    } else {
      updatePagerControls();
    }
  }

  listEl.addEventListener("click", (event) => {
    const trigger = event.target.closest(".desk-trigger");
    if (!trigger) return;
    const nextIndex = Number(trigger.getAttribute("data-item-index"));
    if (!Number.isFinite(nextIndex)) return;
    if (mobileDeskMq.matches) {
      selectItem(nextIndex, { skipAnimation: true, openMobile: true });
    } else {
      selectItem(nextIndex);
    }
  });

  listEl.addEventListener("keydown", (event) => {
    const key = event.key;
    if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "Home" && key !== "End") return;
    const visibleTriggers = items
      .filter((item) => !item.hidden)
      .map((item) => item.querySelector(".desk-trigger"))
      .filter(Boolean);
    if (!visibleTriggers.length) return;

    event.preventDefault();
    const focusedPos = visibleTriggers.indexOf(document.activeElement);
    const currentPos = visibleTriggers.findIndex(
      (btn) => Number(btn.getAttribute("data-item-index")) === currentIndex
    );
    const basePos = focusedPos >= 0 ? focusedPos : Math.max(0, currentPos);

    let targetPos = basePos;
    if (key === "ArrowDown") {
      targetPos = (basePos + 1) % visibleTriggers.length;
    } else if (key === "ArrowUp") {
      targetPos = (basePos - 1 + visibleTriggers.length) % visibleTriggers.length;
    } else if (key === "Home") {
      targetPos = 0;
    } else if (key === "End") {
      targetPos = visibleTriggers.length - 1;
    }

    const nextTrigger = visibleTriggers[targetPos];
    nextTrigger.focus();
    const nextIndex = Number(nextTrigger.getAttribute("data-item-index"));
    if (!mobileDeskMq.matches) {
      selectItem(nextIndex);
    }
  });

  if (stagePrevBtn) {
    stagePrevBtn.addEventListener("click", () => {
      if (!stagePrevBtn.disabled) {
        stepVisible(-1, { scrollSidebar: true });
      }
    });
  }
  if (stagePrevZone && stagePrevBtn) {
    stagePrevZone.addEventListener("click", (event) => {
      if (event.target === stagePrevZone && !stagePrevBtn.disabled) {
        stepVisible(-1, { scrollSidebar: true });
      }
    });
  }

  if (stageNextBtn) {
    stageNextBtn.addEventListener("click", () => {
      if (!stageNextBtn.disabled) {
        stepVisible(1, { scrollSidebar: true });
      }
    });
  }
  if (stageNextZone && stageNextBtn) {
    stageNextZone.addEventListener("click", (event) => {
      if (event.target === stageNextZone && !stageNextBtn.disabled) {
        stepVisible(1, { scrollSidebar: true });
      }
    });
  }

  if (mobilePrevBtn) {
    mobilePrevBtn.addEventListener("click", () => {
      stepVisible(-1);
    });
  }

  if (mobileNextBtn) {
    mobileNextBtn.addEventListener("click", () => {
      stepVisible(1);
    });
  }

  if (mobileBackBtn) {
    mobileBackBtn.addEventListener("click", () => {
      closeMobileSheet({ restoreFocus: true });
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextType = btn.getAttribute("data-filter-type") || "all";
      if (nextType === activeTypeFilter) return;
      activeTypeFilter = nextType;
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      applyFilters();
    });
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && searchInput.value) {
        event.preventDefault();
        searchInput.value = "";
        applyFilters();
      }
    });
  }

  if (searchInputClearBtn && searchInput) {
    searchInputClearBtn.addEventListener("click", () => {
      searchInput.value = "";
      applyFilters();
      searchInput.focus();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      activeTypeFilter = "all";
      applyFilters();
      if (searchInput) searchInput.focus();
    });
  }

  const handleDocumentKeydown = (event) => {
    if (event.key === "Escape" && isMobileSheetOpen()) {
      event.preventDefault();
      closeMobileSheet({ restoreFocus: true });
      return;
    }

    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const target = event.target;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }

    if (mobileDeskMq.matches && !isMobileSheetOpen()) return;

    event.preventDefault();
    stepVisible(event.key === "ArrowRight" ? 1 : -1, { scrollSidebar: true });
  };
  document.addEventListener("keydown", handleDocumentKeydown);

  // Natural horizontal swipe on mobile Paper Sheet (threshold > 56px, vertical tolerance).
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let touchActive = false;

  viewportEl.addEventListener(
    "touchstart",
    (event) => {
      if (!mobileDeskMq.matches || !isMobileSheetOpen() || event.touches.length !== 1) {
        touchActive = false;
        return;
      }
      const touch = event.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchStartTime = performance.now();
      touchActive = true;
    },
    { passive: true }
  );

  viewportEl.addEventListener(
    "touchend",
    (event) => {
      if (!touchActive || !mobileDeskMq.matches || !isMobileSheetOpen()) return;
      touchActive = false;
      const touch = event.changedTouches && event.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      const elapsed = performance.now() - touchStartTime;

      if (elapsed > 650) return;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        // Swiping left moves forward to next reading; swiping right moves back to previous reading.
        stepVisible(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  viewportEl.addEventListener(
    "touchcancel",
    () => {
      touchActive = false;
    },
    { passive: true }
  );

  const handleViewportChange = () => {
    clearPageTurn();
    if (!mobileDeskMq.matches) {
      closeMobileSheet({ restoreFocus: false });
    }
  };
  if (typeof mobileDeskMq.addEventListener === "function") {
    mobileDeskMq.addEventListener("change", handleViewportChange);
  } else if (typeof mobileDeskMq.addListener === "function") {
    mobileDeskMq.addListener(handleViewportChange);
  }

  // Restore optional ?tipo= filter or #id selection cleanly without pushing history.
  try {
    const params = new URLSearchParams(window.location.search);
    const paramType = params.get("tipo");
    if (
      paramType &&
      filterButtons.some((btn) => btn.getAttribute("data-filter-type") === paramType)
    ) {
      activeTypeFilter = paramType;
    }
  } catch {
    // Ignore malformed query string
  }

  let initialHashIndex = -1;
  if (window.location.hash && window.location.hash.length > 1) {
    try {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      initialHashIndex = cards.findIndex((card) => card.id === targetId);
    } catch {
      initialHashIndex = -1;
    }
  }

  applyFilters();
  if (initialHashIndex >= 0 && visibleIndices.includes(initialHashIndex) && initialHashIndex !== currentIndex) {
    selectItem(initialHashIndex, { skipAnimation: true, updateHash: false });
  } else {
    updatePagerControls();
  }

  activeDeskTeardown = () => {
    clearPageTurn();
    closeMobileSheet({ restoreFocus: false });
    document.removeEventListener("keydown", handleDocumentKeydown);
    if (typeof mobileDeskMq.removeEventListener === "function") {
      mobileDeskMq.removeEventListener("change", handleViewportChange);
    } else if (typeof mobileDeskMq.removeListener === "function") {
      mobileDeskMq.removeListener(handleViewportChange);
    }
  };
  }

  mountReadingDesk();

  /* =========================================================
     CONTINUOUS PHYSICAL BOOK-VOLUME SWAP (ZERO-BLINK CONVEYOR)
     ========================================================= */
  const sectionNav = document.querySelector(".desk-section-nav");
  if (!sectionNav || !document.querySelector(".reading-desk")) return;

  const DESK_VOLUMES = [
    {
      scope: "all",
      slug: "todas.html",
      kicker: "Acervo completo",
      title: "Todo o acervo",
      sub: "Visão integrada de todos os estudos, devocionais e pregações.",
    },
    {
      scope: "devocional",
      slug: "devocionais.html",
      kicker: "Seção I",
      title: "Devocionais",
      sub: "Meditações breves para leitura diária e autoexame.",
    },
    {
      scope: "estudo_exegetico",
      slug: "estudos-expositivos.html",
      kicker: "Seção II",
      title: "Estudos expositivos",
      sub: "Exposição histórico-gramatical de perícopes contínuas.",
    },
    {
      scope: "estudo_tematico",
      slug: "estudos-tematicos.html",
      kicker: "Seção III",
      title: "Estudos temáticos",
      sub: "Temas bíblicos investigados através de todo o cânon.",
    },
    {
      scope: "pregacao",
      slug: "pregacoes.html",
      kicker: "Seção IV",
      title: "Pregações",
      sub: "Esboços e manuscritos de púlpito com revisões.",
    },
  ];

  const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pageCache = new Map();
  let activeSwapAnims = [];
  let activeCascadeEl = null;
  let swapSequence = 0;

  // Seed cache with current page HTML for instant return visits.
  try {
    pageCache.set(window.location.href.split("#")[0], document.documentElement.outerHTML);
  } catch {
    // Ignore cache seed error
  }

  function resolveScopeIndex(scope) {
    return DESK_VOLUMES.findIndex((vol) => vol.scope === scope);
  }

  function resolveLinkIndex(linkEl, fallbackIndex) {
    const href = (linkEl.getAttribute("href") || "").split(/[?#]/)[0];
    const bySlug = DESK_VOLUMES.findIndex((vol) => href.endsWith(vol.slug));
    if (bySlug >= 0) return bySlug;
    return fallbackIndex >= 0 && fallbackIndex < DESK_VOLUMES.length ? fallbackIndex : -1;
  }

  function cancelVolumeAnimations() {
    activeSwapAnims.forEach((anim) => {
      try {
        anim.cancel();
      } catch {
        // Ignore already finished animation
      }
    });
    activeSwapAnims = [];
    if (activeCascadeEl && activeCascadeEl.parentNode) {
      activeCascadeEl.parentNode.removeChild(activeCascadeEl);
    }
    activeCascadeEl = null;
  }

  function animateIndicatorFlip(targetLink, animate) {
    const navLinks = Array.from(sectionNav.querySelectorAll(".desk-section-link"));
    const prevIndicator = sectionNav.querySelector(".desk-section-indicator");
    const prevRect = prevIndicator ? prevIndicator.getBoundingClientRect() : null;

    navLinks.forEach((link) => {
      const isTarget = link === targetLink;
      link.classList.toggle("is-active", isTarget);
      if (isTarget) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    let indicator = prevIndicator;
    if (!indicator) {
      indicator = document.createElement("span");
      indicator.className = "desk-section-indicator";
      indicator.setAttribute("aria-hidden", "true");
    }
    targetLink.appendChild(indicator);

    if (!animate || !prevRect || prevRect.width <= 0 || typeof indicator.animate !== "function") {
      return;
    }

    const nextRect = indicator.getBoundingClientRect();
    if (nextRect.width <= 0) return;

    const dx = prevRect.left - nextRect.left;
    const sx = prevRect.width / nextRect.width;
    const anim = indicator.animate(
      [
        { transformOrigin: "left center", transform: "translateX(" + dx.toFixed(2) + "px) scaleX(" + sx.toFixed(4) + ")" },
        { transformOrigin: "left center", transform: "translateX(0px) scaleX(1)" },
      ],
      {
        duration: 940,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "none",
      }
    );
    activeSwapAnims.push(anim);
  }

  function stripIds(node) {
    if (node.removeAttribute) node.removeAttribute("id");
    node.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    return node;
  }

  async function fetchCatalogDocument(targetUrl) {
    const cleanUrl = targetUrl.split("#")[0];
    if (pageCache.has(cleanUrl)) {
      return new DOMParser().parseFromString(pageCache.get(cleanUrl), "text/html");
    }
    const response = await window.fetch(cleanUrl, { credentials: "same-origin" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const html = await response.text();
    pageCache.set(cleanUrl, html);
    return new DOMParser().parseFromString(html, "text/html");
  }

  async function performVolumeSwap(targetUrl, targetLink, options) {
    const opts = options || {};
    const mySeq = ++swapSequence;
    const currentDesk = document.querySelector(".reading-desk");
    if (!currentDesk) {
      window.location.href = targetUrl;
      return;
    }

    const navLinks = Array.from(sectionNav.querySelectorAll(".desk-section-link"));
    const fromScope = currentDesk.getAttribute("data-catalog-scope") || "";
    const fromIdx = resolveScopeIndex(fromScope);
    const linkIdx = navLinks.indexOf(targetLink);
    const toIdx = targetLink ? resolveLinkIndex(targetLink, linkIdx) : -1;

    let parsedDoc;
    try {
      parsedDoc = await fetchCatalogDocument(targetUrl);
    } catch {
      window.location.href = targetUrl;
      return;
    }

    // Ignore stale response if user clicked another tab while fetching.
    if (mySeq !== swapSequence) return;

    const incomingMain = parsedDoc.querySelector("main.reading-desk");
    if (!incomingMain) {
      window.location.href = targetUrl;
      return;
    }

    cancelVolumeAnimations();

    // Snapshot the LIVE outgoing book position & DOM right before swapping <main>.
    const currentStage = document.getElementById("desk-stage");
    const currentStack = currentDesk.querySelector(".desk-sheet-stack");
    const currentStageRect = currentStage ? currentStage.getBoundingClientRect() : null;
    const currentStackRect = currentStack ? currentStack.getBoundingClientRect() : null;
    const outgoingClone = currentStack ? stripIds(currentStack.cloneNode(true)) : null;

    // Resolve indices accurately from incoming scope if needed.
    const incomingScope = incomingMain.getAttribute("data-catalog-scope") || "";
    const resolvedToIdx = toIdx >= 0 ? toIdx : resolveScopeIndex(incomingScope);
    const steps =
      fromIdx >= 0 && resolvedToIdx >= 0 ? Math.abs(resolvedToIdx - fromIdx) : 1;
    const dir = resolvedToIdx >= fromIdx ? "up" : "down";
    const shouldAnimate =
      !reducedMotionMq.matches &&
      steps >= 1 &&
      Boolean(currentStageRect && currentStackRect && outgoingClone) &&
      typeof Element.prototype.animate === "function";

    // Update topbar chrome (breadcrumb, count, active tab + FLIP indicator) with ZERO reload.
    const nextCrumb = parsedDoc.querySelector(".desk-crumb-current");
    const currCrumb = document.querySelector(".desk-crumb-current");
    if (nextCrumb && currCrumb) {
      currCrumb.textContent = nextCrumb.textContent;
    }
    const nextCount = parsedDoc.getElementById("desk-count");
    const currCount = document.getElementById("desk-count");
    if (nextCount && currCount) {
      currCount.textContent = nextCount.textContent;
    }

    const activeTargetLink =
      targetLink ||
      navLinks.find((link, i) => resolveLinkIndex(link, i) === resolvedToIdx) ||
      null;
    if (activeTargetLink) {
      animateIndicatorFlip(activeTargetLink, shouldAnimate);
    }

    document.title = parsedDoc.title || document.title;
    if (parsedDoc.body && parsedDoc.body.className) {
      document.body.className = parsedDoc.body.className;
    }

    // Swap <main> cleanly and mount the live Reading Desk controller immediately.
    const adoptedMain = document.importNode(incomingMain, true);
    currentDesk.replaceWith(adoptedMain);
    mountReadingDesk();

    if (opts.pushHistory !== false) {
      try {
        window.history.pushState({ deskUrl: targetUrl }, "", targetUrl);
      } catch {
        // Ignore history push errors on restricted origins
      }
    }

    if (!shouldAnimate) return;

    const newStage = document.getElementById("desk-stage");
    const newStack = adoptedMain.querySelector(".desk-sheet-stack");
    const newSidebar = adoptedMain.querySelector(".desk-sidebar");
    if (!newStage || !newStack) return;

    const newStageRect = newStage.getBoundingClientRect();
    const newStackRect = newStack.getBoundingClientRect();
    const sign = dir === "up" ? -1 : 1; // up = outgoing goes -Y (up), incoming rises from +Y (below)
    const travel = Math.round(
      Math.max(newStageRect.height, currentStackRect.height, newStackRect.height) + 72
    );

    // Subtle synchronized glide on the left sidebar list.
    if (newSidebar && window.innerWidth >= 900) {
      const sideAnim = newSidebar.animate(
        [
          { opacity: 0.35, transform: "translateY(" + (-sign * 20) + "px)" },
          { opacity: 1, transform: "translateY(0px)" },
        ],
        {
          duration: 720,
          easing: "cubic-bezier(0.2, 0.9, 0.24, 1)",
          fill: "none",
        }
      );
      activeSwapAnims.push(sideAnim);
    }

    // Build the live conveyor overlay holding ONLY outgoing + intermediate passing books.
    // The REAL incoming book (.desk-sheet-stack) animates directly into y = 0 and STAYS there!
    const cascade = document.createElement("div");
    cascade.className = "desk-volume-cascade";
    cascade.setAttribute("aria-hidden", "true");

    // 1. Outgoing live book starts at its EXACT previous pixel position (zero jump/blink!).
    const outWrap = document.createElement("div");
    outWrap.className = "desk-volume-outgoing-wrap";
    outWrap.style.left = Math.round(currentStackRect.left - newStageRect.left) + "px";
    outWrap.style.top = Math.round(currentStackRect.top - newStageRect.top) + "px";
    outWrap.style.width = Math.round(currentStackRect.width) + "px";
    outWrap.style.height = Math.round(currentStackRect.height) + "px";
    outWrap.appendChild(outgoingClone);
    cascade.appendChild(outWrap);

    const outDuration = steps === 1 ? 960 : 880;
    const outAnim = outWrap.animate(
      [
        { transform: "translateY(0px) scale(1)", opacity: 1 },
        { transform: "translateY(" + (sign * travel) + "px) scale(0.965)", opacity: 0.25 },
      ],
      {
        duration: outDuration,
        easing: "cubic-bezier(0.32, 0.02, 0.22, 1)",
        fill: "forwards",
      }
    );
    activeSwapAnims.push(outAnim);

    // 2. Intermediate volumes (for double, triple, or quadruple book jumps).
    const passCount = Math.max(0, steps - 1);
    const passDuration = 1040;
    const passStagger = 290;
    const bookWidth = Math.round(newStackRect.width || currentStackRect.width);
    const bookHeight = Math.round(newStackRect.height || currentStackRect.height);

    for (let k = 1; k <= passCount; k += 1) {
      const midIdx = dir === "up" ? fromIdx + k : fromIdx - k;
      const vol = DESK_VOLUMES[midIdx];
      if (!vol) continue;

      const passSheet = document.createElement("div");
      passSheet.className = "desk-volume-pass-sheet";
      if (bookWidth > 120) passSheet.style.width = bookWidth + "px";
      if (bookHeight > 120) passSheet.style.minHeight = bookHeight + "px";

      const kicker = document.createElement("span");
      kicker.className = "desk-volume-pass-kicker";
      kicker.textContent = vol.kicker;

      const title = document.createElement("p");
      title.className = "desk-volume-pass-title";
      title.textContent = vol.title;

      const sub = document.createElement("p");
      sub.className = "desk-volume-pass-sub";
      sub.textContent = vol.sub;

      passSheet.appendChild(kicker);
      passSheet.appendChild(title);
      passSheet.appendChild(sub);
      cascade.appendChild(passSheet);

      const passAnim = passSheet.animate(
        [
          { transform: "translateY(" + (-sign * travel) + "px) scale(0.965)", opacity: 0, offset: 0 },
          { transform: "translateY(" + (-sign * travel * 0.56) + "px) scale(0.985)", opacity: 1, offset: 0.22 },
          { transform: "translateY(" + (sign * travel * 0.56) + "px) scale(0.985)", opacity: 1, offset: 0.78 },
          { transform: "translateY(" + (sign * travel) + "px) scale(0.965)", opacity: 0, offset: 1 },
        ],
        {
          duration: passDuration,
          delay: (k - 1) * passStagger + 160,
          easing: "cubic-bezier(0.32, 0.04, 0.28, 1)",
          fill: "both",
        }
      );
      activeSwapAnims.push(passAnim);
    }

    newStage.appendChild(cascade);
    activeCascadeEl = cascade;

    // 3. REAL incoming book glides smoothly from off-edge and comes to a soft, cushioned stop at y = 0!
    const arriveDelay = passCount === 0 ? 90 : passCount * passStagger + 200;
    const arriveDuration = 1220;
    const arriveAnim = newStack.animate(
      [
        { transform: "translateY(" + (-sign * travel) + "px) scale(0.965)", opacity: 0, offset: 0 },
        { transform: "translateY(" + (-sign * travel * 0.72) + "px) scale(0.978)", opacity: 1, offset: 0.16 },
        { transform: "translateY(0px) scale(1)", opacity: 1, offset: 1 },
      ],
      {
        duration: arriveDuration,
        delay: arriveDelay,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "backwards",
      }
    );
    activeSwapAnims.push(arriveAnim);

    const finishCleanup = () => {
      if (mySeq !== swapSequence) return;
      if (activeCascadeEl === cascade && cascade.parentNode) {
        cascade.parentNode.removeChild(cascade);
      }
      if (activeCascadeEl === cascade) activeCascadeEl = null;
      activeSwapAnims = [];
    };

    Promise.allSettled(activeSwapAnims.map((a) => a.finished)).then(finishCleanup);

    // If user interacts with the incoming desk mid-cascade, settle immediately without glitches.
    adoptedMain.addEventListener(
      "click",
      (ev) => {
        if (activeCascadeEl && ev.target.closest(".desk-trigger, .desk-edge-btn, .desk-pager-btn")) {
          cancelVolumeAnimations();
        }
      },
      { once: true }
    );
  }

  sectionNav.addEventListener("click", (event) => {
    const link = event.target.closest(".desk-section-link");
    if (!link) return;
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.classList.contains("is-active")
    ) {
      return;
    }

    const href = link.getAttribute("href");
    if (!href) return;
    // Allow graceful fallback on file:// protocol where fetch is blocked.
    if (window.location.protocol === "file:") return;

    event.preventDefault();
    const targetUrl = new URL(href, window.location.href).href;
    performVolumeSwap(targetUrl, link, { pushHistory: true });
  });

  window.addEventListener("popstate", () => {
    if (!document.querySelector(".reading-desk")) return;
    const currentPath = window.location.pathname;
    const navLinks = Array.from(sectionNav.querySelectorAll(".desk-section-link"));
    const matchingLink = navLinks.find((link) => {
      const href = link.getAttribute("href");
      return href && currentPath.endsWith(href.split(/[?#]/)[0].replace(/^\.\//, ""));
    });
    if (matchingLink) {
      performVolumeSwap(window.location.href, matchingLink, { pushHistory: false });
    } else {
      window.location.reload();
    }
  });
})();
