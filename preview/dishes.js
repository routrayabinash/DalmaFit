// DalmaFit: Odia dish library for swaps on the thali.
// Each dish: id, g (meal times it suits), d (veg | egg | meat), t (English), o (Odia), p (protein g), ing ([ingredient, qty] for the bazaar list).
// Protein figures are home-portion estimates, rounded.
const DISHES = [
  // ----- after gym / breakfast -----
  { id:'chakuli', g:['After gym'], d:'veg', t:'Chakuli pitha (2) with ghugni', o:'ଚକୁଳି ପିଠା (୨ଟି) ଘୁଗୁନି ସହ', p:12, ing:[['rice', .05], ['chana', .04]] },
  { id:'enduri', g:['After gym'], d:'veg', t:'Enduri pitha (3) with 1 bowl dahi', o:'ଏଣ୍ଡୁରି ପିଠା (୩ଟି), ୧ ବାଟି ଦହି ସହ', p:11, ing:[['rice', .05], ['curd', .15]] },
  { id:'chudasantula', g:['After gym'], d:'veg', t:'Chuda santula with 1 bowl dahi', o:'ଚୁଡ଼ା ସନ୍ତୁଳା, ୧ ବାଟି ଦହି ସହ', p:8, ing:[['rice', .05], ['curd', .15], ['veg', .1]] },
  { id:'mungchilla', g:['After gym','Dinner'], d:'veg', t:'Mung chilla (2) with chutney', o:'ମୁଗ ଚିଲା (୨ଟି), ଚଟଣି ସହ', p:12, ing:[['moong', .05]] },
  { id:'gajamung', g:['After gym','Evening'], d:'veg', t:'Gaja mung (sprouts) chaat, 1 bowl', o:'ଗଜା ମୁଗ ଚାଟ୍, ୧ ବାଟି', p:12, ing:[['moong', .05], ['veg', .05]] },
  { id:'chhenagur', g:['After gym','Evening'], d:'veg', t:'Chhena, 75 g, with a little gur', o:'ଛେନା, ୭୫ ଗ୍ରାମ, ଟିକିଏ ଗୁଡ଼ ସହ', p:11, ing:[['chhena', .075]] },
  { id:'sattubig', g:['After gym','Evening'], d:'veg', t:'Sattu pana, 1 big glass', o:'ଛତୁ ପଣା, ୧ ବଡ଼ ଗ୍ଲାସ', p:10, ing:[['sattu', .05]] },
  { id:'upmachhena', g:['After gym'], d:'veg', t:'Suji upma with chhena, 1 bowl', o:'ସୁଜି ଉପମା ଛେନା ସହ, ୧ ବାଟି', p:10, ing:[['atta', .04], ['chhena', .05], ['veg', .05]] },
  { id:'eggs2roti', g:['After gym'], d:'egg', t:'2 boiled eggs + 1 roti', o:'୨ଟି ସିଝା ଅଣ୍ଡା + ୧ଟି ରୁଟି', p:15, ing:[['egg', 2], ['atta', .03]] },
  { id:'eggchakuli', g:['After gym'], d:'egg', t:'Anda chakuli (2)', o:'ଅଣ୍ଡା ଚକୁଳି (୨ଟି)', p:15, ing:[['egg', 2], ['rice', .04]] },
  { id:'eggbhurji2', g:['After gym','Dinner'], d:'egg', t:'2-egg bhurji with onion and tomato', o:'୨ଟି ଅଣ୍ଡା ଭୁର୍ଜି, ପିଆଜ ଟମାଟୋ ସହ', p:12, ing:[['egg', 2], ['veg', .05]] },
  { id:'eggs4', g:['After gym'], d:'egg', t:'4 boiled eggs', o:'୪ଟି ସିଝା ଅଣ୍ଡା', p:24, ing:[['egg', 4]] },
  { id:'omeletsoya', g:['After gym'], d:'egg', t:'3-egg omelette with soya keema', o:'୩ଟି ଅଣ୍ଡା ଓମଲେଟ୍, ସୋୟା କିମା ସହ', p:24, ing:[['egg', 3], ['soya', .01]] },

  // ----- lunch -----
  { id:'machabesara', g:['Lunch','Dinner'], d:'meat', t:'Macha besara (2 big pieces)', o:'ମାଛ ବେସର (୨ ବଡ଼ ଖଣ୍ଡ)', p:32, ing:[['fishchicken', .18]] },
  { id:'machajhola', g:['Lunch','Dinner'], d:'meat', t:'Macha jhola (2 big pieces)', o:'ମାଛ ଝୋଳ (୨ ବଡ଼ ଖଣ୍ଡ)', p:32, ing:[['fishchicken', .18], ['veg', .1]] },
  { id:'chickenkasa', g:['Lunch','Dinner'], d:'meat', t:'Chicken kasa, 175 g', o:'ଚିକେନ୍ କଷା, ୧୭୫ ଗ୍ରାମ', p:35, ing:[['fishchicken', .2]] },
  { id:'muttonkasa', g:['Lunch'], d:'meat', t:'Mutton kasa, 150 g (lean pieces)', o:'ମଟନ୍ କଷା, ୧୫୦ ଗ୍ରାମ', p:32, ing:[['fishchicken', .2]] },
  { id:'chingudi', g:['Lunch','Dinner'], d:'meat', t:'Chingudi tarkari (prawns), 150 g', o:'ଚିଙ୍ଗୁଡ଼ି ତରକାରୀ, ୧୫୦ ଗ୍ରାମ', p:30, ing:[['fishchicken', .17], ['veg', .1]] },
  { id:'kankada', g:['Lunch'], d:'meat', t:'Kankada jhola (crab), 2 crabs', o:'କଙ୍କଡ଼ା ଝୋଳ, ୨ଟି', p:26, ing:[['fishchicken', .2]] },
  { id:'chickenjhola', g:['Lunch','Dinner'], d:'meat', t:'Chicken jhola with aloo, 150 g', o:'ଚିକେନ୍ ଝୋଳ ଆଳୁ ସହ, ୧୫୦ ଗ୍ରାମ', p:30, ing:[['fishchicken', .17], ['veg', .1]] },
  { id:'machabhaja', g:['Lunch','Dinner'], d:'meat', t:'Macha bhaja (2 pieces) + saga', o:'ମାଛ ଭଜା (୨ ଖଣ୍ଡ) + ଶାଗ', p:24, ing:[['fishchicken', .14], ['veg', .1]] },
  { id:'andatarkari', g:['Lunch','Dinner'], d:'egg', t:'Anda tarkari (2 eggs)', o:'ଅଣ୍ଡା ତରକାରୀ (୨ଟି)', p:12, ing:[['egg', 2], ['veg', .1]] },
  { id:'andatarkari3', g:['Lunch','Dinner'], d:'egg', t:'Anda tarkari (3 eggs)', o:'ଅଣ୍ଡା ତରକାରୀ (୩ଟି)', p:18, ing:[['egg', 3], ['veg', .1]] },
  { id:'soyakasa', g:['Lunch','Dinner'], d:'veg', t:'Soya chunk kasa, 30 g dry', o:'ସୋୟା କଷା, ୩୦ ଗ୍ରାମ', p:15, ing:[['soya', .03], ['veg', .05]] },
  { id:'soyakasa40', g:['Lunch','Dinner'], d:'veg', t:'Soya chunk kasa, 40 g dry', o:'ସୋୟା କଷା, ୪୦ ଗ୍ରାମ', p:20, ing:[['soya', .04], ['veg', .05]] },
  { id:'chhenatarkari', g:['Lunch','Dinner'], d:'veg', t:'Chhena tarkari, 100 g', o:'ଛେନା ତରକାରୀ, ୧୦୦ ଗ୍ରାମ', p:14, ing:[['chhena', .1], ['veg', .1]] },
  { id:'andatarkari4', g:['Lunch','Dinner'], d:'egg', t:'Anda tarkari (4 eggs)', o:'ଅଣ୍ଡା ତରକାରୀ (୪ଟି)', p:24, ing:[['egg', 4], ['veg', .1]] },
  { id:'soyakasa60', g:['Lunch','Dinner'], d:'veg', t:'Soya chunk kasa, 60 g dry', o:'ସୋୟା କଷା, ୬୦ ଗ୍ରାମ', p:30, ing:[['soya', .06], ['veg', .05]] },
  { id:'chhenatarkari200', g:['Lunch','Dinner'], d:'veg', t:'Chhena tarkari, 200 g', o:'ଛେନା ତରକାରୀ, ୨୦୦ ଗ୍ରାମ', p:28, ing:[['chhena', .2], ['veg', .1]] },
  { id:'chhenatarkari50', g:['Lunch','Dinner'], d:'veg', t:'Chhena tarkari, 50 g', o:'ଛେନା ତରକାରୀ, ୫୦ ଗ୍ରାମ', p:7, ing:[['chhena', .05], ['veg', .1]] },
  { id:'chhenabesara', g:['Lunch','Dinner'], d:'veg', t:'Chhena besara, 100 g', o:'ଛେନା ବେସର, ୧୦୦ ଗ୍ରାମ', p:14, ing:[['chhena', .1]] },
  { id:'ghanta', g:['Lunch'], d:'veg', t:'Ghanta tarkari with chana, 1 big bowl', o:'ଘଣ୍ଟ ତରକାରୀ ଚଣା ସହ, ୧ ବଡ଼ ବାଟି', p:9, ing:[['chana', .03], ['veg', .2]] },
  { id:'dalma', g:['Lunch','Dinner'], d:'veg', t:'Dalma, 1 big bowl', o:'ଡାଲମା, ୧ ବଡ଼ ବାଟି', p:9, ing:[['arhar', .04], ['veg', .15]] },
  { id:'mungdalsaga', g:['Lunch','Dinner'], d:'veg', t:'Mung dal with saga, 1 big bowl', o:'ମୁଗ ଡାଲି ଶାଗ ସହ, ୧ ବଡ଼ ବାଟି', p:10, ing:[['moong', .04], ['veg', .1]] },
  { id:'chanadal', g:['Lunch','Dinner'], d:'veg', t:'Chana dal with lau, 1 big bowl', o:'ଚଣା ଡାଲି ଲାଉ ସହ, ୧ ବଡ଼ ବାଟି', p:10, ing:[['chana', .04], ['veg', .1]] },
  { id:'dahibaigana', g:['Lunch'], d:'veg', t:'Dahi baigana, 1 bowl', o:'ଦହି ବାଇଗଣ, ୧ ବାଟି', p:6, ing:[['curd', .15], ['veg', .1]] },
  { id:'santula', g:['Lunch','Dinner'], d:'veg', t:'Santula with 1 bowl dahi', o:'ସନ୍ତୁଳା, ୧ ବାଟି ଦହି ସହ', p:6, ing:[['veg', .2], ['curd', .15]] },
  { id:'dahi', g:['Lunch'], d:'veg', t:'Dahi, 1 bowl', o:'ଦହି, ୧ ବାଟି', p:6, ing:[['curd', .15]] },
  { id:'rajmaodia', g:['Lunch','Dinner'], d:'veg', t:'Kandul dal with ambula (sour), 1 bowl', o:'ହରଡ଼ ଡାଲି ଅମ୍ବୁଲ ସହ, ୧ ବାଟି', p:9, ing:[['arhar', .035]] },

  // ----- evening -----
  { id:'ghugni', g:['Evening'], d:'veg', t:'Ghugni, 1 small bowl (no mudhi)', o:'ଘୁଗୁନି, ୧ ଛୋଟ ବାଟି (ମୁଢ଼ି ନାହିଁ)', p:8, ing:[['chana', .04]] },
  { id:'mudhichana', g:['Evening'], d:'veg', t:'Mudhi + chana, 1 bowl', o:'ମୁଢ଼ି + ଚଣା, ୧ ବାଟି', p:7, ing:[['chana', .03]] },
  { id:'sattubadam', g:['Evening'], d:'veg', t:'Sattu pana + handful of badam', o:'ଛତୁ ପଣା + ମୁଠାଏ ବାଦାମ', p:12, ing:[['sattu', .04], ['peanuts', .02]] },
  { id:'badamchaat', g:['Evening'], d:'veg', t:'Badam (peanut) chaat, 1 small bowl', o:'ବାଦାମ ଚାଟ୍, ୧ ଛୋଟ ବାଟି', p:9, ing:[['peanuts', .035], ['veg', .03]] },
  { id:'hungdahi', g:['Evening','Bedtime'], d:'veg', t:'Hung dahi (chakka), 150 g', o:'ଚକ୍କା ଦହି, ୧୫୦ ଗ୍ରାମ', p:10, ing:[['curd', .3]] },
  { id:'chhenatikka', g:['Evening'], d:'veg', t:'Chhena tikka, 75 g', o:'ଛେନା ଟିକ୍କା, ୭୫ ଗ୍ରାମ', p:11, ing:[['chhena', .075]] },
  { id:'eggs2evening', g:['Evening'], d:'egg', t:'2 boiled eggs with chaat masala', o:'୨ଟି ସିଝା ଅଣ୍ଡା, ଚାଟ୍ ମସଲା ସହ', p:12, ing:[['egg', 2]] },
  { id:'whey', g:['Evening','After gym'], d:'veg', t:'Whey protein, 1 scoop (or 200 g hung dahi)', o:'ହ୍ୱେ ପ୍ରୋଟିନ୍, ୧ ସ୍କୁପ୍ (ବା ୨୦୦ ଗ୍ରାମ ଚକ୍କା ଦହି)', p:24, ing:[['whey', .03]] },

  // ----- dinner -----
  { id:'khechudi', g:['Dinner'], d:'veg', t:'Mung khechudi with 1 bowl dahi', o:'ମୁଗ ଖେଚୁଡ଼ି, ୧ ବାଟି ଦହି ସହ', p:13, ing:[['moong', .04], ['rice', .04], ['curd', .15]] },
  { id:'chhenabhurji', g:['Dinner'], d:'veg', t:'Chhena bhurji, 100 g', o:'ଛେନା ଭୁର୍ଜି, ୧୦୦ ଗ୍ରାମ', p:14, ing:[['chhena', .1]] },
  { id:'chhenabhurji75', g:['Dinner'], d:'veg', t:'Chhena bhurji, 75 g', o:'ଛେନା ଭୁର୍ଜି, ୭୫ ଗ୍ରାମ', p:11, ing:[['chhena', .075]] },
  { id:'eggbhurji3', g:['Dinner'], d:'egg', t:'3-egg bhurji', o:'୩ଟି ଅଣ୍ଡା ଭୁର୍ଜି', p:18, ing:[['egg', 3]] },
  { id:'dal', g:['Dinner'], d:'veg', t:'Dal, 1 bowl', o:'ଡାଲି, ୧ ବାଟି', p:9, ing:[['arhar', .03]] },
  { id:'rotisabji', g:['Dinner'], d:'veg', t:'2 rotis + sabji', o:'୨ଟି ରୁଟି + ତରକାରୀ', p:6, ing:[['atta', .06], ['veg', .15]] },
  { id:'parathachhena', g:['Dinner'], d:'veg', t:'1 chhena-stuffed paratha + sabji', o:'୧ଟି ଛେନା ପରଟା + ତରକାରୀ', p:10, ing:[['atta', .04], ['chhena', .04], ['veg', .1]] },

  // ----- bedtime -----
  { id:'milk', g:['Bedtime'], d:'veg', t:'1 glass of milk', o:'୧ ଗ୍ଲାସ ଦୁଧ', p:8, ing:[['milk', .25]] },
  { id:'haldidoodh', g:['Bedtime'], d:'veg', t:'Haldi doodh, 1 glass', o:'ହଳଦୀ ଦୁଧ, ୧ ଗ୍ଲାସ', p:8, ing:[['milk', .25]] },
  { id:'gholadahi', g:['Bedtime','Evening'], d:'veg', t:'Ghola dahi (buttermilk), 1 big glass', o:'ଘୋଳ ଦହି, ୧ ବଡ଼ ଗ୍ଲାସ', p:5, ing:[['curd', .15]] },
  { id:'chhena50', g:['Bedtime'], d:'veg', t:'Chhena, 50 g', o:'ଛେନା, ୫୦ ଗ୍ରାମ', p:7, ing:[['chhena', .05]] },
];

