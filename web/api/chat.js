"use strict";

/*
 * KTS huduma ya AI ya mtandaoni proxy.
 * GEMINI_API_KEY remains server-side in Vercel Environment Variables.
 * A valid KTS Supabase session is required before the Gemini key is used.
 */
const SUPABASE_URL = "https://qqhvavzjwmlgyhisudgs.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_XXhttTmduKAl0wXqnSMNGg_2DEOzg3w";
const DEFAULT_MODEL = "gemini-3.8-flash";
const MAX_BODY_BYTES = 24000;
const MAX_MESSAGES = 20;

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Vary", "Authorization");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Njia hii inakubali POST pekee." });
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "Huduma ya AI ya mtandaoni haijasanidiwa kwenye Vercel." });

  const authorization = req.headers && req.headers.authorization;
  const token = typeof authorization === "string" && authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim() : "";
  if (!token || token.length > 8192) return res.status(401).json({ error: "Ingia kwenye akaunti ya KTS kwanza." });

  try {
    const authResponse = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + token },
      signal: AbortSignal.timeout(8000)
    });
    if (!authResponse.ok) return res.status(401).json({ error: "Session ya KTS si halali au imeisha. Ingia tena." });

    const rawBody = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return res.status(413).json({ error: "Mazungumzo ni marefu sana. Anza mazungumzo mapya au punguza ujumbe." });
    }
    const body = typeof req.body === "object" && req.body !== null ? req.body : JSON.parse(rawBody);
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
      return res.status(400).json({ error: "Muundo wa ujumbe si sahihi." });
    }

    const language = body.language === "en" ? "en" : "sw";
    const contents = [];
    for (const item of body.messages) {
      if (!item || !["user", "model"].includes(item.role) || typeof item.text !== "string") {
        return res.status(400).json({ error: "Ujumbe una muundo usioruhusiwa." });
      }
      const text = item.text.trim().slice(0, 6000);
      if (text) contents.push({ role: item.role, parts: [{ text }] });
    }
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Ujumbe wa mwisho lazima uwe wa mtumiaji." });
    }

    const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
    if (!/^[a-zA-Z0-9.-]{3,80}$/.test(model)) return res.status(500).json({ error: "Usanidi wa modeli si sahihi." });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    let geminiResponse;
    try {
      geminiResponse = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent",
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: language === "en" ? "You are Kaiser Developer Agent by KaiserTechSolution. Reply in clear English with actionable steps. Help design, build, and analyze software. Never claim to have changed a repository or run code unless you actually did. Protect secrets, API keys, and personal information. Gemini API Free Tier may have usage limits." : "Wewe ni Kaiser Developer Agent wa KaiserTechSolution. Jibu kwa Kiswahili sanifu na kwa hatua zinazotekelezeka. Saidia kubuni, kujenga na kuchambua software. Usidai umebadilisha repository au kuendesha code ikiwa hujafanya hivyo. Linda siri, API keys na taarifa binafsi. Gemini API Free Tier inaweza kuwa na vikomo vya matumizi." }] },
            contents,
            generationConfig: { temperature: 0.25, maxOutputTokens: 1800 }
          }),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timeout);
    }

    const result = await geminiResponse.json().catch(() => ({}));
    if (!geminiResponse.ok) {
      if (geminiResponse.status === 429) return res.status(429).json({ error: "Kikomo cha huduma ya AI ya mtandaoni kimefikiwa. Angalia AI Studio Rate Limits au subiri quota irejeshwe." });
      if (geminiResponse.status === 503 || geminiResponse.status === 502) return res.status(503).json({ error: "Huduma ya AI ina msongamano kwa sasa. Jaribu tena baadaye." });
      if (geminiResponse.status === 400 || geminiResponse.status === 404) return res.status(502).json({ error: "Huduma ya AI haikukubali ombi au modeli haipatikani. Kagua usanidi wa Vercel." });
      return res.status(502).json({ error: "Huduma ya AI imeshindwa kujibu. Hakuna taarifa ya siri iliyorejeshwa." });
    }
    const reply = result.candidates && result.candidates[0] && result.candidates[0].content
      && result.candidates[0].content.parts
      ? result.candidates[0].content.parts.map(part => part.text || "").join("\n").trim() : "";
    if (!reply) return res.status(502).json({ error: "AI haikutoa jibu la maandishi." });
    return res.status(200).json({ reply, model });
  } catch (error) {
    const message = error && error.name === "AbortError"
      ? "Ombi la AI limechukua muda mrefu. Jaribu tena."
      : "Imeshindikana kuwasiliana na huduma ya AI au kuthibitisha akaunti. Jaribu tena baadaye.";
    return res.status(502).json({ error: message });
  }
};
