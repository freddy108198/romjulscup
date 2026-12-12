import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:80])
    s = s.replace(old, new)

# ---------- HTML ----------
rep('<button type="button" class="adminbtn" id="qbtn" hidden>Forslag (0)</button>',
    '<button type="button" class="adminbtn" id="qbtn" hidden>Forslag (0)</button><button type="button" class="adminbtn" id="admsbtn" hidden>Administratorer</button><button type="button" class="adminbtn" id="loginbtn" hidden>Logg inn</button>')

rep(''' <section>
  <h2>Historikk</h2>''', ''' <section id="historikk">
  <h2>Historikk</h2>''')
rep(''' <section>
  <h2>Påmeldte lag</h2>''', ''' <section id="halloffame">
  <h2>Hall of Fame</h2>
  <p class="lead">Lagene som har vært med flest ganger og vunnet mest, regnet ut fra alt som er registrert. Lag som har byttet navn telles som samme lag.</p>
  <div class="hofx" id="hofx"></div>
  <p class="msg" id="hofnote" style="margin-top:10px"></p>
 </section>
 <section>
  <h2>Påmeldte lag</h2>''')

rep('''<div class="hof" id="hof"></div>''', '''<div class="hof" id="hof"></div>
  <div class="btns" id="addyr" hidden style="margin-top:12px"><input id="addyr-y" type="number" inputmode="numeric" placeholder="År, f.eks. 2018" style="max-width:170px"><button type="button" class="b2 go" id="addyr-go">Åpne / legg til år</button></div>''')

rep('.prev{display:grid;gap:6px}', '''.prev{display:grid;gap:6px}
.hofx{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.hofx .g{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 16px}
.hofx h3{font:800 22px/1.1 var(--display);margin:0 0 8px;color:var(--ko)}
.hofx ol{margin:0;padding:0;list-style:none;display:grid;gap:4px}
.hofx li{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:8px;align-items:baseline;font-size:14px}
.hofx li .rk{font:800 18px var(--display);color:var(--muted);text-align:right}
.hofx li:nth-child(1) .rk{color:var(--ko)}
.hofx li b{font-weight:600}.hofx li small{display:block;color:var(--muted);font-size:12px}
.hofx li .v{font:800 20px var(--display);font-variant-numeric:tabular-nums}
.hy2 .cnt{color:var(--muted);font-size:13px}
.yed{display:grid;gap:8px}.yed .frow{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.ytab{table-layout:fixed;width:100%}
.ytab th:nth-child(1){width:50px}.ytab th:nth-child(3){width:46px;text-align:center}.ytab td:nth-child(3){text-align:center}
.ytab td.l{overflow-wrap:break-word;word-break:normal;hyphens:manual}
.ytab td{vertical-align:top}
@media(max-width:600px){.ytab th:nth-child(1){width:42px}.ytab td,.ytab th{font-size:13px;padding:5px 3px}}
.chatfab{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:30;width:58px;height:58px;border-radius:50%;border:0;background:var(--pitch);color:#fff;font-size:26px;box-shadow:0 10px 28px rgba(0,0,0,.35);display:grid;place-items:center}
body:has(.abar:not([hidden])) .chatfab,body:has(.abar:not([hidden])) .chatpanel{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
.chatfab i{position:absolute;top:-2px;right:-2px;background:#d33;color:#fff;font:700 12px/20px var(--body);min-width:20px;height:20px;border-radius:10px;font-style:normal;padding:0 5px}
.chatpanel{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:31;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100svh - 120px));background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,.35);display:flex;flex-direction:column;overflow:hidden}
@media(max-width:600px){.chatpanel{right:8px;left:8px;width:auto}}
.chh{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid var(--line);background:var(--pitch-soft)}
.chh .x{border:0;background:none;font-size:18px}
.chtabs{display:flex;gap:6px;padding:8px 12px 0}.chtabs button{border:1px solid var(--line);background:none;border-radius:999px;padding:4px 12px;font-size:13px}.chtabs button[aria-pressed=true]{background:var(--pitch);color:#fff;border-color:var(--pitch)}
.chbody{flex:1;overflow:auto;padding:10px 12px;display:flex;flex-direction:column;gap:8px}
.chfoot{border-top:1px solid var(--line);padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));display:grid;gap:6px}
.chfoot input,.chfoot textarea{width:100%;font:inherit;font-size:16px;border:1px solid var(--line);border-radius:10px;padding:7px 10px;background:var(--bg);color:var(--ink);resize:none}
.chrow{display:flex;gap:6px;align-items:end}
.cm{align-self:flex-start;max-width:88%;background:var(--bg);border-radius:12px 12px 12px 4px;padding:7px 10px;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere}
.cm.me{align-self:flex-end;background:var(--pitch-soft);border-radius:12px 12px 4px 12px}.cm small{display:block;color:var(--muted);font-size:11px;margin-top:2px}
.cth{display:grid;text-align:left;gap:1px;border:1px solid var(--line);background:none;border-radius:10px;padding:8px 10px}.cth span{font-size:13px;color:var(--muted)}.cth small{font-size:11px;color:var(--muted)}.cth.un{border-color:var(--pitch);background:var(--pitch-soft)}
.chops{margin:6px 0;padding-left:16px;font-size:12px;white-space:normal}.chops code{font-size:11px}
.adml{display:grid;gap:6px}.adml div{display:flex;gap:8px;align-items:center;flex-wrap:wrap}''')

