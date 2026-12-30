'use strict';
let installEvt = null;
function blob(b, n) { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000); }

/* ===== ACTIONS ===== */
const A = {
  close: closeM,
  ok() { const r = askRes; askRes = null; closeM(); if (r) r(true); },
  tab({ v }) { ui.tab = v; render(); scrollTo(0, 0); const e = $('#view'); e.classList.remove('enter'); void e.offsetWidth; e.classList.add('enter'); },
  goSub({ v }) { Object.assign(ui, { sub: v, grp: 'all', st: 'all', q: '', open: null }); A.tab({ v: 'syl' }); },
  go({ id }) { Object.assign(ui, { sub: CM[id].s, grp: 'all', st: 'all', q: '', open: id }); A.tab({ v: 'syl' }); const e = $('#c-' + id); if (e) scrollTo(0, e.getBoundingClientRect().top + scrollY - 90); },
  sub({ v }) { Object.assign(ui, { sub: v, grp: 'all', q: '', open: null }); render(); },
  grp({ v }) { ui.grp = ui.grp === v ? 'all' : v; render(); },
  st({ v }) { ui.st = v; render(); },
  revF({ v }) { ui.rev = v; render(); },
  open({ id }) { ui.open = ui.open === id ? null : id; render(); },
  start({ id }) { S.ch[id].start = today(); touch(1); save(); render(); toast('Started ' + CM[id].n); },
  core({ id, k }) {
    const c = S.ch[id], was = at60(id); c.c[k] = !c.c[k];
    if (c.c[k]) { if (!c.start) c.start = today(); touch(1); } else { c.base = false; touch(-1); }
    if (!was && at60(id)) { if (!c.d60) c.d60 = today(); toast('60% reached. Revisions scheduled for day 7, 15 and 30.'); burst(); }
    save(); render();
  },
  extra({ id, k }) { const c = S.ch[id]; c.x[k] = !c.x[k]; touch(c.x[k] ? 1 : -1); save(); render(); },
  base({ id }) { markBase(S.ch[id]); save(); render(); toast('Marked base done at 60%'); },
  cycle({ id }) { const c = S.ch[id]; c.d60 = today(); c.base = false; save(); render(); toast('Revision cycle started'); },
  rev({ id, n }) {
    const c = S.ch[id], b = pct(id);
    if (c.rev[n]) { delete c.rev[n]; touch(-1); toast('Revision unticked'); }
    else { if (plus(c.d60, Number(n)) > today()) return; c.rev[n] = today(); touch(1); toast(`Day ${n} revision done. +10%`); }
    save();
    if (pct(id) === 100 && b < 100) { toast(CM[id].n + ' is 100% complete!'); burst(150); } else if (c.rev[n]) burst(40);
    render();
  },
  daily({ id, n }) { const c = S.ch[id]; if (c.daily[n]) { delete c.daily[n]; touch(-1); } else { c.daily[n] = today(); touch(1); } save(); render(); },
  earlier() { let n = 0; CH.filter(x => x.e && !at60(x.id)).forEach(x => { markBase(S.ch[x.id]); n++; }); S.set.setup = true; save(); closeM(); render(); toast(n ? n + ' chapters set to 60%' : 'Those chapters are already done'); },
  skipSetup() { S.set.setup = true; save(); render(); toast('You can do this later in Settings'); },
  test({ type, ch }) { testForm({ id: '', type, name: ch ? CM[ch].n : '', date: today(), max: 720, done: false, chs: ch ? [ch] : [], weak: '' }, true); },
  editTest({ id }) { const t = S.tests.find(x => x.id === id); if (t) testForm({ ...t, done: true, right: t.done ? t.right : '', wrong: t.done ? t.wrong : '', un: t.done ? t.un : '', marks: t.done ? t.marks : '' }, false); },
  async delTest({ id }) { if (await ask('Delete this test?', 'Its result and notes will be removed. A chapter that relied on it loses its 10%.', 'Delete')) { S.tests = S.tests.filter(t => t.id !== id); save(); render(); } },
  async auto() {
    const l = [];
    for (let d = plus(today(), 3); d <= S.set.target; d = plus(d, 3)) if (!S.tests.some(t => t.type === 'split' && t.date === d)) l.push(d);
    if (!l.length) return toast('Nothing to add before your target date');
    if (!await ask('Schedule split tests?', `This adds ${l.length} tests, one every 3rd day until ${long(S.set.target)}, alternating Bio + Chem (540 marks) and Physics (180 marks).`, 'Add tests')) return;
    l.forEach((d, i) => S.tests.push({ id: uid() + i, type: 'split', name: i % 2 ? 'Physics split' : 'Bio + Chem split', date: d, done: false, max: i % 2 ? 180 : 540, marks: 0, right: 0, wrong: 0, un: 0, chs: [], weak: '' }));
    save(); render(); toast(l.length + ' tests scheduled');
  },
  hab({ k }) { const d = day(ui.day); d.h[k] = !d.h[k]; save(); render(); if (HAB.every(([x]) => d.h[x])) { toast('Full routine done!'); burst(); } },
  pickDay({ v }) { ui.day = v; ui.month = v.slice(0, 7); render(); },
  heat({ v }) { ui.heat = v; render(); },
  mon({ n }) { const [y, m] = ui.month.split('-').map(Number); ui.month = iso(new Date(y, m - 1 + Number(n), 1)).slice(0, 7); render(); },
  pre({ v }) { if (T.run) return; if (T.left < PRE[T.p].m * 60) A.stop(); T.p = v; resetT(); render(); },
  run() {
    if (T.run) { T.left = leftS(); T.run = false; }
    else { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {} T.end = Date.now() + T.left * 1000; T.run = true; }
    saveT(); render();
  },
  stop() { const p = PRE[T.p], m = Math.floor((p.m * 60 - leftS()) / 60); if (m > 0 && p.k !== 'b') { logT(m, Date.now()); toast(`${m} min of ${p.k === 'f' ? 'focus' : 'gaming'} logged`); } resetT(); render(); },
  async notify() { try { await Notification.requestPermission(); } catch (e) {} render(); },
  settings() {
    modal('Settings', `<div class="stack" style="gap:18px"><form data-form="dates" class="stack"><div class="g2">${fld('Bio + Chem target', `<input class="inp" type="date" name="target" required value="${S.set.target}">`)}${fld('NEET-UG 2027 date', `<input class="inp" type="date" name="neet" required value="${S.set.neet}">`)}</div><p class="xs mut">2 May 2027 is the expected NEET date. Change it here when NTA issues the notice.</p><button class="btn w">Save dates</button></form>
    <div><span class="lbl">Backup${S.set.backup ? ' · last saved ' + nice(S.set.backup) : ' · none yet'}</span><div class="g2"><button class="btn pri" data-act="export">Export JSON</button><button class="btn" data-act="pickFile">Import JSON</button></div><input type="file" id="file" accept="application/json,.json" data-change="import" hidden></div>
    <div><span class="lbl">Setup</span><div class="stack">${installEvt ? '<button class="btn pri" data-act="install">Install app</button>' : ''}<button class="btn" data-act="icons">Save app icons</button><button class="btn" data-act="earlier">Mark my earlier finished chapters</button></div></div>
    <button class="btn bad" data-act="reset">Reset everything</button><p class="xs mut">Your data stays on this phone. Clearing Chrome's site data deletes it, so export a backup every week.</p></div>`);
  },
  pickFile() { $('#file').click(); },
  export() { S.set.backup = today(); save(); blob(new Blob([JSON.stringify({ app: 'operation-white-alpha', saved: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' }), `white-alpha-backup-${today()}.json`); closeM(); render(); toast('Backup saved to Downloads'); },
  async icons() {
    for (const n of [192, 512]) {
      const c = document.createElement('canvas'); c.width = c.height = n;
      const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n * .4, 0, n / 2, n / 2, n * .75);
      g.addColorStop(0, '#243168'); g.addColorStop(1, '#05070F'); x.fillStyle = g; x.fillRect(0, 0, n, n);
      x.strokeStyle = '#F5C451'; x.lineWidth = n * .02; x.beginPath(); x.arc(n / 2, n / 2, n * .35, 0, 7); x.stroke();
      x.fillStyle = '#fff'; x.font = `700 ${n * .5}px Georgia,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('α', n / 2, n * .48);
      blob(await new Promise(r => c.toBlob(r, 'image/png')), `icon-${n}.png`);
      await new Promise(r => setTimeout(r, 700));
    }
    toast('Upload both icons to your GitHub repo');
  },
  async install() { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; closeM(); },
  async reset() { if (await ask('Reset everything?', 'All progress, tests and routine history on this phone will be deleted. Export a backup first. This cannot be undone.', 'Reset')) { S = fresh(); save(); T.p = 'f25'; resetT(); render(); toast('Fresh start ready'); } }
};

/* ===== FORMS ===== */
const F = {
  dates(d) { S.set.target = d.target; S.set.neet = d.neet; save(); closeM(); render(); toast('Dates saved'); },
  test(d, f) {
    const done = f.elements.done.checked, chs = [...f.querySelectorAll('[name=chs]:checked')].map(e => e.value), max = num(d.max, 720), right = num(d.right), wrong = num(d.wrong);
    if (d.type === 'topic' && !chs.length) return toast('Pick the chapter this test covers');
    if (done && d.marks === '' && !right && !wrong) return toast('Enter your marks, or correct and wrong counts');
    const marks = d.marks === '' ? right * 4 - wrong : num(d.marks);
    if (done && marks > max) return toast('Marks are higher than the maximum');
    const o = { id: d.id || uid(), type: d.type, name: d.name.trim(), date: d.date, done, max, marks: done ? marks : 0, right: done ? right : 0, wrong: done ? wrong : 0, un: done ? num(d.un) : 0, chs, weak: d.weak.trim() };
    const i = S.tests.findIndex(t => t.id === d.id), first = done && !(i >= 0 && S.tests[i].done);
    if (i >= 0) S.tests[i] = o; else S.tests.push(o);
    if (first) touch(1);
    save(); closeM(); render(); toast(done ? 'Test saved' : 'Test scheduled'); if (first) burst(60);
  }
};
const C = {
  d60(e) { if (!isD(e.value) || e.value > today()) return toast('Pick today or an earlier date'); S.ch[e.dataset.id].d60 = e.value; save(); render(); toast('Revision dates moved'); },
  async import(e) {
    const f = e.files[0]; if (!f) return; let j;
    try { j = JSON.parse(await f.text()); } catch (x) { return toast('That file is not a valid backup'); }
    if (j?.app !== 'operation-white-alpha' || !j.data?.ch) return toast('That is not a White Alpha backup');
    if (await ask('Restore this backup?', 'It replaces everything currently in the app.', 'Restore')) { S = clean(j.data); save(); render(); toast('Backup restored'); }
  }
};

/* ===== EVENTS ===== */
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && A[b.dataset.act]) A[b.dataset.act]({ ...b.dataset }); });
document.addEventListener('submit', e => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); F[f.dataset.form](Object.fromEntries(new FormData(f)), f); } });
document.addEventListener('change', e => { const n = e.target.dataset?.change; if (n) C[n](e.target); });
document.addEventListener('input', e => { if (e.target.dataset?.input === 'q') { ui.q = e.target.value; $('#list').innerHTML = sylList(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeM(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = clean(JSON.parse(e.newValue)); recalc(); if ($('#modal').hidden) render(); } catch (x) {} } });

/* ===== BOOT ===== */
$('#gear').innerHTML = ic('gear');
render();
setInterval(tick, 500);
(function () {
  const s = $('#splash'); let d = false;
  const bye = () => { if (d) return; d = true; s.classList.add('bye'); setTimeout(() => s.remove(), 420); };
  setTimeout(bye, 2500); s.addEventListener('click', bye); s.addEventListener('keydown', bye);
})();
if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  if (window.caches) caches.open('white-alpha-v1').then(c => c.addAll(['app2.js', 'app3.js', 'app4.js', 'app5.js'])).catch(() => {});
}
window.OWA5 = 1; // END OF app5.js
