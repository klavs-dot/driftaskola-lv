---
status: blocked
owner:
branch:
depends-on: [T-002]
issue:
---

# T-014: Treniņu pieteikumu datu dzēšana

## Mērķis

Treniņu pieteikumi nav saistīti ar biedru, tāpēc biedra anonimizēšana tos nemaina (audita atradums Nr. 6). Pilnīgas dzēšanas pieprasījumā pieteikumu un dalībnieku dati jāapstrādā atsevišķi.

## Pieņemšanas kritēriji

- [ ] Īpašnieks ir izlēmis, kurus pieteikuma datus dzēst vai anonimizēt un kurus saglabāt grāmatvedībai.
- [ ] Administrators var izpildīt dzēšanas pieprasījumu treniņu pieteikumam, un rēķini paliek nemainīti.
- [ ] Pārbaudīts ar testa datubāzi.

## Piezīmes

- Bloķēts: vajag īpašnieka lēmumu par datu glabāšanu. Jāgaida arī T-002 apvienošana.
- Saistīts lēmums: [biedru datu anonimizēšana](../decisions/2026-12-02-member-data-anonymization.md).
