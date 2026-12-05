# Biedra dzēšana anonimizē datus un saglabā rēķinus

- Datums: 2026-12-02
- Statuss: pieņemts. Ieviests zarā `claude/driftaskola-live-audit` (commit `1ea8439`), vēl nav apvienots un nav produkcijā.
- Pieņēma: īpašnieks («labāk anonimizē»)
- Saistītais uzdevums: T-002

## Konteksts

Administrators varēja dzēst biedru. Biedram var būt izsniegti rēķini un maksājumi, kurus grāmatvedībai jāsaglabā.

## Lēmums

- Ja biedram ir rēķins vai maksājums, dati tiek anonimizēti. Vārds kļūst «Anonimizēts biedrs». E-pasts, telefons, personas kods, adreses, organizācijas un pārstāvja dati tiek dzēsti, piezīmes aizstāj anonimizēšanas datums, statuss kļūst `rejected`, un publicitātes piekrišana tiek atsaukta.
- Rēķini un maksājumi paliek nemainīti, arī rēķinā ierakstītais saņēmējs.
- Biedru bez rēķiniem un maksājumiem dzēš pilnībā.
- Vēlāks SEB atzvans anonimizētu biedru vairs nepadara par `supporter`. Admin panelī poga saucas «Dzēst datus».

## Apsvērtās alternatīvas

- Pilnīga dzēšana arī ar rēķiniem. Atteikts, jo pazustu grāmatvedības dati.
- Datu saglabāšana bez izmaiņām. Atteikts privātuma dēļ.

## Sekas

- Datubāzes migrācija nav vajadzīga. Anonimizētu biedru atpazīst pēc vārda un tukšiem identifikatoriem.
- Treniņu pieteikumi nav saistīti ar biedru, tāpēc anonimizēšana tos nemaina: uzdevums T-014.