# ---------- state ----------
rep("let admin = false, art = null, sample = null, db = null, usr = null, dl = null, myId = null, queue = [];",
    "const FB_CONFIG = null; /*FB_CONFIG*/\nlet admin = false, art = null, sample = null, db = null, usr = null, dl = null, myId = null, queue = [], web = null, isSuper = false, canAdmin = false;")

# include years that only exist in yrs
rep("  Object.keys(ST.off).forEach(y => { yrs[y] = yrs[y] || {y:+y}; yrs[y].off = ST.off[y]; });",
    "  Object.keys(ST.yrs).forEach(y => { if (+y < 2026) yrs[y] = yrs[y] || {y:+y, Gutter:null, Jenter:null}; });\n  Object.keys(ST.off).forEach(y => { yrs[y] = yrs[y] || {y:+y}; yrs[y].off = ST.off[y]; });")

# ---------- year counts + hall of fame ----------
rep("function renderHistory(){", r'''function yearCounts(y){
  const yd = ST.yrs[y] || {}, n = yd.n || {}, t = yd.teams || [];
  const cG = t.filter(x => x.k === 'Gutter').length, cJ = t.filter(x => x.k === 'Jenter').length;
  return {G: n.Gutter != null && n.Gutter !== '' ? +n.Gutter : null, J: n.Jenter != null && n.Jenter !== '' ? +n.Jenter : null, cG, cJ};
}
function countsTxt(y){
  const c = yearCounts(y), part = (v, reg, l) => v != null ? `${v} ${l}` : reg ? `${reg} ${l} registrert` : '';
  return [part(c.G, c.cG, 'guttelag'), part(c.J, c.cJ, 'jentelag')].filter(Boolean).join(' · ');
}
function idOf(name){ return [...aliasSet(name)].sort()[0]; }
function hallOfFame(){
  const T = {};
  const get = (name, y) => { const id = idOf(name); const o = T[id] = T[id] || {id, n:name, ny:-1, yrs:new Set(), ti:0, tiy:[], fi:0, mw:0, mp:0, k:null}; if (y >= o.ny) { o.ny = y; o.n = name; } return o; };
  Object.keys(ST.yrs).forEach(y => { (ST.yrs[y].teams||[]).forEach(x => { const o = get(x.t, +y); o.yrs.add(+y); if (x.k) o.k = x.k; }); });
  ST.hist.forEach(h => { if (h.w) { const o = get(h.w, h.y); o.yrs.add(h.y); o.ti++; o.tiy.push(h.y); o.k = o.k || h.k; } if (h.f) { const o = get(h.f, h.y); o.yrs.add(h.y); o.fi++; o.k = o.k || h.k; } });
  Object.keys(ST.yrs).forEach(y => { (ST.yrs[y].m||[]).forEach(m => { const hs = parseInt(m.hs), as = parseInt(m.as); if (!Number.isFinite(hs) || !Number.isFinite(as)) return; const H = get(m.h, +y), A = get(m.a, +y); H.yrs.add(+y); A.yrs.add(+y); H.mp++; A.mp++; if (hs > as) H.mw++; else if (as > hs) A.mw++; }); });
  allTeams.forEach(x => { const o = get(x.t, 2026); o.yrs.add(2026); o.k = x.k; });
  M.forEach(m => { const r = res(m.n), [h,a] = C.side[m.n]; if (!r || !h.team || !a.team) return; const H = get(h.team, 2026), A = get(a.team, 2026); H.mp++; A.mp++; const w = C.win[m.n]; if (w === h.team) H.mw++; else if (w === a.team) A.mw++; });
  return Object.values(T);
}
function renderHof(){
  const L = hallOfFame();
  const list = (arr, val, sub) => {
    const rows = arr.filter(x => val(x) > 0).sort((a,b) => val(b)-val(a) || a.n.localeCompare(b.n,'nb')).slice(0, 10);
    let last = null, rk = 0;
    return rows.map((x,i) => { if (val(x) !== last) { rk = i+1; last = val(x); } const cur = currentTeamFor(x.n);
      return `<li><span class="rk">${rk}</span><span><b><button type="button" class="linkb" data-hteam="${esc(cur || x.n)}">${esc(x.n)}</button></b><small>${esc(sub(x))}</small></span><span class="v">${val(x)}</span></li>`; }).join('') || '<li><span></span><span class="msg">Ingen data ennå</span><span></span></li>';
  };
  const al = x => { const a = aliasNames(x.n); return a.length ? 'Også kjent som ' + a.slice(0,3).join(', ') : ''; };
  $('hofx').innerHTML =
    `<div class="g"><h3>Flest deltakelser</h3><ol>${list(L, x => x.yrs.size, x => [[...x.yrs].sort().join(', '), al(x)].filter(Boolean).join(' · '))}</ol></div>` +
    `<div class="g"><h3>Flest cuptitler</h3><ol>${list(L, x => x.ti, x => [x.tiy.sort().join(', '), x.fi ? x.fi + ' tapte finaler' : '', al(x)].filter(Boolean).join(' · '))}</ol></div>` +
    `<div class="g"><h3>Flest kampseire</h3><ol>${list(L, x => x.mw, x => `${x.mp} kamper registrert` + (al(x) ? ' · ' + al(x) : ''))}</ol></div>`;
  const miss = C.years.filter(y => !y.off && !((ST.yrs[y.y]||{}).teams||[]).length).map(y => y.y);
  $('hofnote').textContent = (miss.length ? `Mangler deltakerlister for ${miss.join(', ')}, så tallene for disse årene er ufullstendige. ` : '') + 'Kampseire telles bare der resultatet er registrert.';
}
$('hofx').addEventListener('click', e => { const b = e.target.closest('[data-hteam]'); if (b) openTeam(b.dataset.hteam); });
function renderHistory(){''')

