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
for (const marker of ["navigator.gpu","CreateMLCEngine","Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC","chat.completions.create"]) {
  if (!ai.includes(marker)) throw new Error("Local AI capability haipo: " + marker);
}
if (!ai.includes("Hakuna cloud AI") && !ai.includes("cloud")) throw new Error("Lazima ielezwe kuwa inference ni local-only.");
if (!html.includes("auth-recovery") || !html.includes("local-ai-progress-bar")) throw new Error("Recovery form au progress UI haipo.");
if (!quality.includes("test-auth-local-ai.cjs")) throw new Error("Auth/AI tests hazijaunganishwa kwenye CI.");
console.log("Auth/Local AI static tests passed: Supabase flows, route guard, no service key, WebGPU runtime.");
