# Audita labojumi produkcijas vietnē

- Mērķis — saglabāt daudzvalodu vietni un uzlabot administratora piekļuvi, biļešu reģistrāciju un satura glabāšanu.
- Precīzs Git atzars — `codex/driftaskola-live`
- Lietotne vai modulis — vietne `www.driftaskola.lv`, satura redaktors, administrācija un skeneris.
- Pēdējā atjaunināšana — 2026-12-02.
- Koda atskaites commit SHA — `73a1b83fee7ff3ac26fe357df29bb3dba0e22acd`
- Saglabātais rezultāts — [produkcijas avota atzars GitHub](https://github.com/klavs-dot/driftaskola-lv/tree/codex/driftaskola-live) un [publiskā vietne](https://www.driftaskola.lv/).
- Iepriekšējais izpildītājs ir pārtraucis rakstīt — jā.

## Paveiktais

- Pārnesu esošo Vercel versiju no atsevišķas avota darba kopijas. Bāzes atbilstība pārbaudīta pēc astoņu Vercel augšupielādēto failu kontrolsummām. Sākotnējā darba kopija saglabāta.
- [Administratora autorizācija](../../src/lib/adminAccess.ts) izmanto parakstītu sīkdatni un kopīgu pārbaudi visām administratora API. Rezerves PIN ir noņemts.
- [Skeneris](../../src/app/skeneris/Scanner.tsx) izmanto atsevišķu paroli. [Biļetes API](../../src/app/api/ticket/checkin/route.ts) reģistrācijas atzīmi saglabā ar nosacītu atomisku atjauninājumu.
- [Satura krātuve](../../src/lib/content.ts) saglabā atsevišķos valodu katalogus, validē latviešu satura rediģēšanu pašmitinātā vidē un aizstāj failu atomiski. Vercel izmanto būvē iekļautos katalogus.
- Atjaunināju [npm atkarības un skriptus](../../package.json), saglabājot esošās datubāzes migrācijas, PDF failus un maksājumu integrācijas.

## Palaistās pārbaudes

- Ar Node.js 24 izdevās `npm ci`, `npm run typecheck`, `npm run build` un `npm audit`. Skeneris neatrada zināmas atkarību ievainojamības.
- `drizzle-kit check` izdevās bez reālas datubāzes migrācijas. Nodemailer ar testa transportu izveidoja ziņojumu un PDF pielikumu.
- Lokālā Chrome pārbaudē izdevās pieteikšanās, satura saglabāšana pagaidu failā, izrakstīšanās un skenera atbloķēšana. Pārbaudītas četras valodas, publiskie galapunkti un statiskie resursi.

## Izlaidums

- Vercel būve ar koda atskaites SHA izvietota esošajā projektā `driftaskola-lv`. Vispirms pārbaude bez domēna pārslēgšanas, pēc tam atkārtota pārbaude ražošanas domēnā.
- Gan priekšskatījumā, gan ražošanā HTTP 200 atgrieza sākumlapa visās četrās valodās, programmas, treniņu kalendārs, kontakti, ziedojumu lapa, juridiskās lapas un publiskās satura un kalendāra atbildes. Administratora dati bez sesijas atgrieza 401. Pārbaudīta pieteikšanās, sesijas statuss, izrakstīšanās un skenera atbloķēšana bez biļetes.
- Vercel produkcijas izvietojuma ID ir `dpl_81dCSWRCuU8FTN5b5Cch1Lf7jW5Q`. Iepriekšējais atjaunošanas punkts ir `dpl_BUgcB7krbCLr1LYMThz9PbFoG9vd`.
- Izvietojums ir veikts no pārbaudīta Git arhīva ar Vercel CLI. Nākamu GitHub komitu automātiska izvietošana šajā darbā netika konfigurēta.

## Nepārbaudītais un atlikušais darbs

Ražošanas maksājumi, e-pastu piegāde un īstu biļešu izmantošana pārbaudē netika darbināta. Būve brīdina, ka Next.js konvencija `middleware` ir novecojusi. Vietnes ceļu un SEO noteikumi saglabāti.

## Lēmumi un darba kopija

Ražošanas iestatījumos ir vajadzīgi `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` un `SCANNER_PASSWORD`. Lokālās un Vercel slepenās vērtības ir ārpus Git. Izvietošanai izmantota pārbaudīta koda kopija bez lokālajiem vides failiem. Atsevišķa Issue vai PR nav atvērta.

## Nākamais solis

Pirms nākamā uzdevuma salīdzini atzara HEAD ar Vercel izvietoto koda versiju un atkārto skartās vietnes pārbaudes. Sāc ar [atzara stāvokli](../branches/branch-04580387c8f655ddf213368386d86216853e27068cb3c1a180844ae684ad56fd.md) un [palaišanas ceļvedi](../ekspluatacija.md).
