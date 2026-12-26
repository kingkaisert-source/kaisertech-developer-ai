"use strict";
const fs = require("node:fs");
const html = fs.readFileSync("web/index.html", "utf8");
const app = fs.readFileSync("web/app.js", "utf8");
const css = fs.readFileSync("web/styles.css", "utf8");
const routeBlock = app.match(/const pageMap = \{([\s\S]*?)\n  \};/);
if (!routeBlock) throw new Error("Page map haijapatikana.");
const routes = [...routeBlock[1].matchAll(/^\s*["']?([a-z][a-z0-9-]*)["']?\s*:\s*\["([^"]+)"/gm)];
const ids = new Set([...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m => m[1]));
const routeKeys = new Set(routes.map(m => m[1]));
for (const [, key, target] of routes) {
  if (!ids.has(target)) throw new Error("Route #" + key + " haina destination #" + target);
}
const nav = [...html.matchAll(/<a class="nav-item[^"]*" href="#([^"]+)"/g)].map(m => m[1]);
for (const key of nav) {
  if (!routeKeys.has(key)) throw new Error("Menu item #" + key + " haipo kwenye pageMap.");
  if (!ids.has(key)) throw new Error("Menu item #" + key + " haina HTML target.");
}
for (const required of ["home","agent-workspace","project-builder","repository-scanner","website-studio","user-dashboard","profile","user-settings","examples","workbench","account-access","about"]) {
  if (!routeKeys.has(required)) throw new Error("Ukurasa muhimu haujasajiliwa: " + required);
}
for (const marker of ["hashchange","popstate","Escape","menu-open","aria-expanded"]) {
  if (!(app + css).includes(marker)) throw new Error("Tabia ya navigation haijathibitishwa: " + marker);
}
if (!/overflow-y:\s*auto/.test(css) || !/@media\s*\(max-width:\s*1100px\)/.test(css)) {
  throw new Error("Sidebar haijathibitishwa kwa scrolling/responsive layout.");
}
console.log("Navigation tests passed: " + routes.length + " routes, " + nav.length + " menu links, responsive and history checks.");
