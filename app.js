(function () {
  "use strict";

  var root = document.documentElement;
  var i18n = window.EXELYN_I18N || { languages: [], messages: {}, meta: {} };
  var messages = i18n.messages || {};
  var languageCodes = new Set(Object.keys(messages));
  var storageKey = "exelyn-language";
  var currentLang = "en";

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

  var initial = "en";
  try {
    var stored = localStorage.getItem(storageKey);
    if (stored && languageCodes.has(stored)) initial = stored;
    else if ((navigator.language || "").toLowerCase().indexOf("id") === 0) initial = "id";
  } catch (error) {}

  applyLanguage(initial, false);
})();
