# Drifta Skola

Drifta Skolas Next.js vietne ar programmām, treniņu kalendāru, biedru pieteikumiem, ziedojumiem un administrācijas paneli. Publiskais saturs pieejams latviešu, angļu, lietuviešu un igauņu valodā.

## Kas tas ir un kam tas paredzēts

Drifta Skola ir biedrības “Iespēju Sabiedrība” projekts Liepājā. Tā rīko drifta, aktīvās atpūtas un motorsporta nodarbības bērniem, jauniešiem, pieaugušajiem un cilvēkiem ar invaliditāti. Vietne www.driftaskola.lv kalpo trim lietotāju grupām:

- apmeklētājiem, kuri uzzina par programmām, piesakās treniņiem, iestājas biedrībā vai ziedo;
- biedrības administratoram, kurš panelī `/admin` pārvalda treniņus, pieteikumus, biedrus, maksājumu dokumentus un saturu;
- pasākuma darbiniekiem, kuri ar skeneri `/skeneris` pārbauda biļetes.

## Pašreizējais stāvoklis

Produkcijas versija izvietota Vercel 2026-12-02 no zara `codex/driftaskola-live` koda `73a1b83` (avots: Codex nodošanas pieraksts). Audita labojumi un īpašnieka lēmumi ir zarā `claude/driftaskola-live-audit`, gaida cilvēka pārskatīšanu un vēl nav produkcijā. Repozitorijā vēl nav automatizētu testu un lint, tāpēc izmaiņas pārbauda ar tipu pārbaudi, būvi un manuālām pārbaudēm. Darbs ir sadalīts uzdevumos mapē `docs/tasks/`, un aktuālais kopsavilkums ir [docs/STATUS.md](docs/STATUS.md).

## Instalēšana un palaišana

Vajag Node.js 24 un npm. Komandas palaid repozitorija saknē.

```bash
npm ci              # instalē atkarības no package-lock.json
npm run dev         # izstrādes serveris http://localhost:3000
npm run typecheck   # TypeScript pārbaude
npm run build       # produkcijas būve
npm start           # palaiž produkcijas būvi http://localhost:3000
```

Lokālos iestatījumus glabā failā `.env.local`, ko Git ignorē. Mainīgo nosaukumi ir [.env.example](.env.example), bet to nozīme ir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Bez iestatījumiem publiskās lapas atveras, treniņu kalendārs ir tukšs, un `/admin` atgriež 404. Pieteikumiem un maksājumiem vajag testa datubāzi un testa maksājumu vidi. Sīkāk par palaišanu un uzturēšanu: [docs/ekspluatacija.md](docs/ekspluatacija.md).

## Mapju karte

| Mape | Saturs |
| --- | --- |
| `src/app/` | Next.js maršruti: LV lapas `(site)`, EN, LT un ET lapas `[locale]`, admin panelis, biļetes lapa, skeneris un API. |
| `src/components/` | Vietnes React komponenti, tostarp pieteikumu, biedru un ziedojumu formas. |
| `src/lib/` | Servera loģika: datubāze, SEB EveryPay maksājumi, e-pasts, rēķinu un biļešu PDF, admin piekļuve, saturs un SEO. |
| `src/data/` | Vietnes teksti četrās valodās JSON failos. |
| `src/i18n/` | Valodu saraksts un lokalizētu saišu palīgfunkcijas. |
| `drizzle/` | Datubāzes SQL migrācijas un Drizzle metadati. |
| `scripts/` | Produkcijas būves palaišanas skripts un darba rīki, piemēram, uzdevumu aizņemtības pārbaude. |
| `public/` | Statiskie faili: attēli, logotipi, ikonas un video. |
| `docs/` | Projekta stāvoklis, arhitektūra, uzdevumi, sesiju žurnāls, lēmumi un ekspluatācijas ceļvedis. |
| `.github/` | PR veidne un GitHub Actions pārbaude, kas prasa sesijas žurnālu. |

## AI aģentiem

Visi AI darba noteikumi ir failā [AGENTS.md](AGENTS.md). Claude tos ielādē caur [CLAUDE.md](CLAUDE.md), Gemini caur [GEMINI.md](GEMINI.md). Mapes `docs/branches/` un `docs/handoffs/` ir iepriekšējā darba kārtība, kas saglabāta vēsturei.