// Which dishes may take an item's place. The item's k says on which days it shows:
// meat items only on non-veg days, egg items only on egg days, the rest on every day (veg festivals too).
function dishDietsFor(item, member) {
  const allowed = member.diet === 'veg' ? ['veg'] : member.diet === 'egg' ? ['veg', 'egg'] : ['veg', 'egg', 'meat'];
  const slot = item.k === 'meat' ? ['meat', 'egg', 'veg'] : item.k === 'egg' ? ['egg', 'veg'] : ['veg'];
  return slot.filter(d => allowed.includes(d));
}
// Close in protein (within 35% or 4 g), same meal time, allowed diet. Best matches first; the item's own dish is left out.
function swapOptions(item, member) {
  const diets = dishDietsFor(item, member), base = item.orig ? item.orig.p : item.p, tol = Math.max(4, Math.round(base * .35));
  const cur = item.t;
  const all = DISHES.filter(x => x.g.includes(item.g) && diets.includes(x.d) && Math.abs(x.p - base) <= tol && x.t !== cur)
    .sort((a, b) => (diets.indexOf(a.d) - diets.indexOf(b.d)) || Math.abs(a.p - base) - Math.abs(b.p - base));
  // Keep room for a few lighter-diet choices (egg or veg on a fish day), so there is always a no-meat option.
  const own = all.filter(x => x.d === diets[0]), other = all.filter(x => x.d !== diets[0]);
  const pick = [...own.slice(0, 8 - Math.min(3, other.length)), ...other.slice(0, 3)];
  return pick.length < 8 ? all.slice(0, 8) : pick;
}
// Returns a new plan with the item swapped (same id, meal time and day rule), keeping the original to go back to.
function applySwap(plan, itemId, dish) {
  return plan.map(i => {
    if (i.id !== itemId) return i;
    const orig = i.orig || { t: i.t, o: i.o, p: i.p, ing: i.ing, ...(i.ts ? { ts: i.ts, os: i.os } : {}) };
    if (!dish) { const back = { ...i, ...orig }; delete back.orig; delete back.sw; return back; }
    const n = { ...i, t: dish.t, o: dish.o, p: dish.p, ing: dish.ing, sw: dish.id, orig };
    delete n.ts; delete n.os;
    return n;
  });
}
if (typeof module !== 'undefined') module.exports = { DISHES, dishDietsFor, swapOptions, applySwap };