rep("    const yd = ST.yrs[y.y] || {}, extra = [(yd.teams||[]).length ? yd.teams.length+' lag' : '', (yd.m||[]).length ? yd.m.length+' kamper' : ''].filter(Boolean).join(' · ');\n    return `<button type=\"button\" class=\"hy2\" data-i=\"${i}\" data-y=\"${y.y}\"><h4>${y.y}</h4>${extra?`<small>${extra} registrert</small>`:''}",
    "    const yd = ST.yrs[y.y] || {}, ct = countsTxt(y.y), extra = (yd.m||[]).length ? yd.m.length+' kamper registrert' : '';\n    return `<button type=\"button\" class=\"hy2\" data-i=\"${i}\" data-y=\"${y.y}\"><h4>${y.y}</h4>${ct?`<span class=\"cnt\">${esc(ct)}</span>`:''}${extra?`<small>${extra}</small>`:''}")

rep("  $('aiimp').hidden = !admin;\n}", "  $('aiimp').hidden = !admin || !sample;\n  $('addyr').hidden = !admin;\n  renderHof();\n}")
rep("$('hof').addEventListener('click',", "$('addyr-go').onclick = () => { const y = +$('addyr-y').value; if (y >= 2014 && y <= 2025) openYear(y); };\n$('hof').addEventListener('click',")

# year card on timeline: counts
rep("  const note = (y.Gutter && y.Gutter.note) || (y.Jenter && y.Jenter.note) || (aw.length ? aw.length+' kåringer' : '');",
    "  const note = countsTxt(y.y) || (y.Gutter && y.Gutter.note) || (y.Jenter && y.Jenter.note) || (aw.length ? aw.length+' kåringer' : '');")

# ---------- year dialog ----------
rep("  $('dlgs').textContent = yr.off ? yr.off : `${nT ? nT+' lag registrert' : 'Deltakere ikke registrert'}${(yd.m||[]).length ? ' · '+yd.m.length+' kamper' : ''}`;",
    "  const ct = countsTxt(y);\n  $('dlgs').textContent = yr.off ? yr.off : `${ct || (nT ? nT+' lag registrert' : 'Antall lag ikke registrert')}${(yd.m||[]).length ? ' · '+yd.m.length+' kamper' : ''}`;")

rep("  if (admin) b += `<div class=\"frm\"><b>Fyll på ${y}</b><span class=\"msg\">Lim inn tekst eller bilder (resultatark, lagliste) i AI-importen, så legges deltakere og kamper til dette året.</span><div class=\"btns\"><button type=\"button\" class=\"b2 ai\" data-goimp=\"${y}\">Åpne AI-import for ${y}</button></div></div>`;",
    "  if (admin) b += yearEditor(y);\n  if (admin && sample) b += `<div class=\"frm\"><b>Fyll på ${y} med AI</b><span class=\"msg\">Lim inn tekst eller bilder (resultatark, lagliste) i AI-importen, så legges deltakere og kamper til dette året.</span><div class=\"btns\"><button type=\"button\" class=\"b2 ai\" data-goimp=\"${y}\">Åpne AI-import for ${y}</button></div></div>`;")

