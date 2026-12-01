# Palaišana un uzturēšana

## Lokālā vide

Projektam vajag Node.js 22.13 vai jaunāku versiju un [`package.json`](../package.json) norādīto pnpm versiju.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Atver `http://localhost:3000`. Pirms darba nodošanas palaid `pnpm typecheck` un `pnpm build`. Lai pēc būvēšanas palaistu ražošanas serveri projekta saknē, izmanto `pnpm start`.

## Administrācija

Administrācijas panelis ir pieejams ceļā `/admin`. Palaides videi iestati divus neatkarīgus slepenus mainīgos. Lokālai izstrādei tos var ievietot `.env.local`; ražošanā padod tos servera procesam no izvietošanas vides slepeno vērtību krātuves.

| Mainīgais | Vērtība |
| --- | --- |
| `ADMIN_PASSWORD` | Administratora parole ar vismaz 16 rakstzīmēm. Nejaušu paroli var izveidot ar `openssl rand -hex 24`. |
| `ADMIN_SESSION_SECRET` | Atsevišķa sesiju parakstīšanas atslēga ar vismaz 32 rakstzīmēm. Izveido to ar `openssl rand -hex 32`. |

Slepenās vērtības glabā ārpus Git un koplietotiem darba pierakstiem. Ražošanā administrācijai jābūt pieejamai ar HTTPS, lai pārlūks varētu lietot drošo sesijas sīkdatni. Sesija ir derīga četras stundas. Izrakstīšanās dzēš pārlūka sīkdatni. Lai nepieciešamības gadījumā atsauktu visas izsniegtās sesijas, nomaini parakstīšanas atslēgu un pārstartē serveri.

## Satura glabāšana

- `CONTENT_FILE_PATH` norāda uz JSON failu ar **absolūtu ceļu** privātā, noturīgā direktorijā, kurā servera procesam ir lasīšanas un rakstīšanas tiesības. Ceļa piemērs Linux serverī ir `/var/lib/driftaskola/content.json`.
- Ja ceļš nav konfigurēts vai fails vēl nepastāv, publiskā vietne rāda būvē iekļauto [sākotnējo saturu](../src/data/content.json). Saglabāšanai no administrācijas paneļa vajag konfigurētu faila ceļu un rakstīšanas tiesības direktorijā.
- Ja iepriekšējā instalācijā saturs jau rediģēts, izveido esošā JSON faila rezerves kopiju un pārkopē tā saturu uz konfigurēto ceļu pirms jaunās versijas palaišanas. Pārbaudi, vai sākumlapa rāda pārnesto saturu.
- Saglabājot, serveris pārbauda iesniegtā satura struktūru un atomiski nomaina failu. Līdzās darba failam tas saglabā vienu iepriekšējās versijas kopiju ar `.bak` sufiksu, ja darba fails jau pastāv. Ilgākai glabāšanai veido atsevišķas rezerves kopijas.
- Failu glabātuvei izmanto vienu rakstošu servera procesu. Serverless izvietojumā vai vairākām servera replikām satura rediģēšanai vajag kopīgu noturīgu krātuvi. Līdz tās pieslēgšanai šādā izvietojumā lieto iekļauto saturu lasīšanas režīmā un atstāj `CONTENT_FILE_PATH` neiestatītu.

## Standalone pakotne

Ja izvieto tikai `.next/standalone` pakotni, pēc `pnpm build` iekļauj tajā arī statiskos failus. [Next.js standalone konfigurācija](https://nextjs.org/docs/app/api-reference/config/next-config-js/output#automatically-copying-traced-files)

```sh
mkdir -p .next/standalone/.next
cp -R .next/static .next/standalone/.next/
if [ -d public ]; then cp -R public .next/standalone/; fi
```

Izvietotajā pakotnē palaid `node server.js` ar servera vides mainīgajiem un noturīgās satura direktorijas pieslēgumu. Projekta darba kopijā ekvivalentu palaišanu veic `pnpm start`.

Būvēšanas laikā `.env` un `.env.production` var nonākt standalone pakotnē. Šajos failos glabā tikai publiskojamas noklusējuma vērtības un administrācijas noslēpumus padod servera palaišanas laikā. [Vides faili standalone pakotnē](https://nextjs.org/docs/app/api-reference/config/next-config-js/output#environment-variable-files)

## Kontakti

Sadaļas e-pasta saite atver apmeklētāja e-pasta lietotni ar norādīto saņēmēju. Apmeklētājs uzraksta un nosūta ziņojumu savā e-pasta lietotnē.
