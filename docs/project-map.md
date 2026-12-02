# Projekta karte

| Joma | Kur sākt |
| --- | --- |
| Latviešu vietne | [Sākumlapa](../src/app/%28site%29/page.tsx), [izkārtojums](../src/app/%28site%29/layout.tsx), [navigācija](../src/components/Navbar.tsx) |
| Angļu, lietuviešu un igauņu vietne | [Valodu maršruti](../src/app/%5Blocale%5D/%5B%5B...slug%5D%5D/page.tsx), [valodu konfigurācija](../src/i18n/config.ts) |
| Saturs un satura API | [Satura katalogi](../src/data/), [satura lasīšana](../src/lib/content.ts), [satura API](../src/app/api/content/route.ts) |
| Treniņi un dalībnieki | [Treniņu lapa](../src/app/%28site%29/pieteikties-treninam/page.tsx), [pieteikumu API](../src/app/api/treninu-pieteikums/route.ts), [kalendāra API](../src/app/api/treninu-datumi/route.ts), [treniņa pieejamība un vietas](../src/lib/trainingEvents.ts), [formu ievades robežas](../src/lib/formInput.ts), [ātruma ierobežojumi](../src/lib/rateLimit.ts), [slēptais pretbotu lauks](../src/components/Honeypot.tsx) |
| Biedri un ziedojumi | [Biedru API](../src/app/api/biedri/route.ts), [biedru funkcijas un anonimizēšana](../src/lib/members.ts), [ziedojumi](../src/components/DonateForm.tsx), [maksājumu paziņojumu API](../src/app/api/seb-webhook/route.ts), [atgriešanās pēc maksājuma](../src/lib/paymentReturn.ts) |
| Administrēšana un biļetes | [Sesijas pārbaude](../src/lib/adminAccess.ts), [redaktors](../src/app/admin/dashboard/page.tsx), [skeneris](../src/app/skeneris/Scanner.tsx), [biļetes atzīmēšanas API](../src/app/api/ticket/checkin/route.ts) |
| Datu bāze, PDF un izvietošana | [Drizzle shēma](../src/lib/db/schema.ts), [migrāciju faili](../drizzle/), [PDF avoti un fonti](../src/lib/invoice/), [Rīgas datums](../src/lib/rigaDate.ts), [Next.js iestatījumi](../next.config.ts) |

[Lokālās palaišanas un uzturēšanas ceļvedis](ekspluatacija.md)
