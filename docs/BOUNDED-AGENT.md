# Bounded Agent Core

Moduli hii ni msingi wa wakala mwenye mipaka. Inafanya kazi kama JavaScript ya kawaida (CommonJS na kivinjari) bila huduma za nje.

## Uwezo wa sasa
- Mpangaji wa kazi wa hatua sita; haujifanyi kuwa modeli ya AI.
- Sera ya ruhusa kwa vitendo vya read/write/delete.
- Uthibitishaji wa njia za faili dhidi ya traversal, njia kamili, majina ya siri na maeneo nje ya mradi.
- Pendekezo la mabadiliko (diff ya kabla/baada) kabla ya matumizi.
- Idhini ya wazi ya mara moja kabla ya apply.
- Workspace ya kumbukumbu (in-memory) yenye rollback na audit log isiyorekodi maudhui ya faili.

## Matumizi
```js
const KTS = require("./web/bounded-agent.js");
const workspace = KTS.createWorkspace({
  projectRoot: "mradi",
  allowedActions: ["read", "write"],
  initialFiles: { "index.html": "<h1>Karibu</h1>" }
});
const proposal = workspace.propose([
  { action: "write", path: "index.html", content: "<h1>KTS</h1>" }
]);
// Onyesha proposal kwa mtumiaji, kisha omba idhini yake.
workspace.apply(proposal.approvalId, true);
workspace.rollback();
```

## Mipaka muhimu
Hii si sandbox ya OS, si hifadhi ya kudumu, haiendeshi shell/code, haiunganishi GitHub na haichapishi tovuti. Workspace inatunza nakala ndani ya RAM pekee; rollback inapatikana tu ndani ya kipindi hicho cha uhai. Usitumie kama ulinzi pekee wa backend ya uzalishaji. Modeli ya AI haijaunganishwa.

## Majaribio
Endesha `node scripts/test-bounded-agent.cjs`.
