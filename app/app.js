(() => {
// ================= CONFIG =================
const APP = 'DalmaFit';
const PRICE = { monthly: 149, yearly: 999 };
const SB_URL = 'https://prsnzvlaqaxavjoxmgxy.supabase.co';
const SB_KEY = 'sb_publishable_OgFuggtbo4z-xg0979ca7A_Pdw7LGDa';
const VAPID = 'BGwTUO9QhR5exESZh45HetjWQNz5e_68ngyomPs8q997E5oxgvEilXT7gqPshuErMT9t__GnDAhKe6dxXUItQP4';
const sb = supabase.createClient(SB_URL, SB_KEY);
const app = document.getElementById('app');

// Odia calendar (purnimanta, as followed in Odisha). Update each year.
const CAL = {
  kartika: [['2026-10-26', '2026-11-24'], ['2027-10-15', '2027-11-14']],
  manabasa: ['2026-11-26', '2026-12-03', '2026-12-10', '2026-12-17', '2027-11-18', '2027-11-25', '2027-12-02', '2027-12-09'],
};
// Approximate Odisha retail prices (₹ per kg / litre / piece). Households can edit their own.
const PRICES = { egg:7, chhena:300, paneer:400, soya:160, arhar:150, moong:130, chana:110, peanuts:140, sattu:120, rice:45, atta:40, milk:56, curd:80, fishchicken:230, veg:40, whey:3000 };
const PROT = { egg:6, chhena:14, paneer:18, soya:52, arhar:22, moong:24, chana:20, peanuts:26, sattu:20, rice:7, atta:12, milk:3.3, curd:3.5, fishchicken:20, veg:2, whey:75 }; // g per piece or per 100 g/ml
const ING = { egg:['Eggs','ଅଣ୍ଡା','piece'], chhena:['Chhena','ଛେନା','kg'], paneer:['Paneer','ପନିର','kg'], soya:['Soya chunks','ସୋୟା','kg'], arhar:['Arhar dal','ହରଡ଼ ଡାଲି','kg'], moong:['Moong (whole)','ମୁଗ','kg'], chana:['Chana / matar','ଚଣା / ମଟର','kg'], peanuts:['Peanuts (badam)','ବାଦାମ','kg'], sattu:['Sattu','ଛତୁ','kg'], rice:['Rice','ଚାଉଳ','kg'], atta:['Atta','ଅଟା','kg'], milk:['Milk','ଦୁଧ','litre'], curd:['Dahi','ଦହି','kg'], fishchicken:['Fish / chicken','ମାଛ / ଚିକେନ୍','kg'], veg:['Vegetables + saga','ପରିବା + ଶାଗ','kg'], whey:['Whey protein','ହ୍ୱେ ପ୍ରୋଟିନ୍','kg'] };

// ================= language =================
let LANG = 'en';
try { LANG = localStorage.getItem('df-lang') === 'or' ? 'or' : 'en'; } catch (_) {}
const T = {
  today:['Today','ଆଜି'], together:['Together','ଏକାଠି'], groceries:['Bazaar','ବଜାର'], workout:['Workout','ବ୍ୟାୟାମ'], progress:['Progress','ପ୍ରଗତି'], settings:['Settings','ସେଟିଂସ'],
  myplate:['My thali','ମୋ ଥାଳି'], extra:['Extra protein','ଅଧିକ ପ୍ରୋଟିନ୍'], water:['Water, steps and gym','ପାଣି, ପାଦ ଓ ଜିମ୍'], gymdone:['Gym done','ଜିମ୍ ହେଲା'], markgym:['Mark gym done','ଜିମ୍ ହେଲା ବୋଲି ଚିହ୍ନ ଦିଅନ୍ତୁ'],
  ofprotein:['g protein','ଗ୍ରାମ ପ୍ରୋଟିନ୍'], ticked:['Meals eaten','ଖାଇସାରିଲେ'], kcal:['Calories aim','କ୍ୟାଲୋରି ଲକ୍ଷ୍ୟ'], gym:['Gym','ଜିମ୍'], notyet:['Not yet','ଏଯାଏଁ ନାହିଁ'], done:['Done','ହେଲା'],
  gm:['Good morning: today\'s plan','ଶୁଭ ସକାଳ: ଆଜିର ଯୋଜନା'], yesterday:['Yesterday','ଗତକାଲି'], tip:['Tip','ପରାମର୍ଶ'], buy:['Buy today','ଆଜି କିଣନ୍ତୁ'], weekly:['Weekly shop','ସପ୍ତାହର ବଜାର'], openlist:['Open list','ତାଲିକା ଦେଖନ୍ତୁ'],
  nothing:['nothing logged','କିଛି ଲେଖା ହୋଇନି'], vegday:['Veg day','ନିରାମିଷ ଦିନ'], meatday:['Non-veg day','ଆମିଷ ଦିନ'], hit:['Protein locked in 💪','ପ୍ରୋଟିନ୍ ଲକ୍ଷ୍ୟ ପୂରଣ'],
  kartika:['Kartika: veg only','କାର୍ତ୍ତିକ: କେବଳ ନିରାମିଷ'], manabasa:['Manabasa Gurubara: veg only','ମାଣବସା ଗୁରୁବାର: କେବଳ ନିରାମିଷ'], noonion:['no onion-garlic','ପିଆଜ-ରସୁଣ ନାହିଁ'], hhveg:['Family veg day','ଘର ନିରାମିଷ ଦିନ'],
  steps:['Steps today (from your watch or phone app)','ଆଜିର ପାଦ ସଂଖ୍ୟା (ଘଣ୍ଟା ବା ଫୋନ୍ ଆପ୍‌ରୁ)'], save:['Save','ସେଭ୍'], share:['Share on WhatsApp','ହ୍ୱାଟସଆପ୍‌ରେ ପଠାନ୍ତୁ'],
  sharePlate:['Share today\'s thali on WhatsApp','ଆଜିର ଥାଳି ହ୍ୱାଟସଆପ୍‌ରେ ପଠାନ୍ତୁ'], undo:['Undo extra','ଅଧିକ ହଟାନ୍ତୁ'], glasses:['12 glasses of 250 ml = 3 litres. Tap a glass to fill up to it.','୧୨ ଗ୍ଲାସ (୨୫୦ ମି.ଲି.) = ୩ ଲିଟର। ଗ୍ଲାସ ଛୁଅଁନ୍ତୁ।'],
  bazaarToday:['Bazaar list for today','ଆଜିର ବଜାର ତାଲିକା'], bazaarWeek:['Weekly bazaar list','ସପ୍ତାହର ବଜାର ତାଲିକା'], bought:['Bought','କିଣାହେଲା'], add:['Add','ଯୋଡ଼ନ୍ତୁ'], additem:['Add item','ଜିନିଷ ଯୋଡ଼ନ୍ତୁ'],
  budget:['Food budget','ଖାଦ୍ୟ ବଜେଟ୍'], cheap:['Cheapest protein','ଶସ୍ତା ପ୍ରୋଟିନ୍'], family:['Kids and elders','ପିଲା ଓ ବଡ଼ମାନେ'], challenge:['Step challenge: last 7 days','ପାଦ ପ୍ରତିଯୋଗିତା: ଗତ ୭ ଦିନ'],
  lang:['ଓଡ଼ିଆ','English'], waterL:['Water','ପାଣି'], stepsL:['Steps','ପାଦ'],
  togo:['g to go','ଗ୍ରାମ ବାକି'], nextup:['Next','ଏହା ପରେ'], tickit:['Ate it','ଖାଇଲି'], brief:['Morning brief','ସକାଳର ଯୋଜନା'], kcalnote:['Calories for the day: about','ଦିନର କ୍ୟାଲୋରି: ପ୍ରାୟ'],
  moves:['Home moves','ଘରେ ବ୍ୟାୟାମ'], tmoves:['Today\'s moves','ଆଜିର ବ୍ୟାୟାମ'], startm:['Start','ଆରମ୍ଭ କରନ୍ତୁ'], restday:['Rest day. An easy 20 to 30 minute walk is enough today.','ବିଶ୍ରାମ ଦିନ। ଆଜି ୨୦ରୁ ୩୦ ମିନିଟ୍ ଧୀରେ ଚାଲିବା ଯଥେଷ୍ଟ।'],
  anyway:['Do moves anyway','ତଥାପି ବ୍ୟାୟାମ କରନ୍ତୁ'], lvl:['Level','ସ୍ତର'], strength:['Strength day','ଶକ୍ତି ଦିନ'], cardio:['Heart and core day','ହୃଦୟ ଓ ପେଟ ଦିନ'], min:['min','ମିନିଟ୍'],
  movesdone:['Moves done today','ଆଜିର ବ୍ୟାୟାମ ହେଲା'], again:['Do them again','ପୁଣି କରନ୍ତୁ'], howlong:['How long?','କେତେ ସମୟ?'], swap:['Swap dish','ଖାଦ୍ୟ ବଦଳାନ୍ତୁ'],
  swapfor:['Swap for','ଏହା ବଦଳରେ'], backorig:['Back to the original','ପୁରୁଣାକୁ ଫେରନ୍ତୁ'], cancel:['Cancel','ବାତିଲ୍'], noswap:['No close swap for this one yet.','ଏହା ପାଇଁ ଏବେ କିଛି ବଦଳ ନାହିଁ।'],
  warm:['Warm-up','ଗରମ ହେବା'], rest:['Rest','ବିଶ୍ରାମ'], next:['Next','ଏହା ପରେ'], didit:['Done','ହେଲା'], skip:['Skip','ଛାଡ଼ନ୍ତୁ'], go:['Go','ଆରମ୍ଭ'], stop:['Stop','ବନ୍ଦ'],
  hard:['Too hard','ବହୁତ କଷ୍ଟ'], easy:['Too easy','ବହୁତ ସହଜ'], set:['Set','ସେଟ୍'], finished:['Session done','ବ୍ୟାୟାମ ଶେଷ'], yourlv:['Your levels','ଆପଣଙ୍କ ସ୍ତର'],
  stepup:['You move up a level after two days of hitting the target.','ଦୁଇ ଦିନ ଲକ୍ଷ୍ୟ ପୂରଣ କଲେ ପରବର୍ତ୍ତୀ ସ୍ତରକୁ ଯିବେ।'], gymlog:['Gym log','ଜିମ୍ ଲଗ୍'], saveddid:['Saved what you did','ଯାହା କଲେ ସେଭ୍ ହେଲା'], nicework:['Nice work','ବହୁତ ଭଲ'],
  'After gym':['After gym','ବ୍ୟାୟାମ ପରେ'], 'Lunch':['Lunch','ମଧ୍ୟାହ୍ନ ଭୋଜନ'], 'Evening':['Evening','ସନ୍ଧ୍ୟା ଜଳଖିଆ'], 'Dinner':['Dinner','ରାତ୍ରି ଭୋଜନ'], 'Bedtime':['Bedtime','ଶୋଇବା ଆଗରୁ'],
};
const t = k => (T[k] || [k, k])[LANG === 'or' ? 1 : 0];
const io = i => LANG === 'or' && i.o ? i.o : i.t; // item text in chosen language

// ================= helpers =================
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const key = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const parseD = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const fmtD = s => parseD(s).toLocaleDateString('en-IN', {day:'numeric', month:'short'});
const first = n => String(n || '').split(' ')[0];
const rs = n => '₹' + Math.round(n).toLocaleString('en-IN');
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
let toastT;
function toast(x) { const el = document.getElementById('toast'); el.textContent = x; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200); }
async function fnErr(error, data) {
  if (data && data.error) return data.error;
  try { const j = await error.context.json(); return j.error || 'Something went wrong'; } catch (_) { return 'Could not connect. Check your internet.'; }
}
const wa = text => 'https://wa.me/?text=' + encodeURIComponent(text);

const S = { session:null, me:null, hh:null, mates:[], deps:[], logs:{}, weights:[], workouts:[], groc:[], view:null, cur:today(), ex:'', confirm:'', lastDay:key(today()) };

// ================= calendar rules =================
function festival(d) {
  const k = key(d);
  if (S.hh?.observe_kartika !== false && CAL.kartika.some(([a, b]) => k >= a && k <= b)) return 'kartika';
  if (S.hh?.observe_manabasa !== false && CAL.manabasa.includes(k)) return 'manabasa';
  return null;
}
const strictVeg = d => !!festival(d);
const famVeg = d => (S.hh?.veg_weekdays || []).includes(d.getDay());
const meatDay = (m, d) => m.diet === 'nonveg' && m.nonveg_days.includes(d.getDay()) && !strictVeg(d) && !famVeg(d);
const eggOK = (m, d) => m.diet !== 'veg' && !strictVeg(d);
const summer = d => [2,3,4,5].includes(d.getMonth()); // Mar–Jun: pakhala season

// ================= nutrition engine =================
function calcTargets(m) {
  const bmr = 10*m.weight + 6.25*m.height - 5*m.age + (m.sex === 'male' ? 5 : -161);
  const f = { light:1.375, moderate:1.55, heavy:1.725 }[m.activity] || 1.55;
  const bmi = m.weight / (m.height/100) ** 2;
  const kcal = Math.round((bmr*f + (m.goal === 'lose' ? -400 : m.goal === 'gain' ? (bmi > 25 ? 0 : 250) : 0)) / 50) * 50; // above BMI 25: build muscle at maintenance
  const ref = Math.min(m.weight, 23 * (m.height/100) ** 2);
  const p = m.goal === 'gain' ? 1.6*m.weight : m.goal === 'lose' ? 1.6*Math.max(ref, m.weight*0.8) : 1.2*m.weight;
  return { kcal, protein: Math.round(p/5)*5 };
}
function buildPlan(m) {
  const gain = m.goal === 'gain', lose = m.goal === 'lose', nonveg = m.diet === 'nonveg', egg = m.diet !== 'veg';
  const I = []; let n = 0;
  const add = (g, t, o, p, ing, x) => I.push(Object.assign({ id: 'i' + (++n), g, t, o, p, ing }, x || {}));
  const AG = 'After gym', L = 'Lunch', E = 'Evening', D = 'Dinner';
  if (egg) {
    add(AG, gain ? '4 boiled eggs' : '2 eggs + 2 extra whites', gain ? '୪ଟି ସିଝା ଅଣ୍ଡା' : '୨ଟି ଅଣ୍ଡା + ୨ଟି ଧଳା ଅଂଶ', gain ? 24 : 19, [['egg', 4]], { k:'egg' });
    add(AG, gain ? 'Chhena, 100 g (instead of eggs)' : 'Chhena, 75 g (instead of eggs)', gain ? 'ଛେନା, ୧୦୦ ଗ୍ରାମ (ଅଣ୍ଡା ବଦଳରେ)' : 'ଛେନା, ୭୫ ଗ୍ରାମ (ଅଣ୍ଡା ବଦଳରେ)', gain ? 14 : 11, [['chhena', gain ? .1 : .075]], { k:'eggalt' });
  } else add(AG, 'Gaja mung (sprouts), 1 bowl', 'ଗଜା ମୁଗ, ୧ ବାଟି', 12, [['moong', .05]]);
  add(AG, gain ? '2 rotis or chuda upma' : '1 roti', gain ? '୨ଟି ରୁଟି ବା ଚୁଡ଼ା ଉପମା' : '୧ଟି ରୁଟି', gain ? 6 : 3, [['atta', gain ? .06 : .03]]);
  // rice size follows the goal first, then the body type (lean eats more, solid less)
  const big = gain ? m.btype !== 'solid' : !lose && m.btype === 'lean', small = lose || (!gain && m.btype === 'solid');
  add(L, big ? 'Bhata (rice), 1¼ cups' : small ? 'Bhata (rice), ¾ cup' : 'Bhata (rice), 1 cup', big ? 'ଭାତ, ୧¼ କପ୍' : small ? 'ଭାତ, ¾ କପ୍' : 'ଭାତ, ୧ କପ୍', big ? 6 : small ? 3 : 4, [['rice', big ? .1 : small ? .06 : .08]],
    { ts: big ? 'Pakhala, 1¼ bowls, with badi chura and saga' : small ? 'Pakhala, ¾ bowl, with saga (go easy on badi)' : 'Pakhala, 1 bowl, with saga', os: big ? 'ପଖାଳ, ୧¼ ବାଟି, ବଡ଼ି ଚୁରା ଓ ଶାଗ ସହ' : small ? 'ପଖାଳ, ¾ ବାଟି, ଶାଗ ସହ (ବଡ଼ି କମ୍)' : 'ପଖାଳ, ୧ ବାଟି, ଶାଗ ସହ' });
  add(L, 'Dalma, 1 big bowl', 'ଡାଲମା, ୧ ବଡ଼ ବାଟି', 9, [['arhar', .04], ['veg', .15]]);
  if (nonveg) add(L, 'Macha jhola (2 big pieces) or chicken kasa, 175 g', 'ମାଛ ଝୋଳ (୨ ବଡ଼ ଖଣ୍ଡ) ବା ଚିକେନ୍ କଷା, ୧୭୫ ଗ୍ରାମ', 35, [['fishchicken', .2]], { k:'meat' });
  const alt = nonveg ? { k:'alt' } : {};
  add(L, gain ? 'Soya chunk tarkari, 40 g dry' : 'Soya chunk tarkari, 30 g dry', gain ? 'ସୋୟା ତରକାରୀ, ୪୦ ଗ୍ରାମ' : 'ସୋୟା ତରକାରୀ, ୩୦ ଗ୍ରାମ', gain ? 20 : 15, [['soya', gain ? .04 : .03]], alt);
  add(L, gain ? 'Chhena tarkari, 100 g' : 'Chhena tarkari, 50 g', gain ? 'ଛେନା ତରକାରୀ, ୧୦୦ ଗ୍ରାମ' : 'ଛେନା ତରକାରୀ, ୫୦ ଗ୍ରାମ', gain ? 14 : 7, [['chhena', gain ? .1 : .05]], alt);
  add(L, lose ? 'Santula or saga, 1 big bowl, with dahi' : 'Dahi (curd), 1 bowl', lose ? 'ସନ୍ତୁଳା ବା ଶାଗ, ୧ ବଡ଼ ବାଟି, ଦହି ସହ' : 'ଦହି, ୧ ବାଟି', 6, lose ? [['curd', .15], ['veg', .2]] : [['curd', .15]]);
  if (gain) add(E, 'Sattu pana + handful of badam', 'ଛତୁ ପଣା + ମୁଠାଏ ବାଦାମ', 12, [['sattu', .04], ['peanuts', .02]]);
  else if (lose) add(E, 'Ghugni, 1 small bowl (no mudhi)', 'ଘୁଗୁନି, ୧ ଛୋଟ ବାଟି (ମୁଢ଼ି ନାହିଁ)', 8, [['chana', .04]]);
  else if (m.btype === 'solid') add(E, 'Ghugni, 1 small bowl (no mudhi)', 'ଘୁଗୁନି, ୧ ଛୋଟ ବାଟି (ମୁଢ଼ି ନାହିଁ)', 8, [['chana', .04]]);
  else add(E, 'Mudhi + chana, 1 bowl', 'ମୁଢ଼ି + ଚଣା, ୧ ବାଟି', 7, [['chana', .03]]);
  if (m.btype === 'lean' && !gain) add(E, 'Banana + handful of badam', 'କଦଳୀ + ମୁଠାଏ ବାଦାମ', 6, [['peanuts', .02]]);
  if (egg) {
    add(D, gain ? '3-egg bhurji' : '2-egg tarkari', gain ? '୩ଟି ଅଣ୍ଡା ଭୁର୍ଜି' : '୨ଟି ଅଣ୍ଡା ତରକାରୀ', gain ? 18 : 12, [['egg', gain ? 3 : 2]], { k:'egg' });
    add(D, gain ? 'Chhena bhurji, 100 g (instead of eggs)' : 'Chhena bhurji, 75 g (instead of eggs)', gain ? 'ଛେନା ଭୁର୍ଜି, ୧୦୦ ଗ୍ରାମ (ଅଣ୍ଡା ବଦଳରେ)' : 'ଛେନା ଭୁର୍ଜି, ୭୫ ଗ୍ରାମ (ଅଣ୍ଡା ବଦଳରେ)', gain ? 14 : 11, [['chhena', gain ? .1 : .075]], { k:'eggalt' });
  } else add(D, 'Chhena bhurji, 100 g', 'ଛେନା ଭୁର୍ଜି, ୧୦୦ ଗ୍ରାମ', 14, [['chhena', .1]]);
  add(D, 'Dal, 1 bowl', 'ଡାଲି, ୧ ବାଟି', 9, [['arhar', .03]]);
  add(D, gain ? '2–3 rotis + sabji' : lose ? '1–2 rotis + big bowl of sabji' : '2 rotis + sabji', gain ? '୨–୩ଟି ରୁଟି + ତରକାରୀ' : lose ? '୧–୨ଟି ରୁଟି + ବଡ଼ ବାଟି ତରକାରୀ' : '୨ଟି ରୁଟି + ତରକାରୀ', gain ? 6 : lose ? 5 : 6, [['atta', gain ? .08 : lose ? .04 : .06], ['veg', .15]]);
  if (!lose) add('Bedtime', '1 glass of milk', '୧ ଗ୍ଲାସ ଦୁଧ', 8, [['milk', .25]]);
  // worst day: strict veg (no meat, no eggs) – close the gap there
  const worst = I.filter(i => i.k !== 'meat' && i.k !== 'egg').reduce((s, i) => s + i.p, 0);
  const gap = m.protein - worst;
  if (gap >= 22) add(E, 'Whey protein, 1 scoop (or 200 g hung dahi)', 'ହ୍ୱେ ପ୍ରୋଟିନ୍, ୧ ସ୍କୁପ୍ (ବା ୨୦୦ ଗ୍ରାମ ଚକ୍କା ଦହି)', 24, [['whey', .03]]);
  else if (gap >= 5) add(E, 'Hung dahi (chakka), 150 g', 'ଚକ୍କା ଦହି, ୧୫୦ ଗ୍ରାମ', 10, [['curd', .3]]);
  return I;
}
function buildExtras(m) {
  const egg = m.diet !== 'veg';
  if (m.goal === 'lose') return egg ? [['+1 egg white','+୧ ଅଣ୍ଡା ଧଳା',4],['+1 egg','+୧ ଅଣ୍ଡା',6],['+1 bowl dahi','+୧ ବାଟି ଦହି',6]] : [['+1 bowl dahi','+୧ ବାଟି ଦହି',6],['+50 g chhena','+୫୦ ଗ୍ରାମ ଛେନା',7],['+1 glass ghola dahi','+୧ ଗ୍ଲାସ ଘୋଳ ଦହି',3]];
  return egg ? [['+1 egg','+୧ ଅଣ୍ଡା',6],['+1 scoop whey','+୧ ସ୍କୁପ୍ ହ୍ୱେ',24],['+1 glass milk','+୧ ଗ୍ଲାସ ଦୁଧ',8]] : [['+1 glass milk','+୧ ଗ୍ଲାସ ଦୁଧ',8],['+1 scoop whey','+୧ ସ୍କୁପ୍ ହ୍ୱେ',24],['+50 g chhena','+୫୦ ଗ୍ରାମ ଛେନା',7]];
}

// ================= data helpers =================
const isPro = () => !!S.hh && Math.max(new Date(S.hh.trial_until).getTime(), new Date(S.hh.pro_until || 0).getTime()) > Date.now();
const paid = () => !!S.hh?.pro_until && new Date(S.hh.pro_until) > new Date();
const trialDays = () => S.hh ? Math.ceil((new Date(S.hh.trial_until) - Date.now()) / 864e5) : 0;
const mate = id => S.mates.find(m => m.id === id);
const blank = () => ({ meals:[], extras:[], water:0, gym:false, steps:0, hr_rest:null, sleep_min:null, kcal_burned:null, watch_at:null });
const logOf = (id, d) => S.logs[id + '|' + key(d)] || blank();
const hasLog = (id, d) => !!S.logs[id + '|' + key(d)];
function planOf(m, d) {
  const md = meatDay(m, d), eo = eggOK(m, d), dow = d.getDay(), sm = summer(d);
  return (m.plan || []).filter(i => {
    if (i.days && !i.k) return i.days.includes(dow);
    if (i.k === 'meat') return md;
    if (i.k === 'alt') return !md;
    if (i.k === 'egg') return eo;
    if (i.k === 'eggalt') return m.diet !== 'veg' && !eo;
    return true;
  }).map(i => sm && i.ts ? { ...i, t: i.ts, o: i.os || i.o } : i);
}
const protein = (m, d) => { const l = logOf(m.id, d); return planOf(m, d).filter(i => l.meals.includes(i.id)).reduce((s, i) => s + i.p, 0) + l.extras.reduce((s, g) => s + g, 0); };
const viewM = () => mate(S.view) || S.me;
const priceOf = k => +(S.hh?.prices?.[k] ?? PRICES[k]);
const itemCost = i => (i.ing || []).reduce((s, [k, q]) => s + q * priceOf(k), 0);
function dayTag(m, d) {
  const f = festival(d);
  if (f === 'kartika') return t('kartika') + (S.hh?.kartika_no_onion ? ' · ' + t('noonion') : '');
  if (f === 'manabasa') return t('manabasa');
  if (m.diet === 'nonveg') return meatDay(m, d) ? t('meatday') : famVeg(d) ? t('hhveg') : t('vegday');
  return '';
}

function grocSuggest(d) {
  const dow = d.getDay(), adults = S.mates.length, kids = S.deps.length, n = adults + kids * 0.6, tm = addDays(d, 1);
  const r = x => Math.round(x / 50) * 50;
  const anyEgg = S.mates.some(m => m.diet !== 'veg');
  if (dow === 0) {
    const eggs = S.mates.reduce((s, m) => s + [0,1,2,3,4,5,6].reduce((a, i) => { const dd = addDays(d, i); return a + planOf(m, dd).filter(x => x.k === 'egg').reduce((b, x) => b + (x.ing?.[0]?.[1] || 0), 0); }, 0), 0);
    return [
      ...(eggs ? [['Eggs', `about ${Math.ceil(eggs / 6) * 6} for the week`]] : []),
      ...(S.mates.some(m => m.diet === 'nonveg') ? [['Fish / chicken', 'buy fresh the day before each non-veg day']] : []),
      ['Chhena / paneer', `about ${r(n * 500)} g`], ['Soya chunks', `${r(n * 200)} g`], ['Milk', `about ${Math.round(n * 3)} L`], ['Dahi', `about ${Math.round(n * 1.5)} kg, or set at home`],
      ['Sattu', '250 g'], ['Badam (peanuts)', '250 g'], ['Chana / matar for ghugni', '500 g'], ['Arhar + moong dal', `${r(n * 500)} g`], ['Atta', `${Math.ceil(n)} kg`], ['Rice', 'as usual'],
      ['Bananas / seasonal fruit', `${Math.ceil(n * 6)}`], ['Vegetables for dalma, santula, saga', 'for the week']];
  }
  const L = [];
  const meat = S.mates.filter(m => meatDay(m, tm)).length;
  if (meat) L.push(['Fish / chicken', `about ${meat * 250} g, for tomorrow`]);
  if ([1,3,5].includes(dow)) L.push(['Chhena / paneer', `about ${r(n * 150)} g`], ['Vegetables for dalma + sabji', 'pumpkin, raw papaya, brinjal, beans, potato'], ['Saga + salad', 'cucumber, tomato, onion'], ['Bananas / fruit', `${Math.ceil(n * 3)}`]);
  L.push(['Dahi', `about ${r(n * 200)} g`], ['Milk', `about ${r(n * 400)} ml`]);
  if ([2,4,6].includes(dow) && anyEgg) L.push(['Eggs', 'check the tray']);
  return L;
}
const TIPS = { lose:['No sugar in tea and no fried snacks today.','Fill half your thali with saga or vegetables.','Strength training first, then walking.','A glass of water before every meal helps you eat less.'],
  gain:['Eat 4–5 times today and do not skip a meal.','Lift heavy: add a little weight if the last set felt easy.','Have your protein within an hour after the gym.','Sleep 7–8 hours tonight: muscle grows while you rest.'],
  maintain:['Hit your protein first, then fill up on vegetables.','Walk 8,000 steps today.','Keep bhata and roti portions the same every day.','Sleep 7 hours tonight.'] };
const RULES = { gain:['Eat 4–5 times a day. Do not skip meals.','Not getting stronger after 4 weeks? Add a glass of milk or ½ cup of bhata.','Waist growing fast? Cut the evening badam or the extra bhata.','Lift heavy, sleep 7–8 hours, drink 3 litres of water.'],
  lose:['No sugar in tea, no sweets, no fried snacks (bara, piaji, gupchup).','Fill half the thali with saga or vegetables.','Not losing after 4 weeks? Cut lunch bhata to ½ cup.','Track waist as well as weight: new muscle can hide fat loss on the scale.','Strength training first, then walking.'],
  maintain:['Keep protein high and portions steady.','Weigh in weekly; adjust bhata by ¼ cup if weight drifts.','Train 3–4 times a week.'] };
const EXERCISES = ['Squat','Leg press','Romanian deadlift','Deadlift','Lunges','Bench press','Incline dumbbell press','Push-ups','Lat pulldown','Seated cable row','Dumbbell row','Pull-ups (assisted)','Shoulder press','Lateral raise','Bicep curl','Tricep pushdown','Leg curl','Leg extension','Calf raise','Hip thrust','Plank (seconds)','Treadmill (minutes)','Cycling (minutes)','Brisk walk (minutes)'];
const KID = { tiffin:[['Chuda santula + 1 boiled egg','Chuda santula + chhena'],['Veg upma + banana'],['Aloo-matar paratha + dahi'],['Idli + chutney + 1 egg','Idli + chutney + chhena'],['Roti roll with egg bhurji','Roti roll with chhena bhurji'],['Rice-dal khechudi + a guava']],
  daily:['2 glasses of milk a day (morning and night)','One fruit after school: banana, guava or papaya','Dal or chhena or egg at every main meal','An hour of outdoor play','Packaged chips and cold drinks only on weekends'] };
const ELDER = { all:['Walk 30 minutes, morning or evening','Dal, saga or chhena at every meal for protein','Drink water through the day, even without thirst','2–3 glasses of milk or dahi a day for calcium'],
  low_salt:'Less salt: no extra salt on pakhala; limit badi, achar, papad and namkeen', low_sugar:'No sugar in tea; whole fruit, not juice; bhata ¾ cup with more dal and sabji', soft_food:'Soft protein: khechudi, dalma, chhena, dahi, well-cooked fish' };

// ================= loading =================
async function loadAll() {
  const { data: me } = await sb.from('members').select('*').eq('id', S.session.user.id).maybeSingle();
  S.me = me || null;
  if (!S.me) return;
  if (S.me.lang && S.me.lang !== LANG) { LANG = S.me.lang; try { localStorage.setItem('df-lang', LANG); } catch (_) {} }
  const [hh, mates, deps] = await Promise.all([sb.from('households').select('*').eq('id', S.me.household_id).single(), sb.from('members').select('*').eq('household_id', S.me.household_id).order('created_at'), sb.from('dependents').select('*').eq('household_id', S.me.household_id).order('created_at')]);
  S.hh = hh.data; S.mates = mates.data || [S.me]; S.deps = deps.data || [];
  if (!mate(S.view)) S.view = S.me.id;
  const ids = S.mates.map(m => m.id);
  const [l, w, wo, g] = await Promise.all([
    sb.from('day_logs').select('*').in('user_id', ids).gte('day', key(addDays(today(), isPro() ? -120 : -8))),
    sb.from('weights').select('*').in('user_id', ids).order('day'),
    sb.from('workouts').select('*').in('user_id', ids).gte('day', key(addDays(today(), -180))).order('created_at'),
    sb.from('groceries').select('*').eq('household_id', S.me.household_id).order('created_at'),
  ]);
  S.logs = {}; for (const r of l.data || []) S.logs[r.user_id + '|' + r.day] = r;
  S.weights = w.data || []; S.workouts = wo.data || []; S.groc = g.data || [];
}
async function loadGroc() { if (!S.me) return; const { data } = await sb.from('groceries').select('*').eq('household_id', S.me.household_id).order('created_at'); S.groc = data || []; if (route() === 'groceries') render(); }
async function refreshGroceries() {
  if (!S.me || !isPro()) return;
  const k = key(today());
  await sb.from('groceries').delete().eq('household_id', S.me.household_id).not('auto_key', 'is', null).not('auto_key', 'like', k + ':%');
  const rows = grocSuggest(today()).map(([n, q]) => ({ household_id: S.me.household_id, name: n, qty: q, auto_key: k + ':' + n, created_by: S.me.id }));
  await sb.from('groceries').upsert(rows, { onConflict: 'household_id,auto_key', ignoreDuplicates: true });
  await loadGroc();
}
let channel;
function live() {
  if (channel) sb.removeChannel(channel);
  channel = sb.channel('hh-' + S.me.household_id)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'groceries', filter: 'household_id=eq.' + S.me.household_id }, loadGroc)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'day_logs' }, pl => {
      const r = pl.new; if (r && r.user_id && r.user_id !== S.me.id && mate(r.user_id)) { S.logs[r.user_id + '|' + r.day] = r; if (['today','together'].includes(route())) render(); }
    }).subscribe();
}

