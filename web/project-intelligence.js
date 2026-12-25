(function (root) {
  "use strict";

  function analyzeRequirements(input) {
    const text = String(input || "").trim();
    const lower = text.toLocaleLowerCase("sw");
    const has = (terms) => terms.some((term) => lower.includes(term));
    const pages = [];
    const addPage = (condition, page) => { if (condition && !pages.includes(page)) pages.push(page); };
    addPage(true, "Mwanzo");
    addPage(has(["kuhusu", "historia", "company profile"]), "Kuhusu sisi");
    addPage(has(["huduma", "services", "bidhaa", "products", "duka", "shop"]), "Huduma / Bidhaa");
    addPage(has(["wasiliana", "mawasiliano", "contact", "whatsapp"]), "Mawasiliano");
    addPage(has(["blog", "habari", "makala"]), "Makala");
    addPage(has(["kuingia", "login", "akaunti", "dashboard", "mfanyakazi"]), "Eneo la akaunti");

    const features = [];
    const addFeature = (condition, feature) => { if (condition) features.push(feature); };
    addFeature(has(["booking", "nafasi", "miadi", "reservation"]), "Mfumo wa booking / miadi");
    addFeature(has(["malipo", "payment", "mpesa", "m-pesa", "tigopesa", "airtel money"]), "Malipo ya kidijitali");
    addFeature(has(["kujisajili", "register", "akaunti", "kuingia", "login"]), "Usajili na uthibitishaji wa watumiaji");
    addFeature(has(["bidhaa", "duka", "cart", "manunuzi", "order"]), "Orodha ya bidhaa na oda");
    addFeature(has(["lugha", "english", "kiswahili", "swahili"]), "Chaguo la lugha");
    addFeature(has(["ramani", "location", "mahali"]), "Mahali / ramani");

    const needsDatabase = features.some((f) => [
      "Mfumo wa booking / miadi", "Malipo ya kidijitali",
      "Usajili na uthibitishaji wa watumiaji", "Orodha ya bidhaa na oda"
    ].includes(f));
    const needsBackend = needsDatabase || has(["tuma taarifa", "fomu", "admin", "dashboard", "api", "database", "backend"]);
    const risks = [];
    if (has(["malipo", "payment", "mpesa", "m-pesa", "tigopesa", "airtel money"])) risks.push("Malipo yanahitaji uthibitishaji wa upande wa seva; usihifadhi PIN au taarifa nyeti za kadi.");
    if (has(["akaunti", "kuingia", "login", "password", "nenosiri"])) risks.push("Uthibitishaji unahitaji usimamizi salama wa nenosiri na session.");
    if (has(["taarifa binafsi", "wateja", "customer", "wagonjwa", "wanafunzi"])) risks.push("Punguza ukusanyaji wa data binafsi na fafanua muda wa kuhifadhi data.");
    if (!text) risks.push("Mahitaji hayajatolewa; uliza maelezo kabla ya kuanza ujenzi.");

    return {
      request: text,
      pages,
      features,
      needsBackend,
      needsDatabase,
      assumptions: [
        "Tovuti iwe nyepesi na ifanye kazi vizuri kwenye simu.",
        "Kiswahili kiwe lugha ya msingi; lugha nyingine ziongezwe kulingana na mahitaji.",
        "Tumia huduma za bure au zinazoendeshwa na mteja; usiweke gharama fiche."
      ],
      risks
    };
  }

  function planArchitecture(spec) {
    const result = spec || analyzeRequirements("");
    return {
      frontend: "HTML, CSS na JavaScript nyepesi; responsive na inayozingatia kasi ya data.",
      backend: result.needsBackend ? "Backend yenye API, uthibitishaji na validation ya upande wa seva." : "Hakuna backend inayohitajika kwa mahitaji yaliyotajwa; anza na static website.",
      database: result.needsDatabase ? "Database ya kuhifadhi rekodi zinazohitajika; chagua suluhisho la bure linaloweza kuji-host." : "Database haionekani kuhitajika kwa sasa.",
      pages: result.pages,
      features: result.features,
      safety: result.risks,
      nextStep: "Thibitisha kurasa, vipengele, data zitakazokusanywa na gharama za hosting kabla ya kuandika code."
    };
  }

  const api = { analyzeRequirements, planArchitecture };
  root.KTSProjectIntelligence = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
