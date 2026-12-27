# Supabase Auth na Local AI Runtime

## 1. Supabase Auth (login pekee)

KTS hutumia Supabase Auth kwa usajili wa email/password, login, reset ya nenosiri, session refresh na logout. Supabase Free ni huduma ya uthibitishaji pekee; KTS haitumii Supabase Database, Storage, Edge Functions au AI.

### Kuunganisha project

1. Tengeneza project ya Supabase kwenye mpango wa Free.
2. Fungua Project Settings → API.
3. Nakili Project URL na publishable key (au legacy anon key).
4. Weka thamani hizo kwenye `web/supabase-config.js`:
   - `url`: Project URL
   - `anonKey`: publishable/anon key
5. Authentication → URL Configuration:
   - Site URL: `https://kingkaisert-source.github.io/kaisertech-developer-ai/`
   - Redirect URLs: ongeza URL hiyo na `https://kingkaisert-source.github.io/kaisertech-developer-ai/**`
6. Authentication → Providers → Email: wezesha Email provider. Acha email confirmation imewashwa.
7. Hakikisha SMTP/email sending limits zinakubalika kwa majaribio ya Free tier.

**Usalama:** publishable/anon key imekusudiwa kutumika upande wa browser. Usiweke `service_role`, secret key au database password ndani ya `web/`, GitHub Pages, au chat. Hakuna siri ya server inayohitajika kwa Auth client.

### Mipaka ya toleo hili

- Supabase Auth inathibitisha akaunti na session.
- UI guard huzuia kurasa za workspace kufunguliwa bila session.
- GitHub Pages ni static hosting; UI guard si ulinzi wa backend kwa data ya siri.
- Bado hakuna user database, RLS-protected project records, au private server APIs. Data ya mapendeleo ya sasa bado inaweza kuwa localStorage.
- Baada ya kuweka URL/key, lazima ujaribu signup, email verification, login, refresh, password reset na logout.

## 2. Local AI Runtime

KTS hutumia WebLLM na WebGPU kwa inference ndani ya browser. Modeli iliyochaguliwa ni:

- `Qwen2.5-Coder-0.5B-Instruct-q4f32_1-MLC`
- Makadirio ya model VRAM: karibu 1.0 GB (bila kuhesabu runtime/cache ya browser).

Mara ya kwanza, browser hupakua runtime na model weights kutoka CDN/Hugging Face; baada ya hapo inference hutokea ndani ya kifaa. Hii si cloud AI API, lakini upakuaji wa mwanzo unahitaji intaneti na storage. Browser lazima iwe na WebGPU inayofanya kazi.

Kifaa kisipokuwa na WebGPU, UI huonyesha sababu na haitatumia cloud fallback. OPPO A92/Android 11 lazima ipimwe moja kwa moja; RAM ya 8 GB pekee haihakikishi WebGPU au GPU memory ya kutosha. Funga apps nyingine, tumia Wi‑Fi, na simamisha modeli baada ya matumizi ili kuachia rasilimali.

## 3. Majaribio ya lazima kabla ya deployment

- Syntax check ya JavaScript.
- Static tests za Auth na Local AI.
- CI kwenye GitHub Actions.
- Supabase credentials/configuration hazipo kwenye branch kwa sasa.
- Runtime haiwezi kuthibitishwa kikamilifu bila browser yenye WebGPU na kupakua modeli kwenye kifaa halisi.


## 4. Offline-first implementation (tawi la majaribio)

- `web/sw.js` huhifadhi app shell ya KTS na JavaScript modules kutoka CDN zilizoidhinishwa pekee (`esm.sh` kwa WebLLM na `cdn.jsdelivr.net` kwa Supabase client).
- Maombi ya API, Supabase Auth, na Google AI endpoints hayahifadhiwi kwenye cache.
- WebLLM hutumia Cache API yake kuhifadhi model artifacts; Service Worker haitanakili uzito mkubwa wa modeli kwenye app-shell cache.
- Chat hutumia `KTSLocalAI` pekee; hakuna fallback ya Gemini/OpenAI/cloud.
- PWA inaweza kufunguka offline baada ya shell na modules ku-cache. Modeli lazima iwe imepakuliwa kikamilifu kabla ya Airplane Mode.

**Vizuizi vinavyojulikana:** WebLLM inahitaji WebGPU; tawi hili halina runtime ya WASM/CPU iliyounganishwa. Supabase Auth inabaki online-only. Cache inaweza kufutwa na mtumiaji au mfumo wa Android, hivyo programu itaonyesha kosa linaloeleweka badala ya kudai modeli ipo.

**Uthibitisho unaohitajika:** sakinisha PWA kwenye OPPO A92, pakua runtime/modeli, funga na fungua tena app, washa Airplane Mode, kisha thibitisha chat, mazungumzo na project local storage. Hadi jaribio hilo lipite, offline support ni utekelezaji wa awali, si uthibitisho wa mwisho.
