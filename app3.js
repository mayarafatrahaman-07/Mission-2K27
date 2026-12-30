'use strict';
/* ===== SYLLABUS ===== */
V.syl = () => {
  const l = CH.filter(x => x.s === ui.sub), gs = [...new Set(l.map(x => x.g))];
  return `<h1>Syllabus</h1><div class="wrap" style="margin-top:12px">${Object.keys(SUBJ).map(s => `<button class="chip ${s}" aria-pressed="${ui.sub === s}" data-act="sub" data-v="${s}">${SUBJ[s]}</button>`).join('')}</div>
  <div class="${ui.sub}" style="display:grid;grid-template-columns:repeat(${gs.length},1fr);gap:8px;margin-top:12px">${gs.map(g => {
    const k = l.filter(x => x.g === g), p = avg(k);
    return `<button class="card" style="padding:11px;text-align:left;${ui.grp === g ? 'border-color:var(--c)' : ''}" aria-pressed="${ui.grp === g}" data-act="grp" data-v="${g}"><b class="sm">${g}</b><div class="xs mut">${k.filter(x => at60(x.id)).length}/${k.length} · ${p}%</div><div class="bar"><i style="width:${p}%"></i></div></button>`;
  }).join('')}</div>
  <input class="inp" style="margin-top:12px" type="search" placeholder="Search ${SUBJ[ui.sub]} chapters" aria-label="Search chapters" value="${esc(ui.q)}" data-input="q">
  <div class="wrap" style="margin-top:10px">${[['all', 'All'], ['new', 'Not started'], ['prog', 'In progress'], ['rev', 'Revision'], ['full', 'Complete']].map(([k, n]) => `<button class="chip" aria-pressed="${ui.st === k}" data-act="st" data-v="${k}">${n}</button>`).join('')}</div>
  <div id="list">${sylList()}</div>`;
};
function sylList() {
  const q = ui.q.trim().toLowerCase();
  const l = CH.filter(x => x.s === ui.sub && (ui.grp === 'all' || x.g === ui.grp) && (ui.st === 'all' || stat(x.id) === ui.st) && (!q || x.n.toLowerCase().includes(q)));
  if (!l.length) return `<div style="margin-top:14px">${none('No chapters match.')}</div>`;
  return [...new Set(l.map(x => x.g))].map(g => sec(g) + `<div class="stack">${l.filter(x => x.g === g).map(chCard).join('')}</div>`).join('');
}
function chCard(x) {
  const c = S.ch[x.id], p = pct(x.id), o = ui.open === x.id, s = stat(x.id), t = today();
  const line = { new: x.id === 'za01' ? 'Start here' : 'Not started', prog: 'In progress' + (c.start ? ' · started ' + nice(c.start) : ''), rev: c.base && !c.d60 ? 'Base done' : 'In revision', full: 'Complete' }[s];
  let h = `<div class="card ${x.s} ${s === 'prog' || (x.id === 'za01' && s === 'new') ? 'glow' : ''}" style="padding:0" id="c-${x.id}"><button class="row" style="width:100%;border:0;background:none;text-align:left;padding:12px 14px" data-act="open" data-id="${x.id}" aria-expanded="${o}">${ring(p, 48, 12)}<span class="f1"><b style="display:block;line-height:1.3">${esc(x.n)}</b><span class="xs mut">${line}</span></span></button>`;
  if (!o) return h + '</div>';
  h += `<div style="padding:0 14px 16px">${s === 'new' ? `<button class="btn s w" style="margin-bottom:10px" data-act="start" data-id="${x.id}">Start chapter today</button>` : ''}
    <div class="g2" style="gap:8px">${CORE.map(k => `<button class="core" aria-pressed="${c.c[k]}" data-act="core" data-id="${x.id}" data-k="${k}"><span class="m">${ic('check')}</span><span style="min-width:0"><b>${LBL[x.s][k][0]}</b><span class="xs mut">${esc(LBL[x.s][k][1])}</span></span></button>`).join('')}</div>`;
  if (EXTRA[x.s]) h += `<div class="row" style="margin-top:10px"><span class="xs mut">Extra practice</span>${Object.entries(EXTRA[x.s]).map(([k, n]) => `<button class="chip" aria-pressed="${!!c.x[k]}" data-act="extra" data-id="${x.id}" data-k="${k}">${n}</button>`).join('')}</div>`;
  h += '<div class="hr"></div>';
  if (!at60(x.id)) h += `<div class="row sm mut">${ic('lock')}<span>The last 40% unlocks at 60%: three revisions and a topic test, 10% each.</span></div><button class="btn s" style="margin-top:12px" data-act="base" data-id="${x.id}">Mark base done, no reminders</button>`;
  else {
    h += c.d60 ? `<div class="wrap">${REV.map(n => {
      const due = plus(c.d60, n), dn = c.rev[n];
      return `<button class="chip" aria-pressed="${!!dn}" ${!dn && due > t ? 'disabled' : ''} data-act="rev" data-id="${x.id}" data-n="${n}">Day ${n} · ${dn ? 'done' : nice(due)}</button>`;
    }).join('')}</div><label style="display:block;margin-top:12px"><span class="lbl">Reached 60% on (moves the schedule)</span><input class="inp" type="date" max="${t}" value="${c.d60}" data-change="d60" data-id="${x.id}"></label>` : `<p class="sm mut">Base done. Start the revision cycle when you are ready.</p><button class="btn s pri" style="margin-top:8px" data-act="cycle" data-id="${x.id}">Start 7-15-30 cycle today</button>`;
    h += `<button class="btn s w" style="margin-top:12px" data-act="test" data-type="topic" data-ch="${x.id}">${tested.has(x.id) ? 'Topic test done. Add another' : 'Log or schedule a topic test (+10%)'}</button>`;
  }
  return h + '</div></div>';
}