rep("function renderYear(){", r'''function yearEditor(y){
  const yd = ST.yrs[y] || {}, n = yd.n || {}, hG = ST.hist.find(h => h.y === y && h.k === 'Gutter') || {}, hJ = ST.hist.find(h => h.y === y && h.k === 'Jenter') || {};
  const c = yearCounts(y), v = x => esc(x ?? '');
  const teams = (yd.teams||[]).map(x => [x.t, x.k === 'Jenter' ? 'J' : x.k === 'Gutter' ? 'G' : '', x.l||''].filter((p,i) => p || i < 2).join(' ; ')).join('\n');
  const mt = (yd.m||[]).map(m => [m.s||'', m.h, (m.hs ?? '') + '-' + (m.as ?? ''), m.a].join(' ; ')).join('\n');
  return `<div class="frm yed"><b>Rediger ${y}</b>
  <div class="frow"><label>Antall guttelag<input id="y-nG" type="number" inputmode="numeric" min="0" value="${v(n.Gutter)}" placeholder="${c.cG||''}"></label><label>Antall jentelag<input id="y-nJ" type="number" inputmode="numeric" min="0" value="${v(n.Jenter)}" placeholder="${c.cJ||''}"></label></div>
  <div class="frow"><label>Vinner gutter<input id="y-wG" value="${v(hG.w)}"></label><label>Finalist gutter<input id="y-fG" value="${v(hG.f)}"></label><label>Resultat finale<input id="y-sG" value="${v(hG.s)}" placeholder="3-2"></label></div>
  <div class="frow"><label>Vinner jenter<input id="y-wJ" value="${v(hJ.w)}"></label><label>Finalist jenter<input id="y-fJ" value="${v(hJ.f)}"></label><label>Resultat finale<input id="y-sJ" value="${v(hJ.s)}" placeholder="2-1"></label></div>
  <label>Deltakere, én per linje: lagnavn ; G eller J ; lagleder (valgfritt)<textarea id="y-teams" style="min-height:110px" placeholder="Skjeggefaen ; G\nTits i taka ; J">${esc(teams)}</textarea></label>
  <label>Kamper, én per linje: runde ; hjemmelag ; resultat ; bortelag<textarea id="y-m" style="min-height:90px" placeholder="Finale ; Skjeggefaen ; 3-2 ; Willy Wankers">${esc(mt)}</textarea></label>
  <label>Notat<input id="y-note" value="${v(yd.note)}"></label><label>Kilde<input id="y-src" value="${v(yd.src)}" placeholder="F.eks. Facebook-innlegg 27. des"></label>
  <label>Ikke arrangert? Skriv grunnen (ellers tomt)<input id="y-off" value="${v(ST.off[y])}"></label>
  <div class="btns"><button type="button" class="b2 go" data-ysave="${y}">Oppdater ${y}</button><span class="msg" id="y-msg">Husk å trykke «Lagre og publiser» etterpå.</span></div></div>`;
}
function saveYear(y){
  const g = id => $(id).value.trim();
  const yd = ST.yrs[y] = ST.yrs[y] || {};
  const nG = g('y-nG'), nJ = g('y-nJ'); yd.n = {}; if (nG !== '') yd.n.Gutter = +nG; if (nJ !== '') yd.n.Jenter = +nJ; if (!Object.keys(yd.n).length) delete yd.n;
  ['Gutter','Jenter'].forEach(k => { const s = k[0]; const old = ST.hist.find(h => h.y === y && h.k === k) || {}; ST.hist = ST.hist.filter(h => !(h.y === y && h.k === k)); const o = clean({...old, y, k, w: g('y-w'+s) || undefined, f: g('y-f'+s) || undefined, s: g('y-s'+s) || undefined}); ST.hist.push(o); });
  ST.hist.sort((a,b) => a.y - b.y || a.k.localeCompare(b.k));
  const old = yd.teams || [];
  yd.teams = g('y-teams').split('\n').map(l => l.split(';').map(x => x.trim())).filter(p => p[0]).map(([t,k,l]) => { const o = old.find(x => key(x.t) === key(t)) || {}; return clean({...o, t:t.slice(0,80), k: /^j/i.test(k||'') ? 'Jenter' : /^g/i.test(k||'') ? 'Gutter' : o.k, l: l ? l.slice(0,80) : o.l}); });
  if (!yd.teams.length) delete yd.teams;
  const oldm = yd.m || [];
  yd.m = g('y-m').split('\n').map(l => l.split(';').map(x => x.trim())).filter(p => p.length >= 4 && p[1] && p[3]).map(([st,h,sc,a]) => { const x = (sc||'').match(/^(\d+)\s*[-–]\s*(\d+)/); const o = oldm.find(q => key(q.h) === key(h) && key(q.a) === key(a)) || {}; return clean({...o, s: st || undefined, h, a, hs: x ? +x[1] : undefined, as: x ? +x[2] : undefined}); });
  if (!yd.m.length) delete yd.m;
  yd.note = g('y-note') || undefined; yd.src = g('y-src') || undefined; clean(yd);
  const off = g('y-off'); if (off) ST.off[y] = off; else delete ST.off[y];
  if (!Object.keys(yd).length) delete ST.yrs[y];
  refresh(true); openYear(y);
}
function renderYear(){''')

rep("  const ly = e.target.closest('[data-yr]'); if (ly) { openYear(ly.dataset.yr); return; }",
    "  const ly = e.target.closest('[data-yr]'); if (ly) { openYear(ly.dataset.yr); return; }\n  const ys = e.target.closest('[data-ysave]'); if (ys && admin) { saveYear(+ys.dataset.ysave); return; }\n  if (e.target.closest('[data-login]')) { if (web) web.login(); return; }\n  const ad = e.target.closest('[data-adm]'); if (ad && web) { admAct(ad.dataset.adm, ad.dataset.em); return; }")

# ---------- suggestions: login on web ----------
rep("  if (!db) return `<p class=\"msg\" style=\"margin:0\">Vil du sende inn ${kind==='tropp'?'kamptropp eller rettelser':'informasjon'}? Logg inn på claude.ai og åpne siden på nytt, så får du et skjema her.</p>`;",
    "  if (!db && web) return `<div class=\"frm\"><span class=\"msg\">Vil du sende inn ${kind==='tropp'?'kamptropp eller rettelser':'informasjon'}? Logg inn med Google, så får du et skjema her.</span><div class=\"btns\"><button type=\"button\" class=\"b2 go\" data-login>Logg inn med Google</button></div></div>`;\n  if (!db) return `<p class=\"msg\" style=\"margin:0\">Vil du sende inn ${kind==='tropp'?'kamptropp eller rettelser':'informasjon'}? Logg inn på claude.ai og åpne siden på nytt, så får du et skjema her.</p>`;")

# ---------- dialog modes ----------
rep("  if (mode === 'goals') return renderGoals();", "  if (mode === 'goals') return renderGoals();\n  if (mode === 'admins') return renderAdmins();")

