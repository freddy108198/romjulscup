/* ---------- chatwidget (nettversjon) ---------- */
const CH = {open:false, tab:'chat', myId:null, myDoc:null, unsubMe:null, unsubAll:null, threads:[], openThread:null, ai:[], aiKey:null, aiBusy:false, pending:null};
try { CH.myId = localStorage.getItem('rc-chat-id'); } catch(e) {}
function chatNewId(){ const a = new Uint8Array(16); crypto.getRandomValues(a); return Array.from(a, b => b.toString(16).padStart(2,'0')).join(''); }
const fmtT = ts => { try { return new Date(ts).toLocaleString('nb-NO',{timeZone:'Europe/Oslo',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}); } catch(e) { return ''; } };
function chatMount(){
  if ($('chatfab')) return;
  const b = document.createElement('button'); b.type = 'button'; b.id = 'chatfab'; b.className = 'chatfab'; b.setAttribute('aria-label','Åpne chat'); b.innerHTML = '<span aria-hidden="true">💬</span><i id="chatbadge" hidden></i>';
  const p = document.createElement('div'); p.id = 'chatpanel'; p.className = 'chatpanel'; p.hidden = true; p.setAttribute('role','dialog'); p.setAttribute('aria-label','Chat');
  p.innerHTML = '<div class="chh"><b id="chtitle">Skriv til arrangøren</b><button type="button" class="x" id="chx" aria-label="Lukk chat">✕</button></div><div class="chtabs" id="chtabs" hidden></div><div class="chbody" id="chbody"></div><div class="chfoot" id="chfoot"></div>';
  document.body.append(b, p);
  b.onclick = () => { CH.open = !CH.open; p.hidden = !CH.open; if (CH.open) { chatRender(); setTimeout(() => { const t = $('chin'); if (t) t.focus(); }, 50); } };
  $('chx').onclick = () => { CH.open = false; p.hidden = true; };
  p.addEventListener('click', chatClick);
  p.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'chin') { e.preventDefault(); chatSend(); } });
  chatWatchMe();
}
function chatWatchMe(){
  if (!CH.myId || !web) return;
  const F = web.F; CH.unsubMe && CH.unsubMe();
  CH.unsubMe = F.onSnapshot(F.doc(web.fs, 'innboks', CH.myId), s => { CH.myDoc = s.exists() ? s.data() : null; chatBadge(); if (CH.open) chatRender(); }, () => {});
}
function chatAdmin(on){
  const F = web.F;
  if (CH.unsubAll) { CH.unsubAll(); CH.unsubAll = null; }
  if (on) {
    CH.unsubAll = F.onSnapshot(F.collection(web.fs, 'innboks'), s => { CH.threads = s.docs.map(d => ({id:d.id, ...d.data()})).sort((a,b) => (b.upd||'').localeCompare(a.upd||'')); chatBadge(); if (CH.open) chatRender(); }, () => {});
    devLoad();
    F.getDoc(F.doc(web.fs, 'cfg', 'ai')).then(s => { CH.aiKey = s.exists() ? (s.data().key || null) : null; if (CH.open) chatRender(); }).catch(() => {});
  } else { CH.threads = []; CH.aiKey = null; if (CH.tab !== 'chat') CH.tab = 'chat'; }
  if (CH.open) chatRender(); chatBadge();
}
function chatBadge(){
  const n = canAdmin ? CH.threads.filter(t => t.ulest).length : (CH.myDoc && CH.myDoc.nyttSvar ? 1 : 0);
  const el = $('chatbadge'); if (el) { el.hidden = !n; el.textContent = n; }
}
function msgsHtml(msgs, me){
  return (msgs||[]).map(m => `<div class="cm ${m.fra===me?'me':''}"><div>${esc(m.t)}</div><small>${m.fra==='admin'?'Arrangør':esc(m.navn||'Gjest')} · ${esc(fmtT(m.ts))}</small></div>`).join('');
}
function chatRender(){
  const body = $('chbody'), foot = $('chfoot'), tabs = $('chtabs');
  tabs.hidden = !canAdmin;
  if (canAdmin) {
    const un = CH.threads.filter(t => t.ulest).length;
    tabs.innerHTML = `<button type="button" data-cht="inn" aria-pressed="${CH.tab==='inn'}">Innboks${un?` (${un})`:''}</button><button type="button" data-cht="ai" aria-pressed="${CH.tab==='ai'}">Be om endring</button>`;
    if (CH.tab === 'chat') CH.tab = 'inn';
  }
  $('chtitle').textContent = !canAdmin ? 'Skriv til arrangøren' : CH.tab === 'ai' ? 'Be AI om endringer' : 'Meldinger fra publikum';
  if (!canAdmin) {
    const d = CH.myDoc;
    body.innerHTML = `<p class="msg">Har du rettelser, resultater, bilder eller info om tidligere år? Skriv her, så svarer arrangøren i denne chatten.</p>${d ? msgsHtml(d.msgs, 'gjest') : ''}`;
    foot.innerHTML = `${d && d.navn ? '' : '<input id="chname" placeholder="Navnet ditt (valgfritt)" maxlength="60" autocomplete="name">'}<div class="chrow"><textarea id="chin" rows="2" maxlength="2000" placeholder="Skriv en melding …"></textarea><button type="button" class="b2 go" data-chsend>Send</button></div><span class="msg" id="chmsg"></span>`;
    if (d && d.nyttSvar) web.F.updateDoc(web.F.doc(web.fs, 'innboks', CH.myId), {nyttSvar:false}).catch(() => {});
  } else if (CH.tab === 'inn') {
    const t = CH.threads.find(x => x.id === CH.openThread);
    if (!t) {
      body.innerHTML = CH.threads.length ? CH.threads.map(x => { const last = (x.msgs||[])[x.msgs.length-1] || {}; return `<button type="button" class="cth${x.ulest?' un':''}" data-chopen="${esc(x.id)}"><b>${esc(x.navn||'Gjest')}</b><span>${esc((last.t||'').slice(0,90))}</span><small>${esc(fmtT(x.upd))}${x.ferdig?' · ferdig':''}</small></button>`; }).join('') : '<p class="msg">Ingen meldinger ennå. Når noen skriver i chatten, dukker det opp her.</p>';
      foot.innerHTML = '';
    } else {
      body.innerHTML = `<button type="button" class="linkb" data-chback>‹ Alle meldinger</button><div class="msg" style="margin:4px 0 8px"><b>${esc(t.navn||'Gjest')}</b></div>${msgsHtml(t.msgs, 'admin')}`;
      foot.innerHTML = `<div class="chrow"><textarea id="chin" rows="2" maxlength="2000" placeholder="Svar til ${esc(t.navn||'gjesten')} …"></textarea><button type="button" class="b2 go" data-chsend>Svar</button></div><div class="btns"><button type="button" class="b2 ai" data-chtoai>Bruk i «Be om endring»</button><button type="button" class="b2" data-chdone>${t.ferdig?'Åpne igjen':'Merk som ferdig'}</button></div><span class="msg" id="chmsg"></span>`;
      if (t.ulest) web.F.updateDoc(web.F.doc(web.fs, 'innboks', t.id), {ulest:false}).catch(() => {});
    }
  } else {
    if (!CH.aiKey) {
      body.innerHTML = `<p class="msg">AI-endringer trenger en API-nøkkel fra Anthropic. ${isSuper ? 'Lag en på console.anthropic.com (API Keys) og lim den inn her. Den lagres i databasen og kan bare leses av admins.' : 'Be eieren av siden legge inn en nøkkel.'}</p>`;
      foot.innerHTML = isSuper ? `<div class="chrow"><input id="chkey" type="password" placeholder="sk-ant-…" autocomplete="off"><button type="button" class="b2 go" data-chkey>Lagre nøkkel</button></div><span class="msg" id="chmsg"></span>` : '';
    } else {
      body.innerHTML = `<p class="msg">Skriv hva som skal endres, f.eks. «Vinner gutter 2018 var Guttastemning, finale 3-2 mot Lokomotiv Kalinka» eller «Kamp 12 endte 2-1». Du ser endringene før noe lagres.</p>` + CH.ai.map(m => m.role === 'user' ? `<div class="cm me"><div>${esc(m.text)}</div></div>` : `<div class="cm"><div>${esc(m.text)}</div>${m.ops && m.ops.length ? `<ul class="chops">${m.ops.map(o => `<li><code>${esc(o.sti.join(' › '))}</code> ${o.slett ? '<b>slettes</b>' : '= ' + esc(o.verdi_json.slice(0,160))}</li>`).join('')}</ul>${m.applied ? '<small>Brukt og publisert ✓</small>' : m.ok === false ? '<small>Forkastet</small>' : `<div class="btns"><button type="button" class="b2 go" data-chapply="${m.id}">Bruk og publiser</button><button type="button" class="b2" data-chreject="${m.id}">Forkast</button></div>`}` : ''}${m.dev === 'sendt' ? '<small>Sendt videre til utvikleren (Claude). Status vises under.</small>' : m.dev === 'feil' ? '<small>Klarte ikke å sende videre.</small>' : m.role === 'assistant' && !(m.ops||[]).length && m.text ? `<button type="button" class="linkb" data-chdev="${m.id}" style="font-size:12px">Send til utvikleren</button>` : ''}</div>`).join('') + (CH.aiBusy ? '<p class="msg">Tenker …</p>' : '') + ((CH.dev||[]).length ? `<div class="msg" style="margin-top:8px"><b>Ønsker sendt til utvikleren</b>${CH.dev.slice(0,8).map(d => `<div class="cth"><span>${esc((d.sammendrag||d.tekst||'').slice(0,140))}</span><small>${esc(fmtT(d.ts))} · ${d.status==='ferdig'?'✓ ferdig':d.status==='jobber'?'under arbeid':d.status==='avvist'?'ikke gjort':'venter'}${d.svar?' · '+esc(d.svar):''}</small></div>`).join('')}</div>` : '');
      foot.innerHTML = `<div class="chrow"><textarea id="chin" rows="2" placeholder="Hva skal endres?">${esc(CH.pending||'')}</textarea><button type="button" class="b2 go" data-chsend ${CH.aiBusy?'disabled':''}>Send</button></div><span class="msg" id="chmsg"></span>${isSuper ? '<button type="button" class="linkb" data-chkeydel style="font-size:12px">Fjern API-nøkkel</button>' : ''}`;
      CH.pending = null;
    }
  }
  body.scrollTop = body.scrollHeight;
}
async function chatClick(e){
  const F = web && web.F; if (!F) return;
  const tb = e.target.closest('[data-cht]'); if (tb) { CH.tab = tb.dataset.cht; CH.openThread = null; chatRender(); return; }
  const op = e.target.closest('[data-chopen]'); if (op) { CH.openThread = op.dataset.chopen; chatRender(); return; }
  if (e.target.closest('[data-chback]')) { CH.openThread = null; chatRender(); return; }
  if (e.target.closest('[data-chsend]')) { chatSend(); return; }
  if (e.target.closest('[data-chdone]')) { const t = CH.threads.find(x => x.id === CH.openThread); if (t) F.updateDoc(F.doc(web.fs,'innboks',t.id), {ferdig: !t.ferdig}).catch(() => {}); return; }
  if (e.target.closest('[data-chtoai]')) { const t = CH.threads.find(x => x.id === CH.openThread); const g = (t.msgs||[]).filter(m => m.fra === 'gjest').map(m => m.t).join('\n'); CH.tab = 'ai'; CH.pending = `Fra ${t.navn||'en gjest'}: ${g}`; chatRender(); return; }
  if (e.target.closest('[data-chkey]')) { const k = $('chkey').value.trim(); if (!/^sk-ant-/.test(k)) { $('chmsg').textContent = 'Nøkkelen skal starte med sk-ant-'; return; } try { await F.setDoc(F.doc(web.fs,'cfg','ai'), {key:k, by:(web.user.email||'').toLowerCase(), at:new Date().toISOString()}); CH.aiKey = k; chatRender(); } catch(err) { $('chmsg').textContent = 'Klarte ikke å lagre nøkkelen.'; } return; }
  if (e.target.closest('[data-chkeydel]')) { try { await F.deleteDoc(F.doc(web.fs,'cfg','ai')); CH.aiKey = null; chatRender(); } catch(err) {} return; }
  const dv = e.target.closest('[data-chdev]'); if (dv) { const i = CH.ai.findIndex(x => x.id === dv.dataset.chdev); const q = CH.ai.slice(0,i).reverse().find(x => x.role === 'user'); devSend(q ? q.text : '', CH.ai[i].text, CH.ai[i]); return; }
  const ap = e.target.closest('[data-chapply]'); if (ap) { aiApply(ap.dataset.chapply, ap); return; }
  const rj = e.target.closest('[data-chreject]'); if (rj) { const m = CH.ai.find(x => x.id === rj.dataset.chreject); if (m) m.ok = false; chatRender(); return; }
}
async function chatSend(){
  const F = web.F, inp = $('chin'), txt = (inp && inp.value || '').trim(), msg = $('chmsg');
  if (!txt) return;
  if (canAdmin && CH.tab === 'ai') return aiAsk(txt);
  const now = new Date().toISOString();
  try {
    if (canAdmin) {
      const t = CH.threads.find(x => x.id === CH.openThread); if (!t) return;
      await F.updateDoc(F.doc(web.fs,'innboks',t.id), {msgs: F.arrayUnion({fra:'admin', t:txt.slice(0,2000), ts:now, navn:(web.user && web.user.displayName) || 'Arrangør'}), upd:now, nyttSvar:true});
    } else {
      const nm = ($('chname') && $('chname').value.trim().slice(0,60)) || (CH.myDoc && CH.myDoc.navn) || '';
      let fresh = false; if (!CH.myId) { CH.myId = chatNewId(); fresh = true; try { localStorage.setItem('rc-chat-id', CH.myId); } catch(e) {} }
      const m = {fra:'gjest', t:txt.slice(0,2000), ts:now, navn:nm || 'Gjest'};
      if (!CH.myDoc) await F.setDoc(F.doc(web.fs,'innboks',CH.myId), {navn:nm, msgs:[m], upd:now, ulest:true, start:now});
      else await F.updateDoc(F.doc(web.fs,'innboks',CH.myId), {msgs: F.arrayUnion(m), upd:now, ulest:true, ...(nm && !CH.myDoc.navn ? {navn:nm} : {})});
      if (fresh) chatWatchMe();
    }
    inp.value = '';
  } catch(err) { if (msg) msg.textContent = 'Klarte ikke å sende. Prøv igjen.'; }
}
const AI_SCHEMA = {type:'object', additionalProperties:false, required:['svar','endringer','trenger_utvikler'], properties:{
  trenger_utvikler:{type:'boolean', description:'true hvis ønsket krever endring i hvordan siden ser ut eller virker (kode/design/nye funksjoner), ikke bare data.'},
  svar:{type:'string', description:'Kort svar på norsk til admin: hva du endrer, eller hva som er uklart.'},
  endringer:{type:'array', items:{type:'object', additionalProperties:false, required:['sti','verdi_json','slett'], properties:{
    sti:{type:'array', items:{type:'string'}, description:'Sti i STATE, f.eks. ["yrs","2018","n","Gutter"] eller ["r","12"]'},
    verdi_json:{type:'string', description:'Ny verdi som JSON-tekst, f.eks. "16" eller "{\\"h\\":2,\\"a\\":1}". Tom tekst hvis slett er true.'},
    slett:{type:'boolean'}}}}}};
