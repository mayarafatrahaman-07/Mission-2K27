'use strict';
/* ===== TIMER STATE ===== */
let T = { p: 'f25', run: false, end: 0, left: 1500 }, audio = null;
try { const t = JSON.parse(localStorage.getItem(TKEY)); if (t && PRE[t.p]) T = { p: t.p, run: !!t.run, end: num(t.end), left: num(t.left, PRE[t.p].m * 60) }; } catch (e) {}
const saveT = () => { try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch (e) {} };
const leftS = () => T.run ? Math.max(0, Math.ceil((T.end - Date.now()) / 1000)) : T.left;
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* ===== ROUTINE ===== */
V.routine = () => {
  const t = today(), d = S.days[ui.day] || { h: {}, f: 0, g: 0 }, p = PRE[T.p], n = HAB.filter(([k]) => d.h[k]).length;
  return `<h1>Routine</h1><div class="card glow" style="--c:${p.k === 'f' ? 'var(--cyan)' : p.k === 'b' ? 'var(--em)' : 'var(--pur)'};margin-top:12px;text-align:center">
    <div class="ring" style="width:190px;height:190px;margin:4px auto 12px"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9155" stroke="#1A2344" style="stroke-width:1.8"/><circle id="tmR" cx="18" cy="18" r="15.9155" stroke="var(--c)" style="stroke-width:1.8" stroke-linecap="round" stroke-dasharray="100 100"/></svg><div><div class="big mono" id="tmT">00:00</div><div class="xs mut">${p.n}</div></div></div>
    <div class="wrap" style="justify-content:center">${Object.entries(PRE).map(([k, v]) => `<button class="chip" aria-pressed="${T.p === k}" ${T.run ? 'disabled' : ''} data-act="pre" data-v="${k}">${v.n}</button>`).join('')}</div>
    <div class="g2" style="margin-top:12px"><button class="btn pri" data-act="run">${T.run ? 'Pause' : T.left < p.m * 60 ? 'Resume' : 'Start'}</button><button class="btn" data-act="stop">Stop and log</button></div>
    ${'Notification' in window && Notification.permission === 'default' ? '<button class="btn s w" style="margin-top:10px" data-act="notify">Allow an alert when the timer ends</button>' : ''}</div>
  ${sec(ui.day === t ? "Today's checklist" : long(ui.day), `<span class="mut sm"><b>${n}/${HAB.length}</b></span>`)}
  <div class="stack">${HAB.map(([k, a, b]) => `<button class="core" style="--c:var(--em)" aria-pressed="${!!d.h[k]}" data-act="hab" data-k="${k}"><span class="m">${ic('check')}</span><span><b>${a}</b><span class="xs mut">${b}${k === 'game' && d.g ? ` · ${d.g} min logged` : ''}</span></span></button>`).join('')}</div>
  <p class="sm mut" style="margin-top:10px">Focus logged: ${Math.floor(d.f / 60)}h ${d.f % 60}m${d.g > 90 ? ` · Gaming is ${d.g - 90} min over the cap` : ''}</p>
  ${ui.day !== t ? `<button class="btn s" style="margin-top:8px" data-act="pickDay" data-v="${t}">Back to today</button>` : ''}
  ${sec('Consistency', `<div class="wrap"><button class="chip" aria-pressed="${ui.heat === 'month'}" data-act="heat" data-v="month">Month</button><button class="chip" aria-pressed="${ui.heat === 'year'}" data-act="heat" data-v="year">365 days</button></div>`)}
  <div class="card">${ui.heat === 'month' ? monthMap() : yearMap()}<div class="row xs mut" style="gap:5px;margin-top:10px">Less${[0, 1, 2, 3, 4].map(i => `<i class="l${i}" style="width:14px;height:14px;border-radius:4px"></i>`).join('')}More</div></div>`;
};
function monthMap() {
  const [y, m] = ui.month.split('-').map(Number), f = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate(), t = today();
  let c = '<span></span>'.repeat((f.getDay() + 6) % 7);
  for (let i = 1; i <= n; i++) {
    const d = `${ui.month}-${String(i).padStart(2, '0')}`;
    c += `<button class="l${level(d)} ${d === ui.day ? 'sel' : ''}" ${d > t ? 'disabled' : ''} aria-label="${long(d)}, level ${level(d)} of 4" data-act="pickDay" data-v="${d}">${i}</button>`;
  }
  return `<div class="row" style="margin-bottom:10px"><button class="btn ic" data-act="mon" data-n="-1" aria-label="Previous month">${ic('left')}</button><b class="f1" style="text-align:center">${f.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b><button class="btn ic" data-act="mon" data-n="1" aria-label="Next month">${ic('right')}</button></div><div class="cal xs mut" style="margin-bottom:5px">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal">${c}</div><p class="xs mut" style="margin-top:9px">Tap a past day to fix its checklist.</p>`;
}
function yearMap() {
  const t = today(), back = plus(t, -364), s = S.set.begin > back ? S.set.begin : back;
  let c = '<span></span>'.repeat((parse(s).getDay() + 6) % 7), on = 0;
  for (let i = 0; i < 365; i++) { const d = plus(s, i), l = level(d); if (l) on++; c += `<i class="l${l} ${d > t ? 'fut' : ''}" title="${long(d)}"></i>`; }
  return `<div class="sm" style="margin-bottom:10px"><b>${on}</b> <span class="mut">active days since ${long(s)}</span></div><div class="yr" role="img" aria-label="${on} active days in the 365-day grid">${c}</div>`;
}