// ================= saving logs =================
const saveT = {};
function editLog(fn) {
  if (S.view !== S.me.id) return;
  const d = new Date(S.cur), k = S.me.id + '|' + key(d), o = S.logs[k];
  const l = o ? { ...o, meals:[...o.meals], extras:[...o.extras] } : blank();
  fn(l); S.logs[k] = l; render();
  clearTimeout(saveT[k]);
  saveT[k] = setTimeout(async () => {
    const { error } = await sb.from('day_logs').upsert({ user_id: S.me.id, day: key(d), meals: l.meals, extras: l.extras, water: l.water, gym: l.gym, steps: l.steps || 0, updated_at: new Date().toISOString() });
    toast(error ? 'Not saved. Check internet.' : 'Saved');
  }, 600);
}


// ================= watch sync (DalmaFit Android app + Health Connect) =================
// The Garmin Connect app writes watch data to Android Health Connect. The native app reads
// only records whose source is Garmin Connect (phone step counter and other apps are ignored)
// and saves today's totals to the day log.
const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const HC = NATIVE && window.Capacitor.Plugins ? window.Capacitor.Plugins.Health : null;
const HC_READ = ['steps', 'totalCalories', 'restingHeartRate', 'heartRate', 'sleep', 'weight'];
const APK_URL = 'https://github.com/routrayabinash/DalmaFit/releases/latest';
const watchOn = () => { try { return localStorage.getItem('df-watch') === '1'; } catch (_) { return false; } };
let watchBusy = false, watchLast = 0;
const GARMIN = 'com.garmin.android.apps.connectmobile';
const isGarmin = x => [x.sourceId, x.sourceName].some(v => v && String(v).toLowerCase().includes('garmin'));
async function garminSamples(type, from, to, limit) {
  const r = await HC.readSamples({ dataType: type, startDate: from.toISOString(), endDate: to.toISOString(), limit: limit || 2000, ascending: false });
  return (r.samples || []).filter(isGarmin);
}
async function hcSum(type, from, to) {
  const xs = await garminSamples(type, from, to, 5000);
  return xs.length ? Math.round(xs.reduce((s, x) => s + (+x.value || 0), 0)) : null;
}
async function hcLatest(type, from, to) {
  const xs = await garminSamples(type, from, to, 200);
  return xs.length ? +xs[0].value : null;
}
async function hcSleep(from, to) {
  const r = { samples: await garminSamples('sleep', from, to, 200) };
  const notSleep = st => st === 'awake' || st === 'inBed';
  let min = 0;
  for (const x of r.samples || []) {
    if (x.stages && x.stages.length) min += x.stages.filter(g => !notSleep(g.stage)).reduce((s, g) => s + (+g.durationMinutes || 0), 0);
    else if (!notSleep(x.sleepState)) min += (new Date(x.endDate) - new Date(x.startDate)) / 6e4;
  }
  return min ? Math.round(min) : null;
}
async function watchConnect() {
  if (!HC) return;
  const a = await HC.isAvailable().catch(() => ({ available: false }));
  if (!a.available) { toast('Install or update Health Connect from the Play Store first'); return; }
  const st = await HC.requestAuthorization({ read: HC_READ }).catch(() => null);
  if (!st || !(st.readAuthorized || []).length) { toast('No access given. Tap Connect again to allow it.'); return; }
  try { localStorage.setItem('df-watch', '1'); } catch (_) {}
  await watchSync(true); render();
}
async function watchSync(loud) {
  if (!HC || !watchOn() || !S.me || watchBusy) return;
  if (!loud && Date.now() - watchLast < 10 * 6e4) return;
  watchBusy = true; watchLast = Date.now();
  const now = new Date(), mid = today(), eve = new Date(+mid - 6 * 36e5), noon = new Date(+mid + 12 * 36e5);
  const v = {}, safe = async (k, f) => { try { const x = await f(); if (x != null && !isNaN(x)) v[k] = x; } catch (_) {} };
  await safe('steps', () => hcSum('steps', mid, now));
  await safe('kcal_burned', () => hcSum('totalCalories', mid, now));
  await safe('hr_rest', async () => { const r = await hcLatest('restingHeartRate', addDays(mid, -1), now); return r ? Math.round(r) : null; });
  await safe('sleep_min', () => hcSleep(eve, noon < now ? noon : now));
  let kg = null; try { kg = await hcLatest('weight', addDays(mid, -1), now); } catch (_) {}
  const k = S.me.id + '|' + key(mid), o = S.logs[k], l = o ? { ...o, meals:[...o.meals], extras:[...o.extras] } : blank();
  if (!v.steps && (l.steps || 0) > 0) delete v.steps; // keep a typed number if Garmin has not synced yet today
  Object.assign(l, v, { watch_at: now.toISOString() }); S.logs[k] = l;
  const { error } = await sb.from('day_logs').upsert({ user_id: S.me.id, day: key(mid), meals: l.meals, extras: l.extras, water: l.water, gym: l.gym, steps: l.steps || 0,
    hr_rest: l.hr_rest ?? null, sleep_min: l.sleep_min ?? null, kcal_burned: l.kcal_burned ?? null, watch_at: l.watch_at, updated_at: now.toISOString() });
  if (kg && kg > 20 && kg < 300 && !S.weights.some(x => x.user_id === S.me.id && x.day === key(mid))) {
    const { data } = await sb.from('weights').upsert({ user_id: S.me.id, day: key(mid), kg: Math.round(kg * 10) / 10 }, { onConflict: 'user_id,day' }).select();
    if (data) S.weights = [...S.weights.filter(x => !(x.user_id === S.me.id && x.day === key(mid))), ...data];
  }
  watchBusy = false;
  if (loud) toast(error ? 'Garmin sync failed. Check internet.' : Object.keys(v).length ? 'Garmin synced' : 'No Garmin data yet today. Open Garmin Connect to sync your watch, then try again.');
  if (!error && ['today', 'together', 'progress'].includes(route())) render();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') watchSync(false); });
const fmtSleep = m => m == null ? '–' : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
const agoText = iso => { if (!iso) return ''; const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };


// ================= streaks and badges =================
function streakOf(m) {
  const d0 = today(); let n = 0;
  for (let i = protein(m, d0) >= m.protein ? 0 : 1; i < 365; i++) { const d = addDays(d0, -i); if (protein(m, d) >= m.protein) n++; else if (isCheat(m, d)) continue; else break; }
  return n;
}
function badgesOf(m) {
  const logs = Object.entries(S.logs).filter(([k]) => k.startsWith(m.id + '|')).map(([k, v]) => ({ day: k.split('|')[1], ...v }));
  const best = (() => { let b = 0, run = 0, prev = null; for (const x of logs.filter(x => protein(m, new Date(x.day + 'T00:00')) >= m.protein).map(x => x.day).sort()) { run = prev && (new Date(x) - new Date(prev)) / 864e5 === 1 ? run + 1 : 1; b = Math.max(b, run); prev = x; } return b; })();
  const cnt = f => logs.filter(f).length, d30 = key(addDays(today(), -30));
  return [
    ['🍛', 'First thali', 'Log your first meal', cnt(x => (x.meals || []).length) > 0],
    ['🔥', '3-day streak', 'Hit protein 3 days running', best >= 3],
    ['⚡', '7-day streak', 'A full week on target', best >= 7],
    ['👑', '30-day streak', 'A month without missing', best >= 30],
    ['👟', '10K day', '10,000 steps in a day', cnt(x => (x.steps || 0) >= 10000) > 0],
    ['💧', 'Hydrated', '3 L of water on 5 days', cnt(x => (x.water || 0) >= 12) >= 5],
    ['🏋️', 'Gym regular', '12 gym days in 30', cnt(x => x.gym && x.day >= d30) >= 12],
    ['😴', 'Slept well', '7 h sleep on 5 nights', cnt(x => (x.sleep_min || 0) >= 420) >= 5],
    ['⌚', 'Garmin linked', 'First sync from Garmin', cnt(x => !!x.watch_at) > 0],
  ];
}
function streakChip() {
  const el = document.getElementById('streak'); if (!el) return;
  if (!S.me) { el.innerHTML = ''; return; }
  const n = streakOf(S.me);
  el.innerHTML = `<span class="streak${n ? '' : ' cold'}" role="img" aria-label="${n}-day protein streak" title="Days in a row you hit your protein">${n ? '🔥' : '🧊'} ${n}</span>`;
}

// ================= routing =================
const ICON = {
  today:'<path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 6v6l4 2"/>',
  together:'<circle cx="9" cy="8" r="4"/><path d="M1 21v-1a7 7 0 0 1 14 0v1"/><path d="M16 3.5a4 4 0 0 1 0 9"/><path d="M23 21v-1a7 7 0 0 0-4-6.3"/>',
  groceries:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  workout:'<path d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8"/>',
  progress:'<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/>',
  home:'<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  cardio:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  walk:'<circle cx="13" cy="4" r="2"/><path d="m8 21 3-7 3 3v4"/><path d="m6 12 2-4 4-1 3 4 3 1"/>',
  rest:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  cheat:'<path d="M4 21h16v-8H4z"/><path d="M4 16.5c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0"/><path d="M12 9v4"/><path d="M12 4.5c1 1 1 2.5 0 3-1-.5-1-2 0-3z"/>',
  check:'<path d="m5 12 5 5 9-10"/>',
  swap:'<path d="M7 4 3 8l4 4"/><path d="M3 8h18"/><path d="m17 20 4-4-4-4"/><path d="M21 16H3"/>',
};
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const glass = '<svg viewBox="0 0 18 26" width="18" height="26" aria-hidden="true"><path d="M2 2h14l-2 22H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3.4 11h11.2l-1.2 12H4.6z" fill="currentColor" opacity=".55"/></svg>';
const TABS = ['home','today','workout','together','progress'];
const TL = { home:['Home','ଘର'], today:['Thali','ଥାଳି'], workout:['Workout','ବ୍ୟାୟାମ'], together:['Family','ପରିବାର'], progress:['Progress','ପ୍ରଗତି'] };
const route = () => { const h = location.hash.slice(1); return [...TABS, 'groceries', 'settings', 'upgrade'].includes(h) ? h : 'home'; };
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

function render() {
  document.documentElement.lang = LANG === 'or' ? 'or' : 'en';
  const tabs = document.getElementById('tabs');
  if (!S.session) { tabs.classList.add('hide'); document.getElementById('streak').innerHTML = ''; document.getElementById('me').innerHTML = ''; return renderAuth(); }
  if (!S.me) { tabs.classList.add('hide'); document.getElementById('me').innerHTML = ''; return renderOnboard(); }
  const r = route();
  tabs.classList.remove('hide');
  tabs.innerHTML = TABS.map(id => `<a href="#${id}" ${r === id ? 'aria-current="page"' : ''}>${svg(ICON[id] || ICON.today)}${TL[id][LANG === 'or' ? 1 : 0]}</a>`).join('');
  const badge = paid() ? 'Pro' : isPro() ? `Pro trial · ${trialDays()} day${trialDays() === 1 ? '' : 's'} left` : 'Free';
  document.getElementById('sub').innerHTML = `<a class="plan${isPro() ? ' pro' : ''}" href="#upgrade">${badge}</a>`;
  document.getElementById('me').innerHTML = `<a class="ava" href="#settings" aria-label="${t('settings')}" title="${t('settings')}">${esc(first(S.me.name).slice(0, 1).toUpperCase())}</a>`;
  streakChip();
  ({ home: renderHome, today: renderToday, together: renderTogether, groceries: renderGroceries, workout: renderWorkout, progress: renderProgress, settings: renderSettings, upgrade: renderUpgrade })[r]();
}
function lockCard(title, text) {
  return `<section class="sec"><div class="lock"><span class="pill">Pro</span><h3 style="margin-top:8px">${title}</h3><p>${text}</p><a href="#upgrade"><button class="pri" style="width:100%">See Pro: ₹${PRICE.monthly}/month</button></a></div></section>`;
}
function langBtn() { return `<button id="lng" style="min-height:36px;font-size:14px">${t('lang')}</button>`; }
function bindLang() { const b = document.getElementById('lng'); if (b) b.onclick = async () => { LANG = LANG === 'or' ? 'en' : 'or'; try { localStorage.setItem('df-lang', LANG); } catch (_) {} if (S.me) { S.me.lang = LANG; sb.from('members').update({ lang: LANG }).eq('id', S.me.id); } render(); }; }

// ================= auth =================
let authMode = 'in';
const L = (e, o) => LANG === 'or' ? o : e;
function renderAuth() {
  document.getElementById('sub').textContent = L('Gym diet from your own Odia kitchen', 'ନିଜ ଓଡ଼ିଆ ରୋଷେଇରୁ ଜିମ୍ ଡାଏଟ୍');
  const up = authMode === 'up';
  app.innerHTML = `<div class="auth"><div style="text-align:right">${langBtn()}</div>
  <div class="hero3d auth-hero">${rings3d([{ v:.78, c:'var(--haldi)' }, { v:.6, c:'var(--water)' }, { v:.88, c:'var(--saga)' }], L('Protein, water and steps rings', 'ପ୍ରୋଟିନ୍, ପାଣି ଓ ପାଦ'))}
   <div><h2>${L('Eat Odia. Train smart.', 'ଓଡ଼ିଆ ଖାଆନ୍ତୁ। ଠିକ୍ ବ୍ୟାୟାମ କରନ୍ତୁ।')}</h2><p>${L('Your BMI, a thali for your body type and a training week, from dalma, bhata, chhena and macha.', 'ଆପଣଙ୍କ BMI, ଶରୀର ଅନୁସାରେ ଥାଳି ଓ ସପ୍ତାହର ବ୍ୟାୟାମ।')}</p></div></div>
  <div class="seg" role="group" aria-label="${L('Sign in or create an account', 'ସାଇନ୍ ଇନ୍ ବା ନୂଆ ଖାତା')}" style="margin-top:18px"><button type="button" data-am="in" aria-pressed="${!up}">${L('Sign in', 'ସାଇନ୍ ଇନ୍')}</button><button type="button" data-am="up" aria-pressed="${up}">${L('Create account', 'ନୂଆ ଖାତା')}</button></div>
  <p class="note" style="margin:12px 0 14px">${up ? L('Free for one person. New accounts get 7 days of Pro.', 'ଜଣେ ପାଇଁ ମାଗଣା। ନୂଆ ଖାତାକୁ ୭ ଦିନ Pro।') : L('Welcome back. Sign in to see your dashboard.', 'ପୁଣି ସ୍ୱାଗତ। ଡ୍ୟାସବୋର୍ଡ ଦେଖିବାକୁ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ।')}</p>
  <form id="af"><label for="em">Email</label><input id="em" type="email" autocomplete="email" required>
  <div style="height:10px"></div><label for="pw">${L('Password (at least 6 characters)', 'ପାସୱାର୍ଡ (ଅନ୍ତତଃ ୬ ଅକ୍ଷର)')}</label><input id="pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" minlength="6" required>
  <div style="height:14px"></div><button class="pri" style="width:100%">${up ? L('Create account', 'ଖାତା ଖୋଲନ୍ତୁ') : L('Sign in', 'ସାଇନ୍ ଇନ୍')}</button>
  <p class="err" id="ae" role="alert"></p></form>
  <p class="note" style="text-align:center">By continuing you agree to the <a href="../terms.html">Terms</a> and <a href="../privacy.html">Privacy Policy</a>.</p></div>`;
  bindLang();
  app.querySelectorAll('[data-am]').forEach(b => b.onclick = () => { authMode = b.dataset.am; renderAuth(); });
  document.getElementById('af').onsubmit = async e => {
    e.preventDefault();
    const email = document.getElementById('em').value.trim(), password = document.getElementById('pw').value, er = document.getElementById('ae');
    er.textContent = L('Please wait…', 'ଅପେକ୍ଷା କରନ୍ତୁ…');
    if (authMode === 'up') {
      const { error } = await sb.auth.signUp({ email, password });
      if (error && !/already registered/i.test(error.message)) { er.textContent = error.message; return; }
    }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    er.textContent = error ? (error.message === 'Invalid login credentials' ? (authMode === 'in' ? 'Wrong email or password. New here? Tap Create account.' : 'Wrong email or password.') : error.message) : '';
  };
}

// ================= onboarding: four short steps =================
const OB = { step:1, name:'', goal:'', goalPicked:false, sex:'female', age:'', weight:'', height:'', activity:'moderate', diet:'nonveg', nonveg_days:[0,3,5], btype:'', btPicked:false, cheat:0, code:'' };
function radios(name, opts, val) { return `<div class="chips" role="radiogroup">${opts.map(([v, x]) => `<label><input type="radio" name="${name}" value="${v}" ${val === v ? 'checked' : ''}>${x}</label>`).join('')}</div>`; }
const FIG = { lean:'<path d="M15 19h10q2 0 2 2l-1 20h-2l-1 19h-6l-1-19h-2l-1-20q0-2 2-2z"/>', athletic:'<path d="M9 19h22q3 0 3 3l-7 19h-1l-1 19h-10l-1-19h-1l-7-19q0-3 3-3z"/>', solid:'<path d="M10 19h20q6 0 6 7l-2 15h-3l-1 19h-20l-1-19h-3l-2-15q0-7 6-7z"/>' };
const figure = k => `<svg viewBox="0 0 40 62" aria-hidden="true"><circle cx="20" cy="9" r="7"/>${FIG[k]}</svg>`;
function btypePicker(name, val, sug) {
  return `<div class="btypes" role="radiogroup" aria-label="${L('Body type', 'ଶରୀର ପ୍ରକାର')}">${Object.entries(BODY_TYPES).map(([k, b]) => `<label class="bt${val === k ? ' on' : ''}"><input type="radio" name="${name}" value="${k}" ${val === k ? 'checked' : ''}>${figure(k)}<b>${L(b.t, b.o)}</b>${sug === k ? `<small>${L('Suggested', 'ପରାମର୍ଶ')}</small>` : ''}</label>`).join('')}</div>`;
}
function bmiMini(w, h) {
  const bi = bmiInfo(w, h); if (!bi) return `<p class="note" style="margin:0">${L('Enter your height and weight to see your BMI.', 'BMI ଦେଖିବାକୁ ଉଚ୍ଚତା ଓ ଓଜନ ଲେଖନ୍ତୁ।')}</p>`;
  return `<div class="bmimini b-${bi.band.k}"><b>${bi.bmi}</b><span>BMI · ${L(bi.band.t, bi.band.o)}<small>${L(`Healthy for your height: ${bi.lo} to ${bi.hi} kg`, `ଆପଣଙ୍କ ଉଚ୍ଚତା ପାଇଁ ସୁସ୍ଥ: ${bi.lo}ରୁ ${bi.hi} କି.ଗ୍ରା.`)}</small></span></div>`;
}
const goalFor = bi => !bi ? 'maintain' : bi.bmi >= 23 ? 'lose' : bi.bmi < 18.5 ? 'gain' : 'maintain';
function renderOnboard() {
  document.getElementById('sub').textContent = L('Set up your plan', 'ଯୋଜନା ତିଆରି');
  const code = (location.search.match(/[?&]join=([A-Za-z0-9]{6})/) || [])[1] || OB.code, st = OB.step, N = 4;
  const bi = bmiInfo(OB.weight, OB.height), sug = bi ? suggestType(bi.bmi) : 'athletic';
  if (!OB.btPicked) OB.btype = sug;
  if (!OB.goalPicked) OB.goal = goalFor(bi);
  const steps = [L('About you', 'ଆପଣଙ୍କ ବିଷୟରେ'), L('Your body', 'ଆପଣଙ୍କ ଶରୀର'), L('Your goal', 'ଲକ୍ଷ୍ୟ'), L('Your food', 'ଖାଦ୍ୟ')];
  app.innerHTML = `<div class="auth" style="max-width:520px"><div style="display:flex;justify-content:space-between;align-items:center"><span class="stepn">${L(`Step ${st} of ${N}`, `ପଦକ୍ଷେପ ${st} / ${N}`)}: ${steps[st - 1]}</span>${langBtn()}</div>
  <div class="obar" role="progressbar" aria-valuemin="1" aria-valuemax="${N}" aria-valuenow="${st}"><s style="width:${st / N * 100}%"></s></div>
  <form id="ob" novalidate>
   <fieldset data-step="1" ${st === 1 ? '' : 'hidden'}><legend><h2>${L('Let\'s build your plan', 'ଆସନ୍ତୁ ଯୋଜନା ତିଆରି କରିବା')}</h2></legend>
    <label for="nm">${L('Your name', 'ଆପଣଙ୍କ ନାମ')}</label><input id="nm" required maxlength="30" autocomplete="given-name" value="${esc(OB.name)}">
    <div style="height:14px"></div><label>${L('Sex (for the calorie formula)', 'ଲିଙ୍ଗ (କ୍ୟାଲୋରି ହିସାବ ପାଇଁ)')}</label>${radios('sex', [['female', L('Female', 'ମହିଳା')], ['male', L('Male', 'ପୁରୁଷ')]], OB.sex)}
    <div style="height:14px"></div><label for="ag">${L('Age', 'ବୟସ')}</label><input id="ag" type="number" inputmode="numeric" min="18" max="100" required value="${esc(OB.age)}"></fieldset>
   <fieldset data-step="2" ${st === 2 ? '' : 'hidden'}><legend><h2>${L('Height and weight', 'ଉଚ୍ଚତା ଓ ଓଜନ')}</h2></legend>
    <div class="f2"><div><label for="ht">${L('Height cm', 'ଉଚ୍ଚତା ସେ.ମି.')}</label><input id="ht" type="number" inputmode="decimal" min="120" max="230" required value="${esc(OB.height)}"></div>
     <div><label for="wt">${L('Weight kg', 'ଓଜନ କି.ଗ୍ରା.')}</label><input id="wt" type="number" inputmode="decimal" step="0.1" min="30" max="250" required value="${esc(OB.weight)}"></div></div>
    <div class="ftin"><span>${L('Know it in feet?', 'ଫୁଟରେ ଜାଣନ୍ତି?')}</span><input id="ft" type="number" inputmode="numeric" min="4" max="7" aria-label="Feet" placeholder="ft"><input id="in" type="number" inputmode="numeric" min="0" max="11" aria-label="Inches" placeholder="in"></div>
    <div id="obmi" aria-live="polite">${bmiMini(OB.weight, OB.height)}</div>
    <div style="height:14px"></div><label>${L('Which sounds most like you?', 'କେଉଁଟି ଆପଣଙ୍କ ପରି?')}</label><div id="obt">${btypePicker('btype', OB.btype, bi ? sug : '')}</div>
    <p class="note" id="obtw">${L(BODY_TYPES[OB.btype].who, BODY_TYPES[OB.btype].ow)}</p></fieldset>
   <fieldset data-step="3" ${st === 3 ? '' : 'hidden'}><legend><h2>${L('What do you want?', 'ଆପଣ କ\'ଣ ଚାହାନ୍ତି?')}</h2></legend>
    ${radios('goal', [['lose', L('Lose fat', 'ଚର୍ବି କମାଇବା')], ['gain', L('Build muscle', 'ମାଂସପେଶୀ ବଢ଼ାଇବା')], ['maintain', L('Stay fit', 'ଫିଟ୍ ରହିବା')]], OB.goal)}
    ${bi ? `<p class="note">${L(`With a BMI of ${bi.bmi}, most people start with "${{ lose:'Lose fat', gain:'Build muscle', maintain:'Stay fit' }[goalFor(bi)]}". It's your call.`, `BMI ${bi.bmi} ହେଲେ ସାଧାରଣତଃ "${{ lose:'ଚର୍ବି କମାଇବା', gain:'ମାଂସପେଶୀ ବଢ଼ାଇବା', maintain:'ଫିଟ୍ ରହିବା' }[goalFor(bi)]}"ରୁ ଆରମ୍ଭ।`)}</p>` : ''}
    <div style="height:14px"></div><label>${L('How active are you?', 'କେତେ ସକ୍ରିୟ?')}</label>${radios('act', [['light', L('Gym/walk 1–2 days', 'ଜିମ୍/ଚାଲିବା ୧–୨ ଦିନ')], ['moderate', L('Gym 3–4 days', 'ଜିମ୍ ୩–୪ ଦିନ')], ['heavy', L('Gym 5+ days', 'ଜିମ୍ ୫+ ଦିନ')]], OB.activity)}</fieldset>
   <fieldset data-step="4" ${st === 4 ? '' : 'hidden'}><legend><h2>${L('What do you eat?', 'କ\'ଣ ଖାଆନ୍ତି?')}</h2></legend>
    ${radios('diet', [['veg', L('Niramisa (veg)', 'ନିରାମିଷ')], ['egg', L('Veg + eggs', 'ନିରାମିଷ + ଅଣ୍ଡା')], ['nonveg', L('Amisa (non-veg)', 'ଆମିଷ')]], OB.diet)}
    <div id="nvd" class="${OB.diet === 'nonveg' ? '' : 'hide'}" style="margin-top:10px"><label>${L('Non-veg days', 'ଆମିଷ ଦିନ')}</label><div class="chips">${DAYS.map((d, i) => `<label><input type="checkbox" name="nv" value="${i}" ${OB.nonveg_days.includes(i) ? 'checked' : ''}>${d}</label>`).join('')}</div>
     <p class="note">${L('Kartika month and Manabasa Thursdays switch to veg automatically.', 'କାର୍ତ୍ତିକ ଓ ମାଣବସା ଗୁରୁବାର ନିଜେ ନିରାମିଷ ହୁଏ।')}</p></div>
    <div style="height:14px"></div><label>${L('Your cheat day: eat whatever you love', 'ଚିଟ୍ ଦିନ: ଯାହା ଭଲ ଲାଗେ ଖାଆନ୍ତୁ')}</label>${radios('cheat', [...DAYS.map((d, i) => [String(i), d]), ['-1', L('No cheat day', 'ଚିଟ୍ ଦିନ ନାହିଁ')]], String(OB.cheat))}
    <p class="note">${L('Chhena poda, rasagola, dahibara aloodum: one day a week, no guilt. Your streak stays safe.', 'ଛେନା ପୋଡ଼, ରସଗୋଲା, ଦହିବରା ଆଳୁଦମ୍: ସପ୍ତାହରେ ଦିନେ। ଷ୍ଟ୍ରିକ୍ ଭାଙ୍ଗେ ନାହିଁ।')}</p>
    <div style="height:14px"></div><label for="cd">${L('Invite code from your family (optional)', 'ପରିବାରର ଇନଭାଇଟ୍ କୋଡ୍ (ଇଚ୍ଛାଧୀନ)')}</label><input id="cd" maxlength="6" placeholder="e.g. 8C31B2" value="${esc(code)}" style="text-transform:uppercase"></fieldset>
   <div class="obnav">${st > 1 ? `<button type="button" id="obk">${L('Back', 'ପଛକୁ')}</button>` : ''}<button class="pri">${st < N ? L('Next', 'ଆଗକୁ') : L('Build my plan', 'ମୋ ଯୋଜନା ତିଆରି କରନ୍ତୁ')}</button></div>
   <p class="err" id="oe" role="alert"></p>
  </form><button id="so" style="width:100%;margin-top:8px;background:transparent;border:0;color:var(--mut)">${L('Sign out', 'ସାଇନ୍ ଆଉଟ୍')}</button></div>`;
  bindLang();
  const $ = id => document.getElementById(id), v = n => app.querySelector(`input[name=${n}]:checked`)?.value;
  const grab = () => {
    if ($('nm')) OB.name = $('nm').value.trim(); if (v('sex')) OB.sex = v('sex'); OB.age = $('ag').value ? +$('ag').value : '';
    OB.height = $('ht').value ? +$('ht').value : ''; OB.weight = $('wt').value ? +$('wt').value : ''; if (v('btype')) OB.btype = v('btype');
    if (v('goal') && OB.goalPicked) OB.goal = v('goal'); if (v('act')) OB.activity = v('act'); if (v('diet')) OB.diet = v('diet');
    OB.nonveg_days = [...app.querySelectorAll('input[name=nv]:checked')].map(x => +x.value); OB.cheat = +(v('cheat') ?? 0); OB.code = $('cd').value.trim().toUpperCase();
  };
  const live = () => { grab(); const b = bmiInfo(OB.weight, OB.height), s2 = b ? suggestType(b.bmi) : 'athletic'; if (!OB.btPicked) OB.btype = s2;
    $('obmi').innerHTML = bmiMini(OB.weight, OB.height); $('obt').innerHTML = btypePicker('btype', OB.btype, b ? s2 : ''); $('obtw').textContent = L(BODY_TYPES[OB.btype].who, BODY_TYPES[OB.btype].ow); bindBt(); };
  const bindBt = () => app.querySelectorAll('input[name=btype]').forEach(r => r.onchange = () => { OB.btPicked = true; OB.btype = r.value; app.querySelectorAll('.bt').forEach(l => l.classList.toggle('on', l.contains(r))); $('obtw').textContent = L(BODY_TYPES[r.value].who, BODY_TYPES[r.value].ow); });
  bindBt();
  app.querySelectorAll('input[name=goal]').forEach(r => r.onchange = () => { OB.goalPicked = true; OB.goal = r.value; });
  $('ht').oninput = live; $('wt').oninput = live;
  const ftin = () => { const f = +$('ft').value || 0, i = +$('in').value || 0; if (f) { $('ht').value = Math.round(f * 30.48 + i * 2.54); live(); } };
  $('ft').oninput = ftin; $('in').oninput = ftin;
  app.querySelectorAll('input[name=diet]').forEach(r => r.onchange = () => $('nvd').classList.toggle('hide', r.value !== 'nonveg' || !r.checked));
  $('so').onclick = () => sb.auth.signOut();
  if ($('obk')) $('obk').onclick = () => { grab(); OB.step--; renderOnboard(); window.scrollTo(0, 0); };
  $('ob').onsubmit = async e => {
    e.preventDefault();
    const fs = app.querySelector(`fieldset[data-step="${st}"]`), bad = [...fs.querySelectorAll('input')].find(i => !i.checkValidity());
    if (bad) { bad.reportValidity(); bad.focus(); return; }
    grab();
    if (st < N) { OB.step++; renderOnboard(); window.scrollTo(0, 0); return; }
    if (OB.diet === 'nonveg' && !OB.nonveg_days.length) OB.nonveg_days = [0,3,5];
    const er = $('oe'); er.textContent = L('Building your plan…', 'ଯୋଜନା ତିଆରି ହେଉଛି…');
    const m = { ...OB, ...calcTargets(OB), nonveg_days: OB.diet === 'nonveg' ? OB.nonveg_days : [] };
    const p = { name: m.name, goal: m.goal, sex: m.sex, age: m.age, weight: m.weight, height: m.height, activity: m.activity, diet: m.diet, nonveg_days: m.nonveg_days, protein: m.protein, kcal: m.kcal, plan: buildPlan(m), extras: buildExtras(m) };
    const { error } = await sb.rpc('setup_member', { p });
    if (error) { er.textContent = error.message; return; }
    bodySave({ btype: OB.btype, cheat: OB.cheat, planFor: OB.btype });
    await sb.from('members').update({ lang: LANG }).eq('id', S.session.user.id);
    if (OB.code) { const j = await sb.rpc('join_household', { code: OB.code }); toast(j.error ? j.error.message : 'Joined the family'); }
    history.replaceState(null, '', location.pathname + '#home');
    await boot();
  };
}

// ================= shared bits =================
function seg() {
  if (S.mates.length < 2) return '';
  return `<div class="seg" style="grid-template-columns:repeat(${Math.min(S.mates.length, 3)},1fr);overflow-x:auto" role="group" aria-label="Whose view">${S.mates.map(m => `<button data-view="${esc(m.id)}" aria-pressed="${S.view === m.id}">${m.id === S.me.id ? (LANG === 'or' ? 'ମୁଁ' : 'Me') : esc(first(m.name))}</button>`).join('')}</div>`;
}
function bindSeg() { app.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { S.view = b.dataset.view; render(); }); }
function briefing() {
  const d = today(), y = addDays(d, -1), me = S.me, tag = dayTag(me, d) || (strictVeg(d) ? t('vegday') : '');
  const yl = S.mates.map(m => hasLog(m.id, y) ? `${esc(first(m.name))}: ${protein(m, y)}/${m.protein} g, ${logOf(m.id, y).water / 4} L, ${(logOf(m.id, y).steps || 0).toLocaleString('en-IN')} steps, gym ${logOf(m.id, y).gym ? 'done' : 'skipped'}` : `${esc(first(m.name))}: ${t('nothing')}`).join(' · ');
  const tips = TIPS[me.goal] || TIPS.maintain;
  return `<details class="brief"><summary>${t('brief')}</summary><div class="bd">
   <p><b>${t('yesterday')}</b> ${yl}</p>
   <p><b>${t('today')}</b> ${me.protein} ${t('ofprotein')}${tag ? ' · ' + esc(tag) : ''}, 3 L.</p>
   <p><b>${t('tip')}</b> ${esc(tips[Math.floor(d / 864e5) % tips.length])}</p>
   ${isPro() ? `<p><b>${d.getDay() === 0 ? t('weekly') : t('buy')}</b> ${esc(grocSuggest(d).map(g => g[0]).join(', '))} <a href="#groceries">${t('openlist')}</a></p>` : ''}
   ${d.getDay() === 0 ? '<p><b>Sunday</b> weigh-in day. <a href="#progress">Log it</a></p>' : ''}</div></details>`;
}

