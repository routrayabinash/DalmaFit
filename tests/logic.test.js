// Run with: node --test tests/
// Checks the plan, dish swap and home moves logic without a browser or the backend.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const { DISHES, swapOptions, applySwap, dishDietsFor } = require('../app/dishes.js');
const M = require('../app/moves.js');

// Pull calcTargets and buildPlan out of app.js (it is a browser script, not a module).
const src = fs.readFileSync(path.join(__dirname, '../app/app.js'), 'utf8');
const grab = name => { const i = src.indexOf('function ' + name + '('); let d = 0, j = src.indexOf('{', i); for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); } };
const { calcTargets, buildPlan } = new Function(grab('calcTargets') + grab('buildPlan') + 'return { calcTargets, buildPlan };')();
const ING = new Function(src.match(/const ING = \{[^\n]*\};/)[0] + 'return ING;')();

const person = o => { const m = { name:'Test', goal:'lose', sex:'female', age:28, weight:68, height:160, activity:'moderate', diet:'nonveg', nonveg_days:[0,3,5], ...o }; Object.assign(m, calcTargets(m)); m.plan = buildPlan(m); return m; };
const people = [];
for (const goal of ['lose', 'gain', 'maintain']) for (const diet of ['veg', 'egg', 'nonveg']) for (const sex of ['male', 'female']) people.push(person({ goal, diet, sex }));

test('every dish names known ingredients and has an Odia name', () => {
  const ids = new Set();
  for (const d of DISHES) {
    assert.ok(!ids.has(d.id), 'duplicate id ' + d.id); ids.add(d.id);
    assert.ok(/[଀-୿]/.test(d.o), d.id + ' needs Odia text');
    assert.ok(['veg', 'egg', 'meat'].includes(d.d), d.id);
    assert.ok(d.p > 0 && d.p < 60, d.id);
    for (const [k, q] of d.ing) { assert.ok(ING[k], d.id + ' uses unknown ingredient ' + k); assert.ok(q > 0); }
  }
});

test('swaps never break a diet or a veg day', () => {
  for (const m of people) for (const item of m.plan) {
    const opts = swapOptions(item, m), diets = dishDietsFor(item, m);
    for (const o of opts) {
      assert.ok(diets.includes(o.d), `${o.id} offered for ${item.t}`);
      if (m.diet === 'veg') assert.equal(o.d, 'veg');
      if (m.diet === 'egg') assert.notEqual(o.d, 'meat');
      if (!item.k || item.k === 'alt' || item.k === 'eggalt') assert.equal(o.d, 'veg', 'items shown on veg days must stay veg');
      assert.ok(o.g.includes(item.g), 'same meal time');
      assert.ok(Math.abs(o.p - item.p) <= Math.max(4, Math.round(item.p * .35)), 'protein close');
    }
  }
});

test('most protein items have at least one swap', () => {
  for (const m of people) {
    const big = m.plan.filter(i => i.p >= 8), withOpts = big.filter(i => swapOptions(i, m).length > 0);
    assert.ok(withOpts.length / big.length >= 0.8, `${m.goal}/${m.diet}: ${withOpts.length}/${big.length}`);
  }
});

test('a swap keeps the id, meal time and day rule, and can be undone', () => {
  const m = person({ diet:'nonveg', goal:'gain' }), meat = m.plan.find(i => i.k === 'meat');
  const dish = swapOptions(meat, m)[0];
  const p1 = applySwap(m.plan, meat.id, dish), s = p1.find(i => i.id === meat.id);
  assert.equal(s.t, dish.t); assert.equal(s.k, 'meat'); assert.equal(s.g, meat.g); assert.equal(s.p, dish.p);
  const p2 = applySwap(p1, meat.id, swapOptions(s, m).find(x => x.id !== dish.id)), s2 = p2.find(i => i.id === meat.id);
  assert.equal(s2.orig.t, meat.t, 'original kept after a second swap');
  const back = applySwap(p2, meat.id, null).find(i => i.id === meat.id);
  assert.equal(back.t, meat.t); assert.equal(back.p, meat.p); assert.equal(back.orig, undefined);
  assert.equal(p2.length, m.plan.length);
  const rice = m.plan.find(i => i.ts); const back2 = applySwap(applySwap(m.plan, rice.id, DISHES.find(d => d.id === 'dahi')), rice.id, null).find(i => i.id === rice.id);
  assert.equal(back2.ts, rice.ts, 'summer pakhala comes back too');
});

