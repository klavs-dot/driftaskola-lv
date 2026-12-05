# Darba kārtība vairākiem AI aģentiem

- Datums un laiks (UTC): 2026-12-05 21:49
- Zars: `claude/T-001-agent-workflow`
- Sākuma commit (pilns SHA): `982319ac08f5439f467344ebab203b3310d54276`
- Dokumentētā koda versija (pilns SHA): `982319ac08f5439f467344ebab203b3310d54276`. Vietnes kods šajā sesijā nav mainīts.
- PR: [klavs-dot/driftaskola-lv#1](https://github.com/klavs-dot/driftaskola-lv/pull/1) uz `main`

## Aģents un modelis

Claude Code mākoņa sesijā (claude.ai). Modeļa identifikators šeit nav ierakstīts, jo Claude Code sesijas noteikumi neļauj to ierakstīt repozitorija failos.

## Uzdevums

[T-001: Darba kārtība vairākiem AI aģentiem](../tasks/T-001-agent-workflow-setup.md)

## Kas izdarīts

- Izpētīts repozitorijs: faili, kods, commit vēsture, seši attālie zari, PR (nav neviena), birkas (tikai noklusējuma), zaru aizsardzība (nav) un Vercel projekts.
- `AGENTS.md` pārveidots par vienīgo noteikumu avotu ar sadaļām a–e. Iepriekšējo noteikumu būtība iekļauta jaunajās sadaļās, un pilns iepriekšējais teksts saglabāts lēmuma failā.
- `README.md` papildināts ar mērķauditoriju, stāvokli, komandām, mapju karti un norādi uz `AGENTS.md`.
- Izveidoti `GEMINI.md` un `.github/copilot-instructions.md`, kas tikai norāda uz `AGENTS.md`. `CLAUDE.md` jau saturēja tikai `@AGENTS.md`.
- Izveidoti `docs/STATUS.md`, `docs/ARCHITECTURE.md`, uzdevumu, žurnāla un lēmumu veidnes, uzdevumi T-001–T-014 un septiņi lēmumu faili. Pieci no tiem pieraksta īpašnieka 2026-12-02 lēmumus no T-002.
- Pievienota PR veidne, GitHub Actions pārbaude `session-log` ar skriptu `.github/scripts/check-session-log.sh` un uzdevumu pārbaudes skripts `scripts/task-check.sh`.
- Pievienots `.env.example` tikai ar mainīgo nosaukumiem, papildināts `.gitignore`.
- `docs/branches/README.md` un `docs/handoffs/README.md` sākumā pievienota piezīme, ka tās ir iepriekšējā kārtība.
- Atvērts PR #1 uz `main`, un T-001 statuss nomainīts uz `review`.
- Pēc jaunā aģenta pārbaudes papildināts `AGENTS.md` (ko darīt, ja neviens uzdevums nav pieejams), `docs/STATUS.md` un T-003 piezīmes komanda.

## Mainītie faili

- Mainīti: `AGENTS.md`, `README.md`, `.gitignore`, `docs/branches/README.md`, `docs/handoffs/README.md`.
- Jauni: `GEMINI.md`, `.env.example`, `.github/copilot-instructions.md`, `.github/pull_request_template.md`, `.github/workflows/session-log.yml`, `.github/scripts/check-session-log.sh`, `scripts/task-check.sh`, `docs/STATUS.md`, `docs/ARCHITECTURE.md`, `docs/tasks/*`, `docs/log/*`, `docs/decisions/*`.
- Nav mainīti: `CLAUDE.md`, `docs/project-map.md`, `docs/ekspluatacija.md` (tos maina T-002, tāpēc tie atstāti, lai nerastos konflikti) un viss vietnes kods.

## Lēmumi un pamatojums

- [Darba kārtība vairākiem AI aģentiem](../decisions/2026-12-05-agent-workflow.md): atsevišķi faili uzdevumiem, žurnālam un lēmumiem, YAML galvene, pārbaudes skripts un `session-log` pārbaude.
- [Produkcijas kods un darba kārtība nonāk `main` ar vienu PR](../decisions/2026-12-05-integration-branch.md): zars veidots no `codex/driftaskola-live`, jo `main` ir novecojis.
- `next dev` pats ieraksta `AGENTS.md` beigās Next.js bloku. Bloks iekļauts komitētajā failā, lai `npm run dev` neradītu nekomitētas izmaiņas.
- Visi `todo` uzdevumi ir atkarīgi no T-001 vai T-002, lai neviens aģents nesāktu darbu no novecojušā `main`.
- Vercel API rāda, ka projekts ir saistīts ar GitHub repozitoriju, tāpēc dokumentācijā brīdināts, ka apvienošana ar `main` var izraisīt izvietošanu (nav pārbaudīts).

## Kas nav pabeigts

- PR #1 gaida cilvēka pārskatīšanu un apvienošanu. Pirms apvienošanas jāpārbauda Vercel projekta Git iestatījumi, jo apvienošana var izraisīt produkcijas izvietošanu.
- GitHub iestatījumi (birka `skip-log`, `main` aizsardzība un obligātā pārbaude `session-log`) jāiestata cilvēkam.
- Nekomitēto izmaiņu darba kopijā nav. Pārbaužu žurnāli palika sesijas pagaidu mapē un nav saglabāti.

## Nākamais solis nākamajam aģentam

Kad cilvēks ir apvienojis PR #1 ar `main`, palaid `sh scripts/task-check.sh T-003`. Ja T-001 vēl ir `review`, nomaini to uz `done`, kā nosaka `AGENTS.md`, un sāc T-003.

## Kā pārbaudīt rezultātu

### Izpildītās pārbaudes un rezultāti

- Ar Node.js 24.23.0 un npm 11.21.3 uz commit `982319a` bez vides mainīgajiem: `npm ci` izdevās, `npm run typecheck` izdevās, `npm run build` izdevās ar vienu brīdinājumu par novecojušo `middleware`.
- `npm run dev` un `npm start`: `/`, `/en`, `/lt`, `/et`, `/pieteikties-treninam`, `/api/treninu-datumi` un `/api/content` atgrieza 200, `/admin` atgrieza 404, `/api/admin/data` atgrieza 401, `/en` lapā ir `<html lang="en">`, un kalendāra API atgrieza `{"ok":true,"dates":[]}`.
- `.github/scripts/check-session-log.sh` ar 11 parauga ievadēm deva gaidīto rezultātu: tikai `docs/`, kods ar žurnālu, kods bez žurnāla, tikai veidne, mainīts esošs žurnāls, pārdēvēšana no `src/` uz `docs/`, nepareizs žurnāla nosaukums, pēdējā rinda bez jaunas rindas, tukša ievade, dzēsts fails ārpus `docs/` un fails ar atstarpēm.
- `session-log.yml` ir derīgs YAML. Abi skripti izgāja `sh -n` (dash) un `bash -n` sintakses pārbaudi.
- `sh scripts/task-check.sh`: `--next` deva `T-015`, `T-003` deva kodu 1 (atkarība T-001 nav pabeigta), `T-001` deva kodu 0, `T-999` un nederīgs arguments deva kodu 3.
- `node_modules/next/dist/server/lib/generate-agent-files.js` funkcija `hasCurrentAgentRules` atgrieza `true` jaunajam `AGENTS.md`.
- Pēc push `task-check.sh` rādīja T-001 kā «this branch» (kods 0) un T-002 kā aizņemtu zarā `claude/driftaskola-live-audit` (kods 1). Rezerves ceļš ar `curl` strādāja, kad `gh` neizdevās. Bez `gh` un `curl` skripts deva kodu 2.
- PR #1 faktiskais failu saraksts no GitHub API (176 faili) caur `check-session-log.sh` deva kodu 0 un atrada šo žurnālu.
- GitHub Actions pārbaude `session-log` PR #1 pirmajam commit `5c42f81` beidzās ar `success` (nolasīts caur check-runs API).
- Jauns Claude apakšaģents bez sarunas konteksta saņēma vienīgo norādi «Izlasi AGENTS.md un pasaki, kas ir šis projekts, kas ir izdarīts un kurš uzdevums jāņem nākamais.» Apakšaģents pareizi nosauca projektu, Codex izvietojumu, T-002 un T-001 stāvokli. Nākamo uzdevumu tas noteica pareizi: aģentam pašlaik nav pieejama uzdevuma, un pēc T-001 apvienošanas jāņem T-003. To apstiprināja arī `task-check.sh`. Atbilde bija precīza un bez minējumiem, tāpēc pārbaude netika atkārtota. Apakšaģenta ieteikumi ieviesti. Piezīme: apakšaģenta kontekstā bija arī iepriekšējais `AGENTS.md` teksts, ko šī sesija ielādēja pirms izmaiņām, bet apakšaģents vadījās pēc faila diskā. Jaunā sesijā tiek ielādēts jaunais fails.

### Izlaistās pārbaudes

- `npm run db:generate` un `npm run db:migrate`: nav pārbaudīts, jo testa datubāze šajā sesijā netika izmantota.
- Publiskā vietne www.driftaskola.lv: nav pārbaudīts, jo mākoņa vides tīkls to bloķē.
- GitHub Actions palaišanas žurnāls: no šīs vides nav pieejams, jo Actions API ir bloķēts.
