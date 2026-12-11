// DalmaFit: Home moves. Short, no-equipment sessions that start easy and step up as you do them.
// Each family is a ladder from easiest (level 1) to hardest. A move has reps, or secs for a timed hold.
// side: true means the reps or seconds are for each side.
const MOVE_FAMILIES = {
  squat: { t:'Legs', o:'ଗୋଡ଼', moves:[
    { n:'Chair sit-to-stand', reps:10, cue:'Sit on a chair, stand up without using your hands, sit back slowly.', impact:0 },
    { n:'Half squat', reps:12, cue:'Feet hip-width, sit back halfway as if to a high chair, chest up.', impact:0 },
    { n:'Squat', reps:12, cue:'Sit back and down until thighs are level with the floor, knees over toes.', impact:0 },
    { n:'Split squat', reps:8, side:true, cue:'One foot forward, one back. Lower the back knee towards the floor.', impact:0 },
    { n:'Jump squat', reps:10, cue:'Squat, then jump up softly and land with bent knees.', impact:1 },
  ]},
  push: { t:'Chest and arms', o:'ଛାତି ଓ ବାହୁ', moves:[
    { n:'Wall push-up', reps:12, cue:'Hands on the wall at shoulder height, bend your elbows, push back.', impact:0 },
    { n:'Incline push-up', reps:10, cue:'Hands on a bed or table edge, body straight, lower your chest to it.', impact:0 },
    { n:'Knee push-up', reps:10, cue:'Knees on the floor, body straight from knees to head.', impact:0 },
    { n:'Push-up', reps:8, cue:'Body straight like a plank, chest close to the floor, push up.', impact:0 },
    { n:'Feet-up push-up', reps:8, cue:'Feet on a step or bed, hands on the floor, slow on the way down.', impact:0 },
  ]},
  glute: { t:'Hips', o:'ଅଣ୍ଟା', moves:[
    { n:'Glute bridge', reps:12, cue:'Lie on your back, knees bent. Push hips up, squeeze, lower slowly.', impact:0 },
    { n:'Bridge hold', secs:30, cue:'Hold your hips up in the bridge. Keep breathing.', impact:0 },
    { n:'Single-leg bridge', reps:8, side:true, cue:'One foot on the floor, the other leg straight up. Push hips up.', impact:0 },
    { n:'Hip thrust on the bed', reps:12, cue:'Upper back on the bed edge, feet on the floor. Push hips up to a flat line.', impact:0 },
  ]},
  core: { t:'Core', o:'ପେଟ', moves:[
    { n:'Dead bug', reps:8, side:true, cue:'On your back, arms up. Lower the opposite arm and leg slowly, back flat.', impact:0 },
    { n:'Knee plank', secs:20, cue:'Forearms and knees on the floor, body straight, tummy tight.', impact:0 },
    { n:'Plank', secs:30, cue:'Forearms and toes on the floor, body straight from head to heels.', impact:0 },
    { n:'Plank shoulder taps', reps:16, cue:'High plank on your hands. Tap one shoulder, then the other, hips still.', impact:0 },
    { n:'Side plank', secs:20, side:true, cue:'On one forearm, body straight sideways, hips up.', impact:0 },
  ]},
  back: { t:'Back', o:'ପିଠି', moves:[
    { n:'Bird dog', reps:8, side:true, cue:'On hands and knees, reach one arm and the opposite leg out long.', impact:0 },
    { n:'Superman hold', secs:20, cue:'Lie face down, lift arms and legs a little off the floor, hold.', impact:0 },
    { n:'Superman pulses', reps:12, cue:'Face down, lift arms and legs, lower a little and lift again.', impact:0 },
  ]},
  cardio: { t:'Heart', o:'ହୃଦୟ', moves:[
    { n:'Marching on the spot', secs:45, cue:'Lift knees to hip height, swing your arms.', impact:0 },
    { n:'Stair step-ups', secs:45, cue:'Step up on one stair and down again, change the leading foot each minute.', impact:0 },
    { n:'Step jacks', secs:40, cue:'Step one foot out while arms go up, step back, other side.', impact:0 },
    { n:'Jumping jacks', secs:40, cue:'Jump feet out and arms up, jump back in. Land softly.', impact:1 },
    { n:'Burpees', reps:8, cue:'Squat, hands down, step or jump back to plank, come back up, stand tall.', impact:1 },
  ]},
};
const WARMUP = [
  { n:'Arm circles', secs:30, cue:'Big slow circles, forwards then back.' },
  { n:'Marching on the spot', secs:45, cue:'Easy pace, loosen up.' },
  { n:'Hip circles', secs:30, cue:'Hands on hips, draw big circles.' },
];
// Sunday: rest day with a walk. Mon/Wed/Fri: strength. Tue/Thu/Sat: heart, core and back.
const MOVE_DAYS = { 0:'rest', 1:'strength', 2:'cardio', 3:'strength', 4:'cardio', 5:'strength', 6:'cardio' };
const MOVE_ORDER = { strength:['squat', 'push', 'glute', 'core', 'back'], cardio:['cardio', 'core', 'back', 'glute', 'push'] };

