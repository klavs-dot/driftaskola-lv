# Palaišana un uzturēšana

## Lokālā vide

Izmanto Node.js 24 un repozitorijā fiksētās npm atkarības.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm start
```

Atver `http://localhost:3000`. Komanda `npm start` palaiž standalone būvi un iekļauj tajā `public` un `.next/static` failus. Lokālos testos izmanto atsevišķus datus. Maksājumu, e-pastu vai datubāzes migrāciju pārbaudes veic pret testa sistēmām.

## Palaides iestatījumi

- `ADMIN_PASSWORD` norāda administratora paroli. `ADMIN_SESSION_SECRET` ir atsevišķa sesiju parakstīšanas atslēga. Admin paneļa ceļš ir `/admin`.
- `SCANNER_PASSWORD` norāda atsevišķu biļešu skenera paroli. Skenera ceļš ir `/skeneris`.
- `DATABASE_URL`, `POSTGRES_URL` vai `POSTGRES_PRISMA_URL` norāda Postgres savienojumu. Vercel izvietojums izmanto sava projekta esošo datubāzi.
- E-pastam izmanto esošos SMTP iestatījumus. SEB EveryPay izmanto savus jau konfigurētos mainīgos. Pirms pārbaudi maksājumu plūsmu, apstiprini, ka vide ir testa vide.

Slepenās vērtības glabā izvietošanas vides krātuvē. Lokālai izstrādei izmanto ignorētu `.env.local` failu. Kopīgajos pierakstos un Git ievieto tikai mainīgo nosaukumus.

## Maksājumi un dokumenti

- SEB atzvans `/api/seb-webhook` ir idempotents. Saistīto pieteikumu, biedru vai ziedojumu maina un kvīti sūta tikai pirmā maksājuma pāreja uz `paid`. Vēlāki atzvani apmaksātu maksājumu nemaina, un nezināmām atsaucēm EveryPay netiek vaicāts.
- Rēķinu numuri `DDMMGG-N`, dokumentu datumi un grāmatvedības eksporta periods izmanto Rīgas kalendāra dienu arī tad, ja serveris darbojas UTC laikā.
- Publiskās formas pieņem JSON līdz 32 KB. Lauku garuma ierobežojumi un līdzbraucēju skaits, ne vairāk kā 30, ir norādīti [ievades robežās](../src/lib/formInput.ts).
- Pēc SEB maksājuma lietotājs atgriežas tās valodas lapā, kurā aizpildīja formu, piemēram, `/en/ziedot?status=return`. Latviešu lapa ir saknē. EveryPay maksājuma lapa atveras tajā pašā valodā. Atgriešanās adreses sākumu nosaka `SITE_URL`.
- Grāmatvedības eksports periodu atlasa pēc maksājuma izveides datuma (noklusējums) vai pēc apmaksas datuma. Admin panelī to izvēlas laukā «Periods pēc», API to nosaka parametrs `basis=created` vai `basis=paid`.

## Treniņu vietas

Treniņa `capacity` ir vietu skaits automašīnām. Vietu aizņem tikai apmaksāts pieteikums ar automašīnu, tāpat kā admin rādītājā «Izpirktas / vietas kopā». Gaidoši pieteikumi vietu nerezervē, un līdzbraucēji vietu neaizņem. Kad vietas ir aizņemtas, kalendārs izvēli ar automašīnu atspējo, un API šādu pieteikumu noraida ar 409. Jau sākts maksājums vēlāk netiek noraidīts, tāpēc pēdējo vietu var apmaksāt vairāki dalībnieki vienlaikus.

## Aizsardzība pret botiem

- [Ātruma ierobežojumi](../src/lib/rateLimit.ts) vienai IP adresei: 12 treniņu pieteikumi un 12 ziedojumi 10 minūtēs, 8 biedru pieteikumi stundā un 10 nepareizas admin paroles 15 minūtēs. Pārsniedzot robežu, API atbild ar 429 un galveni `Retry-After`. SEB atzvani un biļešu skeneris netiek ierobežoti.
- Ierobežojumu uzskaite glabājas servera instances atmiņā un pēc restarta sākas no jauna. Vercel var apkalpot pieprasījumus ar vairākām instancēm, tāpēc visas vietnes robežai iestati Vercel Firewall ātruma ierobežojuma noteikumu.
- Klienta adresi nosaka pirmā `x-forwarded-for` vērtība. Vercel šo galveni pārraksta ar īsto adresi. Pašmitinātam serverim jābūt aiz starpniekservera, kas dara to pašu, citādi klients ierobežojumu var apiet.
- Publiskajās formās ir cilvēkiem neredzams [slēptais lauks](../src/components/Honeypot.tsx). Ja tas ir aizpildīts, API atbild ar 400 un neko nesaglabā.

## Biedru datu dzēšana

Admin panelī poga «Dzēst datus» dzēš biedru pilnībā tikai tad, ja viņam nav rēķinu un maksājumu. Pretējā gadījumā biedrs tiek anonimizēts: vārds kļūst «Anonimizēts biedrs», kontakti, personas kods, adreses, organizācijas un pārstāvja dati tiek dzēsti, statuss kļūst `rejected`. Rēķini un maksājumi paliek grāmatvedībai ar rēķinā ierakstīto saņēmēju, un no jauna ģenerēts PDF lieto to pašu saņēmēju. Treniņu pieteikumi nav saistīti ar biedru, tāpēc tos apstrādā atsevišķi.

## Vietnes saturs

Latviešu saturs ir `src/data/content.json`. Pārējās valodas izmanto savus JSON katalogus. Vercel piegādā būvē iekļautos katalogus, un to izmaiņas publicē ar jaunu būvi. Administrācijas darbības, kas izmanto Postgres, turpina izmantot esošo datubāzi.

Pašmitinātā instalācijā satura rediģēšanai vienam rakstošam procesam iestati `CONTENT_FILE_PATH` uz absolūtu JSON faila ceļu privātā, noturīgā direktorijā. API validē satura struktūru un ieliek iepriekšējo versiju blakus failam ar sufiksu `.bak`. Pārnesot vecu saturu, pārbaudi latviešu sākumlapu, treniņu sadaļu un juridiskās lapas. Pārējo valodu faili paliek atsevišķi.

## Ražošanas izvietojums

Vercel produkcijas projekta nosaukums ir `driftaskola-lv`. Pirms domēna pārslēgšanas sagatavo atsevišķi pārbaudāmu produkcijas būvi ar `vercel deploy --prod --skip-domain`. Pārbaudi publiskās lapas, valodas, kalendāru, satura atbildi un autorizāciju. Reālus maksājumus, pieteikumus, e-pastus vai biļešu reģistrāciju izmēģinājuma pārbaudē neveic. Pārslēdz domēnu tikai saskaņotā izvietošanas uzdevumā ar pārbaudītu iepriekšējās versijas atjaunošanas iespēju.
