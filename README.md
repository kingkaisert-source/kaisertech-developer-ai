# KaiserTech Developer AI

**KaiserTechSolution (KTS)** ni mazingira ya uhandisi wa programu yanayotumia akili bandia ya ndani (local-first), yaliyoundwa kusaidia kazi halisi za kutengeneza programu nchini Tanzania.

## Lugha kuu ya mradi

**Kiswahili ndiyo lugha kuu na chaguomsingi ya bidhaa.** Kiolesura, nyaraka, maelekezo, ujumbe wa mfumo, taarifa za hitilafu na uzoefu wa mtumiaji vitaandikwa kwa Kiswahili sanifu na rahisi kueleweka.

Majina ya lugha za programu, API, maktaba, amri, majina ya mafaili na istilahi za kiufundi zinaweza kubaki kwa Kiingereza pale ambapo kutafsiri kutapunguza usahihi. Pale inapofaa, istilahi itaelezwa kwa Kiswahili mara ya kwanza.

## Dhamira

Kujenga msaidizi wa kutengeneza programu kupitia wavuti anayeweza kusaidia kuelewa repository, kupanga kazi, kupendekeza mabadiliko ya code, kuonyesha tofauti za mafaili (diff), na kufanya ukaguzi salama. Mfumo utazingatia vifaa vyenye uwezo mdogo na kueleza wazi mambo unayoweza au usiyoweza kutekeleza.

## Masharti yaliyothibitishwa

- **Bajeti:** TSh 0; kuepuka API na huduma zinazohitaji malipo ya lazima.
- **Kifaa kikuu:** OPPO A92, Android, RAM GB 8, hifadhi GB 128.
- **Mazingira ya maendeleo:** GitHub na uwezo uliounganishwa na ChatGPT; hakuna sharti la kutumia Termux.
- **Bidhaa:** programu ya wavuti inayojirekebisha kulingana na ukubwa wa skrini.
- **Mkakati wa AI:** modeli za ndani pekee; usanifu hautategemea modeli za wingu.
- **Soko:** Tanzania kwanza.
- **Lugha ya bidhaa:** Kiswahili kwanza.

## Mwelekeo wa usanifu

1. **Kiolesura cha wavuti:** ukurasa mwepesi wa kazi za mradi na ukaguzi.
2. **Mratibu wa mawakala:** upangaji wa kazi na ruhusa zenye mipaka.
3. **Kiunganishi cha modeli:** njia ya kutumia modeli zinazoendeshwa ndani au kwenye kifaa.
4. **Tabaka la mradi:** kusoma mafaili yaliyoruhusiwa na kupendekeza mabadiliko.
5. **Tabaka la uthibitishaji:** ukaguzi wa muundo, code na majaribio.
6. **Rekodi ya ukaguzi:** kuhifadhi hatua, idhini na matokeo bila kuhifadhi siri.

Ukurasa wa kawaida wa kivinjari hauwezi kuendesha kwa usalama amri yoyote ya mfumo au modeli kubwa ya AI peke yake. Uendeshaji wa modeli na code utahitaji runtime tofauti inayoungwa mkono. Uwezo wa kifaa lazima upimwe kabla ya kuchagua modeli.

## Masharti ya usalama

- Usitumie matokeo ya modeli kuendesha amri za shell moja kwa moja.
- Onyesha mabadiliko yanayopendekezwa kama diff kabla ya kuyatumia.
- Tengeneza nakala za akiba na ruhusu kurejesha mabadiliko.
- Chukulia mafaili ya repository, maelekezo ya mtumiaji na majibu ya modeli kama data isiyoaminika.
- Omba idhini ya wazi kabla ya kufuta, kuchapisha au kufanya jambo nje ya eneo la mradi.
- Usiweke funguo za API, nywila au tokeni kwenye repository.
- Eleza hitilafu kwa ukweli; usidai kipengele kimekamilika kabla ya kujengwa na kuthibitishwa.

## Mpango wa maendeleo

- [x] Kuthibitisha ufikiaji wa repository na masharti ya mradi.
- [x] Kuweka dhamira, usanifu na masharti ya usalama.
- [x] Kuweka Kiswahili kuwa lugha kuu ya bidhaa.
- [ ] Kujenga kiolesura chepesi cha wavuti.
- [x] Kuongeza uchambuzi wa mahitaji na Project Blueprint Builder ya kanuni.\n- [x] Kuongeza kichunguzi cha repository kinachofanya uchambuzi wa mafaili ndani ya kivinjari bila kuyapakia au kuyaendesha.\n- [ ] Kuongeza ukaguzi wa diff kabla ya mabadiliko ya repository.
- [ ] Kueleza mkataba wa kiunganishi cha modeli za ndani.
- [ ] Kujenga upangaji wa kazi na udhibiti wa ruhusa.
- [ ] Kuongeza uthibitishaji na majaribio.
- [ ] Kupima modeli ndogo kwenye kifaa lengwa.

## Hali ya sasa

Kiolesura kina eneo la kazi la kivinjari, kihariri cha faili za ndani, kichunguzi cha kanuni chache za HTML/CSS/JavaScript, mtengenezaji wa website tuli wa HTML, na KTS Project Builder inayozalisha blueprint ya JSON yenye mahitaji, usanifu, awamu na maswali ya ufafanuzi. Project Builder ni rule-based; si modeli ya AI. Vipengele hivi havitekelezi code ya mtumiaji wala kuandika moja kwa moja kwenye GitHub.

Wakala wa kujitegemea wa kuandika na kutekeleza code, backend ya utekelezaji salama, sandbox ya majaribio na muunganiko wa moja kwa moja wa repository bado **havijatekelezwa**. Gemini API proxy ipo kwenye `web/api/chat.js`; inahitaji `GEMINI_API_KEY` (au `GOOGLE_API_KEY`) kwenye Vercel na session halali ya Supabase. Local AI runtime ipo kwenye `web/local-ai.js`, lakini ulinganifu wa OPPO A92 haujathibitishwa. Kila kipengele kitaitwa kimekamilika baada ya majaribio yanayolingana kupita.


## Supabase Auth na Local AI Runtime

Tazama [mwongozo wa Supabase Auth na Local AI](docs/SUPABASE-AUTH-LOCAL-AI.md). Login hutumia Supabase Auth pekee; inference ya modeli hutokea ndani ya browser kupitia WebLLM/WebGPU baada ya kupakua modeli mara ya kwanza. Project URL na publishable/anon key bado zinahitaji kuwekwa na mmiliki wa Supabase project.


## KTS Offline AI — tawi la majaribio

Tawi `feat/offline-first-ai` linaandaa matumizi ya Local AI bila huduma ya AI ya wingu. Baada ya kufungua programu ukiwa mtandaoni, Service Worker huhifadhi app shell na runtime modules zilizoidhinishwa; WebLLM huhifadhi uzito wa modeli kwenye cache yake. Chat inaelekezwa kwenye Local AI pekee.

**Mipaka muhimu:** upakuaji wa kwanza wa runtime/modeli unahitaji intaneti. WebLLM ya sasa inahitaji WebGPU; hakuna fallback ya WASM/CPU iliyothibitishwa kwenye tawi hili. Supabase Auth bado ni huduma ya mtandaoni na haitoi login offline. Offline mode ya chat haimaanishi kuwa usajili, uthibitishaji wa barua pepe, kusawazisha data au deployment vinafanya kazi offline. Jaribio la Airplane Mode kwenye OPPO A92 bado linahitajika kabla ya kudai offline readiness.
