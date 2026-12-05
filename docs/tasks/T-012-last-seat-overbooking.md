---
status: blocked
owner:
branch:
depends-on: [T-002]
issue:
---

# T-012: Pēdējās vietas pārpārdošana

## Mērķis

Vietas aizņem tikai apmaksātie pieteikumi. Tāpēc pēdējo vietu var apmaksāt vairāki gaidoši pieteikumi, jo pabeigts maksājums netiek noraidīts (audita atradums Nr. 3). Administrators to redz rādītājā «Izpirktas / vietas kopā».

## Pieņemšanas kritēriji

- [ ] Uzvedība atbilst īpašnieka lēmumam par lieko apmaksāto pieteikumu.
- [ ] Pārbaudīts ar testa datubāzi: divi gaidoši pieteikumi uz vienu vietu un abi apmaksāti.

## Piezīmes

- Bloķēts: īpašniekam jāizlemj, kā rīkoties. Iespējas: pieņemt pārpārdošanu un risināt to manuāli, rezervēt vietu gaidošam pieteikumam uz ierobežotu laiku vai atmaksāt lieko maksājumu. Atmaksa caur EveryPay nav pārbaudīta.
- Saistīts lēmums: [vietas aizņem tikai apmaksātie](../decisions/2026-12-02-capacity-counts-paid-only.md).
