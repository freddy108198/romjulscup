import sys, json
src, out, cfg = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(src, encoding='utf-8').read()
c = json.loads(open(cfg).read()) if cfg != 'null' else None
s = s.replace("const FB_CONFIG = null; /*FB_CONFIG*/", "const FB_CONFIG = " + json.dumps(c) + "; /*FB_CONFIG*/")
head = '<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="Romjulscup Nesodden: kampprogram, live resultater, tabeller og historikk."><style>[hidden]{display:none!important}img{max-width:100%}</style></head><body>'
open(out, 'w', encoding='utf-8').write(head + s + '</body></html>')