// ================= body type + cheat day (kept on this phone, per person) =================
const bpKey = () => 'df-body-' + (S.me?.id || S.session?.user?.id || '');
function bpRaw() { try { return JSON.parse(localStorage.getItem(bpKey()) || '{}') || {}; } catch (_) { return {}; } }
function bodyPrefs() {
  const r = bpRaw(), bi = S.me ? bmiInfo(S.me.weight, S.me.height) : null;
  return { btype: BODY_TYPES[r.btype] ? r.btype : bi ? suggestType(bi.bmi) : 'athletic', cheat: Number.isInteger(r.cheat) ? r.cheat : 0, moved: r.moved || '', planFor: r.planFor || '' };
}
function bodySave(o) { try { localStorage.setItem(bpKey(), JSON.stringify({ ...bpRaw(), ...o })); } catch (_) {} }
const weekStart = d => addDays(d, -d.getDay());
function isCheat(m, d) {
  if (!S.me || !m || m.id !== S.me.id) return false;
  const p = bodyPrefs();
  if (p.moved && key(weekStart(parseD(p.moved))) === key(weekStart(d))) return key(d) === p.moved;
  return p.cheat >= 0 && d.getDay() === p.cheat;
}
function nextCheat() { for (let i = 0; i < 14; i++) if (isCheat(S.me, addDays(today(), i))) return i; return null; }
async function rebuildPlan(btype) {
  const m = { ...S.me, btype }, plan = buildPlan(m), extras = buildExtras(m);
  const { error } = await sb.from('members').update({ plan, extras }).eq('id', S.me.id);
  if (error) { toast(L('Not saved', 'ସେଭ୍ ହେଲା ନାହିଁ')); return false; }
  Object.assign(S.me, { plan, extras }); bodySave({ btype, planFor: btype }); return true;
}
const stepGoal = (m, bt) => bt === 'solid' || m.goal === 'lose' ? 10000 : 8000;

