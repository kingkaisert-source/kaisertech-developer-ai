"use strict";
const assert = require("node:assert/strict");
const KTS = require("../web/bounded-agent.js");

const planner = KTS.createPlanner();
const plan = planner.plan("Tengeneza tovuti ya duka la nguo");
assert.equal(plan.steps.length, 6);
assert.equal(plan.steps[0].status, "pending");

const guard = KTS.createGuard({ projectRoot:"demo", allowedActions:["read","write"] });
assert.equal(guard.authorize("read","index.html").allowed, true);
assert.equal(guard.authorize("delete","index.html").allowed, false);
assert.equal(guard.authorize("write","../outside.txt").allowed, false);
assert.equal(guard.authorize("read",".env").allowed, false);
assert.equal(guard.authorize("read","/etc/passwd").allowed, false);

const workspace = KTS.createWorkspace({
  projectRoot:"demo",
  allowedActions:["read","write","delete"],
  initialFiles:{"index.html":"v1","styles.css":"old"}
});
assert.throws(() => workspace.apply("missing", true), /Idhini/);
const proposal = workspace.propose([
  {action:"write",path:"index.html",content:"v2"},
  {action:"write",path:"app.js",content:"console.log('salama')",create:true}
]);
assert.equal(workspace.read("index.html"),"v1");
assert.throws(() => workspace.apply(proposal.approvalId,false), /Idhini ya wazi/);
assert.equal(workspace.apply(proposal.approvalId,true).applied,2);
assert.equal(workspace.read("index.html"),"v2");
assert.deepEqual(workspace.listFiles(),["app.js","index.html","styles.css"]);
assert.equal(workspace.rollback().restored,2);
assert.equal(workspace.read("index.html"),"v1");
assert.equal(workspace.read("app.js"),undefined);
assert.throws(() => workspace.apply(proposal.approvalId,true), /Idhini haipo/);
assert.throws(() => workspace.propose([{action:"delete",path:"../secret"}]), /nje ya mradi/);
assert.ok(workspace.getAuditLog().some(x=>x.event==="rollback_completed"));
console.log("Majaribio ya Bounded Agent Core: YOTE YAMEPITA");
