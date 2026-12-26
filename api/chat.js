"use strict";

const SUPABASE_URL = "https://qqhvavzjwmlgyhisudgs.supabase.co";
const MODEL = "gemini-3.8-flash";
const SYSTEM_INSTRUCTION = [
  "Wewe ni Kaiser Developer Agent wa KaiserTechSolution (KTS).",
  "Jibu kwa Kiswahili sanifu isipokuwa mtumiaji aombe lugha nyingine.",
  "Saidia kwa uhandisi wa programu: eleza, panga, andika na kagua code.",
  "Usidai umeendesha code, umebadilisha repository, au umechapisha mfumo bila uthibitisho.",
  "Usiombe wala kurudia API keys, nywila, tokeni au siri. Tahadharisha mtumiaji akizibandika.",
  "Toa majibu yanayotekelezeka, salama na yanayoendana na mazingira ya web/mobile."
].join(" ");

const requestCounts = new Map();
function allowRequest(userId) {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const limit = 15;
  const current = requestCounts.get(userId);
  if (!current || now - current.startedAt >= windowMs) {
    requestCounts.set(userId, { startedAt: now, count: 1 });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Njia hii inaruhusu POST pekee." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Gemini API haijasanidiwa kwenye Vercel. Hakiki GEMINI_API_KEY kwenye Environment Variables." });
  }

  const authorization = req.headers.authorization || "";
  if (!authorization.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Ingia kwenye akaunti yako ya KTS kwanza." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (_) { body = null; }
  }
  const prompt = body && typeof body.message === "string" ? body.message.trim() : "";
  if (!prompt) return res.status(400).json({ error: "Andika ujumbe kabla ya kutuma." });
  if (prompt.length > 12000) {
    return res.status(413).json({ error: "Ujumbe ni mrefu sana. Punguza hadi herufi 12,000." });
  }

  try {
    const authResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
      method: "GET",
      headers: {
        "apikey": "sb_publishable_XXhttTmduKAl0wXqnSMNGg_2DEOzg3w",
        "Authorization": authorization
      },
      signal: AbortSignal.timeout(10000)
    });
    if (!authResponse.ok) {
      return res.status(401).json({ error: "Session yako haijathibitishwa. Ingia tena kisha ujaribu." });
    }
    const user = await authResponse.json();
    if (!user || !user.id) return res.status(401).json({ error: "Akaunti haijathibitishwa." });
    if (!allowRequest(user.id)) {
      return res.status(429).json({ error: "Umetuma maombi mengi kwa muda mfupi. Subiri dakika chache ujaribu tena." });
    }

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.25, maxOutputTokens: 1400 }
        }),
        signal: AbortSignal.timeout(40000)
      }
    );

    const data = await geminiResponse.json().catch(() => ({}));
    if (!geminiResponse.ok) {
      const status = geminiResponse.status;
      if (status === 429) return res.status(429).json({ error: "Kikomo cha matumizi ya Gemini kimefikiwa. Subiri kisha ujaribu tena." });
      if (status === 400) return res.status(400).json({ error: "Gemini haikukubali ombi hili. Badilisha ujumbe ujaribu tena." });
      if (status === 403 || status === 401) return res.status(502).json({ error: "Gemini imekataa API key au ruhusa zake. Hakiki key na API restrictions kwenye Google AI Studio." });
      return res.status(502).json({ error: "Huduma ya Gemini haikupatikana kwa sasa. Jaribu tena baadaye." });
    }

    const answer = (data.candidates || [])
      .flatMap(candidate => candidate.content && candidate.content.parts || [])
      .map(part => part.text || "")
      .join("")
      .trim();
    if (!answer) return res.status(502).json({ error: "Gemini haikurudisha jibu la maandishi. Jaribu kuuliza upya." });
    return res.status(200).json({ answer, model: MODEL });
  } catch (error) {
    const timedOut = error && (error.name === "TimeoutError" || error.name === "AbortError");
    return res.status(timedOut ? 504 : 502).json({
      error: timedOut ? "Ombi limechukua muda mrefu. Jaribu tena." : "Imeshindikana kuwasiliana na huduma ya AI. Kagua intaneti ujaribu tena."
    });
  }
};