/* ===== RENDER ===== */
const TABS = [['dash', 'Dashboard', 'home'], ['syl', 'Syllabus', 'book'], ['revs', 'Revisions', 'rep'], ['tests', 'Tests', 'test'], ['routine', 'Routine', 'clock']];
function render() {
  $('#view').innerHTML = V[ui.tab]();
  const n = dueNow().length + dailyDue().length;
  $('#nav').innerHTML = TABS.map(([k, t, i]) => `<button data-act="tab" data-v="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${ic(i)}${t}${k === 'revs' && n ? `<span class="dot">${n}</span>` : ''}</button>`).join('');
  $('#sub').textContent = parse(today()).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  tick();
}

/* ===== TIMER ===== */
function logT(min, when) { const p = PRE[T.p], d = day(dayOf(when)); if (p.k === 'f') d.f += min; if (p.k === 'g') d.g += min; save(); }
function resetT() { T.run = false; T.left = PRE[T.p].m * 60; saveT(); }
function finishT() {
  const p = PRE[T.p]; logT(p.m, T.end); resetT();
  const m = p.k === 'f' ? `${p.m} focus minutes logged. Take a break.` : p.k === 'b' ? 'Break over. Back to it.' : 'Gaming cap reached. Time to stop.';
  toast(m); if (p.k === 'f') burst();
  if (navigator.vibrate) navigator.vibrate([300, 120, 300]);
  try { if (audio) [0, .35, .7].forEach(o => { const s = audio.createOscillator(), g = audio.createGain(); s.frequency.value = 880; g.gain.value = .2; s.connect(g).connect(audio.destination); s.start(audio.currentTime + o); s.stop(audio.currentTime + o + .2); }); } catch (e) {}
  if ('Notification' in window && Notification.permission === 'granted' && 'serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r => r && r.showNotification('Operation White Alpha', { body: m, icon: 'icon-192.png' })).catch(() => {});
  render();
}
function tick() {
  if (today() !== ui.last) {
    if (ui.day === ui.last) { ui.day = today(); ui.month = ui.day.slice(0, 7); }
    ui.last = today();
    if ($('#modal').hidden) return render();
  }
  if (T.run && leftS() <= 0) return finishT();
  document.querySelectorAll('[data-cd],[data-hms]').forEach(e => {
    const s = Math.max(0, Math.floor((parse(e.dataset.cd || e.dataset.hms).getTime() + (e.dataset.end === '1' ? 864e5 : 0) - Date.now()) / 1000));
    e.textContent = e.dataset.cd ? Math.floor(s / 86400) : [Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
  });
  const l = leftS(), a = $('#tmT'), h = $('#hdrT');
  if (a) { a.textContent = mmss(l); $('#tmR').setAttribute('stroke-dasharray', `${(l / (PRE[T.p].m * 60) * 100).toFixed(2)} 100`); }
  h.hidden = !T.run; if (T.run) h.textContent = mmss(l);
}

/* ===== MODALS ===== */
let askRes = null;
function modal(title, body) {
  $('#modal').innerHTML = `<div class="bk" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}" tabindex="-1"><div class="row" style="margin-bottom:14px"><h2 class="f1" style="font-size:20px">${esc(title)}</h2><button class="btn ic" data-act="close" aria-label="Close">${ic('x')}</button></div>${body}</div>`;
  $('#modal').hidden = false; $('.sheet').focus();
}
function closeM() { $('#modal').hidden = true; $('#modal').innerHTML = ''; if (askRes) { const r = askRes; askRes = null; r(false); } }
function ask(t, m, ok) { closeM(); modal(t, `<p class="mut">${esc(m)}</p><div class="g2" style="margin-top:18px"><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="ok">${esc(ok)}</button></div>`); return new Promise(r => askRes = r); }
const fld = (l, h) => `<label style="display:block"><span class="lbl">${l}</span>${h}</label>`;
function testForm(t, isNew) {
  const nf = (l, k, v, x = '') => fld(l, `<input class="inp" type="number" name="${k}" value="${v}" step="1" ${x}>`);
  modal(isNew ? 'Add test' : 'Test details', `<form data-form="test" class="stack"><input type="hidden" name="id" value="${isNew ? '' : esc(t.id)}">
    ${fld('Test type', `<select class="inp" name="type"><option value="split" ${t.type === 'split' ? 'selected' : ''}>Split 3rd-Day Test</option><option value="topic" ${t.type === 'topic' ? 'selected' : ''}>Topic-Matched Test</option></select>`)}
    ${fld('Name', `<input class="inp" name="name" maxlength="100" value="${esc(t.name)}" placeholder="e.g. Bio + Chem split 1">`)}
    <div class="g2">${fld('Date', `<input class="inp" type="date" name="date" required value="${t.date}">`)}${nf('Maximum marks', 'max', t.max, 'min="1" max="2000" required')}</div>
    <label class="pick"><input type="checkbox" name="done" ${t.done ? 'checked' : ''}><b>I have taken this test</b></label>
    <div class="res g2">${nf('Correct', 'right', t.done ? t.right : '', 'min="0" max="500"')}${nf('Wrong', 'wrong', t.done ? t.wrong : '', 'min="0" max="500"')}${nf('Unattempted', 'un', t.done ? t.un : '', 'min="0" max="500"')}${nf('Marks (blank = +4/−1)', 'marks', t.done ? t.marks : '', 'min="-500" max="2000"')}</div>
    <div><span class="lbl">Chapters covered (topic tests need at least one)</span><div class="stack" style="gap:8px">${Object.keys(SUBJ).map(s => {
      const l = CH.filter(x => x.s === s), n = l.filter(x => t.chs.includes(x.id)).length;
      return `<details ${n ? 'open' : ''}><summary>${SUBJ[s]}<span class="mut sm">${n ? n + ' picked' : ''}</span></summary>${l.map(x => `<label class="pick"><input type="checkbox" name="chs" value="${x.id}" ${t.chs.includes(x.id) ? 'checked' : ''}>${esc(x.n)}</label>`).join('')}</details>`;
    }).join('')}</div></div>
    ${fld('Weak topics and mistakes', `<textarea class="inp" name="weak" rows="3" maxlength="600">${esc(t.weak)}</textarea>`)}
    <div class="row">${isNew ? '' : `<button type="button" class="btn bad" data-act="delTest" data-id="${esc(t.id)}">Delete</button>`}<button class="btn pri f1">Save test</button></div></form>`);
}
window.OWA4 = 1; // END OF app4.js
