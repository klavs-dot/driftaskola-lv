# Atzaru stāvoklis

> Vēsture. No 2026-12-05 jaunam darbam lieto `docs/STATUS.md`, `docs/tasks/` un `docs/log/` pēc [AGENTS.md](../../AGENTS.md). Šī mape saglabāta vēsturei, un jaunus ierakstus tajā nepievieno. Pamatojums: [lēmums par darba kārtību](../decisions/2026-12-05-agent-workflow.md).

Katram darba atzaram ir savs fails šajā mapē. Atver to no attiecīgā atzara darba kopijas. Atzaru identificē pēc precīzā nosaukuma faila laukā **Precīzs Git atzars**.

## Faila atrašana

Repozitorija saknē ar šo komandu nosaki faila ceļu pēc faktiskā lokālā Git atzara. Nosaukumā saglabā reģistru, slīpsvītras un visas citas rakstzīmes.

```sh
if ref=$(git symbolic-ref --quiet HEAD); then
  branch=${ref#refs/heads/}
  hash=$(printf '%s' "$branch" | shasum -a 256 | cut -d ' ' -f 1)
  printf 'docs/branches/branch-%s.md\n' "$hash"
else
  printf '%s\n' 'Detached HEAD. Noskaidro atzaru no sesijas vai Git metadatiem.' >&2
fi
```

ID veido `branch-` un pilns SHA-256 no precīza atzara nosaukuma bez rindas beigu simbola. Komanda izmanto `shasum`. Sistēmā ar GNU rīkiem vari tā vietā izmantot `sha256sum`. Detached HEAD gadījumā lieto to pašu aprēķinu vienīgi pēc faktiskā atzara nosaukuma noskaidrošanas.

Pirms lasīšanas vai izmaiņām salīdzini failā ierakstīto atzaru ar faktisko. Ja aprēķinātais ceļš jau pieder citam atzaram, saglabā esošo failu un jaunajam atzaram piešķir brīvu ID ar ciparu sufiksu, sākot ar `-2`. Papildu failu vispirms meklē pēc pilnā nosaukuma laukā **Precīzs Git atzars**.

## Ieraksta veidne

Saglabā failu aptuveni līdz 40 rindām. Saiti uz aktīvo nodošanas pierakstu raksti relatīvi no šīs mapes.

```md
# Atzara stāvoklis

- Precīzs Git atzars — `<pilns atzara nosaukums>`
- Mērķis —
- Lietotne vai modulis —
- Aktīvais uzdevums —
- Izpildītājs —
- Statuss — <turpināms | bloķēts | gatavs pārskatīšanai | pabeigts>
- Pēdējā atjaunināšana — <YYYY-MM-DD>
- Koda atskaites commit SHA — `<pilns SHA>`
- Nodošanas pieraksts — [<uzdevums>](../handoffs/<uzdevuma-id>.md)
- Nākamais solis —
```

Ja agrāka uzdevuma stāvoklis nav zināms, pieraksti tikai to, ko vari pamatot ar avota kodu vai Git vēsturi. Jaunu atzaru sāc ar tā paša mērķi un pamatotu statusu.