/* ===== REVISIONS ===== */
V.revs = () => {
  const a = revs().filter(r => !r.done), o = a.filter(r => r.left < 0), d = a.filter(r => r.left === 0), u = a.filter(r => r.left > 0), dl = dailies();
  const chip = (k, n, c, q) => `<button class="chip" style="--c:${c}" aria-pressed="${ui.rev === k}" data-act="revF" data-v="${k}">${n} ${q}</button>`;
  const block = (k, t, l, m) => ui.rev === 'all' || ui.rev === k ? sec(t) + (l.length ? `<div class="stack">${l.map(revCard).join('')}</div>` : none(m)) : '';
  const quick = dl.length ? `<div class="stack">${dl.map(({ x, c, n }) => `<div class="card ${x.s}"><b>${esc(x.n)}</b><div class="xs mut">${SUBJ[x.s]} · ${n ? `day ${n} of 7` : 'starts tomorrow'}</div><div class="dots">${[1, 2, 3, 4, 5, 6, 7].map(i => `<button class="${c.daily[i] ? 'on' : i === n ? 'now' : i < n ? 'miss' : ''}" ${i > n ? 'disabled' : ''} aria-pressed="${!!c.daily[i]}" aria-label="Day ${i} quick review" data-act="daily" data-id="${x.id}" data-n="${i}">${i}</button>`).join('')}</div></div>`).join('')}</div>` : none('When a chapter hits 60%, its 7 daily micro-reviews show here.');
  return `<h1>Revisions</h1><div class="wrap" style="margin-top:12px">${chip('all', 'All', 'var(--ink)', a.length)}${chip('due', 'Due Today', 'var(--gold)', d.length)}${chip('over', 'Overdue', 'var(--rose)', o.length)}${chip('up', 'Upcoming', 'var(--cyan)', u.length)}</div>
  ${block('over', 'Overdue', o, 'Nothing overdue.')}${block('due', 'Due Today', d, 'No Day 7, 15 or 30 revision due today.')}
  ${ui.rev === 'all' || ui.rev === 'due' ? sec('7-day quick reminders') + quick : ''}
  ${block('up', 'Upcoming', u, 'No upcoming revisions yet.')}`;
};

