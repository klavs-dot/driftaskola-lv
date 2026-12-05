---
status: review
owner: claude
branch: claude/T-001-agent-workflow
depends-on: []
issue:
---

# T-001: Darba kārtība vairākiem AI aģentiem

## Mērķis

Sagatavot repozitoriju, lai vairāki AI aģenti var strādāt pēc kārtas un vienlaikus. Katram jaunam aģentam dažās minūtēs jāsaprot, kas ir projekts, kas izdarīts, kas ir procesā un kas jādara tālāk. Šajā uzdevumā vietnes funkcionālo kodu nemaina.

## Pieņemšanas kritēriji

- [x] `AGENTS.md` ir vienīgais noteikumu avots ar sadaļām a–e. `CLAUDE.md` satur tikai `@AGENTS.md`, `GEMINI.md` un `.github/copilot-instructions.md` tikai norāda uz `AGENTS.md`.
- [x] `README.md` apraksta projektu, stāvokli, komandas un mapes, un tajā ir norāde uz `AGENTS.md`.
- [x] Ir `docs/STATUS.md`, `docs/ARCHITECTURE.md`, `docs/tasks/`, `docs/log/` un `docs/decisions/` ar veidnēm.
- [x] Ir PR veidne un GitHub Actions pārbaude `session-log` ar izņēmumu birkai `skip-log`.
- [x] Ir `.env.example` tikai ar mainīgo nosaukumiem.
- [x] README un AGENTS.md komandas ir pārbaudītas vai atzīmētas kā nepārbaudītas.
- [x] Jauns aģents bez sarunas konteksta pēc `AGENTS.md` pareizi nosauc projektu, paveikto un nākamo uzdevumu.
- [x] PR uz `main` ir atvērts: [klavs-dot/driftaskola-lv#1](https://github.com/klavs-dot/driftaskola-lv/pull/1). Apvienošanu apstiprina cilvēks.

## Piezīmes

- Zars izveidots no `codex/driftaskola-live` @ `982319ac08f5439f467344ebab203b3310d54276`, jo `main` satur agrīnu vietnes versiju bez produkcijas koda. Tāpēc PR uz `main` ienes arī divus Codex commit ar produkcijas kodu. Pamatojums: [lēmums par integrācijas zaru](../decisions/2026-12-05-integration-branch.md).
- Vercel projekts ir saistīts ar GitHub repozitoriju, tāpēc apvienošana ar `main` var izraisīt produkcijas izvietošanu. Nav pārbaudīts.
- Iepriekšējā kārtība (`docs/branches/`, `docs/handoffs/`) saglabāta vēsturei: [lēmums par darba kārtību](../decisions/2026-12-05-agent-workflow.md).