# ---------- save ----------
rep("  if (!art || !SRC) { $('abtxt').textContent = 'Lagring er ikke tilgjengelig i denne visningen.'; return; }",
    "  if (web) { btn.disabled = true; $('abtxt').textContent = 'Lagrer …'; try { await web.save(); $('abtxt').textContent = 'Lagret. Alle ser endringen nå.'; } catch(e) { btn.disabled = false; $('abtxt').textContent = e && e.code === 'permission-denied' ? 'Du har ikke admintilgang.' : 'Lagring feilet. Prøv igjen om litt.'; } return; }\n  if (!art || !SRC) { $('abtxt').textContent = 'Lagring er ikke tilgjengelig i denne visningen.'; return; }")

rep("ab.onclick = () => {", "$('admsbtn').onclick = () => { mode = 'admins'; showDlg(); if (web) web.loadAdmins(); };\n$('loginbtn').onclick = () => { if (!web) return; web.user ? web.logout() : web.login(); };\nab.onclick = () => {")
rep("  renderQBtn(); $('printb').hidden = !dl;", "  renderQBtn(); $('printb').hidden = !dl;\n  $('admsbtn').hidden = !(admin && isSuper && web);\n  if (web) { const lb = $('loginbtn'); lb.hidden = false; lb.textContent = web.user ? 'Logg ut' : 'Logg inn'; lb.title = web.user ? (web.user.email || '') : 'Logg inn med Google'; }")

# ---------- web init (Firebase) ----------
rep("(async () => {\n  try {\n    if (!window.claude || !claude.use) return;",
    "(async () => {\n  try {\n    if (FB_CONFIG && !(window.claude && claude.use)) { await initWeb(); return; }\n    if (!window.claude || !claude.use) return;")

rep("/* ---------- oppstart ---------- */", open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'chat.js'), encoding='utf-8').read() + "\n/* ---------- oppstart ---------- */")
rep("/* ---------- oppstart ---------- */", open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'web.js'), encoding='utf-8').read() + "\n/* ---------- oppstart ---------- */")

rep("  if (yd.src) b += `<p class=\"msg\" style=\"margin:0\">Kilde: ${esc(yd.src)}</p>`;",
    "  const fo = (yd.foto||[]).filter(x => /^\\d{5,25}$/.test(String(x.id||'')));\n  if (fo.length) b += `<div><b>Bilder på Facebook</b><ul style=\"margin:4px 0 0;padding-left:18px;font-size:14px\">${fo.map(x => `<li><a href=\"https://www.facebook.com/photo/?fbid=${x.id}\" target=\"_blank\" rel=\"noopener noreferrer\">${esc(x.t||'Bilde')} ↗</a></li>`).join('')}</ul></div>`;\n  if (yd.src) b += `<p class=\"msg\" style=\"margin:0\">Kilde: ${esc(yd.src)}</p>`;")

# ---------- lagbilder + historiske lagsider ----------
rep("  if (mode === 'admins') return renderAdmins();\n  const t = openT; if (!t) return;",
    "  if (mode === 'admins') return renderAdmins();\n  const t = openT; if (!t) return;\n  if (!(t in groupOf)) return renderOldTeam(t);")
rep("function renderDialog(){", r"""function photoTeam(txt){ return String(txt||'').replace(/\(.*?\)/g,'').trim(); }
function teamPhotos(t){
  const s = aliasSet(t), out = [];
  Object.keys(ST.yrs).sort().forEach(y => (ST.yrs[y].foto||[]).forEach(f => { if (/^\d{5,25}$/.test(String(f.id||'')) && s.has(key(photoTeam(f.t)))) out.push({y:+y, ...f}); }));
  return out;
}
function photosHtml(t){
  const ph = teamPhotos(t); if (!ph.length) return '';
  return `<div><b>Lagbilder</b><ul style="margin:4px 0 0;padding-left:18px;font-size:14px">${ph.map(f => `<li><a href="https://www.facebook.com/photo/?fbid=${f.id}" target="_blank" rel="noopener noreferrer">${f.y}: ${esc(f.t)} ↗</a></li>`).join('')}</ul></div>`;
}
function renderOldTeam(t){
  const al = aliasNames(t), th = teamHistory(t), ty = teamYears(t);
  $('dlgt').textContent = t;
  $('dlgs').textContent = 'Ikke påmeldt i 2026' + (al.length ? ' · Også kjent som ' + al.join(', ') : '');
  let b = '';
  if (th.length || ty.length) b += `<div><b>Historikk</b><div class="msg" style="margin-top:4px">${th.length?'🏆 '+esc(th.join(', '))+'<br>':''}${ty.length?'Med i: '+ty.map(x=>`<button type="button" class="linkb" data-yr="${x.y}">${x.y}${key(x.as)!==key(t)?' ('+esc(x.as)+')':''}</button>`).join(', '):''}</div></div>`;
  b += photosHtml(t);
  $('dlgb').innerHTML = b || '<p class="msg">Ingen data om laget ennå.</p>';
}
function renderDialog(){""")
rep("  body += `<div><b>Kamper i 2026</b>", "  body += photosHtml(t);\n  body += `<div><b>Kamper i 2026</b>")
rep("  const nm = n => { const c = currentTeamFor(n); return c ? `<button type=\"button\" class=\"linkb\" data-team=\"${esc(c)}\">${esc(n)}</button>${key(c)!==key(n)?` <small class=\"msg\">(nå ${esc(c)})</small>`:''}` : esc(n); };",
    "  const nm = n => { const c = currentTeamFor(n); return c ? `<button type=\"button\" class=\"linkb\" data-team=\"${esc(c)}\">${esc(n)}</button>${key(c)!==key(n)?` <small class=\"msg\">(nå ${esc(c)})</small>`:''}` : `<button type=\"button\" class=\"linkb\" data-team=\"${esc(n)}\">${esc(n)}</button>`; };")