// ================= Home: the dashboard =================
function rings3d(rs, label) {
  const R = [54, 41, 28];
  return `<svg class="rings" viewBox="0 0 132 132" role="img" aria-label="${esc(label)}"><defs><filter id="rsh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-opacity=".35"/></filter></defs>` +
    rs.map((x, i) => { const r = R[i], c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, x.v || 0));
      return `<circle cx="66" cy="66" r="${r}" fill="none" stroke="${x.c}" stroke-opacity=".2" stroke-width="11"/><circle class="rg" cx="66" cy="66" r="${r}" fill="none" stroke="${x.c}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${(c * v).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 66 66)" filter="url(#rsh)"/>`; }).join('') + '</svg>';
}
function bmiGauge(bi) {
  const arc = (a, b) => { const p = t => { const ang = Math.PI * (1 - t); return [100 + 80 * Math.cos(ang), 96 - 80 * Math.sin(ang)]; }, [x1, y1] = p(a), [x2, y2] = p(b); return `M${x1.toFixed(1)} ${y1.toFixed(1)}A80 80 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
  const segs = [[0, .175, 'var(--water)'], [.175, .4, 'var(--saga)'], [.4, .5, 'var(--haldi)'], [.5, 1, 'var(--alta)']];
  const ang = Math.PI * (1 - bi.pos), mx = 100 + 80 * Math.cos(ang), my = 96 - 80 * Math.sin(ang);
  return `<svg class="gauge" viewBox="0 0 200 110" role="img" aria-label="BMI ${bi.bmi}, ${esc(bi.band.t)}">${segs.map(([a, b, c]) => `<path d="${arc(a + .006, b - .006)}" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="butt"/>`).join('')}
   <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="10" class="gk"/><text x="100" y="82" class="gv">${bi.bmi}</text><text x="100" y="102" class="gl">BMI</text></svg>`;
}
function trainStrip(m, bt, cheat) {
  const wk = trainWeek(bt, m.goal, -1), d0 = weekStart(today()), sg = stepGoal(m, bt);
  const order = [1, 2, 3, 4, 5, 6, 0];
  return `<ol class="week3d">${order.map(i => { const d = addDays(d0, i), w = isCheat(m, d) ? { kind:'cheat', t:'Feast, then a long walk', o:'ଭୋଜି, ତା ପରେ ଲମ୍ବା ଚାଲିବା', mins:45 } : wk[i], l = logOf(m.id, d), isT = key(d) === key(today());
    const done = d <= today() && (l.gym || (l.steps || 0) >= sg || mvHistory(m).some(h => h.day === key(d)));
    return `<li class="k-${w.kind}${isT ? ' now' : ''}${done ? ' done' : ''}"><b>${DAYS[i].slice(0, 2)}</b><span class="ico">${svg(done ? ICON.check : w.kind === 'strength' ? ICON.workout : ICON[w.kind])}</span><small>${w.mins ? w.mins + "'" : L('off', 'ଛୁଟି')}</small><span class="sr">${L(w.t, w.o)}${done ? ', ' + L('done', 'ହେଲା') : ''}</span></li>`; }).join('')}</ol>`;
}
function renderHome() {
  const m = S.me, d = today(), r = logOf(m.id, d), pr = protein(m, d), bp = bodyPrefs(), bt = bp.btype, B = BODY_TYPES[bt], bi = bmiInfo(m.weight, m.height);
  const sg = stepGoal(m, bt), mac = macros(+m.kcal, +m.protein, bt), nc = nextCheat(), cheatNow = nc === 0;
  const wk = trainWeek(bt, m.goal, -1), tw = cheatNow ? { kind:'cheat', t:'Feast, then a long walk', o:'ଭୋଜି, ତା ପରେ ଲମ୍ବା ଚାଲିବା', mins:45 } : wk[d.getDay()];
  const hr = new Date().getHours(), hi = hr < 12 ? L('Good morning', 'ସୁପ୍ରଭାତ') : hr < 17 ? L('Good afternoon', 'ନମସ୍କାର') : L('Good evening', 'ଶୁଭ ସନ୍ଧ୍ୟା');
  const usedThisWeek = (() => { for (let i = 0; i < d.getDay(); i++) if (isCheat(m, addDays(weekStart(d), i))) return true; return false; })();
  const foods = cheatFoods(m.diet, strictVeg(d) || famVeg(d));
  const gap = !bi ? '' : bi.gap > 0 ? L(`${bi.gap} kg above the healthy range for your height.`, `ଆପଣଙ୍କ ଉଚ୍ଚତା ପାଇଁ ସୁସ୍ଥ ସୀମାଠାରୁ ${bi.gap} କି.ଗ୍ରା. ଅଧିକ।`) : bi.gap < 0 ? L(`${-bi.gap} kg below the healthy range for your height.`, `ସୁସ୍ଥ ସୀମାଠାରୁ ${-bi.gap} କି.ଗ୍ରା. କମ୍।`) : L('You are in the healthy range for your height.', 'ଆପଣ ସୁସ୍ଥ ସୀମା ଭିତରେ ଅଛନ୍ତି।');
  const mbar = (lbl, g, kc, c) => `<div class="mb"><span>${lbl}</span><i><s style="width:${Math.round(kc / m.kcal * 100)}%;background:${c}"></s></i><b>${g} g</b></div>`;
  app.innerHTML = `<section class="sec"><div class="hero3d">
    <div class="hh"><p>${hi}, ${esc(first(m.name))}</p><small>${d.toLocaleDateString(LANG === 'or' ? 'or-IN' : 'en-IN', { weekday:'long', day:'numeric', month:'long' })}</small></div>
    ${rings3d([{ v: pr / m.protein, c: 'var(--haldi)' }, { v: r.water / 12, c: 'var(--water)' }, { v: (r.steps || 0) / sg, c: 'var(--saga)' }], L('Today: protein, water and steps', 'ଆଜି: ପ୍ରୋଟିନ୍, ପାଣି ଓ ପାଦ'))}
    <ul class="leg"><li><i style="background:var(--haldi)"></i>${L('Protein', 'ପ୍ରୋଟିନ୍')}<b>${pr} / ${m.protein} g</b></li><li><i style="background:var(--water)"></i>${L('Water', 'ପାଣି')}<b>${r.water / 4} / 3 L</b></li><li><i style="background:var(--saga)"></i>${L('Steps', 'ପାଦ')}<b>${(r.steps || 0).toLocaleString('en-IN')} / ${sg.toLocaleString('en-IN')}</b></li></ul>
    <a href="#today" class="hbtn"><button class="pri">${cheatNow ? L('Open today\'s thali (cheat day)', 'ଆଜିର ଥାଳି (ଚିଟ୍ ଦିନ)') : L('Open today\'s thali', 'ଆଜିର ଥାଳି ଖୋଲନ୍ତୁ')}</button></a></div></section>
   ${cheatNow ? `<section class="sec"><div class="cheat card3d"><h2>${svg(ICON.cheat)} ${L('It\'s your cheat day', 'ଆଜି ଆପଣଙ୍କ ଚିଟ୍ ଦିନ')}</h2>
     <p>${L('Eat the Odia treats you love today. Your streak is safe.', 'ଆଜି ପସନ୍ଦର ଓଡ଼ିଆ ଖାଦ୍ୟ ଖାଆନ୍ତୁ। ଷ୍ଟ୍ରିକ୍ ଭାଙ୍ଗିବ ନାହିଁ।')}</p>
     <ul class="treats">${foods.map(f => `<li>${esc(L(f.t, f.o))}</li>`).join('')}</ul>
     <ul class="rules">${CHEAT_RULES.map(x => `<li>${esc(L(x[0], x[1]))}</li>`).join('')}</ul></div></section>` : ''}
   ${bi ? `<section class="sec"><div class="card3d bmi b-${bi.band.k}"><div class="bh"><h2>${L('Your BMI', 'ଆପଣଙ୍କ BMI')}</h2><span class="band">${esc(L(bi.band.t, bi.band.o))}</span></div>${bmiGauge(bi)}
     <p class="gap">${gap}</p><p class="note">${L(`Healthy weight for ${+m.height} cm: ${bi.lo} to ${bi.hi} kg. DalmaFit uses the Indian BMI ranges, where healthy is 18.5 to 22.9. BMI can't tell muscle from fat, so your waist and how you feel count too.`, `${+m.height} ସେ.ମି. ପାଇଁ ସୁସ୍ଥ ଓଜନ: ${bi.lo}ରୁ ${bi.hi} କି.ଗ୍ରା.। ଭାରତୀୟ BMI ସୀମା: ସୁସ୍ଥ ୧୮.୫ରୁ ୨୨.୯।`)}</p></div></section>` : ''}
   <section class="sec"><h2>${L('Your body type', 'ଆପଣଙ୍କ ଶରୀର ପ୍ରକାର')}</h2><div id="hbt">${btypePicker('h_bt', bt, bi ? suggestType(bi.bmi) : '')}</div>
    <p class="note">${esc(L(B.who, B.ow))}</p>
    ${bp.planFor !== bt ? `<button class="pri" id="rebuild" style="width:100%;margin-top:10px">${L(`Update my thali for a ${B.t.toLowerCase()} build`, 'ଏହି ଶରୀର ପାଇଁ ଥାଳି ବଦଳାନ୍ତୁ')}</button>` : ''}</section>
   <section class="sec"><div class="card3d"><div class="bh"><h2>${L('Your diet plan', 'ଆପଣଙ୍କ ଡାଏଟ୍')}</h2><span class="band">${(+m.kcal).toLocaleString('en-IN')} kcal</span></div>
    ${mbar(L('Protein', 'ପ୍ରୋଟିନ୍'), mac.p, mac.p * 4, 'var(--haldi)')}${mbar(L('Carbs', 'କାର୍ବ'), mac.c, mac.c * 4, 'var(--saga)')}${mbar(L('Fat', 'ଚର୍ବି'), mac.f, mac.f * 9, 'var(--water)')}
    <ul class="tips">${(LANG === 'or' ? B.od : B.diet).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <a href="#today">${L('See today\'s thali', 'ଆଜିର ଥାଳି ଦେଖନ୍ତୁ')}</a></div></section>
   <section class="sec"><h2>${L('Your training week', 'ସପ୍ତାହର ବ୍ୟାୟାମ')}</h2>${trainStrip(m, bt)}
    <div class="today3d card3d k-${tw.kind}"><span class="ico">${svg(tw.kind === 'strength' ? ICON.workout : ICON[tw.kind])}</span><p><small>${L('Today', 'ଆଜି')}</small><b>${esc(L(tw.t, tw.o))}</b>${tw.mins ? `<span>${tw.mins} ${L('minutes', 'ମିନିଟ୍')}</span>` : ''}</p>
     ${tw.kind === 'strength' ? `<a href="#workout"><button class="pri">${L('Start', 'ଆରମ୍ଭ')}</button></a>` : ''}</div>
    <p class="note">${L(`Built for a ${B.t.toLowerCase()} build${m.goal === 'lose' ? ' losing fat: a little more walking each week' : m.goal === 'gain' ? ' building muscle: strength first, short cardio' : ''}. A day counts as done when you mark the gym, do home moves, or reach ${sg.toLocaleString('en-IN')} steps.`, `ଜିମ୍, ଘର ବ୍ୟାୟାମ ବା ${sg.toLocaleString('en-IN')} ପାଦ ହେଲେ ଦିନଟି ପୂରା।`)}</p></section>
   ${!cheatNow ? `<section class="sec"><div class="cheat card3d"><h2>${svg(ICON.cheat)} ${L('Cheat day', 'ଚିଟ୍ ଦିନ')}</h2>
     ${nc == null ? `<p>${L('You have no cheat day set. One day a week of eating what you love makes it easier to stick with the plan.', 'ଚିଟ୍ ଦିନ ନାହିଁ। ସପ୍ତାହରେ ଦିନେ ପସନ୍ଦର ଖାଦ୍ୟ ଖାଇଲେ ଯୋଜନା ମାନିବା ସହଜ।')}</p><a href="#settings">${L('Pick a cheat day', 'ଚିଟ୍ ଦିନ ବାଛନ୍ତୁ')}</a>`
     : `<p><b class="big">${nc === 1 ? L('Tomorrow', 'କାଲି') : L(`In ${nc} days`, `${nc} ଦିନ ପରେ`)}</b> · ${DAYS[addDays(d, nc).getDay()]}</p>
     <p class="note">${L('Saving up for', 'ଅପେକ୍ଷା')}: ${foods.slice(0, 4).map(f => esc(L(f.t, f.o))).join(', ')}…</p>
     <div class="row" style="margin-top:10px">${!usedThisWeek ? `<button id="cheatnow">${L('Make today my cheat day', 'ଆଜି ଚିଟ୍ ଦିନ କରନ୍ତୁ')}</button>` : ''}<a href="#settings">${L('Change day', 'ଦିନ ବଦଳାନ୍ତୁ')}</a></div>`}</div></section>` : ''}
   <section class="sec"><a class="card3d lnk" href="#groceries">${svg(ICON.groceries)}<span><b>${L('Bazaar list', 'ବଜାର ତାଲିକା')}</b><small>${L('What to buy this week for your thali', 'ଏହି ସପ୍ତାହର ଥାଳି ପାଇଁ କିଣିବା')}</small></span></a></section>
   <p class="note" style="padding-bottom:16px">${L('Estimates for healthy adults, not medical advice. Check with a doctor if you have a health condition or are pregnant.', 'ସୁସ୍ଥ ବୟସ୍କଙ୍କ ପାଇଁ ଆନୁମାନିକ, ଡାକ୍ତରୀ ପରାମର୍ଶ ନୁହେଁ।')}</p>`;
  app.querySelectorAll('input[name=h_bt]').forEach(x => x.onchange = () => { bodySave({ btype: x.value }); render(); });
  const rb = document.getElementById('rebuild'); if (rb) rb.onclick = async () => { rb.disabled = true; if (await rebuildPlan(bt)) { toast(L('Thali updated for your body type', 'ଥାଳି ବଦଳିଲା')); render(); } else rb.disabled = false; };
  const cn = document.getElementById('cheatnow'); if (cn) cn.onclick = () => { bodySave({ moved: key(today()) }); toast(L('Today is your cheat day. Enjoy!', 'ଆଜି ଚିଟ୍ ଦିନ। ଉପଭୋଗ କରନ୍ତୁ!')); render(); };
}

// ================= Today =================
function renderToday() {
  const m = viewM(), d = S.cur, r = logOf(m.id, d), pr = protein(m, d), tg = m.protein, pl = planOf(m, d), mine = m.id === S.me.id;
  const diff = Math.round((d - today()) / 864e5), minDiff = isPro() ? -120 : -6, tag = dayTag(m, d);
  let meals = '', g = '';
  const groups = [...new Set(pl.map(i => i.g))].map(gn => { const its = pl.filter(i => i.g === gn), max = Math.max(...its.map(i => +i.p)), got = its.filter(i => r.meals.includes(i.id)).reduce((s, i) => s + i.p, 0); return { gn, got, max }; });
  for (const i of groups.flatMap(G => pl.filter(x => x.g === G.gn))) { if (i.g !== g) { const G = groups.find(x => x.gn === i.g); meals += `<li class="grp"><span>${esc(t(i.g))}</span><i class="${G.got >= G.max ? 'full' : ''}">${G.got} g</i></li>`; g = i.g; } const on = r.meals.includes(i.id);
    meals += `<li class="${mine ? 'sw' : ''}"><label class="it${on ? ' on' : ''}"><input type="checkbox" data-meal="${esc(i.id)}" ${on ? 'checked' : ''} ${mine ? '' : 'disabled'}><span>${esc(io(i))}</span><em>${+i.p} g</em></label>${mine ? `<button class="swb" data-swap="${esc(i.id)}" aria-label="${t('swap')}: ${esc(io(i))}" title="${t('swap')}">${svg(ICON.swap)}</button>` : ''}</li>`; }
  const xs = r.extras.reduce((s, x) => s + x, 0), ex = m.extras || [];
  const exLabel = q => q.length > 2 ? (LANG === 'or' ? q[1] : q[0]) : q[0], exG = q => +q[q.length - 1];
  const plateText = `${first(m.name)}'s thali (${d.toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'short'})}${tag ? ', ' + tag : ''}):\n` + pl.map(i => `• ${io(i)} (${i.p} g)`).join('\n') + `\nProtein target ${tg} g. Made with ${APP}.`;
  const nxt = pl.filter(i => !r.meals.includes(i.id)).sort((a, b) => b.p - a.p)[0];
  app.innerHTML = `<section class="sec">${seg()}
   <div class="dn"><button id="prev" aria-label="Previous day" ${diff <= minDiff ? 'disabled' : ''}>‹</button><b>${diff === 0 ? t('today') : diff === -1 ? t('yesterday') : d.toLocaleDateString('en-IN', {weekday:'short', day:'numeric', month:'short'})}</b><button id="next" aria-label="Next day" ${diff >= 0 ? 'disabled' : ''}>›</button></div>
   ${diff <= minDiff && !isPro() ? '<p class="note" style="text-align:center">Free shows the last 7 days. <a href="#upgrade">Pro</a> keeps all your history.</p>' : ''}
   ${isCheat(m, d) ? `<p class="cheatban">${svg(ICON.cheat)}<span><b>${L('Cheat day', 'ଚିଟ୍ ଦିନ')}</b>${L('Eat what you love today. Your streak is safe.', 'ଆଜି ଯାହା ଭଲ ଲାଗେ ଖାଆନ୍ତୁ। ଷ୍ଟ୍ରିକ୍ ଭାଙ୍ଗିବ ନାହିଁ।')}</span></p>` : ''}
   ${thali(m, d, r, pl, groups, pr, tg)}
   ${tag ? `<span class="tag">${esc(tag)}</span>` : ''}
   ${pr >= tg ? `<p class="won-line">${t('hit')}</p>` : (mine && nxt ? `<div class="next"><p><b>${tg - pr} ${t('togo')}</b><span>${t('nextup')}: ${esc(io(nxt))}, +${+nxt.p} g</span></p><button class="pri" id="nx" data-id="${esc(nxt.id)}">${t('tickit')}</button></div>` : '')}
   <div class="stats"><div><span>${t('ticked')}</span><b>${r.meals.filter(id => pl.some(i => i.id === id)).length} / ${pl.length}</b></div><div><span>${t('waterL')}</span><b>${r.water / 4} / 3 L</b></div><div><span>${t('stepsL')}</span><b>${(r.steps || 0).toLocaleString('en-IN')}</b></div></div>
   ${diff === 0 && mine ? briefing() : ''}
   ${mine ? '' : `<p class="note">You are viewing ${esc(m.name)}'s day. Only they can change it.</p>`}</section>
   <section class="sec"><h2>${mine ? t('myplate') : esc(first(m.name)) + "'s thali"}</h2><ul class="ml">${meals}</ul>
   <p class="note">${t('kcalnote')} ${(+m.kcal).toLocaleString('en-IN')} kcal.</p>
   ${mine ? `<p class="grp">${t('extra')}</p><div class="xs">${ex.map((q, i) => `<button data-x="${i}">${esc(exLabel(q))} <span>${exG(q)} g</span></button>`).join('')}${r.extras.length ? `<button data-undo="1">${t('undo')} (${xs} g)</button>` : ''}</div>` : (xs ? `<p class="note">Extras: ${xs} g</p>` : '')}
   <a class="wa" href="${wa(plateText)}" target="_blank" rel="noopener"><button style="width:100%;margin-top:12px">${t('sharePlate')}</button></a></section>
   ${mine && diff === 0 ? `<section class="sec">${movesCard(m)}</section>` : ''}
   <section class="sec"><h2>${t('water')}</h2><div class="gl">${Array.from({length:12}, (_, i) => `<button data-g="${i}" aria-pressed="${i < r.water}" aria-label="Glass ${i+1}" ${mine ? '' : 'disabled'}>${glass}</button>`).join('')}</div>
   <p class="note">${t('glasses')}</p>
   ${garminCard(r, mine, diff)}
   ${mine && !(NATIVE && watchOn()) ? `<form id="sf" style="margin-top:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:end"><div><label for="st">${t('steps')}</label><input id="st" type="number" inputmode="numeric" min="0" max="100000" value="${r.steps || ''}" placeholder="e.g. 7500"></div><button class="pri">${t('save')}</button></form>` : ''}
   <button class="gym" id="gym" aria-pressed="${r.gym}" style="width:100%;margin-top:12px;font-weight:600" ${mine ? '' : 'disabled'}>${r.gym ? t('gymdone') : t('markgym')}</button></section>
   <p class="note" style="padding-bottom:16px">Estimates for healthy adults, not medical advice. Check with a doctor if you have a health condition or are pregnant.</p>`;
  bindSeg();
  document.getElementById('prev').onclick = () => { S.cur = addDays(S.cur, -1); render(); };
  document.getElementById('next').onclick = () => { if (S.cur < today()) { S.cur = addDays(S.cur, 1); render(); } };
  app.querySelectorAll('[data-meal]').forEach(c => c.onchange = () => editLog(l => { l.meals = c.checked ? [...new Set([...l.meals, c.dataset.meal])] : l.meals.filter(x => x !== c.dataset.meal); }));
  app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => editLog(l => l.extras.push(exG(ex[+b.dataset.x]))));
  app.querySelectorAll('[data-undo]').forEach(b => b.onclick = () => editLog(l => l.extras.pop()));
  app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => editLog(l => { const i = +b.dataset.g; l.water = l.water === i + 1 ? i : i + 1; }));
  const sf = document.getElementById('sf'); if (sf) sf.onsubmit = e => { e.preventDefault(); const v = Math.max(0, Math.min(100000, +document.getElementById('st').value || 0)); editLog(l => { l.steps = v; }); };
  document.getElementById('gym').onclick = () => editLog(l => { l.gym = !l.gym; });
  const nx = document.getElementById('nx'); if (nx) nx.onclick = () => editLog(l => { l.meals = [...new Set([...l.meals, nx.dataset.id])]; });
  const gs = document.getElementById('gsync'); if (gs) gs.onclick = () => watchSync(true);
  app.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => openSwap(b.dataset.swap));
  bindMoves();
}
const KS = { 'After gym':['Gym','ବ୍ୟାୟାମ'], 'Lunch':['Lunch','ମଧ୍ୟାହ୍ନ'], 'Evening':['Evening','ସନ୍ଧ୍ୟା'], 'Dinner':['Dinner','ରାତ୍ରି'], 'Bedtime':['Bedtime','ଶୋଇବା'] };
function thali(m, d, r, pl, groups, pr, tg) {
  const C = 160, R = 144, len = 2 * Math.PI * R, n = groups.length, frac = Math.min(pr / tg, 1);
  const kats = groups.map((G, k) => {
    const a = -Math.PI / 2 + k * 2 * Math.PI / n, x = C + 100 * Math.cos(a), y = C + 100 * Math.sin(a), f = Math.min(G.got / G.max, 1), full = G.got >= G.max;
    const lab = (KS[G.gn] || [G.gn, G.gn])[LANG === 'or' ? 1 : 0];
    return `<g><title>${esc(t(G.gn))}: ${G.got} g</title><circle class="kat" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="30"/><circle class="fill${full ? ' full' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(26 * Math.sqrt(f)).toFixed(1)}"/>
      <text class="kl" x="${x.toFixed(1)}" y="${(y - 3).toFixed(1)}"${full ? ' style="fill:var(--on-saga)"' : ''}>${esc(lab)}</text><text class="kl" x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" style="font-weight:800;font-size:13px${full ? ';fill:var(--on-saga)' : (f > 0 ? ';fill:var(--on-haldi)' : '')}">${G.got} g</text></g>`;
  }).join('');
  return `<div class="thali${pr >= tg ? ' won' : ''}"><svg viewBox="0 0 320 320" role="img" aria-label="${pr} of ${tg} grams of protein">
    <circle class="rim" cx="${C}" cy="${C}" r="157"/><circle class="trk" cx="${C}" cy="${C}" r="${R}"/>
    <circle class="arc" cx="${C}" cy="${C}" r="${R}" stroke-dasharray="${len.toFixed(1)}" stroke-dashoffset="${(len * (1 - frac)).toFixed(1)}" transform="rotate(-90 ${C} ${C})"/>
    <circle class="well" cx="${C}" cy="${C}" r="136"/>${kats}</svg>
    <div class="c"><span class="big">${pr}</span><small>/ ${tg} ${t('ofprotein')}</small></div></div>`;
}
function garminCard(r, mine, diff) {
  const has = r.watch_at || r.hr_rest != null || r.sleep_min != null || r.kcal_burned != null;
  if (!has && !(mine && diff === 0)) return '';
  if (!has && !(NATIVE && watchOn())) return `<div class="gcard"><b>Garmin</b><p class="note" style="margin:4px 0 0">${NATIVE ? '<a href="#settings">Connect Garmin Connect</a> to fill steps, sleep and heart rate on their own.' : `Get the <a href="${APK_URL}" target="_blank" rel="noopener">DalmaFit Android app</a> to fill steps, sleep and heart rate from Garmin Connect on their own.`}</p></div>`;
  return `<div class="gcard"><div class="row" style="justify-content:space-between"><b>From Garmin</b><small>${r.watch_at ? 'Synced ' + agoText(r.watch_at) : 'Not synced yet'}</small></div>
    <div class="gk"><div><span>Steps</span><b>${(r.steps || 0).toLocaleString('en-IN')}</b></div><div><span>Sleep</span><b>${fmtSleep(r.sleep_min)}</b></div><div><span>Resting HR</span><b>${r.hr_rest ?? '–'}</b></div><div><span>Burned</span><b>${r.kcal_burned != null ? (+r.kcal_burned).toLocaleString('en-IN') : '–'}</b></div></div>
    ${mine && diff === 0 && NATIVE && watchOn() ? '<button id="gsync" style="width:100%;margin-top:10px">Sync now</button>' : ''}</div>`;
}

// ================= Together =================
function depCard(dp) {
  const kid = dp.kind === 'kid', i = Math.floor(today() / 864e5);
  const tf = KID.tiffin[i % KID.tiffin.length], tiffin = tf.length > 1 && dp.diet === 'veg' ? tf[1] : tf[0];
  const list = kid ? KID.daily : [...ELDER.all, ...(dp.low_salt ? [ELDER.low_salt] : []), ...(dp.low_sugar ? [ELDER.low_sugar] : []), ...(dp.soft_food ? [ELDER.soft_food] : [])];
  return `<div class="card"><h3>${esc(dp.name)} <small style="font-weight:400;color:var(--mut)">${kid ? 'Child' : 'Elder'}${dp.age ? ', ' + (+dp.age) : ''}</small></h3>
   ${kid ? `<p style="margin:6px 0"><b>Today's tiffin:</b> ${esc(tiffin)}</p>` : ''}
   <ul style="margin:6px 0 0;padding-left:20px;font-size:15px">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
}
function renderTogether() { renderTogether0(); app.insertAdjacentHTML('afterbegin', `<section class="sec"><a class="card3d lnk" href="#groceries">${svg(ICON.groceries)}<span><b>${L('Bazaar list', 'ବଜାର ତାଲିକା')}</b><small>${L('What the family needs to buy this week', 'ପରିବାର ପାଇଁ ଏହି ସପ୍ତାହର ବଜାର')}</small></span></a></section>`); }
function renderTogether0() {
  if (!isPro()) { app.innerHTML = lockCard('Do it together', 'Add your family, see everyone\'s protein, water, steps and gym days side by side, add kids and elders, and keep each other going.'); return; }
  const d0 = today();
  const card = m => {
    const v = protein(m, d0), tg = m.protein, pct = Math.min(100, Math.round(v / tg * 100)), l = logOf(m.id, d0);
    let hit = 0, gym = 0, streak = 0, strip = '';
    for (let i = 6; i >= 0; i--) { const d = addDays(d0, -i), p = protein(m, d), pc = Math.min(100, Math.round(p / tg * 100)); if (p >= tg) hit++; if (logOf(m.id, d).gym) gym++;
      strip += `<div>${DAYS[d.getDay()].slice(0, 2)}<i><s class="${pc >= 100 ? 'full' : ''}" style="height:${pc}%"></s></i>${logOf(m.id, d).gym ? '<u>gym</u>' : '&nbsp;'}</div>`; }
    for (let i = 0; i < 120; i++) { if (protein(m, addDays(d0, -i)) >= tg) streak++; else if (i > 0) break; }
    return `<div class="card"><h3>${esc(m.name)}${m.id === S.me.id ? ' (me)' : ''}</h3><p class="note" style="margin:0">${{lose:'Lose fat', gain:'Build muscle', maintain:'Stay fit'}[m.goal]}</p>
      <div class="big" style="font-size:36px;margin-top:8px">${v} <small style="font-family:Archivo;font-size:14px;font-weight:400;color:var(--mut)">of ${tg} g</small></div>
      <div class="bar"><s class="${pct >= 100 ? 'full' : ''}" style="width:${pct}%"></s></div>
      <p style="margin:0;font-size:14px">Water ${l.water / 4} of 3 L · ${(l.steps || 0).toLocaleString('en-IN')} steps · Gym ${l.gym ? 'done' : 'not yet'}${l.sleep_min != null ? ' · Slept ' + fmtSleep(l.sleep_min) : ''}${l.hr_rest != null ? ' · Resting HR ' + l.hr_rest : ''}</p>
      <div class="wk">${strip}</div>
      <p style="margin:8px 0 0;font-size:14px"><b>${hit}/7</b> target days · <b>${gym}/7</b> gym days · streak <b>${streak}</b></p></div>`;
  };
  const steps = S.mates.map(m => [m, [0,1,2,3,4,5,6].reduce((s, i) => s + (logOf(m.id, addDays(d0, -i)).steps || 0), 0)]).sort((a, b) => b[1] - a[1]);
  const top = Math.max(1, ...steps.map(s => s[1]));
  app.innerHTML = `<section class="sec"><h2>${esc(S.hh.name)}</h2><div style="display:grid;gap:12px">${S.mates.map(card).join('')}</div>
   ${S.mates.length < 2 ? `<div class="lock" style="margin-top:12px"><h3>Add your family</h3><p>Share this code. They sign up, then enter it during setup or in Settings.</p><div class="code">${esc(S.hh.invite_code)}</div><button id="share" class="pri" style="width:100%;margin-top:10px">Share invite on WhatsApp</button></div>` : ''}
   <p class="note">Bars show protein reached each day for the last 7 days. Green means the target was hit. Updates live.</p></section>
   <section class="sec"><h2>${t('challenge')}</h2>${steps.map(([m, s], i) => `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:15px"><span>${i === 0 && s > 0 ? '<b>1st</b> ' : ''}${esc(m.name)}</span><b>${s.toLocaleString('en-IN')}</b></div><div class="bar${i === 0 && s > 0 ? '' : ' q'}" style="margin:4px 0 0"><s style="width:${Math.round(s / top * 100)}%"></s></div></div>`).join('')}
   <p class="note">Steps come from Garmin Connect in the DalmaFit Android app, or type them on the Today screen.</p></section>
   <section class="sec"><h2>${t('family')}</h2>${S.deps.length ? `<div style="display:grid;gap:12px">${S.deps.map(depCard).join('')}</div>` : '<p class="note" style="margin:0">Add children and grandparents in Settings to get tiffin ideas and simple food rules for them. They are counted in the bazaar list.</p>'}
   <p class="note">General guidance, not medical advice. Follow your doctor's advice for BP, sugar or other conditions.</p></section>`;
  const sh = document.getElementById('share'); if (sh) sh.onclick = shareInvite;
}
function shareInvite() {
  const url = location.origin + location.pathname + '?join=' + S.hh.invite_code;
  window.open(wa(`Join our family on ${APP}, the Odia gym-diet app. Sign up and use code ${S.hh.invite_code}: ${url}`), '_blank');
}

// ================= Groceries + budget =================
function weekCost() {
  let total = 0; const d0 = today();
  for (const m of S.mates) for (let i = 0; i < 7; i++) total += planOf(m, addDays(d0, i)).reduce((s, it) => s + itemCost(it), 0);
  return total;
}
function renderGroceries() {
  if (!isPro()) { app.innerHTML = lockCard('A bazaar list that writes itself', 'Every day DalmaFit lists what to buy from everyone\'s thali plans, with a full weekly list on Sunday and your weekly food budget in ₹. Share it on WhatsApp in one tap.'); return; }
  const todo = S.groc.filter(i => !i.bought), done = S.groc.filter(i => i.bought);
  const li = i => `<div class="li${i.bought ? ' done' : ''}"><input type="checkbox" data-buy="${i.id}" ${i.bought ? 'checked' : ''} aria-label="Bought ${esc(i.name)}"><span>${esc(i.name)}${i.qty ? `<small>${esc(i.qty)}</small>` : ''}</span>${i.auto_key ? '' : `<button class="x" data-del="${i.id}">Remove</button>`}</div>`;
  const listText = `${APP} bazaar list, ${today().toLocaleDateString('en-IN', {weekday:'long', day:'numeric', month:'short'})}:\n` + todo.map(i => `• ${i.name}${i.qty ? ' — ' + i.qty : ''}`).join('\n');
  const wc = weekCost(), people = S.mates.length;
  app.innerHTML = `<section class="sec"><h2>${today().getDay() === 0 ? t('bazaarWeek') : t('bazaarToday')}</h2>
   <p class="note" style="margin:0 0 12px">Made from ${people > 1 ? 'everyone\'s' : 'your'} thali plan${S.deps.length ? ' (kids and elders included)' : ''}, plus anything you add.</p>
   ${todo.map(li).join('') || '<p class="note">Everything is bought.</p>'}
   <form id="gf" style="margin-top:12px;display:grid;grid-template-columns:minmax(0,1fr) 84px auto;gap:8px"><input id="gn" placeholder="${t('additem')}" maxlength="60" aria-label="New item"><input id="gq" placeholder="Qty" maxlength="30" aria-label="Quantity"><button class="pri">${t('add')}</button></form>
   ${todo.length ? `<a href="${wa(listText)}" target="_blank" rel="noopener"><button style="width:100%;margin-top:10px">${t('share')}</button></a>` : ''}</section>
   ${done.length ? `<section class="sec"><h2>${t('bought')}</h2>${done.map(li).join('')}<button id="clr" style="width:100%;margin-top:8px">Clear bought extras</button></section>` : ''}
   <section class="sec"><h2>${t('budget')}</h2><div class="kv" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><span>Gym diet food, next 7 days</span><b>${rs(wc)}</b></div><div><span>Per person a day</span><b>${rs(wc / 7 / Math.max(1, people))}</b></div></div>
   <p class="note">Covers the protein-plan foods for ${people} adult${people > 1 ? 's' : ''} at your local prices (edit them in Settings). Oil, spices and household staples are not included.</p>
   <p style="margin:10px 0 0">Save money: soya, eggs, chana, dal and sattu give the most protein per rupee. <a href="#progress">See the list</a></p></section>`;
  app.querySelectorAll('[data-buy]').forEach(c => c.onchange = async () => { const it = S.groc.find(x => x.id == c.dataset.buy); it.bought = c.checked; renderGroceries(); await sb.from('groceries').update({ bought: c.checked }).eq('id', it.id); });
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { S.groc = S.groc.filter(x => x.id != b.dataset.del); renderGroceries(); await sb.from('groceries').delete().eq('id', b.dataset.del); });
  document.getElementById('gf').onsubmit = async e => { e.preventDefault(); const n = document.getElementById('gn').value.trim(); if (!n) return;
    const { error } = await sb.from('groceries').insert({ household_id: S.me.household_id, name: n, qty: document.getElementById('gq').value.trim() || null, created_by: S.me.id });
    if (error) toast('Not saved'); await loadGroc(); render(); };
  const clr = document.getElementById('clr');
  if (clr) clr.onclick = async () => { await sb.from('groceries').delete().eq('household_id', S.me.household_id).eq('bought', true).is('auto_key', null); await loadGroc(); render(); };
}

