---
status: review
owner: claude
branch: claude/driftaskola-live-audit
depends-on: []
issue:
---

# T-002: Produkcijas koda audits un steidzamie labojumi

## Mērķis

Pārbaudīt produkcijas kodu, salabot kļūdas maksājumu, pieteikumu un dokumentu plūsmā un ieviest īpašnieka 2026-12-02 lēmumus. Darbs ir pabeigts zarā `claude/driftaskola-live-audit` un gaida cilvēka pārskatīšanu.

## Pieņemšanas kritēriji

- [x] SEB atzvans ir idempotents: viens maksājums dod vienu kvīti un vienu rēķina numuru.
- [x] Publisko formu ievadei ir garuma un apjoma ierobežojumi.
- [x] Rēķinu datumi un eksporta periods lieto Rīgas kalendāra dienu.
- [x] Ieviesti pieci īpašnieka lēmumi (sk. `docs/decisions/2026-12-02-*`).
- [x] Pārbaudes ar testa datubāzi un imitācijām izdevās (rezultāti nodošanas pierakstā).
- [ ] Cilvēks pārskata zaru un izlemj, uz kuru zaru to apvienot un kad izvietot.

## Piezīmes

- Koda commit `1ea84391b1ff00aa09243f9a58957532ac0acfb2`, dokumentācijas commit `7a26725c8e8d77835897c6299652520e8afa5ca7`. Zars izveidots no `codex/driftaskola-live` @ `982319a`.
- Pilns apraksts, pārbaudes un nepārbaudītais ir nodošanas pierakstā `docs/handoffs/2026-12-02-claude-audits.md`. Tas pagaidām ir tikai zarā `claude/driftaskola-live-audit`.
- PR vēl nav atvērts. Zars izveidots pirms šīs darba kārtības, tāpēc tā PR jāpievieno žurnāla fails mapē `docs/log/` vai jāliek birka `skip-log`.
- Kad T-001 ir apvienots ar `main`, PR no šī zara uz `main` saturēs tikai audita commit.
- Apvienošana ar `main` var izraisīt produkcijas izvietošanu (nav pārbaudīts). Audita izmaiņas maina vietnes uzvedību, tāpēc apvienošana jāsaskaņo ar izvietošanas lēmumu.
- LT un ET jaunos tekstus (`paymentReturnTitle`, `paymentReturnText`, `carFull`) jāpārskata dzimtās valodas runātājam. Nav pārbaudīts.
- Audita atlikušie atradumi ir noformēti kā uzdevumi T-004–T-014.