# ---------- faner + utvidede fliser ----------
rep('<main class="wrapx"><div class="inner" style="display:flex;flex-direction:column;gap:44px">',
    '<nav class="tabbar wrapx" id="tabbar" aria-label="Kategorier"><div class="inner tabs" id="tabs" role="tablist"></div></nav>\n<main class="wrapx"><div class="inner" style="display:flex;flex-direction:column;gap:44px;padding-top:18px">')
rep(".hofx{display:grid;", """.tabbar{position:sticky;top:0;z-index:15;background:var(--bg);border-bottom:1px solid var(--line);padding-top:env(safe-area-inset-top,0px)}
.tabs{display:flex;gap:6px;overflow-x:auto;padding:10px 0;scrollbar-width:none}.tabs::-webkit-scrollbar{display:none}
.tabs button{flex:none;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:999px;padding:7px 14px;font:600 14px var(--body);white-space:nowrap}
.tabs button[aria-selected=true]{background:var(--pitch);border-color:var(--pitch);color:#fff}
main section[data-tab]:not(.on){display:none}
@keyframes grow{from{transform:scale(.86) translateY(30px);opacity:0}to{transform:none;opacity:1}}
dialog[open]{animation:grow .22s ease-out}
@media(prefers-reduced-motion:reduce){dialog[open]{animation:none}}
.kd{display:grid;gap:12px}.kd .sc{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:center;text-align:center}
.kd .sc b{font:800 44px/1 var(--display)}.kd .sc .t{font:700 18px/1.2 var(--display)}.kd .sc .t small{display:block;font:500 12px var(--body);color:var(--muted)}
.kd table{width:100%}.kd td,.kd th{padding:4px 6px;font-size:13px;text-align:left}.kd tr.me td{background:var(--hl)}
.hofx{display:grid;""")
rep("  const c = e.target.closest && e.target.closest('.card'); if (!c) return;\n  const it = items[+c.dataset.i];\n  if (+c.dataset.i === Math.round(target) && it && it.year) openYear(it.year.y); else go(+c.dataset.i);",
    "  const c = e.target.closest && e.target.closest('.card'); if (!c) return;\n  const it = items[+c.dataset.i];\n  if (+c.dataset.i !== Math.round(target)) go(+c.dataset.i);\n  openItem(it);")
