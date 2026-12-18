/* =========================================================
   My Resource Hub — Fast 2027 Interactive Links & Scroll/Hover Engine
   =========================================================
   HOW TO EDIT YOUR LINKS:
   Just update the name, url, and optional note/pinned fields
   inside RESOURCE_CATEGORIES below, then refresh your browser.
   Every link opens automatically in a new browser tab.
   ========================================================= */

const RESOURCE_CATEGORIES = [
  {
    id: "task-sheets",
    title: "Documents",
    icon: "✅",
    accent: "#22c55e",
    links: [
      {
        name: "Notes Daily Task",
        url: "https://docs.google.com/document/d/1jIrxkaaoGmUKDG8o2CuLxHDE8gOMeFqDvKMAbnYZLP0/edit?tab=t.134goua60lu#heading=h.88fxpjdhix3k",
        note: "Daily tasks notes",
        pinned: true
      },
      {
        name: "My Tasks",
        url: "https://docs.google.com/spreadsheets/d/1ONW2WNXFGpO0a-ca7u_S8J52ExFBgyohson0tpo06yA/edit?gid=0#gid=0",
        note: "My Tasks Sheet"
      },
      {
        name: "Cuberoote Testing Doc",
        url: "https://docs.google.com/document/d/1GPLUBuAkP88AEmU1nZkdKqW0JOklKe_El31BlcTBF9s/edit?tab=t.pobli3emig7x",
        note: "Uat Cuberoote Testing Document"
      }
    ]
  },
  {
    id: "sheets",
    title: "Google Sheets",
    icon: "📊",
    accent: "#10b981",
    links: [
      {
        name: "PRD MOM Sheet",
        url: "https://docs.google.com/spreadsheets/d/106VbQIDrwRklqjIQ76nBIgfELHiMRXFBceghaofUzBI/edit?gid=0#gid=0",
        note: "Open issues and testing checklist"
      },
      {
        name: "PRD Urbanic MOM",
        url: "https://docs.google.com/spreadsheets/d/19QYbbpHOCClNKMsDVYkUHbSp8MsSUdu-/edit?gid=1651141262#gid=1651141262",
        note: "Urbanic issues list"
      },
      {
        name: "My Tasks",
        url: "https://docs.google.com/spreadsheets/d/1ONW2WNXFGpO0a-ca7u_S8J52ExFBgyohson0tpo06yA/edit?gid=0#gid=0",
        note: "My Tasks Sheet"
      }
    ]
  },
  {
    id: "bitbucket",
    title: "Bitbucket Repos",
    icon: "💻",
    accent: "#3b82f6",
    links: [
      {
        name: "External Infra Status",
        url: "https://bitbucket.org/ordcinfo/services-status/branches/",
        note: "Services Status Angular App"
      },
      {
        name: "Cuberoote",
        url: "https://bitbucket.org/ordcinfo/cuberoote/branches/",
        note: "Cuberoote Code",
        pinned: true
      },
      {
        name: "Fulfillzy",
        url: "https://bitbucket.org/ordcinfo/order-fulfiller/branches/",
        note: "Fulfillzy Code",
        pinned: true
      }
    ]
  },
  {
    id: "tools",
    title: "Tools & Dashboards",
    icon: "🚀",
    accent: "#a855f7",
    links: [
      {
        name: "Google Drive Folder",
        url: "https://drive.google.com/drive/my-drive",
        note: "Shared project documents & assets"
      }
    ]
  }
];

/* =========================================================
   App State & DOM References
   ========================================================= */

let activeCategory = "all";
let searchQuery = "";
let toastTimer = null;
let displayedLinkCount = 0;
let countAnimFrame = null;
let revealObserver = null;
let filterIndicatorEl = null;

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const hubContainer = document.getElementById("hubContainer");
const categoryFilters = document.getElementById("categoryFilters");
const pinnedSection = document.getElementById("pinnedSection");
const pinnedGrid = document.getElementById("pinnedGrid");
const searchInput = document.getElementById("searchInput");
const searchWrap = document.querySelector(".search-wrap");
const clearSearchBtn = document.getElementById("clearSearch");
const emptyState = document.getElementById("emptyState");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const linkCountEl = document.getElementById("linkCount");
const themeToggleBtn = document.getElementById("themeToggle");
const themeIconEl = document.getElementById("themeIcon");
const toastEl = document.getElementById("toast");
const toastTextEl = document.getElementById("toastText");
const topbarEl = document.getElementById("topbar");
const scrollProgressEl = document.getElementById("scrollProgress");
const scrollTopBtn = document.getElementById("scrollTopBtn");
const scrollTopProgressCircle = document.getElementById("scrollTopProgressCircle");

