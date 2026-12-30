'use strict';
/* ===== LOAD + SAVE ===== */
let S;
try { S = clean(JSON.parse(localStorage.getItem(KEY))); }
catch (e) { try { localStorage.setItem(KEY + '_bad', localStorage.getItem(KEY) || ''); } catch (_) {} S = fresh(); }
let tested = new Set();
const recalc = () => { tested = new Set(S.tests.filter(t => t.done && t.type === 'topic').flatMap(t => t.chs)); };
function save() { recalc(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Phone storage may be full.'); } }
save();
const ui = { tab: 'dash', sub: 'phy', grp: 'all', st: 'all', q: '', open: null, rev: 'all', heat: 'month', month: today().slice(0, 7), day: today(), last: today() };
const day = d => S.days[d] ||= { h: {}, f: 0, g: 0, a: 0 };
const touch = n => { const d = day(today()); d.a = Math.max(0, d.a + n); };

/* ===== LOGIC ===== */
const nCore = id => CORE.filter(k => S.ch[id].c[k]).length;
const at60 = id => nCore(id) === 4;
const pct = id => { const n = nCore(id); return n < 4 ? n * 15 : 60 + REV.filter(r => S.ch[id].rev[r]).length * 10 + (tested.has(id) ? 10 : 0); };
const stat = id => { const p = pct(id); return p === 100 ? 'full' : p >= 60 ? 'rev' : S.ch[id].start || p ? 'prog' : 'new'; };
const avg = l => l.length ? Math.round(l.reduce((a, x) => a + pct(x.id), 0) / l.length) : 0;
function revs() {
  const t = today(), o = [];
  CH.forEach(x => {
    const c = S.ch[x.id];
    if (at60(x.id) && c.d60) REV.forEach(n => { const due = plus(c.d60, n); o.push({ x, n, due, done: c.rev[n], left: diff(t, due) }); });
  });
  return o.sort((a, b) => a.due.localeCompare(b.due));
}
const dailies = () => CH.map(x => ({ x, c: S.ch[x.id] })).filter(o => at60(o.x.id) && o.c.d60).map(o => ({ ...o, n: diff(o.c.d60, today()) })).filter(o => o.n >= 0 && o.n <= 7);
const dueNow = () => revs().filter(r => !r.done && r.left <= 0);
const dailyDue = () => dailies().filter(o => o.n >= 1 && !o.c.daily[o.n]);
const active = d => { const o = S.days[d]; return !!o && (o.a > 0 || o.f > 0 || !!(o.h.s1 || o.h.s2 || o.h.s3)); };
function streak() { let d = today(), n = 0; if (!active(d)) d = plus(d, -1); while (active(d)) { n++; d = plus(d, -1); } return n; }
function level(d) {
  const o = S.days[d]; if (!o) return 0;
  const p = Object.values(o.h).filter(Boolean).length + Math.min(2, Math.floor(o.f / 60)) + (o.a > 0 ? 1 : 0);
  return p === 0 ? 0 : p < 3 ? 1 : p < 5 ? 2 : p < 7 ? 3 : 4;
}
const LANES = [['Physics · Class 12', 'pa'], ['Physics · Class 11', 'pb'], ['Biology', 'bio'], ['Chemistry', 'c']];
function nextIn(k) {
  const l = CH.filter(x => k === 'bio' ? x.s === 'zoo' || x.s === 'bot' : x.id.startsWith(k)).filter(x => !at60(x.id));
  return l.find(x => stat(x.id) === 'prog') || l[0];
}

/* ===== SHARED PIECES ===== */
const ring = (p, size, fs) => `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9155" stroke="#1A2344"/><circle cx="18" cy="18" r="15.9155" stroke="var(--c)" stroke-linecap="round" stroke-dasharray="${p} 100" ${p ? '' : 'opacity="0"'}/></svg><b style="font-size:${fs}px">${p}%</b></div>`;
const sec = (t, r = '') => `<div class="sec"><h2>${t}</h2>${r}</div>`;
const none = t => `<div class="card mut sm">${t}</div>`;
const cdBox = (t, date, end, c, note) => `<div class="card glow" style="--c:${c}"><div class="xs mut" style="font-weight:700">${t}</div><div class="row" style="align-items:baseline;gap:5px;margin-top:4px"><span class="big mono" data-cd="${date}" data-end="${end}" style="color:var(--c)">0</span><span class="sm mut">days</span></div><div class="mono sm" data-hms="${date}" data-end="${end}"></div><div class="xs mut" style="margin-top:4px">${note}</div></div>`;
function revCard(r) {
  const c = r.left < 0 ? 'var(--rose)' : r.left === 0 ? 'var(--gold)' : 'var(--cyan)';
  const s = r.left < 0 ? `Overdue by ${-r.left} day${r.left === -1 ? '' : 's'}` : r.left === 0 ? 'Due today' : `In ${r.left} day${r.left === 1 ? '' : 's'} · ${long(r.due)}`;
  return `<div class="card row" style="--c:${c};border-left:4px solid var(--c)"><div class="f1"><b>${esc(r.x.n)}</b><div class="sm mut">${SUBJ[r.x.s]} · Day ${r.n} revision</div><span class="tag" style="margin-top:5px">${s}</span></div>${r.left <= 0 ? `<button class="tick" aria-pressed="false" aria-label="Complete Day ${r.n} revision of ${esc(r.x.n)}" data-act="rev" data-id="${r.x.id}" data-n="${r.n}">${ic('check')}</button>` : `<span class="mut" title="Unlocks on its date">${ic('lock')}</span>`}</div>`;
}
const dailyRow = o => `<div class="card row ${o.x.s}"><div class="f1"><b>${esc(o.x.n)}</b><div class="sm mut">Quick review · day ${o.n} of 7</div></div><button class="tick" aria-pressed="false" aria-label="Complete quick review of ${esc(o.x.n)}" data-act="daily" data-id="${o.x.id}" data-n="${o.n}">${ic('check')}</button></div>`;

/* ===== DASHBOARD ===== */
const V = {};
V.dash = () => {
  const all = avg(CH), t = today(), due = dueNow(), dd = dailyDue(), d = S.days[t] || { f: 0 };
  const bc = CH.filter(x => x.s !== 'phy' && !at60(x.id)).length, left = diff(t, S.set.target) + 1;
  const tt = S.tests.filter(x => !x.done && x.date <= t).sort((a, b) => a.date.localeCompare(b.date));
  let h = `<div class="g2">${cdBox('Bio + Chem target', S.set.target, 1, 'var(--gold)', 'Ends ' + long(S.set.target))}${cdBox('NEET-UG 2027', S.set.neet, 0, 'var(--cyan)', long(S.set.neet) + ' · edit in Settings')}</div>`;
  if (!S.set.setup) h += `<div class="card glow" style="--c:var(--pur);margin-top:10px"><b>Already finished some chapters?</b><p class="sm mut" style="margin:4px 0 10px">Your earlier plan listed 30 more Chemistry and Biology chapters as done. Mark them at 60% in one tap.</p><div class="wrap"><button class="btn s pri" data-act="earlier">Mark 30 as done</button><button class="btn s" data-act="skipSetup">Not now</button></div></div>`;
  h += `<div class="card row" style="margin-top:10px;gap:16px">${ring(all, 96, 21)}<div class="f1"><h2>Overall progress</h2><p class="sm mut">${CH.filter(x => at60(x.id)).length} of ${CH.length} chapters at 60% or more</p><div class="wrap" style="margin-top:8px"><span class="tag" style="--c:var(--gold)">${streak()} day streak</span><span class="tag" style="--c:var(--em)">${Math.floor(d.f / 60)}h ${d.f % 60}m focus today</span></div></div></div>`;
  h += `<div class="g2" style="margin-top:10px">${Object.keys(SUBJ).map(s => {
    const l = CH.filter(x => x.s === s), p = avg(l);
    return `<button class="card ${s}" style="text-align:left" data-act="goSub" data-v="${s}"><div class="row"><b class="f1">${SUBJ[s]}</b><b style="color:var(--c)">${p}%</b></div><div class="bar"><i style="width:${p}%"></i></div><div class="xs mut" style="margin-top:7px">${l.filter(x => at60(x.id)).length}/${l.length} at 60%+</div></button>`;
  }).join('')}</div>`;
  h += `<p class="sm mut" style="margin-top:12px">${bc === 0 ? 'Biology and Chemistry are all at 60%. Target met.' : left > 0 ? `${bc} Bio and Chem chapters left in ${left} day${left === 1 ? '' : 's'}: about ${(bc / left).toFixed(1)} a day.` : `${bc} Bio and Chem chapters left. The target date has passed, so set a new one in Settings.`}</p>`;
  h += sec("Today's due revisions", due.length + dd.length ? `<button class="btn s" data-act="tab" data-v="revs">See all</button>` : '');
  h += due.length + dd.length ? `<div class="stack">${due.slice(0, 4).map(revCard).join('')}${dd.slice(0, 4).map(dailyRow).join('')}</div>` : none('Nothing due. Revisions appear once a chapter reaches 60%.');
  if (tt.length) h += sec('Tests to take') + `<div class="stack">${tt.slice(0, 3).map(testCard).join('')}</div>`;
  h += sec('Study next') + `<div class="stack">${LANES.map(([n, k]) => {
    const x = nextIn(k);
    if (!x) return `<div class="card sm"><b>${n}</b><div class="mut">Every chapter is at 60% or more.</div></div>`;
    return `<button class="card row ${x.s}" style="text-align:left;width:100%" data-act="go" data-id="${x.id}"><div class="f1"><div class="xs mut" style="font-weight:700">${n}</div><b>${esc(x.n)}</b><div class="xs mut">${stat(x.id) === 'prog' ? 'In progress' + (S.ch[x.id].start ? ' · started ' + nice(S.ch[x.id].start) : '') : 'Ready to start'}</div></div><span class="mut">${ic('right')}</span></button>`;
  }).join('')}</div>`;
  if (diff(S.set.backup || S.set.begin, t) >= 7) h += `<div class="card row" style="margin-top:16px"><div class="f1 sm">It has been a week since your last backup.</div><button class="btn s" data-act="export">Back up</button></div>`;
  return h;
};
window.OWA2 = 1; // END OF app2.js