rep("function showDlg(){", r"""function openItem(it){
  if (!it) return;
  if (it.year) return openYear(it.year.y);
  if (it.m) { mode = 'kamp'; openN = it.m.n; return showDlg(); }
  mode = it.night ? 'natt' : 'start'; showDlg();
}
function prevMeetings(a, b){
  if (!a || !b) return [];
  const A = aliasSet(a), B = aliasSet(b), out = [];
  Object.keys(ST.yrs).sort().forEach(y => (ST.yrs[y].m||[]).forEach(m => { const h = key(m.h), w = key(m.a); if ((A.has(h) && B.has(w)) || (A.has(w) && B.has(h))) out.push({y, ...m}); }));
  return out;
}
function renderKamp(){
  const m = M.find(x => x.n === openN), r = res(openN), [h,a] = C.side[openN], st = status(m);
  $('dlgt').textContent = `Kamp ${m.n} · ${m.stage}`;
  $('dlgs').textContent = `${DAYN[m.day]} kl. ${m.t} · Bjørnemyrhallen · ${m.k === 'Jenter' ? 'Jenteklassen' : 'Gutteklassen'} · ${st === 'done' ? 'Ferdigspilt' : st === 'live' ? 'Pågår nå' : st === 'wait' ? 'Venter på resultat' : 'Ikke spilt'}`;
  const side = s => s.team ? `<button type="button" class="linkb" data-team="${esc(s.team)}">${esc(s.team)}</button>${leader[s.team]?`<small>Lagleder: ${splitL(leader[s.team]).map(n => plink(n)).join(' og ')}</small>`:''}` : `${esc(s.label)}${s.prov?`<small>nå: ${esc(s.prov)}</small>`:''}`;
  let b = `<div class="kd"><div class="sc"><div class="t">${side(h)}</div><b>${r ? r.h + '–' + r.a : '–'}</b><div class="t">${side(a)}</div></div>`;
  if (r && r.w && r.h === r.a) b += `<p class="msg" style="margin:0;text-align:center">Avgjort på sudden death: ${esc((r.w==='h'?h:a).team||'')}</p>`;
  if (r && r.g && ((r.g.h||[]).length || (r.g.a||[]).length)) b += `<div><b>Målscorere</b><div class="msg">${esc(h.team||h.label)}: ${gfmt(r.g.h)||'–'}<br>${esc(a.team||a.label)}: ${gfmt(r.g.a)||'–'}</div></div>`;
  if (m.group && C.tab[m.stage]) b += `<div><b>${esc(m.stage)}</b><div class="scroll"><table><tr><th>Lag</th><th>K</th><th>V</th><th>U</th><th>T</th><th>Mål</th><th>P</th></tr>${C.tab[m.stage].map(x => `<tr class="${x.t===h.team||x.t===a.team?'me':''}"><td>${esc(x.t)}</td><td>${x.k}</td><td>${x.v}</td><td>${x.u}</td><td>${x.tp}</td><td>${x.f}–${x.a}</td><td><b>${x.p}</b></td></tr>`).join('')}</table></div></div>`;
  const nxt = !m.group && M.find(x => x.h === 'Vinner ' + m.stage.toLowerCase() || x.a === 'Vinner ' + m.stage.toLowerCase() || x.h.toLowerCase() === ('vinner ' + m.stage).toLowerCase() || x.a.toLowerCase() === ('vinner ' + m.stage).toLowerCase());
  if (nxt) b += `<p class="msg" style="margin:0">Vinneren går videre til ${esc(nxt.stage)} (${nxt.day === '2. juledag' ? 'lør' : 'søn'} ${nxt.t}).</p>`;
  const pm = prevMeetings(h.team, a.team);
  if (pm.length) b += `<div><b>Tidligere møter</b><ul style="margin:4px 0 0;padding-left:18px;font-size:14px">${pm.map(x => `<li><button type="button" class="linkb" data-yr="${x.y}">${x.y}</button> ${esc(x.s||'')}: ${esc(x.h)} ${x.hs!=null?esc(x.hs)+'–'+esc(x.as):'–'} ${esc(x.a)}</li>`).join('')}</ul></div>`;
  b += kampHist(h, a);
  if (0) [h,a].forEach(s => { if (!s.team) return; const th = teamHistory(s.team), ty = teamYears(s.team); if (th.length || ty.length) b += `<div class="msg"><b>${esc(s.team)}</b>: ${th.length?'🏆 '+esc(th.join(', '))+' · ':''}${ty.length?'med '+ty.length+' gang'+(ty.length>1?'er':'')+' før ('+ty.map(x=>x.y).join(', ')+')':'første gang med'}</div>`; });
  if (admin) b += `<div class="btns"><button type="button" class="b2 go" data-kgoals="${m.n}">Målscorere</button></div>`;
  $('dlgb').innerHTML = b + '</div>';
}
function renderStart(){
  const nat = mode === 'natt';
  $('dlgt').textContent = nat ? 'Natt mellom 2. og 3. juledag' : 'Romjulscup 2026';
  $('dlgs').textContent = nat ? '3. juledag starter kl. 11:00' : `Romjulscup nr. ${C.years.filter(y=>!y.off).length+1} · Bjørnemyrhallen · 26.–27. desember`;
  let b = '<div class="kd">';
  if (nat) { const d3 = M.filter(x => x.day === '3. juledag'); b += `<div><b>Program 3. juledag</b><ul style="margin:4px 0 0;padding-left:18px;font-size:14px">${d3.map(x => { const [h,a] = C.side[x.n]; return `<li>${x.t} ${esc(x.stage)}: ${esc(h.team||h.label)} – ${esc(a.team||a.label)}</li>`; }).join('')}</ul></div>`; }
  else {
    b += `<p style="margin:0">${allTeams.filter(x=>x.k==='Gutter').length} guttelag i ${GROUPS.length-1} grupper og ${allTeams.filter(x=>x.k==='Jenter').length} jentelag alle mot alle. 64 kamper à 12 minutter. Avspark lørdag 26. desember kl. 09:00, finaler søndag 27. desember.</p>`;
    b += `<div class="ygrid">${GROUPS.map(([g,ts]) => `<div><small class="msg">${esc(g)}</small><ul>${ts.map(t => `<li><button type="button" class="linkb" data-team="${esc(t)}">${esc(t)}</button></li>`).join('')}</ul></div>`).join('')}</div>`;
    b += `<p class="msg" style="margin:0">Gutteklassen: vinner og nr. 2 i hver gruppe og de fire beste treerne går til 8-delsfinale. Jenteklassen: topp fire til semifinale.</p>`;
  }
  $('dlgb').innerHTML = b + '</div>';
}
function showDlg(){""")
rep("  if (mode === 'goals') return renderGoals();\n  if (mode === 'admins')", "  if (mode === 'goals') return renderGoals();\n  if (mode === 'kamp') return renderKamp();\n  if (mode === 'start' || mode === 'natt') return renderStart();\n  if (mode === 'admins')")
rep("  const ys = e.target.closest('[data-ysave]');", "  const kg = e.target.closest('[data-kgoals]'); if (kg && admin) { openGoals(+kg.dataset.kgoals); return; }\n  const ys = e.target.closest('[data-ysave]');")
rep("/* ---------- oppstart ---------- */", r"""/* ---------- faner ---------- */
const TABS = [];
(function buildTabs(){
  const ids = ['program','tabeller','sluttspill','lag','historikk','halloffame','pameldte'];
  const names = {program:'Kampprogram', tabeller:'Tabeller', sluttspill:'Sluttspill', lag:'Lag', historikk:'Historikk', halloffame:'Hall of Fame', pameldte:'Påmeldte lag'};
  document.querySelectorAll('main section').forEach((sec, i) => { const id = sec.id || ids[i] || 'fane' + i; sec.id = id; sec.dataset.tab = id; TABS.push({id, name: names[id] || (sec.querySelector('h2')||{}).textContent || id}); });
  $('tabs').innerHTML = TABS.map(t => `<button type="button" role="tab" data-tab="${t.id}" aria-selected="false">${esc(t.name)}</button>`).join('');
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { showTab(b.dataset.tab); try { history.replaceState(null, '', '#' + b.dataset.tab); } catch(_) {} } });
})();
function showTab(id, scroll){
  if (!TABS.some(t => t.id === id)) id = TABS[0].id;
  document.querySelectorAll('main section[data-tab]').forEach(s => s.classList.toggle('on', s.dataset.tab === id));
  $('tabs').querySelectorAll('[data-tab]').forEach(b => { const on = b.dataset.tab === id; b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({block:'nearest', inline:'center'}); });
  try { localStorage.setItem('rc-tab', id); } catch(_) {}
  if (scroll !== false) { const top = $('tabbar').getBoundingClientRect().top + scrollY; scrollTo({top, behavior: reduce ? "auto" : "smooth"}); }
}
function tabFromHash(){ const h = location.hash.slice(1); if (TABS.some(t => t.id === h)) { showTab(h); return true; } return false; }
if (!tabFromHash()) { let t = null; try { t = localStorage.getItem('rc-tab'); } catch(_) {} showTab(t || 'program', false); }
window.addEventListener('hashchange', tabFromHash);
const _siv = Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView = function(o){ const sec = this.closest && this.closest('main section[data-tab]'); if (sec && !sec.classList.contains('on')) showTab(sec.dataset.tab, false); return _siv.call(this, o); };
/* ---------- oppstart ---------- */""")