// ================= Workout =================
function lineChart(id, pts, unit) {
  const s = document.getElementById(id); if (!s) return;
  const draw = () => { const W = s.clientWidth, H = s.clientHeight; if (!W) return;
    if (pts.length < 2) { s.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="var(--mut)" font-size="14">Log at least two entries to see the line</text>`; return; }
    const ys = pts.map(p => p[1]), mn = Math.min(...ys) - 1, mx = Math.max(...ys) + 1, px = i => 24 + i * (W - 48) / (pts.length - 1), py = v => 12 + (mx - v) / (mx - mn) * (H - 40);
    s.innerHTML = `<polyline points="${pts.map((p, i) => px(i) + ',' + py(p[1])).join(' ')}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>` +
      pts.map((p, i) => `<circle cx="${px(i)}" cy="${py(p[1])}" r="4.5" fill="var(--bg)" stroke="var(--red)" stroke-width="2.5"/>`).join('') +
      [0, pts.length - 1].map(i => `<text x="${px(i)}" y="${H - 6}" text-anchor="${i ? 'end' : 'start'}" font-size="12" fill="var(--mut)">${esc(fmtD(pts[i][0]))} · ${pts[i][1]} ${unit}</text>`).join(''); };
  new ResizeObserver(draw).observe(s);
}
function renderWorkout() {
  const m = viewM(), mine = m.id === S.me.id, k = key(today());
  const homeMoves = mine ? `<section class="sec">${movesCard(m, { full: true })}${movesLevels(m)}</section>` : '';
  if (!isPro()) { app.innerHTML = `${S.mates.length > 1 ? `<section class="sec">${seg()}</section>` : ''}${homeMoves}` + lockCard(t('gymlog'), 'Log gym sets, reps and weight, copy your last session in one tap, and watch your best lifts climb.'); bindSeg(); bindMoves(); return; }
  // The gym log leaves out home moves: those live in their own card above.
  const MV = new Set(Object.values(MOVE_FAMILIES).flatMap(f => f.moves.map(moveLogName))), W = S.workouts.filter(x => x.user_id === m.id && !MV.has(x.exercise));
  const days = [...new Set(W.map(x => x.day))].sort().reverse().slice(0, 8);
  const exNames = [...new Set(W.map(x => x.exercise))];
  if (!exNames.includes(S.ex)) S.ex = exNames[0] || '';
  const best = {}; for (const x of W.filter(x => x.exercise === S.ex)) best[x.day] = Math.max(best[x.day] || 0, +x.weight);
  const pts = Object.keys(best).sort().map(d => [d, best[d]]), last = days.find(d => d !== k);
  app.innerHTML = `${S.mates.length > 1 ? `<section class="sec">${seg()}</section>` : ''}${homeMoves}
   ${mine ? `<section class="sec"><h2>${t('gymlog')}</h2><form id="wf"><label for="ex">Exercise</label><input id="ex" list="exl" required maxlength="40" placeholder="e.g. Squat" value="${esc(S.ex)}"><datalist id="exl">${EXERCISES.map(e => `<option value="${esc(e)}">`).join('')}</datalist>
     <div class="form3" style="margin-top:8px"><div><label for="st2">Sets</label><input id="st2" type="number" inputmode="numeric" min="1" max="20" value="3"></div><div><label for="rp">Reps</label><input id="rp" type="number" inputmode="numeric" min="1" max="200" value="10"></div><div><label for="kg">Weight kg</label><input id="kg" type="number" inputmode="decimal" min="0" max="500" step="0.5" value="0"></div></div>
     <button class="pri" style="width:100%;margin-top:10px">Save exercise</button></form>
     ${last ? `<button id="copy" style="width:100%;margin-top:8px">Copy last session (${esc(fmtD(last))}) to today</button>` : ''}</section>` : ''}
   <section class="sec"><h2>${mine ? 'My' : esc(first(m.name)) + "'s"} best weight</h2>${exNames.length ? `<select id="exs" aria-label="Exercise">${exNames.map(e => `<option ${e === S.ex ? 'selected' : ''}>${esc(e)}</option>`).join('')}</select><div class="fig"><svg id="wch"></svg></div>` : '<p class="note">No workouts logged yet.</p>'}</section>
   <section class="sec"><h2>Recent sessions</h2>${days.map(d => `<h3 style="margin:12px 0 6px">${d === k ? 'Today' : esc(fmtD(d))}</h3>` + W.filter(x => x.day === d).map(x => `<div class="li"><span>${esc(x.exercise)}<small>${+x.sets} × ${+x.reps} · ${+x.weight} kg</small></span>${mine ? `<button class="x" data-wd="${x.id}">Remove</button>` : ''}</div>`).join('')).join('') || '<p class="note">Nothing yet.</p>'}</section>`;
  bindSeg(); bindMoves(); lineChart('wch', pts, 'kg');
  const exs = document.getElementById('exs'); if (exs) exs.onchange = () => { S.ex = exs.value; render(); };
  const wf = document.getElementById('wf');
  if (wf) wf.onsubmit = async e => { e.preventDefault(); const ex = document.getElementById('ex').value.trim(); if (!ex) return;
    const row = { user_id: S.me.id, day: k, exercise: ex, sets: +document.getElementById('st2').value || 1, reps: +document.getElementById('rp').value || 1, weight: +document.getElementById('kg').value || 0 };
    const { data, error } = await sb.from('workouts').insert(row).select().single(); if (error) return toast('Not saved. Check internet.');
    S.workouts.push(data); S.ex = ex; toast('Saved'); render(); };
  const cp = document.getElementById('copy');
  if (cp) cp.onclick = async () => { const rows = W.filter(x => x.day === last).map(x => ({ user_id: S.me.id, day: k, exercise: x.exercise, sets: x.sets, reps: x.reps, weight: x.weight }));
    const { data } = await sb.from('workouts').insert(rows).select(); S.workouts.push(...(data || [])); toast('Copied'); render(); };
  app.querySelectorAll('[data-wd]').forEach(b => b.onclick = async () => { await sb.from('workouts').delete().eq('id', b.dataset.wd); S.workouts = S.workouts.filter(x => x.id != b.dataset.wd); render(); });
}

// ================= Home moves (free for everyone) =================
// Preferences, too-hard/too-easy nudges and a copy of finished moves live on this phone.
// Pro households also save finished moves to the workout log, so they show on every device.
const mvKey = () => 'df-moves-' + (S.me ? S.me.id : '');
function mvPrefs() { try { return Object.assign({ mins:10, adj:{}, hist:[] }, JSON.parse(localStorage.getItem(mvKey()) || '{}')); } catch (_) { return { mins:10, adj:{}, hist:[] }; } }
function mvSave(p) { try { p.hist = (p.hist || []).filter(h => h.day >= key(addDays(today(), -180))); localStorage.setItem(mvKey(), JSON.stringify(p)); } catch (_) {} }
const mvHistory = m => [...S.workouts.filter(x => x.user_id === m.id), ...(m.id === S.me.id ? mvPrefs().hist : [])];
const mvDoneToday = m => { const k = key(today()), names = new Set(Object.values(MOVE_FAMILIES).flatMap(f => f.moves.map(moveLogName))); return mvHistory(m).some(h => h.day === k && names.has(h.exercise)); };
const mvName = mv => mv.n;
const lvDots = (lvl, of) => `<span class="lv" role="img" aria-label="${t('lvl')} ${lvl} / ${of}">${Array.from({ length: of }, (_, i) => `<i class="${i < lvl ? 'on' : ''}"></i>`).join('')}</span>`;
function movesCard(m, opts) {
  const o = opts || {}, prefs = mvPrefs(), anyway = !!S.mvAnyway, ses = moveSession(m, today(), mvHistory(m), { ...prefs, anyway }), done = mvDoneToday(m);
  const head = ses.kind === 'rest' && !anyway ? t('restday') : `${t(ses.kind)} · ${ses.mins} ${t('min')}`;
  const time = o.full ? `<p class="grp" style="margin-top:12px">${t('howlong')}</p><div class="chips" role="radiogroup" aria-label="${t('howlong')}">${[10, 20].map(n => `<label><input type="radio" name="mvmins" value="${n}" ${prefs.mins === n ? 'checked' : ''}>${n} ${t('min')}</label>`).join('')}</div>` : '';
  const list = ses.moves.length ? `<ol>${ses.moves.map(mv => `<li><b>${esc(mvName(mv))}</b><small>${mv.sets} × ${moveAmount(mv)} ${esc(moveUnit(mv, LANG))}</small>${lvDots(mv.lvl, mv.of)}</li>`).join('')}</ol>` : '';
  const btn = ses.moves.length ? `<button class="${done ? '' : 'pri'}" id="mvgo" style="width:100%">${done ? t('again') : t('startm')}</button>` : `<button id="mvany" style="width:100%;margin-top:12px">${t('anyway')}</button>`;
  return `<div class="moves"><div class="mhead"><h3 style="margin:0">${o.full ? t('moves') : t('tmoves')}</h3>${done ? `<small style="color:var(--saga);font-weight:700">${t('movesdone')}</small>` : ''}</div>
    <p class="note" style="margin-top:4px">${esc(head)}</p>${time}${list}${btn}</div>`;
}
function bindMoves() {
  const go = document.getElementById('mvgo'); if (go) go.onclick = () => playMoves();
  const an = document.getElementById('mvany'); if (an) an.onclick = () => { S.mvAnyway = true; render(); };
  app.querySelectorAll('input[name=mvmins]').forEach(r => r.onchange = () => { const p = mvPrefs(); p.mins = +r.value; mvSave(p); render(); });
}
function movesLevels(m) {
  const h = mvHistory(m), adj = mvPrefs().adj;
  return `<details class="more"><summary>${t('yourlv')}</summary>${Object.entries(MOVE_FAMILIES).map(([fam, F]) => {
    const lv = moveLevel(m, fam, h, m.id === S.me.id ? adj : {}), cap = moveCap(m, fam), mv = F.moves[lv - 1], nx = F.moves[lv];
    return `<div class="li"><span>${esc(LANG === 'or' ? F.o : F.t)}: ${esc(mv.n)}<small>${lv < cap && nx ? `${t('next')}: ${esc(nx.n)}` : ''}</small></span>${lvDots(lv, cap)}</div>`; }).join('')}
    <p class="note">${t('stepup')}</p></details>`;
}

// Guided player: warm-up, then each move set by set, with a rest timer between.
let PL = null;
function playMoves() {
  const m = S.me, prefs = mvPrefs(), ses = moveSession(m, today(), mvHistory(m), { ...prefs, anyway: true });
  const steps = [...ses.warm.map(w => ({ ...w, warm: true }))];
  ses.moves.forEach((mv, i) => { for (let s = 1; s <= mv.sets; s++) { steps.push({ ...mv, set: s, mi: i }); if (!(i === ses.moves.length - 1 && s === mv.sets)) steps.push({ rest: ses.rest, after: mv, nextUp: s < mv.sets ? mv : ses.moves[i + 1] }); } });
  PL = { ses, steps, i: 0, done: ses.moves.map(() => 0), left: 0, timer: null, running: false };
  const dlg = document.getElementById('player');
  dlg.onclose = () => { clearInterval(PL && PL.timer); };
  dlg.showModal(); plStep();
}
function plTick(onEnd) {
  clearInterval(PL.timer); PL.running = true;
  PL.timer = setInterval(() => { PL.left--; const el = document.getElementById('pla'); if (el) el.firstChild.nodeValue = Math.max(PL.left, 0); const bar = document.getElementById('plb'); if (bar) bar.style.width = (100 * (1 - PL.left / PL.total)) + '%';
    if (PL.left <= 0) { clearInterval(PL.timer); PL.running = false; try { navigator.vibrate && navigator.vibrate(200); } catch (_) {} onEnd(); } }, 1000);
}
function plStep() {
  const dlg = document.getElementById('player'), st = PL.steps[PL.i];
  if (!st) return plFinish();
  const total = PL.steps.length, prog = Math.round(100 * PL.i / total);
  const stop = `<button id="plx" style="justify-self:start;width:auto;min-height:40px;padding:0 18px">${t('stop')}</button>`;
  if (st.rest) {
    PL.left = PL.total = st.rest;
    dlg.innerHTML = `<div class="pl resting">${stop}<div class="bar"><s style="width:${prog}%"></s></div><p class="stepn">${t('rest')}</p><h2>${t('rest')}</h2>
      <p class="cue">${t('next')}: ${esc(st.nextUp.n)}${st.nextUp === st.after ? ` (${t('set')} ${(PL.steps[PL.i + 1] || {}).set || ''})` : ''}</p>
      <p class="amt" id="pla" aria-live="off">${PL.left}<small>s</small></p><div class="bar"><s id="plb" style="width:0%"></s></div>
      <div class="act"><button class="pri" id="plskip">${t('skip')}</button></div></div>`;
    plTick(() => { PL.i++; plStep(); });
    document.getElementById('plskip').onclick = () => { clearInterval(PL.timer); PL.i++; plStep(); };
  } else {
    const timed = !!st.secs, amt = moveAmount(st);
    const label = st.warm ? t('warm') : `${t('set')} ${st.set} / ${st.sets} · ${t('lvl')} ${st.lvl}`;
    dlg.innerHTML = `<div class="pl">${stop}<div class="bar"><s style="width:${prog}%"></s></div><p class="stepn">${esc(label)}</p><h2>${esc(st.n)}</h2><p class="cue">${esc(st.cue)}</p>
      <p class="amt" id="pla">${amt}<small>${esc(moveUnit(st, LANG))}</small></p>${timed ? '<div class="bar"><s id="plb" style="width:0%"></s></div>' : ''}
      <div class="act">${timed ? `<button class="pri" id="plgo">${t('go')}</button>` : `<button class="pri" id="pldone">${t('didit')}</button>`}
      ${st.warm ? `<button id="plskip">${t('skip')}</button>` : `<div class="row2"><button id="plhard">${t('hard')}</button><button id="pleasy">${t('easy')}</button></div>`}</div></div>`;
    const finishSet = () => { if (!st.warm) PL.done[st.mi]++; PL.i++; plStep(); };
    const g = document.getElementById('plgo');
    if (g) g.onclick = () => { if (PL.running) { clearInterval(PL.timer); PL.running = false; finishSet(); return; } PL.left = PL.total = amt * (st.side ? 2 : 1); document.getElementById('pla').firstChild.nodeValue = PL.left; g.textContent = t('didit'); plTick(finishSet); };
    const dn = document.getElementById('pldone'); if (dn) dn.onclick = finishSet;
    const sk = document.getElementById('plskip'); if (sk) sk.onclick = () => { clearInterval(PL.timer); PL.running = false; PL.i++; plStep(); };
    const nudge = d => { const p = mvPrefs(); p.adj[st.fam] = Math.max(-4, Math.min(4, (p.adj[st.fam] || 0) + d)); mvSave(p); toast(d < 0 ? 'Easier move from next time' : 'Harder move from next time'); };
    const hd = document.getElementById('plhard'); if (hd) hd.onclick = () => nudge(-1);
    const es = document.getElementById('pleasy'); if (es) es.onclick = () => nudge(1);
  }
  document.getElementById('plx').onclick = () => plFinish(true);
}
async function plFinish(stopped) {
  clearInterval(PL.timer);
  const dlg = document.getElementById('player'), k = key(today());
  const rows = PL.ses.moves.map((mv, i) => ({ mv, sets: PL.done[i] })).filter(x => x.sets > 0).map(({ mv, sets }) => ({ user_id: S.me.id, day: k, exercise: moveLogName(mv), sets, reps: moveAmount(mv), weight: 0 }));
  PL = null;
  if (!rows.length) { dlg.close(); return; }
  const p = mvPrefs(); p.hist.push(...rows.map(r => ({ exercise: r.exercise, day: r.day, reps: r.reps, sets: r.sets }))); mvSave(p);
  if (isPro()) { const { data } = await sb.from('workouts').insert(rows).select(); if (data) S.workouts.push(...data); }
  const keep = S.cur, view = S.view; S.cur = today(); S.view = S.me.id; editLog(l => { l.gym = true; }); S.cur = keep; S.view = view;
  dlg.innerHTML = `<div class="pl"><p class="stepn">${t('finished')}</p><h2>${stopped ? t('saveddid') : t('nicework')}</h2>
    <p class="cue">${rows.map(r => esc(r.exercise.replace(/ \(home(, seconds)?\)$/, '')) + ': ' + r.sets + ' × ' + r.reps).join('<br>')}</p>
    <div class="act"><button class="pri" id="plok">${t('done')}</button></div></div>`;
  document.getElementById('plok').onclick = () => { dlg.close(); render(); };
}

// ================= Dish swaps (free for everyone) =================
function openSwap(itemId) {
  const m = S.me, item = (m.plan || []).find(i => i.id === itemId); if (!item) return;
  const opts = swapOptions(item, m), dlg = document.getElementById('sheet');
  dlg.innerHTML = `<h2 id="sheet-h">${t('swapfor')}</h2><p class="note" style="margin:0 0 8px">${esc(io(item))} · ${+item.p} g</p>
    ${opts.length ? opts.map(x => `<button class="opt" data-dish="${esc(x.id)}"><span>${esc(LANG === 'or' ? x.o : x.t)}</span><em>${x.p} g</em></button>`).join('') : `<p class="note">${t('noswap')}</p>`}
    ${item.orig ? `<button class="opt" data-dish=""><span>${t('backorig')}<small>${esc(LANG === 'or' ? item.orig.o : item.orig.t)}</small></span><em>${+item.orig.p} g</em></button>` : ''}
    <button id="swx" style="width:100%;margin-top:12px">${t('cancel')}</button>`;
  dlg.showModal();
  document.getElementById('swx').onclick = () => dlg.close();
  dlg.querySelectorAll('[data-dish]').forEach(b => b.onclick = async () => {
    const plan = applySwap(m.plan, itemId, b.dataset.dish ? DISHES.find(x => x.id === b.dataset.dish) : null);
    const { error } = await sb.from('members').update({ plan }).eq('id', m.id);
    if (error) return toast('Not saved. Check internet.');
    m.plan = plan; const mm = mate(m.id); if (mm) mm.plan = plan;
    dlg.close(); toast('Swapped'); render();
  });
}

// ================= Progress =================
function cheapProtein() {
  return Object.keys(PROT).filter(k => !['veg','rice','atta'].includes(k)).map(k => {
    const per = ING[k][2] === 'piece' ? PROT[k] / priceOf(k) * 10 : (PROT[k] * 10) / priceOf(k) * 10;
    return [k, per];
  }).sort((a, b) => b[1] - a[1]);
}
function renderProgress() {
  const m = viewM(), mine = m.id === S.me.id;
  const L = S.weights.filter(x => x.user_id === m.id).sort((a, b) => a.day < b.day ? -1 : 1);
  const ch = L.length > 1 ? (L[L.length - 1].kg - L[0].kg).toFixed(1) : null;
  const cp = cheapProtein(), best = cp[0][1];
  app.innerHTML = `${S.mates.length > 1 ? `<section class="sec">${seg()}</section>` : ''}
   <section class="sec"><h2>${mine ? 'My' : esc(first(m.name)) + "'s"} stickers <small style="font-family:Archivo;font-size:14px;font-weight:600;color:var(--mut)">${badgesOf(m).filter(b => b[3]).length}/${badgesOf(m).length}</small></h2>
   <div class="stickers">${badgesOf(m).map(([e, n, h, got]) => `<div class="stk${got ? ' got' : ''}"><i aria-hidden="true">${e}</i><b>${n}</b><small>${got ? 'Unlocked' : esc(h)}</small></div>`).join('')}</div></section>
   <section class="sec"><h2>${mine ? 'My' : esc(first(m.name)) + "'s"} weekly weigh-in</h2>
   <p class="note" style="margin:0 0 10px">${{gain:'Aim: waist steady or slowly down while lifts go up.', lose:'Aim: about 0.5 kg down each week.', maintain:'Aim: weight steady within 1 kg.'}[m.goal]} Weigh once a week, same morning, before breakfast.${ch !== null ? ` Change since ${esc(fmtD(L[0].day))}: <b>${ch > 0 ? '+' : ''}${ch} kg</b>.` : ''}</p>
   ${mine ? `<form id="pf" class="form3" style="align-items:end"><div><label for="pk">Weight kg</label><input id="pk" type="number" inputmode="decimal" step="0.1" min="30" max="250" required></div><div><label for="pw2">Waist inches</label><input id="pw2" type="number" inputmode="decimal" step="0.5" min="15" max="70"></div><button class="pri">Add</button></form>` : ''}
   <div class="fig"><svg id="pch"></svg></div>
   ${(() => { const row = x => `<div class="li"><span>${esc(fmtD(x.day))}<small>${x.waist ? 'Waist ' + (+x.waist) + ' in' : ''}</small></span><b>${+x.kg} kg</b>${mine ? `<button class="x" data-pd="${x.id}" aria-label="Remove ${esc(fmtD(x.day))}">Remove</button>` : ''}</div>`, R = L.slice().reverse();
     return R.slice(0, 4).map(row).join('') + (R.length > 4 ? `<details class="more"><summary>Show all ${R.length} weigh-ins</summary>${R.slice(4).map(row).join('')}</details>` : ''); })()}</section>
   <section class="sec"><h2>${t('cheap')}: grams for ₹10</h2>
   ${cp.map(([k, v]) => `<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:15px"><span>${esc(LANG === 'or' ? ING[k][1] : ING[k][0])} <small style="color:var(--mut)">${rs(priceOf(k))}/${ING[k][2]}</small></span><b>${v.toFixed(1)} g</b></div><div class="bar q" style="margin:4px 0 0"><s class="${v === best ? 'full' : ''}" style="width:${Math.round(v / best * 100)}%"></s></div></div>`).join('')}
   <p class="note">At your local prices (edit in Settings). Soya chunks, chana, sattu, dal and eggs are the cheapest way to hit protein; paneer, chhena and whey cost the most per gram.</p></section>
   <section class="sec"><h2>Rules to remember</h2><ul style="margin:0;padding-left:20px;display:grid;gap:6px">${(RULES[m.goal] || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
  bindSeg(); lineChart('pch', L.map(x => [x.day, +x.kg]), 'kg');
  const pf = document.getElementById('pf');
  if (pf) pf.onsubmit = async e => { e.preventDefault(); const kg = +document.getElementById('pk').value, wa2 = +document.getElementById('pw2').value || null;
    const { error } = await sb.from('weights').upsert({ user_id: S.me.id, day: key(today()), kg, waist: wa2 }, { onConflict: 'user_id,day' });
    if (error) return toast('Not saved. Check internet.');
    const { data } = await sb.from('weights').select('*').in('user_id', S.mates.map(x => x.id)).order('day'); S.weights = data || []; toast('Saved'); render(); };
  app.querySelectorAll('[data-pd]').forEach(b => b.onclick = async () => { await sb.from('weights').delete().eq('id', b.dataset.pd); S.weights = S.weights.filter(x => x.id != b.dataset.pd); render(); });
}

// ================= Upgrade / billing =================
function loadScript(src) { return new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function upgrade(plan) {
  toast('Opening payment…');
  const { data, error } = await sb.functions.invoke('billing', { body: { action: 'subscribe', plan } });
  if (error || data?.error) return toast(await fnErr(error, data));
  try { await loadScript('https://checkout.razorpay.com/v1/checkout.js'); } catch (_) { return toast('Could not load payment. Check internet.'); }
  const rz = new Razorpay({ key: data.key_id, subscription_id: data.subscription_id, name: APP, description: plan === 'yearly' ? `Pro yearly ₹${PRICE.yearly}` : `Pro monthly ₹${PRICE.monthly}`,
    prefill: { email: data.email, name: data.name }, theme: { color: '#2F3593' },
    handler: async r => { toast('Confirming payment…'); const v = await sb.functions.invoke('billing', { body: { action: 'verify', ...r } });
      if (v.error || v.data?.error) return toast(await fnErr(v.error, v.data)); await loadAll(); toast('Welcome to Pro'); location.hash = '#today'; render(); } });
  rz.open();
}
function renderUpgrade() {
  const until = S.hh.pro_until ? new Date(S.hh.pro_until).toLocaleDateString('en-IN', {day:'numeric', month:'short', year:'numeric'}) : '';
  const status = paid() ? `You have Pro until <b>${until}</b>${S.hh.rzp_status === 'cancel_at_end' || S.hh.rzp_status === 'cancelled' ? ' (cancelled, it will not renew)' : ' and it renews automatically'}.`
    : isPro() ? `Your free Pro trial ends in <b>${trialDays()} day${trialDays() === 1 ? '' : 's'}</b>. Subscribe to keep Pro.` : 'You are on Free.';
  app.innerHTML = `<section class="sec"><h2>${APP} Pro</h2><p style="margin:0 0 12px">${status}</p>
   <ul style="margin:0 0 16px;padding-left:20px;display:grid;gap:4px"><li>Up to 6 family members, plus kids and elders</li><li>Together view, streaks and the family step challenge</li><li>Morning notification with the thali plan and bazaar list</li><li>Bazaar list shared live, with your weekly food budget in ₹</li><li>Workout log with progress charts</li><li>Edit your thali and targets</li><li>Unlimited history</li></ul>
   ${paid() ? (['cancel_at_end','cancelled'].includes(S.hh.rzp_status) ? '' : `<button id="cxl" style="width:100%">${S.confirm === 'cxl' ? 'Tap again to cancel at the end of this period' : 'Cancel subscription'}</button>`) :
   `<div class="plans"><button data-plan="monthly"><span>Monthly</span><b>₹${PRICE.monthly}</b><small>per month</small></button><button data-plan="yearly" class="pri"><span>Yearly</span><b>₹${PRICE.yearly}</b><small style="color:var(--on-haldi)">₹${Math.round(PRICE.yearly / 12)}/month · save 44%</small></button></div>
   <p class="note">Pay by UPI Autopay, card or netbanking through Razorpay. Cancel any time; Pro stays until the paid period ends. One subscription covers your whole family. <a href="../refund.html">Refund policy</a></p>`}</section>`;
  app.querySelectorAll('[data-plan]').forEach(b => b.onclick = () => upgrade(b.dataset.plan));
  const cx = document.getElementById('cxl');
  if (cx) cx.onclick = async () => { if (S.confirm !== 'cxl') { S.confirm = 'cxl'; return render(); } S.confirm = '';
    const { data, error } = await sb.functions.invoke('billing', { body: { action: 'cancel' } }); toast(error || data?.error ? await fnErr(error, data) : 'Cancelled. Pro stays until ' + until); await loadAll(); render(); };
}

// ================= Settings =================
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

// In the Android app, web push is not available, so the morning note is a daily local notification
// scheduled on the phone at the chosen time and refreshed with today's numbers each time the app opens.
const LN = () => NATIVE && window.Capacitor.Plugins ? window.Capacitor.Plugins.LocalNotifications : null;
const lnOn = () => { try { return localStorage.getItem('df-ln') === '1'; } catch (_) { return false; } };
function morningBody() {
  const y = addDays(today(), -1), me = S.me, ly = logOf(me.id, y);
  const yl = hasLog(me.id, y) ? `Yesterday ${protein(me, y)}/${me.protein} g protein${ly.steps ? ', ' + (+ly.steps).toLocaleString('en-IN') + ' steps' : ''}. ` : '';
  return `${yl}Today: ${me.protein} g protein and 3 L water. Tap for your thali${isPro() ? ' and bazaar list' : ''}.`;
}
async function scheduleMorning(ask) {
  const L = LN(); if (!L || !S.me) return false;
  if (ask) { const p = await L.requestPermissions().catch(() => ({ display: 'denied' })); if (p.display !== 'granted') { toast('Notifications were not allowed'); return false; } }
  const [hh, mm] = String(S.me.notify_time || '06:30').split(':').map(Number);
  await L.cancel({ notifications: [{ id: 1 }] }).catch(() => {});
  await L.schedule({ notifications: [{ id: 1, title: `Good morning, ${first(S.me.name)} 🔥 ${streakOf(S.me)}`, body: morningBody(), schedule: { on: { hour: hh, minute: mm || 0 }, allowWhileIdle: true } }] });
  try { localStorage.setItem('df-ln', '1'); } catch (_) {}
  return true;
}
async function enablePush() {
  if (NATIVE) { if (await scheduleMorning(true)) { toast('Morning notification is on'); render(); } return; }
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return toast(isIOS() ? 'Install the app to your Home Screen first' : 'This browser cannot show notifications');
  const perm = await Notification.requestPermission(); if (perm !== 'granted') return toast('Notifications were not allowed');
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) });
  const { error } = await sb.from('push_subs').upsert({ user_id: S.me.id, endpoint: sub.endpoint, sub: sub.toJSON() }, { onConflict: 'endpoint' });
  toast(error ? 'Could not turn on. Try again.' : 'Morning notification is on'); render();
}
async function pushState() {
  if (NATIVE) return lnOn(); try { const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rj) => setTimeout(() => rj(0), 3000))]); return !!(await reg.pushManager.getSubscription()) && Notification.permission === 'granted'; } catch (e) { return false; } }
