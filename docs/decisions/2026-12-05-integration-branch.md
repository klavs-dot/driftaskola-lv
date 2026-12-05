# Produkcijas kods un darba kārtība nonāk `main` ar vienu PR

- Datums: 2026-12-05
- Statuss: pieņemts, gaida cilvēka apstiprinājumu PR apvienošanai
- Pieņēma: Claude, pamatojoties uz īpašnieka norādi strādāt atsevišķā zarā un atvērt PR
- Saistītais uzdevums: T-001

## Konteksts

- `main` (`f32591f`) satur agrīnu vietnes versiju: 29 failus bez produkcijas koda un bez `AGENTS.md`. No šī commit 2026. gada augustā tika izveidoti Vercel produkcijas izvietojumi.
- Produkcijas koda avots ir `codex/driftaskola-live` (`982319a`). Tas ir `main` ar diviem Codex commit: `73a1b83` (produkcijas kods) un `982319a` (dokumentācija). Vercel produkcijā 2026-12-02 ar CLI izvietota `73a1b83` versija (Codex pieraksts).
- Aģenti parasti sāk darbu no noklusējuma zara `main`. Ja `main` nav produkcijas koda un `AGENTS.md`, jauns aģents neatrod ne kodu, ne noteikumus.
- Vercel API 2026-12-05 rāda, ka projekts `driftaskola-lv` ir saistīts ar GitHub repozitoriju `klavs-dot/driftaskola-lv`. 2026-12-02 izvietojums bija CLI izvietojums. Pēc zaru push 2026-12-02 Vercel izvietojumu sarakstā jauni izvietojumi neparādījās.

## Lēmums

Zars `claude/T-001-agent-workflow` izveidots no `codex/driftaskola-live`, un PR tiek atvērts uz `main`. Apvienojot šo PR, `main` saņem produkcijas kodu (`73a1b83`), Codex dokumentāciju (`982319a`) un jauno darba kārtību. Turpmāk jauni uzdevumu zari sākas no `main`.

## Apsvērtās alternatīvas

- Veidot zaru no `main`. Atteikts, jo dokumentācija aprakstītu kodu, kura `main` nav.
- Atvērt PR uz `codex/driftaskola-live`. Atteikts, jo `main` paliktu novecojis un aģenti, kas sāk no `main`, neatrastu noteikumus.
- Divi atsevišķi PR: vispirms produkcijas kods uz `main`, tad dokumentācija. Tas būtu tīrāk pārskatāms, bet prasītu vairāk cilvēka darba. Cilvēks var izvēlēties šo ceļu, ja vēlas pārskatīt kodu atsevišķi.

## Sekas

- PR ir liels, jo tajā ir arī divi Codex commit ar produkcijas kodu. Vietnes kods tajos ir tāds pats kā produkcijā izvietotajā `73a1b83`, un T-001 commit vietnes kodu nemaina.
- Apvienošana ar `main` var izraisīt Vercel produkcijas izvietošanu no Git. Nav pārbaudīts. Ja tā notiek, tiek izvietots tas pats vietnes kods kā pašlaik produkcijā, bet tā ir jauna izvietošana, tāpēc to drīkst darīt tikai cilvēks.
- Pēc apvienošanas T-002 PR uz `main` saturēs tikai audita commit.
- Zari `codex/driftaskola-audit`, `codex/driftaskola-audit-v0` un `v0/klavs-4414-9f791893` netiek apvienoti. To likteni lemj cilvēks.
