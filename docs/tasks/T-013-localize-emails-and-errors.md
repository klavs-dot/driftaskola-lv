---
status: blocked
owner:
branch:
depends-on: [T-002]
issue:
---

# T-013: E-pastu, PDF un kļūdu ziņojumu valodas

## Mērķis

Vietne ir četrās valodās, bet e-pasti, PDF dokumenti un API kļūdu ziņojumi ir tikai latviski (audita atradums Nr. 5).

## Pieņemšanas kritēriji

- [ ] Īpašnieks ir izlēmis, kuri teksti jātulko un kuri paliek latviski.
- [ ] Pēc lēmuma darbs sadalīts uzdevumos, ko var pabeigt vienā sesijā.

## Piezīmes

- Bloķēts: vajag īpašnieka lēmumu. Rēķiniem un kvītīm, iespējams, jāpaliek latviski grāmatvedības dēļ. Tas nav pārbaudīts.
- Tulkojumus LT un ET valodā jāpārskata dzimtās valodas runātājam.
- E-pastu teksti ir `src/lib/invoice/issue.ts`, PDF teksti ir `src/lib/invoice/`, un API kļūdu teksti ir maršrutos `src/app/api/`.