# ---------- klikkbare lagnavn i program, tabeller og sluttspill ----------
rep("  if (s.team) return `<span class=\"${s.team===team?'me ':''}${C.win[m.n]===s.team?'w':''}\">${esc(s.team)}</span>`;",
    "  if (s.team) return `<span class=\"${s.team===team?'me ':''}${C.win[m.n]===s.team?'w':''}\" data-tname=\"${esc(s.team)}\">${esc(s.team)}</span>`;")
rep("<td class=\"l\">${esc(r.t)}</td><td>${r.k}</td><td>${r.v}</td>", "<td class=\"l\"><span data-tname=\"${esc(r.t)}\">${esc(r.t)}</span></td><td>${r.k}</td><td>${r.v}</td>")
rep("<span class=\"${s.team?(w&&w===s.team?'w':''):'ph'}\">${esc(s.team || s.label)}</span>", "<span class=\"${s.team?(w&&w===s.team?'w':''):'ph'}\"${s.team?` data-tname=\"${esc(s.team)}\"`:''}>${esc(s.team || s.label)}</span>")
rep("<td style=\"text-align:left\">${esc(x.t)}</td><td><b>${x.c}</b></td>", "<td style=\"text-align:left\"><span data-tname=\"${esc(x.t)}\">${esc(x.t)}</span></td><td><b>${x.c}</b></td>")
rep(".hofx{display:grid;", "[data-tname]{cursor:pointer;text-decoration:underline;text-decoration-style:dotted;text-underline-offset:3px}\n[data-tname]:hover{text-decoration-style:solid}\n.hofx{display:grid;")
rep("<td class=\"l\">${esc(r.t)}</td><td>${r.g.slice(-1)}</td>", "<td class=\"l\"><span data-tname=\"${esc(r.t)}\">${esc(r.t)}</span></td><td>${r.g.slice(-1)}</td>")
rep("/* ---------- faner ---------- */", "document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('main [data-tname]'); if (!t) return; e.preventDefault(); e.stopPropagation(); openTeam(t.dataset.tname); }, true);\n/* ---------- faner ---------- */")

# --- 6. des: jenteklassen først, fjern påmeldte lag, trykk-hint på fliser ---
rep("$('tables').innerHTML = GROUPS.map(([g]) => {", "$('tables').innerHTML = [...GROUPS.filter(([g]) => g === 'Jenteklassen'), ...GROUPS.filter(([g]) => g !== 'Jenteklassen')].map(([g]) => {")
import re as _re
_m = _re.search(r" <section>\n  <h2>Påmeldte lag</h2>.*?</section>\n", s, _re.S)
assert _m, 'pameldte'
s = s[:_m.start()] + s[_m.end():]
rep("$('gt').innerHTML = tbl(D.gt); $('jt').innerHTML = tbl(D.jt);", "if ($('gt')) $('gt').innerHTML = tbl(D.gt); if ($('jt')) $('jt').innerHTML = tbl(D.jt);")
rep("  let act = '';\n  if (admin) act =", "  let act = '<span class=\"more\">Trykk for mer ›</span>';\n  if (admin) act =")
rep("Avspark lørdag 26. desember kl. 09:00</div></div>`;", "Avspark lørdag 26. desember kl. 09:00</div><div class=\"more\" style=\"margin-top:14px\">Trykk for mer ›</div></div>`;")
rep("med siste runde i gruppe D, E og F</div></div>`;", "med siste runde i gruppe D, E og F</div><div class=\"more\" style=\"margin-top:14px\">Trykk for mer ›</div></div>`;")
rep(".card.start{", ".card{cursor:pointer;transition:box-shadow .2s,filter .15s}.card:hover{filter:brightness(1.05);box-shadow:0 26px 48px -10px rgba(0,0,0,.7),0 0 0 2px rgba(241,196,106,.55)}.card:active{filter:brightness(.94)}.card .more{font-weight:600;font-size:12.5px;opacity:.75;white-space:nowrap}.card:hover .more{opacity:1}\n.card.start{")

open(sys.argv[2], 'w', encoding='utf-8').write(s)
print('ok', len(s))
