# Audits, labojumi un AI darba kārtība

- Mērķis — pārbaudīt vietnes drošību un darbību, labot apstiprinātās problēmas un atstāt pārņemamu atzara stāvokli.
- Precīzs Git atzars — `codex/driftaskola-audit`
- Lietotne vai modulis — Drifta Skolas Next.js vietne un satura administrācija.
- Pēdējā atjaunināšana — 2026-12-02.
- Koda atskaites commit SHA — `b26d8eb2a65c390a2bc2234216a23e7538a715af`
- Audita bāze — `main`, sākotnējais koda commit `f32591f18d8ff3b1e48321f137dcf98ba6643e4e`.
- Saglabātais rezultāts — vietējie Git komiti un [atzars GitHub](https://github.com/klavs-dot/driftaskola-lv/tree/codex/driftaskola-audit).
- Iepriekšējais izpildītājs ir pārtraucis rakstīt — jā.
- Codex Security ziņojuma ID — `47a24849-9009-4bcf-9361-6b7c3136d94d`.

## Paveiktais un galvenie faili

- [Administrācijas API](../../src/app/api/auth/route.ts), [sesijas pārbaude](../../src/lib/admin-session.ts) un [pieteikšanās](../../src/app/admin/page.tsx) izmanto konfigurētu paroli un parakstītu sesiju ar servera pārbaudītu termiņu.
- [Satura API](../../src/app/api/content/route.ts) ierobežo pieprasījuma izmēru, [pārbauda struktūru](../../src/lib/content-schema.ts) un izmanto [atomisku faila nomaiņu](../../src/lib/content-store.ts) ar vienu iepriekšējās versijas kopiju.
- [Redaktorā](../../src/app/admin/dashboard/page.tsx) var rediģēt programmas, pievienot rindkopas tukšam sarakstam un saglabāt tukšu programmu sarakstu. Rediģējot saglabāšanas laikā, jaunākās izmaiņas paliek atzīmētas kā nesaglabātas.
- [Kontaktu sadaļā](../../src/components/Contact.tsx) ir tieša e-pasta saite.
- [Pakotņu skripti](../../package.json), [fiksētās atkarības](../../pnpm-lock.yaml) un [standalone palaišana](../../scripts/start.mjs) darbojas ar laboto Next.js versiju. Atzara vienas lapas izkārtojums saglabāts, un mobilās izvēlnes pieejamības stāvoklis atbilst faktiskajam stāvoklim.
- Pievienotas [kopīgās AI instrukcijas](../../AGENTS.md), [Claude ieeja](../../CLAUDE.md), [projekta karte](../project-map.md), [atzara stāvoklis](../branches/branch-90844a7e2228ec5cf8709d6eda4bb2c4d424bf4792cc443e7f91b434bd3cc8aa.md) un [palaišanas ceļvedis](../ekspluatacija.md).

## Palaistās pārbaudes

- Codex Security avota pārbaude apstiprināja divus augstas un divus vidējas prioritātes atradumus. Ziņojums attiecas uz sākotnējo kodu, un labojumi pārbaudīti atsevišķi.
- `pnpm install --frozen-lockfile`, `pnpm typecheck` un `pnpm build` sekmīgi. Next.js būve izdeva Node 26 paziņojumu par novecojušu `module.register()`.
- `pnpm audit` labotajām fiksētajām atkarībām neuzrādīja zināmas ievainojamības.
- Vietējais HTTP tests pārbaudīja publisko lapu, statiskos failus, veca JSON pārnešanu, autorizētu saglabāšanu, nederīgas formas noraidīšanu, dublējumu un startu ar iekļauto sākotnējo saturu.
- Vietējā Chrome pārbaudē izdevās pieteikties, izveidot programmu ar rindkopu, saglabāt, redzēt izmaiņas publiskajā lapā, saglabāt tukšu programmu sarakstu un izrakstīties. Pārbaudīta e-pasta saite.

## Publicēšana 2026-12-02

Uz Vercel projekta `driftaskola-audits` no commit `d3922ccdf573f9ba8019cf4db5ee8127df56419d` izvietota auditētā viena lapas vietne. Vercel ziņoja `Ready`. Publiskā sākumlapa un `/api/content` atbildēja ar HTTP 200. Pārbaudīta e-pasta saite, programmu dati un `noindex` galvene. [Pārbaudes vide](https://driftaskola-audits.vercel.app/)

Pārbaudes vidē ir aktīva publiskā vietne ar būvē iekļauto saturu. Administrācijas noslēpumi un noturīgā satura glabātuve šai videi nav iestatīti. Esošais `www.driftaskola.lv` palika piesaistīts savam Vercel izvietojumam. Tas izmanto plašāku avota darba kopiju ar valodām un treniņu kalendāru. Produkcijas avota detaļas glabā lokālajā darba vidē. [Esošā vietne](https://www.driftaskola.lv/)

## Nepārbaudītais un atlikušais darbs

Ražošanas vide, tajā esošie dati un e-pasta piegāde netika pārbaudīti. Izmēģinājumi izmantoja pagaidu saturu un testa noslēpumus. Konkrētās instalācijas satura faila pārnešanai izmanto [palaišanas ceļvedi](../ekspluatacija.md).

## Lēmumi un darba kopija

Jaunajai autentifikācijai jāiestata parole un atsevišķa sesiju parakstīšanas atslēga. Satura rediģēšanai jānorāda noturīgās glabātuves absolūtais ceļš. Failu glabātuve paredz vienu rakstošu procesu. Atzars un dokumenti komitēti un saglabāti GitHub. Issue vai PR nav atvērts.

## Nākamais solis

Ja mērķis ir driftaskola.lv, pārnes labojumus uz produkcijas avota kopiju un pārbaudi to atsevišķā priekšskatījumā. Sāc ar [palaišanas ceļvedi](../ekspluatacija.md) un [atzara stāvokli](../branches/branch-90844a7e2228ec5cf8709d6eda4bb2c4d424bf4792cc443e7f91b434bd3cc8aa.md).
