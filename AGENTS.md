# AGENTS.md

Šis ir vienīgais darba noteikumu avots visiem AI aģentiem šajā repozitorijā: Claude Code, Codex, Gemini, Copilot un citiem. Faili `CLAUDE.md`, `GEMINI.md` un `.github/copilot-instructions.md` tikai norāda uz šo failu. Sīkāka informācija ir mapē `docs/`. Ja cits dokuments ir pretrunā ar šo failu, noteicošs ir šis fails.

## a. Projekta būtība

Repozitorijs satur vietni www.driftaskola.lv. Tā ir biedrības “Iespēju Sabiedrība” projekta Drifta Skola mājaslapa. Drifta Skola Liepājā rīko drifta, aktīvās atpūtas un motorsporta nodarbības bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti. Vietne ir Next.js lietotne, un tās publiskais saturs ir latviešu, angļu, lietuviešu un igauņu valodā. Apmeklētāji var pieteikties treniņiem kalendārā, iestāties biedrībā un ziedot, un maksājumus apstrādā SEB EveryPay. Pēc apmaksas sistēma izveido rēķinu vai kvīti PDF formātā, treniņa dalībniekam arī biļeti ar QR kodu, un nosūta tos e-pastā. Administrators panelī `/admin` pārvalda treniņus, pieteikumus, biedrus, maksājumu dokumentus un saturu, un pasākumā biļetes pārbauda ar skeneri `/skeneris`. Dati glabājas PostgreSQL datubāzē, un produkcija darbojas Vercel. Jebkurām izmaiņām jāsaglabā četras valodas, treniņu kalendārs, biedru pieteikumi, ziedojumi un juridiskās lapas.

## b. Ko lasīt sesijas sākumā

Lasi šādā secībā:

1. [docs/STATUS.md](docs/STATUS.md): kas strādā, kas ir procesā un kas ir nākamais.
2. Trīs jaunākos žurnāla failus mapē `docs/log/`. Tos parāda komanda `ls docs/log | grep -v TEMPLATE | sort | tail -n 3`.
3. Savu uzdevuma failu `docs/tasks/T-XXX-*.md`. Ja uzdevums vēl nav izvēlēts, izvēlies to pēc d. sadaļas 2. soļa un tad izlasi.
4. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) lasi tikai tad, ja maini struktūru: moduļus, maršrutus, datubāzes tabulas, ārējos servisus vai vides mainīgos.

Skarto kodu palīdz atrast [projekta karte](docs/project-map.md). Palaišanu un uzturēšanu apraksta [ekspluatācijas ceļvedis](docs/ekspluatacija.md).

## c. Komandas

Lieto Node.js 24 un npm. Komandas palaid repozitorija saknē.

| Darbība | Komanda | Piezīme |
| --- | --- | --- |
| Instalēšana | `npm ci` | |
| Palaišana izstrādē | `npm run dev` | http://localhost:3000 |
| Testi | nav iestatīti | Uzdevums T-004. Līdz tam palaid `npm run typecheck` un `npm run build`. |
| Lint | nav iestatīts | Uzdevums T-003. Līdz tam palaid `npm run typecheck`. |
| Tipu pārbaude | `npm run typecheck` | |
| Būve | `npm run build` | |
| Būves palaišana | `npm start` | Pēc `npm run build`. |
| Uzdevuma aizņemtības pārbaude | `sh scripts/task-check.sh T-XXX` | Sk. d. sadaļu. |
| Nākamais brīvais uzdevuma numurs | `sh scripts/task-check.sh --next` | |

Datubāzes komandas `npm run db:generate` un `npm run db:migrate` lieto tikai ar testa datubāzi. Lokālos iestatījumus glabā Git ignorētā failā `.env.local`. Mainīgo nosaukumi ir failā [.env.example](.env.example).

## d. Darba kārtība un aizliegumi

### Sesijas sākumā

