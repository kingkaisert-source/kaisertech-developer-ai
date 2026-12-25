"use strict";
const assert = require("node:assert/strict");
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
