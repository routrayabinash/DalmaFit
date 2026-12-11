// In-memory stand-in for supabase-js, for local screenshots and the demo preview only.
(function(){
  const D = new Date(); D.setHours(0,0,0,0);
  const k = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const ago = n => { const x = new Date(D); x.setDate(x.getDate()-n); return k(x); };
  const UID = 'u-me', UID2 = 'u-alka', HH = 'hh1';
  const mk = (id, name, sex, goal, w, h, age, protein, kcal) => ({ id, household_id: HH, name, sex, goal, weight:w, height:h, age, activity:'moderate', diet:'nonveg', nonveg_days:[0,3,5], protein, kcal, plan:null, extras:null, lang:'en', notify_time:'06:30', created_at: id===UID?'2026-12-01':'2026-12-02' });
  const me = mk(UID,'Rahul','male','gain',80,173,40,130,2700), al = mk(UID2,'Priya','female','lose',70,160,36,95,1500);
  window.__DF_DEMO = true;
  const db = {
    members:[me, al],
    households:[{ id:HH, name:'Our family', invite_code:'8C31B2', trial_until: new Date(Date.now()+5*864e5).toISOString(), pro_until:null, veg_weekdays:[], observe_kartika:true, observe_manabasa:true, prices:{}, owner: UID }],
    dependents:[{ id:'d1', household_id:HH, name:'Mitu', kind:'kid', age:9, diet:'egg' }],
    day_logs:[], weights:[], workouts:[], groceries:[], push_subs:[]
  };
  // plans are built by the app's own engine on first load (see harness hook)
  for (let i=1;i<=9;i++) {
    db.day_logs.push({ user_id:UID, day:ago(i), meals:['i1','i3','i4','i5','i6','i7','i8','i10','i11','i12','i13','i14'], extras:[24], water:10+(i%3), gym:i%2==1, steps:6000+i*600, hr_rest:58, sleep_min:400+i*5, kcal_burned:2400, watch_at:new Date(Date.now()-i*864e5).toISOString() });
    db.day_logs.push({ user_id:UID2, day:ago(i), meals:['i1','i3','i4','i5','i6','i7','i9','i10','i11'], extras:[6], water:11, gym:i%3!=0, steps:8000+i*300, hr_rest:64, sleep_min:430, kcal_burned:1900, watch_at:null });
  }
  db.day_logs.push({ user_id:UID, day:ago(0), meals:['i1','i3','i4','i5'], extras:[], water:5, gym:true, steps:0, hr_rest:null, sleep_min:null, kcal_burned:null, watch_at:null });
  db.day_logs.push({ user_id:UID2, day:ago(0), meals:['i1','i3'], extras:[], water:4, gym:false, steps:3100 });
  for (let i=0;i<8;i++) { db.weights.push({ user_id:UID, day:ago(i*7), kg: +(80 - i*0.3).toFixed(1) }); db.weights.push({ user_id:UID2, day:ago(i*7), kg: +(70 + i*0.45).toFixed(1) }); }
  const ex = [['Squat',60,5],['Bench press',50,8],['Lat pulldown',45,10]];
  for (let i=0;i<6;i++) ex.forEach(([n,w,r])=>db.workouts.push({ id:'w'+i+n, user_id:UID, day:ago(i*4), exercise:n, weight:w-i*2.5, reps:r, sets:3, created_at:new Date(Date.now()-i*4*864e5).toISOString() }));
  if (window.__PLANS) db.members.forEach(m=>Object.assign(m, window.__PLANS[m.id]));
  window.__DB = db;
  let gid = 1;
  function Q(table){ this.t=table; this.f=[]; this.op='select'; this.ord=null; this.one=null; this.payload=null; }
  Q.prototype.select=function(){ return this; };
  Q.prototype.eq=function(c,v){ this.f.push(r=>r[c]===v); return this; };
  Q.prototype.in=function(c,v){ this.f.push(r=>v.includes(r[c])); return this; };
  Q.prototype.gte=function(c,v){ this.f.push(r=>r[c]>=v); return this; };
  Q.prototype.not=function(){ this.f.push(()=>false); return this; };
  Q.prototype.order=function(c){ this.ord=c; return this; };
  Q.prototype.limit=function(){ return this; };
  Q.prototype.single=function(){ this.one='single'; return this; };
  Q.prototype.maybeSingle=function(){ this.one='maybe'; return this; };
  Q.prototype.insert=function(p){ this.op='insert'; this.payload=p; return this; };
  Q.prototype.upsert=function(p){ this.op='upsert'; this.payload=p; return this; };
  Q.prototype.update=function(p){ this.op='update'; this.payload=p; return this; };
  Q.prototype.delete=function(){ this.op='delete'; return this; };
  Q.prototype.then=function(ok,no){ return Promise.resolve(this.run()).then(ok,no); };
  Q.prototype.run=function(){
    const rows = db[this.t] || (db[this.t]=[]);
    if (this.op==='insert'||this.op==='upsert') {
      const arr = Array.isArray(this.payload)?this.payload:[this.payload];
      for (const p of arr) {
        if (this.t==='day_logs') { const i = rows.findIndex(r=>r.user_id===p.user_id&&r.day===p.day); if (i>=0) { rows[i]={...rows[i],...p}; continue; } }
        if (this.t==='groceries' && p.auto_key && rows.some(r=>r.auto_key===p.auto_key)) continue;
        rows.push({ id:'g'+(gid++), bought:false, created_at:new Date().toISOString(), ...p });
      }
      return { data:null, error:null };
    }
    const hit = rows.filter(r=>this.f.every(f=>f(r)));
    if (this.op==='update') { hit.forEach(r=>Object.assign(r,this.payload)); return { data:null, error:null }; }
    if (this.op==='delete') { db[this.t]=rows.filter(r=>!hit.includes(r)); return { data:null, error:null }; }
    let out = hit.map(r=>({...r}));
    if (this.ord) out.sort((a,b)=>String(a[this.ord]).localeCompare(String(b[this.ord])));
    if (this.one) return { data: out[0]||null, error: out[0]||this.one==='maybe'?null:{message:'none'} };
    return { data: out, error:null };
  };

  // Sample watch service: same parsing code as the real server function (watch-lib.js), fed replies shaped like Google Health's and Garmin's.
  const WL = () => localStorage.getItem('demo-wlink') || '';
  const off = /demo=off/.test(location.search);
  const civ = d => { const [y,m,dd] = d.split('-').map(Number); return { date:{ year:y, month:m, day:dd } }; };
  function sampleGoogle(days){ const [a,b] = days; return {
    steps:{ rollupDataPoints:[ { civilStartTime:civ(a), steps:{ countSum:'8421' } }, { civilStartTime:civ(b), steps:{ countSum:'5312' } } ] },
    'total-calories':{ rollupDataPoints:[ { civilStartTime:civ(a), totalCalories:{ kcalSum:2310.6 } }, { civilStartTime:civ(b), totalCalories:{ kcalSum:1488.2 } } ] },
    'daily-resting-heart-rate':{ dataPoints:[ { dailyRestingHeartRate:{ date:civ(b).date, beatsPerMinute:'62' } } ] },
    sleep:{ dataPoints:[ { sleep:{ interval:{ startTime:a+'T17:30:00Z', endTime:b+'T01:00:00Z', civilEndTime:civ(b) }, stages:[
      { type:'LIGHT', startTime:a+'T17:40:00Z', endTime:a+'T21:00:00Z' }, { type:'AWAKE', startTime:a+'T21:00:00Z', endTime:a+'T21:20:00Z' },
      { type:'DEEP', startTime:a+'T21:20:00Z', endTime:a+'T23:00:00Z' }, { type:'REM', startTime:a+'T23:00:00Z', endTime:b+'T01:00:00Z' } ] } } ] } }; }
  function sampleGarmin(days){ const [a,b] = days; return [[
    { calendarDate:b, durationInSeconds:3600, steps:400, activeKilocalories:20, bmrKilocalories:300 },
    { calendarDate:b, durationInSeconds:43200, steps:6230, activeKilocalories:310, bmrKilocalories:1620, restingHeartRateInBeatsPerMinute:58 },
    { calendarDate:a, durationInSeconds:86400, steps:9105, activeKilocalories:520, bmrKilocalories:1650, restingHeartRateInBeatsPerMinute:57 } ],
    [ { calendarDate:b, durationInSeconds:27000, deepSleepDurationInSeconds:5400, lightSleepDurationInSeconds:14400, remSleepInSeconds:5400, awakeDurationInSeconds:1800 } ]]; }
  async function watchFn(body){
    const W = await window.__Wready, ok = data => ({ data, error:null });
    if (body.action==='status') return ok({ ready:{ garmin:!off, google:!off }, links: WL() ? [{ provider:WL(), status:'linked', last_sync: localStorage.getItem('demo-wsync') }] : [] });
    if (body.action==='start') { console.log('[demo] sign-in link', W.authUrl(body.provider, { clientId:'demo-client', redirectUri:'https://example.supabase.co/functions/v1/watch', state:W.randomString(24), challenge: await W.pkceChallenge(W.randomString(48)) }));
      localStorage.setItem('demo-wlink', body.provider); return ok({ url: W.backTo('https://routrayabinash.github.io/DalmaFit/app/', 'ok', body.provider).replace('https://routrayabinash.github.io/DalmaFit/app/', body.return_to) }); }
    if (body.action==='sync') { const p = WL(); if (!p) return ok({ error:'No watch connected.' });
      const days = W.lastDays(2, +body.tz || 330), rows = p==='google' ? W.parseGoogleAll(sampleGoogle(days), days, +body.tz || 330) : W.parseGarminAll(...sampleGarmin(days), days);
      const at = new Date().toISOString(); localStorage.setItem('demo-wsync', at);
      for (const r of rows) { const i = db.day_logs.findIndex(x=>x.user_id===UID && x.day===r.day); if (i>=0) db.day_logs[i] = { ...db.day_logs[i], ...r, watch_at:at }; else db.day_logs.push({ user_id:UID, meals:[], extras:[], water:0, gym:false, steps:0, ...r, watch_at:at }); }
      return ok({ rows, at, provider:p }); }
    if (body.action==='disconnect') { localStorage.removeItem('demo-wlink'); localStorage.removeItem('demo-wsync'); return ok({ ok:true }); }
    return ok({ error:'Unknown action' });
  }
  const session = { user:{ id:UID, email:'demo@dalmafit.app' } };
  const ch = { on(){ return ch; }, subscribe(){ return ch; } };
  window.supabase = { createClient(){ return {
    from: t => new Q(t),
    rpc: async () => ({ data:null, error:null }),
    channel: () => ch, removeChannel(){},
    functions: { invoke: async (name, o) => name==='watch' ? watchFn((o&&o.body)||{}) : ({ data:null, error:{ context:{ json: async()=>({error:'Not available in the preview'}) } } }) },
    auth: {
      onAuthStateChange(cb){ setTimeout(()=>cb('SIGNED_IN', window.__DF_SIGNED_OUT?null:session),0); return { data:{ subscription:{ unsubscribe(){} } } }; },
      getSession: async () => ({ data:{ session } }), signOut: async () => ({}), signUp: async()=>({}), signInWithPassword: async()=>({ error:null })
    }
  }; } };
})();
