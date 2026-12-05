---
status: todo
owner:
branch:
depends-on: [T-001]
issue:
---

# T-006: Drošības galvenes

## Mērķis

Pievienot pamata drošības HTTP galvenes visām lapām un API (audita atradums Nr. 9). Risks bez tām ir zems, jo admin sīkdatne ir `SameSite=Strict`.

## Pieņemšanas kritēriji

- [ ] Atbildēs ir `X-Content-Type-Options: nosniff`, `Referrer-Policy` un aizsardzība pret iegulšanu rāmī (`X-Frame-Options` vai CSP `frame-ancestors`).
- [ ] `Permissions-Policy` neaizliedz kameru lapai `/skeneris`, jo skeneris lieto kameru.
- [ ] Pāreja uz SEB EveryPay maksājuma lapu un atgriešanās no tās darbojas pret testa imitāciju vai demo vidi. Pilnu CSP drīkst ieviest tikai režīmā `Content-Security-Policy-Report-Only` vai pēc pārbaudes.
- [ ] Galvenes pārbaudītas ar `curl -I` pret `npm start`.
- [ ] `npm run typecheck` un `npm run build` izdodas.

## Piezīmes

- Galvenes var iestatīt ar `headers()` failā `next.config.ts`.
- Kuras galvenes Vercel pievieno pats, nav pārbaudīts. No Claude Code mākoņa vides vietne www.driftaskola.lv 2026-12-05 nebija sasniedzama.