1. Izlasi failus b. sadaļā norādītajā secībā.
2. Ņem vienu uzdevumu: to, ko norādīja cilvēks, vai pirmo ar statusu `todo`, kura atkarības ir izpildītas. Pirmais nozīmē uzdevumu ar mazāko numuru. Atkarība ir izpildīta, ja tās statuss ir `done`. Ja neviens uzdevums nav pieejams, ziņo to cilvēkam un darbu nesāc.
3. Izpildi `git fetch` un pārliecinies, ka uzdevums nav aizņemts citā zarā vai atvērtā PR. Precīzā komanda pati izpilda `git fetch`:

   ```bash
   sh scripts/task-check.sh T-XXX
   ```

   Izejas kods 0 nozīmē, ka uzdevums ir brīvs. Kods 1 nozīmē, ka uzdevums ir aizņemts vai tā atkarības nav izpildītas, tāpēc ņem citu uzdevumu. Kods 2 nozīmē, ka atvērtos PR nevarēja pārbaudīt. Tad pārbaudi https://github.com/klavs-dot/driftaskola-lv/pulls pats vai jautā cilvēkam.
4. Strādā savā zarā, nekad tieši zarā `main`. Ja platforma zara nosaukumu piešķir pati, izmanto to. Pirmajā commit nomaini uzdevuma statusu uz `in-progress`, ieraksti `owner` un `branch` un uzreiz izpildi push.

Turklāt:

- Pirms darba pārbaudi zaru un darba kopiju ar `git status --short --branch` un `git rev-parse HEAD`. Svešas nekomitētas izmaiņas saglabā.
- Vienā zarā vienlaikus raksta viens aģents. Cita aģenta zarā turpini tikai tad, ja to uzdeva cilvēks vai jaunākais žurnāls rāda, ka iepriekšējais darbs ir apstājies.
- Salīdzini uzdevuma failu un jaunāko žurnālu ar kodu un `git log`. Turpini no pārbaudīta nākamā soļa.
- Ja atkarības statuss ir `review`, bet `task-check.sh` rāda, ka tās zars jau ir apvienots ar `main`, savā pirmajā commit nomaini šīs atkarības rindu `status:` uz `done` un pieraksti to žurnālā.

### Darba laikā

1. Viens uzdevums, viens zars, viens PR.
2. Maini tikai to, kas vajadzīgs uzdevumam. Blakus atklātu darbu noformē kā jaunu uzdevuma failu.
3. Būtiskus lēmumus pieraksti mapē `docs/decisions/`.

Pēc būtiska darba posma izpildi commit un push. Ja mainās dokumentētā uzvedība, atjauno attiecīgo dokumentu: `README.md`, `docs/ARCHITECTURE.md` vai `docs/ekspluatacija.md`.

### Sesijas beigās (obligāti)

1. Palaid testus un lint. Kamēr tie nav iestatīti, palaid `npm run typecheck` un `npm run build`.
2. Atjauno uzdevuma faila statusu.
3. Izveido žurnāla failu pēc `docs/log/TEMPLATE.md`.
4. Atjauno `docs/STATUS.md`. Maini tikai savas rindas. Konflikta gadījumā saglabā abu pušu saturu.
5. Commit, push, atver PR pēc veidnes. Ja PR atvērt nevari, ieraksti to žurnālā.

Ja konteksts vai laiks tuvojas beigām, vispirms uzraksti žurnāla failu un izpildi push.

Žurnālā norādi pilno commit SHA, izpildītās pārbaudes ar rezultātiem, izlaistās pārbaudes, nekomitētās izmaiņas un vienu konkrētu nākamo soli. Noslēguma atbildē cilvēkam nosauc zaru, uzdevuma un žurnāla faila ceļu un PR saiti vai iemeslu, kāpēc PR nav.

### Aizliegumi

1. Nekādu noslēpumu repozitorijā (API atslēgas, paroles, tokeni).
2. Nedzēs un nepārraksti citu aģentu žurnāla, lēmumu un uzdevumu failus.
3. Nekāda force push un vēstures pārrakstīšanas.
4. Neapvieno PR ar main pats, apvienošanu apstiprina cilvēks.
5. Dokumentācijā neraksti minējumus kā faktus. Nepārbaudīto atzīmē ar vārdiem "nav pārbaudīts".

