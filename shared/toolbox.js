/* ============================================
   Calquto Toolbox — shared UX layer (v1)
   Works on every page without needing changes
   to that page's existing HTML structure.
   Everything is localStorage-based — no backend.
   ============================================ */
(function () {
  "use strict";

  var LS = {
    theme: "ct-theme",
    bookmarks: "ct-bookmarks",
    recent: "ct-recent",
  };

  var MAX_RECENT = 8;

  // ---------- Utilities ----------
  function getJSON(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function setJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
  }
  function isToolPage() {
    return /\/tools\//.test(location.pathname);
  }
  function isHomePage() {
    return (
      location.pathname === "/" ||
      /\/index\.html?$/.test(location.pathname)
    );
  }
  function currentToolSlug() {
    var m = location.pathname.match(/\/tools\/([^\/]+)\.html?$/);
    return m ? m[1] : null;
  }
  function pageTitle() {
    // Strip common site-name suffixes like " — Calquto"
    return document.title.split(/[—|-]\s*Calquto/i)[0].trim() || document.title;
  }

  // ---------- Dark mode ----------
  function applyTheme(theme) {
    document.documentElement.classList.toggle("ct-dark", theme === "dark");
  }
  function initTheme() {
    var saved = localStorage.getItem(LS.theme);
    if (!saved) {
      saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    }
    applyTheme(saved);
    return saved;
  }
  function toggleTheme(btn) {
    var current = document.documentElement.classList.contains("ct-dark") ? "dark" : "light";
    var next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(LS.theme, next);
    btn.textContent = next === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19"; // ☀️ / 🌙
  }

  // ---------- Bookmarks ----------
  function getBookmarks() {
    return getJSON(LS.bookmarks, []);
  }
  function isBookmarked(slug) {
    return getBookmarks().some(function (b) { return b.slug === slug; });
  }
  function toggleBookmark(slug, title, url, btn) {
    var list = getBookmarks();
    var idx = list.findIndex(function (b) { return b.slug === slug; });
    if (idx >= 0) {
      list.splice(idx, 1);
      btn.textContent = "\u2606"; // ☆
      btn.classList.remove("ct-active");
    } else {
      list.unshift({ slug: slug, title: title, url: url });
      btn.textContent = "\u2605"; // ★
      btn.classList.add("ct-active");
    }
    setJSON(LS.bookmarks, list.slice(0, 30));
  }

  // ---------- Recently viewed ----------
  function recordRecent() {
    if (!isToolPage()) return;
    var slug = currentToolSlug();
    if (!slug) return;
    var list = getJSON(LS.recent, []);
    list = list.filter(function (r) { return r.slug !== slug; });
    list.unshift({ slug: slug, title: pageTitle(), url: location.pathname });
    setJSON(LS.recent, list.slice(0, MAX_RECENT));
  }

  function renderRecentStrip() {
    if (!isHomePage()) return;
    var list = getJSON(LS.recent, []);
    if (!list.length) return;

    var container = document.createElement("div");
    container.className = "ct-recent-strip";
    var h = document.createElement("h3");
    h.textContent = "Recently used";
    var row = document.createElement("div");
    row.className = "ct-recent-row";
    list.forEach(function (r) {
      var a = document.createElement("a");
      a.href = r.url;
      a.className = "ct-recent-chip";
      a.textContent = r.title;
      row.appendChild(a);
    });
    container.appendChild(h);
    container.appendChild(row);

    // Insert near the top of <main> if present, else after first header-ish block
    var main = document.querySelector("main") || document.body;
    main.insertBefore(container, main.firstChild);
  }

  // ---------- Related tools ----------
  function hasExistingRelatedSection() {
    var headings = document.querySelectorAll("h2, h3");
    for (var i = 0; i < headings.length; i++) {
      if (/related\s+calculator/i.test(headings[i].textContent)) return true;
    }
    return false;
  }

  function renderRelated(slug) {
    if (!slug || !window.CT_RELATED || !window.CT_RELATED[slug]) return;
    if (hasExistingRelatedSection()) return; // page already has its own — don't duplicate
    var related = window.CT_RELATED[slug];
    if (!related.length) return;

    var wrap = document.createElement("div");
    wrap.className = "ct-related";
    var h = document.createElement("h3");
    h.textContent = "Related tools";
    var grid = document.createElement("div");
    grid.className = "ct-related-grid";

    related.forEach(function (r) {
      var a = document.createElement("a");
      a.className = "ct-related-card";
      a.href = "/tools/" + r.slug + ".html";
      a.textContent = r.label;
      grid.appendChild(a);
    });

    wrap.appendChild(h);
    wrap.appendChild(grid);

    // Insert BEFORE the footer, not after it (avoid landing below the page)
    var footer = document.querySelector("footer");
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(wrap, footer);
    } else {
      document.body.appendChild(wrap);
    }
  }

  // ---------- Floating action bar ----------
  function renderFabBar() {
    var bar = document.createElement("div");
    bar.className = "ct-fab-bar";

    // Dark mode toggle
    var themeBtn = document.createElement("button");
    themeBtn.className = "ct-fab";
    themeBtn.title = "Toggle dark mode";
    var currentTheme = document.documentElement.classList.contains("ct-dark") ? "dark" : "light";
    themeBtn.textContent = currentTheme === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19";
    themeBtn.addEventListener("click", function () { toggleTheme(themeBtn); });
    bar.appendChild(themeBtn);

    // Bookmark toggle (tool pages only)
    if (isToolPage()) {
      var slug = currentToolSlug();
      var bookmarkBtn = document.createElement("button");
      bookmarkBtn.className = "ct-fab";
      bookmarkBtn.title = "Save this tool";
      var saved = isBookmarked(slug);
      bookmarkBtn.textContent = saved ? "\u2605" : "\u2606";
      if (saved) bookmarkBtn.classList.add("ct-active");
      bookmarkBtn.addEventListener("click", function () {
        toggleBookmark(slug, pageTitle(), location.pathname, bookmarkBtn);
      });
      bar.appendChild(bookmarkBtn);
    }

    document.body.appendChild(bar);
  }

  // ---------- Init ----------
  function init() {
    initTheme();
    recordRecent();
    renderFabBar();
    renderRecentStrip();
    if (isToolPage()) renderRelated(currentToolSlug());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
