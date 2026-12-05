# Arhitektūra

Apraksts atbilst kodam commit `982319a` (zars `codex/driftaskola-live`, produkcijas versija `73a1b83` un dokumentācija). Audita zara `claude/driftaskola-live-audit` izmaiņas šeit nav iekļautas, izņemot norādes uz tām. Faktus pārbaudīja Claude 2026-12-05 pēc koda, ja nav norādīts citādi.

## Tehnoloģijas

| Joma | Rīks |
| --- | --- |
| Izpildes vide | Node.js 24, npm |
| Ietvars | Next.js 16 (App Router, `output: "standalone"`), React 19 |
| Valoda un stils | TypeScript 6 (`strict`), Tailwind CSS 4 |
| Datubāze | PostgreSQL, Drizzle ORM ar `postgres` (postgres.js), migrācijas `drizzle-kit` |
| Dokumenti | `pdf-lib` ar `@pdf-lib/fontkit` un DejaVu fontiem, `qrcode` biļešu QR kodiem |
| E-pasts | `nodemailer` caur SMTP |
| Skeneris | `html5-qrcode` pārlūkā |
| Ikonas | `lucide-react` |

## Komponenti un to saistības

| Komponents | Kur atrodas | Ko dara |
| --- | --- | --- |
| LV publiskās lapas | `src/app/(site)/` | 13 lapas: sākumlapa, programmas, treniņu pieteikums, biedri, iestāšanās, ziedojumi, par biedrību, draugi, kontakti un četras juridiskās lapas. |
| EN, LT, ET lapas | `src/app/[locale]/[[...slug]]/page.tsx` | Tie paši komponenti ar attiecīgās valodas saturu ceļos `/en`, `/lt`, `/et`. |
| Valodas noteikšana | `src/middleware.ts`, `src/app/layout.tsx` | Starpprogramma ieliek galvenē `x-pathname`, un saknes izkārtojums pēc tās iestata `<html lang>`. Next.js 16 iesaka `proxy` konvenciju (T-005). |
| Saturs | `src/data/content*.json`, `src/lib/content.ts`, `src/lib/content-schema.ts`, `/api/content` | Teksti četrās valodās. Vercel lieto būvē iekļautos failus tikai lasīšanai. Pašmitinātā vidē LV saturu var rediģēt failā, ko norāda `CONTENT_FILE_PATH`. |
| Publiskās formas | `src/components/TrainingSignup.tsx`, `MembershipForm.tsx`, `DonateForm.tsx` | Treniņu pieteikums, iestāšanās biedrībā un ziedojums. |
| Publiskie API | `/api/treninu-datumi`, `/api/treninu-pieteikums`, `/api/biedri`, `/api/biedri/public`, `/api/ziedot` | Kalendārs, pieteikumu, biedru un ziedojumu saglabāšana un maksājuma izveide, publiskais biedru saraksts. |
| Maksājumi | `src/lib/seb.ts`, `/api/seb-webhook` | SEB EveryPay API v4. Bez `SEB_EVERYPAY_API_BASE` lieto demo adresi. Atzvans maina maksājuma statusu un izsauc dokumentu izsniegšanu. |
| Dokumenti un e-pasts | `src/lib/invoice/`, `src/lib/email.ts` | Rēķina vai kvīts numurs, PDF, biļetes PDF ar QR kodu un e-pasta nosūtīšana. |
| Biļetes | `/bilete/<token>`, `/skeneris`, `/api/ticket/checkin` | Biļetes lapa pēc QR koda saites. Skeneris ar atsevišķu paroli atzīmē ierašanos. |
| Administrēšana | `/admin`, `/admin/dashboard`, `/api/auth`, `/api/admin/*`, `src/lib/adminAccess.ts` | Pieteikšanās ar paroli un parakstītu sīkdatni. Treniņi, pieteikumi, biedri, rēķini, kredītrēķini, eksports, dalībnieku saraksta un biļešu PDF, e-pasta sūtīšana un attēlu augšupielāde. |
| Datubāze | `src/lib/db/index.ts`, `src/lib/db/schema.ts`, `drizzle/` | Savienojums tiek izveidots pirmajā lietošanas reizē. Tabulas: `training_events`, `members`, `registrations`, `participants`, `donations`, `payments`, `invoices`. Migrācijas 0000–0004. |
| SEO | `src/lib/seo.ts`, `src/lib/seoRoutes.ts`, `src/app/sitemap.ts`, `robots.ts`, `manifest.ts`, `src/components/JsonLd.tsx` | Metadati, sitemap, robots, manifests un strukturētie dati. |
| Palaišana | `scripts/start.mjs` | `npm start` iekopē `.next/static` un `public` standalone būvē un palaiž `server.js`. |

Bez admin paroles un sesijas atslēgas (`ADMIN_PASSWORD` vismaz 16 zīmes, `ADMIN_SESSION_SECRET` vismaz 32 zīmes un atšķirīga no paroles) `/admin` atgriež 404. Bez datubāzes kalendāra API atgriež tukšu sarakstu. Abi novērojumi pārbaudīti 2026-12-05 ar `npm run dev` un `npm start`.