### Projekta drošības noteikumi

- Produkcijas izvietošanu, produkcijas datubāzes izmaiņas un Vercel vai GitHub iestatījumu izmaiņas veic tikai pēc cilvēka atsevišķa uzdevuma. Vercel projekts ir saistīts ar šo GitHub repozitoriju, tāpēc apvienošana ar `main` var izraisīt produkcijas izvietošanu (nav pārbaudīts).
- Pārbaudēm lieto testa datus un testa vides. Neveic reālus maksājumus, nesūti e-pastus reālām adresēm un neizmanto produkcijas datubāzi.
- Repozitorijs ir publisks. Dokumentācijā neieraksti personas datus.

## e. Koda un commit konvencijas

- Dokumentāciju raksti latviski. Failu, mapju un zaru nosaukumus, kodu, koda komentārus un commit ziņas raksti angliski.
- Zara nosaukums: `<agent>/T-XXX-short-name`, piemēram, `claude/T-003-lint-setup`. Platformas piešķirtu nosaukumu ieraksti uzdevuma laukā `branch`.
- Commit ziņa: `T-XXX: <Imperative summary>`, piemēram, `T-005: Rename middleware to proxy`. Virsraksts nav garāks par 72 zīmēm. PR virsrakstam ir tāda pati forma, un aprakstu raksti pēc `.github/pull_request_template.md`.
- Uzdevumi: `docs/tasks/T-XXX-short-name.md` pēc `docs/tasks/TEMPLATE.md`. Statusi ir `todo`, `in-progress`, `review` (PR atvērts), `done` (PR apvienots) un `blocked` (iemeslu raksti failā). Jaunu numuru ņem ar `sh scripts/task-check.sh --next`. Ja tas pats numurs parādās citā PR, pārdēvē savu failu.
- Žurnāli: `docs/log/YYYY-MM-DD-HHMM-agent-topic.md` pēc UTC laika (`date -u +%Y-%m-%d-%H%M`), viens fails sesijā. GitHub pārbaude `session-log` noraida PR, kas maina failus ārpus `docs/`, bet nepievieno jaunu failu mapē `docs/log/`. Izņēmums ir PR ar birku `skip-log`.
- Lēmumi: `docs/decisions/YYYY-MM-DD-topic.md` pēc `docs/decisions/TEMPLATE.md`.
- Kods: TypeScript `strict` režīmā, imports no `src/` caur `@/`. LV lapas ir mapē `src/app/(site)/`, bet EN, LT un ET lapas veido `src/app/[locale]/[[...slug]]/`. Mainot tekstu, atjauno visus četrus failus `src/data/content*.json`. Datubāzes shēmas izmaiņām pievieno Drizzle migrāciju ar `npm run db:generate`. Jaunu vides mainīgo pievieno `.env.example` un `docs/ARCHITECTURE.md` tikai ar nosaukumu.

## Iepriekšējā kārtība

Līdz 2026-12-05 darbu pierakstīja mapēs `docs/branches/` un `docs/handoffs/`. Tās saglabātas vēsturei, un jaunam darbam tās nepapildina. Iepriekšējā AGENTS.md pilns teksts un pārejas pamatojums ir [docs/decisions/2026-12-05-agent-workflow.md](docs/decisions/2026-12-05-agent-workflow.md).

## Next.js automātiskais bloks

Bloku starp `BEGIN:nextjs-agent-rules` un `END:nextjs-agent-rules` šī faila beigās ieraksta un atjauno `next dev` (Next.js 16). Nemaini un nedzēs to ar roku, jo pēc `npm run dev` tas atkal parādās kā nekomitēta izmaiņa. Bloka angliskais teksts liek pirms koda rakstīšanas izlasīt attiecīgo Next.js ceļvedi mapē `node_modules/next/dist/docs/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
