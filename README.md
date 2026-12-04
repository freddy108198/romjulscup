# Romjulscup – åpen nettside

Offentlig side på GitHub Pages, data i Firebase (Firestore). Alle kan se uten innlogging;
admins logger inn med Google.

## Filer
- `kilde/src.html` – grunnlaget (samme som Claude-artifacten romjulscup-tidslinje.html)
- `patch.py` + `web.js` – legger til Firebase-modus, Hall of Fame, årsredigering og adminstyring
- `build.py` – lager `index.html` med Firebase-konfig: `python3 patch.py src.html out.html && python3 build.py out.html index.html firebase-config.json`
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