async function renderSettings() {
  const on = isPro() ? await pushState() : false, me = S.me, owner = me.role === 'owner', pro = isPro(), hh = S.hh;
  const chk = (id, v, label) => `<label style="display:flex;gap:10px;align-items:center;font-size:16px;color:var(--ink);margin:8px 0"><input type="checkbox" id="${id}" ${v ? 'checked' : ''} ${owner ? '' : 'disabled'} style="width:22px;height:22px;min-height:0;accent-color:var(--red)">${label}</label>`;
  app.innerHTML = `<section class="sec"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">${t('settings')}</h2>${langBtn()}</div><p style="margin:10px 0 0">Signed in as <b>${esc(me.name)}</b><br><small style="color:var(--mut)">${esc(S.session.user.email)}</small></p>
   <p style="margin:10px 0 0">Plan: <b>${paid() ? 'Pro' : pro ? 'Pro trial' : 'Free'}</b> · <a href="#upgrade">${paid() ? 'Manage' : 'Upgrade'}</a></p></section>
  <section class="sec"><h2>My body and targets</h2><form id="pf2">
   <div class="f2"><div><label for="s_nm">Name</label><input id="s_nm" value="${esc(me.name)}" maxlength="30"></div><div><label for="s_ag">Age</label><input id="s_ag" type="number" min="18" max="100" value="${+me.age}"></div>
   <div><label for="s_wt">Weight kg</label><input id="s_wt" type="number" step="0.1" value="${+me.weight}"></div><div><label for="s_ht">Height cm</label><input id="s_ht" type="number" value="${+me.height}"></div></div>
   <div style="height:10px"></div><label>Goal</label>${radios('s_goal', [['lose','Lose fat'],['gain','Build muscle'],['maintain','Stay fit']], me.goal)}
   <div style="height:10px"></div><label>Activity</label>${radios('s_act', [['light','Gym/walk 1–2 days'],['moderate','Gym 3–4 days'],['heavy','Gym 5+ days']], me.activity)}
   <div style="height:10px"></div><label>Food</label>${radios('s_diet', [['veg','Niramisa (veg)'],['egg','Veg + eggs'],['nonveg','Amisa (non-veg)']], me.diet)}
   <div style="margin-top:10px"><label>My non-veg days</label><div class="chips">${DAYS.map((d, i) => `<label><input type="checkbox" name="s_nv" value="${i}" ${me.nonveg_days.includes(i) ? 'checked' : ''}>${d}</label>`).join('')}</div></div>
   <p class="note">Now: ${me.protein} g protein, ${(+me.kcal).toLocaleString('en-IN')} kcal a day. Saving recalculates your targets and rebuilds your thali.</p>
   <button class="pri" style="width:100%">Save and rebuild my plan</button></form></section>
  <section class="sec"><h2>${L('Body type and cheat day', 'ଶରୀର ପ୍ରକାର ଓ ଚିଟ୍ ଦିନ')}</h2>${(() => { const bp = bodyPrefs(), bi = bmiInfo(me.weight, me.height);
    return `${btypePicker('s_bt', bp.btype, bi ? suggestType(bi.bmi) : '')}<div style="height:12px"></div><label>${L('Cheat day', 'ଚିଟ୍ ଦିନ')}</label>${radios('s_cheat', [...DAYS.map((x, i) => [String(i), x]), ['-1', L('No cheat day', 'ଚିଟ୍ ଦିନ ନାହିଁ')]], String(bp.cheat))}
    <p class="note">${L('Saved on this phone. Changing the body type rebuilds your thali portions.', 'ଏହି ଫୋନରେ ସେଭ୍ ହୁଏ।')}</p><button class="pri" id="bsave" style="width:100%;margin-top:10px">${L('Save body type and cheat day', 'ସେଭ୍ କରନ୍ତୁ')}</button>`; })()}</section>
  <section class="sec"><h2>Odia calendar</h2><p class="note" style="margin:0 0 6px">On these days non-veg and egg items switch to chhena, soya and dal automatically.${owner ? '' : ' Only the household owner can change these.'}</p>
   ${chk('c_kar', hh.observe_kartika, 'Kartika month is veg for our family')}
   ${chk('c_noo', hh.kartika_no_onion, 'Show "no onion-garlic" during Kartika')}
   ${chk('c_man', hh.observe_manabasa, 'Manabasa Gurubara Thursdays (Margasira) are veg')}
   <label style="margin-top:8px">Family veg weekdays (e.g. Monday, Thursday, Saturday)</label><div class="chips">${DAYS.map((d, i) => `<label><input type="checkbox" name="c_vw" value="${i}" ${(hh.veg_weekdays || []).includes(i) ? 'checked' : ''} ${owner ? '' : 'disabled'}>${d}</label>`).join('')}</div>
   ${owner ? '<button id="calsave" class="pri" style="width:100%;margin-top:10px">Save calendar</button>' : ''}</section>
  <section class="sec"><h2>${t('family')} ${pro ? '' : '<span class="pill">Pro</span>'}</h2>${S.deps.map(dp => `<div class="li"><span>${esc(dp.name)}<small>${dp.kind === 'kid' ? 'Child' : 'Elder'}${dp.age ? ', ' + (+dp.age) : ''} · ${dp.diet}${dp.low_salt ? ' · low salt' : ''}${dp.low_sugar ? ' · low sugar' : ''}${dp.soft_food ? ' · soft food' : ''}</small></span><button class="x" data-dd="${dp.id}">Remove</button></div>`).join('')}
   ${pro ? `<form id="df" style="display:grid;gap:8px;margin-top:8px"><div class="f2"><div><label for="d_nm">Name</label><input id="d_nm" maxlength="30" required></div><div><label for="d_ag">Age</label><input id="d_ag" type="number" min="1" max="110"></div></div>
     ${radios('d_kind', [['kid','Child'],['elder','Elder']], 'kid')}${radios('d_diet', [['veg','Veg'],['egg','Veg + eggs'],['nonveg','Non-veg']], 'egg')}
     <div class="chips"><label><input type="checkbox" id="d_salt">Low salt (BP)</label><label><input type="checkbox" id="d_sug">Low sugar</label><label><input type="checkbox" id="d_soft">Soft food</label></div>
     <button class="pri">Add family member</button></form><p class="note">For people without their own phone. They get simple food guidance in Together and are counted in the bazaar list.</p>` : '<p class="note" style="margin:0">Add children and grandparents with Pro. <a href="#upgrade">See Pro</a></p>'}</section>
  <section class="sec"><h2>Bazaar prices (₹)</h2><p class="note" style="margin:0 0 8px">Used for your weekly food budget and the cheapest-protein list. Set them to what you pay locally.</p>
   <div class="f2">${Object.keys(PRICES).map(k => `<div><label for="p_${k}">${esc(ING[k][0])} per ${ING[k][2]}</label><input id="p_${k}" type="number" min="0" step="1" value="${priceOf(k)}" ${owner ? '' : 'disabled'}></div>`).join('')}</div>
   ${owner ? '<button id="prsave" class="pri" style="width:100%;margin-top:10px">Save prices</button>' : ''}</section>
  <section class="sec"><h2>Edit my thali ${pro ? '' : '<span class="pill">Pro</span>'}</h2>${pro ? `<div class="row" style="flex-wrap:nowrap;margin-bottom:8px"><div style="flex:1"><label for="tg">Protein target g</label><input id="tg" type="number" min="30" max="300" value="${me.protein}"></div></div>` +
     me.plan.map((i, n) => `<div class="row" style="flex-wrap:nowrap;margin-bottom:6px"><input data-pt="${n}" value="${esc(i.t)}" maxlength="70" aria-label="Food"><input data-pp="${n}" type="number" min="0" max="100" value="${+i.p}" style="max-width:76px" aria-label="Protein grams"></div>`).join('') +
     `<button class="pri" id="psave" style="width:100%;margin-top:8px">Save my thali</button>` : `<p class="note" style="margin:0">Change any food or portion and set your own protein target with Pro. <a href="#upgrade">See Pro</a></p>`}</section>
  <section class="sec"><h2>Morning notification ${pro ? '' : '<span class="pill">Pro</span>'}</h2>${pro ? `<p class="note" style="margin:0 0 10px">Yesterday's results, today's thali, a tip and the bazaar list, at your chosen time.${isIOS() && !standalone() ? ' On iPhone, add the app to the Home Screen first and open it from there.' : ''}</p>
   <button class="${on ? '' : 'pri'}" id="pon" style="width:100%">${on ? 'On for this phone · tap to refresh' : 'Turn on for this phone'}</button>
   <button id="ptest" style="width:100%;margin-top:8px">Send a test notification now</button>
   <form id="tf" class="row" style="margin-top:12px;flex-wrap:nowrap"><div style="flex:1"><label for="nt">Time (India time)</label><input id="nt" type="time" value="${esc(me.notify_time)}"></div><button class="pri" style="align-self:end">Save</button></form>` : '<p class="note" style="margin:0">Get your thali plan and bazaar list on your phone every morning. <a href="#upgrade">See Pro</a></p>'}</section>
  <section class="sec"><h2>Household</h2><p style="margin:0 0 8px"><b>${esc(hh.name)}</b> · ${S.mates.length} member${S.mates.length > 1 ? 's' : ''}</p>
   ${S.mates.map(m => `<div class="li"><span>${esc(m.name)}<small>${m.role === 'owner' ? 'Owner' : 'Member'}${m.id === me.id ? ' · you' : ''}</small></span>${owner && m.id !== me.id ? `<button class="x" data-rm="${esc(m.id)}">${S.confirm === 'rm' + m.id ? 'Tap to confirm' : 'Remove'}</button>` : ''}</div>`).join('')}
   ${pro ? `<p class="note">Invite code (up to 6 members with phones):</p><div class="code">${esc(hh.invite_code)}</div><button id="share" class="pri" style="width:100%;margin-top:8px">Share invite on WhatsApp</button>` : '<p class="note">Adding family members needs Pro. <a href="#upgrade">See Pro</a></p>'}
   <form id="jf" class="row" style="margin-top:12px;flex-wrap:nowrap"><div style="flex:1"><label for="jc">Join another household with a code</label><input id="jc" maxlength="6" style="text-transform:uppercase"></div><button style="align-self:end">Join</button></form>
   ${!owner ? `<button id="leave" style="width:100%;margin-top:8px">${S.confirm === 'leave' ? 'Tap again to leave' : 'Leave this household'}</button>` : ''}</section>
  <section class="sec"><h2>Garmin</h2>${NATIVE ? (watchOn()
      ? `<p class="note" style="margin:0 0 10px">Connected. DalmaFit reads steps, sleep, resting heart rate, calories burned and weight from Garmin Connect each time you open the app.</p><div class="row"><button id="gsync2" class="pri">Sync now</button><button id="gperm">Manage access</button><button id="goff">Disconnect</button></div>`
      : `<p class="note" style="margin:0 0 10px">One-time setup: in the Garmin Connect app, open More, Settings, Health Connect, and turn sharing on. Then tap below and allow DalmaFit to read the data.</p><button id="gconn" class="pri" style="width:100%">Connect Garmin Connect</button>`)
    : `<p class="note" style="margin:0">Automatic Garmin sync works in the DalmaFit Android app. <a href="${APK_URL}" target="_blank" rel="noopener">Download the app</a>, sign in with the same email, then connect Garmin here.</p>`}</section>
  ${NATIVE ? '' : `<section class="sec"><h2>Install on your phone</h2><p class="note" style="margin:0 0 10px">${standalone() ? 'Installed. Open it from your home screen.' : isIOS() ? 'In Safari tap Share, then "Add to Home Screen".' : 'Tap the button, or open the browser menu and choose "Install app".'}</p>${!standalone() && !isIOS() ? '<button id="inst2" style="width:100%">Install app</button>' : ''}</section>`}
  <section class="sec"><button id="so" style="width:100%">Sign out</button>
   <button id="del" style="width:100%;margin-top:8px;color:var(--error)">${S.confirm === 'del' ? 'Tap again: delete my account and data forever' : 'Delete my account'}</button>
   <p class="note"><a href="../privacy.html">Privacy</a> · <a href="../terms.html">Terms</a> · <a href="../refund.html">Refunds</a> · <a href="../contact.html">Contact</a></p></section>`;
  const $ = id => document.getElementById(id);
  bindLang();
  $('pf2').onsubmit = async e => { e.preventDefault(); const v = n => app.querySelector(`input[name=${n}]:checked`)?.value;
    const m = { name: $('s_nm').value.trim() || me.name, age: +$('s_ag').value || me.age, weight: +$('s_wt').value || me.weight, height: +$('s_ht').value || me.height, sex: me.sex,
      goal: v('s_goal'), activity: v('s_act'), diet: v('s_diet'), nonveg_days: [...app.querySelectorAll('input[name=s_nv]:checked')].map(x => +x.value) };
    if (m.diet !== 'nonveg') m.nonveg_days = []; else if (!m.nonveg_days.length) m.nonveg_days = [0,3,5];
    Object.assign(m, calcTargets(m)); m.btype = bodyPrefs().btype; m.plan = buildPlan(m); m.extras = buildExtras(m);
    const { sex, btype, ...upd } = m; bodySave({ planFor: btype });
    const { error } = await sb.from('members').update(upd).eq('id', me.id); toast(error ? 'Not saved' : `Saved: ${m.protein} g protein, ${m.kcal} kcal`); await loadAll(); render(); };
  app.querySelectorAll('input[name=s_bt]').forEach(x => x.onchange = () => app.querySelectorAll('.bt').forEach(l => l.classList.toggle('on', l.contains(x) && x.checked)));
  $('bsave').onclick = async () => { const v = n => app.querySelector(`input[name=${n}]:checked`)?.value, bt = v('s_bt') || bodyPrefs().btype, ch = +(v('s_cheat') ?? 0), old = bodyPrefs();
    bodySave({ cheat: ch, moved: '' }); if (bt !== old.planFor) { if (!await rebuildPlan(bt)) return; } else bodySave({ btype: bt });
    toast(L('Saved', 'ସେଭ୍ ହେଲା')); render(); };
  if ($('calsave')) $('calsave').onclick = async () => { const upd = { observe_kartika: $('c_kar').checked, kartika_no_onion: $('c_noo').checked, observe_manabasa: $('c_man').checked, veg_weekdays: [...app.querySelectorAll('input[name=c_vw]:checked')].map(x => +x.value) };
    const { error } = await sb.from('households').update(upd).eq('id', hh.id); toast(error ? 'Not saved' : 'Calendar saved'); await loadAll(); };
  if ($('prsave')) $('prsave').onclick = async () => { const prices = {}; for (const k of Object.keys(PRICES)) { const v = +$('p_' + k).value; if (v > 0) prices[k] = v; }
    const { error } = await sb.from('households').update({ prices }).eq('id', hh.id); toast(error ? 'Not saved' : 'Prices saved'); await loadAll(); };
  if ($('df')) $('df').onsubmit = async e => { e.preventDefault(); const v = n => app.querySelector(`input[name=${n}]:checked`)?.value;
    const { error } = await sb.from('dependents').insert({ household_id: hh.id, name: $('d_nm').value.trim(), age: +$('d_ag').value || null, kind: v('d_kind'), diet: v('d_diet'), low_salt: $('d_salt').checked, low_sugar: $('d_sug').checked, soft_food: $('d_soft').checked });
    toast(error ? 'Not saved' : 'Added'); await loadAll(); render(); };
  app.querySelectorAll('[data-dd]').forEach(b => b.onclick = async () => { await sb.from('dependents').delete().eq('id', b.dataset.dd); await loadAll(); render(); });
  const ps = $('psave');
  if (ps) ps.onclick = async () => { const plan = me.plan.map((it, n) => { const nt = app.querySelector(`[data-pt="${n}"]`).value.trim(); return { ...it, ...(nt && nt !== it.t ? { t: nt, o: nt, ts: undefined, os: undefined } : {}), p: +app.querySelector(`[data-pp="${n}"]`).value || 0 }; });
    const { error } = await sb.from('members').update({ plan, protein: +$('tg').value || me.protein }).eq('id', me.id); toast(error ? 'Not saved' : 'Thali saved'); await loadAll(); };
  if ($('pon')) $('pon').onclick = enablePush;
  if ($('gconn')) $('gconn').onclick = watchConnect;
  if ($('gsync2')) $('gsync2').onclick = () => watchSync(true);
  if ($('gperm')) $('gperm').onclick = () => HC.openHealthConnectSettings().catch(() => toast('Open Health Connect from your phone settings'));
  if ($('goff')) $('goff').onclick = () => { try { localStorage.removeItem('df-watch'); } catch (_) {} toast('Garmin disconnected'); render(); };
  if ($('ptest') && NATIVE) $('ptest').onclick = async () => { const L = LN(); if (!L) return; await L.schedule({ notifications: [{ id: 2, title: 'DalmaFit test', body: morningBody(), schedule: { at: new Date(Date.now() + 5000) } }] }); toast('Test arrives in 5 seconds'); };
  else if ($('ptest')) $('ptest').onclick = async () => { toast('Sending…'); const { data, error } = await sb.functions.invoke('notify', { body: { test: true } });
    toast(error ? 'Could not send' : data.devices ? 'Sent. Check your notifications.' : 'Turn on notifications first'); };
  if ($('tf')) $('tf').onsubmit = async e => { e.preventDefault(); const x = $('nt').value; if (!/^\d\d:\d\d$/.test(x)) return;
    const { error } = await sb.from('members').update({ notify_time: x }).eq('id', me.id); toast(error ? 'Not saved' : 'Saved'); await loadAll(); if (lnOn()) scheduleMorning(false); };
  if ($('share')) $('share').onclick = shareInvite;
  app.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { const id = b.dataset.rm; if (S.confirm !== 'rm' + id) { S.confirm = 'rm' + id; return render(); } S.confirm = '';
    const { error } = await sb.rpc('remove_member', { uid: id }); toast(error ? error.message : 'Removed'); await loadAll(); render(); });
  $('jf').onsubmit = async e => { e.preventDefault(); const c = $('jc').value.trim(); if (c.length !== 6) return toast('Codes have 6 characters');
    const { error } = await sb.rpc('join_household', { code: c }); if (error) return toast(error.message); toast('Joined'); await boot(); };
  if ($('leave')) $('leave').onclick = async () => { if (S.confirm !== 'leave') { S.confirm = 'leave'; return render(); } S.confirm = '';
    const { error } = await sb.rpc('leave_household'); toast(error ? error.message : 'You left the household'); await boot(); };
  if ($('inst2')) $('inst2').onclick = doInstall;
  $('so').onclick = () => sb.auth.signOut();
  $('del').onclick = async () => { if (S.confirm !== 'del') { S.confirm = 'del'; return render(); } S.confirm = '';
    const { data, error } = await sb.functions.invoke('billing', { body: { action: 'delete_account' } });
    if (error || data?.error) return toast(await fnErr(error, data)); await sb.auth.signOut(); toast('Your account was deleted'); };
}

