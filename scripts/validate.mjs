import { readFile, access } from "node:fs/promises";
import assert from "node:assert/strict";

const html = await readFile("web/index.html", "utf8");
const js = await readFile("web/app.js", "utf8");
const css = await readFile("web/styles.css", "utf8");
const repositoryEngine = await readFile("web/repository-intelligence.js", "utf8");
const branding = await readFile("web/branding.js", "utf8");
const manifest = JSON.parse(await readFile("web/manifest.webmanifest", "utf8"));

assert.match(html, /<html[^>]*lang="sw"/i, "HTML lazima itangaze Kiswahili.");
assert.match(html, /name="viewport"/i, "Viewport ya simu inahitajika.");
assert.match(html, /<title>[^<]+<\/title>/i, "Ukurasa lazima uwe na title.");
assert.match(html, /src="\.\/app\.js(?:\?[^"]*)?"/, "JavaScript ya app lazima iunganishwe.");
assert.match(html, /src="\.\/repository-intelligence\.js(?:\?[^"]*)?"/, "Repository Intelligence lazima iunganishwe.");
assert.match(html, /href="\.\/styles\.css(?:\?[^"]*)?"/, "CSS ya app lazima iunganishwe.");
assert.match(html, /id="kts-splash"/, "Loading screen ya KTS lazima iwepo.");
assert.match(html, /src="\.\/branding\.js(?:\?[^"]*)?"/, "Branding controller lazima iunganishwe.");
assert.match(html, /icons\/kts-logo\.svg/, "Nembo kuu lazima itumike kwenye HTML.");
assert.ok(manifest.icons.some((icon) => icon.src === "./icons/kts-logo.svg"), "PWA manifest lazima itumie nembo kuu.");
assert.match(branding, /setTimeout\(hide, 6500\)/, "Loading screen lazima iwe na timeout ya kujifunga.");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
assert.deepEqual([...new Set(duplicates)], [], "HTML isiwe na ID zinazojirudia.");

const requiredIds = [
  "task-input", "plan-button", "code-editor", "analyze-code",
  "site-company", "site-tagline", "site-description", "site-services",
  "site-whatsapp", "build-site", "download-site", "site-preview",
  "repository-files", "repository-status", "repository-stacks", "repository-findings"
];
for (const id of requiredIds) {
  assert.ok(ids.includes(id), "HTML inakosa kipengele #" + id);
  assert.ok(js.includes('"' + id + '"'), "JavaScript haitaji kipengele #" + id);
}

let depth = 0;
for (const char of css) {
  if (char === "{") depth += 1;
  if (char === "}") depth -= 1;
  assert.ok(depth >= 0, "CSS ina mabano ya kufunga yasiyolingana.");
}
assert.equal(depth, 0, "CSS ina mabano ya kufungua yasiyolingana.");

await access("web/app.js");
await access("web/styles.css");
assert.match(repositoryEngine, /analyzeProjectFiles/, "Repository Intelligence API haipo.");
await access("web/repository-intelligence.js");
console.log("Mafanikio: ukaguzi wa muundo wa KTS Developer AI umepita.");
