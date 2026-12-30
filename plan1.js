'use strict';
/* Matches the chapter list to the 82 units in the PDF, keeps plan data safe, holds days 1-25 */
(function () {
  const rm = id => { CH.splice(CH.findIndex(x => x.id === id), 1); delete CM[id]; };
  const ins = (at, x) => { CH.splice(at, 0, x); CM[x.id] = x; };
  const idx = id => CH.findIndex(x => x.id === id);
  CM.co01.n = 'GOC, IUPAC & Isomerism'; rm('co02'); rm('co03'); BASE.splice(1);
  CM.ci01.n = 'Periodicity & Redox'; rm('cp06');
  CM.cp04.n = 'Chemical & Ionic Equilibrium'; rm('cp05');
  CM.pb12.n = 'KTG & Thermodynamics'; rm('pb13');
  CM.pb03.n = 'Motion in a Plane';
  CM.pa14.n = 'Semiconductors & Practicals';
  CM.co10.n = 'Purification & Practical Organic';
  ins(idx('co10') + 1, { id: 'co11', s: 'chem', g: 'Inorganic', n: 'Salt Analysis & Practicals', e: false });
  ins(idx('pb01'), { id: 'pb16', s: 'phy', g: 'Class 11', n: 'Basic Maths & Vectors', e: false });

  const empty = () => ({ d: {}, m: {}, tu: {}, x: [], init: false });
  const dates = o => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => /^[\w-]{1,30}$/.test(k) && isD(v)));
  const fresh0 = fresh, clean0 = clean;
  fresh = function () { const b = fresh0(); b.plan = empty(); return b; };
  clean = function (r) {
    const b = clean0(r); let p = r && r.plan;
    if (!p) { try { p = JSON.parse(localStorage.getItem('owa_plan')); } catch (e) {} }
    p = p || {};
    b.plan = { d: dates(p.d), m: dates(p.m), tu: {}, x: [], init: !!p.init };
    Object.keys(p.tu || {}).forEach(k => { if (isD(k) && p.tu[k]) b.plan.tu[k] = true; });
    if (Array.isArray(p.x)) b.plan.x = p.x.filter(o => o && /^x\w+$/.test(o.id) && isD(o.date)).map(o => ({ id: o.id, date: o.date, t: String(o.t || 'Task').slice(0, 140) }));
    return b;
  };
})();

