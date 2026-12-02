# Claude audits un steidzamie labojumi

- Mērķis — pārbaudīt produkcijas avota kodu un uzreiz salabot kļūdas, kas var radīt dubultus maksājumu dokumentus, nepareizus datus vai ļaunprātīgu formu izmantošanu. Otrajā posmā ieviesti īpašnieka lēmumi par pieciem atklātajiem jautājumiem.
- Precīzs Git atzars — `claude/driftaskola-live-audit`, izveidots no `origin/codex/driftaskola-live` @ `982319ac08f5439f467344ebab203b3310d54276`.
- Lietotne vai modulis — publiskās formas un to API, SEB webhook, rēķinu numerācija un eksports, treniņu kalendārs, biedru administrēšana.
- Pēdējā atjaunināšana — 2026-12-02
- Koda atskaites commit SHA — `1ea84391b1ff00aa09243f9a58957532ac0acfb2`. Pirmā posma kods: `da2bfc9a44d72ce7dc8660cc76441c337189ca5d`.
- Saglabātā rezultāta atrašanās vieta — [atzars GitHub](https://github.com/klavs-dot/driftaskola-lv/tree/claude/driftaskola-live-audit).
- Iepriekšējais izpildītājs ir pārtraucis rakstīt — jā. Codex bāzes atzara pieraksts ir statusā «pabeigts», un šis darbs notiek atsevišķā atzarā.
- Issue vai PR — nav.

## Paveiktais un galvenie mainītie faili

### 1. posms: audits un steidzamie labojumi (`da2bfc9`)

Audits aptvēra visus API maršrutus, administratora autorizāciju, maksājumu, rēķinu un e-pasta bibliotēkas, biļešu lapu un skeneri. Uzreiz salabotas piecas kļūdas.

1. **SEB webhook nebija idempotents** — [webhook](../../src/app/api/seb-webhook/route.ts). Bāzes versijā seši vienlaicīgi atzvani vienam maksājumam nosūtīja sešas kvītis un izveidoja sešus dažādus rēķinu numurus. Vēlāks `abandoned` atzvans apmaksātu maksājumu pārvērta par `cancelled`. Atkārtots atzvans administratora noraidītu biedru atkal padarīja par `supporter`. Nezināma atsauce izraisīja EveryPay pieprasījumu un HTTP 500. Tagad maksājums pāriet uz `paid` ar vienu nosacītu atjauninājumu. Saistītos ierakstus maina un dokumentus sūta tikai šī pāreja. `failed` un `cancelled` maina tikai `pending` maksājumu. Nezināma atsauce saņem 404 bez EveryPay pieprasījuma.
2. **Publiskās formas pieņēma neierobežotu ievadi** — [ievades robežas](../../src/lib/formInput.ts), [treniņu pieteikumi](../../src/app/api/treninu-pieteikums/route.ts), [biedri](../../src/app/api/biedri/route.ts), [ziedojumi](../../src/app/api/ziedot/route.ts). Pieprasījums tagad ir JSON līdz 32 KB. Laukiem ir garuma ierobežojumi: vārds 200, e-pasts 254, telefons 40, adrese 300, kods 40, ziņa 2000 rakstzīmju. Vienā pieteikumā var būt līdz 30 līdzbraucējiem. E-pastam jābūt vienai adresei, tāpēc kvīti vairs nevar nosūtīt adrešu sarakstam. Piekrišanām jābūt `true`. Nederīgs treniņa ID saņem 400, nevis 500.
3. **Varēja pieteikties uz pagājušu treniņu bez beigu laika** — [kopējais noteikums](../../src/lib/trainingEvents.ts). Kalendārs to rādīja kā pagājušu, bet API pieteikumu pieņēma. Abi tagad lieto vienu noteikumu: treniņš bez beigu laika ir atvērts līdz Rīgas dienas beigām.
4. **Rēķinu numuri un datumi tika ņemti UTC laikā** — [Rīgas datums](../../src/lib/rigaDate.ts), [numerācija](../../src/lib/invoice/numbering.ts), [dokumenti](../../src/lib/invoice/issue.ts), [admin rēķins](../../src/app/api/admin/invoice/route.ts), [eksports](../../src/app/api/admin/invoices-export/route.ts). Vercel darbojas UTC laikā. Tāpēc no pusnakts līdz 02:00 vai 03:00 izsniegtie dokumenti saņēma iepriekšējās dienas datumu, un eksporta periods bija nobīdīts. Tagad visur lieto Rīgas kalendāra dienu. Eksports noraida neeksistējošus datumus, piemēram, `2026-02-30`.
5. **Pēc treniņa apmaksas nebija apstiprinājuma** — [treniņu forma](../../src/components/TrainingSignup.tsx) un `ui.training.paymentReturnTitle` un `paymentReturnText` visos četros satura katalogos. Pēc SEB atgriešanās lietotājs redzēja tukšu formu un varēja maksāt atkārtoti. Tagad tiek rādīts neitrāls paziņojums, jo EveryPay atgriež lietotāju neatkarīgi no maksājuma rezultāta.

Sīks labojums: [starta skripts](../../scripts/start.mjs) kļūdas tekstā tagad iesaka `npm run build`, nevis `pnpm build`.

### 2. posms: īpašnieka lēmumi (`1ea8439`)

Īpašnieks 2026-12-02 izlēma piecus atklātos jautājumus. Visi ir ieviesti.

1. **Biedra dzēšana anonimizē datus un saglabā rēķinus** (lēmums: «labāk anonimizē») — [admin API](../../src/app/api/admin/member/route.ts), [biedru funkcijas](../../src/lib/members.ts), [webhook](../../src/app/api/seb-webhook/route.ts). Ja biedram ir rēķins vai maksājums, vārds kļūst «Anonimizēts biedrs». E-pasts, telefons, personas kods, adreses, organizācijas un pārstāvja dati tiek dzēsti. Piezīmes aizstāj anonimizēšanas datums, statuss kļūst `rejected`, un publicitātes piekrišana tiek atsaukta. Rēķini un maksājumi paliek nemainīti, arī rēķinā ierakstītais saņēmējs. Biedru bez rēķiniem un maksājumiem dzēš pilnībā. Atkārtoti ģenerēts biedra PDF un eksports izmanto izsniegtajā rēķinā ierakstīto saņēmēju. Vēlāks SEB atzvans anonimizētu biedru vairs nepadara par `supporter`. Admin panelī poga saucas «Dzēst datus», un apstiprinājuma teksts izskaidro anonimizēšanu.
2. **Vietas aizņem tikai apmaksātie pieteikumi** (lēmums: «tikai apmaksātie, nevis gaidošie») — [treniņa pieejamība](../../src/lib/trainingEvents.ts), [kalendāra API](../../src/app/api/treninu-datumi/route.ts), [pieteikumu API](../../src/app/api/treninu-pieteikums/route.ts), [treniņu forma](../../src/components/TrainingSignup.tsx). Skaita apmaksātos pieteikumus ar automašīnu, tāpat kā admin rādītājs «Izpirktas / vietas kopā». Kad vietas ir aizņemtas, kalendāra API atzīmē treniņu kā pilnu. Izvēle «Ar automašīnu» ir atspējota, un zem tās redzams paziņojums četrās valodās (`ui.training.carFull`). API pieteikumu ar automašīnu noraida ar 409. Līdzbraucēji joprojām var pieteikties.
3. **Ātruma ierobežojumi un aizsardzība pret botiem** (lēmums: «ieliec, kurus uzskati par labiem») — [ātruma ierobežojumi](../../src/lib/rateLimit.ts), [slēptais lauks](../../src/components/Honeypot.tsx), [ievades robežas](../../src/lib/formInput.ts), [admin pieteikšanās](../../src/app/api/auth/route.ts). Vienai IP adresei ir šādas robežas: 12 treniņu pieteikumi un 12 ziedojumi 10 minūtēs, 8 biedru pieteikumi stundā un 10 nepareizas admin paroles 15 minūtēs. Pārsniedzot robežu, atbilde ir 429 ar `Retry-After`. Četrās publiskajās formās ir cilvēkiem neredzams lauks. Ja tas ir aizpildīts, API atbild ar 400 un neko nesaglabā. SEB atzvani un biļešu skeneris netiek ierobežoti.
4. **Pēc SEB maksājuma atgriežas lapā tās valodā** (lēmums: «konkrētajā valodas lapā») — [atgriešanās adrese](../../src/lib/paymentReturn.ts) un trīs formu API. Formas nosūta lapas valodu. Atgriešanās adrese ir, piemēram, `/en/ziedot?status=return`, un LV lapa paliek saknē. EveryPay maksājuma lapa atveras tajā pašā valodā. Nezināmas valodas vietā lieto LV.
5. **Eksports pēc izveides vai apmaksas datuma** (lēmums: «lai ir abi varianti») — [eksports](../../src/app/api/admin/invoices-export/route.ts), [admin panelis](../../src/app/admin/dashboard/page.tsx). Admin panelī ir izvēle «Periods pēc» ar variantiem «maksājuma izveides datuma» un «apmaksas datuma». Noklusējums ir izveides datums, kā līdz šim. API parametrs ir `basis=created` vai `basis=paid`, un cita vērtība saņem 400. Faila nosaukumā ir `pec-izveides` vai `pec-apmaksas`.

Pārbaudes ekrānuzņēmumā atklājās, ka atspējotās izvēles caurspīdīgums padarīja grūti salasāmu arī paziņojumu par aizņemtajām vietām. Kontrasts bija ap 2,4:1. Tagad pelēkots ir tikai izvēles saturs, un paziņojums paliek pilnā krāsā.

Ceļvedī [ekspluatacija.md](../ekspluatacija.md) aprakstīti ierobežojumi, vietu noteikums, atgriešanās valoda, eksporta varianti un anonimizēšana. [Projekta kartē](../project-map.md) pievienotas saites uz jaunajiem moduļiem.

## Palaistās pārbaudes un to rezultāti

Vide: Node.js 24.23.0 un npm 11.21.3, lejupielādēti no nodejs.org ar pārbaudītu SHA-256. Izmantota lokāla PostgreSQL 16 testa datubāze ar repozitorija Drizzle migrācijām 0000–0004. EveryPay un SMTP aizstāja lokālas imitācijas. Testa dati: pieci treniņi, no kuriem vienam ir viena vieta, un viens biedrs. Visām adresēm ir `example.test` domēns. Reāli maksājumi, e-pasti un produkcijas datubāze netika izmantoti. Slepenās testa vērtības ģenerētas lokāli un nav Git. Katra testu palaišana sākās ar tukšu testa datubāzi un jaunu serveri.

Uz commit `1ea8439`:

- `npm run typecheck` izdevās. `npm audit` neatrada ievainojamības. `npm run build` izdevās ar vienu brīdinājumu par novecojušo `middleware`. `drizzle-kit check` izdevās. `npm ci` netika atkārtots, jo atkarības nemainījās.
- E2E pret standalone būvi: 129 no 129. Tajās ir 77 pirmā posma pārbaudes un 52 jaunas. Katrs pieprasījums sūta savu klienta adresi, tāpēc ātruma robežas iedarbojas tikai to pārbaudes sadaļā. Jaunās pārbaudes aptver:
  - atgriešanās adresi un EveryPay valodu EN treniņam, LT ziedojumam, ET biedram, LV un nezināmai valodai;
  - treniņu ar vienu vietu. Gaidošs pieteikums vietu neaizņem. Pēc apmaksas treniņš ir pilns, nākamais pieteikums ar automašīnu saņem 409 un neko neieraksta. Līdzbraucējs var pieteikties, un jau sākts maksājums tiek pieņemts;
  - aizpildītu slēpto lauku. Visi trīs API atbild ar 400 un neko nesaglabā, bet tukšs lauks tiek pieņemts;
  - ātruma robežas. No vienas IP adreses 13. treniņa pieteikums, 9. biedra pieteikums un 13. ziedojums saņem 429. Pēc 10 nepareizām parolēm arī pareizā parole saņem 429, bet cita IP adrese var pieteikties. Veiksmīgas pieteikšanās netiek skaitītas, un 15 atzvani pēc kārtas netiek ierobežoti;
  - eksportu. Maksājums, kas izveidots vakar un apmaksāts šodien, ir tikai šodienas eksportā pēc apmaksas datuma un vakardienas eksportā pēc izveides datuma. Nezināms variants saņem 400;
  - anonimizēšanu. Personas lauki ir dzēsti, rēķins un maksājums nav mainīti, un biedrs pazūd no publiskā saraksta. Atkārtoti ģenerētajā PDF ir izsniegtais numurs un saņēmējs, jauns numurs netiek piešķirts. Vēlāks maksājums tiek reģistrēts, bet biedru neapstiprina. Biedrs bez ierakstiem tiek dzēsts.
- Admin dokumenti: 6 no 6. Rīgas datuma funkcijas: 12 no 12.
- Playwright Chromium publiskajā vietnē 390 px platumā: 28 no 28. Slēptais lauks ir ārpus ekrāna, paslēpts no ekrāna lasītājiem un izslēgts no tabulācijas. Tas nerada horizontālu ritināšanu. EN ziedojums no pārlūka aiziet uz EveryPay imitāciju ar `/en/ziedot` atgriešanās adresi, un atgriešanās notīra vaicājumu. Pilns treniņš LV un EN valodā atspējo izvēli ar automašīnu un rāda paziņojumu, bet treniņā ar brīvām vietām izvēle ir pieejama.
- Playwright Chromium admin panelī 1280 px platumā: 7 no 7. Abi eksporta varianti lejupielādē atbilstošu failu. Dzēšana prasa apstiprinājumu un anonimizē biedru. Atvērtajā formā vecie dati nepaliek.
- Atgriešanās paziņojums joprojām parādās LV, EN, LT un ET valodā un pēc pārlādes vairs neparādās.
- Servera žurnālā testu laikā nebija kļūdu.

Uz commit `da2bfc9`:

- `npm ci` izdevās. `npm run typecheck` izdevās. `npm audit` neatrada ievainojamības. `npm run build` izdevās ar vienu brīdinājumu par novecojušo `middleware`. `drizzle-kit check` izdevās.
- E2E pret standalone būvi: 77 no 77 pārbaudēm izdevās. Pārbaudītas 13 lapas katrā no četrām valodām, `lang` atribūts, sitemap, robots un manifest. Pārbaudīts arī kalendārs, formu validācija un treniņa, biedra un ziedojuma maksājums ar sešiem vai trim vienlaicīgiem atzvaniem. Rezultāts: viena kvīts, viens rēķina numurs un apmaksāts statuss netiek pazemināts. Pārbaudīta arī biļetes lapa, skeneris, admin pieteikšanās, CSRF aizsardzība, eksports Rīgas dienai un rēķina numura prefikss.
- Tie paši 77 testi pret bāzes būvi `982319a`: 55 izdevās, 22 neizdevās. Tas apstiprina iepriekš aprakstītās kļūdas.
- Admin dokumenti: 6 no 6. Izdevās rēķina PDF pieteikumam un biedram, biļetes PDF un manuāla e-pasta sūtīšana uz SMTP uztvērēju ar atkārtoti izmantotu numuru.
- Rīgas datuma funkcijas: 12 no 12. Pārbaudīta ziema, vasara, gadu mija, abas laika maiņas dienas un nederīgi datumi.
- Playwright Chromium, 390 px platums: atgriešanās paziņojums parādās LV, EN, LT un ET valodā. Pēc pārlādes vaicājums ir notīrīts, un paziņojums vairs neparādās.

Testa skripti, žurnāli un ekrānuzņēmumi bija sesijas pagaidu mapē. Tie netika komitēti, tāpēc no repozitorija tos atkārtot nevar.

## Nepārbaudītais

- Īsta SEB vai EveryPay vide, tostarp demo vide, un faktiskais atzvana formāts. `payment_reference` tiek pārbaudīts tikai pēc garuma, līdz 256 rakstzīmēm. EveryPay `locale` vērtības `en`, `lt` un `et` pārbaudītas tikai pret imitāciju.
- Īsta SMTP piegāde un Vercel izvietojums. Izvietošana šajā uzdevumā netika veikta.
- Ātruma ierobežojumi vairākās Vercel instancēs un Vercel `x-forwarded-for` uzvedība. Testos klienta adresi norādīja pieprasījuma galvene.
- Admin panelī pārlūkā pārbaudīts tikai eksports un biedra datu dzēšana. Pārējo admin darbību API pārbaudīti.
- Atgriešanās pēc treniņa un biedra maksājuma pārlūkā. Pārlūkā pārbaudīts EN ziedojums, pārējās formas pārbaudītas caur API.
- LT un ET jauno tekstu valodas kvalitāte (`paymentReturnTitle`, `paymentReturnText`, `carFull`). Tie jāpārskata dzimtās valodas runātājam.
- Pirmā posma bāzes salīdzinājums jaunajām pārbaudēm netika atkārtots. Jaunās pārbaudes prasa konkrētas jaunās atbildes, piemēram, 409, 429 un `result: anonymized`.

## Atlikušais darbs un bloķētāji

Īpašnieka lēmumi atrisināja iepriekšējā saraksta 1., 2., 4., 5. un 6. punktu. Šie atradumi vēl nav laboti un sakārtoti pēc prioritātes.

1. Ātruma ierobežojums darbojas katras servera instances atmiņā. Visas vietnes robežai ieteicams Vercel Firewall noteikums, ko pievieno atsevišķā produkcijas uzdevumā. Pašmitinātam serverim jābūt aiz starpniekservera, kas pārraksta `x-forwarded-for`.
2. `getOrCreateInvoiceNumber` vienai entītijai nav atomisks. Webhook vairs neizraisa dublikātus, bet vienlaicīgas admin darbības teorētiski to var. Ieteikums ir unikāls daļējs indekss ar migrāciju.
3. Pēdējo vietu var apmaksāt vairāki gaidoši pieteikumi, jo pabeigts maksājums netiek noraidīts. Administrators to redz rādītājā «Izpirktas / vietas kopā».
4. Eksportā kvītis tiek datētas ar eksporta dienu. Tas jāsaskaņo ar grāmatvedību.
5. E-pasti, PDF un API kļūdu ziņojumi ir tikai latviski.
6. Treniņu pieteikumi nav saistīti ar biedru, tāpēc biedra anonimizēšana tos nemaina. Pilnīgas dzēšanas pieprasījumā tie jāapstrādā atsevišķi.
7. Biļetes lapa `/bilete/<token>` rāda e-pastu ikvienam, kam ir saite vai QR kods.
8. Next.js 16 brīdina par `middleware`. Faila konvencija jāpārnes uz `proxy`.
9. Nav iestatītas drošības galvenes, piemēram, `X-Content-Type-Options` un `frame-ancestors`. Risks ir zems, jo admin sīkdatne ir `SameSite=Strict`.
10. Repozitorijā nav automatizētu testu.
11. Ja administrators pieteikumu atzīmē kā apmaksātu pirms SEB atzvana, automātiskā kvīts netiek sūtīta. To var nosūtīt manuāli.

## Būtiskie lēmumi un neveiksmīgie mēģinājumi

- Maksājums `failed` vai `cancelled` statusā, kas vēlāk tiek apstiprināts kā `settled`, joprojām kļūst `paid`, jo nauda ir saņemta.
- `payment_reference` formātam netika ieviests stingrs šablons, lai nenoraidītu īstus atzvanus ar nezināmu formātu.
- Atgriešanās paziņojums neapgalvo, ka maksājums izdevies. Jauns publisks statusa galapunkts netika pievienots.
- Anonimizēšanai migrācija nav vajadzīga. Anonimizētu biedru atpazīst pēc vārda «Anonimizēts biedrs» un tukšiem identifikatoriem.
- Vietu skaitā neieskaita līdzbraucējus, jo `capacity` attiecas uz automašīnām, tāpat kā admin rādītājā.
- Eksporta noklusējums palika «pēc izveides datuma», lai nemainītu līdzšinējo uzvedību. `paid_at` kopš pirmā commit aizpilda gan webhook, gan admin darbība «atzīmēt kā apmaksātu», tāpēc variants «pēc apmaksas datuma» apmaksātus maksājumus neizlaiž.
- Biļešu skenerim ierobežojums netika ieviests. Pasākumā skeneri bieži lieto vienu mobilā tīkla IP adresi, un bloķēšana apturētu ieeju. Skenera parole ir gara un nejauša.
- Admin pieteikšanās skaita tikai nepareizas paroles. Kad robeža ir sasniegta, līdz loga beigām tiek atteikta arī pareizā parole.
- Next.js saglabā klienta sūtītu `x-forwarded-for`. Vercel to pārraksta ar īsto adresi, bet bez starpniekservera klients ierobežojumu var apiet.
- Bāzes atzara stāvokļa fails un Codex pieraksts nav mainīti.
- Pirmais bāzes salīdzinājums kļūdaini tika palaists pret jau strādājošo laboto serveri, jo ports bija aizņemts. Rezultāts tika atmests, un salīdzinājums atkārtots pret pareizo procesu.

## Nekomitētās vai nesaglabātās izmaiņas

Darba kopijā nav nekomitētu izmaiņu. Sesijas pagaidu mapē palika testa imitācijas, testa skripti, žurnāli, ekrānuzņēmumi un lokālā testa datubāze. Tie netiek saglabāti.

## Nākamais solis un sākuma faili

Lietotājs pārskata atzaru `claude/driftaskola-live-audit` līdz koda commit `1ea8439` un atsevišķā uzdevumā lemj par sapludināšanu ar `codex/driftaskola-live` un izvietošanu. Sākuma faili ir [ātruma ierobežojumi](../../src/lib/rateLimit.ts), [treniņa pieejamība](../../src/lib/trainingEvents.ts) un [biedru admin API](../../src/app/api/admin/member/route.ts).
