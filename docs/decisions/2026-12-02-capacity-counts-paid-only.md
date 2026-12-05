# Treniņa vietas aizņem tikai apmaksātie pieteikumi

- Datums: 2026-12-02
- Statuss: pieņemts. Ieviests zarā `claude/driftaskola-live-audit` (commit `1ea8439`), vēl nav apvienots un nav produkcijā.
- Pieņēma: īpašnieks («tikai apmaksātie, nevis gaidošie»)
- Saistītais uzdevums: T-002

## Konteksts

Treniņam ir ierobežots automašīnu vietu skaits (`capacity`). Bija jāizlemj, vai vietu aizņem arī pieteikums, kas vēl gaida apmaksu.

## Lēmums

- Vietu skaitā ieskaita tikai apmaksātus pieteikumus ar automašīnu, tāpat kā admin rādītājā «Izpirktas / vietas kopā». Līdzbraucējus neieskaita.
- Kad vietas ir aizņemtas, kalendāra API atzīmē treniņu kā pilnu, izvēle «Ar automašīnu» ir atspējota ar paziņojumu četrās valodās, un API pieteikumu ar automašīnu noraida ar 409. Līdzbraucēji joprojām var pieteikties.

## Apsvērtās alternatīvas

- Ieskaitīt arī gaidošos pieteikumus. Atteikts, jo neapmaksāti pieteikumi bloķētu vietas.

## Sekas

- Pēdējo vietu var apmaksāt vairāki gaidoši pieteikumi: uzdevums T-012.