// Home moves get their own names in the log, so a gym 'Squat' with a barbell never counts as a home move.
const moveLogName = mv => mv.n + (mv.secs ? ' (home, seconds)' : ' (home)');
const moveAmount = mv => mv.secs || mv.reps;
const moveUnit = (mv, lang) => (mv.secs ? (lang === 'or' ? 'ସେକେଣ୍ଡ' : 's') : (lang === 'or' ? 'ଥର' : 'reps')) + (mv.side ? (lang === 'or' ? ' ପ୍ରତି ପାର୍ଶ୍ୱ' : ' each side') : '');

// Highest level a person may reach in a family. Older adults and higher body weight skip jumping moves.
function moveCap(m, fam) {
  const L = MOVE_FAMILIES[fam].moves;
  let cap = L.length;
  const bmi = m.weight && m.height ? m.weight / (m.height / 100) ** 2 : 22;
  if ((+m.age || 0) >= 60) cap = Math.min(cap, 3);
  if ((+m.age || 0) >= 50 || bmi >= 30) { while (cap > 1 && L[cap - 1].impact) cap--; }
  return cap;
}
function moveStart(m, fam) {
  let lv = { light:1, moderate:2, heavy:3 }[m.activity] || 1;
  if ((+m.age || 0) >= 50) lv -= 1;
  if ((+m.age || 0) >= 60) lv = 1;
  return Math.max(1, Math.min(lv, moveCap(m, fam)));
}
// A level is passed after two different days of hitting its target. history: [{exercise, day, reps, sets}]
function movePassed(fam, history) {
  let passed = 0;
  MOVE_FAMILIES[fam].moves.forEach((mv, i) => {
    const days = new Set(history.filter(h => h.exercise === moveLogName(mv) && +h.reps >= moveAmount(mv)).map(h => h.day));
    if (days.size >= 2) passed = Math.max(passed, i + 1);
  });
  return passed;
}
function moveLevel(m, fam, history, adj) {
  const cap = moveCap(m, fam);
  const lv = Math.max(moveStart(m, fam), movePassed(fam, history) + 1) + ((adj && adj[fam]) || 0);
  return Math.max(1, Math.min(lv, cap));
}
// Today's session. mins: 10 or 20. Returns { kind, moves:[{fam, lvl, of, sets, ...move}], warm, rest }
function moveSession(m, day, history, prefs) {
  const p = prefs || {}, mins = p.mins === 20 ? 20 : 10;
  let kind = MOVE_DAYS[day.getDay()];
  if (kind === 'rest' && !p.anyway) return { kind, mins, moves:[], warm:[] };
  if (kind === 'rest') kind = 'strength';
  const fams = MOVE_ORDER[kind].slice(0, mins === 20 ? 5 : 3), sets = mins === 20 ? 3 : 2;
  const moves = fams.map(fam => {
    const lvl = moveLevel(m, fam, history, p.adj), mv = MOVE_FAMILIES[fam].moves[lvl - 1];
    return { fam, lvl, of: moveCap(m, fam), sets, ...mv };
  });
  return { kind, mins, moves, warm: WARMUP, rest: mins === 20 ? 30 : 40 };
}
if (typeof module !== 'undefined') module.exports = { MOVE_FAMILIES, WARMUP, MOVE_DAYS, moveLogName, moveAmount, moveUnit, moveCap, moveStart, movePassed, moveLevel, moveSession };
