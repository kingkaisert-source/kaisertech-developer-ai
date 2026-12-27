/* KTS Local AI Runtime using WebLLM/WebGPU. Inference stays in this browser. */
(() => {
  "use strict";
  const MODEL_ID = "Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC";
  const MODEL_SIZE = "~1.0 GB";
  let engine = null;
  let loading = false;
  const el = (id) => document.getElementById(id);
  const status = (message) => { const node = el("local-ai-status"); if (node) node.textContent = message; };
  const progress = (value) => { const bar = el("local-ai-progress-bar"); if (bar) bar.style.width = Math.max(0, Math.min(100, value || 0)) + "%"; };
  const badge = (label) => { const node = el("local-ai-badge"); if (node) node.textContent = label; };
  const setButtons = () => {
    const load = el("local-ai-load"), stop = el("local-ai-stop");
    if (load) load.disabled = loading || Boolean(engine);
    if (stop) stop.disabled = loading || !engine;
  };
  const check = async () => {
    if (!("gpu" in navigator)) {
      status("Kifaa/kivinjari hiki hakitoi WebGPU. Local model ya WebLLM haiwezi kuendeshwa hapa; hakuna cloud fallback itakayotumika.");
      badge("WebGPU haipo"); return false;
    }
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) throw new Error("GPU adapter haipatikani.");
      const estimate = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
      const free = estimate && estimate.quota && estimate.usage ? Math.max(0, estimate.quota - estimate.usage) : null;
      status("WebGPU ipo. GPU: " + (adapter.info && (adapter.info.description || adapter.info.vendor) || "imetambuliwa") +
        (free === null ? "" : " · Hifadhi iliyobaki takriban " + (free / 1024 / 1024).toFixed(0) + " MB") +
        ". Modeli " + MODEL_SIZE + " inahitaji nafasi zaidi ya ukubwa wake kwa cache na runtime.");
      badge("WebGPU tayari"); return true;
    } catch (error) {
      status("WebGPU imepatikana lakini haijaanza: " + error.message);
      badge("GPU haijaanza"); return false;
    }
  };
  const load = async () => {
    if (engine || loading) return;
    loading = true; setButtons(); progress(0); badge("Inapakia");
    if (!await check()) { loading = false; setButtons(); return; }
    try {
      status(navigator.onLine ? "Inapakua WebLLM runtime na modeli mara ya kwanza. Baada ya cache kukamilika, unaweza kutumia KTS bila intaneti." : "Huna intaneti. KTS itajaribu kutumia runtime iliyohifadhiwa kwenye cache.");
      const module = await import("https://esm.sh/@mlc-ai/web-llm@0.2.89");
      try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (_) {}
      engine = await module.CreateMLCEngine(MODEL_ID, {
        initProgressCallback: (report) => {
          const value = report && Number(report.progress);
          if (Number.isFinite(value)) progress(value * 100);
          status(report && report.text ? report.text : "Inapakia modeli ya ndani...");
        }
      });
      progress(100); badge("Modeli iko tayari");
      status("Modeli ya ndani imepakiwa. Majibu yatatengenezwa kwenye kifaa hiki; hakuna API ya AI ya mtandaoni.");
    } catch (error) {
      engine = null; badge("Imeshindwa");
      status("Modeli haikupakiwa: " + error.message + ". Hakuna cloud AI itakayotumika.");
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
    status("Modeli imesimamishwa na rasilimali zimeachiliwa.");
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
