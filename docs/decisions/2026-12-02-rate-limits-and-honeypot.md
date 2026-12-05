# Ātruma ierobežojumi un slēptais lauks pret botiem

- Datums: 2026-12-02
- Statuss: pieņemts. Ieviests zarā `claude/driftaskola-live-audit` (commit `1ea8439`), vēl nav apvienots un nav produkcijā.
- Pieņēma: īpašnieks uzticēja izvēli Claude («ieliec, kurus uzskati par labiem»)
- Saistītais uzdevums: T-002

## Konteksts

Publiskās formas un admin pieteikšanās nebija aizsargātas pret masveida pieprasījumiem un botiem.

## Lēmums

- Vienai IP adresei: 12 treniņu pieteikumi un 12 ziedojumi 10 minūtēs, 8 biedru pieteikumi stundā un 10 nepareizas admin paroles 15 minūtēs. Pārsniedzot robežu, atbilde ir 429 ar `Retry-After`.
- Admin pieteikšanās skaita tikai nepareizas paroles. Kad robeža sasniegta, līdz loga beigām tiek atteikta arī pareizā parole.
- Publiskajās formās ir cilvēkiem neredzams lauks. Ja tas ir aizpildīts, API atbild ar 400 un neko nesaglabā.
- SEB atzvani un biļešu skeneris netiek ierobežoti. Pasākumā skeneri bieži lieto vienu mobilā tīkla IP adresi, un bloķēšana apturētu ieeju.

## Apsvērtās alternatīvas

- CAPTCHA. Atteikts, jo tā prasa ārēju pakalpojumu un apgrūtina formu lietošanu.
- Bez ierobežojumiem. Atteikts drošības dēļ.

## Sekas

- Ierobežojumi darbojas katras servera instances atmiņā. Visas vietnes robežai vajag Vercel Firewall noteikumu: uzdevums T-009.
- Klienta IP nosaka pēc `x-forwarded-for`. Vercel šo galveni pārraksta, bet pašmitinātam serverim jābūt aiz starpniekservera, kas to dara.
