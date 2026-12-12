# Legger leksikonet oppå siden: kjøres etter patch.py, før build.py
import sys, json, os
p_in, p_out, lekjson = sys.argv[1], sys.argv[2], sys.argv[3]
D = os.path.dirname(os.path.abspath(__file__))
s = open(p_in, encoding='utf-8').read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:80])
    s = s.replace(old, new)
L = json.load(open(lekjson, encoding='utf-8'))
data = json.dumps(L, ensure_ascii=False, separators=(',',':')).replace('</', '<\\/')
rep('\n<script id="rcdata" type="application/json">{', '\n<script id="leksdata" type="application/json">' + data + '</script>\n<script id="rcdata" type="application/json">{')
rep('const norm = s => { DATA.r', 'const norm = s => { applySeed(s); DATA.r')
# nye seksjoner
rep(' <section id="halloffame">', ''' <section id="leksikon">
  <h2>Leksikon</h2>
  <p class="lead">Alt om Romjulscup siden 2013: lag, spillere, kamper, regler og historiene rundt. Søk, eller bla deg gjennom.</p>
  <div class="lk-search"><input id="lk-q" type="search" placeholder="Søk etter lag, person, år eller historie" autocomplete="off" aria-label="Søk i leksikonet"></div>
  <div class="lk-sub" id="lk-sub" role="tablist"></div>
  <div id="lk-body"></div>
 </section>
 <section id="regler">
  <h2>Regler</h2>
  <p class="lead">Slik har reglene endret seg fra år til år. Velg et år for å se hva som gjaldt da, eller se alle år side om side under.</p>
  <div id="rg-body"></div>
 </section>
 <section id="halloffame">''')
rep("historikk:'Historikk', halloffame:'Hall of Fame'", "historikk:'Historikk', leksikon:'Leksikon', regler:'Regler', halloffame:'Hall of Fame'")
# omdøp originaler som leksikonet bygger videre på
rep('function renderHof(){', 'function renderHof0(){')
rep('function refresh(rebuild){', 'function refresh0(rebuild){')
rep('function renderDialog(){', 'function renderDialog0(){')
rep('function routeHash(){', 'function routeHash0(){')
rep("function openTeam(t, pid){ mode = 'team'; openT = t; openP = pid || null; showDlg(); }", '')
rep("function openYear(y){ mode = 'year'; openY = +y; showDlg(); try { history.replaceState(null,'','#ar-'+y); } catch(e) {} }", '')
rep('function renderOldTeam(t){', 'function renderOldTeam0(t){')
rep('function renderYear(){', 'function renderYear0(){')
rep('function yearCard(y, i){', 'function yearCard0(y, i){')
rep('function buildItems(){', 'function buildItems0(){')
rep('function cardHtml(it, i){', 'function cardHtml0(it, i){')
rep('function openItem(it){', 'function openItem0(it){')
rep("it.night ? 'Natt mellom dagene' :", "it.night ? 'Natt mellom dagene' : it.story ? 'Historie fra ' + it.story.y :")
rep("const k = key(h.w); cnt[k] = cnt[k] || {n:h.w, c:0, y:0}", "const k = idOf(h.w); cnt[k] = cnt[k] || {n:h.w, c:0, y:0}")
rep("`<span>${champs} cuper spilt siden 2014</span>`", "`<span>${champs} cuper spilt siden ${(C.years.find(y => !y.off)||{y:2013}).y}</span>`")
# kode og stil
rep("/* ---------- oppstart ---------- */", open(os.path.join(D,'seed.js'), encoding='utf-8').read() + '\n' + open(os.path.join(D,'leksikon.js'), encoding='utf-8').read() + "\n/* ---------- oppstart ---------- */")
css = open(os.path.join(D,'leksikon.css'), encoding='utf-8').read()
i = s.index('</style>')
s = s[:i] + '\n' + css + s[i:]
open(p_out, 'w', encoding='utf-8').write(s)
print('ok', len(s))
