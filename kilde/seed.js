/* ---------- leksikondata (frø) ---------- */
var LK_ = null;
function LK(){
  if (!LK_) { try { LK_ = JSON.parse(document.getElementById('leksdata').textContent); } catch(e) { LK_ = null; } }
  if (!LK_ || typeof LK_ !== 'object') LK_ = {};
  ['yrs','off','personer'].forEach(k => { if (!LK_[k] || typeof LK_[k] !== 'object') LK_[k] = {}; });
  ['hist','aw','alias','fakta','bilder','usikre'].forEach(k => { if (!Array.isArray(LK_[k])) LK_[k] = []; });
  if (!LK_.regler) LK_.regler = {rader:[], tekst:{}};
  return LK_;
}
function applySeed(s){
  if (!s || typeof s !== 'object') return;
  const L = LK(), v = L.seedv || 0, cp = o => JSON.parse(JSON.stringify(o)), kk = x => String(x||'').toLowerCase().replace(/[^a-zæøå0-9]/g,'');
  if (!v || (s.seedv || 0) >= v) return;
  s.yrs = s.yrs || {};
  Object.keys(L.yrs).forEach(y => { s.yrs[y] = Object.assign({}, s.yrs[y] || {}, cp(L.yrs[y])); });
  const hk = h => h.y + '|' + h.k;
  const sh = new Set(L.hist.map(hk));
  s.hist = (s.hist || []).filter(h => !sh.has(hk(h))).concat(cp(L.hist)).sort((a,b) => a.y - b.y || String(a.k).localeCompare(String(b.k)));
  const ay = new Set(L.aw.map(a => a.y));
  s.aw = (s.aw || []).filter(a => !ay.has(a.y) && a.y >= 2026).concat(cp(L.aw));
  s.off = Object.assign({}, s.off || {}, cp(L.off));
  const groups = (s.alias || []).map(g => g.slice());
  L.alias.forEach(g => {
    const ks = new Set(g.map(kk)), hit = groups.filter(x => x.some(n => ks.has(kk(n))));
    const merged = g.slice(); hit.forEach(x => x.forEach(n => { if (!merged.some(m => kk(m) === kk(n))) merged.push(n); }));
    hit.forEach(x => groups.splice(groups.indexOf(x), 1)); groups.push(merged);
  });
  s.alias = groups;
  s.seedv = v;
}
