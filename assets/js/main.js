(function () {
  "use strict";

  var $ = function (selector, ctx) { return (ctx || document).querySelector(selector); };
  var $$ = function (selector, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(selector)); };
  var root = document.documentElement;
  var body = document.body;
  var mqMobile = window.matchMedia("(max-width: 1024px)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeStorageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function safeStorageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* storage unavailable */ }
  }

  /* ---------------------------------------------------------------------
     Theme (light / dark)
     --------------------------------------------------------------------- */
  function themeIsDark() {
    return root.dataset.theme === "dark";
  }

  function syncThemeUI() {
    var dark = themeIsDark();
    $$("[data-theme-toggle]").forEach(function (btn) {
      if (btn.getAttribute("role") === "switch") {
        btn.setAttribute("aria-checked", dark ? "true" : "false");
      } else {
        var label = dark ? "Switch to light mode" : "Switch to dark mode";
        btn.setAttribute("aria-label", label);
        btn.title = label;
      }
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0a1822" : "#0d6a6a");
    var hint = $(".theme-toggle__hint");
    if (hint) hint.textContent = dark ? "lights off" : "lights on";
  }

  function applyTheme(dark, persist) {
    root.dataset.theme = dark ? "dark" : "light";
    if (persist !== false) safeStorageSet("retro-theme", dark ? "dark" : "light");
    syncThemeUI();
    document.dispatchEvent(new CustomEvent("retro:themechange", { detail: { dark: dark } }));
    var frame = $("iframe.giscus-frame");
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: dark ? "dark" : "light" } } },
        "https://giscus.app"
      );
    }
  }

  $$("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(!themeIsDark(), true);
    });
  });
  syncThemeUI();

  /* ---------------------------------------------------------------------
     Taskbar clock
     --------------------------------------------------------------------- */
  var clockEl = $("[data-clock]");
  function tickClock() {
    if (!clockEl) return;
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, "0");
    var mm = String(now.getMinutes()).padStart(2, "0");
    clockEl.textContent = hh + ":" + mm;
    clockEl.setAttribute("datetime", now.toISOString());
  }
  tickClock();
  window.setInterval(tickClock, 20000);

  /* ---------------------------------------------------------------------
     Sidebar: mobile drawer + desktop minimize
     --------------------------------------------------------------------- */
  var sidebar = $("#sidebar");
  var overlay = $(".sidebar-overlay");
  var sidebarReturnFocus = null;

  function sidebarIsOpen() {
    return body.classList.contains("sidebar-open");
  }

  function setSidebarOpen(open) {
    if (!sidebar) return;
    if (open) sidebarReturnFocus = document.activeElement;
    body.classList.toggle("sidebar-open", open);
    if (overlay) overlay.hidden = !open;
    $$("[data-sidebar-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    if (open) {
      var first = sidebar.querySelector(".nav-item");
      if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 80);
    } else if (sidebarReturnFocus && typeof sidebarReturnFocus.focus === "function" && mqMobile.matches) {
      sidebarReturnFocus.focus({ preventScroll: true });
    }
  }

  function toggleSidebarMinimized(force) {
    var minimized = typeof force === "boolean" ? force : !body.classList.contains("sidebar-minimized");
    body.classList.toggle("sidebar-minimized", minimized);
    var minBtn = $("[data-sidebar-min]");
    if (minBtn) {
      var label = minimized ? "Restore sidebar" : "Minimize sidebar";
      minBtn.setAttribute("aria-label", label);
      minBtn.title = label;
    }
  }

  $$("[data-sidebar-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (mqMobile.matches) {
        setSidebarOpen(!sidebarIsOpen());
      } else {
        toggleSidebarMinimized();
      }
    });
  });

  if (overlay) {
    overlay.addEventListener("click", function () { setSidebarOpen(false); });
  }

  var sidebarMinBtn = $("[data-sidebar-min]");
  if (sidebarMinBtn) {
    sidebarMinBtn.addEventListener("click", function () {
      if (mqMobile.matches) {
        setSidebarOpen(false);
      } else {
        toggleSidebarMinimized();
      }
    });
  }

  /* Full screen */
  $$("[data-fullscreen]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      try {
        if (!document.fullscreenElement) {
          if (root.requestFullscreen) root.requestFullscreen();
        } else if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      } catch (e) { /* fullscreen not available */ }
    });
  });

  /* ---------------------------------------------------------------------
     Start menu
     --------------------------------------------------------------------- */
  var startBtn = $("[data-start-toggle]");
  var startMenu = $("#start-menu");

  function closeStartMenu(returnFocus) {
    if (!startMenu || startMenu.hidden) return;
    startMenu.hidden = true;
    if (startBtn) {
      startBtn.setAttribute("aria-expanded", "false");
      if (returnFocus) startBtn.focus();
    }
  }

  function openStartMenu() {
    if (!startMenu || !startBtn) return;
    startMenu.hidden = false;
    startBtn.setAttribute("aria-expanded", "true");
    var first = startMenu.querySelector(".start-item");
    if (first) first.focus({ preventScroll: true });
  }

  if (startBtn && startMenu) {
    startBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (startMenu.hidden) openStartMenu(); else closeStartMenu();
    });
    document.addEventListener("click", function (e) {
      if (!startMenu.hidden && !startMenu.contains(e.target) && !startBtn.contains(e.target)) {
        closeStartMenu();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Search dialog
     --------------------------------------------------------------------- */
  var searchDialog = $("#search-dialog");
  var searchInput = searchDialog ? $("[data-search-input]", searchDialog) : null;
  var searchResultsEl = searchDialog ? $("[data-search-results]", searchDialog) : null;
  var searchStatusEl = searchDialog ? $("[data-search-status]", searchDialog) : null;
  var searchIndex = null;
  var searchLoading = null;
  var searchSeq = 0;
  var searchSelected = -1;
  var searchCurrent = [];
  var decoder = document.createElement("textarea");

  function decodeEntities(value) {
    decoder.innerHTML = String(value == null ? "" : value);
    return decoder.value;
  }

  function normalize(value) {
    return decodeEntities(value).toLowerCase().replace(/\s+/g, " ").trim();
  }

  function renderSearchEmpty(title, text, icon) {
    if (!searchResultsEl) return;
    searchResultsEl.innerHTML =
      '<div class="search-empty">' +
      '<svg class="icon search-empty__icon" aria-hidden="true"><use href="#i-' + (icon || "file-text") + '"></use></svg>' +
      '<p class="search-empty__title">' + escapeHtml(title) + "</p>" +
      '<p class="search-empty__text">' + escapeHtml(text) + "</p>" +
      "</div>";
  }

  function searchTotal() {
    return searchDialog ? Number(searchDialog.dataset.total || 0) : 0;
  }

  function loadSearchIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (searchLoading) return searchLoading;
    var url = searchDialog ? searchDialog.dataset.searchUrl : "/search.json";
    searchLoading = window.fetch(url, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Search index request failed: " + res.status);
        return res.json();
      })
      .then(function (data) {
        searchIndex = (data || []).map(function (item) {
          return {
            title: item.title || "",
            url: item.url || "#",
            date: item.date || "",
            category: item.category || "",
            tags: item.tags || [],
            description: item.description || "",
            content: item.content || "",
            _title: normalize(item.title || ""),
            _tags: (item.tags || []).join(" ").toLowerCase(),
            _category: (item.category || "").toLowerCase(),
            _description: normalize(item.description || ""),
            _content: normalize(item.content || "")
          };
        });
        return searchIndex;
      })
      .catch(function (err) {
        searchLoading = null;
        throw err;
      });
    return searchLoading;
  }

  function tokenizeQuery(query) {
    var tokens = normalize(query).replace(/#/g, " ").split(/[^a-z0-9\u00c0-\u024f_+-]+/i);
    var out = [];
    tokens.forEach(function (token) {
      if (token.length > 0 && out.indexOf(token) === -1) out.push(token);
    });
    return out;
  }

  function scoreDoc(doc, tokens, phrase) {
    var score = 0;
    for (var i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      var s = 0;
      if (doc._title.indexOf(token) !== -1) s += doc._title.indexOf(token) === 0 ? 16 : 12;
      if (doc._tags.indexOf(token) !== -1) s += 8;
      if (doc._category.indexOf(token) !== -1) s += 5;
      if (doc._description.indexOf(token) !== -1) s += 4;
      var pos = doc._content.indexOf(token);
      if (pos !== -1) {
        var count = 0;
        while (pos !== -1 && count < 4) {
          count++;
          pos = doc._content.indexOf(token, pos + token.length);
        }
        s += 1 + count;
      }
      if (s === 0) return 0;
      score += s;
    }
    if (phrase.length > 2) {
      if (doc._title.indexOf(phrase) !== -1) score += 10;
      if (doc._description.indexOf(phrase) !== -1) score += 5;
    }
    return score;
  }

  function highlightAll(text, tokens) {
    if (!text) return "";
    if (!tokens.length) return escapeHtml(text);
    var sorted = tokens.slice().sort(function (a, b) { return b.length - a.length; });
    var pattern = sorted.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|");
    var regex = new RegExp("(" + pattern + ")", "gi");
    return String(text).split(regex).map(function (part, i) {
      return i % 2 === 1 ? "<mark>" + escapeHtml(part) + "</mark>" : escapeHtml(part);
    }).join("");
  }

  function highlightSnippet(text, tokens) {
    if (!text) return "";
    var lower = text.toLowerCase();
    var first = -1;
    tokens.forEach(function (token) {
      var idx = lower.indexOf(token);
      if (idx !== -1 && (first === -1 || idx < first)) first = idx;
    });
    if (first === -1) {
      return escapeHtml(text.length > 180 ? text.slice(0, 180).trim() + "…" : text);
    }
    var start = Math.max(0, first - 48);
    var end = Math.min(text.length, start + 175);
    if (start > 0) {
      var before = text.lastIndexOf(" ", start);
      if (before > first - 80 && before !== -1) start = before + 1;
    }
    if (end < text.length) {
      var after = text.lastIndexOf(" ", end);
      if (after > first) end = after;
    }
    var out = "";
    var i = start;
    while (i < end) {
      var next = -1;
      var len = 0;
      tokens.forEach(function (token) {
        var p = lower.indexOf(token, i);
        if (p !== -1 && p < end && (next === -1 || p < next)) { next = p; len = token.length; }
      });
      if (next === -1) {
        out += escapeHtml(text.slice(i, end));
        break;
      }
      out += escapeHtml(text.slice(i, next));
      out += "<mark>" + escapeHtml(text.slice(next, next + len)) + "</mark>";
      i = next + len;
    }
    return (start > 0 ? "…" : "") + out + (end < text.length ? "…" : "");
  }

  function setSearchSelected(index) {
    var links = $$(".search-result", searchResultsEl);
    if (!links.length) { searchSelected = -1; return; }
    searchSelected = (index + links.length) % links.length;
    links.forEach(function (link, i) {
      link.classList.toggle("is-selected", i === searchSelected);
    });
    if (links[searchSelected] && links[searchSelected].scrollIntoView) {
      links[searchSelected].scrollIntoView({ block: "nearest" });
    }
  }

  function renderSearchResults(items, query, tokens) {
    if (!searchResultsEl) return;
    searchCurrent = items;
    searchSelected = items.length ? 0 : -1;
    searchResultsEl.innerHTML = items.map(function (doc, i) {
      var rawContent = decodeEntities(doc.content);
      var hasContentHit = tokens.some(function (t) { return doc._content.indexOf(t) !== -1; });
      var snippetSource = hasContentHit ? rawContent : decodeEntities(doc.description) || rawContent;
      var meta = [
        doc.date,
        doc.category,
        (doc.tags || []).slice(0, 3).map(function (t) { return "#" + t; }).join(" ")
      ].filter(Boolean).join(" · ");
      return (
        '<a class="search-result' + (i === 0 ? " is-selected" : "") + '" href="' + escapeHtml(doc.url) + '" data-index="' + i + '">' +
        '<div class="search-result__top"><span class="search-result__title">' + highlightAll(doc.title, tokens) + '</span><span class="search-result__arrow" aria-hidden="true">→</span></div>' +
        '<div class="search-result__snippet">' + highlightSnippet(snippetSource, tokens) + "</div>" +
        '<div class="search-result__meta">' + escapeHtml(meta) + "</div>" +
        "</a>"
      );
    }).join("");
    if (searchStatusEl) {
      var count = items.length;
      var suffix = count >= 20 ? " (top 20)" : "";
      searchStatusEl.textContent = count + " file" + (count === 1 ? "" : "s") + " found for “" + query + "”" + suffix;
    }
  }

  function runSearch() {
    if (!searchInput) return;
    var query = searchInput.value.trim();
    var seq = ++searchSeq;
    if (!query) {
      searchCurrent = [];
      searchSelected = -1;
      renderSearchEmpty("Start typing to search", "Every post is indexed locally — no account, no tracking, no server.");
      if (searchStatusEl) searchStatusEl.textContent = "Type to search " + searchTotal() + " posts";
      return;
    }
    var phrase = normalize(query);
    var tokens = tokenizeQuery(query);
    if (!tokens.length) {
      renderSearchEmpty("No files found", "Try a word, a tag, or part of a title.", "search");
      if (searchStatusEl) searchStatusEl.textContent = "0 files found";
      return;
    }
    if (searchStatusEl) searchStatusEl.textContent = "Searching…";
    loadSearchIndex().then(function (docs) {
      if (seq !== searchSeq) return;
      var hits = [];
      docs.forEach(function (doc) {
        var score = scoreDoc(doc, tokens, phrase);
        if (score > 0) hits.push({ doc: doc, score: score });
      });
      hits.sort(function (a, b) {
        return b.score - a.score || String(b.doc.date).localeCompare(String(a.doc.date));
      });
      var top = hits.slice(0, 20).map(function (hit) { return hit.doc; });
      if (!top.length) {
        searchCurrent = [];
        searchSelected = -1;
        renderSearchEmpty("No files found", "Nothing matched “" + query + "”. Try a shorter phrase, a tag name, or browse the archive.", "search");
        if (searchStatusEl) searchStatusEl.textContent = "0 files found for “" + query + "”";
        return;
      }
      renderSearchResults(top, query, tokens);
    }).catch(function () {
      if (seq !== searchSeq) return;
      searchCurrent = [];
      renderSearchEmpty("Search index unavailable", "The index could not be loaded. Check your connection, or run the site through Jekyll and try again.", "alert");
      if (searchStatusEl) searchStatusEl.textContent = "Search unavailable";
    });
  }

  function openSearch() {
    if (!searchDialog || typeof searchDialog.showModal !== "function") return;
    closeStartMenu();
    if (searchDialog.open) { searchInput.focus(); return; }
    searchDialog.showModal();
    if (searchInput) {
      searchInput.focus();
      searchInput.select();
    }
    loadSearchIndex().catch(function () { /* reported by runSearch */ });
    if (searchInput && searchInput.value.trim()) runSearch();
  }

  function closeSearch() {
    if (searchDialog && searchDialog.open) searchDialog.close();
  }

  if (searchDialog && searchInput && searchResultsEl) {
    var searchTimer = null;
    searchInput.addEventListener("input", function () {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(runSearch, 70);
    });
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSearch();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (searchCurrent.length) setSearchSelected(searchSelected + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (searchCurrent.length) setSearchSelected(searchSelected - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (!searchCurrent.length) { runSearch(); return; }
        if (searchSelected < 0) setSearchSelected(0);
        var target = searchCurrent[searchSelected];
        if (target) window.location.href = target.url;
      }
    });
    searchResultsEl.addEventListener("mousemove", function (e) {
      var link = e.target.closest ? e.target.closest(".search-result") : null;
      if (link) {
        var idx = Number(link.dataset.index);
        if (!Number.isNaN(idx) && idx !== searchSelected) setSearchSelected(idx);
      }
    });
    $("[data-search-form]", searchDialog).addEventListener("submit", function (e) {
      e.preventDefault();
      if (searchCurrent.length && searchSelected >= 0) {
        window.location.href = searchCurrent[searchSelected].url;
      } else {
        runSearch();
      }
    });
    $$("[data-search-close]", searchDialog).forEach(function (btn) {
      btn.addEventListener("click", closeSearch);
    });
    searchDialog.addEventListener("click", function (e) {
      if (e.target === searchDialog) closeSearch();
    });
    searchDialog.addEventListener("close", function () {
      if (searchStatusEl) searchStatusEl.textContent = "Type to search " + searchTotal() + " posts";
    });
  }

  $$("[data-search-open]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      closeStartMenu();
      openSearch();
    });
  });

  /* ---------------------------------------------------------------------
     Shut down dialog
     --------------------------------------------------------------------- */
  var shutdownDialog = $("#shutdown-dialog");

  function openShutdown() {
    if (!shutdownDialog || typeof shutdownDialog.showModal !== "function") return;
    if (!shutdownDialog.open) shutdownDialog.showModal();
  }

  if (shutdownDialog) {
    $$("[data-shutdown-cancel]", shutdownDialog).forEach(function (btn) {
      btn.addEventListener("click", function () { shutdownDialog.close(); });
    });
    var restartBtn = $("[data-shutdown-restart]", shutdownDialog);
    if (restartBtn) {
      restartBtn.addEventListener("click", function () { window.location.reload(); });
    }
    shutdownDialog.addEventListener("click", function (e) {
      if (e.target === shutdownDialog) shutdownDialog.close();
    });
  }

  $$("[data-shutdown]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      if (mqMobile.matches && sidebarIsOpen()) {
        setSidebarOpen(false);
        return;
      }
      closeStartMenu();
      openShutdown();
    });
  });

  /* ---------------------------------------------------------------------
     Keyboard shortcuts
     --------------------------------------------------------------------- */
  document.addEventListener("keydown", function (e) {
    var target = e.target;
    var typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (document.querySelector("dialog[open]")) return;
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === "Escape") {
      if (startMenu && !startMenu.hidden) {
        closeStartMenu(true);
        return;
      }
      if (mqMobile.matches && sidebarIsOpen() && !document.querySelector("dialog[open]")) {
        setSidebarOpen(false);
      }
    }
  });

  /* ---------------------------------------------------------------------
     Copy link buttons
     --------------------------------------------------------------------- */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  $$("[data-copy-link]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var url = window.location.href.split("#")[0];
      var label = $("[data-copy-label]", btn);
      var done = function () {
        if (!label) return;
        var old = label.dataset.original || label.textContent;
        label.dataset.original = old;
        label.textContent = "Copied!";
        btn.classList.add("is-copied");
        window.setTimeout(function () {
          label.textContent = old;
          btn.classList.remove("is-copied");
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done).catch(function () {
          if (fallbackCopy(url)) done();
        });
      } else if (fallbackCopy(url)) {
        done();
      }
    });
  });

  $$("[data-back-to-top]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
  });

  /* ---------------------------------------------------------------------
     Article: headings, TOC, code blocks, tables, reading progress
     --------------------------------------------------------------------- */
  function slugifyHeading(text) {
    return String(text)
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "section";
  }

  function initArticle() {
    var content = $("[data-post-content]");
    if (!content) return;

    /* Wrap tables so they can scroll horizontally on small screens. */
    $$("table", content).forEach(function (table) {
      if (table.parentElement && table.parentElement.classList.contains("table-wrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "table-wrap";
      wrap.setAttribute("tabindex", "0");
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    });

    /* Heading ids, hover anchors, and the table of contents. */
    var headings = $$("h2, h3", content);
    var usedIds = {};
    var tocItems = [];
    headings.forEach(function (heading) {
      var label = heading.textContent.replace(/\s+/g, " ").trim();
      var base = heading.id || slugifyHeading(label);
      var id = base;
      var n = 2;
      while (usedIds[id] || (document.getElementById(id) && document.getElementById(id) !== heading)) {
        id = base + "-" + n;
        n++;
      }
      usedIds[id] = true;
      heading.id = id;
      var anchor = document.createElement("a");
      anchor.className = "heading-anchor";
      anchor.href = "#" + id;
      anchor.setAttribute("aria-hidden", "true");
      anchor.tabIndex = -1;
      anchor.textContent = "#";
      heading.appendChild(anchor);
      tocItems.push({ id: id, text: label, level: heading.tagName === "H2" ? 2 : 3 });
    });

    var tocHtml = tocItems.map(function (item) {
      return '<a class="toc__link toc__link--h' + item.level + '" href="#' + escapeHtml(item.id) + '" data-toc-target="' + escapeHtml(item.id) + '">' + escapeHtml(item.text) + "</a>";
    }).join("");
    $$("[data-toc]").forEach(function (nav) { nav.innerHTML = tocHtml; });

    if (!tocItems.length) {
      $$(".toc-mobile, .post-aside").forEach(function (el) { el.hidden = true; });
      var grid = $(".post-grid");
      if (grid) grid.classList.add("post-grid--no-toc");
    }

    /* Code blocks: label + copy button. Skip Mermaid sources. */
    $$("div.highlighter-rouge", content).forEach(function (block) {
      if (block.classList.contains("language-mermaid") || block.closest(".language-mermaid")) return;
      if (block.parentElement && block.parentElement.classList.contains("code-block")) return;
      var lang = "";
      block.classList.forEach(function (cls) {
        if (cls.indexOf("language-") === 0) lang = cls.slice(9);
      });
      var wrap = document.createElement("div");
      wrap.className = "code-block";
      block.parentNode.insertBefore(wrap, block);
      wrap.appendChild(block);

      var head = document.createElement("div");
      head.className = "code-head";
      var label = document.createElement("span");
      label.className = "code-lang";
      label.textContent = (lang || "code").replace("plaintext", "text");
      var copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "code-copy";
      copyBtn.setAttribute("aria-label", "Copy code to clipboard");
      copyBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-copy"></use></svg><span>Copy</span>';
      head.appendChild(label);
      head.appendChild(copyBtn);
      wrap.insertBefore(head, block);

      var pre = block.querySelector("pre");
      if (pre) pre.setAttribute("tabindex", "0");

      copyBtn.addEventListener("click", function () {
        var codeEl = block.querySelector("code") || block;
        var text = codeEl.innerText;
        var finish = function (ok) {
          if (!ok) return;
          copyBtn.classList.add("is-copied");
          var use = copyBtn.querySelector("use");
          var span = copyBtn.querySelector("span");
          if (use) use.setAttribute("href", "#i-check");
          if (span) span.textContent = "Copied!";
          window.setTimeout(function () {
            copyBtn.classList.remove("is-copied");
            if (use) use.setAttribute("href", "#i-copy");
            if (span) span.textContent = "Copy";
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { finish(true); }).catch(function () {
            finish(fallbackCopy(text));
          });
        } else {
          finish(fallbackCopy(text));
        }
      });
    });

    /* Reading progress + active TOC entry. */
    var bars = $$("[data-reading-bar]");
    var miniBars = $$("[data-reading-bar-mini]");
    var percents = $$("[data-reading-percent]");
    var ticking = false;

    function updateReading() {
      ticking = false;
      var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
      var rect = content.getBoundingClientRect();
      var start = scrollTop + rect.top - 110;
      var total = content.offsetHeight - window.innerHeight + 220;
      var pct = total > 0 ? ((scrollTop - start) / total) * 100 : 100;
      pct = Math.max(0, Math.min(100, pct));
      var rounded = Math.round(pct);
      bars.forEach(function (bar) { bar.style.width = pct.toFixed(2) + "%"; });
      miniBars.forEach(function (bar) { bar.style.width = pct.toFixed(2) + "%"; });
      percents.forEach(function (el) { el.textContent = rounded + "%"; });

      if (tocItems.length) {
        var activeId = tocItems[0].id;
        for (var i = 0; i < tocItems.length; i++) {
          var heading = document.getElementById(tocItems[i].id);
          if (heading && heading.getBoundingClientRect().top <= 150) activeId = tocItems[i].id;
          else break;
        }
        $$(".toc__link").forEach(function (link) {
          link.classList.toggle("is-active", link.dataset.tocTarget === activeId);
        });
      }
    }

    function requestReadingUpdate() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateReading);
    }

    window.addEventListener("scroll", requestReadingUpdate, { passive: true });
    window.addEventListener("resize", requestReadingUpdate);
    updateReading();
  }

  initArticle();
})();