// ================= install =================
let deferred = null;
const instBtn = document.getElementById('install');
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; instBtn.classList.remove('hide'); });
async function doInstall() { if (!deferred) return toast(isIOS() ? 'Safari: Share → Add to Home Screen' : 'Use the browser menu → Install app'); deferred.prompt(); await deferred.userChoice; deferred = null; instBtn.classList.add('hide'); }
instBtn.onclick = doInstall;
if (isIOS() && !standalone()) instBtn.classList.remove('hide');
if ('serviceWorker' in navigator && !NATIVE) navigator.serviceWorker.register('./sw.js').catch(() => {});

// ================= start =================
let booted = false;
async function boot() {
  try { await loadAll(); } catch (e) { app.innerHTML = '<p style="padding:40px 0;text-align:center">Could not connect. Check your internet and reopen the app.</p>'; booted = false; return; }
  render();
  if (S.me) { live(); refreshGroceries(); watchSync(false); if (lnOn()) scheduleMorning(false); }
}
sb.auth.onAuthStateChange((_ev, session) => {
  const was = S.session?.user?.id; S.session = session;
  if (!session) { S.me = null; S.hh = null; booted = false; setTimeout(render, 0); return; }
  if (booted && was === session.user.id) return;
  booted = true;
  setTimeout(boot, 0); // never call Supabase inside this callback (it can deadlock)
});
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'visible' && S.me) { if (key(S.cur) === S.lastDay) S.cur = today(); S.lastDay = key(today()); await loadAll(); refreshGroceries(); render(); }
});
})();