const COPY_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
const CHECK_SVG =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

/* =========================================================
   Initialization
   ========================================================= */

function init() {
  initTheme();
  initScrollRevealObserver();
  renderFilterPills();
  renderPinnedLinks();
  renderHub();
  bindEvents();
  initScrollEffects();
}

/* ---------- Theme Handling with Circular View Transition ---------- */

function initTheme() {
  const savedTheme = localStorage.getItem("resourceHubTheme") || "dark";
  applyTheme(savedTheme);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIconEl.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem("resourceHubTheme", theme);
}

function toggleThemeWithTransition() {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  const nextTheme = current === "dark" ? "light" : "dark";

  themeToggleBtn.classList.remove("is-spinning");
  void themeToggleBtn.offsetWidth;
  themeToggleBtn.classList.add("is-spinning");
  applyTheme(nextTheme);
}

/* ---------- Sliding Liquid Filter Pills ---------- */

function renderFilterPills() {
  categoryFilters.innerHTML = "";

  filterIndicatorEl = document.createElement("div");
  filterIndicatorEl.className = "filter-indicator";
  filterIndicatorEl.setAttribute("aria-hidden", "true");
  categoryFilters.appendChild(filterIndicatorEl);

  const allPill = createFilterPill("all", "All", "🗂️");
  categoryFilters.appendChild(allPill);

  RESOURCE_CATEGORIES.forEach((cat) => {
    const pill = createFilterPill(cat.id, cat.title, cat.icon);
    categoryFilters.appendChild(pill);
  });

  requestAnimationFrame(() => positionFilterIndicator(true));
}

function createFilterPill(id, label, icon) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "filter-pill" + (activeCategory === id ? " active" : "");
  btn.setAttribute("role", "tab");
  btn.setAttribute("aria-selected", activeCategory === id ? "true" : "false");
  btn.textContent = `${icon} ${label}`;

  btn.addEventListener("click", () => {
    if (activeCategory === id) return;
    activeCategory = id;
    updateActivePillUI();
    renderHub();
  });

  btn.dataset.categoryId = id;
  return btn;
}

function updateActivePillUI() {
  const pills = categoryFilters.querySelectorAll(".filter-pill");
  pills.forEach((pill) => {
    const isActive = pill.dataset.categoryId === activeCategory;
    pill.classList.toggle("active", isActive);
    pill.setAttribute("aria-selected", isActive ? "true" : "false");
  });
  positionFilterIndicator(false);
}

function positionFilterIndicator(instant) {
  if (!filterIndicatorEl) return;
  const activePill = categoryFilters.querySelector(".filter-pill.active");
  if (!activePill) {
    filterIndicatorEl.style.opacity = "0";
    return;
  }

  if (instant) {
    filterIndicatorEl.style.transition = "none";
  }

  filterIndicatorEl.style.opacity = "1";
  filterIndicatorEl.style.width = `${activePill.offsetWidth}px`;
  filterIndicatorEl.style.height = `${activePill.offsetHeight}px`;
  filterIndicatorEl.style.transform = `translate3d(${activePill.offsetLeft}px, ${activePill.offsetTop}px, 0)`;

  if (instant) {
    void filterIndicatorEl.offsetWidth;
    filterIndicatorEl.style.transition = "";
  }
}

/* ---------- Pinned Quick Links ---------- */

function renderPinnedLinks() {
  const pinnedLinks = [];

  RESOURCE_CATEGORIES.forEach((cat) => {
    cat.links.forEach((link) => {
      if (link.pinned) {
        pinnedLinks.push({ ...link, accent: cat.accent, categoryTitle: cat.title });
      }
    });
  });

  if (pinnedLinks.length === 0) {
    pinnedSection.classList.add("hidden");
    return;
  }

  pinnedSection.classList.remove("hidden");
  pinnedGrid.innerHTML = "";

  pinnedLinks.forEach((item) => {
    const accent = item.accent || "#38bdf8";
    const anchor = document.createElement("a");
    anchor.className = "pinned-chip";
    anchor.style.setProperty("--chip-accent", accent);
    anchor.href = item.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.title = `${item.name} (${item.categoryTitle}) — Opens in new tab`;

    const dot = document.createElement("span");
    dot.className = "pinned-dot";
    dot.style.backgroundColor = accent;
    dot.style.color = accent;

    const label = document.createElement("span");
    label.textContent = item.name;

    const arrow = document.createElement("span");
    arrow.className = "pinned-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";

    anchor.appendChild(dot);
    anchor.appendChild(label);
    anchor.appendChild(arrow);
    pinnedGrid.appendChild(anchor);
  });
}

