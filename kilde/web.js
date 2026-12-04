/* ---------- nettversjon: Firebase (Firestore + Google-innlogging) ---------- */
function merge3(base, mine, theirs){
  const J = JSON.stringify, out = clone(theirs);
  Object.keys(mine).forEach(k => {
    if (k === 'upd' || k === 'v') return;
    if (J(mine[k]) === J(base[k])) return;
    const isObj = o => o && typeof o === 'object' && !Array.isArray(o);
    if (isObj(mine[k]) && isObj(base[k]) && isObj(theirs[k])) {
      const o = out[k];
      new Set([...Object.keys(mine[k]), ...Object.keys(base[k])]).forEach(s => { if (J(mine[k][s]) !== J(base[k][s])) { if (mine[k][s] === undefined) delete o[s]; else o[s] = clone(mine[k][s]); } });
    } else out[k] = clone(mine[k]);
  });
  return out;
}
let admList = [];
function renderAdmins(){
  $('dlgt').textContent = 'Administratorer';
  $('dlgs').textContent = 'Admins kan legge inn resultater, tropper og historikk. Superadmins kan i tillegg gi og fjerne adminrett.';
  const me = web && web.user && (web.user.email||'').toLowerCase();
  $('dlgb').innerHTML = `<div class="adml">${admList.map(a => `<div><b>${esc(a.id)}</b>${a.super?' <span class="msg">superadmin</span>':''}${a.id===me?' <span class="msg">(deg)</span>':''}${a.id!==me?`<button type="button" class="b2" data-adm="del" data-em="${esc(a.id)}">Fjern</button><button type="button" class="b2" data-adm="sup" data-em="${esc(a.id)}">${a.super?'Gjør til vanlig admin':'Gjør til superadmin'}</button>`:''}</div>`).join('') || '<p class="msg">Ingen andre admins ennå. Du er eier og har alltid full tilgang.</p>'}</div>
  <div class="frm"><b>Gi adminrett</b><span class="msg">Skriv Google-adressen (Gmail eller annen Google-konto) personen logger inn med.</span><label>E-post<input id="adm-em" type="email" autocomplete="off" placeholder="navn@gmail.com"></label><label style="flex-direction:row;gap:8px;align-items:center"><input id="adm-sup" type="checkbox" style="width:auto"> Kan også gi adminrett til andre</label><div class="btns"><button type="button" class="b2 go" data-adm="add">Legg til</button><span class="msg" id="adm-msg"></span></div></div>`;
}
async function admAct(act, em){
  const msg = $('adm-msg');
  try {
    if (act === 'add') { em = $('adm-em').value.trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg.textContent = 'Skriv en gyldig e-postadresse.'; return; } await web.setAdmin(em, {super: $('adm-sup').checked}); }
    else if (act === 'del') await web.delAdmin(em);
    else if (act === 'sup') { const a = admList.find(x => x.id === em); await web.setAdmin(em, {super: !(a && a.super)}); }
    await web.loadAdmins();
  } catch(e) { if (msg) msg.textContent = 'Klarte ikke å lagre: ' + (e && e.code === 'permission-denied' ? 'du mangler superadmin-rett.' : 'prøv igjen.'); }
}
async function initWeb(){
  const V = '12.19.0', base = `https://www.gstatic.com/firebasejs/${V}/`;
  const [A, F, U] = await Promise.all([import(base+'firebase-app.js'), import(base+'firebase-firestore.js'), import(base+'firebase-auth.js')]);
  const app = A.initializeApp(FB_CONFIG), fs = F.getFirestore(app), auth = U.getAuth(app);
  const stateRef = F.doc(fs, 'cup', 'state');
  let names = {}, unsubQ = null;
  web = {user: null, F, fs};
  dl = {save: async ({filename, data}) => { const u = URL.createObjectURL(new Blob([data], {type:'text/html'})); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }};
  web.login = () => U.signInWithPopup(auth, new U.GoogleAuthProvider()).catch(e => { if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') U.signInWithRedirect(auth, new U.GoogleAuthProvider()); });
  web.logout = () => U.signOut(auth);
  const parse = snap => { try { return snap.exists() ? JSON.parse(snap.data().json) : null; } catch(e) { return null; } };
  web.save = async () => {
    const by = (web.user && web.user.email) || '';
    await F.runTransaction(fs, async tx => {
      const cur = parse(await tx.get(stateRef));
      let st = clone(ST);
      if (cur && cur.upd !== DATA.upd) { st = merge3(DATA, ST, cur); }
      const upd = new Date().toISOString(), state = {...st, v:2, upd};
      const json = JSON.stringify(state);
      tx.set(stateRef, {json, upd, by});
      tx.set(F.doc(F.collection(fs, 'cup', 'state', 'backup')), {json, upd, by});
    });
  };
  web.loadAdmins = async () => { try { const s = await F.getDocs(F.collection(fs, 'admins')); admList = s.docs.map(d => ({id: d.id, ...d.data()})).sort((a,b) => a.id.localeCompare(b.id)); } catch(e) { admList = []; } if (mode === 'admins') renderDialog(); };
  web.setAdmin = (em, o) => F.setDoc(F.doc(fs, 'admins', em), {super: !!o.super, by: (web.user.email||'').toLowerCase(), at: new Date().toISOString()});
  web.delAdmin = em => F.deleteDoc(F.doc(fs, 'admins', em));
  // live-data for alle
  F.onSnapshot(stateRef, snap => {
    const nd = parse(snap); if (!nd) return;
    if (nd.upd && nd.upd === DATA.upd) return;
    const wasDirty = dirty(), old = DATA;
    DATA = nd; norm(DATA);
    ST = wasDirty ? merge3(old, ST, DATA) : clone(DATA);
    refresh(true);
  }, () => {});
  // forslag-kø: samme grensesnitt som Claude-db
  const docShim = path => { const r = F.doc(fs, ...path.split('/')); return { get: async () => { const s = await F.getDoc(r); return {exists: s.exists(), data: () => s.data()}; }, set: o => F.setDoc(r, path === 'forslag/' + myId ? {...o, name: (web.user && web.user.displayName) || 'Noen'} : o, {merge: true}) }; };
  const dbShim = { doc: docShim, collection: c => ({ onSnapshot: (cb, err) => { unsubQ && unsubQ(); unsubQ = F.onSnapshot(F.collection(fs, c), s => { s.docs.forEach(d => names[d.id] = {name: d.data().name}); cb(s.docs.map(d => ({id: d.id, data: () => d.data()}))); }, err); } }) };
  usr = {profiles: async ids => names};
  U.onAuthStateChanged(auth, async u => {
    web.user = u; db = u ? dbShim : null; myId = u ? u.uid : null;
    canAdmin = false; isSuper = false;
    if (u && u.email) {
      const em = u.email.toLowerCase();
      try { const s = await F.getDoc(F.doc(fs, 'admins', em)); if (s.exists()) { canAdmin = true; isSuper = !!s.data().super; } } catch(e) {}
      if (!isSuper) { try { const s = await F.getDocs(F.collection(fs, 'admins')); canAdmin = true; if (!s.docs.some(d => d.id === em)) isSuper = true; } catch(e) {} }
    }
    ab.hidden = !canAdmin;
    if (!canAdmin && admin) { admin = false; ab.setAttribute('aria-pressed', false); ab.textContent = 'Admin'; }
    if (canAdmin) watchQueue(); else if (unsubQ) { unsubQ(); unsubQ = null; queue = []; }
    refresh();
    if (dlg.open) renderDialog();
    chatAdmin(canAdmin);
  });
  chatMount();
}
