"use strict";
const assert = require("node:assert/strict");
const { analyzeRequirements, planArchitecture } = require("../web/project-intelligence.js");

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
