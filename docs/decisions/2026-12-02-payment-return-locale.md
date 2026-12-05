# Pēc SEB maksājuma atgriežas lapā tās valodā

- Datums: 2026-12-02
- Statuss: pieņemts. Ieviests zarā `claude/driftaskola-live-audit` (commit `1ea8439`), vēl nav apvienots un nav produkcijā.
- Pieņēma: īpašnieks («konkrētajā valodas lapā»)
- Saistītais uzdevums: T-002

## Konteksts

Pēc maksājuma SEB EveryPay atgriež lietotāju vietnē. Lietotājs, kurš maksāja no EN, LT vai ET lapas, bija jāatgriež tās pašas valodas lapā.

## Lēmums

- Formas nosūta lapas valodu. Atgriešanās adrese ir attiecīgās valodas lapa, piemēram, `/en/ziedot?status=return`. LV lapa paliek saknē.
- EveryPay maksājuma lapa atveras tajā pašā valodā. Nezināmas valodas vietā lieto LV.
- Atgriešanās paziņojums neapgalvo, ka maksājums izdevies, jo EveryPay atgriež lietotāju neatkarīgi no rezultāta.

## Apsvērtās alternatīvas

- Vienmēr atgriezt LV lapā. Atteikts, jo ārzemju lietotājs zaudētu valodu.

## Sekas

- EveryPay `locale` vērtības `en`, `lt` un `et` pārbaudītas tikai pret imitāciju. Īstā EveryPay vidē nav pārbaudīts.
