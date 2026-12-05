---
status: blocked
owner:
branch:
depends-on: [T-002]
issue:
---

# T-011: Kvīts pēc admin atzīmes «apmaksāts»

## Mērķis

Ja administrators atzīmē pieteikumu kā apmaksātu pirms SEB atzvana, automātiskā kvīts netiek nosūtīta. Pašlaik to var nosūtīt manuāli (audita atradums Nr. 11).

## Pieņemšanas kritēriji

- [ ] Uzvedība atbilst īpašnieka lēmumam: kvīti sūta automātiski vai paliek manuāla sūtīšana ar skaidru norādi admin panelī.
- [ ] Vienam maksājumam joprojām tiek nosūtīta tikai viena kvīts, arī ja vēlāk pienāk SEB atzvans.
- [ ] Pārbaudīts ar testa datubāzi un SMTP imitāciju.

## Piezīmes

- Bloķēts: īpašniekam jāizlemj, vai pēc admin atzīmes kvīti sūtīt automātiski. Jāgaida arī T-002 apvienošana, jo T-002 maina dokumentu izsniegšanu un admin paneli.
