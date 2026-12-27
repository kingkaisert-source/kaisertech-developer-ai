/* KTS Local AI Runtime: WebLLM/WebGPU with storage-aware loading. */
(() => {
  "use strict";
  const MODEL_ID = "Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC";
  const MODEL_SIZE_BYTES = 1024 * 1024 * 1024;
  // Reserve room for runtime files, temporary downloads, tokenizer and browser overhead.
  const REQUIRED_FREE_BYTES = 2.5 * 1024 * 1024 * 1024;
  let engine = null;
  let loading = false;
  let lastCheck = null;
  const el = (id) => document.getElementById(id);
  const status = (message) => { const node = el("local-ai-status"); if (node) node.textContent = message; };
  const progress = (value) => { const bar = el("local-ai-progress-bar"); if (bar) bar.style.width = Math.max(0, Math.min(100, value || 0)) + "%"; };
  const badge = (label) => { const node = el("local-ai-badge"); if (node) node.textContent = label; };
  const formatGB = (bytes) => (bytes / (1024 ** 3)).toFixed(2) + " GB";
  const setButtons = () => {
    const load = el("local-ai-load"), stop = el("local-ai-stop");
    if (load) load.disabled = loading || Boolean(engine) || (lastCheck && !lastCheck.canLoad);
    if (stop) stop.disabled = loading || !engine;
  };
  const inspectStorage = async () => {
    if (!navigator.storage || !navigator.storage.estimate) return { available: null, quota: null, usage: null, persistent: null };
    let estimate = null;
    try { estimate = await navigator.storage.estimate(); } catch (_) {}
    let persistent = null;
    try { if (navigator.storage.persisted) persistent = await navigator.storage.persisted(); } catch (_) {}
    const quota = estimate && Number.isFinite(estimate.quota) ? estimate.quota : null;
    const usage = estimate && Number.isFinite(estimate.usage) ? estimate.usage : null;
    return { quota, usage, available: quota !== null && usage !== null ? Math.max(0, quota - usage) : null, persistent };
  };
  const check = async () => {
    badge("Inakagua...");
    let adapter = null;
    try {
      if (!navigator.gpu) throw new Error("WebGPU haipatikani kwenye kivinjari hiki.");
      adapter = await navigator.gpu.requestAdapter();
      if (!adapter) throw new Error("GPU adapter haipatikani.");
    } catch (error) {
      lastCheck = { canLoad: false, reason: error.message };
      status(error.message + " Hakuna cloud fallback itakayotumika.");
      badge("WebGPU haijathibitishwa"); setButtons(); return false;
    }
    const storage = await inspectStorage();
    const enoughStorage = storage.available === null || storage.available >= REQUIRED_FREE_BYTES;
    const memory = Number.isFinite(navigator.deviceMemory) ? navigator.deviceMemory : null;
    const gpuName = adapter.info && (adapter.info.description || adapter.info.vendor);
    const parts = ["WebGPU imeanzisha GPU adapter" + (gpuName ? " (" + gpuName + ")" : "") + "."];
    if (storage.available === null) parts.push("Kivinjari hakikutoa makadirio ya storage.");
    else parts.push("Nafasi ya browser storage inayokadiriwa: " + formatGB(storage.available) + ".");
    if (storage.persistent === true) parts.push("Hifadhi persistent imeidhinishwa.");
    else if (storage.persistent === false) parts.push("Hifadhi persistent bado haijaidhinishwa; tutaiomba kabla ya upakuaji.");
    if (memory !== null) parts.push("Makadirio ya deviceMemory ya browser: " + memory + " GB (si kipimo kamili cha RAM).");
    if (!enoughStorage) parts.push("Nafasi haitoshi kwa kizingiti salama cha " + formatGB(REQUIRED_FREE_BYTES) + ". Ondoa mafaili yasiyohitajika au cache za programu nyingine kisha kagua tena.");
    else parts.push("Nafasi ya browser inaonekana ya kutosha kuanza jaribio; si dhamana ya RAM/GPU au mafanikio ya inference.");
    lastCheck = { canLoad: enoughStorage, storage, memory, gpu: true };
    status(parts.join(" "));
    badge(enoughStorage ? "GPU na hifadhi viko tayari" : "Hifadhi haitoshi");
    setButtons(); return enoughStorage;
  };
  const load = async () => {
    if (engine || loading) return;
    loading = true; setButtons(); progress(0); badge("Inaandaa...");
    try {
      if (!lastCheck || !lastCheck.gpu) {
        const ok = await check();
        if (!ok) return;
      }
      // Ask for durable browser storage before importing/downloading large runtime assets.
      let persistent = false;
      try { persistent = navigator.storage && navigator.storage.persist ? await navigator.storage.persist() : false; } catch (_) {}
      const storage = await inspectStorage();
      if (storage.available !== null && storage.available < REQUIRED_FREE_BYTES) {
        lastCheck = { ...(lastCheck || {}), canLoad: false };
        status("Upakuaji umesitishwa: nafasi ya browser storage imepungua hadi " + formatGB(storage.available) + ". Hakuna faili lililofutwa. Ongeza nafasi kisha bonyeza Kagua tena.");
        badge("Hifadhi haitoshi"); return;
      }
      status((navigator.onLine
        ? "Inaandaa runtime ya WebLLM. Upakuaji wa kwanza wa runtime na modeli unahitaji intaneti."
        : "Hakuna intaneti. Inajaribu kutumia runtime na modeli zilizohifadhiwa awali kwenye kifaa.") +
        (persistent ? " Hifadhi persistent imeidhinishwa." : " Kivinjari hakikuhakikisha hifadhi persistent; kinaweza kufuta cache ikiwa nafasi itahitajika."));
      const module = await import("https://esm.sh/@mlc-ai/web-llm@0.2.89");
      engine = await module.CreateMLCEngine(MODEL_ID, {
        initProgressCallback: (report) => {
          const value = report && Number(report.progress);
          if (Number.isFinite(value)) progress(value * 100);
          status(report && report.text ? report.text : "Inapakia modeli ya ndani...");
        }
      });
      progress(100); badge("Modeli iko tayari");
      status("Modeli ya ndani imepakiwa. Majibu yanatengenezwa kwenye kifaa hiki; hakuna API ya AI ya mtandaoni.");
    } catch (error) {
      engine = null; badge("Imeshindwa");
      status("Modeli haikupakiwa: " + (error && error.message ? error.message : String(error)) +
        ". Kagua intaneti wakati wa upakuaji wa kwanza, nafasi ya storage na WebGPU. Hakuna cloud AI itakayotumika.");
    } finally { loading = false; setButtons(); }
  };
  const chat = async (prompt) => {
    if (!engine) throw new Error("Pakia kwanza modeli ya ndani.");
    const result = await engine.chat.completions.create({
      messages: [
        { role: "system", content: "Wewe ni Kaiser Developer Agent wa KaiserTechSolution. Jibu kwa Kiswahili sanifu. Saidia kutengeneza na kuchambua code. Usidai umeendesha au kubadilisha mafaili. Eleza hatua na tahadhari za usalama." },
        { role: "user", content: String(prompt).slice(0, 12000) }
      ],
      temperature: 0.25,
      max_tokens: 650
    });
    return result.choices && result.choices[0] && result.choices[0].message
      ? result.choices[0].message.content : "Modeli haikutoa jibu.";
  };
  const stop = async () => {
    if (!engine || loading) return;
    const old = engine; engine = null; setButtons(); badge("Imesimamishwa");
    try { await old.unload(); } catch (_) {}
    status("Modeli imesimamishwa na rasilimali za GPU zimeachiliwa. Cache ya modeli haijafutwa.");
  };
  const checkButton = el("local-ai-check");
  const loadButton = el("local-ai-load");
  const stopButton = el("local-ai-stop");
  if (checkButton) checkButton.addEventListener("click", check);
  if (loadButton) loadButton.addEventListener("click", load);
  if (stopButton) stopButton.addEventListener("click", stop);
  window.KTSLocalAI = { isReady: () => Boolean(engine), check, load, chat, stop, modelId: MODEL_ID };
  setButtons();
})();