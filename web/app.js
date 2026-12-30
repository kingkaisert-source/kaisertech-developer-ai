"use strict";

document.addEventListener("DOMContentLoaded", () => {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {}), { once: true });
  }

  // ChatGPT-style responsive navigation: persistent sidebar on desktop, drawer on mobile.
  const menuToggle = document.querySelector(".menu-toggle");
  const sidebar = document.querySelector(".sidebar");
  const isMobileMenu = () => window.matchMedia("(max-width: 1100px)").matches;
  const syncMenuState = () => {
    if (!menuToggle) return;
    const open = isMobileMenu()
      ? document.body.classList.contains("menu-open")
      : !document.body.classList.contains("sidebar-collapsed");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Funga menyu" : "Fungua menyu");
    const icon = menuToggle.querySelector('[aria-hidden="true"]');
    if (icon) icon.textContent = open ? "×" : "☰";
  };
  const closeMobileMenu = () => {
    document.body.classList.remove("menu-open");
    syncMenuState();
  };
  if (menuToggle && sidebar) {
    menuToggle.addEventListener("click", () => {
      if (isMobileMenu()) {
        document.body.classList.toggle("menu-open");
      } else {
        document.body.classList.toggle("sidebar-collapsed");
      }
      syncMenuState();
    });
    sidebar.querySelectorAll("nav a, .sidebar-new-chat, .sidebar-search, .sidebar-profile").forEach((link) => {
      link.addEventListener("click", () => {
        if (isMobileMenu()) closeMobileMenu();
      });
    });
    document.addEventListener("click", (event) => {
      if (isMobileMenu() && document.body.classList.contains("menu-open") &&
          !sidebar.contains(event.target) && !menuToggle.contains(event.target)) closeMobileMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isMobileMenu()) closeMobileMenu();
    });
    window.addEventListener("resize", syncMenuState);
    syncMenuState();
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const mainContent = document.querySelector(".main-content");
  const pageTitle = document.getElementById("page-title");
  const pageMap = {
    home: ["home", "Kaiser Developer Agent"],
    "agent-workspace": ["agent-workspace", "Kaiser Developer Agent"],
    "project-builder": ["project-builder", "Project Builder"],
    "repository-scanner": ["repository-scanner", "Repository Scanner"],
    "website-studio": ["website-studio", "Website Studio"],
    "user-dashboard": ["user-dashboard", "Dashibodi"],
    profile: ["profile", "Wasifu"],
    "user-settings": ["user-settings", "Mipangilio"],
    examples: ["examples", "Mifano ya kazi"],
    about: ["about", "Kuhusu KTS"],
    workbench: ["workbench", "Code Editor"],
    "account-access": ["account-access", "Akaunti"]
  };
  const getRouteFromLocation = () => {
    const key = (window.location.hash || "#home").slice(1);
    return pageMap[key] ? key : "home";
  };
  const showPage = (key) => {
    let route = pageMap[key] ? key : "home";
    const auth = window.KTSAuth;
    if (auth && auth.configured && auth.isReady() && !auth.canAccess(route)) {
      try { sessionStorage.setItem("kts-auth-return-route", route); } catch (_) {}
      history.replaceState(null, "", window.location.pathname + window.location.search + "#account-access");
      route = "account-access";
    }
    const [targetId, title] = pageMap[route];
    const target = document.getElementById(targetId);
    if (!mainContent || !target) return false;
    // Each route target is its own page root. Do not select an ancestor section:
    // nested panels (such as Local AI) must not capture unrelated routes.
    const page = target;
    Array.from(mainContent.children).forEach((child) => child.classList.remove("page-active"));
    const isHome = route === "home";
    mainContent.classList.toggle("page-home", isHome);
    mainContent.classList.toggle("page-section", !isHome);
    if (!isHome) {
      page.classList.add("page-active");
      const header = document.getElementById("page-topbar");
      if (header) header.classList.add("page-active");
      if (pageTitle) pageTitle.textContent = title;
    }
    document.querySelectorAll(".nav-item").forEach((item) => {
      const active = item.getAttribute("href") === "#" + route;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    document.title = isHome ? "Kaiser Developer Agent | KTS" : title + " | Kaiser Developer Agent";
    window.scrollTo({top: 0, behavior: "auto"});
    return true;
  };
  const navigateTo = (key) => {
    const route = pageMap[key] ? key : "home";
    const nextHash = route === "home" ? "" : "#" + route;
    if (window.location.hash !== nextHash) history.pushState({route}, "", window.location.pathname + window.location.search + nextHash);
    showPage(route);
    if (isMobileMenu()) closeMobileMenu();
  };
  const navLinks = document.querySelectorAll(".sidebar nav a.nav-item, .sidebar-search, .sidebar .brand");
  navLinks.forEach((link) => link.addEventListener("click", (event) => {
    const href = link.getAttribute("href") || "#home";
    if (!href.startsWith("#")) return;
    const key = href.slice(1) || "home";
    if (!pageMap[key]) return;
    event.preventDefault();
    navigateTo(key);
  }));
  window.addEventListener("hashchange", () => showPage(getRouteFromLocation()));
  window.addEventListener("popstate", () => showPage(getRouteFromLocation()));
  showPage(getRouteFromLocation());

  const taskInput = document.getElementById("task-input");
  const planButton = document.getElementById("plan-button");
  const taskPlan = document.getElementById("task-plan");
  const planStatus = document.getElementById("plan-status");
  if (planButton) planButton.addEventListener("click", () => {
    const request = taskInput.value.trim();
    taskPlan.replaceChildren();
    if (!request) {
      planStatus.textContent = "Andika kwanza hitaji la programu.";
      taskInput.focus();
      return;
    }
    const engine = window.KTSProjectIntelligence;
    if (!engine) {
      planStatus.textContent = "Injini ya uchambuzi haijapakiwa. Pakia upya ukurasa.";
      return;
    }
    const requirements = engine.analyzeRequirements(request);
    const architecture = engine.planArchitecture(requirements);
    const lines = [
      "Kurasa zinazopendekezwa: " + architecture.pages.join(", "),
      "Vipengele: " + (architecture.features.length ? architecture.features.join(", ") : "Tovuti ya taarifa ya msingi"),
      architecture.backend,
      architecture.database,
      "Hatua inayofuata: " + architecture.nextStep,
      ...architecture.safety.map((risk) => "Tahadhari: " + risk)
    ];
    lines.forEach((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      taskPlan.appendChild(item);
    });
    planStatus.textContent = "Mahitaji yamechambuliwa na usanifu wa awali umetengenezwa. Huu ni uchambuzi wa kanuni, si AI ya modeli ya ndani.";
  });

  const editor = document.getElementById("code-editor");
  const picker = document.getElementById("file-picker");
  const fileName = document.getElementById("file-name");
  const editorStatus = document.getElementById("editor-status");
  const saveButton = document.getElementById("save-draft");
  const downloadButton = document.getElementById("download-file");
  let currentName = "rasimu.txt";
  if (picker) picker.addEventListener("change", async () => {
    const file = picker.files && picker.files[0];
    if (!file) return;
    currentName = file.name;
    editor.value = await file.text();
    fileName.textContent = currentName;
    editorStatus.textContent = "Faili limesomwa kwenye kivinjari.";
  });
  if (saveButton) saveButton.addEventListener("click", () => {
    try {
      localStorage.setItem("kts-draft:" + currentName, editor.value);
      editorStatus.textContent = "Rasimu imehifadhiwa kwenye kifaa hiki.";
    } catch (error) {
      editorStatus.textContent = "Imeshindikana kuhifadhi. Pakua faili badala yake.";
    }
  });

  const analyzeButton = document.getElementById("analyze-code");
  const analysisSummary = document.getElementById("analysis-summary");
  const analysisResults = document.getElementById("analysis-results");
  if (analyzeButton) analyzeButton.addEventListener("click", () => {
    const source = editor ? editor.value : "";
    const name = currentName.toLowerCase();
    const findings = [];
    const add = (level, title, detail) => findings.push({ level, title, detail });
    if (!source.trim()) {
      analysisSummary.textContent = "Hakuna code ya kuchunguza. Chagua faili au bandika code kwenye kihariri.";
      analysisResults.replaceChildren();
      return;
    }
    const isHtml = /\.html?$/i.test(name) || /<\s*!doctype|<\s*html/i.test(source);
    const isCss = /\.css$/i.test(name) || /(^|})\s*[^{}]+\{/m.test(source);
    const isJs = /\.m?js$/i.test(name) || /\b(const|let|var|function|=>)\b/.test(source);
    if (isHtml) {
      if (!/<!doctype\s+html>/i.test(source)) add("onyo", "DOCTYPE haipo", "Ongeza <!doctype html> mwanzoni ili kivinjari kitumie viwango vya kisasa.");
      if (!/<html[^>]*\blang\s*=/i.test(source)) add("onyo", "Lugha ya ukurasa haijaainishwa", "Weka lang=\"sw\" kwenye tag ya html kwa ufikivu.");
      if (!/<meta[^>]*name=["']viewport["']/i.test(source)) add("onyo", "Viewport haipo", "Ongeza meta viewport ili ukurasa ujipange vizuri kwenye simu.");
      if (/<img\b(?![^>]*\balt\s*=)[^>]*>/i.test(source)) add("onyo", "Picha haina alt", "Ongeza maelezo ya alt kwenye picha kwa ufikivu.");
    }
    if (isCss) {
      const opens = (source.match(/\{/g) || []).length;
      const closes = (source.match(/\}/g) || []).length;
      if (opens !== closes) add("kosa", "Mabano ya CSS hayalingani", "Mabano ya kufungua: " + opens + "; ya kufunga: " + closes + ".");
      if (/!important\b/.test(source)) add("ushauri", "Matumizi ya !important", "Kagua kama unaweza kutumia specificity au mpangilio wa CSS badala yake.");
    }
    if (isJs) {
      if (/\bdebugger\s*;?/.test(source)) add("onyo", "debugger imeachwa", "Ondoa debugger kabla ya kuchapisha toleo la matumizi.");
      if (/\beval\s*\(/.test(source)) add("kosa", "eval() imepatikana", "Epuka eval(); inaweza kufungua hatari ya kutekeleza code isiyoaminika.");
      if (/\bdocument\.write\s*\(/.test(source)) add("ushauri", "document.write() imetumika", "Tumia DOM APIs badala yake.");
      if (/\.innerHTML\s*=/.test(source)) add("ushauri", "innerHTML imekabidhiwa thamani", "Hakikisha thamani si ingizo lisiloaminika; fikiria textContent inapowezekana.");
    }
    if (/[ \t]+$/m.test(source)) add("ushauri", "Nafasi za mwisho wa mstari", "Baadhi ya mistari ina nafasi zisizohitajika mwisho.");
    if (/\bTODO\b|\bFIXME\b/i.test(source)) add("ushauri", "Alama za kazi ambazo hazijakamilika", "Kuna TODO au FIXME zinazoweza kuhitaji kufuatiliwa.");
    if (!findings.length) add("sawa", "Hakuna tatizo la kawaida lililogunduliwa", "Ukaguzi huu ni wa kanuni chache tu; bado fanya majaribio ya mradi.");
    analysisResults.replaceChildren();
    findings.forEach((finding) => {
      const item = document.createElement("li");
      item.className = "finding " + finding.level;
      const heading = document.createElement("strong");
      heading.textContent = finding.title;
      const detail = document.createElement("p");
      detail.textContent = finding.detail;
      item.append(heading, detail);
      analysisResults.appendChild(item);
    });
    const errors = findings.filter((item) => item.level === "kosa").length;
    const warnings = findings.filter((item) => item.level === "onyo").length;
    analysisSummary.textContent = "Ukaguzi umekamilika: " + errors + " kosa, " + warnings + " onyo, jumla ya matokeo " + findings.length + ".";
  });

  if (downloadButton) downloadButton.addEventListener("click", () => {
    const blob = new Blob([editor.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = currentName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    editorStatus.textContent = "Upakuaji wa faili umeanzishwa.";
  });


  const blueprintButton = document.getElementById("generate-blueprint");
  const downloadBlueprintButton = document.getElementById("download-blueprint");
  const blueprintSummary = document.getElementById("blueprint-summary");
  const blueprintArchitecture = document.getElementById("blueprint-architecture");
  const blueprintPhases = document.getElementById("blueprint-phases");
  const blueprintQuestions = document.getElementById("blueprint-questions");
  const blueprintStatus = document.getElementById("blueprint-status");
  let latestBlueprint = null;
  const renderList = (target, values, emptyText) => {
    target.replaceChildren();
    const items = values && values.length ? values : [emptyText];
    items.forEach((value) => {
      const item = document.createElement("li");
      item.textContent = value;
      target.appendChild(item);
    });
  };
  if (blueprintButton) blueprintButton.addEventListener("click", () => {
    const engine = window.KTSProjectIntelligence;
    if (!engine || typeof engine.buildProjectBlueprint !== "function") {
      blueprintStatus.textContent = "Project Builder haijapakiwa. Pakia upya ukurasa.";
      return;
    }
    const requirements = document.getElementById("project-requirements").value.trim();
    if (!requirements) {
      blueprintStatus.textContent = "Eleza kwanza website au mfumo unaotaka kujenga.";
      document.getElementById("project-requirements").focus();
      return;
    }
    latestBlueprint = engine.buildProjectBlueprint({
      projectName: document.getElementById("project-name").value,
      projectType: document.getElementById("project-type").value,
      audience: document.getElementById("project-audience").value,
      requirements
    });
    const architecture = latestBlueprint.architecture;
    blueprintSummary.textContent = "Mradi: " + latestBlueprint.projectName + " · Hali: " +
      (latestBlueprint.status === "draft" ? "Rasimu ya usanifu" : "Unahitaji ufafanuzi") +
      " · " + architecture.pages.length + " kurasa · " + architecture.features.length + " vipengele.";
    renderList(blueprintArchitecture, [
      "Frontend: " + architecture.frontend,
      "Backend: " + architecture.backend,
      "Database: " + architecture.database,
      "Kurasa: " + architecture.pages.join(", "),
      "Vipengele: " + (architecture.features.join(", ") || "Hakuna kilichotambuliwa bado"),
      "Sera ya gharama: " + latestBlueprint.costPolicy
    ], "Hakuna usanifu uliopatikana.");
    renderList(blueprintPhases, latestBlueprint.deliveryPhases, "Hakuna awamu.");
    renderList(blueprintQuestions, latestBlueprint.openQuestions, "Hakuna swali la lazima lililobainika kwa taarifa zilizopo.");
    downloadBlueprintButton.disabled = false;
    blueprintStatus.textContent = "Blueprint imetengenezwa. Kagua maswali na usanifu kabla ya kuanza code.";
  });
  if (downloadBlueprintButton) downloadBlueprintButton.addEventListener("click", () => {
    if (!latestBlueprint) return;
    const blob = new Blob([JSON.stringify(latestBlueprint, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "kts-project-blueprint.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    blueprintStatus.textContent = "Upakuaji wa blueprint umeanzishwa.";
  });


  const repositoryPicker = document.getElementById("repository-files");
  const repositoryStatus = document.getElementById("repository-status");
  const repositoryFileCount = document.getElementById("repository-file-count");
  const renderRepositoryList = (id, values, emptyText) => {
    const target = document.getElementById(id);
    target.replaceChildren();
    (values.length ? values : [emptyText]).forEach((value) => {
      const item = document.createElement("li");
      item.textContent = value;
      target.appendChild(item);
    });
  };
  if (repositoryPicker) repositoryPicker.addEventListener("change", async () => {
    const selected = Array.from(repositoryPicker.files || []);
    if (!selected.length) return;
    const maxFiles = 1500;
    const maxBytes = 2 * 1024 * 1024;
    const files = [];
    let skipped = 0;
    for (const file of selected.slice(0, maxFiles)) {
      if (file.size > maxBytes) { skipped++; continue; }
      const path = file.webkitRelativePath || file.name;
      if (/\.(png|jpe?g|gif|webp|ico|woff2?|ttf|mp4|zip|pdf|lock)$/i.test(path)) {
        files.push({ path, content: "" });
        continue;
      }
      try { files.push({ path, content: await file.text() }); }
      catch (_) { skipped++; }
    }
    const engine = window.KTSRepositoryIntelligence;
    if (!engine) {
      repositoryStatus.textContent = "Kichunguzi hakijapakiwa. Pakia upya ukurasa.";
      return;
    }
    const report = engine.analyzeProjectFiles(files);
    repositoryFileCount.textContent = "Mafaili yaliyochunguzwa: " + report.fileCount +
      " · Yaliyosalia nje: " + (skipped + Math.max(0, selected.length - maxFiles));
    repositoryStatus.textContent = "Uchambuzi umekamilika. " + report.fileCount + " mafaili yamechunguzwa ndani ya kivinjari; hakuna kilichotekelezwa au kupakiwa.";
    renderRepositoryList("repository-stacks", report.stacks, "Hakuna stack iliyotambuliwa.");
    renderRepositoryList("repository-types", Object.entries(report.fileTypes).map(([name, count]) => name + ": " + count), "Hakuna aina iliyotambuliwa.");
    renderRepositoryList("repository-findings", report.findings.map((finding) => finding.level.toUpperCase() + " · " + finding.path + " — " + finding.message), "Hakuna dalili za kawaida zilizopatikana kwenye mafaili yaliyokaguliwa.");
    renderRepositoryList("repository-recommendations", report.recommendations, "Hakuna pendekezo la msingi.");
  });

  const buildSiteButton = document.getElementById("build-site");
  const downloadSiteButton = document.getElementById("download-site");
  const sitePreview = document.getElementById("site-preview");
  const siteStatus = document.getElementById("site-status");
  let generatedSite = "";
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  if (buildSiteButton) buildSiteButton.addEventListener("click", () => {
    const company = document.getElementById("site-company").value.trim();
    const tagline = document.getElementById("site-tagline").value.trim();
    const description = document.getElementById("site-description").value.trim();
    const services = document.getElementById("site-services").value.split(",").map((item) => item.trim()).filter(Boolean);
    const phone = document.getElementById("site-whatsapp").value.replace(/\D/g, "");
    if (!company || !tagline || !description || services.length === 0) {
      siteStatus.textContent = "Jaza jina, kauli mbiu, maelezo na angalau huduma moja.";
      return;
    }
    const serviceCards = services.map((service) => '<article class="service"><h3>' + escapeHtml(service) + '</h3><p>Tunakusaidia kupata suluhisho linalolingana na mahitaji ya biashara yako.</p></article>').join("");
    const contact = /^255\d{9}$/.test(phone)
      ? '<a class="cta" href="https://wa.me/' + phone + '">Wasiliana nasi WhatsApp</a>'
      : '<p class="contact-note">Wasiliana nasi: ongeza namba rasmi ya WhatsApp ya kampuni.</p>';
    generatedSite = '<!doctype html><html lang="sw"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="' + escapeHtml(description) + '"><title>' + escapeHtml(company) + '</title><style>*{box-sizing:border-box}body{margin:0;font:16px/1.6 system-ui, sans-serif;color:#172033;background:#f7f8fa}header{padding:22px max(6%,calc((100% - 1100px)/2));display:flex;justify-content:space-between;align-items:center;background:#101827;color:#fff}header strong{font-size:20px}.hero{padding:90px 7%;text-align:center;background:linear-gradient(130deg,#10253a,#1c4960);color:#fff}.hero h1{font-size:clamp(34px,6vw,62px);line-height:1.1;max-width:850px;margin:0 auto 18px}.hero p{max-width:700px;margin:0 auto 28px;color:#d6e3ec}.cta{display:inline-block;padding:13px 22px;border-radius:9px;background:#72e0c1;color:#07151a;text-decoration:none;font-weight:800}.section{max-width:1100px;margin:auto;padding:65px 24px}.section h2{text-align:center;font-size:30px}.services{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;margin-top:28px}.service{padding:24px;border:1px solid #e0e5eb;border-radius:14px;background:#fff}.service h3{margin-top:0;color:#17334a}.service p{color:#5b6675}footer{text-align:center;padding:25px;background:#101827;color:#c5d0dc;font-size:13px}</style></head><body><header><strong>' + escapeHtml(company) + '</strong><span>Huduma za kitaalamu</span></header><main><section class="hero"><h1>' + escapeHtml(tagline) + '</h1><p>' + escapeHtml(description) + '</p>' + contact + '</section><section class="section"><h2>Huduma zetu</h2><div class="services">' + serviceCards + '</div></section></main><footer>© ' + new Date().getFullYear() + ' ' + escapeHtml(company) + '. Haki zote zimehifadhiwa.</footer></body></html>';
    sitePreview.srcdoc = generatedSite;
    downloadSiteButton.disabled = false;
    siteStatus.textContent = "Website ya mwanzo imetengenezwa. Kagua preview kabla ya kupakua.";
  });
  if (downloadSiteButton) downloadSiteButton.addEventListener("click", () => {
    if (!generatedSite) return;
    const blob = new Blob([generatedSite], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "website-kampuni.html";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    siteStatus.textContent = "Upakuaji wa website umeanzishwa.";
  });


  // User preferences are local to this browser/device; no account data is changed here.
  const settingsKey = "kts-user-settings";
  const settingName = document.getElementById("setting-name");
  const settingLanguage = document.getElementById("setting-language");
  const settingTheme = document.getElementById("setting-theme");
  const settingCompact = document.getElementById("setting-compact");
  const settingsStatus = document.getElementById("settings-status");
  const readUserSettings = () => {
    try {
      const value = JSON.parse(localStorage.getItem(settingsKey) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (_) { return {}; }
  };
  const applyUserSettings = (settings) => {
    const name = String(settings.name || "").trim().slice(0, 40);
    const theme = settings.theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", theme === "light" ? "#f4f7fa" : "#101827");
    document.documentElement.classList.toggle("compact-mode", Boolean(settings.compact));
    const greeting = document.getElementById("user-greeting");
    const summaryName = document.getElementById("user-summary-name");
    const avatar = document.getElementById("user-avatar");
    const profileName = document.getElementById("profile-page-name");
    const profileAvatar = document.getElementById("profile-page-avatar");
    const sidebarName = document.getElementById("sidebar-profile-name");
    const sidebarAvatar = document.getElementById("sidebar-avatar");
    const displayName = name || "Mtumiaji wa KTS";
    const initial = (name || "U").charAt(0).toUpperCase();
    if (profileName) profileName.textContent = displayName;
    if (profileAvatar) profileAvatar.textContent = initial;
    if (greeting) greeting.textContent = name ? "Karibu, " + name : "Karibu";
    if (summaryName) summaryName.textContent = displayName;
    if (avatar) avatar.textContent = initial;
    if (sidebarName) sidebarName.textContent = displayName;
    if (sidebarAvatar) sidebarAvatar.textContent = initial;
  };
  const persistUserSettings = (next, successMessage) => {
    try {
      localStorage.setItem(settingsKey, JSON.stringify(next));
      applyUserSettings(next);
      if (window.KTSLanguage) window.KTSLanguage.apply(next.language === "en" ? "en" : "sw");
      if (settingsStatus) settingsStatus.textContent = successMessage ||
        (next.language === "en" ? "Settings saved on this device." : "Settings zimehifadhiwa kwenye kifaa hiki.");
      return true;
    } catch (_) {
      if (settingsStatus) settingsStatus.textContent = "Imeshindikana kuhifadhi settings. Hakikisha browser ina nafasi ya kutosha.";
      return false;
    }
  };
  const loadUserSettings = () => {
    const saved = readUserSettings();
    if (settingName) settingName.value = String(saved.name || "").slice(0, 40);
    if (settingLanguage) settingLanguage.value = saved.language === "en" ? "en" : "sw";
    if (settingTheme) settingTheme.value = saved.theme === "light" ? "light" : "dark";
    if (settingCompact) settingCompact.checked = Boolean(saved.compact);
    applyUserSettings(saved);
    if (window.KTSLanguage) window.KTSLanguage.apply(saved.language === "en" ? "en" : "sw");
  };
  loadUserSettings();
  const collectSettings = () => ({
    ...readUserSettings(),
    name: settingName ? settingName.value.trim().slice(0, 40) : "",
    language: settingLanguage && settingLanguage.value === "en" ? "en" : "sw",
    theme: settingTheme && settingTheme.value === "light" ? "light" : "dark",
    compact: Boolean(settingCompact && settingCompact.checked)
  });
  if (settingTheme) settingTheme.addEventListener("change", () => {
    persistUserSettings(collectSettings(), "Theme imebadilishwa na kuhifadhiwa kwenye kifaa hiki.");
  });
  if (settingCompact) settingCompact.addEventListener("change", () => {
    persistUserSettings(collectSettings(), "Muonekano umebadilishwa na kuhifadhiwa kwenye kifaa hiki.");
  });
  const saveSettingsButton = document.getElementById("save-settings");
  if (saveSettingsButton) saveSettingsButton.addEventListener("click", () => {
    persistUserSettings(collectSettings());
  });
  const resetSettingsButton = document.getElementById("reset-settings");
  if (resetSettingsButton) resetSettingsButton.addEventListener("click", () => {
    try {
      localStorage.removeItem(settingsKey);
      loadUserSettings();
      if (settingsStatus) settingsStatus.textContent = "Settings za mwanzo zimerejeshwa.";
    } catch (_) {
      if (settingsStatus) settingsStatus.textContent = "Imeshindikana kurejesha settings.";
    }
  });

  const agentForm = document.getElementById("agent-form");
  const agentPrompt = document.getElementById("agent-prompt");
  const agentMessages = document.getElementById("agent-messages");
  const newChatButton = document.getElementById("new-chat");
  const aiModeControl = document.getElementById("ai-mode");
  const aiModeHint = document.getElementById("ai-mode-hint");
  const updateAIModeHint = () => {
    if (!aiModeHint || !aiModeControl) return;
    aiModeHint.textContent = aiModeControl.value === "local"
      ? "Bila intaneti baada ya modeli kupakiwa."
      : "Inahitaji intaneti na kuingia kwenye akaunti.";
  };
  if (aiModeControl) {
    try {
      const savedMode = localStorage.getItem("kts-ai-mode");
      if (savedMode === "local" || savedMode === "gemini") aiModeControl.value = savedMode;
    } catch (_) {}
    updateAIModeHint();
    aiModeControl.addEventListener("change", () => {
      try { localStorage.setItem("kts-ai-mode", aiModeControl.value); } catch (_) {}
      updateAIModeHint();
    });
  }
  if (agentMessages && newChatButton) {
    const welcomeMessage = agentMessages.firstElementChild ? agentMessages.firstElementChild.cloneNode(true) : null;
    newChatButton.addEventListener("click", () => {
      agentMessages.replaceChildren();
      try { localStorage.removeItem("kts-chat-history-v1"); } catch (_) {}
      document.body.classList.remove("conversation-started");
      if (welcomeMessage) agentMessages.appendChild(welcomeMessage.cloneNode(true));
      if (agentPrompt) {
        agentPrompt.value = "";
        agentPrompt.focus();
      }
      agentMessages.scrollTop = 0;
      if (typeof navigateTo === "function") navigateTo("home");
      if (isMobileMenu()) closeMobileMenu();
    });
  }

  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!agentPrompt) return;
      agentPrompt.value = button.dataset.prompt || "";
      agentPrompt.focus();
      agentPrompt.style.height = "auto";
      agentPrompt.style.height = Math.min(agentPrompt.scrollHeight, 180) + "px";
      if (agentForm) agentForm.requestSubmit();
    });
  });
  if (agentPrompt) agentPrompt.addEventListener("input", () => {
    agentPrompt.style.height = "auto";
    agentPrompt.style.height = Math.min(agentPrompt.scrollHeight, 180) + "px";
  });
  if (agentForm && agentPrompt && agentMessages) {
    const historyKey = "kts-chat-history-v1";
    const saveChatHistory = () => {
      try {
        const messages = Array.from(agentMessages.querySelectorAll(".agent-message"))
          .filter(node => !node.dataset.transient)
          .map(node => ({ role: node.classList.contains("user") ? "user" : "assistant",
            name: node.querySelector("strong")?.textContent || "KTS Developer",
            message: node.querySelector("p")?.textContent || "" }));
        localStorage.setItem(historyKey, JSON.stringify(messages.slice(-80)));
      } catch (_) {}
    };
    const addAgentMessage = (role, name, message, options = {}) => {
      const bubble = document.createElement("div");
      bubble.className = "agent-message " + role;
      if (options.transient) bubble.dataset.transient = "true";
      const heading = document.createElement("strong");
      heading.textContent = name;
      const body = document.createElement("p");
      body.textContent = message;
      bubble.append(heading, body);
      if (role === "assistant" && !options.transient) {
        const copy = document.createElement("button");
        copy.type = "button";
        copy.className = "message-copy";
        copy.textContent = "Nakili jibu";
        copy.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(message);
            copy.textContent = "Imenakiliwa";
            setTimeout(() => { copy.textContent = "Nakili jibu"; }, 1400);
          } catch (_) { copy.textContent = "Nakili hakukufaulu"; }
        });
        bubble.appendChild(copy);
      }
      agentMessages.appendChild(bubble);
      agentMessages.scrollTop = agentMessages.scrollHeight;
      if (!options.transient) saveChatHistory();
      return bubble;
    };
    try {
      const saved = JSON.parse(localStorage.getItem(historyKey) || "[]");
      if (Array.isArray(saved) && saved.length) {
        const welcome = agentMessages.firstElementChild;
        if (welcome) welcome.remove();
        document.body.classList.add("conversation-started");
        saved.slice(-80).forEach(item => {
          if (item && typeof item.message === "string") addAgentMessage(
            item.role === "user" ? "user" : "assistant",
            typeof item.name === "string" ? item.name : "KTS Developer",
            item.message
          );
        });
      }
    } catch (_) {}
    agentForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const request = agentPrompt.value.trim();
      if (!request) return;
      document.body.classList.add("conversation-started");
      addAgentMessage("user", "Wewe", request);
      agentPrompt.value = "";
      const projectInput = document.getElementById("project-requirements");
      if (projectInput) projectInput.value = request;
      const projectName = document.getElementById("project-name");
      if (projectName && projectName.value === "Mradi wangu wa website") projectName.value = "Mradi mpya wa KTS";

      const sendButton = document.getElementById("agent-send");
      if (sendButton) sendButton.disabled = true;
      const pendingMessage = addAgentMessage("assistant", "Kaiser Developer Agent", "Ninaandaa jibu...", { transient: true });
      const localAI = window.KTSLocalAI;
      const modeControl = document.getElementById("ai-mode");
      const selectedMode = modeControl && modeControl.value === "local" ? "local" : "gemini";
      try {
        let answer;
        if (selectedMode === "local") {
          if (!localAI || !localAI.isReady()) {
            throw new Error("Local AI haijapakiwa. Fungua AI Mode na pakia modeli ikiwa kifaa chako kinaendana.");
          }
          answer = await localAI.chat(request);
          pendingMessage.remove();
          addAgentMessage("assistant", "KTS Local AI · Kwenye kifaa", answer);
        } else {
          const auth = window.KTSAuth;
          if (!auth || !auth.client) throw new Error("Huduma ya akaunti haijaanza. Pakia upya ukurasa na ujaribu tena.");
          const { data } = await auth.client.auth.getSession();
          const accessToken = data && data.session && data.session.access_token;
          if (!accessToken) throw new Error("Ingia kwenye akaunti yako ya KTS ili kutumia Gemini API.");
          const history = Array.from(agentMessages.querySelectorAll(".agent-message"))
            .filter(node => !node.dataset.transient)
            .slice(-20)
            .map(node => ({
              role: node.classList.contains("user") ? "user" : "model",
              text: node.querySelector("p")?.textContent || ""
            }))
            .filter(item => item.text);
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": "Bearer " + accessToken
            },
            body: JSON.stringify({ messages: history, language: window.KTSLanguage ? window.KTSLanguage.get() : "sw" })
          });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok) {
            const messages = {
              401: "Session yako imeisha. Ingia tena kwenye akaunti ya KTS.",
              429: "Umefikia kikomo cha matumizi ya Gemini Free Tier. Subiri quota irejeshwe kisha ujaribu tena.",
              503: "Gemini haipatikani kwa sasa. Jaribu tena baada ya muda."
            };
            throw new Error(messages[response.status] || payload.error || "Ombi la Gemini halikufanikiwa.");
          }
          answer = payload.reply;
          if (typeof answer !== "string" || !answer.trim()) throw new Error("Gemini haikurudisha jibu linalosomeka.");
          pendingMessage.remove();
          addAgentMessage("assistant", "KTS Gemini API · Free Tier", answer);
        }
      } catch (error) {
        pendingMessage.remove();
        addAgentMessage("assistant", "KTS Developer", error && error.message ? error.message : "Ombi halikufanikiwa. Jaribu tena.");
      } finally {
        if (sendButton) sendButton.disabled = false;
      }
      // Keep the conversation on Home; the user can open Project Builder from the menu.
    });
    agentPrompt.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        agentForm.requestSubmit();
      }
    });
  }

});
