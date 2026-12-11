// DalmaFit: body numbers. BMI on the Asian-Indian ranges, a simple body type, and the diet,
// training week and cheat day that follow from them. Pure functions, so the tests can run them.

// Asian-Indian BMI ranges (ICMR / WHO Asia-Pacific): healthy is 18.5 to 22.9.
const BMI_BANDS = [
  { k:'under', max:18.5, t:'Underweight', o:'କମ୍ ଓଜନ' },
  { k:'healthy', max:23, t:'Healthy', o:'ସୁସ୍ଥ' },
  { k:'over', max:25, t:'Overweight', o:'ଅଧିକ ଓଜନ' },
  { k:'obese', max:Infinity, t:'Obese', o:'ମେଦବହୁଳ' },
];
function bmiInfo(weight, height) {
  const h = (+height || 0) / 100, w = +weight || 0;
  if (!h || !w) return null;
  const raw = w / (h * h), bmi = Math.round(raw * 10) / 10;
  const band = BMI_BANDS.find(b => bmi < b.max);
  const lo = Math.round(18.5 * h * h), hi = Math.floor(22.9 * h * h);
  const gap = w > hi ? Math.round((w - hi) * 10) / 10 : w < lo ? -Math.round((lo - w) * 10) / 10 : 0; // + above the range, - below it
  const pos = Math.max(0, Math.min(1, (bmi - 15) / 20)); // where the marker sits on a 15–35 scale
  return { bmi, band, lo, hi, gap, pos };
}

// Body types, said plainly. The app suggests one from BMI and the person can change it.
const BODY_TYPES = {
  lean: { t:'Lean', o:'ପତଳା', who:'Slim build. Finds it hard to put on weight.', ow:'ପତଳା ଗଠନ। ଓଜନ ବଢ଼ାଇବା କଷ୍ଟ।', carbs:.6,
    diet:['A bigger bhata portion and a snack between meals, so you are never running on empty.','Banana with badam or a glass of sattu pana in the evening.','Milk or dahi at bedtime for slow protein through the night.'],
    od:['ଭାତ ଟିକେ ଅଧିକ ଓ ଦୁଇ ଖାଇବା ମଝିରେ ଜଳଖିଆ।','ସନ୍ଧ୍ୟାରେ କଦଳୀ ଓ ବାଦାମ ବା ଛତୁ ପଣା।','ଶୋଇବା ଆଗରୁ ଦୁଧ ବା ଦହି।'] },
  athletic: { t:'Athletic', o:'ଖେଳାଳି', who:'Medium build. Builds muscle fairly easily.', ow:'ମଧ୍ୟମ ଗଠନ। ମାଂସପେଶୀ ସହଜରେ ବଢ଼େ।', carbs:.55,
    diet:['Keep the thali balanced: bhata, dalma, a protein dish and saga at lunch.','Eat your biggest carbs around the gym: roti or chuda after training.','Protein at every meal: eggs, chhena, dal, macha or soya.'],
    od:['ଥାଳି ସନ୍ତୁଳିତ ରଖନ୍ତୁ: ଭାତ, ଡାଲମା, ପ୍ରୋଟିନ୍ ଓ ଶାଗ।','ଜିମ୍ ପରେ ରୁଟି ବା ଚୁଡ଼ା।','ପ୍ରତି ଖାଇବାରେ ପ୍ରୋଟିନ୍: ଅଣ୍ଡା, ଛେନା, ଡାଲି, ମାଛ ବା ସୋୟା।'] },
  solid: { t:'Solid', o:'ଭାରି ଗଠନ', who:'Broad build. Puts on weight easily.', ow:'ଚଉଡ଼ା ଗଠନ। ସହଜରେ ଓଜନ ବଢ଼େ।', carbs:.45,
    diet:['Smaller bhata, a big bowl of saga or santula, and dal for fullness.','Ghugni or gaja mung in the evening instead of mudhi or bara.','Tea without sugar, and fried snacks only on your cheat day.'],
    od:['ଭାତ କମ୍, ବଡ଼ ବାଟି ଶାଗ ବା ସନ୍ତୁଳା, ଓ ଡାଲି।','ସନ୍ଧ୍ୟାରେ ମୁଢ଼ି ବଦଳରେ ଘୁଗୁନି ବା ଗଜା ମୁଗ।','ଚିନି ବିନା ଚା, ଭଜା କେବଳ ଚିଟ୍ ଦିନ।'] },
};
function suggestType(bmi) { return bmi < 20 ? 'lean' : bmi >= 24 ? 'solid' : 'athletic'; }

