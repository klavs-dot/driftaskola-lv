# Rēķinu eksports pēc izveides vai apmaksas datuma

- Datums: 2026-12-02
- Statuss: pieņemts. Ieviests zarā `claude/driftaskola-live-audit` (commit `1ea8439`), vēl nav apvienots un nav produkcijā.
- Pieņēma: īpašnieks («lai ir abi varianti»)
- Saistītais uzdevums: T-002

## Konteksts

Admin eksports atlasīja maksājumus pēc to izveides datuma. Maksājums, kas izveidots vienā dienā un apmaksāts nākamajā, grāmatvedībai var būt vajadzīgs pēc apmaksas datuma.

## Lēmums

- Admin panelī ir izvēle «Periods pēc» ar variantiem «maksājuma izveides datuma» un «apmaksas datuma». Noklusējums ir izveides datums, kā līdz šim.
- API parametrs ir `basis=created` vai `basis=paid`. Cita vērtība saņem 400. Faila nosaukumā ir `pec-izveides` vai `pec-apmaksas`.

## Apsvērtās alternatīvas

- Pāriet tikai uz apmaksas datumu. Atteikts, jo tas mainītu līdzšinējo uzvedību.
- Atstāt tikai izveides datumu. Atteikts pēc īpašnieka lēmuma.

## Sekas

- Kvīšu datums eksportā joprojām ir eksporta diena. Tas jāsaskaņo ar grāmatvedību: uzdevums T-010.
