---
status: todo
owner:
branch:
depends-on: [T-001]
issue:
---

# T-005: Next.js `middleware` pārnešana uz `proxy`

## Mērķis

Next.js 16 būve brīdina: «The "middleware" file convention is deprecated. Please use "proxy" instead.» Jāpārnes `src/middleware.ts` uz jauno `proxy` konvenciju, saglabājot tā uzvedību (audita atradums Nr. 8).

## Pieņemšanas kritēriji

- [ ] `npm run build` vairs nerāda brīdinājumu par `middleware`.
- [ ] Galvene `x-pathname` joprojām tiek iestatīta, un `<html lang>` ir `lv` lapā `/`, `en` lapā `/en`, `lt` lapā `/lt` un `et` lapā `/et`. Pārbaudi ar `npm run build`, `npm start` un `curl`.
- [ ] Statiskie faili, `/sitemap.xml`, `/robots.txt` un `/manifest.webmanifest` joprojām atgriež HTTP 200.
- [ ] `npm run typecheck` izdodas.

## Piezīmes

- Galveni lasa `src/app/layout.tsx`, lai iestatītu lapas valodu.
- Pirms maiņas izlasi Next.js 16 ceļvedi par `proxy` mapē `node_modules/next/dist/docs/`, tostarp par izpildes vidi. Atšķirības no `middleware` nav pārbaudītas.
- 2026-12-05 šis brīdinājums bija vienīgais `npm run build` brīdinājums uz commit `982319a`.