// Grams of protein, carbs and fat for the day. Protein comes from the person's target;
// the rest of the calories are split by body type.
function macros(kcal, protein, type) {
  const bt = BODY_TYPES[type] || BODY_TYPES.athletic, left = Math.max(0, kcal - protein * 4);
  const c = Math.round(left * bt.carbs / 4 / 5) * 5, f = Math.round(left * (1 - bt.carbs) / 9 / 5) * 5;
  return { p: protein, c, f };
}

// A training week, Sunday first (index = Date.getDay()). kind: strength | cardio | walk | rest | cheat.
const TRAIN = {
  lean: [['rest','Rest','ବିଶ୍ରାମ',0],['strength','Full-body strength','ପୂରା ଶରୀର ଶକ୍ତି',40],['walk','Easy walk','ଧୀରେ ଚାଲିବା',20],['strength','Full-body strength','ପୂରା ଶରୀର ଶକ୍ତି',40],['walk','Stretch and yoga','ଷ୍ଟ୍ରେଚ୍ ଓ ଯୋଗ',20],['strength','Full-body strength','ପୂରା ଶରୀର ଶକ୍ତି',40],['cardio','Sport or cycling','ଖେଳ ବା ସାଇକେଲ',30]],
  athletic: [['rest','Rest','ବିଶ୍ରାମ',0],['strength','Upper body','ଉପର ଶରୀର',45],['cardio','Skipping or cycling','ସ୍କିପିଂ ବା ସାଇକେଲ',25],['strength','Legs and hips','ଗୋଡ଼ ଓ ଅଣ୍ଟା',45],['cardio','Core and intervals','ପେଟ ଓ ଇଣ୍ଟରଭାଲ୍',25],['strength','Full body','ପୂରା ଶରୀର',45],['cardio','Sport: cricket, football, badminton','ଖେଳ: କ୍ରିକେଟ୍, ଫୁଟବଲ୍, ବ୍ୟାଡମିଣ୍ଟନ୍',45]],
  solid: [['walk','Easy walk','ଧୀରେ ଚାଲିବା',30],['strength','Strength, then a 15 min walk','ଶକ୍ତି, ତା ପରେ ୧୫ ମିନିଟ୍ ଚାଲିବା',50],['walk','Brisk walk','ଜୋରରେ ଚାଲିବା',40],['strength','Strength, then a 15 min walk','ଶକ୍ତି, ତା ପରେ ୧୫ ମିନିଟ୍ ଚାଲିବା',50],['walk','Brisk walk','ଜୋରରେ ଚାଲିବା',40],['strength','Strength','ଶକ୍ତି',35],['cardio','Long walk or cycling','ଲମ୍ବା ଚାଲିବା ବା ସାଇକେଲ',60]],
};
function trainWeek(type, goal, cheatDay) {
  return (TRAIN[type] || TRAIN.athletic).map(([kind, t, o, mins], day) => {
    if (day === cheatDay) return { day, kind:'cheat', t:'Feast, then a long walk', o:'ଭୋଜି, ତା ପରେ ଲମ୍ବା ଚାଲିବା', mins:45 };
    if (goal === 'lose' && (kind === 'walk' || kind === 'cardio')) mins += 10;
    if (goal === 'gain' && kind === 'cardio') mins = Math.max(20, mins - 10);
    return { day, kind, t, o, mins };
  });
}