const day = n => { const d = new Date(2026, 11, 13 + n); d.setHours(0, 0, 0, 0); return d; }; // Sun 13 Dec 2026
test('weekly pattern: rest on Sunday, strength Mon/Wed/Fri, heart and core the other days', () => {
  const m = person({});
  assert.equal(M.moveSession(m, day(0), [], {}).moves.length, 0);
  assert.equal(M.moveSession(m, day(0), [], { anyway: true }).moves.length, 3);
  assert.equal(M.moveSession(m, day(1), [], {}).kind, 'strength');
  assert.equal(M.moveSession(m, day(2), [], {}).kind, 'cardio');
  assert.equal(M.moveSession(m, day(1), [], { mins: 20 }).moves.length, 5);
  assert.equal(M.moveSession(m, day(1), [], { mins: 20 }).moves[0].sets, 3);
});

test('start level fits the person', () => {
  assert.equal(M.moveStart(person({ activity:'light' }), 'push'), 1);
  assert.equal(M.moveStart(person({ activity:'moderate' }), 'push'), 2);
  assert.equal(M.moveStart(person({ activity:'heavy' }), 'push'), 3);
  assert.equal(M.moveStart(person({ activity:'heavy', age:55 }), 'push'), 2);
  assert.equal(M.moveStart(person({ activity:'heavy', age:65 }), 'push'), 1);
  assert.equal(M.moveStart(person({ activity:'heavy' }), 'back'), 3);
});

test('older people and higher body weight never get jumping moves', () => {
  for (const o of [{ age:52 }, { age:66 }, { weight:98, height:165 }]) {
    const m = person({ activity:'heavy', ...o });
    for (const fam of Object.keys(M.MOVE_FAMILIES)) {
      const cap = M.moveCap(m, fam);
      for (let lv = 1; lv <= cap; lv++) assert.equal(M.MOVE_FAMILIES[fam].moves[lv - 1].impact, 0, `${fam} L${lv} for ${JSON.stringify(o)}`);
    }
  }
  assert.ok(M.moveCap(person({ age:66 }), 'push') <= 3);
});

test('two good days move you up one level; one day or missed reps do not', () => {
  const m = person({ activity:'light' }), L1 = M.MOVE_FAMILIES.push.moves[0], name = M.moveLogName(L1);
  assert.equal(M.moveLevel(m, 'push', [], {}), 1);
  assert.equal(M.moveLevel(m, 'push', [{ exercise:name, day:'2026-12-01', reps:12, sets:2 }], {}), 1);
  assert.equal(M.moveLevel(m, 'push', [{ exercise:name, day:'2026-12-01', reps:12 }, { exercise:name, day:'2026-12-01', reps:12 }], {}), 1, 'same day twice');
  assert.equal(M.moveLevel(m, 'push', [{ exercise:name, day:'2026-12-01', reps:8 }, { exercise:name, day:'2026-12-03', reps:8 }], {}), 1, 'reps missed');
  assert.equal(M.moveLevel(m, 'push', [{ exercise:name, day:'2026-12-01', reps:12 }, { exercise:name, day:'2026-12-03', reps:12 }], {}), 2);
  assert.equal(M.moveLevel(m, 'push', [{ exercise:name, day:'2026-12-01', reps:12 }, { exercise:name, day:'2026-12-03', reps:12 }], { push:-1 }), 1, 'too hard steps back');
  assert.equal(M.moveLevel(m, 'push', [], { push: 9 }), M.moveCap(m, 'push'), 'never past the cap');
  const plank = M.MOVE_FAMILIES.core.moves[2];
  assert.equal(M.moveLogName(plank), 'Plank (home, seconds)');
  assert.equal(M.moveLogName(M.MOVE_FAMILIES.squat.moves[2]), 'Squat (home)', 'a gym squat never counts as a home move');
  assert.equal(M.moveLevel(m, 'squat', [{ exercise:'Squat', day:'2026-12-01', reps:12, weight:60 }, { exercise:'Squat', day:'2026-12-03', reps:12, weight:60 }], {}), 1);
});

