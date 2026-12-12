/* ---------- leksikon: lag, personer, fakta, regler, bilder ---------- */
// Data: <script id="leksdata"> (kilde/leksikon.json). yrs/hist/aw/alias/off flettes inn i tilstanden via applySeed (i norm).
const LKD = LK();
const PH = /^(vinner|taper|nr\.?\s|seedet|\d\.\s*plass|beste|nest\s|tredje|fjerde|[a-hx]\d$|toer|treer|best\s|uttrekt|trekning|\?)/i;
const isTeam = n => !!n && !PH.test(String(n).trim());
const L_STAGE_ORDER = s => /finale/i.test(s) && !/semi|kvart|delsfinale|bronse/i.test(s) ? 6 : /bronse/i.test(s) ? 5 : /semi/i.test(s) ? 4 : /kvart/i.test(s) ? 3 : /delsfinale/i.test(s) ? 2 : /mellom/i.test(s) ? 1 : 0;
const RES_RANK = {'Vinner':9,'Finale':8,'Bronse':7,'4. plass':6,'Semifinale':5,'Kvartfinale':4,'8-delsfinale':3,'16-delsfinale':2,'Mellomspill':1,'Gruppespill':0,'Trakk seg':-1};
const PERS_SAME = {'henriklunqvist':'henriklundqvist','martinlunqvist':'martinlundquist','matslundquist':'matsnlundquist'};
const pkey = n => { const k = key(n); return PERS_SAME[k] || k; };
let LKI = null, lkView = 'lag', lkQ = '', lkKat = 'Alle', lkSort = 'az', lkKl = 'Alle', rgYear = null;
function edition(y){ const ys = C.years.filter(x => !x.off).map(x => x.y).concat([2026]).sort((a,b) => a-b); const i = ys.indexOf(+y); return i < 0 ? null : i + 1; }