## Datu plūsma

1. **Treniņa pieteikums.** Kalendārs nolasa treniņus no `/api/treninu-datumi`. Forma sūta pieteikumu uz `/api/treninu-pieteikums`, kas saglabā `registrations` un `participants`, izveido `payments` ierakstu un EveryPay maksājumu. Lietotājs maksā EveryPay lapā un atgriežas vietnē.
2. **Apmaksa.** EveryPay izsauc `/api/seb-webhook`. Maksājums kļūst `paid`, un `issueDocumentsForPaidPayment` izveido rēķina vai kvīts numuru (`invoices`), PDF un treniņam biļeti ar QR kodu uz `/bilete/<token>`. Dokumenti tiek nosūtīti e-pastā, ja SMTP ir iestatīts.
3. **Biedrs un ziedojums.** `/api/biedri` un `/api/ziedot` saglabā `members` vai `donations` un izveido maksājumu tāpat kā treniņam.
4. **Ierašanās.** Skeneris nolasa QR kodu un ar `SCANNER_PASSWORD` izsauc `/api/ticket/checkin`, kas atomiski atzīmē biļeti.
5. **Administrēšana.** Admin panelis caur `/api/admin/*` lasa un maina datus, izsniedz dokumentus un eksportē rēķinus.

## Ārējie servisi

| Serviss | Lietojums | Piezīmes |
| --- | --- | --- |
| Vercel | Hostings, projekts `driftaskola-lv` | Projekts saistīts ar GitHub repozitoriju. 2026. gada augustā produkcija tika izvietota no `main` commit `f32591f`, bet 2026-12-02 ar CLI no `73a1b83`. Vai apvienošana ar `main` tagad izraisa automātisku izvietošanu, nav pārbaudīts. |
| PostgreSQL | Visi dati | Pakalpojuma sniedzējs nav pārbaudīts. Koda komentārs min Vercel Postgres. |
| SEB EveryPay | Maksājumi | API v4. Demo vide ir noklusējums. Produkcijas iestatījumi nav pārbaudīti. |
| SMTP serveris | E-pasti ar PDF pielikumiem | Noklusējuma ports 465. Pakalpojuma sniedzējs nav pārbaudīts. |
| GitHub | Kods, PR un Actions pārbaude `session-log` | Repozitorijs ir publisks. |

## Vides mainīgie

Vērtības glabā tikai Vercel iestatījumos vai lokālā `.env.local`. Nosaukumu saraksts ir arī `.env.example`.

| Mainīgais | Nozīme |
| --- | --- |
| `ADMIN_PASSWORD` | Admin parole, vismaz 16 zīmes. |
| `ADMIN_SESSION_SECRET` | Admin sesijas parakstīšanas atslēga, vismaz 32 zīmes. |
| `SCANNER_PASSWORD` | Biļešu skenera parole, vismaz 16 zīmes. |
| `DATABASE_URL` | PostgreSQL savienojums. Ja nav, lieto `POSTGRES_URL`, tad `POSTGRES_PRISMA_URL`. |
| `POSTGRES_URL` | Rezerves savienojuma mainīgais. |
| `POSTGRES_PRISMA_URL` | Rezerves savienojuma mainīgais. |
| `SEB_EVERYPAY_API_USERNAME` | EveryPay API lietotājs. |
| `SEB_EVERYPAY_API_SECRET` | EveryPay API atslēga. |
| `SEB_EVERYPAY_ACCOUNT_NAME` | EveryPay konta nosaukums. |
| `SEB_EVERYPAY_API_BASE` | EveryPay API adrese. Ja nav iestatīta, lieto demo vidi. |
| `NEXT_PUBLIC_SEB_ENABLED` | `true` treniņu formā rāda SEB maksājumu. Vērtība nonāk pārlūka kodā. |
| `SMTP_HOST` | SMTP serveris. |
| `SMTP_PORT` | SMTP ports, noklusējums 465. |
| `SMTP_USER` | SMTP lietotājs. |
| `SMTP_PASS` | SMTP parole. |
| `EMAIL_FROM` | Sūtītājs. Ja nav, lieto `Drifta Skola <SMTP_USER>`. |
| `SITE_URL` | Vietnes adrese saitēm e-pastos, biļetēs un atgriešanās adresēm. Noklusējums `https://www.driftaskola.lv`. |
| `CONTENT_FILE_PATH` | Pašmitinātā vidē rediģējamā LV satura faila absolūtais ceļš. Vercel to neizmanto. |
| `HOSTNAME`, `PORT` | Standalone servera adrese un ports. `scripts/start.mjs` pēc noklusējuma iestata `HOSTNAME=0.0.0.0`. |
| `NODE_ENV`, `VERCEL` | Iestata platforma. `NODE_ENV=production` ieslēdz drošo sīkdatni, `VERCEL` izslēdz satura rakstīšanu un attēlu augšupielādi. |
