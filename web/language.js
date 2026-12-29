"use strict";

(() => {
  const dictionary = {
    "Mazungumzo mapya":"New chat","Fungua AI Developer":"Open AI Developer","PAGES / WORKSPACE":"PAGES / WORKSPACE","AKAUNTI":"ACCOUNT","Dashibodi":"Dashboard","Wasifu":"Profile","Mipangilio":"Settings","Mifano ya kazi":"Work examples","Kuhusu KTS":"About KTS","Akaunti / Ingia":"Account / Sign in","Fungua menyu":"Open menu","Funga menyu":"Close menu","Ingia":"Sign in","Jisajili":"Sign up","Habari!":"Hello!","Unataka kujenga nini leo?":"What would you like to build today?","Eleza wazo lako kwa lugha ya kawaida. Tutaligeuza kuwa mpango na code.":"Describe your idea in plain language. We’ll turn it into a plan and code.","Tengeneza website":"Build a website","Jenga website ya biashara":"Build a business website","Jenga app":"Build an app","Anza Android app":"Start an Android app","Kagua code":"Review code","Tafuta na rekebisha hitilafu":"Find and fix issues","Karibu! Eleza unachotaka kujenga. Chagua Gemini API ya bure au Local AI ya ndani kulingana na muunganisho na uwezo wa kifaa chako.":"Welcome! Describe what you want to build. Choose the free Gemini API or on-device Local AI depending on your connection and device capabilities.","Andika maelekezo kwa Kaiser Developer Agent":"Enter instructions for Kaiser Developer Agent","Tuma ujumbe kwa Kaiser Developer Agent...":"Message Kaiser Developer Agent...","Inahitaji intaneti na kuingia kwenye akaunti.":"Requires internet access and a signed-in account.","Bila intaneti baada ya modeli kupakiwa.":"Works offline after the model is loaded.","Mipangilio ya Local AI":"Local AI settings","Gemini Free Tier ina vikomo vya matumizi; Local AI hufanya kazi bila intaneti baada ya modeli kupakiwa.":"Gemini Free Tier has usage limits; Local AI works offline after the model is loaded.","AI Developer Workspace":"AI Developer Workspace","Andika kazi unayotaka agent ikusaidie kuipanga na kuijenga.":"Describe the task you want the agent to plan and build.","Local AI Runtime":"Local AI Runtime","Haijapimwa":"Not tested","Kagua uwezo wa kifaa":"Check device compatibility","Simamisha modeli":"Stop model","MAPENDELEO YA MTUMIAJI":"USER PREFERENCES","Mipangilio ya kiolesura":"Interface settings","Kwenye kifaa hiki":"On this device","Jina la kuonyesha":"Display name","Lugha ya kiolesura":"Interface language","Kiswahili":"Swahili","Muonekano":"Appearance","Muonekano mfupi":"Compact layout","Hifadhi settings":"Save settings","Rejesha default":"Reset to default","Settings huhifadhiwa kwenye browser yako.":"Settings are saved in your browser.","Theme imebadilishwa na kuhifadhiwa kwenye kifaa hiki.":"Theme changed and saved on this device.","Settings zimehifadhiwa kwenye kifaa hiki.":"Settings saved on this device.","Imeshindikana kuhifadhi settings kwenye browser.":"Could not save settings in the browser.","Settings za mwanzo zimerejeshwa.":"Default settings restored.","Kaiser Developer Agent":"Kaiser Developer Agent","Code Editor":"Code Editor","Project Builder":"Project Builder","Repository Scanner":"Repository Scanner","Website Studio":"Website Studio","AI Mode":"AI Mode","Inahitaji modeli kupakiwa":"Model must be loaded","Inference ndani ya kifaa":"On-device inference","Inaandaa mazingira yako ya kazi…":"Preparing your workspace…","Mwanzo wa KaiserTech Developer AI":"KaiserTech Developer AI home","Paneli ya urambazaji":"Navigation panel","Menyu kuu":"Main menu","Tuma ujumbe":"Send message","Settings zimehifadhiwa kwenye kifaa hiki.":"Settings saved on this device."
  };
  let active = "sw";
  let observer = null;
  const originals = new WeakMap();
  const lastApplied = new WeakMap();
  const translateValue = value => active === "en" ? (dictionary[value] || value) : value;
  function apply(language) {
    active = language === "en" ? "en" : "sw";
    document.documentElement.lang = active;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      if (!originals.has(node) || (lastApplied.has(node) && node.nodeValue !== lastApplied.get(node))) originals.set(node, node.nodeValue);
      const original = originals.get(node);
      const trimmed = original.trim();
      if (!trimmed) continue;
      const translated = translateValue(trimmed);
      const nextValue = original.replace(trimmed, translated);
      if (node.nodeValue !== nextValue) node.nodeValue = nextValue;
      lastApplied.set(node, nextValue);
    }
    document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(el => {
      for (const attr of ["placeholder","aria-label","title"]) {
        if (!el.hasAttribute(attr)) continue;
        const key = "data-kts-original-" + attr;
        if (!el.hasAttribute(key)) el.setAttribute(key, el.getAttribute(attr));
        el.setAttribute(attr, translateValue(el.getAttribute(key)));
      }
    });
    document.querySelectorAll(".nav-item").forEach(el => {
      const label = el.textContent.trim();
      if (label === "Home" || label === "Home") return;
    });
  }
  window.KTSLanguage = { apply, get: () => active };
  document.addEventListener("DOMContentLoaded", () => {
    const saved = (() => { try { return JSON.parse(localStorage.getItem("kts-user-settings") || "{}"); } catch (_) { return {}; } })();
    apply(saved.language || "sw");
    observer = new MutationObserver(() => {
      observer.disconnect();
      apply(active);
      observer.observe(document.body, {subtree:true, childList:true, characterData:true});
    });
    observer.observe(document.body, {subtree:true, childList:true, characterData:true});
  }, { once: true });
})();