/* 'id' = chapter, '!' = finishes the chapter, T = test, R = revision */
window.PLAN = [
  ['Mix kickoff', 'pa01|Gauss law, flux, DPP', 'pb16|Fast recap: calculus + graphs', 'za01|0:00–2:45: male/female system, NCERT', 'co04|0:00–1:30: alkanes, DPP', 'R|Chem Thermo formulas'],
  ['Electric Charges lock', 'pa01!|Electric dipole, full KPP + PYQ lock', 'pb16!|Dot/cross product + 25 star Qs', 'za01|2:45–5:30: gametogenesis, menstrual cycle, DPP', 'co04|1:30–3:00: alkenes, Markovnikov, DPP'],
  ['Bio + Chem #1', 'pa02|E = −dV/dr, equipotential, DPP', 'pb01|Dimensions, significant figures', 'za01!|5:30–end: fertilisation, pregnancy, MTG 80 Qs', 'T|bc|PW NRTS Ph-1 Test 2'],
  ['Hydrocarbons lock', 'pa02|Dipole potential, conductors, DPP', 'pb01!|% error, vernier, screw gauge, PYQs', 'co04!|3:00–end: ozonolysis, alkynes, benzene, MTG/PYQ', 'ba03|DNA structure, packaging'],
  ['Physics test #1', 'pa02|Parallel plate, series/parallel, energy, KPP', 'pb02|0:00–2:00: average speed/velocity, calculus 1D', 'ba03|Griffith, Hershey–Chase, replication, NCERT', 'T|phy|PW NRTS Ph-1 Test 2|Basic Maths, Vectors, Units'],
  ['Capacitance lock', 'pa02!|Dielectrics, RC circuits, full PYQ lock', 'pb02|2:00–4:15: free fall, motion under gravity', 'ba03|Transcription, genetic code, translation, DPP', 'co05|0:00–1:15: preparation, C–X bond, DPP', 'R|Coordination Compounds'],
  ['Bio + Chem #2', "pa03|Drift velocity, mobility, Ohm's law, DPP", 'pb02!|4:15–end: 1D graphs, relative motion, PYQs', 'ba03!|Lac operon, HGP, fingerprinting, MTG 90 Qs', 'T|bc|Yakeen 2.0 NEET-3'],
  ['Physics test #2', 'pa03|KCL/KVL, series/parallel, symmetry, DPP', 'pb03|0:00–2:00: projectile motion part 1', 'co05|1:15–2:30: SN1 vs SN2, E1/E2, DPP', 'T|phy|Allen Leader Minor-1|Basic Maths, Vectors, Units, Electrostatics', 'R|Electric Charges, Basic Maths & Vectors (7d)'],
  ['Sexual reproduction', 'pa03|Cell grouping, Wheatstone, power/bulbs, KPP', 'pb03|2:00–4:15: relative 2D, river-boat, rain-man', 'ba01|Flower, micro/megasporogenesis, NCERT', 'co05|2:30–3:45: haloarenes, benzyne, Grignard, DPP', 'R|Human Reproduction (7d)'],
  ['Bio + Chem #3', 'pa03!|Metre bridge, galvanometer, full PYQ lock', 'pb03!|4:15–end: circular kinematics, PYQs', 'za02|0:00–2:25: contraceptives, IUDs, MTP', 'T|bc|Allen Leader Minor-1'],
  ['Physics test #3', 'pa04|Biot–Savart, wire, loop, ring, DPP', 'pb04|0:00–1:50: FBD, pulley, tension', 'za02!|2:25–end: STDs, ART, MTG 70 Qs', 'T|phy|Allen Leader Minor-2|Kinematics, Current Electricity', 'R|Units, Hydrocarbons (7d)'],
  ['Haloalkanes lock', "pa04|Ampere's law, solenoid, toroid, DPP", 'pb04|1:50–3:40: spring, pseudo force, constraints', 'ba01|Pollination, double fertilisation, endosperm, DPP', 'co05!|3:45–end: DDT/freons, MTG 70 Qs, PYQs'],
  ['Bio + Chem #4', 'pa04|Lorentz force, circular/helical path, KPP', 'pb04|3:40–5:30: friction, inclined plane', 'ba01!|Seed, fruit, apomixis, MTG 75 Qs', 'T|bc|PW NRTS Ph-1 Test 4'],
  ['Magnetism + NLM lock', 'pa04!|Parallel wires, torque, MCG, full PYQ lock', 'pb04!|5:30–end: circular dynamics, full PYQ lock', 'bb03|Algae, bryophytes, NCERT tables, DPP', 'R|Potential & Capacitance, Motion 1D, Molecular Basis (7d)'],
  ['Physics test #4', 'pa05|Bar magnet, dipole in uniform field, DPP', 'pb05|0:00–1:50: work-energy theorem, conservative forces', 'bb03!|Pteridophytes, gymnosperms, MTG 70 Qs', 'T|phy|Allen Leader Minor-3|NLM, Friction, Capacitor', 'R|Electric Charges, Basic Maths & Vectors (15d)'],
  ['Genetics start', 'pa05!|Dia/para/ferro substances, PYQs', 'pb05|1:50–3:45: potential energy, equilibrium, power', 'ba02|Mendel, monohybrid/dihybrid, ABO', 'co06|0:00–1:10: alcohols, dehydration, DPP', 'R|Human Reproduction (15d)'],
  ['Bio + Chem #5', 'pa06|Flux, Faraday, Lenz law, DPP', 'pb05!|3:45–end: vertical circular motion, full PYQ lock', 'ba02|Pleiotropy, polygenic, linkage, recombination', 'T|bc|Allen Leader Minor-2'],
  ['Physics test #5', 'pa06|Motional EMF, rotating rod, induced E, KPP', 'pb06|0:00–1:45: COM calculation and motion', 'za04|0:00–2:00: diseases, dengue, chikungunya', 'T|phy|Allen Leader Minor-4|WPE, Circular Motion, Magnetism', 'R|Current Electricity, Reproductive Health (7d)'],
  ['EMI lock', 'pa06!|Self/mutual inductance, LR circuits, full PYQ lock', 'pb06|1:45–3:30: momentum conservation, head-on collision', 'co06|1:10–2:20: Lucas test, phenol acidity, DPP', 'ba02|Sex determination, mutation, pedigree', 'R|Haloalkanes, Sexual Reproduction (7d)'],
  ['Bio + Chem #6', 'pa07|Avg/RMS, pure R, L, C phasors, DPP', 'pb06!|3:30–end: oblique colli
