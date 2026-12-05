# Uzdevumu nodošana

> Vēsture. No 2026-12-05 uzdevumus raksta mapē `docs/tasks/`, bet sesiju pierakstus mapē `docs/log/` pēc [AGENTS.md](../../AGENTS.md). Šī mape saglabāta vēsturei, un jaunus pierakstus tajā nepievieno. Pamatojums: [lēmums par darba kārtību](../decisions/2026-12-05-agent-workflow.md).

Katram uzdevumam izveido savu `docs/handoffs/<uzdevuma-id>.md`. Izmanto īsu un unikālu faila ID no mazajiem ASCII burtiem, cipariem un defisēm, piemēram, ar datumu vai uzdevuma numuru. Atjaunini vienu aktuālu pierakstu pēc būtiska darba posma un pirms beidz rakstīt atzarā. [Atzara failā](../branches/README.md) ievieto saiti uz aktīvo uzdevumu.

## Pieraksta veidne

```md
# <Uzdevuma nosaukums>

- Mērķis —
- Precīzs Git atzars —
- Lietotne vai modulis —
- Pēdējā atjaunināšana — <YYYY-MM-DD>
- Koda atskaites commit SHA — `<pilns SHA>`
- Saglabātā rezultāta atrašanās vieta —
- Iepriekšējais izpildītājs ir pārtraucis rakstīt — <jā / nē / nav apstiprināts>
- Issue vai PR — <saite, ja pieejama>

## Paveiktais un galvenie mainītie faili

## Palaistās pārbaudes un to rezultāti

## Nepārbaudītais

## Atlikušais darbs un bloķētāji

## Būtiskie lēmumi un neveiksmīgie mēģinājumi

## Nekomitētās vai nesaglabātās izmaiņas

## Nākamais solis un sākuma faili
```

Atskaites SHA apzīmē dokumentēto koda versiju. Ja ir arī izmaiņas virs šīs versijas, nosauc tās atsevišķi. Vēlākā dokumentācijas commit SHA norādīšana ir brīvprātīga. Izpildītajām pārbaudēm norādi komandu vai darbību un novēroto rezultātu. Vēsturiskos rezultātus un ieceres pieraksti tikai tad, ja par tiem ir uzticama informācija.
