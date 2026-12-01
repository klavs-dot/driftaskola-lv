# Kopīgie AI darba noteikumi

Šis ir kopīgais instrukciju fails. Darbam konkrētā mapē izlasi arī tur piemērojamos tuvākos `AGENTS.md` un moduļa dokumentāciju, ja tādi ir. [Projekta karte](docs/project-map.md) palīdz atrast skarto kodu.

## Sākot darbu

1. Ar `git symbolic-ref --quiet HEAD` nosaki faktisko atzaru un ar `git rev-parse HEAD` nosaki sākuma koda versiju. Pārbaudi darba kopijas stāvokli ar `git status --short --branch` un saglabā lietotāja izmaiņas.
2. Detached HEAD gadījumā nosaki atzaru no sesijas vai Git metadatiem. Ja atzars nav droši nosakāms, atzara pieraksta izvēli atliec līdz tā apstiprināšanai.
3. [Atzaru rokasgrāmatā](docs/branches/README.md) atrodi tieši pašreizējā atzara ierakstu. Pārbaudi, vai tajā norādīts precīzs atzara nosaukums, un izlasi tajā norādīto aktīvā uzdevuma [nodošanas pierakstu](docs/handoffs/README.md). Izvēli nosaka atzara nosaukums ierakstā.
4. Izveidojot vai pirmoreiz lietojot atzaru, pārbaudi, vai šie noteikumi tajā ir pieejami. Atrodi vai izveido jaunā atzara ierakstu ar tā mērķi, skarto moduli, aktīvo uzdevumu, izpildītāju un paša atzara statusu. Sākuma statusu nosaki no jaunā atzara mērķa un pārbaudāmajiem faktiem.
5. Salīdzini nodošanas pieraksta versiju ar pašreizējo kodu, Git vēsturi un jaunākajām izmaiņām. Izlasi skartā moduļa dokumentāciju un vajadzīgos avota failus. Turpini lietotāja uzdevumu no pārbaudīta nākamā soļa.

## Darba gaitā

- Vienā atzarā vienlaikus raksta viens izpildītājs. Pirms pārņemšanas pārliecinies, ka iepriekšējais izpildītājs ir pārtraucis rakstīt šajā atzarā.
- Pēc būtiska darba posma atjaunini uzdevuma nodošanas pierakstu. Ja mainās statuss, aktīvais uzdevums vai nākamais solis, atjaunini arī atzara failu.
- Atzara failā pietiek ar īsu kopsavilkumu un saiti uz uzdevumu. Pārbaudes, rezultātus un lēmumus glabā nodošanas dokumentā.

## Beidzot, apturot vai nododot darbu

- Atjaunini uzdevuma nodošanas dokumentu un atzara stāvokli. Katrā norādi vienu konkrētu nākamo soli. Ja mainījusies dokumentētā uzvedība, atjaunini skartā moduļa dokumentāciju.
- Norādi dokumentētās koda versijas pilno commit SHA, saglabātā rezultāta atrašanās vietu un darba kopijā palikušās nekomitētās izmaiņas. Pieraksti faktiski izpildītās pārbaudes un to rezultātus, kā arī atsevišķi uzskaiti izlaistās pārbaudes.
- Noslēguma atbildē norādi precīzu darba atzaru, abus pierakstu ceļus un pieejamību GitHub.
- Pirms publicēšanas pārbaudi atzara noteikumus un piešķirtās atļaujas. Nākamajam kontam vajag piekļuvi darba atzaram ar tā pierakstiem. Saglabā atzaru atšķirības. Pārnesot šo kārtību uz citu atzaru, pārnes tikai nepieciešamos norādījumus un dokumentāciju.
- Nākamais izpildītājs saņem saglabātu darba atzaru pārskatīšanai. Sapludināšanu ar `main` un izvietošanu veic tikai pēc atsevišķa uzdevuma.
