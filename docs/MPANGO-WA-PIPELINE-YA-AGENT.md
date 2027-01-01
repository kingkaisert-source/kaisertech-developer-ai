# Mpango wa Pipeline ya KTS Professional Developer Agent

## Kusudi

Kujenga mchakato unaoweza kugeuza mahitaji ya mteja kuwa website inayoweza kukaguliwa, kujaribiwa na kuandaliwa kwa uchapishaji. Kipaumbele ni gharama ya ujenzi ya TSh 0, matumizi kwenye OPPO A92, modeli za ndani pekee na uzoefu wa Kiswahili.

Hati hii ni mkataba wa usanifu na vigezo vya kukubali. Haidai kuwa vipengele vilivyoorodheshwa tayari vimetekelezwa.

## Mtiririko unaolengwa

1. **Mahitaji (Requirements):** kusanya aina ya biashara, lengo la tovuti, hadhira, kurasa, maudhui, lugha, mawasiliano, vipengele, mahitaji ya faragha na bajeti ya mwenye tovuti. Tofautisha taarifa zilizotolewa na dhana; toa maswali ya ufafanuzi.
2. **Vigezo vya kukubali:** tengeneza orodha ya matokeo yanayoweza kupimwa, kwa mfano kurasa zinazohitajika, fomu zinazotakiwa, mwonekano wa simu na muda wa kupakia unaolengwa.
3. **Usanifu (Architecture):** pendekeza static frontend kwanza pale inapotosha; ongeza backend au database tu ikiwa mahitaji yanahitaji akaunti, data inayobadilika, usimamizi au miamala. Eleza gharama za uendeshaji na mipaka ya free tier kabla ya kuchagua huduma.
4. **Mpango wa utekelezaji:** gawa kazi katika mafaili na hatua ndogo; weka utegemezi na hatari; usizalisha siri au credentials.
5. **Uzalishaji wa code:** toa mabadiliko kama patch/diff kwenye workspace iliyotengwa. Matokeo ya modeli ni data isiyoaminika na hayapaswi kuendeshwa moja kwa moja.
6. **Ukaguzi wa usalama na ubora:** kagua input validation, escaping, XSS, CSRF inapohusika, uthibitishaji/ruhusa, secrets, dependency risks, accessibility, responsive layout na utendaji.
7. **Majaribio:** endesha syntax/lint/unit tests na build katika sandbox isiyo na ufikiaji wa siri au mtandao kwa chaguo-msingi. Jaribio lisiloweza kuendeshwa lielezwe kama halijathibitishwa.
8. **Idhini na matumizi:** onyesha diff, athari, faili zitakazobadilika na njia ya rollback. Omba idhini ya wazi kabla ya kuandika kwenye eneo la mradi, kufuta au kubadilisha data.
9. **Uandaaji wa uchapishaji:** tengeneza build na checklist ya deployment, ukaguzi wa domain, HTTPS, mazingira na backup. Usichapishe bila idhini mahsusi.

## Mipaka ya usanifu

- **Local-only AI:** hakuna Gemini, cloud inference, au fallback ya mtandaoni. Ikiwa modeli haipatikani, eleza hitilafu badala ya kutuma maudhui kwa huduma ya nje.
- **OPPO A92:** chunguza uwezo halisi wa WebGPU, workgroup storage, RAM inayoripotiwa na browser storage kabla ya kupakua modeli. Usidhani 8 GB RAM inamaanisha GPU inakidhi mahitaji ya runtime.
- **Offline:** upakuaji wa kwanza wa app, runtime na modeli unaweza kuhitaji intaneti. Offline readiness inamaanisha app shell, runtime assets na uzito wote wa modeli vimehifadhiwa na vimejaribiwa katika Airplane Mode. Login ya Supabase, kusawazisha na deployment si offline.
- **TSh 0:** tumia zana za open-source na free tiers pekee. Free tier lazima ithibitishwe kwa masharti yake ya sasa; usiwasha huduma inayoweza kutoza au kuhitaji upgrade bila idhini.
- **Usalama:** usiendeshe shell commands zinazotolewa na modeli; zuia path traversal na mafaili ya siri; tumia diff, idhini na rollback.
- **Faragha:** data ya mteja ibaki kwenye kifaa/workspace isipokuwa mteja aidhinishe wazi njia nyingine.

## Vigezo vya kukubali kwa uwezo

| Uwezo | Ushahidi unaohitajika kabla ya kuitangaza kuwa umekamilika |
|---|---|
| Kuelewa mahitaji | Jaribio la maombi tofauti ya biashara; blueprint ina mahitaji, dhana na maswali |
| Kupanga usanifu | Mpango unaochagua static/backend/database kwa sababu zilizoelezwa |
| Frontend | Website inayozalishwa ina HTML/CSS/JS halali na responsive smoke tests |
| Backend | API routes, validation, error handling na tests katika sandbox |
| Database | Schema/migration, ruhusa za data na tests; hakuna migration ya production bila idhini |
| Usalama | Tests za path traversal, secrets, XSS/input validation na authorization |
| Ubora | Syntax, unit, build na accessibility checks; matokeo yamehifadhiwa |
| Uchapishaji | Build artifact na checklist; deployment imezuiwa mpaka idhini mahsusi |
| Local AI | Inference ya modeli ya ndani bila network request; modeli na runtime vinapatikana baada ya maandalizi |
| Offline kwenye OPPO A92 | Jaribio lililorekodiwa la Airplane Mode kwenye kifaa halisi, pamoja na memory/storage/GPU limits |

## Hali ya sasa inayojulikana

- Project Builder ya kanuni na Bounded Agent Core zipo.
- Bounded Agent Core ina planner ya hatua sita, ruhusa za read/write/delete, path validation, mapendekezo ya diff, idhini ya mara moja, audit log na rollback ya RAM.
- Workspace ya sasa ni in-memory; si hifadhi ya kudumu, sandbox ya OS, wala muunganisho wa GitHub.
- web/local-ai.js kwenye main inatumia WebLLM kupitia import ya mtandaoni na inazuia upakuaji ikiwa GPU haitimizi hitaji la 32 KB. OPPO A92 iliripoti 16 KB; inference kwenye kifaa haijathibitishwa.
- web/api/chat.js bado ina Gemini API proxy. Hii haikidhi sera ya local-only na lazima ibadilishwe kwa mpango tofauti, bila kuondoa au kuhamisha credentials kwa siri.
- Tawi la majaribio la offline halithibitishi Airplane Mode kwenye OPPO A92. Supabase Auth bado inahitaji mtandao.

## Awamu inayofuata ya utekelezaji

1. Kamilisha jaribio la ndani la Bounded Agent Core na ongeza tests za edge cases bila kuunganisha GitHub write au shell execution.
2. Tengeneza mkataba wa Local Model Adapter unaoweza kurudisha hali za ready, unsupported, needs-download na error bila cloud fallback.
3. Pima runtime/modeli zinazoweza kukidhi mipaka ya OPPO A92; usipakue modeli mpaka GPU na nafasi vithibitishwe.
4. Unganisha Requirements → Architecture → Code Patch → Security Review → Tests → Approval ndani ya workspace iliyotengwa.
5. Baada ya majaribio kupita, fungua PR tofauti kwa kila awamu; merge na deployment zibaki hatua tofauti zenye idhini.

## Kanuni ya kuripoti

Ripoti itenganishe: **imetekelezwa**, **imejaribiwa**, **imepita**, na **haijathibitishwa**. CI kupita hakuthibitishi inference ya modeli, offline readiness, usalama wa production au deployment ya website ya mteja.
