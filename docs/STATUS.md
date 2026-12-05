# Projekta stāvoklis

Viena lapa par to, kas notiek tagad. Sesijas beigās katrs aģents maina tikai savas rindas: sava uzdevuma rindu, savus punktus un savu ierakstu sadaļā «Pēdējoreiz atjaunoja». Konflikta gadījumā saglabā abu pušu saturu.

## Kas strādā

- Produkcijas vietne Vercel projektā `driftaskola-lv`: 2026-12-02 ar CLI izvietota versija `73a1b83` no zara `codex/driftaskola-live`. Avots: [Codex nodošanas pieraksts](handoffs/2026-12-02-audita-labojumi-produkcija.md). Publiskā vietne 2026-12-05 nav pārbaudīta, jo Claude Code mākoņa vides tīkls neļauj piekļūt www.driftaskola.lv.
- Kodā ir publiskā vietne četrās valodās, treniņu kalendārs, biedru pieteikumi, ziedojumi ar SEB EveryPay, rēķinu un biļešu PDF, e-pasti, admin panelis un biļešu skeneris. Plūsmas ar testa datubāzi un imitācijām pārbaudītas 2026-12-02 audita sesijā (T-002), nevis produkcijā.
- 2026-12-05 ar Node.js 24 uz commit `982319a` izdevās `npm ci`, `npm run typecheck` un `npm run build`. `npm run dev` un `npm start` bez iestatījumiem atgrieza HTTP 200 lapām `/`, `/en`, `/lt`, `/et` un kalendāra API, un `/admin` atgrieza 404.
- Aģentu darba kārtība: `AGENTS.md`, uzdevumi, žurnāls, lēmumi, PR veidne, pārbaude `session-log` un `scripts/task-check.sh`. Tā ir T-001 PR un gaida pārskatīšanu. Pārbaude `session-log` šim PR GitHub izdevās.

## Kas ir procesā

| Uzdevums | Statuss | Zars | PR |
| --- | --- | --- | --- |
| [T-001](tasks/T-001-agent-workflow-setup.md) darba kārtība AI aģentiem | review | `claude/T-001-agent-workflow` | [#1](https://github.com/klavs-dot/driftaskola-lv/pull/1) |
| [T-002](tasks/T-002-production-audit-fixes.md) audits un steidzamie labojumi | review | `claude/driftaskola-live-audit` | nav atvērts |

## Kas ir nākamais

1. Cilvēks pārskata un apvieno T-001 PR [#1](https://github.com/klavs-dot/driftaskola-lv/pull/1) ar `main`. Pirms tam pārbauda, vai apvienošana izraisīs Vercel produkcijas izvietošanu.
2. Cilvēks pārskata T-002 un izlemj, uz kuru zaru to apvienot un kad izvietot.
3. Pēc T-001 apvienošanas aģenti ņem uzdevumus pēc numura: T-003 (lint), T-004 (testi), T-005 (`proxy`), T-006 (drošības galvenes), T-007 (e-pasts biļetes lapā). T-008 sākas pēc T-002 apvienošanas.
4. T-009–T-014 ir bloķēti, līdz cilvēks pieņem lēmumu vai dod piekļuvi. Kas jāizlemj, rakstīts katrā uzdevuma failā.

## Zināmās problēmas un šķēršļi

- `main` (`f32591f`) satur agrīnu vietnes versiju bez produkcijas koda un bez `AGENTS.md`. Produkcijas kodu un šo kārtību `main` ienes T-001 PR.
- Kamēr T-001 nav apvienots, neviens `todo` uzdevums nav pieejams, jo visi ir atkarīgi no T-001 vai T-002. Aģents, kurš šajā laikā sāk sesiju, ziņo to cilvēkam un darbu nesāk.
- Vercel projekts ir saistīts ar GitHub repozitoriju, un 2026. gada augustā produkcija tika izvietota no `main`. Tāpēc apvienošana ar `main` var izraisīt produkcijas izvietošanu. Nav pārbaudīts. Pēc zaru push 2026-12-02 jauni Vercel izvietojumi neparādījās.
- Nav automatizētu testu un lint (T-003, T-004).
- Next.js 16 būve brīdina par novecojušo `middleware` (T-005).
- Zari `codex/driftaskola-audit`, `codex/driftaskola-audit-v0` un `v0/klavs-4414-9f791893` nav apvienoti. To likteni lemj cilvēks.
- Claude Code mākoņa vidē nav pieejams www.driftaskola.lv un GitHub Actions API, tāpēc no tās nevar pārbaudīt publisko vietni un Actions palaišanas žurnālus.

## Pēdējoreiz atjaunoja

- 2026-12-05 21:49 UTC, claude, T-001
