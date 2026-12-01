# Projekta karte

| Joma | Kur sākt |
| --- | --- |
| Publiskās sākumlapas servera ieeja un kopējais izkārtojums | [`src/app/page.tsx`](../src/app/page.tsx), [`src/app/layout.tsx`](../src/app/layout.tsx) |
| Publiskās sadaļas un satura nodrošināšana | [`ClientPage.tsx`](../src/components/ClientPage.tsx), [`ContentProvider.tsx`](../src/components/ContentProvider.tsx), [`src/components/`](../src/components/) |
| Administrācijas pieteikšanās un redaktors | [`src/app/admin/page.tsx`](../src/app/admin/page.tsx), [`src/app/admin/dashboard/page.tsx`](../src/app/admin/dashboard/page.tsx) |
| Administrācijas sesija un satura API | [`src/app/api/auth/route.ts`](../src/app/api/auth/route.ts), [`src/app/api/content/route.ts`](../src/app/api/content/route.ts) |
| Vietnes sākotnējais saturs | [`src/data/content.json`](../src/data/content.json) |
| Stili, Next.js iestatījumi, atkarības un skripti | [`src/app/globals.css`](../src/app/globals.css), [`next.config.ts`](../next.config.ts), [`package.json`](../package.json) |

Konkrētā atzara pārbaudes komandas un izmantoto pakotņu pārvaldnieku nosaki pēc tā `package.json` un atkarību fiksācijas failiem.

[Palaišana un uzturēšana](ekspluatacija.md) apraksta lokālo vidi, administrācijas iestatījumus, satura glabāšanu un standalone pakotni.