function aiSystem(){
  const kamper = M.map(m => { const [h,a] = C.side[m.n]; return `${m.n}: ${m.day} ${m.t} ${m.stage} – ${h.team||h.label} mot ${a.team||a.label}`; }).join('\n');
  return `Du er assistent for admin på nettsiden til Romjulscup Nesodden (uhøytidelig futsalcup i romjula siden 2013/2014). Admin ber om endringer i sidens data på norsk. Du svarer med JSON: "svar" (kort, norsk) og "endringer" (liste over sti + ny verdi). Gjør bare endringer admin faktisk ber om, og bare med opplysninger admin oppgir. Er noe uklart (f.eks. hvilket år eller lag), still et kort spørsmål i "svar" og gi ingen endringer.

Datamodell (STATE):
- r: resultater i 2026, nøkkel = kampnummer som tekst. {"h":hjemmemål,"a":bortemål,"w":"h"|"a" (bare ved uavgjort i sluttspill, vinner på sudden death),"g":{"h":[["Navn",antall]],"a":[...]}} (målscorere).
- sq: kamptropper 2026, nøkkel = lagnavn nøyaktig som i kampoppsettet. Liste av {"id":"7 tegn","n":"Navn","nr":"7","url":"https://…","fact":"tekst"}.
- hist: vinnere per år og klasse: [{"y":2018,"k":"Gutter"|"Jenter","w":"Vinner","f":"Finalist","s":"3-2","note":"…"}]. Ved endring: sett hele listen på nytt med sti ["hist"].
- aw: kåringer: [{"y":2018,"k":"Gutter"|"Jenter","t":"Toppscorer"|"Årets spiller"|…,"n":"Navn"}]. Ved endring: sett hele listen med sti ["aw"].
- off: år uten cup: {"2020":"grunn"}.
- yrs: per år (nøkkel "2018"): {"n":{"Gutter":16,"Jenter":4} (antall lag), "teams":[{"t":"Lag","k":"Gutter"|"Jenter","g":"Gruppe","l":"Lagleder"}], "m":[{"t":"11:30","s":"Runde","h":"Hjemme","a":"Borte","hs":3,"as":2}], "note":"…","src":"kilde","foto":[{"t":"tekst","id":"fbid"}]}.
- alias: lag som har byttet navn: [["Nytt navn","Gammelt navn",...]]. Ved endring: sett hele listen med sti ["alias"].
Hvis admin ber om noe som ikke er en dataendring, men en endring i hvordan siden ser ut eller virker (ny visning, nye felt, design, funksjoner), sett trenger_utvikler=true, gi ingen endringer, og skriv i "svar" en kort oppsummering av ønsket. Det sendes da automatisk videre til utvikleren (Claude) som bygger det. Si aldri bare at noe er umulig.

Bruk minste mulige sti (f.eks. ["yrs","2018","n","Gutter"] = "16"). For lister: sett hele listen med alle gamle elementer pluss endringen. Lov de øverste nøklene: r, sq, hist, aw, off, yrs, alias.

Kampoppsett 2026 (nummer: dag tid runde – hjemme mot borte):
${kamper}`;
}
let aiClient = null;
async function aiAsk(txt){
  CH.ai.push({role:'user', text:txt, id:uid()}); CH.aiBusy = true; chatRender();
  try {
    if (!aiClient) { const mod = await import('https://esm.sh/@anthropic-ai/sdk@1.17.0'); const Anthropic = mod.default || mod.Anthropic; aiClient = new Anthropic({apiKey: CH.aiKey, dangerouslyAllowBrowser: true}); }
    const hist = CH.ai.slice(-8).map(m => ({role: m.role, content: m.role === 'user' ? m.text : JSON.stringify({svar:m.text, endringer:m.ops||[]})}));
    hist[hist.length-1] = {role:'user', content:`Nåværende STATE (JSON):\n${JSON.stringify({r:ST.r, sq:ST.sq, hist:ST.hist, aw:ST.aw, off:ST.off, yrs:ST.yrs, alias:ST.alias})}\n\nForespørsel fra admin: ${txt}`};
    const res = await aiClient.beta.messages.create({
      model:'claude-opus-5-5', max_tokens:16000, betas:['server-side-fallback-2026-07-01'], fallbacks:'default',
      output_config:{effort:'medium', format:{type:'json_schema', schema:AI_SCHEMA}},
      system:aiSystem(), messages:hist,
    });
    if (res.stop_reason === 'refusal') throw {msg:'AI-en avslo forespørselen.'};
    const tx = (res.content||[]).filter(b => b.type === 'text').map(b => b.text).join('');
    const out = JSON.parse(tx);
    const ops = (out.endringer||[]).filter(o => Array.isArray(o.sti) && o.sti.length && ['r','sq','hist','aw','off','yrs','alias'].includes(o.sti[0]) && (o.slett || (() => { try { JSON.parse(o.verdi_json); return true; } catch(e) { return false; } })()));
    const am = {role:'assistant', text: out.svar || '', ops, id:uid()};
    CH.ai.push(am);
    if (out.trenger_utvikler) await devSend(txt, out.svar, am);
  } catch(err) {
    const s = err && err.status; CH.ai.push({role:'assistant', text: err && err.msg ? err.msg : s === 401 ? 'API-nøkkelen ble avvist. Sjekk den under «Fjern API-nøkkel».' : s === 429 ? 'For mange forespørsler akkurat nå. Prøv igjen om litt.' : 'AI-en svarte ikke. Prøv igjen.', id:uid()});
  }
  CH.aiBusy = false; chatRender();
}
async function devSend(txt, sum, am){
  const F = web.F, now = new Date().toISOString();
  try {
    await F.setDoc(F.doc(F.collection(web.fs, 'utvikling')), {tekst: txt.slice(0,4000), sammendrag: String(sum||'').slice(0,1000), fra: (web.user && web.user.email || '').toLowerCase(), navn: (web.user && web.user.displayName) || '', ts: now});
    if (am) am.dev = 'sendt';
  } catch(e) { if (am) am.dev = 'feil'; }
  devLoad();
}
async function devLoad(){
  try {
    const F = web.F, s = await F.getDocs(F.collection(web.fs, 'utvikling'));
    let st = {}; try { st = await (await fetch('utvikling-status.json?' + Date.now(), {cache:'no-store'})).json(); } catch(e) {}
    CH.dev = s.docs.map(d => ({id:d.id, ...d.data(), status: (st[d.id]||{}).status || 'venter', svar: (st[d.id]||{}).svar || ''})).sort((a,b) => (b.ts||'').localeCompare(a.ts||''));
  } catch(e) { CH.dev = []; }
  if (CH.open && CH.tab === 'ai') chatRender();
}
async function aiApply(id, btn){
  const m = CH.ai.find(x => x.id === id); if (!m || !m.ops) return;
  btn.disabled = true;
  try {
    m.ops.forEach(o => {
      let cur = ST; const p = o.sti.slice();
      while (p.length > 1) { const k = p.shift(); if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = {}; cur = cur[k]; }
      if (o.slett) { if (Array.isArray(cur)) cur.splice(+p[0], 1); else delete cur[p[0]]; } else cur[p[0]] = JSON.parse(o.verdi_json);
    });
    norm(ST); refresh(true);
    await web.save();
    m.applied = true; chatRender();
  } catch(err) { btn.disabled = false; $('chmsg').textContent = 'Klarte ikke å lagre endringen.'; }
}
