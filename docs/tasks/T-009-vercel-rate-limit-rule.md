---
status: blocked
owner:
branch:
depends-on: [T-002]
issue:
---

# T-009: Vietnes mēroga ātruma ierobežojums Vercel

## Mērķis

T-002 ātruma ierobežojumi darbojas katras servera instances atmiņā, tāpēc Vercel ar vairākām instancēm tie neierobežo visu vietni (audita atradums Nr. 1). Vajag Vercel Firewall noteikumu publiskajām formām un admin pieteikšanās API.

## Pieņemšanas kritēriji

- [ ] Vercel Firewall noteikumi aptver `POST /api/treninu-pieteikums`, `/api/ziedot`, `/api/biedri` un `/api/auth`, un to robežas atbilst T-002 lēmumam vai ir pamatoti mainītas.
- [ ] SEB atzvans `/api/seb-webhook` un biļešu skeneris netiek ierobežoti.
- [ ] Noteikumi pārbaudīti priekšskatījuma vidē, pirms tos ieslēdz produkcijā.
- [ ] Noteikumi aprakstīti `docs/ekspluatacija.md`.

## Piezīmes

- Bloķēts: vajag cilvēka atsevišķu produkcijas uzdevumu un piekļuvi Vercel projektam `driftaskola-lv`. Jāgaida arī T-002 apvienošana.
- Robežas un pamatojums: [lēmums par ātruma ierobežojumiem](../decisions/2026-12-02-rate-limits-and-honeypot.md).
- Pašmitinātā vidē serverim jābūt aiz starpniekservera, kas pārraksta `x-forwarded-for`.
