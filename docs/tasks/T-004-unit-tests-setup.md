---
status: todo
owner:
branch:
depends-on: [T-001]
issue:
---

# T-004: Vienībtestu iestatīšana

## Mērķis

Pievienot komandu `npm test` un pirmos vienībtestus tīrām funkcijām. Pašlaik repozitorijā nav automatizētu testu (audita atradums Nr. 10).

## Pieņemšanas kritēriji

- [ ] `package.json` ir skripts `test`, kas darbojas ar Node.js 24 bez datubāzes, tīkla un slepenām vērtībām.
- [ ] Testi aptver vismaz `src/i18n/config.ts` (`isLocale`, `localizedHref`, `format`) un `src/lib/members.ts` salīdzināšanas funkcijas (`namesMatch`, `phonesMatch`, `emailsMatch`, `censorName`).
- [ ] Imports caur `@/` testos darbojas.
- [ ] AGENTS.md c. sadaļā testu rindā ir īstā komanda, un README komandu sarakstā ir `npm test`.
- [ ] `npm run typecheck` un `npm run build` joprojām izdodas.

## Piezīmes

- Testu rīku izvēlies pats un pamato to lēmuma failā `docs/decisions/`. Node.js 24 iebūvētais `node --test` neatrisina `@/` importus bez papildu iestatījumiem. Tas nav pārbaudīts.
- Audita E2E testi 2026-12-02 bija sesijas pagaidu mapē un netika komitēti, tāpēc tos atkārtoti izmantot nevar.
- Testus T-002 moduļiem (`rigaDate`, `formInput`, `trainingEvents`, `rateLimit`) pievieno atsevišķā uzdevumā pēc T-002 apvienošanas.