// Cheat day: one day a week to eat what you love. Odia treats first; meat dishes only for non-veg eaters.
const CHEAT_FOODS = [
  { t:'Chhena poda', o:'ଛେନା ପୋଡ଼', d:'veg' }, { t:'Rasagola', o:'ରସଗୋଲା', d:'veg' }, { t:'Rasabali', o:'ରସାବଳି', d:'veg' },
  { t:'Chhena jhili', o:'ଛେନା ଝିଲି', d:'veg' }, { t:'Khaja', o:'ଖଜା', d:'veg' }, { t:'Manda and kakara pitha', o:'ମଣ୍ଡା ଓ କାକରା ପିଠା', d:'veg' },
  { t:'Arisa pitha', o:'ଆରିଷା ପିଠା', d:'veg' }, { t:'Dahibara aloodum', o:'ଦହିବରା ଆଳୁଦମ୍', d:'veg' }, { t:'Gupchup', o:'ଗୁପଚୁପ୍', d:'veg' },
  { t:'Bara ghugni', o:'ବରା ଘୁଗୁନି', d:'veg' }, { t:'Malpua', o:'ମାଲପୁଆ', d:'veg' }, { t:'Puri and aloo tarkari', o:'ପୁରି ଓ ଆଳୁ ତରକାରୀ', d:'veg' },
  { t:'Egg roll', o:'ଅଣ୍ଡା ରୋଲ୍', d:'egg' }, { t:'Mutton kasa with luchi', o:'ମଟନ୍ କଷା ଓ ଲୁଚି', d:'meat' },
  { t:'Chicken biryani', o:'ଚିକେନ୍ ବିରିୟାନି', d:'meat' }, { t:'Pakhala with fried fish and badi chura', o:'ପଖାଳ, ମାଛ ଭଜା ଓ ବଡ଼ି ଚୁରା', d:'meat' },
];
// strictVeg: the day is veg-only (Kartika, Manabasa or a family veg day), so meat and egg treats are left out.
function cheatFoods(diet, strictVeg) {
  const ok = strictVeg ? ['veg'] : diet === 'nonveg' ? ['veg','egg','meat'] : diet === 'egg' ? ['veg','egg'] : ['veg'];
  return CHEAT_FOODS.filter(f => ok.includes(f.d));
}
const CHEAT_RULES = [
  ['Eat what you love today, without guilt.','ଆଜି ଯାହା ଭଲ ଲାଗେ ଖାଆନ୍ତୁ, ଚିନ୍ତା ନକରି।'],
  ['Start with water and your usual protein breakfast.','ପାଣି ଓ ସାଧାରଣ ପ୍ରୋଟିନ୍ ଜଳଖିଆରେ ଆରମ୍ଭ କରନ୍ତୁ।'],
  ['Have treats with meals rather than nibbling all evening.','ମିଠା ଖାଇବା ସହ ଖାଆନ୍ତୁ, ସାରା ସନ୍ଧ୍ୟା ନୁହେଁ।'],
  ['Take a 30 to 45 minute walk after the big meal.','ବଡ଼ ଖାଇବା ପରେ ୩୦ରୁ ୪୫ ମିନିଟ୍ ଚାଲନ୍ତୁ।'],
  ['Tomorrow, go back to your usual thali. Don\'t skip meals to make up for today.','କାଲି ସାଧାରଣ ଥାଳିକୁ ଫେରନ୍ତୁ। ଖାଇବା ଛାଡ଼ନ୍ତୁ ନାହିଁ।'],
];
// Days until the next cheat day (0 = today). override: a 'YYYY-MM-DD' the person moved this week's cheat day to.
function cheatIn(date, cheatDay, override) {
  if (cheatDay == null || cheatDay < 0) return null;
  const k = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  if (override && override === k(date)) return 0;
  return (cheatDay - date.getDay() + 7) % 7;
}

if (typeof module !== 'undefined') module.exports = { BMI_BANDS, bmiInfo, BODY_TYPES, suggestType, macros, TRAIN, trainWeek, CHEAT_FOODS, cheatFoods, CHEAT_RULES, cheatIn };
