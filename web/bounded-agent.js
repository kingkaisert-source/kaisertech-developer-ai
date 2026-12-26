(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.KTSBoundedAgent = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const ALLOWED_ACTIONS = new Set(["read", "write", "delete"]);
  const FORBIDDEN_NAMES = /^(?:\.git|\.env(?:\.|$)|secrets?|credentials?)$/i;

  function normalizeRoot(root) {
    if (typeof root !== "string" || !root.trim()) throw new Error("Eneo la mradi linahitajika.");
    const parts = root.replace(/\\/g, "/").split("/").filter(Boolean);
    if (parts.some(p => p === "." || p === "..")) throw new Error("Njia ya eneo la mradi si salama.");
    return parts.join("/");
  }

  function validatePath(root, path) {
    if (typeof path !== "string" || !path.trim() || path.includes("\0")) throw new Error("Njia ya faili si sahihi.");
    if (path.startsWith("/") || path.startsWith("\\") || /^[a-zA-Z]:/.test(path)) throw new Error("Njia kamili hairuhusiwi.");
    if (path.includes("\\")) throw new Error("Tumia / kwenye njia ya faili.");
    const parts = path.split("/");
    if (parts.some(p => !p || p === "." || p === "..")) throw new Error("Njia inayotoka nje ya mradi imekataliwa.");
    if (parts.some(p => FORBIDDEN_NAMES.test(p))) throw new Error("Faili au folda yenye taarifa nyeti imezuiwa.");
    const full = [root, ...parts].filter(Boolean).join("/");
    if (!full.startsWith(root + "/")) throw new Error("Njia iko nje ya eneo la mradi.");
    return full;
  }

  function createPlanner() {
    let nextId = 1;
    return {
      plan(request) {
        if (typeof request !== "string" || !request.trim()) throw new Error("Eleza mahitaji ya kazi kwanza.");
        const goal = request.trim();
        return Object.freeze({
          id: "kts-task-" + nextId++,
          goal,
          steps: [
            { id: "understand", title: "Elewa mahitaji na vigezo vya kukubali", status: "pending" },
            { id: "inspect", title: "Kagua mafaili yaliyoruhusiwa kwa kusoma pekee", status: "pending" },
            { id: "design", title: "Pendekeza usanifu na mabadiliko", status: "pending" },
            { id: "review", title: "Onyesha diff na ukaguzi wa usalama", status: "pending" },
            { id: "test", title: "Fanya majaribio yasiyoharibu data", status: "pending" },
            { id: "deliver", title: "Toa ripoti na mwongozo wa uchapishaji", status: "pending" }
          ]
        });
      }
    };
  }

  function createGuard(options) {
    const root = normalizeRoot(options && options.projectRoot);
    const allowed = new Set((options && options.allowedActions) || ["read"]);
    for (const action of allowed) {
      if (!ALLOWED_ACTIONS.has(action)) throw new Error("Kitendo hakitambuliki: " + action);
    }
    return Object.freeze({
      projectRoot: root,
      authorize(action, path) {
        if (!allowed.has(action)) return { allowed: false, reason: "Kitendo hakijaidhinishwa na sera." };
        try {
          const safePath = validatePath(root, path);
          return { allowed: true, path: safePath, action };
        } catch (error) {
          return { allowed: false, reason: error.message };
        }
      }
    });
  }

  function createWorkspace(options) {
    const guard = createGuard(options);
    const files = new Map();
    const approvals = new Map();
    const history = [];
    const audit = [];
    let sequence = 1;

    for (const [path, content] of Object.entries((options && options.initialFiles) || {})) {
      const check = guard.authorize("read", path);
      if (!check.allowed) throw new Error(check.reason);
      if (typeof content !== "string") throw new Error("Maudhui ya faili lazima yawe maandishi.");
      files.set(check.path, content);
    }

    function log(event, details) {
      audit.push(Object.freeze({ id: sequence++, event, at: new Date().toISOString(), ...details }));
    }

    function propose(changes) {
      if (!Array.isArray(changes) || changes.length === 0) throw new Error("Mabadiliko yanahitajika.");
      const staged = changes.map(change => {
        if (!change || !ALLOWED_ACTIONS.has(change.action)) throw new Error("Kitendo cha mabadiliko si sahihi.");
        const check = guard.authorize(change.action, change.path);
        if (!check.allowed) throw new Error(check.reason);
        if (change.action === "write" && typeof change.content !== "string") throw new Error("Maudhui ya kuandika lazima yawe maandishi.");
        if (change.action === "delete" && !files.has(check.path)) throw new Error("Faili la kufuta halipo.");
        if (change.action === "write" && !files.has(check.path) && !change.create) throw new Error("Kuunda faili jipya lazima kuwekwe wazi kwa create: true.");
        return { action: change.action, path: check.path, content: change.content };
      });
      const id = "kts-approval-" + sequence++;
      approvals.set(id, staged);
      log("patch_proposed", { approvalId: id, count: staged.length, paths: staged.map(x => x.path) });
      return Object.freeze({ approvalId: id, changes: staged.map(x => ({ action:x.action, path:x.path, before:files.get(x.path) ?? null, after:x.action === "delete" ? null : x.content })) });
    }

    function apply(approvalId, explicitApproval) {
      if (explicitApproval !== true) throw new Error("Idhini ya wazi inahitajika kabla ya kutumia mabadiliko.");
      const changes = approvals.get(approvalId);
      if (!changes) throw new Error("Idhini haipo, imetumika, au imeisha.");
      // Validate the entire patch before changing any file.
      for (const change of changes) {
        const check = guard.authorize(change.action, change.path.slice(guard.projectRoot.length + 1));
        if (!check.allowed) throw new Error(check.reason);
        if (change.action === "delete" && !files.has(change.path)) throw new Error("Faili limebadilika tangu pendekezo litengenezwe.");
      }
      const snapshot = changes.map(c => ({ path:c.path, existed:files.has(c.path), content:files.get(c.path) }));
      for (const change of changes) {
        if (change.action === "delete") files.delete(change.path);
        else files.set(change.path, change.content);
      }
      approvals.delete(approvalId);
      history.push(snapshot);
      log("patch_applied", { approvalId, count:changes.length, paths:changes.map(x=>x.path) });
      return { applied: changes.length, rollbackAvailable: true };
    }

    function rollback() {
      const snapshot = history.pop();
      if (!snapshot) throw new Error("Hakuna mabadiliko ya kurejesha.");
      for (const item of snapshot) {
        if (item.existed) files.set(item.path, item.content);
        else files.delete(item.path);
      }
      log("rollback_completed", { count:snapshot.length, paths:snapshot.map(x=>x.path) });
      return { restored: snapshot.length };
    }

    return Object.freeze({
      listFiles() { return Array.from(files.keys()).map(path => path.slice(guard.projectRoot.length + 1)).sort(); },
      read(path) {
        const check = guard.authorize("read", path);
        if (!check.allowed) throw new Error(check.reason);
        log("file_read", { path:check.path });
        return files.get(check.path);
      },
      propose,
      apply,
      rollback,
      getAuditLog() { return audit.map(entry => ({ ...entry })); },
      getStatus() { return { fileCount:files.size, pendingApprovals:approvals.size, rollbackAvailable:history.length > 0 }; }
    });
  }

  return Object.freeze({ createPlanner, createGuard, createWorkspace, validatePath });
});
