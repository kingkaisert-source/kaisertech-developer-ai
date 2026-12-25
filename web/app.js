"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const links = document.querySelectorAll(".nav-item");
  links.forEach((link) => link.addEventListener("click", () => {
    links.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  }));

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
});
