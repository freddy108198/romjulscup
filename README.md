# Romjulscup – åpen nettside

Offentlig side på GitHub Pages, data i Firebase (Firestore). Alle kan se uten innlogging;
admins logger inn med Google.

## Filer
- `kilde/src.html` – grunnlaget (samme som Claude-artifacten romjulscup-tidslinje.html)
- `patch.py` + `web.js` – legger til Firebase-modus, Hall of Fame, årsredigering og adminstyring
- `build.py` – setter inn Firebase-konfig og lager det ferdige dokumentet
- **Bygg alt med `kilde/bygg.sh`** (skriver index.html i rota) (patch.py → lekpatch.py → build.py)

## Leksikonet (desember 2026)
- `kilde/leksikon.json` – all historikk 2013–2025: år (ingress, punkter, format, pris, bankett, lag med lagleder/tropp/resultat, kamper, tabeller), vinnere, kåringer, navnebytter, fakta/historier, regler per år, bilder, personer og åpne spørsmål (`usikre`).
- `kilde/seed.js` – fletter `yrs`, `hist`, `aw`, `alias` og `off` inn i tilstanden når `seedv` i fila er høyere enn `seedv` i Firestore. Øk `seedv` når fila endres, ellers vises ikke endringene etter at en admin har lagret.
- `kilde/leksikon.js` + `leksikon.css` – lagsider for alle lag gjennom tidene, personsider, årssider, fanene Leksikon og Regler, flere Hall of Fame-lister, bilder med lysboks, tilbake-knapp og lenker `#lag-…`, `#person-…`, `#ar-2015`.
- `kilde/lekpatch.py` – legger leksikonet oppå siden.
- `bilder/` – bilder (stor versjon + `sm-` miniatyr).
- `firestore.rules` – sikkerhetsregler (EIER_EPOST byttes med Freds adresse før de limes inn)
- 

## Data i Firestore
- `cup/state` → `{json, upd, by}`: hele tilstanden som JSON-tekst (samme format som `rcdata` i siden)
- `cup/state/backup/*` → kopi ved hver lagring
- `admins/{epost}` → `{super: bool}`. Eieren (i reglene) er alltid superadmin.
- `forslag/{uid}` → forslag fra publikum (krever Google-innlogging)

## Historikkformat (for Facebook-tråden)
I `json` under `yrs["2018"]`:
```
{"n": {"Gutter": 16, "Jenter": 6},              // antall lag per klasse (overstyrer tellingen)
 "teams": [{"t": "Lagnavn", "k": "Gutter"|"Jenter", "g": "Gruppe 1", "l": "Lagleder"}],
 "m": [{"t": "11:30", "s": "Finale", "h": "Hjemme", "a": "Borte", "hs": 3, "as": 2}],
 "note": "...", "src": "Facebook-innlegg ..."}
```
Vinnere: `hist` = `[{"y":2018,"k":"Gutter","w":"Vinner","f":"Finalist","s":"3-2"}]`.
Kåringer: `aw` = `[{"y":2018,"k":"Jenter","t":"Toppscorer","n":"Navn"}]`.
Navnebytter: `alias` = `[["Nytt navn","Gammelt navn", ...]]`.
Admin kan også fylle inn alt dette for hånd: Historikk → «Åpne / legg til år» → Rediger.
