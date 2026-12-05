---
status: blocked
owner:
branch:
depends-on: [T-002]
issue:
---

# T-010: Kvīšu datums eksportā

## Mērķis

Rēķinu eksportā kvītis tiek datētas ar eksporta dienu (audita atradums Nr. 4). Datumam jāatbilst grāmatvedības prasībām.

## Pieņemšanas kritēriji

- [ ] Eksportā kvīts datums ir tas, ko izvēlējās grāmatvedība, piemēram, apmaksas vai izsniegšanas datums.
- [ ] Datumi lieto Rīgas kalendāra dienu, tāpat kā pārējais eksports pēc T-002.
- [ ] Pārbaudīts ar testa datubāzi abiem eksporta variantiem (`basis=created` un `basis=paid`).

## Piezīmes

- Bloķēts: grāmatvedībai jāizlemj, kuram datumam jābūt kvītī. Pēc tam jāgaida T-002 apvienošana, jo eksporta kodu maina T-002.
- Eksports: `src/app/api/admin/invoices-export/route.ts`. Saistīts lēmums: [eksporta perioda variants](../decisions/2026-12-02-invoice-export-date-basis.md).
