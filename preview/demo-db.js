// In-memory stand-in for supabase-js, for local screenshots and the demo preview only.
(function(){
  const D = new Date(); D.setHours(0,0,0,0);
  const k = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const ago = n => { const x = new Date(D); x.setDate(x.getDate()-n); return k(x); };
  const UID = 'u-me', UID2 = 'u-alka', HH = 'hh1';
  const mk = (id, name, sex, goal, w, h, age, protein, kcal) => ({ id, household_id: HH, name, sex, goal, weight:w, height:h, age, activity:'moderate', diet:'nonveg', nonveg_days:[0,3,5], protein, kcal, plan:null, extras:null, lang:'en', notify_time:'06:30', created_at: id===UID?'2026-12-01':'2026-12-02' });
  const me = { ...mk(UID,'Rahul','male','gain',80,173,40,130,2700), role:'owner' }, al = { ...mk(UID2,'Priya','female','lose',70,160,36,95,1500), role:'member' };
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
  db.day_logs.push({ user_id:UID, day:ago(0), meals:['i1','i3','i4','i5'], extras:[], water:5, gym:true, steps:6420, hr_rest:58, sleep_min:390, kcal_burned:1650, watch_at:new Date(Date.now()-20*6e4).toISOString() });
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
  // Sign-in for the test version: demo@dalmafit.app opens the sample family; any other email makes a fresh account here.
  let session = null, n = 1; const subs = [], accounts = {};
  const tell = ev => subs.forEach(cb => setTimeout(() => cb(ev, session), 0));
  const rpc = async (fn, args) => {
    if (fn === 'setup_member') {
      if (!session) return { data:null, error:{ message:'Not signed in' } };
      const hid = 'hh-' + session.user.id, p = args.p;
      if (!db.households.some(h => h.id === hid)) db.households.push({ id:hid, name:p.name + "'s family", invite_code:'TEST' + String(n).padStart(2,'0'), trial_until:new Date(Date.now()+7*864e5).toISOString(), pro_until:null, veg_weekdays:[], observe_kartika:true, observe_manabasa:true, kartika_no_onion:false, prices:{}, owner:session.user.id });
      db.members = db.members.filter(m => m.id !== session.user.id);
      db.members.push({ ...p, id:session.user.id, household_id:hid, role:'owner', lang:'en', notify_time:'06:30', notify_on:false, badges:[], created_at:new Date().toISOString() });
      return { data:null, error:null };
    }
    if (fn === 'join_household') return { data:null, error:{ message:'Joining a family works in the real app, not in this test version' } };
    return { data:null, error:null };
  };
  const ch = { on(){ return ch; }, subscribe(){ return ch; } };
  window.supabase = { createClient(){ return {
    from: t => new Q(t),
    rpc,
    channel: () => ch, removeChannel(){},
    functions: { invoke: async () => ({ data:null, error:{ context:{ json: async()=>({error:'Not available in the test version'}) } } }) },
    auth: {
      onAuthStateChange(cb){ subs.push(cb); setTimeout(() => cb('INITIAL_SESSION', session), 0); return { data:{ subscription:{ unsubscribe(){} } } }; },
      getSession: async () => ({ data:{ session } }),
      signOut: async () => { session = null; tell('SIGNED_OUT'); return {}; },
      signUp: async ({ email }) => { email = String(email).toLowerCase(); if (email === 'demo@dalmafit.app' || accounts[email]) return { error:{ message:'User already registered' } }; return { data:{}, error:null, _new: (accounts[email] = { id:'u-new' + (n++), pw:null }) }; },
      signInWithPassword: async ({ email, password }) => {
        email = String(email).toLowerCase();
        if (email === 'demo@dalmafit.app') session = { user:{ id:UID, email } };
        else if (accounts[email] && (accounts[email].pw == null || accounts[email].pw === password)) { accounts[email].pw = password; session = { user:{ id:accounts[email].id, email } }; }
        else return { error:{ message:'Invalid login credentials' } };
        tell('SIGNED_IN'); return { data:{ session }, error:null };
      }
    }
  }; } };
})();