/* ---------- Main Resource Hub Grid ---------- */

function initScrollRevealObserver() {
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealObserver = null;
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );
}

function renderHub() {
  const query = searchQuery.trim().toLowerCase();
  hubContainer.innerHTML = "";

  let totalVisibleLinks = 0;
  let cardIndex = 0;

  RESOURCE_CATEGORIES.forEach((category) => {
    if (activeCategory !== "all" && category.id !== activeCategory) {
      return;
    }

    const matchedLinks = category.links.filter((link) => {
      if (!query) return true;
      const haystack = [link.name, link.note || "", link.url, category.title]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    if (matchedLinks.length === 0) {
      return;
    }

    totalVisibleLinks += matchedLinks.length;
    const card = buildCategoryCard(category, matchedLinks, cardIndex);
    hubContainer.appendChild(card);

    if (revealObserver) {
      revealObserver.observe(card);
    } else {
      card.classList.add("is-visible");
    }

    cardIndex += 1;
  });

  animateLinkCount(totalVisibleLinks);

  // Hide pinned bar while actively searching or filtering so results stay focused
  const hasPinned = pinnedGrid.children.length > 0;
  pinnedSection.classList.toggle("hidden", !hasPinned || query.length > 0 || activeCategory !== "all");

  emptyState.classList.toggle("hidden", totalVisibleLinks > 0);
}

function animateLinkCount(targetCount) {
  cancelAnimationFrame(countAnimFrame);
  const startCount = displayedLinkCount;
  const duration = prefersReducedMotion ? 0 : 300;

  if (duration === 0 || startCount === targetCount) {
    displayedLinkCount = targetCount;
    linkCountEl.textContent = `${targetCount} ${targetCount === 1 ? "link" : "links"}`;
    return;
  }

  const startTime = performance.now();
  linkCountEl.classList.remove("is-popping");
  void linkCountEl.offsetWidth;
  linkCountEl.classList.add("is-popping");

  function step(now) {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(startCount + (targetCount - startCount) * eased);
    linkCountEl.textContent = `${value} ${value === 1 ? "link" : "links"}`;
    if (progress < 1) {
      countAnimFrame = requestAnimationFrame(step);
    } else {
      displayedLinkCount = targetCount;
    }
  }

  countAnimFrame = requestAnimationFrame(step);
}

function buildCategoryCard(category, links, cardIndex) {
  const accent = category.accent || "#38bdf8";
  const card = document.createElement("section");
  card.className = "category-card reveal-card";
  card.style.setProperty("--card-accent", accent);
  card.style.setProperty("--stagger-delay", `${Math.min(cardIndex * 80, 400)}ms`);

  const header = document.createElement("div");
  header.className = "category-header";

  const titleWrap = document.createElement("div");
  titleWrap.className = "category-title-wrap";

  const iconEl = document.createElement("span");
  iconEl.className = "category-icon";
  iconEl.textContent = category.icon || "🔗";

  const titleEl = document.createElement("h2");
  titleEl.className = "category-title";
  titleEl.textContent = category.title;

  titleWrap.appendChild(iconEl);
  titleWrap.appendChild(titleEl);

  const badge = document.createElement("span");
  badge.className = "category-badge";
  badge.textContent = links.length;

  header.appendChild(titleWrap);
  header.appendChild(badge);

  const list = document.createElement("ul");
  list.className = "link-list";

  links.forEach((link, idx) => {
    list.appendChild(buildLinkItem(link, accent, idx));
  });

  card.appendChild(header);
  card.appendChild(list);
  return card;
}

function buildLinkItem(link, accent, idx) {
  const li = document.createElement("li");
  li.className = "link-item";
  li.style.setProperty("--item-delay", `${70 + idx * 50}ms`);

  const anchor = document.createElement("a");
  anchor.className = "link-anchor";
  anchor.href = link.url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.title = `Open "${link.name}" in a new tab\n${link.url}`;

  const nameRow = document.createElement("div");
  nameRow.className = "link-name-row";

  const nameEl = document.createElement("span");
  nameEl.className = "link-name";
  nameEl.textContent = link.name;

  const extIcon = document.createElement("span");
  extIcon.className = "external-icon";
  extIcon.setAttribute("aria-hidden", "true");
  extIcon.innerHTML =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>';

  nameRow.appendChild(nameEl);
  nameRow.appendChild(extIcon);
  anchor.appendChild(nameRow);

  if (link.note) {
    const noteEl = document.createElement("span");
    noteEl.className = "link-note";
    noteEl.textContent = link.note;
    anchor.appendChild(noteEl);
  }

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "copy-btn";
  copyBtn.title = "Copy link URL";
  copyBtn.setAttribute("aria-label", `Copy URL for ${link.name}`);
  copyBtn.innerHTML = COPY_SVG;

  copyBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    copyUrl(link.url, link.name, copyBtn, accent);
  });

  li.appendChild(anchor);
  li.appendChild(copyBtn);
  return li;
}

