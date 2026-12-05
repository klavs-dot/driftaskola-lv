---
status: todo
owner:
branch:
depends-on: [T-001]
issue:
---

# T-007: E-pasts biļetes lapā

## Mērķis

Biļetes lapa `/bilete/<token>` rāda dalībnieka e-pastu ikvienam, kam ir saite vai QR kods (audita atradums Nr. 7). E-pastam nav jābūt pilnībā redzamam.

## Pieņemšanas kritēriji

- [ ] Biļetes lapa e-pastu nerāda vai rāda to daļēji aizklātu.
- [ ] Skeneris un admin panelis joprojām rāda vajadzīgos dalībnieka datus.
- [ ] Izvēle (noslēpt vai aizklāt) pierakstīta `docs/decisions/`.
- [ ] `npm run typecheck` un `npm run build` izdodas.

## Piezīmes

- E-pastu rāda `src/app/bilete/[token]/page.tsx` (2026-12-05 tā bija 156. rinda).
- Ja nav skaidrs, vai pasākuma ieejā e-pastu izmanto dalībnieka identificēšanai, jautā cilvēkam un līdz atbildei atzīmē uzdevumu kā `blocked`.
