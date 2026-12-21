(function () {
  "use strict";

  var root = document.documentElement;
  var i18n = window.EXELYN_I18N || { languages: [], messages: {}, meta: {} };
  var messages = i18n.messages || {};
  var languageCodes = new Set(Object.keys(messages));
  var storageKey = "exelyn-language";
  var currentLang = "en";
  var ecosystemRepositories = {
    mcp: "https://github.com/Exelyn-Research/lyn-mcp",
    supabase: "https://github.com/Exelyn-Research/lyn-supabase",
    vercel: "https://github.com/Exelyn-Research/lyn-vercel-starter"
  };

  function hydrateEcosystemLinks() {
    document.querySelectorAll("[data-ecosystem-link]").forEach(function (link) {
      var repository = ecosystemRepositories[link.getAttribute("data-ecosystem-link")];
      if (repository) link.setAttribute("href", repository);
    });
  }

  var languageButtons = Array.prototype.slice.call(document.querySelectorAll("[data-lang]"));
  var menuToggle = document.querySelector("[data-menu-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");
  var menuLabel = document.querySelector("[data-menu-label]");
  var header = document.querySelector("[data-header]");

  function normalizeLang(lang) {
    return languageCodes.has(lang) ? lang : "en";
  }

  function translate(key) {
    var table = messages[currentLang] || messages.en || {};
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    var fallback = messages.en || {};
    return Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : "";
  }

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    if (menuLabel) menuLabel.textContent = translate(open ? "nav.closeMenu" : "nav.openMenu");
  }

  function applyLanguage(lang, persist) {
    currentLang = normalizeLang(lang);
    root.lang = currentLang;
    root.dataset.locale = currentLang;

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
      var value = translate(element.getAttribute("data-i18n"));
      if (value) element.textContent = value;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (element) {
      var value = translate(element.getAttribute("data-i18n-aria"));
      if (value) element.setAttribute("aria-label", value);
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(function (element) {
      var value = translate(element.getAttribute("data-i18n-alt"));
      if (value) element.setAttribute("alt", value);
    });

    var meta = (i18n.meta && (i18n.meta[currentLang] || i18n.meta.en)) || {};
    if (meta.title) document.title = meta.title;
    var description = document.querySelector('meta[name="description"]');
    if (description && meta.description) description.setAttribute("content", meta.description);

    languageButtons.forEach(function (button) {
      var active = button.getAttribute("data-lang") === currentLang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    setMenu(menuToggle && menuToggle.getAttribute("aria-expanded") === "true");
    renderVerifier();
    if (publicationDialog && publicationDialog.open && activePublication) {
      renderPublication(activePublication);
    }

    if (persist) {
      try { localStorage.setItem(storageKey, currentLang); } catch (error) {}
    }
  }

  languageButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      applyLanguage(button.getAttribute("data-lang"), true);
    });
  });

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var open = menuToggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) {
        var firstLink = mobileNav.querySelector("a");
        if (firstLink) firstLink.focus();
      }
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });

    document.addEventListener("click", function (event) {
      if (menuToggle.getAttribute("aria-expanded") !== "true") return;
      if (mobileNav.contains(event.target) || menuToggle.contains(event.target)) return;
      setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
      setMenu(false);
      menuToggle.focus();
    });
  }

  if (header) {
    var updateHeader = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  var showcaseTabs = Array.prototype.slice.call(document.querySelectorAll("[data-showcase-tab]"));
  var showcasePanels = Array.prototype.slice.call(document.querySelectorAll("[data-showcase-panel]"));
  var verifierState = "valid";
  var verifierButtons = Array.prototype.slice.call(document.querySelectorAll("[data-verifier-state]"));
  var verifierCode = document.querySelector("[data-verifier-code]");
  var verifierTitle = document.querySelector("[data-verifier-title]");
  var verifierBody = document.querySelector("[data-verifier-body]");
  var verifierJson = document.querySelector("[data-verifier-json]");
  var verifierStateLabel = document.querySelector("[data-verifier-state-label]");
  var verifierOutput = document.querySelector(".verifier-output");
  var agentLines = Array.prototype.slice.call(document.querySelectorAll("[data-agent-line]"));
  var agentReplay = document.querySelector("[data-agent-replay]");
  var agentTimers = [];
  var publicationDialog = document.querySelector("[data-publication-dialog]");
  var publicationOpeners = Array.prototype.slice.call(document.querySelectorAll("[data-publication-open]"));
  var activePublication = null;
  var publicationTrigger = null;
  var publicationMap = {
    one: {
      title: "publications.one.title",
      meta: "publications.one.meta",
      year: "2026",
      abstract: ["publications.one.abstract1", "publications.one.abstract2", "publications.one.abstract3"],
      href: "https://exelynresearch.medium.com/from-compiler-to-production-scaling-lyn-to-v1-2-0-inside-a-deterministic-ai-agent-kernel-e69be945fff1",
      label: "publications.one.full"
    },
    two: {
      title: "publications.two.title",
      meta: "publications.two.meta",
      year: "2026",
      abstract: ["publications.two.abstract1", "publications.two.abstract2", "publications.two.abstract3"],
      href: "https://exelynresearch.medium.com/deterministic-systems-verified-by-contract-introducing-lyn-v1-0-0-584c4b4e04fc",
      label: "publications.two.full"
    },
    three: {
      title: "publications.three.title",
      meta: "publications.three.meta",
      year: "2026",
      abstract: ["publications.three.abstract1", "publications.three.abstract2", "publications.three.abstract3"],
      href: "https://github.com/Exelyn-Research/lyn-lang/tree/main/tests/enterprise",
      label: "publications.three.full"
    }
  };

  function selectShowcase(name) {
    showcaseTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-showcase-tab") === name;
      tab.setAttribute("aria-selected", String(active));
      tab.classList.toggle("is-active", active);
    });
    showcasePanels.forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-showcase-panel") !== name;
    });
  }

  function highlightJson(text) {
    var escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return escaped.replace(/("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?/g, function (match, stringValue, colon, literal) {
      if (stringValue) {
        var className = colon ? "json-key" : "json-string";
        return '<span class="' + className + '">' + stringValue + "</span>" + (colon || "");
      }
      if (literal) return '<span class="json-bool">' + match + "</span>";
      return '<span class="json-num">' + match + "</span>";
    });
  }

  function renderVerifier() {
    var violation = verifierState === "violation";
    if (verifierTitle) verifierTitle.textContent = translate(violation ? "showcase.lyn.violationTitle" : "showcase.lyn.validTitle");
    if (verifierBody) verifierBody.textContent = translate(violation ? "showcase.lyn.violationBody" : "showcase.lyn.validBody");
    if (verifierStateLabel) verifierStateLabel.textContent = translate(violation ? "showcase.lyn.violationState" : "showcase.lyn.validState");
    if (verifierCode) verifierCode.classList.toggle("is-violation", violation);
    if (verifierOutput) {
      verifierOutput.classList.toggle("is-valid", !violation);
      verifierOutput.classList.toggle("is-violation", violation);
    }
    verifierButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-verifier-state") === verifierState));
    });
    if (verifierJson) {
      var payload = violation ? {
        ok: false,
        errors: 1,
        warnings: 0,
        diagnostics: [{
          code: "E2003",
          kind: "contract",
          severity: "error",
          message: translate("showcase.lyn.json.violation"),
          line: 3,
          column: 5,
          hint: translate("showcase.lyn.json.hint")
        }]
      } : {
        ok: true,
        errors: 0,
        warnings: 0,
        diagnostics: [],
        proof: { solver: "z3", obligations: 3, status: "discharged" }
      };
      verifierJson.innerHTML = highlightJson(JSON.stringify(payload, null, 2));
    }
  }

  function replayAgent() {
    agentTimers.forEach(function (timer) { window.clearTimeout(timer); });
    agentTimers = [];
    agentLines.forEach(function (line) { line.classList.remove("is-lit"); });
    agentLines.forEach(function (line, index) {
      agentTimers.push(window.setTimeout(function () {
        line.classList.add("is-lit");
      }, 120 + index * 180));
    });
  }

  function renderPublication(key) {
    var entry = publicationMap[key];
    if (!entry || !publicationDialog) return;
    var title = publicationDialog.querySelector("[data-publication-title]");
    var meta = publicationDialog.querySelector("[data-publication-meta]");
    var link = publicationDialog.querySelector("[data-publication-link]");
    var label = publicationDialog.querySelector("[data-publication-link-label]");
    var abstracts = publicationDialog.querySelectorAll("[data-publication-abstract]");
    if (title) title.textContent = translate(entry.title);
    if (meta) meta.textContent = translate(entry.meta) + " · " + entry.year;
    abstracts.forEach(function (paragraph, index) {
      paragraph.textContent = translate(entry.abstract[index] || "");
    });
    if (link) link.setAttribute("href", entry.href);
    if (label) label.textContent = translate(entry.label);
  }

  function closePublication() {
    if (!publicationDialog) return;
    if (typeof publicationDialog.close === "function") publicationDialog.close();
    else publicationDialog.removeAttribute("open");
    document.body.classList.remove("modal-open");
  }

  showcaseTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      selectShowcase(tab.getAttribute("data-showcase-tab"));
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" && event.key !== "Home" && event.key !== "End") return;
      event.preventDefault();
      var next = index;
      if (event.key === "ArrowRight") next = (index + 1) % showcaseTabs.length;
      if (event.key === "ArrowLeft") next = (index - 1 + showcaseTabs.length) % showcaseTabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = showcaseTabs.length - 1;
      showcaseTabs[next].focus();
      selectShowcase(showcaseTabs[next].getAttribute("data-showcase-tab"));
    });
  });

  verifierButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      verifierState = button.getAttribute("data-verifier-state") || "valid";
      renderVerifier();
    });
  });

  if (agentReplay) agentReplay.addEventListener("click", replayAgent);

  publicationOpeners.forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault();
      activePublication = button.getAttribute("data-publication-open");
      publicationTrigger = button;
      renderPublication(activePublication);
      if (typeof publicationDialog.showModal === "function" && !publicationDialog.open) {
        publicationDialog.showModal();
      } else {
        publicationDialog.setAttribute("open", "");
      }
      document.body.classList.add("modal-open");
      var close = publicationDialog.querySelector("[data-publication-close]");
      if (close) close.focus();
    });
  });

  if (publicationDialog) {
    var publicationClose = publicationDialog.querySelector("[data-publication-close]");
    if (publicationClose) publicationClose.addEventListener("click", closePublication);
    publicationDialog.addEventListener("click", function (event) {
      if (event.target === publicationDialog) closePublication();
    });
    publicationDialog.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      if (publicationTrigger) publicationTrigger.focus();
      activePublication = null;
    });
  }

  document.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    var card = event.target && event.target.closest ? event.target.closest(".glass") : null;
    if (!card) return;
    var rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    card.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width * 100).toFixed(1) + "%");
    card.style.setProperty("--my", ((event.clientY - rect.top) / rect.height * 100).toFixed(1) + "%");
  }, { passive: true });

  renderVerifier();

  var initial = "en";
  try {
    var stored = localStorage.getItem(storageKey);
    if (stored && languageCodes.has(stored)) initial = stored;
    else if ((navigator.language || "").toLowerCase().indexOf("id") === 0) initial = "id";
  } catch (error) {}

  hydrateEcosystemLinks();
  applyLanguage(initial, false);
})();