// ---------- body numbers: BMI, body type, training week, cheat day ----------
const BD = require('../app/body.js');

test('BMI uses the Indian ranges and gives a healthy weight range', () => {
  const a = BD.bmiInfo(68, 160); // 26.6
  assert.equal(a.bmi, 26.6); assert.equal(a.band.k, 'obese'); assert.equal(a.lo, 47); assert.equal(a.hi, 58); assert.ok(a.gap > 0);
  assert.equal(BD.bmiInfo(60, 170).band.k, 'healthy');
  assert.equal(BD.bmiInfo(70, 170).band.k, 'over'); // 24.2: healthy on the global scale, overweight on the Indian one
  assert.equal(BD.bmiInfo(48, 170).band.k, 'under'); assert.ok(BD.bmiInfo(48, 170).gap < 0);
  assert.equal(BD.bmiInfo('', 170), null);
  for (const [w, h] of [[30, 230], [250, 120]]) { const p = BD.bmiInfo(w, h).pos; assert.ok(p >= 0 && p <= 1); }
});

test('body type suggestion and macros add up to the calories', () => {
  assert.equal(BD.suggestType(19), 'lean'); assert.equal(BD.suggestType(22), 'athletic'); assert.equal(BD.suggestType(27), 'solid');
  for (const t of Object.keys(BD.BODY_TYPES)) { const m = BD.macros(2000, 110, t), kc = m.p * 4 + m.c * 4 + m.f * 9; assert.ok(Math.abs(kc - 2000) < 60, t + ' ' + kc); }
  assert.ok(BD.macros(2000, 110, 'lean').c > BD.macros(2000, 110, 'solid').c);
  for (const t of Object.values(BD.BODY_TYPES)) { assert.equal(t.diet.length, t.od.length); assert.ok(/[଀-୿]/.test(t.o)); }
});

test('training week: seven days, cheat day replaces its session, goal changes walking time', () => {
  for (const t of Object.keys(BD.TRAIN)) {
    const w = BD.trainWeek(t, 'maintain', 0); assert.equal(w.length, 7); assert.equal(w[0].kind, 'cheat');
    assert.ok(w.filter(x => x.kind === 'strength').length >= 3, t + ' needs 3 strength days');
  }
  const lose = BD.trainWeek('solid', 'lose', -1), keep = BD.trainWeek('solid', 'maintain', -1);
  assert.ok(lose[2].mins > keep[2].mins);
  assert.ok(BD.trainWeek('athletic', 'gain', -1)[2].mins >= 20);
});

test('cheat foods respect diet and veg days', () => {
  assert.ok(BD.cheatFoods('veg', false).every(f => f.d === 'veg'));
  assert.ok(BD.cheatFoods('egg', false).every(f => f.d !== 'meat'));
  assert.ok(BD.cheatFoods('nonveg', false).some(f => f.d === 'meat'));
  assert.ok(BD.cheatFoods('nonveg', true).every(f => f.d === 'veg'));
  assert.ok(BD.CHEAT_FOODS.every(f => /[଀-୿]/.test(f.o)));
  const sun = new Date(2026, 11, 13); // a Sunday
  assert.equal(BD.cheatIn(sun, 0), 0); assert.equal(BD.cheatIn(sun, 3), 3); assert.equal(BD.cheatIn(sun, -1), null);
});

test('body type changes the thali portions, and no body type leaves it as before', () => {
  for (const goal of ['lose', 'gain', 'maintain']) {
    const base = person({ goal }), none = buildPlan({ ...base });
    assert.deepEqual(none, base.plan);
    for (const btype of ['lean', 'athletic', 'solid']) { const p = buildPlan({ ...base, btype }); assert.ok(p.length >= 4); assert.ok(p.every(i => i.id && i.p >= 0)); }
  }
  const m = person({ goal: 'maintain' }), lean = buildPlan({ ...m, btype: 'lean' }), solid = buildPlan({ ...m, btype: 'solid' });
  assert.notDeepEqual(lean.map(i => i.t), solid.map(i => i.t));
});
