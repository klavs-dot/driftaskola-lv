# Audits, labojumi un AI darba kārtība

- Mērķis — pārbaudīt vietnes drošību un darbību, labot apstiprinātās problēmas un atstāt pārņemamu atzara stāvokli.
- Precīzs Git atzars — `codex/driftaskola-audit-v0`
- Lietotne vai modulis — Drifta Skolas Next.js vietne un satura administrācija.
- Pēdējā atjaunināšana — 2026-12-02.
- Koda atskaites commit SHA — `a64dc6754c1cf89b39c8559e88d58c1fd2b41a89`
- Audita bāze — `v0/klavs-4414-9f791893`, sākotnējais koda commit `48a61f9682b95b40b36dd4cacd294eaa376eeff1`.
- Saglabātais rezultāts — vietējie Git komiti un [atzars GitHub](https://github.com/klavs-dot/driftaskola-lv/tree/codex/driftaskola-audit-v0).
- Iepriekšējais izpildītājs ir pārtraucis rakstīt — jā.
- Codex Security ziņojuma ID — `47a24849-9009-4bcf-9361-6b7c3136d94d`.

## Paveiktais un galvenie faili

- [Administrācijas API](../../src/app/api/auth/route.ts), [sesijas pārbaude](../../src/lib/admin-session.ts) un [pieteikšanās](../../src/app/admin/page.tsx) izmanto konfigurētu paroli un parakstītu sesiju ar servera pārbaudītu termiņu.
- [Satura API](../../src/app/api/content/route.ts) ierobežo pieprasījuma izmēru, [pārbauda struktūru](../../src/lib/content-schema.ts) un izmanto [atomisku faila nomaiņu](../../src/lib/content-store.ts) ar vienu iepriekšējās versijas kopiju.
- [Redaktorā](../../src/app/admin/dashboard/page.tsx) var rediģēt programmas, pievienot rindkopas tukšam sarakstam un saglabāt tukšu programmu sarakstu. Rediģējot saglabāšanas laikā, jaunākās izmaiņas paliek atzīmētas kā nesaglabātas.
- [Kontaktu sadaļā](../../src/components/Contact.tsx) ir tieša e-pasta saite.
- [Pakotņu skripti](../../package.json), [fiksētās atkarības](../../pnpm-lock.yaml) un [standalone palaišana](../../scripts/start.mjs) darbojas ar laboto Next.js versiju. Atzara dizains un seši attēli saglabāti, Sora tiek iekļauts lokāli.
- Pievienotas [kopīgās AI instrukcijas](../../AGENTS.md), [Claude ieeja](../../CLAUDE.md), [projekta karte](../project-map.md), [atzara stāvoklis](../branches/branch-28c865eb092f6f54001db493cd135495533fc6358ee7691025c565d65d9b895e.md) un [palaišanas ceļvedis](../ekspluatacija.md).

## Palaistās pārbaudes

- Codex Security avota pārbaude apstiprināja divus augstas un divus vidējas prioritātes atradumus. Ziņojums attiecas uz sākotnējo kodu, un labojumi pārbaudīti atsevišķi.
- `pnpm install --frozen-lockfile`, `pnpm typecheck` un `pnpm build` sekmīgi. Next.js būve izdeva Node 26 paziņojumu par novecojušu `module.register()`.
- `pnpm audit` labotajām fiksētajām atkarībām neuzrādīja zināmas ievainojamības.
- Vietējais HTTP tests pārbaudīja publisko lapu, statiskos failus, veca JSON pārnešanu, autorizētu saglabāšanu, nederīgas formas noraidīšanu, dublējumu un startu ar iekļauto sākotnējo saturu.
- Vietējā Chrome pārbaudē izdevās pieteikties, izveidot programmu ar rindkopu, saglabāt, redzēt izmaiņas publiskajā lapā, saglabāt tukšu programmu sarakstu un izrakstīties. Pārbaudīta e-pasta saite. Chrome ielādējās arī Sora Variable un optimizētais sākumlapas attēls.

## Publicēšana 2026-12-02

Šī atzara kods ir publicēts GitHub. Šim dizaina variantam nav atsevišķa Vercel izvietojuma. Pamata variants pieejams atsevišķajā publiskajā pārbaudes vidē. [Pārbaudes vide](https://driftaskola-audits.vercel.app/)

## Nepārbaudītais un atlikušais darbs

Ražošanas vide, tajā esošie dati un e-pasta piegāde netika pārbaudīti. Izmēģinājumi izmantoja pagaidu saturu un testa noslēpumus. Konkrētās instalācijas satura faila pārnešanai izmanto [palaišanas ceļvedi](../ekspluatacija.md).

## Lēmumi un darba kopija

Jaunajai autentifikācijai jāiestata parole un atsevišķa sesiju parakstīšanas atslēga. Satura rediģēšanai jānorāda noturīgās glabātuves absolūtais ceļš. Failu glabātuve paredz vienu rakstošu procesu. Atzars un dokumenti komitēti un saglabāti GitHub. Issue vai PR nav atvērts.

## Nākamais solis

Turpmākam darbam pārbaudi lietotāja izvēlēto atzaru un tā palaišanas iestatījumus. Sāc ar [palaišanas ceļvedi](../ekspluatacija.md) un [atzara stāvokli](../branches/branch-28c865eb092f6f54001db493cd135495533fc6358ee7691025c565d65d9b895e.md).