/* ---------- Utilities, Copy Burst & Toast ---------- */

function copyUrl(url, name, btnEl, accent) {
  const onSuccess = () => {
    showToast(`Copied URL for "${name}"`);
    triggerCopyFeedback(btnEl, accent);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(url)
      .then(onSuccess)
      .catch(() => fallbackCopy(url, name, onSuccess));
  } else {
    fallbackCopy(url, name, onSuccess);
  }
}

function fallbackCopy(url, name, onSuccess) {
  const tempInput = document.createElement("textarea");
  tempInput.value = url;
  tempInput.style.position = "fixed";
  tempInput.style.opacity = "0";
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand("copy");
    if (onSuccess) onSuccess();
  } catch (err) {
    showToast("Could not copy link");
  }
  document.body.removeChild(tempInput);
}

function triggerCopyFeedback(btnEl, accent) {
  if (!btnEl) return;
  btnEl.innerHTML = CHECK_SVG;
  btnEl.classList.add("is-copied");

  if (!prefersReducedMotion) {
    const rect = btnEl.getBoundingClientRect();
    spawnSparkBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, accent || "#10b981");
  }

  clearTimeout(btnEl._resetTimer);
  btnEl._resetTimer = setTimeout(() => {
    btnEl.innerHTML = COPY_SVG;
    btnEl.classList.remove("is-copied");
  }, 1500);
}

function spawnSparkBurst(x, y, accentColor) {
  const colors = [accentColor, "#38bdf8", "#a855f7", "#34d399"];
  const count = 8;

  for (let i = 0; i < count; i++) {
    const spark = document.createElement("span");
    spark.className = "spark-particle";
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const distance = 26 + Math.random() * 32;
    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance;
    const size = 4 + Math.random() * 4;

    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size}px`;
    spark.style.background = colors[i % colors.length];
    spark.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
    spark.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    spark.style.setProperty("--ty", `${ty.toFixed(1)}px`);

    document.body.appendChild(spark);
    spark.addEventListener("animationend", () => spark.remove(), { once: true });
  }
}

function showToast(message) {
  toastTextEl.textContent = message;
  toastEl.classList.remove("show");
  void toastEl.offsetWidth;
  toastEl.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2200);
}

/* ---------- Events ---------- */

function bindEvents() {
  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    const hasVal = searchQuery.length > 0;
    clearSearchBtn.classList.toggle("hidden", !hasVal);
    searchWrap.classList.toggle("has-value", hasVal);
    renderHub();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    searchWrap.classList.remove("has-value");
    renderHub();
    searchInput.focus();
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchQuery = "";
    activeCategory = "all";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    searchWrap.classList.remove("has-value");
    updateActivePillUI();
    renderHub();
  });

  themeToggleBtn.addEventListener("click", (event) => {
    toggleThemeWithTransition(event);
  });

  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Press "/" to quickly jump to search, "Escape" to clear
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== searchInput) {
      event.preventDefault();
      searchInput.focus();
    } else if (event.key === "Escape" && document.activeElement === searchInput) {
      searchQuery = "";
      searchInput.value = "";
      clearSearchBtn.classList.add("hidden");
      searchWrap.classList.remove("has-value");
      renderHub();
      searchInput.blur();
    }
  });

  window.addEventListener("resize", () => {
    positionFilterIndicator(true);
  });
}

/* ---------- Lightweight Scroll Choreography (Zero Mousemove Overhead) ---------- */

function initScrollEffects() {
  const ringCircumference = 2 * Math.PI * 19; // ~119.38
  let scrollTicking = false;

  function updateOnScroll() {
    scrollTicking = false;
    const sy = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, sy / docHeight)) : 0;

    scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    topbarEl.classList.toggle("is-scrolled", sy > 18);
    scrollTopBtn.classList.toggle("is-visible", sy > 180);

    if (scrollTopProgressCircle) {
      scrollTopProgressCircle.style.strokeDashoffset = (ringCircumference * (1 - ratio)).toFixed(2);
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );

  updateOnScroll();
}

init();
