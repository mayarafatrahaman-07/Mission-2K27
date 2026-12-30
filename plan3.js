'use strict';
(function () {
  const START = '2026-12-28', LAST = plus(START, 49), P = window.PLAN, HYD = window.HY;
  const base = [];
  P.forEach((d, i) => d.slice(1).forEach((s, j) => {
    const a = s.split('|'), o = { id: (i + 1) + '-' + j, orig: plus(START, i) };
    if (a[0] === 'T') Object.assign(o, { k: 'T', ty: a[1], t: a[1] === 'bc' ? 'Bio + Chem test · 2 h · 135 Qs' : 'Physics topic test · 1 h · 45 Qs', x: a[2] + (a[3] ? ' · ' + a[3] : ''), name: a[2] });
    else if (a[0] === 'R') Object.assign(o, { k: 'R', t: 'Revision', x: a[1] });
    else { const f = a[0].endsWith('!'), c = f ? a[0].slice(0, -1) : a[0]; Object.assign(o, { k: 'C', c, f, t: CM[c].n, x: a[1] }); }
    base.push(o);
  }));
  const TIME = [
    ['10:00 – 10:30 AM', 'Wake up, water, sunlight, breakfast', 'Same'],
    ['10:30 AM – 1:30 PM', 'Class 12 Physics (main): lecture, break, DPP/KPP/PYQ', 'If tuition is in the morning, move this to 2:00 PM'],
    ['1:30 – 2:00 PM', 'Lunch and rest, no scrolling', 'Same'],
    ['2:00 – 4:00 PM', 'Class 11 Physics: 1.5 h lecture + 30 min DPP/PYQ', 'Shorten gaming to 45 min and night revision to fit this'],
    ['4:00 – 5:30 PM', 'Gaming break, sharp stop at 5:30', '45 minutes only'],
    ['5:30 – 8:00 PM', 'Biology: lecture, NCERT line by line, DPP', 'Never skip the core Bio chapter'],
    ['8:00 – 9:00 PM', 'Walk 25–30 min, then a light dinner', 'Same, walk is compulsory'],
    ['9:00 – 11:15 PM', 'Chemistry, or the test on test days', 'On test days, only the test and a quick analysis'],
    ['11:15 PM – 2:00 AM', '7-15-30 revision, diagrams, mistake copy', '1.5 h of light revision'],
    ['2:00 – 2:30 AM', 'Tick the checklist, clear the desk. Sleep by 3:00', 'Same']
  ];

  const p = () => S.plan;
  const tasks = () => base.concat(p().x.map(o => ({ id: o.id, k: 'X', orig: o.date, t: o.t, x: '' })));
  const dateOf = o => p().m[o.id] || o.orig;
  const linked = o => S.tests.find(t => t.id === 'plan-' + o.id);
  const isDone = o => !!p().d[o.id] || (o.k === 'T' && !!(linked(o) || {}).done);
  const onDay = d => tasks().filter(o => dateOf(o) === d);
  const pending = () => tasks().filter(o => !isDone(o) && dateOf(o) < today()).sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
  const byId = id => tasks().find(o => o.id === id);
  const clamp = d => d < START ? START : d > LAST ? LAST : d;
  const setDate = (o, d) => { if (d === o.orig) delete p().m[o.id]; else p().m[o.id] = d; const t = linked(o); if (t && !t.done) t.date = d; };
  ui.pd = clamp(today());

  function card(o) {
    const dn = isDone(o), d = dateOf(o), late = !dn && d < today(), x = o.c && CM[o.c];
    const col = o.k === 'T' ? 'var(--rose)' : o.k === 'R' ? 'var(--em)' : 'var(--gold)';
    const lab = x ? SUBJ[x.s] + ' · ' + x.g : o.k === 'T' ? 'Test' : o.k === 'R' ? 'Active recall' : 'My task';
    return `<div class="card ${x ? x.s : ''}" style="${x ? '' : '--c:' + col + ';'}border-left:4px solid var(--c)"><div class="row" style="align-items:flex-start"><button class="tick" aria-pressed="${dn}" aria-label="Mark done: ${esc(o.t)}" data-act="plTick" data-id="${o.id}">${ic('check')}</button><div class="f1"><div class="xs mut" style="font-weight:700">${lab}</div><b style="${dn ? 'text-decoration:line-through;opacity:.65' : ''}">${esc(o.t)}</b>${o.x ? `<div class="sm mut">${esc(o.x)}</div>` : ''}${o.f ? '<span class="tag" style="margin-top:5px">Finishes chapter</span> ' : ''}${late ? `<span class="tag" style="--c:var(--rose);margin-top:5px">Pending since ${nice(d)}</span>` : ''}${p().m[o.id] ? `<div class="xs mut" style="margin-top:4px">Moved from ${nice(o.orig)}</div>` : ''}</div></div>
      <div class="wrap" style="margin-top:10px">${x ? `<button class="btn s" data-act="go" data-id="${o.c}">Open chapter</button>` : ''}${o.k === 'T' ? `<button class="btn s pri" data-act="plTest" data-id="${o.id}">${dn && linked(o) ? 'Edit score' : 'Log score'}</button>` : ''}${dn ? '' : `<button class="btn s" data-act="plMove" data-id="${o.id}">Move</button>`}</div></div>`;
  }

  V.plan = () => {
    const d = ui.pd, n = diff(START, d) + 1, l = onDay(d), done = l.filter(isDone).length, pe = pending(), tu = !!p().tu[d], t = today();
    const total = base.filter(isDone).length;
    let h = `<h1>50-Day Plan</h1><p class="sm mut">${total} of ${base.length} plan tasks done</p>
      <div class="row" style="margin-top:12px"><button class="btn ic" data-act="plDay" data-v="${plus(d, -1)}" ${d <= START ? 'disabled' : ''} aria-label="Previous day">${ic('left')}</button><div class="f1" style="text-align:center"><b>Day ${n} · ${long(d)}</b><div class="xs mut">${esc(P[n - 1][0])}${d === t ? ' · today' : ''}</div></div><button class="btn ic" data-act="plDay" data-v="${plus(d, 1)}" ${d >= LAST ? 'disabled' : ''} aria-label="Next day">${ic('right')}</button></div>
      <div class="bar" style="margin:12px 0"><i style="width:${l.length ? Math.round(done / l.length * 100) : 0}%"></i></div>`;
    if (!p().init && pe.length) h += `<div class="card glow" style="--c:var(--pur);margin-bottom:12px"><b>Did you finish the days before today?</b><p class="sm mut" style="margin:4px 0 10px">The plan started on 28 Dec. ${pe.length} earlier tasks are not ticked.</p><div class="wrap"><button class="btn s pri" data-act="plPast" data-v="1">Yes, tick them all</button><button class="btn s" data-act="plPast" data-v="">No, keep them pending</button></div></div>`;
    h += l.length ? `<div class="stack">${l.map(card).join('')}</div>` : none('No tasks on this day.');
    h += `<button class="btn w" style="margin-top:10px" data-act="plAdd">${ic('plus')}Add my own task</button>`;
    h += sec('Pending', pe.length ? `<button class="btn s pri" data-act="plSmart">Reschedule</button>` : '');
    h += pe.length ? `<div class="stack">${pe.slice(0, 8).map(card).join('')}</div>${pe.length > 8 ? `<p class="xs mut" style="margin-top:8px">and ${pe.length - 8} more</p>` : ''}` : none('Nothing pending. Missed tasks collect here and are never deleted.');
    h += sec('Timetable', `<button class="chip" aria-pressed="${tu}" data-act="plTu" data-v="${d}">Tuition day</button>`);
    h += `<div class="card stack">${TIME.map(r => `<div><b class="sm mono">${r[0]}</b><div class="sm mut">${tu && r[2] !== 'Same' ? r[1] + '<br><span style="color:var(--gold)">Tuition: ' + r[2] + '</span>' : r[1]}</div></div>`).join('')}</div>`;
    h += sec('All 50 days') + `<div class="card"><div class="cal">${P.map((_, i) => {
      const q = plus(START, i), a = onDay(q), k = a.filter(isDone).length, full = a.length && k === a.length;
      return `<button class="${full ? 'l3' : k ? 'l1' : 'l0'} ${q === d ? 'sel' : ''}" style="${q < t && !full && q !== d ? 'border-color:var(--rose)' : ''}" aria-label="Day ${i + 1}, ${k} of ${a.length} done" data-act="plDay" data-v="${q}">${i + 1}</button>`;
    }).join('')}</div><p class="xs mut" style="margin-top:9px">Green is complete. A red outline has pending work.</p></div>`;
    if (Object.keys(p().m).length) h += `<button class="btn w" style="margin-top:12px" data-act="plRestore">Restore original schedule</button>`;
    return h;
  };

  Object.assign(A, {
    plDay({ v }) { ui.pd = clamp(v); render(); scrollTo(0, 0); },
    plTick({ id }) {
      const o = byId(id); if (!o) return;
      if (p().d[id]) { delete p().d[id]; touch(-1); save(); return render(); }
      if (isDone(o)) return toast('This test already has a score logged');
      p().d[id] = today(); touch(1); save(); render();
      const l = onDay(dateOf(o));
      if (l.every(isDone)) { toast('Day complete!'); burst(120); }
      else if (o.f) { toast('Now tick its boxes in Syllabus to start revisions'); burst(40); }
    },
    plPast({ v }) { if (v) pending().forEach(o => p().d[o.id] = dateOf(o)); p().init = true; save(); render(); toast(v ? 'Earlier days ticked' : 'Kept as pending'); },
    plTu({ v }) { if (p().tu[v]) delete p().tu[v]; else p().tu[v] = true; save(); render(); },
    plAdd() { modal('Add my own task', `<form data-form="plAdd" class="stack">${fld('Task', '<input class="inp" name="t" maxlength="140" required>')}${fld('Date', `<input class="inp" type="date" name="date" required min="${START}" max="${LAST}" value="${ui.pd}">`)}<button class="btn pri">Add task</button></form>`); },
    plMove({ id }) {
      const o = byId(id); if (!o) return;
      const from = today() > START ? today() : START;
      modal('Move task', `<form data-form="plMove" class="stack"><input type="hidden" name="id" value="${o.id}"><p><b>${esc(o.t)}</b><br><span class="sm mut">${esc(o.x)}</span></p>${fld('New date', `<input class="inp" type="date" name="date" required min="${from}" max="${LAST}" value="${clamp(dateOf(o) < from ? from : plus(dateOf(o), 1))}">`)}<button class="btn pri">Move</button>${o.k === 'X' ? `<button type="button" class="btn bad" data-act="plDel" data-id="${o.id}">Delete my task</button>` : ''}</form>`);
    },
    plDel({ id }) { p().x = p().x.filter(o => o.id !== id); delete p().d[id]; delete p().m[id]; save(); closeM(); render(); toast('Task deleted'); },
    plTest({ id }) {
      const o = byId(id); if (!o) return;
      if (!linked(o)) { S.tests.push(testOf(o)); save(); }
      A.editTest({ id: 'plan-' + id });
    },
    plSmart() {
      const pe = pending(), tests = pe.filter(o => o.k === 'T'), q = pe.filter(o => o.k !== 'T');
      prop = [];
      for (let d = plus(today(), 1); d <= LAST && prop.length < q.length; d = plus(d, 1)) if (onDay(d).filter(o => !isDone(o)).length < 6) prop.push([q[prop.length], d]);
      const left = q.length - prop.length;
      modal('Suggested reschedule', `<p class="sm mut">One extra task a day, in order. Your planned tasks, tests and revision dates stay where they are.</p><div class="stack" style="margin:14px 0">${prop.map(([o, d]) => `<div class="row"><div class="f1"><b class="sm">${esc(o.t)}</b><div class="xs mut">${esc(o.x)}</div></div><span class="tag">${nice(d)}</span></div>`).join('') || '<p>No pending study tasks to move.</p>'}</div>${left ? `<p class="sm" style="color:var(--rose);margin-bottom:12px">${left} tasks do not fit before 15 Feb. They stay in Pending.</p>` : ''}${tests.length ? `<p class="sm mut" style="margin-bottom:12px">${tests.length} missed test${tests.length > 1 ? 's' : ''} not moved. Pick a date yourself with Move.</p>` : ''}<div class="g2"><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="plApply" ${prop.length ? '' : 'disabled'}>Apply</button></div>`);
    },
    plApply() { prop.forEach(([o, d]) => setDate(o, d)); const n = prop.length; prop = []; p().init = true; save(); closeM(); render(); toast(n + ' tasks rescheduled'); },
    async plRestore() { if (await ask('Restore original schedule?', 'Every moved task goes back to its date in your PDF. Ticks and your own tasks stay.', 'Restore')) { tasks().forEach(o => { if (p().m[o.id]) setDate(o, o.orig); }); save(); render(); toast('Original schedule restored'); } },
    async auto() {
      const l = base.filter(o => o.k === 'T' && !linked(o));
      if (!l.length) return toast('Your plan tests are already loaded');
      if (!await ask('Load plan tests?', `This adds ${l.length} tests from your PDF with their dates. Unscored tests made by the old every-3rd-day button are removed.`, 'Load tests')) return;
      S.tests = S.tests.filter(t => t.done || !/^(Bio \+ Chem|Physics) split$/.test(t.name)).concat(l.map(testOf));
      save(); render(); toast(l.length + ' tests loaded');
    }
  });
  let prop = [];
  const testOf = o => ({ id: 'plan-' + o.id, type: 'split', name: (o.ty === 'bc' ? 'Bio + Chem: ' : 'Physics: ') + o.name, date: dateOf(o), done: false, max: o.ty === 'bc' ? 540 : 180, marks: 0, right: 0, wrong: 0, un: 0, chs: [], weak: '' });
  F.plAdd = d => { if (!d.t.trim()) return toast('Type the task first'); p().x.push({ id: 'x' + uid(), date: d.date, t: d.t.trim() }); ui.pd = d.date; save(); closeM(); render(); toast('Task added'); };
  F.plMove = d => { const o = byId(d.id); if (!o) return closeM(); setDate(o, d.date); save(); closeM(); render(); toast('Moved to ' + nice(d.date)); };

  /* Home card, test button label, high-yield topics, safe copy of the plan */
  const dash0 = V.dash, tests0 = V.tests, card0 = chCard, save0 = save;
  V.dash = () => {
    const d = clamp(today()), l = onDay(d), left = l.filter(o => !isDone(o)), pe = pending().length;
    return `<div class="card glow" style="--c:var(--em);margin-bottom:10px"><div class="row"><div class="f1"><h2>Day ${diff(START, d) + 1} of 50</h2><div class="xs mut">${esc(P[diff(START, d)][0])} · ${l.length - left.length}/${l.length} done${pe ? ` · ${pe} pending` : ''}</div></div><button class="btn s" data-act="tab" data-v="plan">Open plan</button></div>${left.slice(0, 6).map(o => `<div class="row ${o.c ? CM[o.c].s : ''}" style="margin-top:12px"><button class="tick" aria-pressed="false" aria-label="Mark done: ${esc(o.t)}" data-act="plTick" data-id="${o.id}">${ic('check')}</button><div class="f1"><b class="sm">${esc(o.t)}</b><div class="xs mut">${esc(o.x)}</div></div></div>`).join('') || '<p class="sm mut" style="margin-top:10px">Everything for today is done.</p>'}</div>` + dash0().replace('listed 30 more', 'listed 28 more').replace('Mark 30 as done', 'Mark 28 as done');
  };
  V.tests = () => tests0().replace('Schedule a split test every 3rd day', 'Load test dates from my 50-day plan');
  chCard = function (x) {
    const h = card0(x), y = HYD[x.id];
    if (ui.open !== x.id || !y) return h;
    const [c, t] = y.split('|');
    return h.replace('<div class="hr"></div>', () => `<div class="card" style="margin-top:12px;padding:11px"><div class="xs mut"><b>From your research bank</b> · 10-year questions: ${esc(c)}</div>${t ? `<div class="sm" style="margin-top:3px">${esc(t)}</div>` : ''}</div><div class="hr"></div>`);
  };
  save = function () { save0(); try { localStorage.setItem('owa_plan', JSON.stringify(S.plan)); } catch (e) {} };

  ICON.cal = 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4';
  TABS[0][1] = 'Home';
  TABS.splice(1, 0, ['plan', 'Plan', 'cal']);
  save(); render();
  if (window.caches) caches.open('white-alpha-v1').then(c => c.addAll(['plan1.js', 'plan2.js', 'plan3.js'])).catch(() => {});
  window.OWAP3 = 1;
})(); // END OF plan3.js
