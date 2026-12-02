# Claude audits un steidzamie labojumi

- Mērķis — pārbaudīt produkcijas avota kodu un uzreiz salabot kļūdas, kas var radīt dubultus maksājumu dokumentus, nepareizus datus vai ļaunprātīgu formu izmantošanu.
- Precīzs Git atzars — `claude/driftaskola-live-audit`, izveidots no `origin/codex/driftaskola-live` @ `982319ac08f5439f467344ebab203b3310d54276`.
- Lietotne vai modulis — publiskās formas un to API, SEB webhook, rēķinu numerācija un eksports, treniņu kalendārs.
- Pēdējā atjaunināšana — 2026-12-02
- Koda atskaites commit SHA — `da2bfc9a44d72ce7dc8660cc76441c337189ca5d`
- Saglabātā rezultāta atrašanās vieta — [atzars GitHub](https://github.com/klavs-dot/driftaskola-lv/tree/claude/driftaskola-live-audit).
- Iepriekšējais izpildītājs ir pārtraucis rakstīt — jā. Codex bāzes atzara pieraksts ir statusā «pabeigts», un šis darbs notiek atsevišķā atzarā.
- Issue vai PR — nav.

## Paveiktais un galvenie mainītie faili

Audits aptvēra visus API maršrutus, administratora autorizāciju, maksājumu, rēķinu un e-pasta bibliotēkas, biļešu lapu un skeneri. Uzreiz salabotas piecas kļūdas.

1. **SEB webhook nebija idempotents** — [webhook](../../src/app/api/seb-webhook/route.ts). Bāzes versijā seši vienlaicīgi atzvani vienam maksājumam nosūtīja sešas kvītis un izveidoja sešus dažādus rēķinu numurus. Vēlāks `abandoned` atzvans apmaksātu maksājumu pārvērta par `cancelled`. Atkārtots atzvans administratora noraidītu biedru atkal padarīja par `supporter`. Nezināma atsauce izraisīja EveryPay pieprasījumu un HTTP 500. Tagad maksājums pāriet uz `paid` ar vienu nosacītu atjauninājumu. Saistītos ierakstus maina un dokumentus sūta tikai šī pāreja. `failed` un `cancelled` maina tikai `pending` maksājumu. Nezināma atsauce saņem 404 bez EveryPay pieprasījuma.
2. **Publiskās formas pieņēma neierobežotu ievadi** — [ievades robežas](../../src/lib/formInput.ts), [treniņu pieteikumi](../../src/app/api/treninu-pieteikums/route.ts), [biedri](../../src/app/api/biedri/route.ts), [ziedojumi](../../src/app/api/ziedot/route.ts). Pieprasījums tagad ir JSON līdz 32 KB. Laukiem ir garuma ierobežojumi: vārds 200, e-pasts 254, telefons 40, adrese 300, kods 40, ziņa 2000 rakstzīmju. Vienā pieteikumā var būt līdz 30 līdzbraucējiem. E-pastam jābūt vienai adresei, tāpēc kvīti vairs nevar nosūtīt adrešu sarakstam. Piekrišanām jābūt `true`. Nederīgs treniņa ID saņem 400, nevis 500.
3. **Varēja pieteikties uz pagājušu treniņu bez beigu laika** — [kopējais noteikums](../../src/lib/trainingEvents.ts). Kalendārs to rādīja kā pagājušu, bet API pieteikumu pieņēma. Abi tagad lieto vienu noteikumu: treniņš bez beigu laika ir atvērts līdz Rīgas dienas beigām.
4. **Rēķinu numuri un datumi tika ņemti UTC laikā** — [Rīgas datums](../../src/lib/rigaDate.ts), [numerācija](../../src/lib/invoice/numbering.ts), [dokumenti](../../src/lib/invoice/issue.ts), [admin rēķins](../../src/app/api/admin/invoice/route.ts), [eksports](../../src/app/api/admin/invoices-export/route.ts). Vercel darbojas UTC laikā. Tāpēc no pusnakts līdz 02:00 vai 03:00 izsniegtie dokumenti saņēma iepriekšējās dienas datumu, un eksporta periods bija nobīdīts. Tagad visur lieto Rīgas kalendāra dienu. Eksports noraida neeksistējošus datumus, piemēram, `2026-02-30`.
5. **Pēc treniņa apmaksas nebija apstiprinājuma** — [treniņu forma](../../src/components/TrainingSignup.tsx) un `ui.training.paymentReturnTitle` un `paymentReturnText` visos četros satura katalogos. Pēc SEB atgriešanās lietotājs redzēja tukšu formu un varēja maksāt atkārtoti. Tagad tiek rādīts neitrāls paziņojums, jo EveryPay atgriež lietotāju neatkarīgi no maksājuma rezultāta.

Sīks labojums: [starta skripts](../../scripts/start.mjs) kļūdas tekstā tagad iesaka `npm run build`, nevis `pnpm build`. Ceļvedī [ekspluatacija.md](../ekspluatacija.md) pievienota sadaļa par maksājumiem un dokumentiem.

## Palaistās pārbaudes un to rezultāti

Vide: Node.js 24.23.0 un npm 11.21.3, lejupielādēti no nodejs.org ar pārbaudītu SHA-256. Izmantota lokāla PostgreSQL 16 testa datubāze ar repozitorija Drizzle migrācijām 0000–0004. EveryPay un SMTP aizstāja lokālas imitācijas. Testa dati: četri treniņi un viens biedrs ar `example.test` adresēm. Reāli maksājumi, e-pasti un produkcijas datubāze netika izmantoti. Slepenās testa vērtības ģenerētas lokāli un nav Git.

Uz commit `da2bfc9`:

- `npm ci` izdevās. `npm run typecheck` izdevās. `npm audit` neatrada ievainojamības. `npm run build` izdevās ar vienu brīdinājumu par novecojušo `middleware`. `drizzle-kit check` izdevās.
- E2E pret standalone būvi: 77 no 77 pārbaudēm izdevās. Pārbaudītas 13 lapas katrā no četrām valodām, `lang` atribūts, sitemap, robots un manifest. Pārbaudīts arī kalendārs, formu validācija un treniņa, biedra un ziedojuma maksājums ar sešiem vai trim vienlaicīgiem atzvaniem. Rezultāts: viena kvīts, viens rēķina numurs un apmaksāts statuss netiek pazemināts. Pārbaudīta arī biļetes lapa, skeneris, admin pieteikšanās, CSRF aizsardzība, eksports Rīgas dienai un rēķina numura prefikss.
- Tie paši 77 testi pret bāzes būvi `982319a`: 55 izdevās, 22 neizdevās. Tas apstiprina iepriekš aprakstītās kļūdas.
- Admin dokumenti: 6 no 6. Izdevās rēķina PDF pieteikumam un biedram, biļetes PDF un manuāla e-pasta sūtīšana uz SMTP uztvērēju ar atkārtoti izmantotu numuru.
- Rīgas datuma funkcijas: 12 no 12. Pārbaudīta ziema, vasara, gadu mija, abas laika maiņas dienas un nederīgi datumi.
- Playwright Chromium, 390 px platums: atgriešanās paziņojums parādās LV, EN, LT un ET valodā. Pēc pārlādes vaicājums ir notīrīts, un paziņojums vairs neparādās.

Testa skripti un žurnāli bija sesijas pagaidu mapē. Tie netika komitēti, tāpēc no repozitorija tos atkārtot nevar.

## Nepārbaudītais

- Īsta SEB vai EveryPay vide, tostarp demo vide, un faktiskais atzvana formāts. `payment_reference` tiek pārbaudīts tikai pēc garuma, līdz 256 rakstzīmēm.
- Īsta SMTP piegāde un Vercel izvietojums. Izvietošana šajā uzdevumā netika veikta.
- Administratora paneļa lietotāja saskarne. Pārbaudīti tikai tās API.
- LT un ET jauno tekstu valodas kvalitāte. Tie jāpārskata dzimtās valodas runātājam.

## Atlikušais darbs un bloķētāji

Šie atradumi nav laboti, jo tiem vajag lēmumu vai lielākas izmaiņas. Tie sakārtoti pēc prioritātes.

1. Biedra dzēšana [admin API](../../src/app/api/admin/member/route.ts) dzēš arī viņa rēķinus. Tādējādi zūd grāmatvedības dokumenti, un numerācijā rodas robi. Jālemj, vai aizliegt dzēšanu, ja ir rēķini, vai anonimizēt personas datus.
2. Treniņa `capacity` pieteikšanās API netiek ievērots. Jālemj, vai vietu aizņem `pending` vai tikai `paid` pieteikumi.
3. `getOrCreateInvoiceNumber` vienai entītijai nav atomisks. Webhook vairs neizraisa dublikātus, bet vienlaicīgas admin darbības teorētiski to var. Ieteikums ir unikāls daļējs indekss ar migrāciju.
4. Publiskajām formām nav ātruma ierobežojuma vai botu aizsardzības. Piemēram, var pievienot Vercel Firewall noteikumu.
5. SEB atgriešanās saites un EveryPay `locale` vienmēr ir LV. E-pasti un PDF arī ir tikai latviski.
6. Eksports atlasa maksājumus pēc `payments.createdAt`, nevis `paidAt`. Kvītis eksportā tiek datētas ar eksporta dienu. Tas jāsaskaņo ar grāmatvedību.
7. Biļetes lapa `/bilete/<token>` rāda e-pastu ikvienam, kam ir saite vai QR kods.
8. Next.js 16 brīdina par `middleware`. Faila konvencija jāpārnes uz `proxy`.
9. Nav iestatītas drošības galvenes, piemēram, `X-Content-Type-Options` un `frame-ancestors`. Risks ir zems, jo admin sīkdatne ir `SameSite=Strict`.
10. Repozitorijā nav automatizētu testu.
11. Ja administrators pieteikumu atzīmē kā apmaksātu pirms SEB atzvana, automātiskā kvīts netiek sūtīta. To var nosūtīt manuāli.

## Būtiskie lēmumi un neveiksmīgie mēģinājumi

- Maksājums `failed` vai `cancelled` statusā, kas vēlāk tiek apstiprināts kā `settled`, joprojām kļūst `paid`, jo nauda ir saņemta.
- `payment_reference` formātam netika ieviests stingrs šablons, lai nenoraidītu īstus atzvanus ar nezināmu formātu.
- Atgriešanās paziņojums neapgalvo, ka maksājums izdevies. Jauns publisks statusa galapunkts netika pievienots.
- Bāzes atzara stāvokļa fails un Codex pieraksts nav mainīti.
- Pirmais bāzes salīdzinājums kļūdaini tika palaists pret jau strādājošo laboto serveri, jo ports bija aizņemts. Rezultāts tika atmests, un salīdzinājums atkārtots pret pareizo procesu.

## Nekomitētās vai nesaglabātās izmaiņas

Darba kopijā nav nekomitētu izmaiņu. Sesijas pagaidu mapē palika testa imitācijas, testa skripti, žurnāli un lokālā testa datubāze. Tie netiek saglabāti.

## Nākamais solis un sākuma faili

Lietotājs pārskata commit `da2bfc9` un atsevišķā uzdevumā lemj par sapludināšanu ar `codex/driftaskola-live` un izvietošanu. Pirms izvietošanas ieteicams SEB demo vidē pārbaudīt vienu īstu atzvanu. Sākuma faili ir [webhook](../../src/app/api/seb-webhook/route.ts) un [ievades robežas](../../src/lib/formInput.ts).
