---
status: todo
owner:
branch:
depends-on: [T-002]
issue:
---

# T-008: Atomiska rēķina numura piešķiršana

## Mērķis

`getOrCreateInvoiceNumber` vienai entītijai nav atomisks. SEB atzvans pēc T-002 vairs nerada dublikātus, bet vienlaicīgas admin darbības teorētiski var piešķirt divus numurus (audita atradums Nr. 2).

## Pieņemšanas kritēriji

- [ ] Datubāzes līmenī ir unikāls ierobežojums (piemēram, daļējs unikāls indekss), kas neļauj vienai entītijai divus rēķinus vienā sērijā.
- [ ] Ir jauna Drizzle migrācija mapē `drizzle/`, un esošās migrācijas nav mainītas.
- [ ] Pārbaude ar lokālu testa datubāzi: vienlaicīgi izsaukumi vienai entītijai atgriež vienu numuru.
- [ ] SEB atzvana uzvedība nav mainījusies.
- [ ] `npm run typecheck` un `npm run build` izdodas.

## Piezīmes

- Kods ir `src/lib/invoice/numbering.ts`, un to maina T-002, tāpēc sāc pēc T-002 apvienošanas.
- Migrāciju produkcijas datubāzē piemēro tikai cilvēka apstiprinātā izvietošanas uzdevumā. Pirms tam jāpārbauda, vai produkcijas datos jau nav dublikātu.
