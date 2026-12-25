(function (root) {
  "use strict";

  const asText = (value) => typeof value === "string" ? value : "";
  function analyzeProjectFiles(input) {
    const files = Array.from(input || []).map((file) => ({
      path: String(file.path || file.name || "").replace(/\\/g, "/"),
      content: asText(file.content)
    })).filter((file) => file.path && !file.path.split("/").some((part) => part === ".."));
    const paths = files.map((file) => file.path.toLowerCase());
    const hasPath = (suffix) => paths.some((path) => path === suffix || path.endsWith("/" + suffix));
    const find = (suffix) => files.find((file) => file.path.toLowerCase() === suffix || file.path.toLowerCase().endsWith("/" + suffix));
    const stacks = [];
    if (hasPath("package.json")) {
      const pkg = find("package.json");
      let data = {};
      try { data = JSON.parse(pkg.content || "{}"); } catch (_) { /* Report invalid manifest below. */ }
      const deps = Object.assign({}, data.dependencies || {}, data.devDependencies || {});
      if (deps.react) stacks.push("React");
      if (deps.vue) stacks.push("Vue");
      if (deps.svelte) stacks.push("Svelte");
      if (deps.vite) stacks.push("Vite");
      if (deps.next) stacks.push("Next.js");
      if (deps.express) stacks.push("Express");
      if (deps.typescript || hasPath("tsconfig.json")) stacks.push("TypeScript");
    }
    if (hasPath("requirements.txt") || hasPath("pyproject.toml")) stacks.push("Python");
    if (hasPath("manage.py")) stacks.push("Django");
    if (hasPath("go.mod")) stacks.push("Go");
    if (hasPath("cargo.toml")) stacks.push("Rust");
    if (hasPath("composer.json")) stacks.push("PHP / Composer");
    if (hasPath("dockerfile") || hasPath("docker-compose.yml") || hasPath("compose.yaml")) stacks.push("Docker");
    if (hasPath("index.html") && (hasPath("app.js") || hasPath("styles.css"))) stacks.push("HTML / CSS / JavaScript");
    const categories = {
      "HTML": /\\.html?$/i, "CSS": /\\.css$/i, "JavaScript": /\\.[cm]?js$/i,
      "TypeScript": /\\.[cm]?tsx?$/i, "Python": /\\.py$/i, "Nyaraka": /\\.(md|txt|rst)$/i,
      "Picha": /\\.(png|jpe?g|gif|svg|webp)$/i, "Majaribio": /(^|[/.])(test|tests|spec)([/.]|$)/i
    };
    const counts = {};
    files.forEach((file) => {
      const category = Object.keys(categories).find((name) => categories[name].test(file.path));
      if (category) counts[category] = (counts[category] || 0) + 1;
    });
    const findings = [];
    if (hasPath("package.json")) {
      const pkg = find("package.json");
      try { JSON.parse(pkg.content || "{}"); }
      catch (_) { findings.push({ level: "kosa", path: pkg.path, message: "package.json si JSON halali." }); }
    }
    const secretPatterns = [
      { name: "Token au API key", pattern: /(?:api[_-]?key|access[_-]?token|client[_-]?secret)\\s*[:=]\\s*["'][^"'\\s]{12,}["']/i },
      { name: "Private key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
      { name: "Password iliyowekwa moja kwa moja", pattern: /(?:password|passwd)\\s*[:=]\\s*["'][^"'\\s]{6,}["']/i }
    ];
    files.forEach((file) => {
      secretPatterns.forEach((rule) => {
        if (rule.pattern.test(file.content)) findings.push({ level: "hatari", path: file.path, message: rule.name + " inaweza kuwa imewekwa ndani ya faili. Thibitisha kwa usalama; thamani haionyeshwi." });
      });
      if (/\\bTODO\\b|\\bFIXME\\b/i.test(file.content)) findings.push({ level: "ushauri", path: file.path, message: "Faili lina alama za TODO/FIXME." });
    });
    const entryPoints = files.filter((file) => /(^|\/)(index|main|app|server)\\.[cm]?[jt]sx?$/i.test(file.path)).map((file) => file.path);
    const recommendations = [];
    if (!hasPath("readme.md")) recommendations.push("Ongeza README yenye maelekezo ya kusakinisha, kuendesha na kupima mradi.");
    if (!files.some((file) => /(^|\/)(test|tests|__tests__)(\/|$)/i.test(file.path) || /\\.(test|spec)\\.[cm]?[jt]sx?$/i.test(file.path))) recommendations.push("Ongeza majaribio ya kiotomatiki kwa vipengele muhimu.");
    if (!hasPath(".gitignore")) recommendations.push("Ongeza .gitignore ili kuzuia mafaili ya muda na siri kuingia Git.");
    if (!stacks.length) recommendations.push("Stack haijatambulika kwa mafaili yaliyotolewa; jumuisha manifest na mafaili ya usanidi.");
    return {
      schemaVersion: 1, fileCount: files.length, stacks: Array.from(new Set(stacks)),
      fileTypes: counts, entryPoints, findings, recommendations,
      scannedPaths: files.map((file) => file.path).sort(),
      privacy: "Uchambuzi huu hufanyika ndani ya kivinjari. Maudhui ya mafaili hayatumwi kwenye seva na hayatekelezwi."
    };
  }
  const api = { analyzeProjectFiles };
  root.KTSRepositoryIntelligence = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
