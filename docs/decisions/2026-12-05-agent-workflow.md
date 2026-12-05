# Darba kārtība vairākiem AI aģentiem

- Datums: 2026-12-05
- Statuss: pieņemts
- Pieņēma: īpašnieks uzdeva prasības, Claude tās ieviesa
- Saistītais uzdevums: T-001

## Konteksts

Repozitorijā strādās vairāki AI aģenti pēc kārtas un vienlaikus. Katrs sāk bez atmiņas par iepriekšējām sesijām. Līdz šim darbu pierakstīja pēc iepriekšējā `AGENTS.md`: katram zaram bija stāvokļa fails `docs/branches/branch-<sha256>.md`, un katram uzdevumam bija nodošanas pieraksts mapē `docs/handoffs/`. Šī kārtība nedeva vienu vietu, kur redzēt visu projekta stāvokli, uzdevumu sarakstu un nākamo uzdevumu. Tā arī nenoteica, kā pārbaudīt, vai uzdevums nav aizņemts.

## Lēmums

- `AGENTS.md` ir vienīgais noteikumu avots. `CLAUDE.md`, `GEMINI.md` un `.github/copilot-instructions.md` tikai norāda uz to.
- Stāvokli glabā vienā lapā `docs/STATUS.md`. Uzdevumi, sesiju žurnāls un lēmumi ir atsevišķos failos mapēs `docs/tasks/`, `docs/log/` un `docs/decisions/`, lai paralēli aģenti neradītu apvienošanas konfliktus.
- Uzdevuma galvene ir YAML priekšvārds ar laukiem `status`, `owner`, `branch`, `depends-on` un `issue`, ko var nolasīt arī skripts.
- Uzdevuma aizņemtību pārbauda `sh scripts/task-check.sh T-XXX`. Skripts izpilda `git fetch`, skatās uzdevuma failu visos attālajos zaros, zaru nosaukumus, atvērtos PR un atkarības.
- GitHub Actions pārbaude `session-log` noraida PR, kas maina failus ārpus `docs/`, bet nepievieno jaunu žurnāla failu. Izņēmums ir birka `skip-log`.
- Iepriekšējās kārtības būtība iekļauta jaunajā `AGENTS.md`: zara un darba kopijas pārbaude, viens rakstītājs zarā, pilns commit SHA, izpildītās un izlaistās pārbaudes, nekomitētās izmaiņas, viens konkrēts nākamais solis un apvienošana vai izvietošana tikai pēc cilvēka uzdevuma.
- Mapes `docs/branches/` un `docs/handoffs/` saglabātas nemainītas vēsturei. To README failiem pievienota piezīme par jauno kārtību. Iepriekšējā `AGENTS.md` un README sadaļas «AI darba sākums» teksts saglabāts zemāk.
- `next dev` (Next.js 16) pats pievieno `AGENTS.md` beigās pārvaldītu bloku `nextjs-agent-rules`. Bloks iekļauts komitētajā failā, lai `npm run dev` neradītu nekomitētas izmaiņas.

## Apsvērtās alternatīvas

- Turpināt iepriekšējo kārtību. Atteikts, jo tajā nav kopēja stāvokļa, uzdevumu saraksta un aizņemtības pārbaudes.
- Uzdevumu sarakstu un žurnālu glabāt vienā failā. Atteikts, jo paralēli aģenti tajā radītu konfliktus.
- Uzdevumus glabāt tikai GitHub issues. Atteikts, jo ne visi aģenti var lasīt GitHub API. Lauks `issue` ļauj issue piesaistīt vēlāk.
- Aizņemtības pārbaudi aprakstīt tikai ar `git` un `gh` komandām. Atteikts, jo vienu komandu ir vieglāk izpildīt precīzi.
- Atslēgt Next.js bloku ar `agentRules: false` failā `next.config.ts`. Atteikts, jo šajā uzdevumā vietnes konfigurāciju nemaina, un bloka ieteikums lasīt Next.js 16 dokumentāciju ir noderīgs.

## Sekas

- Katram PR, kas maina kodu, jāpievieno žurnāla fails, citādi pārbaude `session-log` neizdodas. Pārbaude darbojas tikai pēc T-001 apvienošanas, un tā kļūst obligāta tikai tad, kad cilvēks GitHub iestata to kā obligātu `main` zaram.
- Birku `skip-log` cilvēkam jāizveido GitHub.
- `docs/STATUS.md` ir kopīgs fails, tāpēc paralēli PR tajā var radīt konfliktus. Noteikums: katrs maina tikai savas rindas un konfliktā saglabā abu pušu saturu.
- Aģentiem jāspēj palaist `sh`, `git` un `node`. Atvērto PR pārbaudei vajag `gh` vai `curl` un piekļuvi api.github.com.

## Iepriekšējais teksts

Šis teksts vairs nav spēkā. Tas saglabāts nemainīts no commit `982319ac08f5439f467344ebab203b3310d54276`.

### Iepriekšējais AGENTS.md

```md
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
```

### Iepriekšējā README.md sadaļa «AI darba sākums»

```md
## AI darba sākums

1. Izlasi [kopīgos darba noteikumus](AGENTS.md). Claude tos ielādē caur [CLAUDE.md](CLAUDE.md).
2. Atrodi sava Git atzara [stāvokļa failu](docs/branches/README.md) un tajā norādīto aktīvā uzdevuma pierakstu.
3. Atrodi skarto kodu [projekta kartē](docs/project-map.md). Pēc būtiska darba posma atjaunini pierakstus, ievērojot [uzdevumu nodošanas kārtību](docs/handoffs/README.md).
```
