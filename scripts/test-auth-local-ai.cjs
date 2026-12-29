"use strict";
const fs = require("node:fs");
const html = fs.readFileSync("web/index.html","utf8");
const auth = fs.readFileSync("web/auth.js","utf8");
const ai = fs.readFileSync("web/local-ai.js","utf8");
const config = fs.readFileSync("web/supabase-config.js","utf8");
const quality = fs.readFileSync(".github/workflows/quality.yml","utf8");
for (const id of ["auth-signin","auth-signup","auth-reset","auth-signout","account-status","local-ai-check","local-ai-load","local-ai-stop","local-ai-status"]) {
  if (!html.includes('id="' + id + '"')) throw new Error("UI component haipo: " + id);
}
for (const api of ["signInWithPassword","signUp","resetPasswordForEmail","signOut","getSession","onAuthStateChange"]) {
  if (!auth.includes(api)) throw new Error("Supabase Auth API haipo: " + api);
}
const browserSource = config + "\\n" + auth;
if (/service_role\\s*[:=]\\s*["'][^"']+["']|SUPABASE_SERVICE_KEY\\s*[:=]/i.test(browserSource)) {
  throw new Error("Thamani ya service-role/secret key haipaswi kuwepo kwenye browser source.");
}
if (!auth.includes("protectedRoutes") || !auth.includes("sessionStorage") || !auth.includes("PASSWORD_RECOVERY") || !auth.includes("updateUser")) throw new Error("Route guard/password recovery haijajengwa.");
const app = fs.readFileSync("web/app.js","utf8");
if (!app.includes("auth.canAccess(route)") || !app.includes("kts-auth-return-route")) throw new Error("Router haijaunganishwa na ulinzi wa Supabase.");
for (const marker of ["navigator.gpu","CreateMLCEngine","Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC","chat.completions.create","navigator.storage.persist","REQUIRED_FREE_BYTES","navigator.storage.estimate","Cache ya modeli haijafutwa","maxComputeWorkgroupStorageSize","REQUIRED_WORKGROUP_STORAGE_BYTES","RUNTIME HAIPATANI","lastCheck.compatible"]) {
  if (!ai.includes(marker)) throw new Error("Local AI capability haipo: " + marker);
}
if (!ai.includes("Hakuna cloud AI") && !ai.includes("cloud")) throw new Error("Lazima ielezwe kuwa inference ni local-only.");
if (!html.includes("auth-recovery") || !html.includes("local-ai-progress-bar")) throw new Error("Recovery form au progress UI haipo.");
if (!quality.includes("test-auth-local-ai.cjs")) throw new Error("Auth/AI tests hazijaunganishwa kwenye CI.");
const sw = fs.readFileSync("web/sw.js", "utf8");
const cloudRoute = fs.readFileSync("web/api/chat.js", "utf8");
const manifest = fs.readFileSync("web/manifest.webmanifest", "utf8");
if (app.includes('fetch("/api/chat"') || /Gemini API haikupatikana/.test(app)) throw new Error("Chat bado inategemea au ina fallback ya AI ya cloud.");
if (!html.includes('rel="manifest"') || !app.includes('navigator.serviceWorker.register("./sw.js"')) throw new Error("PWA manifest au Service Worker haijasajiliwa.");
if (cloudRoute.includes("generativelanguage.googleapis.com") || cloudRoute.includes("GEMINI_API_KEY") || !cloudRoute.includes("status(410)")) throw new Error("Legacy cloud AI endpoint haijazimwa.");
if (!sw.includes("CACHE_VERSION") || !sw.includes("esm.sh") || !sw.includes("generativelanguage.googleapis.com")) throw new Error("Offline cache policy haipo au domain za AI hazijadhibitiwa.");
const manifestData = JSON.parse(manifest);
if (manifestData.display !== "standalone") throw new Error("PWA manifest si standalone.");
if (ai.indexOf("RUNTIME HAIPATANI") > ai.indexOf("CreateMLCEngine")) throw new Error("GPU compatibility guard lazima itangulie engine initialization.");
if (!ai.includes("workgroupStorage >= REQUIRED_WORKGROUP_STORAGE_BYTES")) throw new Error("GPU workgroup storage limit haijalinganishwa na hitaji la runtime.");
console.log("Auth/Local AI static tests passed: auth boundary, local-only chat, WebGPU 16KB compatibility guard, PWA offline shell.");