function lkIndex(){
  if (LKI) return LKI;
  const T = {}, P = {};
  const tget = (name, y) => {
    const id = idOf(name);
    const o = T[id] = T[id] || {id, n:name, ny:-1, names:{}, yrs:{}, k:null, m:[], ti:[], fi:[], br:[], aw:[], fakta:[], bilder:[]};
    if (y != null) { if (y >= o.ny) { o.ny = y; o.n = name; } (o.names[name] = o.names[name] || new Set()).add(y); }
    return o;
  };
  const yget = (o, y, as) => o.yrs[y] = o.yrs[y] || {y:+y, as};
  const pget = name => {
    const k = pkey(name); if (!k) return null;
    const o = P[k] = P[k] || {k, n:name, r:[], aw:[], fakta:[], bilder:[], goals:[], info:null};
    if (name.length > o.n.length && !/\./.test(name)) o.n = name;
    return o;
  };
  Object.keys(ST.yrs).forEach(ys => { const y = +ys, yd = ST.yrs[ys] || {}; if (y >= 2026) return;
    (yd.teams||[]).forEach(x => { if (!x.t) return; const o = tget(x.t, y), e = yget(o, y, x.t); Object.assign(e, {k:x.k, g:x.g, l:x.l, sp:x.sp, res:x.res, note:x.note}); if (x.k) o.k = o.k || x.k;
      if (x.l) String(x.l).split(/\s+og\s+|\s*\/\s*|,\s*/).forEach(nm => { if (nm.trim().length > 2) { const p = pget(nm.trim()); p && p.r.push({y, t:x.t, role:'Lagleder'}); } });
      (x.sp||[]).forEach(nm => { const p = pget(nm); p && p.r.push({y, t:x.t, role:'Spiller'}); });
    });
    (yd.m||[]).forEach(m => { [['h','a','hs','as'],['a','h','as','hs']].forEach(([me, op, gf, ga]) => { if (!isTeam(m[me])) return; const o = tget(m[me], y); yget(o, y, m[me]);
      o.m.push({y, d:m.d, t:m.t, s:m.s, nr:m.nr, k:m.k, opp:m[op], gf:m[gf], ga:m[ga], pen:m.pen, note:m.note}); }); });
  });
  ST.hist.forEach(h => { if (h.y >= 2026) return;
    if (h.w) { const o = tget(h.w, h.y); const e = yget(o, h.y, h.w); e.res = 'Vinner'; o.ti.push(h); o.k = o.k || h.k; }
    if (h.f) { const o = tget(h.f, h.y); const e = yget(o, h.y, h.f); if (!e.res || RES_RANK[e.res] < 8) e.res = 'Finale'; o.fi.push(h); }
    if (h.b) { const o = tget(h.b, h.y); const e = yget(o, h.y, h.b); if (!e.res || RES_RANK[e.res] < 7) e.res = 'Bronse'; o.br.push(h); }
  });
  allTeams.forEach(x => { const o = tget(x.t, 2026), e = yget(o, 2026, x.t); Object.assign(e, {k:x.k, g:x.g, l:leader[x.t], sp:(ST.sq[x.t]||[]).map(p => p.n), cur:true}); o.k = x.k;
    if (leader[x.t]) { const p = pget(leader[x.t]); p && p.r.push({y:2026, t:x.t, role:'Lagleder'}); }
    (ST.sq[x.t]||[]).forEach(pl => { const p = pget(pl.n); if (p) { p.r.push({y:2026, t:x.t, role:'Spiller', pid:pl.id, nr:pl.nr}); if (pl.fact && !p.fact) p.fact = pl.fact; } });
  });
  M.forEach(m => { const r = res(m.n), [h,a] = C.side[m.n]; if (!r || !h.team || !a.team) return;
    [[h,a,'h','a'],[a,h,'a','h']].forEach(([me, op, s, o2]) => { const o = tget(me.team, 2026); o.m.push({y:2026, d:m.day, t:m.t, s:m.stage, nr:m.n, k:m.k, opp:op.team, gf:r[s], ga:r[o2], pen:r.h===r.a&&r.w?(r.w===s?'Vant på sudden death':'Tapte på sudden death'):null, cur:true});
      (r.g && r.g[s] || []).forEach(([n,c]) => { if (/^selvm[aå]l/i.test(n)) return; const p = pget(n); p && p.goals.push({y:2026, t:me.team, c, nr:m.n, opp:op.team}); }); }); });
  ST.aw.forEach(a => { if (a.lag && key(a.lag) === key(a.n)) { tget(a.lag).aw.push(a); return; } const p = pget(a.n); if (p) p.aw.push(a); if (a.lag) tget(a.lag).aw.push(a); });
  (LKD.fakta||[]).forEach(f => { (f.lag||[]).forEach(t => { if (isTeam(t)) tget(t).fakta.push(f); }); (f.pers||[]).forEach(n => { const p = pget(n); p && p.fakta.push(f); }); });
  (LKD.bilder||[]).forEach(b => { (b.lag||[]).forEach(t => tget(t).bilder.push(b)); (b.pers||[]).forEach(n => { const p = pget(n); p && p.bilder.push(b); }); });
  Object.entries(LKD.personer||{}).forEach(([n, i]) => { const p = pget(n); if (p) { p.info = i; p.n = n; } });
  // «M. Lindheim» -> «Markus Lindheim» når det er entydig
  Object.values(P).forEach(p => { const mm = p.n.match(/^([A-ZÆØÅ])\.\s*(?:[A-ZÆØÅ]\.\s*)*(.+)$/); if (!mm) return;
    const last = key(mm[2]), c = Object.values(P).filter(q => q !== p && !/^[A-ZÆØÅ]\./.test(q.n) && q.n[0] === mm[1] && key(q.n).endsWith(last));
    if (c.length === 1) { const q = c[0]; q.r.push(...p.r.map(r => ({...r, as:p.n}))); q.aw.push(...p.aw); q.fakta.push(...p.fakta); q.goals.push(...p.goals); delete P[p.k]; PERS_SAME[p.k] = q.k; } });
  Object.values(T).forEach(o => { o.ylist = Object.values(o.yrs).sort((a,b) => a.y - b.y); o.m.sort((a,b) => a.y - b.y || (a.d||'').localeCompare(b.d||'') || (a.t||'').localeCompare(b.t||'')); o.k = o.k || (o.ylist.find(e => e.k)||{}).k || null; });
  Object.values(P).forEach(p => { const seen = {}; p.r = p.r.filter(r => { const s = r.y+'|'+idOf(r.t); const o = seen[s]; if (o) { if (!o.role.includes(r.role)) o.role = o.role === 'Lagleder' ? 'Lagleder og spiller' : r.role === 'Lagleder' ? 'Lagleder og spiller' : o.role; if (r.pid) { o.pid = r.pid; o.nr = r.nr; } return false; } seen[s] = r = Object.assign(r, {}); return true; }).sort((a,b) => a.y - b.y); p.yset = new Set(p.r.map(r => r.y).concat(p.aw.map(a => a.y))); });
  LKI = {T, P};
  return LKI;
}
const teamRec = name => { const I = lkIndex(); return I.T[idOf(name)] || null; };
const persRec = name => { const I = lkIndex(); return I.P[pkey(name)] || I.P[PERS_SAME[pkey(name)]] || null; };
const tlink = (name, label) => isTeam(name) ? `<button type="button" class="linkb" data-team="${esc(name)}">${esc(label ?? name)}</button>` : esc(label ?? name);
const plink = (name, label) => name ? `<button type="button" class="linkb lp" data-pers="${esc(name)}">${esc(label ?? name)}</button>` : '';
const splitL = l => String(l||'').split(/\s+og\s+|\s*\/\s*|,\s*/).map(x => x.trim()).filter(x => x.length > 2);
const leadLinks = l => splitL(l).map(n => plink(n)).join(' og ');
function rosterHtml(o){
  const R = {};
  o.ylist.filter(e => e.y < 2026 || e.cur).forEach(e => {
    const add = (n, role) => { const p = persRec(n), k = p ? p.k : pkey(n); if (!k) return; const r = R[k] = R[k] || {n: p ? p.n : n, ys:new Set(), l:false, s:false}; r.ys.add(e.y); r[role] = true; };
    splitL(e.l).forEach(n => add(n, 'l')); (e.sp||[]).forEach(n => add(n, 's'));
  });
  const list = Object.values(R).map(r => ({...r, ys:[...r.ys].sort((a,b) => a-b)})).sort((a,b) => b.ys.length - a.ys.length || b.ys[b.ys.length-1] - a.ys[a.ys.length-1] || a.n.localeCompare(b.n,'nb'));
  if (!list.length) return '';
  return `<div><b>Spillere og lagledere gjennom årene</b> <span class="msg">(${list.length})</span><ul class="lkros">${list.map(r => `<li>${plink(r.n)}<small>${r.l ? `<i>${r.s ? 'lagleder og spiller' : 'lagleder'}</i> · ` : ''}${r.ys.join(', ')}</small></li>`).join('')}</ul><p class="msg" style="margin:4px 0 0">Bygger på troppslister og lagledere som er registrert. Mangler noen? Skriv i chatten.</p></div>`;
}
function kampHist(h, a){
  const one = s => {
    if (!s.team) return '';
    const o = teamRec(s.team), past = o ? o.ylist.filter(e => e.y < 2026) : [], pm = o ? o.m.filter(m => !m.cur) : [], w = wdl(pm);
    if (!past.length) return `<div class="kh"><div class="khh">${tlink(s.team)}<small>Første gang med i cupen</small></div></div>`;
    const best = past.reduce((b, e) => (RES_RANK[e.res] ?? -2) > (RES_RANK[b.res] ?? -2) ? e : b, past[0]);
    const sub = [`${past.length} ${past.length === 1 ? 'deltakelse' : 'deltakelser'}`, o.ti.length ? `🏆 ${o.ti.length} ${o.ti.length === 1 ? 'tittel' : 'titler'}` : '', w.n ? `${w.v}-${w.u}-${w.t} i kjente kamper` : '', !o.ti.length && best.res ? `beste: ${best.res.toLowerCase()} ${best.y}` : ''].filter(Boolean).join(' · ');
    return `<div class="kh"><div class="khh">${tlink(s.team)}<small>${esc(sub)}</small></div><div class="khy">${past.slice().reverse().map(e => `<span>${ylink(e.y)}${key(e.as) !== key(s.team) ? `<small>som ${esc(e.as)}</small>` : ''}${e.res ? resBadge(e.res) : '<small class="msg">resultat ukjent</small>'}</span>`).join('')}</div></div>`;
  };
  const x = one(h) + one(a);
  return x ? `<div><b>Tidligere deltakelser</b><div class="khl">${x}</div></div>` : '';
}
const ylink = y => `<button type="button" class="linkb" data-yr="${y}">${y}</button>`;
function linkify(text, lag, pers){
  let s = esc(text || ''); const tok = [];
  const add = (nm, html) => { const e = esc(nm); if (!e || s.indexOf(e) < 0) return; s = s.split(e).join('\u0001' + tok.length + '\u0002'); tok.push(html); };
  [...(lag||[]).map(n => [n, 't']), ...(pers||[]).map(n => [n, 'p'])].sort((a,b) => b[0].length - a[0].length).forEach(([n, t]) => add(n, t === 't' ? tlink(n) : plink(n)));
  return s.replace(/\u0001(\d+)\u0002/g, (_, i) => tok[+i]);
}
const resBadge = r => r ? `<span class="rb r${RES_RANK[r] ?? 0}">${r === 'Vinner' ? '🏆 ' : r === 'Finale' ? '🥈 ' : r === 'Bronse' ? '🥉 ' : ''}${esc(r)}</span>` : '';
const score = m => m.gf != null && m.gf !== '' ? `${m.gf}–${m.ga}` : '–';
function wdl(ms){ let v=0,u=0,t=0,f=0,a=0,n=0; ms.forEach(m => { const g1 = parseInt(m.gf), g2 = parseInt(m.ga); if (!Number.isFinite(g1) || !Number.isFinite(g2)) return; n++; f+=g1; a+=g2; if (g1>g2) v++; else if (g1<g2) t++; else u++; }); return {v,u,t,f,a,n}; }
function figHtml(b){ return `<figure class="lkfig"><button type="button" class="lkimg" data-img="${esc(b.f)}" data-cap="${esc(b.t||'')}"><img loading="lazy" src="${esc(b.f.replace('bilder/','bilder/sm-'))}" alt="${esc(b.t||'')}"></button><figcaption>${b.y?`<b>${b.y}</b> · `:''}${linkify(b.t, b.lag, b.pers)}</figcaption></figure>`; }
function faktaHtml(f, showY){ return `<article class="fk"><div class="fkh">${showY?`<button type="button" class="fy" data-yr="${f.y}">${f.y}</button>`:''}<span class="kat">${esc(f.kat||'')}</span></div><h4>${esc(f.tit||'')}</h4><p>${linkify(f.x, f.lag, f.pers)}</p>${f.src||f.lenke?`<small>${esc(f.src||'')}${f.lenke&&safeUrl(f.lenke)?` · <a href="${esc(f.lenke)}" target="_blank" rel="noopener noreferrer">Lenke ↗</a>`:''}</small>`:''}</article>`; }