/* ===== TESTS ===== */
V.tests = () => {
  const p = S.tests.filter(t => !t.done).sort((a, b) => a.date.localeCompare(b.date)), d = S.tests.filter(t => t.done).sort((a, b) => a.date.localeCompare(b.date));
  const ready = CH.filter(x => at60(x.id) && !tested.has(x.id)), sc = d.map(t => t.marks / t.max * 100);
  let g = '';
  if (sc.length > 1) {
    const pts = sc.map((v, i) => [10 + i * 300 / (sc.length - 1), 95 - Math.max(0, Math.min(100, v)) * .85]);
    g = `<svg viewBox="0 0 320 105" style="width:100%;margin-top:12px" role="img" aria-label="Score trend in percent"><path d="M10 95H310M10 52.5H310M10 10H310" stroke="#26315C" fill="none"/><polyline points="${pts.map(q => q.map(n => n.toFixed(1)).join()).join(' ')}" fill="none" stroke="#F5C451" stroke-width="2.5" stroke-linejoin="round"/>${pts.map(q => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.5" fill="#F5C451"/>`).join('')}</svg><div class="xs mut">Score % per test, oldest to newest</div>`;
  }
  return `<h1>Tests</h1><div class="g2" style="margin-top:12px"><button class="btn pri" data-act="test" data-type="split">${ic('plus')}Split 3rd-Day</button><button class="btn" data-act="test" data-type="topic">${ic('plus')}Topic-Matched</button></div>
  <button class="btn w" style="margin-top:10px" data-act="auto">Schedule a split test every 3rd day</button>
  ${d.length ? `<div class="card" style="margin-top:12px"><div class="row"><div class="f1"><div class="big">${Math.round(sc.reduce((a, b) => a + b, 0) / sc.length)}%</div><div class="xs mut">average</div></div><div class="f1"><div class="big">${Math.round(Math.max(...sc))}%</div><div class="xs mut">best</div></div><div class="f1"><div class="big">${d.length}</div><div class="xs mut">taken</div></div></div>${g}</div>` : ''}
  ${sec('Ready for a topic test')}${ready.length ? `<p class="sm mut" style="margin-bottom:8px">Each one adds 10% to its chapter.</p><div class="wrap">${ready.slice(0, 12).map(x => `<button class="chip ${x.s}" data-act="test" data-type="topic" data-ch="${x.id}">${esc(x.n)}</button>`).join('')}</div>${ready.length > 12 ? `<p class="xs mut" style="margin-top:8px">and ${ready.length - 12} more. Pick any chapter in the Topic-Matched form.</p>` : ''}` : none('Chapters unlock here at 60%.')}
  ${sec('Scheduled')}${p.length ? `<div class="stack">${p.map(testCard).join('')}</div>` : none('No tests scheduled.')}
  ${sec('Results')}${d.length ? `<div class="stack">${d.slice().reverse().map(testCard).join('')}</div>` : none('Log your first test to see marks, accuracy and weak topics.')}`;
};
function testCard(t) {
  const a = t.right + t.wrong ? Math.round(t.right / (t.right + t.wrong) * 100) : null, late = !t.done && t.date < today();
  return `<div class="card" style="--c:${t.type === 'topic' ? 'var(--pur)' : 'var(--gold)'}"><div class="row" style="align-items:flex-start"><div class="f1"><span class="tag">${t.type === 'topic' ? 'Topic-Matched' : 'Split 3rd-Day'}</span><div style="font-weight:700;margin-top:5px">${esc(t.name || 'Untitled test')}</div><div class="xs" style="color:${late ? 'var(--rose)' : 'var(--mut)'}">${long(t.date)}${late ? ' · not taken yet' : ''}</div></div>${t.done ? `<div style="text-align:right"><b style="font-size:20px">${t.marks}</b><span class="mut sm">/${t.max}</span></div>` : ''}<button class="btn s" data-act="editTest" data-id="${esc(t.id)}">${t.done ? 'Edit' : 'Log'}</button></div>
  ${t.done ? `<div class="wrap" style="margin-top:9px">${a !== null ? `<span class="tag" style="--c:var(--em)">${a}% accuracy</span>` : ''}<span class="tag" style="--c:var(--rose)">${t.wrong} wrong</span><span class="tag" style="--c:var(--cyan)">${t.un} unattempted</span></div>` : ''}${t.chs.length ? `<div class="xs mut" style="margin-top:8px">${t.chs.map(i => esc(CM[i].n)).join(', ')}</div>` : ''}${t.weak ? `<div class="sm" style="margin-top:8px"><b>Weak:</b> ${esc(t.weak)}</div>` : ''}</div>`;
}
window.OWA3 = 1; // END OF app3.js
