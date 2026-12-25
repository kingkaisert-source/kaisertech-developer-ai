"use strict";
const assert = require("node:assert/strict");
const { analyzeProjectFiles } = require("../web/repository-intelligence.js");
const { analyzeRequirements, planArchitecture, buildProjectBlueprint } = require("../web/project-intelligence.js");

const simple = analyzeRequirements("Nataka website ya kampuni yenye huduma na mawasiliano.");
assert.deepEqual(simple.pages, ["Mwanzo", "Huduma / Bidhaa", "Mawasiliano"]);
assert.equal(simple.needsBackend, false);
assert.equal(simple.needsDatabase, false);

const shop = analyzeRequirements("Nataka duka la mtandaoni lenye bidhaa, oda na malipo ya M-Pesa.");
assert.equal(shop.needsBackend, true);
assert.equal(shop.needsDatabase, true);
assert.ok(shop.features.includes("Malipo ya kidijitali"));
assert.ok(shop.risks.some((risk) => risk.includes("uthibitishaji wa upande wa seva")));

const plan = planArchitecture(shop);
assert.match(plan.backend, /Backend/);
assert.match(plan.database, /Database/);
assert.ok(plan.pages.includes("Huduma / Bidhaa"));

const empty = analyzeRequirements("");
assert.ok(empty.risks.length > 0);
console.log("Mafanikio: Project Intelligence Engine imepita majaribio ya mahitaji, usanifu na hatari.");

// Blueprint huunganisha mahitaji, usanifu, awamu na maswali ya lazima.
const blueprint = buildProjectBlueprint({
  projectName: "Duka la Asha",
  projectType: "duka la mtandaoni",
  audience: "Wateja wa Tanzania",
  requirements: "Duka la mtandaoni lenye bidhaa, oda na malipo ya M-Pesa."
});
assert.equal(blueprint.schemaVersion, 1);
assert.equal(blueprint.projectName, "Duka la Asha");
assert.equal(blueprint.status, "draft");
assert.ok(blueprint.deliveryPhases.length >= 4);
assert.ok(blueprint.requirements.needsBackend);
assert.match(blueprint.costPolicy, /bila idhini/);

const incompleteBlueprint = buildProjectBlueprint({ requirements: "Website ya kampuni" });
assert.equal(incompleteBlueprint.status, "needs-clarification");
assert.ok(incompleteBlueprint.openQuestions.length > 0);

const scan = analyzeProjectFiles([
  { path: "package.json", content: JSON.stringify({ dependencies: { react: "^18", vite: "^5" } }) },
  { path: "src/main.jsx", content: "console.log('hello'); // TODO: improve" },
  { path: "README.md", content: "# Demo" },
  { path: "src/config.js", content: 'const api_key = "12345678901234567890";' },
  { path: ".gitignore", content: "node_modules" }
]);
assert.equal(scan.fileCount, 5);
assert.ok(scan.stacks.includes("React"));
assert.ok(scan.stacks.includes("Vite"));
assert.ok(scan.entryPoints.includes("src/main.jsx"));
assert.ok(scan.findings.some((finding) => finding.level === "hatari"));
assert.ok(scan.findings.some((finding) => finding.level === "ushauri"));
assert.match(scan.privacy, /ndani ya kivinjari/);
const unsafePath = analyzeProjectFiles([{ path: "../secret.txt", content: "x" }]);
assert.equal(unsafePath.fileCount, 0);