/* ----- lagside ----- */
function teamLeksHtml(t){
  const o = teamRec(t); if (!o) return '<p class="msg">Ingen historikk registrert.</p>';
  const yl = o.ylist.filter(e => e.y < 2026 || e.cur), past = o.m.filter(m => !m.cur), w = wdl(o.m);
  const names = Object.entries(o.names).filter(([n]) => n).map(([n, ys]) => ({n, ys:[...ys].sort()})).sort((a,b) => a.ys[0] - b.ys[0]);
  let b = `<div class="lkstats">${[[yl.length, yl.length === 1 ? 'deltakelse' : 'deltakelser'], [o.ti.length, o.ti.length === 1 ? 'tittel' : 'titler'], [o.fi.length, 'tapte finaler'], [o.br.length, 'bronse'], [w.n ? `${w.v}-${w.u}-${w.t}` : '–', 'seier-uavgj.-tap'], [w.n ? `${w.f}–${w.a}` : '–', 'mål']].map(([v,l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
  if (names.length > 1) b += `<p class="msg" style="margin:0">Har spilt som ${names.map(x => `<b>${esc(x.n)}</b> (${x.ys.map(ylink).join(', ')})`).join(', ')}.</p>`;
  if (o.ti.length) b += `<p style="margin:0">🏆 Cupmester ${o.ti.map(h => `${ylink(h.y)}${h.f ? ` (finale mot ${tlink(h.f)}${h.s ? ' ' + esc(h.s) : ''})` : ''}`).join(', ')}</p>`;
  const rows = yl.slice().reverse().map(e => {
    const ms = o.m.filter(m => m.y === e.y), sp = e.sp || [];
    const det = ms.length || sp.length || e.note;
    const inner = (e.note ? `<p class="msg">${esc(e.note)}</p>` : '') + (ms.length ? `<table class="lkm">${ms.map(m => `<tr><td>${esc(m.t||'')}</td><td>${esc(m.s||'')}</td><td>mot ${tlink(m.opp)}</td><td><b>${score(m)}</b>${m.pen ? ` <small>${esc(m.pen)}</small>` : ''}${m.note ? ` <small>${esc(m.note)}</small>` : ''}</td></tr>`).join('')}</table>` : '') + (sp.length ? `<p class="sp"><b>Tropp:</b> ${sp.map(n => plink(n)).join(', ')}</p>` : '');
    const head = `<span class="y">${e.y}</span><span class="nm">${esc(e.as)}${e.g ? ` <small>· ${esc(e.g)}</small>` : ''}</span><span class="ld">${e.l ? 'Lagleder: ' + leadLinks(e.l) : ''}</span>${resBadge(e.res)}`;
    return det ? `<details class="lky"><summary>${head}</summary><div class="lkyb"><div class="btns" style="margin:0 0 6px">${e.y < 2026 ? `<button type="button" class="mini" data-yr="${e.y}">Hele ${e.y} ›</button>` : ''}${e.l ? plink(String(e.l).split(/\s+og\s+|,\s*/)[0], 'Om lagleder ›') : ''}</div>${inner}</div></details>` : `<div class="lky nodet"><div class="sm">${head}</div></div>`;
  }).join('');
  b += `<div><b>År for år</b><div class="lkyl">${rows || '<p class="msg">Ingen år registrert.</p>'}</div></div>`;
  b += rosterHtml(o);
  const aw = o.aw; if (aw.length) b += `<div><b>Kåringer</b><ul class="lkul">${aw.map(a => `<li>${ylink(a.y)} ${esc(a.t)}: ${plink(a.n)}</li>`).join('')}</ul></div>`;
  const fk = uniq(o.fakta); if (fk.length) b += `<div><b>Historier og fakta</b><div class="fkl">${fk.sort((a,b) => a.y - b.y).map(f => faktaHtml(f, true)).join('')}</div></div>`;
  if (o.bilder.length) b += `<div><b>Bilder</b><div class="lkgal">${o.bilder.map(figHtml).join('')}</div></div>`;
  return b;
}
const uniq = arr => [...new Set(arr)];
function renderOldTeam(t){
  const o = teamRec(t), nm = o ? o.n : t, al = aliasNames(nm);
  $('dlgt').textContent = nm;
  $('dlgs').textContent = [o && o.k ? (o.k === 'Jenter' ? 'Jenteklassen' : 'Gutteklassen') : '', o && o.ylist.length ? `Med ${o.ylist.length} ${o.ylist.length === 1 ? 'gang' : 'ganger'} (${o.ylist[0].y}–${o.ylist[o.ylist.length-1].y})` : '', 'Ikke påmeldt i 2026', al.length ? 'Også kjent som ' + al.join(', ') : ''].filter(Boolean).join(' · ');
  $('dlgb').innerHTML = teamLeksHtml(nm) + photosHtml(nm) + suggestBox('aar');
}

/* ----- personside ----- */
let openPers = null;
function renderPerson(){
  const p = persRec(openPers);
  if (!p) { $('dlgt').textContent = openPers; $('dlgs').textContent = ''; $('dlgb').innerHTML = '<p class="msg">Ingen opplysninger registrert.</p>'; return; }
  const yrs = [...p.yset].sort(), roles = uniq(p.r.flatMap(r => r.role.split(' og ')).map(x => x.charAt(0).toUpperCase() + x.slice(1))), teams = uniq(p.r.map(r => r.t));
  $('dlgt').textContent = p.n;
  $('dlgs').textContent = [yrs.length ? `${yrs.length} ${yrs.length === 1 ? 'år' : 'år'} i cupen (${yrs[0]}${yrs.length > 1 ? '–' + yrs[yrs.length-1] : ''})` : '', roles.map((r,i) => i ? r.toLowerCase() : r).join(' og '), teams.length ? teams.length + (teams.length === 1 ? ' lag' : ' lag') : ''].filter(Boolean).join(' · ');
  let b = '';
  if (p.info) b += `<p style="margin:0">${linkify(p.info.x, [], [])}</p>${(p.info.roller||[]).length ? `<div class="tags">${p.info.roller.map(r => `<span>${esc(r)}</span>`).join('')}</div>` : ''}`;
  if (p.fact) b += `<p class="fact">${esc(p.fact)}</p>`;
  if (p.aw.length) b += `<div><b>Kåringer</b><ul class="lkul">${p.aw.sort((a,b) => a.y - b.y).map(a => `<li>🏅 ${ylink(a.y)} ${esc(a.t)}${a.k && a.k !== 'Felles' ? ' (' + (a.k === 'Jenter' ? 'jenter' : 'gutter') + ')' : ''}${a.lag ? ' for ' + tlink(a.lag) : ''}${a.note ? ` <small class="msg">${esc(a.note)}</small>` : ''}</li>`).join('')}</ul></div>`;
  if (p.r.length) b += `<div><b>Lag og roller</b><table class="lkm">${p.r.slice().reverse().map(r => { const tr = teamRec(r.t), e = tr && tr.yrs[r.y]; return `<tr><td>${r.y < 2026 ? ylink(r.y) : r.y}</td><td>${tlink(r.t)}${r.as ? ` <small class="msg">(som ${esc(r.as)})</small>` : ''}</td><td>${esc(r.role)}${r.nr ? ' #' + esc(r.nr) : ''}</td><td>${e ? resBadge(e.res) : ''}</td></tr>`; }).join('')}</table></div>`;
  if (p.goals.length) b += `<div><b>Mål i 2026</b><ul class="lkul">${p.goals.map(g => `<li>${g.c} mot ${tlink(g.opp)} (kamp ${g.nr})</li>`).join('')}</ul></div>`;
  const fk = uniq(p.fakta); if (fk.length) b += `<div><b>Historier</b><div class="fkl">${fk.sort((a,b) => a.y - b.y).map(f => faktaHtml(f, true)).join('')}</div></div>`;
  if (p.bilder.length) b += `<div><b>Bilder</b><div class="lkgal">${p.bilder.map(figHtml).join('')}</div></div>`;
  b += `<p class="msg" style="margin:0">Opplysningene er hentet fra cupens egne lister og innlegg. Er noe feil eller mangler? Skriv i chatten nede til høyre.</p>`;
  $('dlgb').innerHTML = b;
}

/* ----- årsside ----- */
function renderYear(){
  const y = openY, yd = ST.yrs[y] || {}, yr = C.years.find(x => x.y === y) || {}, ed = edition(y);
  $('dlgt').textContent = `Romjulscup ${y}`;
  const ct = countsTxt(y);
  $('dlgs').textContent = yr.off ? 'Ingen cup' : [ed ? `${ed}. utgave` : '', ct, (yd.m||[]).length ? yd.m.length + ' kamper registrert' : ''].filter(Boolean).join(' · ');
  const nav = C.years.map(x => x.y), i = nav.indexOf(y);
  let b = `<div class="ynav">${i > 0 ? `<button type="button" class="mini" data-yr="${nav[i-1]}">‹ ${nav[i-1]}</button>` : '<span></span>'}${i >= 0 && i < nav.length - 1 ? `<button type="button" class="mini" data-yr="${nav[i+1]}">${nav[i+1]} ›</button>` : ''}</div>`;
  if (yr.off) { b += `<p>${esc(yr.off)}</p>`; }
  const fakY = (LKD.fakta||[]).filter(f => f.y === y), bil = (LKD.bilder||[]).filter(x => x.y === y), lagAll = (yd.teams||[]).map(x => x.t), persAll = uniq((LKD.fakta||[]).flatMap(f => f.pers||[]));
  if (yd.ingress) b += `<p class="ingr">${linkify(yd.ingress, lagAll, persAll)}</p>`;
  if (!yr.off) {
    const w = k => { const h = yr[k]; const lab = k === 'Gutter' ? 'Gutteklassen' : 'Jenteklassen';
      return `<div class="wc ${k}"><small>${lab}</small>${h && h.w ? `<b>🏆 ${tlink(h.w)}</b>${h.f ? `<span>Finale mot ${tlink(h.f)}${h.s ? ' · ' + esc(h.s) : ''}</span>` : ''}${h.b ? `<span>🥉 ${tlink(h.b)}</span>` : ''}` : `<b class="unk">Ikke registrert</b>`}${h && h.note ? `<em>${esc(h.note)}</em>` : ''}</div>`; };
    b += `<div class="wcs">${w('Gutter')}${w('Jenter')}</div>`;
    const aw = ST.aw.filter(a => a.y === y);
    if (aw.length) b += `<div><b>Kåringer</b><ul class="lkul">${aw.map(a => `<li>🏅 ${esc(a.t)}${a.k && a.k !== 'Felles' ? ' ' + (a.k === 'Jenter' ? 'jenter' : 'gutter') : ''}: ${plink(a.n)}${a.lag ? ' (' + tlink(a.lag) + ')' : ''}${a.note ? ` <small class="msg">${esc(a.note)}</small>` : ''}</li>`).join('')}</ul></div>`;
  }
  if ((yd.punkter||[]).length) b += `<ul class="pkt">${yd.punkter.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
  else if (yd.note && !yd.ingress) b += `<p class="msg" style="margin:0">${esc(yd.note)}</p>`;
  const facts = [['Format', yd.format], ['Påmelding', yd.pris], ['Premieutdeling og fest', yd.bankett]].filter(x => x[1]);
  if (facts.length) b += `<dl class="ydl">${facts.map(([k,v]) => `<dt>${k}</dt><dd>${linkify(v, lagAll, persAll)}</dd>`).join('')}</dl>`;
  if ((yd.teams||[]).length) {
    const grp = {}; yd.teams.forEach(x => { const g = x.g || (x.k === 'Jenter' ? 'Jenteklassen' : x.k === 'Gutter' ? 'Gutteklassen' : 'Lag'); (grp[g] = grp[g] || []).push(x); });
    const col = yd.grp || {};
    b += `<div><b>Lag og grupper</b><div class="ygrid2">${Object.entries(grp).map(([g, xs]) => `<div class="yg"${col[g] ? ` style="--gc:${esc(col[g])}"` : ''}><h5>${esc(g)}</h5><ul>${xs.map(x => `<li>${tlink(x.t)}${resBadge(x.res && x.res !== 'Gruppespill' ? x.res : '')}${x.l ? `<small>${esc(x.l)}</small>` : ''}</li>`).join('')}</ul></div>`).join('')}</div></div>`;
  }
  if (yd.tab && Object.keys(yd.tab).length) b += `<div><b>Tabeller</b><div class="ygrid2">${Object.entries(yd.tab).map(([g, rows]) => `<div class="yg"><h5>${esc(g)}</h5><table class="lkm">${rows.map((r, j) => `<tr><td>${j+1}</td><td>${tlink(r.t)}</td><td>${esc(r.mal||'')}</td><td>${esc(r.mf||'')}</td><td><b>${esc(r.p ?? '')}</b></td></tr>`).join('')}</table></div>`).join('')}</div></div>`;
  if ((yd.m||[]).length) {
    const days = {}; yd.m.forEach(m => { const d = m.d || 'Kamper'; (days[d] = days[d] || []).push(m); });
    b += `<div><b>Kamper</b>${Object.entries(days).map(([d, ms]) => `<details class="ymd"${Object.keys(days).length === 1 || ms.some(m => L_STAGE_ORDER(m.s||'') >= 4) ? ' open' : ''}><summary>${esc(d)} <small>(${ms.length})</small></summary><div class="scroll"><table class="ytab lkm"><tr><th>Tid</th><th class="l">Hjemme</th><th>Res.</th><th class="l">Borte</th></tr>${ms.map(m => `<tr class="${L_STAGE_ORDER(m.s||'') >= 5 ? 'fin' : ''}"><td>${esc(m.t||'')}${m.nr ? `<br><small class="msg">#${m.nr}</small>` : ''}</td><td class="l">${tlink(m.h)}${m.s ? `<br><small class="msg">${esc(m.s)}</small>` : ''}</td><td><b>${m.hs != null && m.hs !== '' ? esc(m.hs) + '–' + esc(m.as) : '–'}</b>${m.pen ? `<br><small class="msg">${esc(m.pen)}</small>` : ''}</td><td class="l">${tlink(m.a)}${m.note ? `<br><small class="msg">${esc(m.note)}</small>` : ''}</td></tr>`).join('')}</table></div></details>`).join('')}</div>`;
  }
  const rr = ((LKD.regler||{}).rader||[]).filter(r => r.v && r.v[y]);
  if (rr.length) b += `<details class="ymd"><summary>Regler i ${y} <small>(${rr.length})</small></summary><dl class="ydl">${rr.map(r => `<dt>${esc(r.navn)}</dt><dd>${esc(r.v[y])}</dd>`).join('')}</dl>${(LKD.regler.tekst||{})[y] ? `<details class="ymd"><summary>Hele regelteksten for ${y}</summary><div class="rtxt">${rtxt(LKD.regler.tekst[y])}</div></details>` : ''}<button type="button" class="mini" data-gotab="regler" data-ry="${y}">Sammenlign med andre år ›</button></details>`;
  if (fakY.length) b += `<div><b>Historier fra ${y}</b><div class="fkl">${fakY.map(f => faktaHtml(f)).join('')}</div></div>`;
  if (bil.length) b += `<div><b>Bilder</b><div class="lkgal">${bil.map(figHtml).join('')}</div></div>`;
  const fo = [...(yd.foto||[]), ...(yd.fb||[])].filter(x => /^\d{5,25}$/.test(String(x.id||''))).filter((x, j, a) => a.findIndex(q => q.id === x.id) === j);
  if (fo.length) b += `<details class="ymd"><summary>Bilder på Facebook <small>(${fo.length})</small></summary><ul class="lkul">${fo.map(x => `<li><a href="https://www.facebook.com/photo/?fbid=${x.id}" target="_blank" rel="noopener noreferrer">${esc(x.t||'Bilde')} ↗</a></li>`).join('')}</ul></details>`;
  if (yd.src) b += `<p class="msg" style="margin:0">Kilder: ${esc(yd.src)}</p>`;
  if (admin) b += yearEditor(y);
  if (admin && sample) b += `<div class="frm"><b>Fyll på ${y} med AI</b><span class="msg">Lim inn tekst eller bilder (resultatark, lagliste) i AI-importen, så legges deltakere og kamper til dette året.</span><div class="btns"><button type="button" class="b2 ai" data-goimp="${y}">Åpne AI-import for ${y}</button></div></div>`;
  else if (!yr.off) b += suggestBox('aar');
  $('dlgb').innerHTML = b;
}
function rtxt(t){ return String(t||'').split('\n').map(l => l.trim()).filter(Boolean).map(l => /:$/.test(l) && l.length < 70 ? `<h5>${esc(l)}</h5>` : `<p>${esc(l)}</p>`).join(''); }

/* ----- dialog: navigasjon og tilbake ----- */
const navStack = [];
function pushNav(e){ const top = navStack[navStack.length-1]; if (!top || top[0] !== e[0] || top[1] !== e[1]) navStack.push(e); if (navStack.length > 30) navStack.shift(); }
function openTeam(t, pid){ if (!dlg.open) navStack.length = 0; pushNav(['team', t]); mode = 'team'; openT = t; openP = pid || null; showDlg(); try { history.replaceState(null,'','#lag-'+encodeURIComponent(key(t))); } catch(e) {} }
function openYear(y){ if (!dlg.open) navStack.length = 0; pushNav(['year', +y]); mode = 'year'; openY = +y; showDlg(); try { history.replaceState(null,'','#ar-'+y); } catch(e) {} }
function openPerson(n){ if (!dlg.open) navStack.length = 0; pushNav(['person', n]); mode = 'person'; openPers = n; showDlg(); try { history.replaceState(null,'','#person-'+encodeURIComponent(pkey(n))); } catch(e) {} }
function navBack(){ navStack.pop(); const e = navStack.pop(); if (!e) return; if (e[0] === 'team') openTeam(e[1]); else if (e[0] === 'year') openYear(e[1]); else if (e[0] === 'person') openPerson(e[1]); }
function renderDialog(){
  if (mode === 'person') renderPerson();
  else if (mode === 'story') renderStory();
  else {
    renderDialog0();
    if (mode === 'team' && openT && (openT in groupOf)) {
      const box = [...$('dlgb').children].find(d => d.tagName === 'DIV' && d.firstElementChild && d.firstElementChild.tagName === 'B' && d.firstElementChild.textContent === 'Historikk');
      const html = `<details class="ymd lkh" open><summary>Lagets historikk</summary><div class="kd">${teamLeksHtml(openT)}</div></details>`;
      if (box) box.outerHTML = html; else $('dlgb').insertAdjacentHTML('afterbegin', html);
      if (leader[openT]) $('dlgb').insertAdjacentHTML('afterbegin', `<p style="margin:0"><b>Lagleder:</b> ${leadLinks(leader[openT])}</p>`);
    }
  }
  const nb = $('dlgback'); if (nb) nb.hidden = navStack.length < 2 || !['team','year','person'].includes(mode);
}
dlg.addEventListener('close', () => { navStack.length = 0; if (/^#(lag|person)-/.test(location.hash)) try { history.replaceState(null,'',' '); } catch(e) {} });
(function(){ const dh = dlg.querySelector('.dh'); if (dh && !$('dlgback')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'dlgback'; b.className = 'x bk'; b.hidden = true; b.setAttribute('aria-label','Tilbake'); b.textContent = '‹'; b.onclick = navBack; dh.insertBefore(b, dh.firstChild); } })();
function routeHash(){
  const h = location.hash; let x;
  if ((x = h.match(/^#lag-(.+)$/))) { const k = decodeURIComponent(x[1]); const o = Object.values(lkIndex().T).find(t => [...aliasSet(t.n)].includes(k) || key(t.n) === k); if (o) { openTeam(currentTeamFor(o.n) || o.n); return; } }
  if ((x = h.match(/^#person-(.+)$/))) { const k = decodeURIComponent(x[1]); const p = lkIndex().P[k]; if (p) { openPerson(p.n); return; } }
  routeHash0();
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-pers]'); if (t) { e.preventDefault(); openPerson(t.dataset.pers); return; }
  const im = e.target.closest && e.target.closest('[data-img]'); if (im) { e.preventDefault(); lightbox(im.dataset.img, im.dataset.cap); return; }
  const gt = e.target.closest && e.target.closest('[data-gotab]'); if (gt) { e.preventDefault(); if (gt.dataset.ry) rgYear = +gt.dataset.ry; if (dlg.open) dlg.close(); renderRegler(); showTab(gt.dataset.gotab); return; }
  if (e.target.closest && e.target.closest('#dlg')) return;
  const yb = e.target.closest && e.target.closest('main [data-yr]'); if (yb) { e.preventDefault(); openYear(yb.dataset.yr); return; }
  const tb = e.target.closest && e.target.closest('main [data-team]'); if (tb && !tb.closest('#teamgrid')) { e.preventDefault(); openTeam(tb.dataset.team); }
});
function lightbox(src, cap){
  let lb = $('lkbox');
  if (!lb) { lb = document.createElement('dialog'); lb.id = 'lkbox'; lb.className = 'lkbox'; document.body.appendChild(lb); lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.x')) lb.close(); }); }
  lb.innerHTML = `<button type="button" class="x" aria-label="Lukk">✕</button><img src="${esc(src)}" alt="${esc(cap||'')}"><p>${esc(cap||'')}</p>`;
  try { lb.showModal(); } catch(e) { lb.setAttribute('open',''); }
}

/* ----- tidslinjekort for år ----- */
function yearCard(y, i){
  const ed = edition(y.y), yd = ST.yrs[y.y] || {};
  if (y.off) return `<div class="card yr off" data-i="${i}"><div class="ct"><span class="big">${y.y}</span></div><div class="wn"><div><b>Ingen cup</b><i>${esc(String(y.off).split(/[.(]/)[0])}</i></div></div><div class="st"><span>Covid</span><span class="more">Trykk for mer ›</span></div></div>`;
  const one = k => { const h = y[k]; const lab = k === 'Gutter' ? 'Gutter' : 'Jenter';
    return `<div class="w1"><small>${lab}</small>${h && h.w ? `<b>🏆 ${esc(h.w)}</b>` : `<b class="unk">ukjent</b>`}</div>`; };
  const pk = (yd.punkter||[]).filter(p => !/^vinner/i.test(p)).slice(0, 3);
  return `<div class="card yr" data-i="${i}"><div class="ct"><span class="big">${y.y}</span><span class="n">${ed ? ed + '. utgave' : ''}</span></div><div class="wn">${one('Gutter')}${one('Jenter')}</div>${pk.length ? `<ul class="pk">${pk.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : `<p class="pk0">${esc(yd.note || countsTxt(y.y) || '')}</p>`}<div class="st"><span>${esc(countsTxt(y.y))}</span><span class="more">Trykk for mer ›</span></div></div>`;
}

/* ----- historiekort i tidslinjen ----- */
const STORY_SEED = Math.floor(Math.random() * 1e6);
function storyPick(arr, n){ const a = arr.slice(); let x = STORY_SEED; for (let i = a.length - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
function buildItems(){
  buildItems0();
  const F = (LKD.fakta||[]).filter(f => f.x && f.tit && !/^(Rekord|Påmelding|Media)$/.test(f.kat||'') || /Anekdote|Bankett|Kiosk|Podkast/.test(f.kat||''));
  const used = new Set(), out = [];
  let mc = 0;
  items.forEach(it => {
    out.push(it);
    if (it.year && !it.year.off) { const c = storyPick(F.filter(f => f.y === it.year.y && !used.has(f.id)), 1)[0]; if (c) { used.add(c.id); out.push({story:c}); } }
    if (it.m && ++mc % 9 === 0) { const c = storyPick(F.filter(f => !used.has(f.id)), 1)[0]; if (c) { used.add(c.id); out.push({story:c}); } }
  });
  items = out;
}
function cardHtml(it, i){
  if (!it.story) return cardHtml0(it, i);
  const f = it.story;
  return `<div class="card story" data-i="${i}"><div class="ct"><span class="sy">${f.y}</span><span class="kat">${esc(f.kat||'Historie')}</span></div><h4>${esc(f.tit)}</h4><p>${esc(f.x)}</p><div class="st"><span>Historie fra ${f.y}</span><span class="more">Les mer ›</span></div></div>`;
}
let openStory = null;
function openItem(it){ if (it && it.story) { if (!dlg.open) navStack.length = 0; mode = 'story'; openStory = it.story; showDlg(); return; } openItem0(it); }
function renderStory(){
  const f = openStory; if (!f) return;
  $('dlgt').textContent = f.tit; $('dlgs').textContent = `Historie fra Romjulscup ${f.y}` + (f.kat ? ' · ' + f.kat : '');
  const more = storyPick((LKD.fakta||[]).filter(x => x.y === f.y && x.id !== f.id), 3);
  $('dlgb').innerHTML = `<div class="fkl">${faktaHtml(f)}</div><div class="btns"><button type="button" class="b2 go" data-yr="${f.y}">Alt om ${f.y} ›</button></div>${more.length ? `<div><b>Mer fra ${f.y}</b><div class="fkl">${more.map(x => faktaHtml(x)).join('')}</div></div>` : ''}`;
}

/* ----- Leksikon-fanen ----- */
const LKV = [['lag','Lag'],['personer','Personer'],['fakta','Historier'],['bilder','Bilder'],['ukjent','Vet du noe?']];
function renderLeks(){
  const body = $('lk-body'); if (!body) return;
  const I = lkIndex(), T = Object.values(I.T).filter(o => o.ylist.length || o.ti.length), P = Object.values(I.P);
  $('lk-sub').innerHTML = LKV.map(([id, n]) => `<button type="button" role="tab" data-lkv="${id}" aria-selected="${lkView === id && !lkQ}">${n}${id === 'lag' ? ` <small>${T.length}</small>` : id === 'personer' ? ` <small>${P.length}</small>` : id === 'fakta' ? ` <small>${(LKD.fakta||[]).length}</small>` : ''}</button>`).join('');
  const q = key(lkQ);
  if (q.length >= 2) {
    const tm = T.filter(o => Object.keys(o.names).some(n => key(n).includes(q)) || [...aliasSet(o.n)].some(k => k.includes(q))).slice(0, 40);
    const pm = P.filter(p => key(p.n).includes(q)).slice(0, 40);
    const ym = C.years.filter(y => String(y.y).includes(lkQ.trim()));
    const fm = (LKD.fakta||[]).filter(f => key(f.tit + ' ' + f.x).includes(q)).slice(0, 30);
    body.innerHTML = (ym.length ? `<h3 class="lkh3">År</h3><div class="lkchips">${ym.map(y => `<button type="button" class="lkc" data-yr="${y.y}">${y.y}</button>`).join('')}</div>` : '') +
      (tm.length ? `<h3 class="lkh3">Lag <small>${tm.length}</small></h3><div class="lkgrid">${tm.map(teamCard).join('')}</div>` : '') +
      (pm.length ? `<h3 class="lkh3">Personer <small>${pm.length}</small></h3><div class="lkpl">${pm.map(persRow).join('')}</div>` : '') +
      (fm.length ? `<h3 class="lkh3">Historier <small>${fm.length}</small></h3><div class="fkl">${fm.map(f => faktaHtml(f, true)).join('')}</div>` : '') ||
      `<p class="msg">Fant ingenting for «${esc(lkQ)}». Prøv et annet ord, eller skriv i chatten hvis noe mangler.</p>`;
    return;
  }
  if (lkView === 'lag') {
    const L = T.filter(o => lkKl === 'Alle' || o.k === lkKl);
    const so = {az:(a,b) => a.n.localeCompare(b.n,'nb'), ar:(a,b) => b.ylist.length - a.ylist.length || a.n.localeCompare(b.n,'nb'), ti:(a,b) => b.ti.length - a.ti.length || b.fi.length - a.fi.length || b.ylist.length - a.ylist.length, ny:(a,b) => b.ny - a.ny || a.n.localeCompare(b.n,'nb')}[lkSort];
    body.innerHTML = `<div class="lkbar"><div class="seg">${['Alle','Gutter','Jenter'].map(k => `<button type="button" data-lkkl="${k}" aria-pressed="${lkKl===k}">${k === 'Gutter' ? 'Gutteklassen' : k === 'Jenter' ? 'Jenteklassen' : 'Alle'}</button>`).join('')}</div><label class="srt">Sorter <select id="lk-sort">${[['az','A–Å'],['ar','Flest år'],['ti','Flest titler'],['ny','Nyeste']].map(([v,n]) => `<option value="${v}"${lkSort===v?' selected':''}>${n}</option>`).join('')}</select></label></div><div class="lkgrid">${L.sort(so).map(teamCard).join('')}</div>`;
  } else if (lkView === 'personer') {
    const ps = P.slice().sort((a,b) => b.yset.size - a.yset.size || b.aw.length - a.aw.length || a.n.localeCompare(b.n,'nb'));
    const top = ps.filter(p => p.aw.length || p.info).sort((a,b) => (b.info?1:0) - (a.info?1:0) || b.aw.length - a.aw.length || a.n.localeCompare(b.n,'nb'));
    const az = P.slice().sort((a,b) => a.n.localeCompare(b.n,'nb')), grp = {};
    az.forEach(p => { const l = (p.n[0]||'#').toUpperCase(); (grp[l] = grp[l] || []).push(p); });
    body.innerHTML = `<h3 class="lkh3">Kjente fjes</h3><div class="lkpl">${top.map(persRow).join('')}</div><h3 class="lkh3">Alle personer A–Å <small>${P.length}</small></h3><p class="msg">Lagledere, spillere i kjente tropper og alle som er kåret. Trykk på et navn for å se lag og år.</p><div class="az">${Object.entries(grp).map(([l, xs]) => `<div><h5>${esc(l)}</h5>${xs.map(p => `<button type="button" class="linkb lp" data-pers="${esc(p.n)}">${esc(p.n)}</button>`).join('')}</div>`).join('')}</div>`;
  } else if (lkView === 'fakta') {
    const kats = ['Alle', ...uniq((LKD.fakta||[]).map(f => f.kat).filter(Boolean)).sort((a,b) => a.localeCompare(b,'nb'))];
    const fs = (LKD.fakta||[]).filter(f => lkKat === 'Alle' || f.kat === lkKat), byY = {};
    fs.forEach(f => (byY[f.y] = byY[f.y] || []).push(f));
    body.innerHTML = `<div class="lkchips">${kats.map(k => `<button type="button" class="lkc" data-lkkat="${esc(k)}" aria-pressed="${lkKat===k}">${esc(k)}</button>`).join('')}</div>${Object.keys(byY).sort((a,b) => b - a).map(y => `<h3 class="lkh3"><button type="button" class="linkb" data-yr="${y}">${y}</button> <small>${byY[y].length}</small></h3><div class="fkl">${byY[y].map(f => faktaHtml(f)).join('')}</div>`).join('')}`;
  } else if (lkView === 'bilder') {
    body.innerHTML = `<div class="lkgal big">${(LKD.bilder||[]).slice().sort((a,b) => a.y - b.y).map(figHtml).join('')}</div><p class="msg">Har du bilder fra cupen? Send dem til arrangøren, så kommer de med her.</p>`;
  } else {
    const us = LKD.usikre || [];
    body.innerHTML = `<p class="lead">Leksikonet har hull. Vet du svaret på noe av dette, skriv i chatten nede til høyre. Alt fra 2013 og 2014 er ekstra etterlyst.</p><div class="btns" style="margin-bottom:12px"><button type="button" class="b2 go" data-openchat>Skriv i chatten</button></div><div class="fkl">${us.map(u => `<article class="fk q"><h4>${esc(u.tema)}</h4><p>${esc(u.tekst)}</p></article>`).join('')}</div>`;
  }
}
function teamCard(o){
  const al = aliasNames(o.n).filter(n => key(n) !== key(o.n)).slice(0, 3), ys = o.ylist.map(e => e.y);
  const best = o.ylist.reduce((b, e) => RES_RANK[e.res] > (RES_RANK[b] ?? -2) ? e.res : b, null);
  return `<button type="button" class="lkt ${o.k||''}" data-team="${esc(currentTeamFor(o.n) || o.n)}"><b>${esc(o.n)}</b><span>${ys.length ? `${ys.length} ${ys.length === 1 ? 'år' : 'år'} · ${ys[0]}${ys.length > 1 ? '–' + ys[ys.length-1] : ''}` : ''}${ys.includes(2026) ? ' · <i>med i 2026</i>' : ''}</span>${o.ti.length ? `<em>${'🏆'.repeat(Math.min(o.ti.length, 5))} ${o.ti.map(h => h.y).join(', ')}</em>` : best && RES_RANK[best] >= 4 ? `<em class="b">Beste: ${esc(best)}</em>` : ''}${al.length ? `<small>Også: ${esc(al.join(', '))}</small>` : ''}</button>`;
}
function persRow(p){
  const ys = [...p.yset].sort(), ts = uniq(p.r.map(r => r.t)).slice(0, 3);
  return `<button type="button" class="lkp" data-pers="${esc(p.n)}"><b>${esc(p.n)}</b><span>${[ys.length ? ys.length + ' år' + (ys.length ? ` (${ys.join(', ')})` : '') : '', ts.join(', ')].filter(Boolean).join(' · ')}</span>${p.aw.length ? `<em>🏅 ${esc(p.aw.map(a => a.t + ' ' + a.y).join(', '))}</em>` : p.info && (p.info.roller||[]).length ? `<em>${esc(p.info.roller.slice(0,3).join(' · '))}</em>` : ''}</button>`;
}
(function initLeks(){
  const q = $('lk-q'); if (!q) return;
  let tmo = 0; q.addEventListener('input', () => { clearTimeout(tmo); tmo = setTimeout(() => { lkQ = q.value; renderLeks(); }, 120); });
  $('lk-sub').addEventListener('click', e => { const b = e.target.closest('[data-lkv]'); if (!b) return; lkView = b.dataset.lkv; lkQ = ''; q.value = ''; renderLeks(); });
  $('lk-body').addEventListener('click', e => {
    const k = e.target.closest('[data-lkkl]'); if (k) { lkKl = k.dataset.lkkl; renderLeks(); return; }
    const c = e.target.closest('[data-lkkat]'); if (c) { lkKat = c.dataset.lkkat; renderLeks(); return; }
    if (e.target.closest('[data-openchat]')) { const f = $('chatfab'); if (f) f.click(); return; }
  });
  $('lk-body').addEventListener('change', e => { if (e.target.id === 'lk-sort') { lkSort = e.target.value; renderLeks(); } });
})();

/* ----- Regler-fanen ----- */
function renderRegler(){
  const el = $('rg-body'); if (!el) return;
  const R = (LKD.regler||{}).rader || [];
  const ys = uniq(R.flatMap(r => Object.keys(r.v||{}))).map(Number).sort((a,b) => a - b);
  if (!ys.length) { el.innerHTML = '<p class="msg">Ingen regler registrert.</p>'; return; }
  const sel = rgYear && ys.includes(rgYear) ? rgYear : ys[ys.length-1];
  const cur = r => { let v = null, from = null; ys.filter(y => y <= sel).forEach(y => { if (r.v[y]) { v = r.v[y]; from = y; } }); return [v, from]; };
  let h = `<div class="lkchips rgy">${ys.map(y => `<button type="button" class="lkc" data-rgy="${y}" aria-pressed="${y===sel}">${y}</button>`).join('')}</div>`;
  h += `<div class="rgl">${R.map(r => { const [v, from] = cur(r); if (!v) return ''; const ch = r.v[sel] && prevVal(r, ys, sel) && norm2(prevVal(r, ys, sel)) !== norm2(r.v[sel]); return `<div class="rgr${ch ? ' ch' : ''}"><span>${esc(r.navn)}</span><b>${esc(v)}${from !== sel ? ` <small>(sist kjent ${from})</small>` : ''}${ch ? ' <i>endret</i>' : ''}</b>${r.info ? `<small class="msg">${esc(r.info)}</small>` : ''}</div>`; }).join('')}</div>`;
  h += `<h3 class="lkh3">Alle år side om side</h3><p class="msg">Gul rute = endret fra året før. Tom rute = ikke kjent.</p><div class="scroll rgwrap"><table class="rgt"><thead><tr><th>Regel</th>${ys.map(y => `<th><button type="button" class="linkb" data-rgy="${y}">${y}</button></th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr><th>${esc(r.navn)}</th>${ys.map(y => { const v = r.v[y], p = prevVal(r, ys, y), ch = v && p && norm2(p) !== norm2(v); return `<td class="${ch ? 'ch' : ''}${y === sel ? ' sel' : ''}">${v ? esc(v) : '<span class="e">·</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
  const tx = (LKD.regler||{}).tekst || {};
  Object.keys(tx).sort().forEach(y => { h += `<details class="ymd"><summary>Hele regelteksten ${esc(y)}</summary><div class="rtxt">${rtxt(tx[y])}</div></details>`; });
  el.innerHTML = h;
}
const norm2 = s => String(s||'').toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-zæøå0-9]/g,'');
function prevVal(r, ys, y){ let p = null; ys.filter(x => x < y).forEach(x => { if (r.v[x]) p = r.v[x]; }); return p; }
(function(){ const el = $('rg-body'); if (el) el.addEventListener('click', e => { const b = e.target.closest('[data-rgy]'); if (b) { rgYear = +b.dataset.rgy; renderRegler(); } }); })();

/* ----- Hall of Fame: flere lister ----- */
function renderHof(){
  renderHof0();
  const I = lkIndex(), T = Object.values(I.T), P = Object.values(I.P);
  const li = (rows, val, sub, link) => { let last = null, rk = 0; return rows.slice(0, 10).map((x, i) => { if (val(x) !== last) { rk = i + 1; last = val(x); } return `<li><span class="rk">${rk}</span><span><b>${link(x)}</b><small>${esc(sub(x))}</small></span><span class="v">${val(x)}</span></li>`; }).join('') || '<li><span></span><span class="msg">Ingen data ennå</span><span></span></li>'; };
  const fin = T.filter(o => o.ti.length + o.fi.length > 0).sort((a,b) => (b.ti.length + b.fi.length) - (a.ti.length + a.fi.length) || b.ti.length - a.ti.length);
  const ppl = P.filter(p => p.yset.size > 1).sort((a,b) => b.yset.size - a.yset.size || a.n.localeCompare(b.n,'nb'));
  const goals = T.map(o => ({o, w:wdl(o.m)})).filter(x => x.w.n >= 3).sort((a,b) => b.w.f - a.w.f);
  $('hofx').insertAdjacentHTML('beforeend',
    `<div class="g"><h3>Flest finaler</h3><ol>${li(fin, o => o.ti.length + o.fi.length, o => `${o.ti.length} vunnet, ${o.fi.length} tapt`, o => `<button type="button" class="linkb" data-hteam="${esc(currentTeamFor(o.n) || o.n)}">${esc(o.n)}</button>`)}</ol></div>` +
    `<div class="g"><h3>Flest mål scoret</h3><ol>${li(goals, x => x.w.f, x => `${x.w.n} kamper registrert, ${x.w.a} sluppet inn`, x => `<button type="button" class="linkb" data-hteam="${esc(currentTeamFor(x.o.n) || x.o.n)}">${esc(x.o.n)}</button>`)}</ol></div>` +
    `<div class="g"><h3>Personer med flest år</h3><ol>${li(ppl, p => p.yset.size, p => [...p.yset].sort().join(', '), p => `<button type="button" class="linkb" data-pers="${esc(p.n)}">${esc(p.n)}</button>`)}</ol></div>` +
    `<div class="g wide"><h3>Alle kåringer</h3><ul class="lkul">${ST.aw.slice().sort((a,b) => b.y - a.y).map(a => `<li>${ylink(a.y)} ${esc(a.t)}${a.k && a.k !== 'Felles' ? ' ' + (a.k === 'Jenter' ? 'jenter' : 'gutter') : ''}: ${plink(a.n)}</li>`).join('')}</ul></div>`);
}

/* ----- oppdatering ----- */
function refresh(rebuild){ LKI = null; refresh0(rebuild); renderLeks(); renderRegler(); }
