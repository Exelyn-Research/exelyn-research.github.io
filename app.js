(() => {
  "use strict";

  const root = document.documentElement;
  const header = document.querySelector("[data-header]");
  const nav = document.querySelector("[data-nav]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const esc = (value) => value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const tokenPattern = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(@[A-Za-z_][\w]*)|(\b(?:fn|struct|requires|ensures|invariant|old|import|let|mut|return|match|extern|pub|if|else|for|while|test|const|true|false|null|in|as)\b)|(\b(?:int|str|bool|float|void|Result|Ticket|HttpRequest|HttpResponse|Map|cstr|Ptr|Decision)\b)|(\b\d+\b)/g;

  function highlight(source) {
    let output = "";
    let cursor = 0;
    for (const match of source.matchAll(tokenPattern)) {
      output += esc(source.slice(cursor, match.index));
      const token = match[0];
      let className = "";
      if (match[1]) className = "tok-comment";
      else if (match[2]) className = "tok-string";
      else if (match[3]) className = "tok-attr";
      else if (match[4]) className = "tok-keyword";
      else if (match[5]) className = "tok-type";
      else if (match[6]) className = "tok-num";
      output += className ? `<span class="${className}">${esc(token)}</span>` : esc(token);
      cursor = match.index + token.length;
    }
    output += esc(source.slice(cursor));
    return output;
  }

  const labData = {
    policy_gate: {
      label: "policy_gate.lyn",
      code: `import std.net.http

struct Ticket {
    id: str
    limit: int
    invariant id != ""
    invariant limit > 0
}

fn admit(ticket: Ticket, path: str) -> Result<bool>
    requires ticket.id != ""
    requires path.starts_with("/api/")
    ensures result.is_ok() || result.is_err()
{
    if path == "/etc/passwd" {
        return err("path escape denied")
    }
    match policy.evaluate(ticket, path) {
        ok(decision) => return ok(decision == "ALLOW")
        err(reason) => return err(reason)
    }
}

@link("c")
extern "C" fn getpid() -> int`,
      verify: {
        ok: true,
        file: "policy_gate.lyn",
        contracts: { checked: 7, proved: 7, failed: 0 },
        solver: { name: "z3", result: "unsat", obligations: 7 },
        diagnostics: [],
        elapsed_ms: 18
      },
      violation: {
        ok: false,
        file: "policy_gate.lyn",
        contracts: { checked: 7, proved: 6, failed: 1 },
        solver: { name: "z3", result: "sat", obligations: 7 },
        diagnostics: [{
          severity: "error",
          code: "E_CONTRACT_REQUIRES",
          line: 14,
          column: 5,
          message: "precondition of `admit` may be violated: requires path.starts_with(\"/api/\"), got path = \"/etc/passwd\"",
          hint: "guard the call site or add a precondition that proves the path prefix"
        }],
        elapsed_ms: 21
      }
    },
    ffi_wasm: {
      label: "ffi_wasm.lyn",
      code: `import std.io

@link("m")
extern "C" fn cos(x: float) -> float

@link("c")
extern "C" fn strlen(s: cstr) -> int
    requires s != null
    ensures result >= 0

fn main() -> int {
    let n = strlen("hello")
    io.println("len={n} cos0={cos(0.0)}")
    return 0
}

// WASI path: lyn build src/main.lyn --target wasm32-wasi -o app.wasm`,
      verify: {
        ok: true,
        file: "ffi_wasm.lyn",
        contracts: { checked: 4, proved: 4, failed: 0 },
        solver: { name: "z3", result: "unsat", obligations: 4 },
        diagnostics: [],
        elapsed_ms: 12
      },
      violation: {
        ok: false,
        file: "ffi_wasm.lyn",
        contracts: { checked: 4, proved: 3, failed: 1 },
        solver: { name: "z3", result: "sat", obligations: 4 },
        diagnostics: [{
          severity: "error",
          code: "E_CONTRACT_REQUIRES",
          line: 7,
          column: 5,
          message: "precondition of `strlen` may be violated: requires s != null, got s = null",
          hint: "reject null at the boundary or widen the contract"
        }],
        elapsed_ms: 14
      }
    },
    http_service: {
      label: "http_service.lyn",
      code: `import std.json
import std.net.http

fn health(req: HttpRequest) -> HttpResponse {
    let body = json.object()
    json.set_bool(body, "ok", true)
    json.set_str(body, "service", "lyn")
    return http.json(200, json.encode(body))
}

fn main() -> int {
    let srv = http.server()

    // Token bucket per client IP: 30 requests / 60 seconds.
    srv.rate_limit("/api/playground", 30, 60)
    srv.get("/api/health", health)

    let greeting = "pong"
    srv.get("/api/ping", |req: HttpRequest| http.text(200, greeting))

    http.serve(srv, 8080)?
    return 0
}`,
      verify: {
        ok: true,
        file: "http_service.lyn",
        contracts: { checked: 5, proved: 5, failed: 0 },
        solver: { name: "z3", result: "unsat", obligations: 5 },
        diagnostics: [],
        elapsed_ms: 24
      },
      violation: {
        ok: false,
        file: "http_service.lyn",
        contracts: { checked: 5, proved: 4, failed: 1 },
        solver: { name: "z3", result: "sat", obligations: 5 },
        diagnostics: [{
          severity: "error",
          code: "E_RATE_LIMIT_UNBOUNDED",
          line: 15,
          column: 5,
          message: "rate-limit window is not bounded for /api/playground",
          hint: "use srv.rate_limit(prefix, max_requests, window_sec) with a positive window"
        }],
        elapsed_ms: 27
      }
    }
  };

  const labCode = document.querySelector("#lab-code code");
  const labFileLabel = document.querySelector("#lab-file-label");
  const labOutput = document.querySelector("#lab-output");
  const labStatus = document.querySelector("#lab-status");
  const fileTabs = [...document.querySelectorAll("[data-file]")];
  let activeFile = "policy_gate";
  let labTimer;
  let labMode = "idle";
  let copied = false;

  const i18n = window.EXELYN_I18N;
  const languageCodes = new Set((i18n?.languages || []).map((item) => item.code));
  const langPicker = document.querySelector("[data-lang-picker]");
  const langToggle = document.querySelector("[data-lang-toggle]");
  const langMenu = document.querySelector("[data-lang-menu]");
  const langCode = document.querySelector("[data-lang-code]");
  const langOptions = [...document.querySelectorAll("[data-lang]")];
  const copyButton = document.querySelector("[data-copy-install]");
  const copyLabel = copyButton?.querySelector("[data-copy-label]");
  const metaDescription = document.querySelector('meta[name="description"]');
  const textOriginals = new WeakMap();
  const attributeOriginals = new WeakMap();

  function normalizeLang(value) {
    return languageCodes.has(value) ? value : "en";
  }

  function storedLang() {
    try {
      return localStorage.getItem("exelyn-lang");
    } catch {
      return null;
    }
  }

  function detectLang() {
    const browser = (navigator.language || "en").slice(0, 2).toLowerCase();
    return normalizeLang(storedLang() || browser);
  }

  let currentLang = detectLang();

  function getUi() {
    return i18n?.ui?.[currentLang] || i18n?.ui?.en || {
      selectLanguage: "Select language",
      language: "Language",
      copy: "Copy",
      copied: "Copied",
      ready: "READY",
      running: "RUNNING",
      pass: "PASS",
      fail: "FAIL",
      labReady: "Ready. Run the verifier or trigger a contract violation.",
      runningLines: "resolving contracts...\nsolving obligations with z3...",
      measurement: "measurement",
      measurements: "measurements"
    };
  }

  function translateTextNodes() {
    const skip = "pre, code, script, style, [data-i18n-skip], .lang-menu";
    const messages = i18n?.messages?.[currentLang] || {};
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest(skip)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      if (!textOriginals.has(node)) textOriginals.set(node, node.nodeValue);
      const original = textOriginals.get(node);
      const key = original.trim();
      if (currentLang === "en") {
        node.nodeValue = original;
      } else {
        const translated = messages[key];
        node.nodeValue = translated ? original.replace(key, translated) : original;
      }
    }
  }

  function translateAttributes() {
    const attributes = ["aria-label", "alt", "title", "placeholder"];
    const messages = i18n?.attributes?.[currentLang] || {};
    document.querySelectorAll("[aria-label], [alt], [title], [placeholder]").forEach((element) => {
      let originals = attributeOriginals.get(element);
      if (!originals) {
        originals = {};
        attributeOriginals.set(element, originals);
      }
      for (const attribute of attributes) {
        if (!element.hasAttribute(attribute)) continue;
        if (!(attribute in originals)) originals[attribute] = element.getAttribute(attribute);
        const original = originals[attribute];
        const key = original.trim();
        if (!key) continue;
        const translated = messages[key];
        element.setAttribute(attribute, currentLang === "en" ? original : (translated || original));
      }
    });
  }

  function syncDynamicLanguage() {
    const ui = getUi();
    if (labMode === "idle") {
      labOutput.textContent = "$ lyn verify " + labData[activeFile].label + " --ai-json\n\n" + ui.labReady;
      setLabStatus("ready");
    } else if (labMode === "running") {
      labOutput.textContent = "$ lyn verify " + labData[activeFile].label + " --ai-json\n\n" + ui.runningLines;
      setLabStatus("running");
    } else {
      setLabStatus(labMode);
    }
    if (copyLabel) copyLabel.textContent = copied ? ui.copied : ui.copy;
    updateTelemetryCount();
  }

  function applyLanguage(lang, persist = false) {
    currentLang = normalizeLang(lang);
    root.lang = currentLang;
    root.dir = "ltr";
    root.dataset.lang = currentLang;
    const meta = i18n?.meta?.[currentLang] || i18n?.meta?.en;
    if (meta) {
      document.title = meta.title;
      metaDescription?.setAttribute("content", meta.description);
    }
    translateTextNodes();
    translateAttributes();
    const ui = getUi();
    langToggle?.setAttribute("aria-label", ui.selectLanguage);
    langMenu?.setAttribute("aria-label", ui.language);
    if (langCode) langCode.textContent = (i18n?.languages || []).find((item) => item.code === currentLang)?.short || "EN";
    langOptions.forEach((option) => option.setAttribute("aria-selected", String(option.dataset.lang === currentLang)));
    syncDynamicLanguage();
    if (persist) {
      try {
        localStorage.setItem("exelyn-lang", currentLang);
      } catch {
        /* Storage can be unavailable in private or file contexts. */
      }
    }
  }

  function setLabStatus(state = "ready") {
    labStatus.textContent = getUi()[state] || state.toUpperCase();
    labStatus.dataset.status = state;
  }

  function setLabOutput(value, state = "ready") {
    labMode = state;
    labOutput.textContent = value;
    labOutput.classList.toggle("is-error", state === "fail");
    setLabStatus(state);
  }

  function selectFile(key) {
    activeFile = key;
    const data = labData[key];
    fileTabs.forEach((tab) => {
      const selected = tab.dataset.file === key;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    labFileLabel.textContent = data.label;
    labCode.innerHTML = highlight(data.code);
    labMode = "idle";
    labOutput.textContent = "$ lyn verify " + data.label + " --ai-json\n\n" + getUi().labReady;
    labOutput.classList.remove("is-error");
    setLabStatus("ready");
  }

  function runLab(kind) {
    const data = labData[activeFile];
    const result = kind === "verify" ? data.verify : data.violation;
    window.clearTimeout(labTimer);
    labMode = "running";
    setLabStatus("running");
    labOutput.classList.remove("is-error");
    labOutput.textContent = "$ lyn verify " + data.label + " --ai-json\n\n" + getUi().runningLines;
    labTimer = window.setTimeout(() => {
      setLabOutput(JSON.stringify(result, null, 2), result.ok ? "pass" : "fail");
    }, reduceMotion.matches ? 0 : 280);
  }

  fileTabs.forEach((tab) => tab.addEventListener("click", () => selectFile(tab.dataset.file)));
  document.querySelector("[data-run-verify]")?.addEventListener("click", () => runLab("verify"));
  document.querySelector("[data-run-violation]")?.addEventListener("click", () => runLab("violation"));
  selectFile(activeFile);

  document.querySelector("[data-copy-install]")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const label = button.querySelector("[data-copy-label]");
    const command = "curl -fsSL https://raw.githubusercontent.com/Exelyn-Research/lyn-lang/refs/tags/v1.2.0/install.sh | sh";
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const area = document.createElement("textarea");
      area.value = command;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    copied = true;
    label.textContent = getUi().copied;
    button.classList.add("is-copied");
    window.setTimeout(() => {
      copied = false;
      label.textContent = getUi().copy;
      button.classList.remove("is-copied");
    }, 1600);
  });

  const doctorToggle = document.querySelector("[data-doctor-toggle]");
  const doctorOutput = document.querySelector("#doctor-output");
  doctorToggle?.addEventListener("click", () => {
    const open = doctorOutput.hidden;
    doctorOutput.hidden = !open;
    doctorToggle.setAttribute("aria-expanded", String(open));
  });

  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const telemetryCards = [...document.querySelectorAll("[data-category]")];
  const telemetryCount = document.querySelector("[data-telemetry-count]");

  function updateTelemetryCount() {
    const ui = getUi();
    const visible = telemetryCards.filter((card) => !card.hidden).length;
    telemetryCount.textContent = `${visible} ${visible === 1 ? ui.measurement : ui.measurements}`;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      let visible = 0;
      telemetryCards.forEach((card) => {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;
        card.classList.toggle("is-entering", show);
        if (show) {
          visible += 1;
          window.requestAnimationFrame(() => card.classList.remove("is-entering"));
        }
      });
      updateTelemetryCount();
    });
  });

  const sectionLinks = [...document.querySelectorAll("[data-section]")];
  const sections = sectionLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  function syncActiveSection() {
    if (!sections.length) return;
    const threshold = window.scrollY + (header?.offsetHeight || 64) + 70;
    let active = "";
    for (const section of sections) {
      if (section.offsetTop <= threshold) active = section.id;
    }
    sectionLinks.forEach((link) => {
      const isActive = link.dataset.section === active;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  let scrollFrame = 0;
  window.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      syncActiveSection();
      header?.classList.toggle("is-scrolled", window.scrollY > 12);
      scrollFrame = 0;
    });
  }, { passive: true });
  syncActiveSection();

  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
    document.body.classList.toggle("menu-open", open);
  }

  menuToggle?.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (!mobileNav || mobileNav.hidden) return;
    if (!mobileNav.contains(event.target) && !menuToggle?.contains(event.target)) setMenu(false);
  });

  function setLangMenu(open) {
    if (!langToggle || !langMenu) return;
    langToggle.setAttribute("aria-expanded", String(open));
    langMenu.hidden = !open;
    if (open) {
      const selected = langOptions.find((option) => option.dataset.lang === currentLang) || langOptions[0];
      selected?.focus();
    }
  }

  langToggle?.addEventListener("click", () => {
    setLangMenu(langToggle.getAttribute("aria-expanded") !== "true");
  });
  langOptions.forEach((option) => {
    option.addEventListener("click", () => {
      applyLanguage(option.dataset.lang, true);
      setLangMenu(false);
      langToggle?.focus();
    });
  });
  document.addEventListener("click", (event) => {
    if (!langPicker || langMenu?.hidden) return;
    if (!langPicker.contains(event.target)) setLangMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setLangMenu(false);
  });

  const pointerQuery = window.matchMedia("(pointer: fine)");
  let pointerFrame = 0;
  let pointerX = 0;
  let pointerY = 0;
  window.addEventListener("pointermove", (event) => {
    if (!pointerQuery.matches) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      root.style.setProperty("--mouse-x", `${pointerX}px`);
      root.style.setProperty("--mouse-y", `${pointerY}px`);
      pointerFrame = 0;
    });
  }, { passive: true });

  document.querySelectorAll(".glass").forEach((surface) => {
    surface.addEventListener("pointermove", (event) => {
      if (!pointerQuery.matches) return;
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty("--gx", `${event.clientX - rect.left}px`);
      surface.style.setProperty("--gy", `${event.clientY - rect.top}px`);
    }, { passive: true });
  });

  applyLanguage(currentLang);
})();
