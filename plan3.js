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
    if (!p().init && pe.length) h += `<div class="card glow" style="--c:var(--pur);margin-bottom:12px"><b>Did you finish the days before today?</b><p class="sm mut" style="margin:4px 0 10px">The plan started on 28 Dec. ${pe.length} earlier tasks are not ticked.</p><div class="wrap"><button class="btn s pri" data-act="plPast" data-v="1">Yes, tick them all</button><button class="btn s" data-act="plPast" data-v="">No, keep them pending</button></div></di
