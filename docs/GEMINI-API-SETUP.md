# Muunganisho wa Gemini API

## Usanifu
- Browser hutuma ombi kwa `/api/chat`.
- Vercel Function hutumia `GEMINI_API_KEY` kutoka Environment Variables; key haijumuishwi kwenye JavaScript ya browser.
- Function huthibitisha Supabase access token kwa Supabase Auth kabla ya kuomba Gemini.
- Modeli chaguomsingi: `gemini-3.8-flash`.
- Local AI iliyopo inaweza kutumika kwanza ikiwa modeli imepakiwa. Isipopakiwa, chat hutumia Gemini API.

## Vercel Environment Variable
Weka `GEMINI_API_KEY` kwenye Production, Preview na Development. Usiiweke kwenye repository, faili za `web/`, au ujumbe wa browser.

Baada ya kubadilisha Environment Variables, redeploy deployment ili function ipokee thamani mpya.

## Mipaka ya usalama
- API inaruhusu POST pekee na inahitaji session halali ya Supabase.
- Ujumbe mmoja una kikomo cha herufi 12,000.
- Kuna kikomo cha muda mfupi cha maombi 15 kwa user kwa kila runtime instance. Hiki ni kizuizi cha msingi cha kupunguza matumizi mabaya, si rate limiter ya kudumu au ya kimataifa.
- Prompt na API key hazirekodiwi na function.
- Gemini API inaweza kuwa na vikomo vya matumizi na gharama kulingana na akaunti na tier ya Google AI Studio.
- Maombi ya chat yanatumwa kwa Google Gemini; si inference ya ndani. Kagua masharti ya data na privacy ya Google AI Studio kabla ya kutuma taarifa nyeti.

## Majaribio baada ya deployment
1. Ingia kwa akaunti iliyothibitishwa ya KTS.
2. Tuma ujumbe mfupi kama `Jibu kwa neno moja: SALAMA`.
3. Thibitisha jibu linaonyesha `KTS Gemini AI`.
4. Jaribu bila kuingia: endpoint inapaswa kurudisha HTTP 401.
5. Hakikisha hakuna key kwenye DevTools Network response, HTML au JavaScript iliyotolewa kwa browser.
