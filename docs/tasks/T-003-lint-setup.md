---
status: todo
owner:
branch:
depends-on: [T-001]
issue:
---

# T-003: Lint iestatīšana

## Mērķis

Pievienot komandu `npm run lint`, lai aģenti sesijas beigās var palaist lint, kā prasa AGENTS.md. Pašlaik repozitorijā lint nav.

## Pieņemšanas kritēriji

- [ ] `package.json` ir skripts `lint`, un ESLint konfigurācija ir repozitorijā.
- [ ] Jaunās izstrādes atkarības ir `package-lock.json`, un `npm ci` izdodas ar Node.js 24.
- [ ] `npm run lint` izdodas uz pašreizējā `main` koda. Ja to panāk ar noteikumu izslēgšanu, katram izslēgtajam noteikumam ir pamatojums konfigurācijā vai lēmuma failā.
- [ ] AGENTS.md c. sadaļā lint rindā ir īstā komanda, un README komandu sarakstā ir `npm run lint`.
- [ ] `npm run typecheck` un `npm run build` joprojām izdodas.

## Piezīmes

- Pārbaudi Next.js 16 dokumentāciju mapē `node_modules/next/dist/docs/`, kā tagad ieteikts iestatīt ESLint. Vai komanda `next lint` vēl pastāv, nav pārbaudīts.
- Nelabo lint kļūdas failos, kurus maina T-002, lai nerastos konflikti. Šo failu sarakstu parāda `git diff --stat origin/main...origin/claude/driftaskola-live-audit` (trīs punkti: tikai T-002 izmaiņas). Ja tajos ir kļūdas, pieraksti tās jaunā uzdevumā.
- Lint pārbaudi GitHub Actions šajā uzdevumā nepievieno. To var darīt atsevišķā uzdevumā.
