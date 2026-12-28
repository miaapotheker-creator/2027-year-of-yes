// Add your Supabase project values here after creating the free project.
const SUPABASE_URL = 'https://qjmmtvkthrfkwstnaftz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_fRTZCnNd0jZIqnwGtuzL8w_mxMpBbw-';
const cloudEnabled = SUPABASE_URL.startsWith('http') && SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY';
let supabaseClient = null;
let currentUser = null;
let authMode = 'login';

const months = [
 {name:'January', items:['Start skiing twin TikTok account','BOCO / Evie visits','Dye & cut hair'], recurring:'Book 1'},
 {name:'February', items:['Visit BOCO / ski trip','Disneyland','Waste Management','Start golf lessons'], recurring:'Book 2 · Hike 1 — Potato Chip Hike'},
 {name:'March', items:['March Madness bracket','Shipwreck & Side Piece in BOCO','CABO spring break','Kate visits?'], recurring:'Book 3 · Hike 2'},
 {name:'April', items:['Padres game','Frat formal','Fly on a private jet','Two friends in BOCO','John Mayer in Sphere with Kate','Meet a billionaire / someone famous'], recurring:'Book 4 · Hike 3'},
 {name:'May', items:['Birthday / skydive / boat party','Cloone in BOCO','Sand dunes','Learn to surf','Work at Torrey Pines / tennis club / Coronado / running job'], recurring:'Book 5 · Hike 4'},
 {name:'June', items:['Start summer internship','MARATHON!!!!','Go on game show / TV show'], recurring:'Book 6 · Hike 5'},
 {name:'July', items:['Wimbledon','Ibiza with Evie','California coast road trip / hiking road trip'], recurring:'Book 7 · Hike 6'},
 {name:'August', items:['Del Mar Derby'], recurring:'Book 8 · Hike 7'},
 {name:'September', items:[], recurring:'Book 9 · Hike 8'},
 {name:'October', items:[], recurring:'Book 10 · Hike 9'},
 {name:'November', items:[], recurring:'Book 11 · Hike 10'},
 {name:'December', items:['Santa run'], recurring:'Book 12 · Hike 11'}
];
const booking = ['Book golf lessons','Book CABO','Book Waste Management','Plan ski trip','Book Ibiza','Apply to Torrey Pines / tennis club / Coronado / running job','SDSU study abroad'];
const ideas = [{i:'📚',t:'Reading streak',p:'One book every month. Keep a tiny note about your favorite idea from each one.'},{i:'🥾',t:'11 hikes',p:'A low-pressure adventure goal: one memorable trail each month from February through December.'},{i:'🏃‍♀️',t:'Big finish',p:'Build toward the June marathon while making room for recovery, travel, and fun.'},{i:'✈️',t:'Say yes',p:'Private jets, game shows, Wimbledon, and a few “how did that happen?” moments.'},{i:'🎥',t:'Twin era',p:'Start the skiing TikTok account and make a shared archive of the year with Kate.'},{i:'🌊',t:'California summer',p:'Surf lessons, a coast road trip, and a job somewhere beautiful.'}];
let state = JSON.parse(localStorage.getItem('yearOfYes2027') || '{}');
const key=(m,i)=>`m${m}i${i}`;
function isDone(k){return !!state[k]}
async function syncOne(k){if(!supabaseClient || !currentUser)return;await supabaseClient.from('planner_items').upsert({user_id:currentUser.id,item_key:k,done:!!state[k]},{onConflict:'user_id,item_key'});}
async function loadCloud(){if(!supabaseClient || !currentUser)return;const {data,error}=await supabaseClient.from('planner_items').select('item_key,done').eq('user_id',currentUser.id);if(error){setAuthMessage('Cloud sync needs the database table setup.');return;}(data||[]).forEach(x=>state[x.item_key]=x.done);localStorage.setItem('yearOfYes2027',JSON.stringify(state));render();}
function toggle(k){state[k]=!state[k];localStorage.setItem('yearOfYes2027',JSON.stringify(state));render();syncOne(k);}
function setAuthMessage(msg){const el=document.querySelector('#authMessage');if(el)el.textContent=msg;}
function showAuth(mode){authMode=mode;document.querySelector('#authForm').classList.remove('hidden');document.querySelector('#authSubmit').textContent=mode==='login'?'Log in':'Create account';setAuthMessage('');}
function updateAccount(){const title=document.querySelector('#accountTitle'),status=document.querySelector('#accountStatus'),actions=document.querySelector('#accountActions');if(currentUser){title.textContent=`Signed in as ${currentUser.email}`;status.textContent='Your changes sync automatically across devices.';actions.innerHTML='<button class="account-button" id="logout">Log out</button>';document.querySelector('#logout').onclick=async()=>{await supabaseClient.auth.signOut();};}else if(!cloudEnabled){title.textContent='Cloud sync is ready to connect';status.textContent='Add your Supabase project keys to turn on phone/laptop syncing.';}}
async function initAuth(){updateAccount();if(!cloudEnabled)return;try{const module=await import('https://esm.sh/@supabase/supabase-js@2');supabaseClient=module.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);const {data}=await supabaseClient.auth.getSession();currentUser=data.session?.user||null;updateAccount();if(currentUser)loadCloud();supabaseClient.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateAccount();if(currentUser)loadCloud();});}catch(error){setAuthMessage('Cloud sync is temporarily unavailable.');}}
function render(){
 document.querySelector('#monthsView').innerHTML=`<div class="section-head"><div><h2>Your year at a glance</h2><p>12 months · 12 books · 11 hikes · countless stories</p></div></div><div class="month-grid">${months.map((m,mi)=>`<article class="month-card ${mi===0?'current':''}"><div class="month-top"><div class="month-name">${m.name}</div><div class="month-num">${String(mi+1).padStart(2,'0')}</div></div><div class="month-items">${m.items.map((x,ii)=>{let k=key(mi,ii);return `<div class="item ${isDone(k)?'done':''}" onclick="toggle('${k}')"><span class="box">${isDone(k)?'✓':''}</span><span>${x}</span></div>`}).join('')}${m.recurring?`<div class="recurring">✦ ${m.recurring}</div>`:''}</div></article>`).join('')}</div>`;
 document.querySelector('#bookView').innerHTML=`<div class="book-layout"><div class="panel"><h2>Book it</h2><p>The things that make the rest of the year easier to say yes to.</p><div class="book-list">${booking.map((x,i)=>{let k='b'+i;return `<div class="book-row ${isDone(k)?'done':''}" onclick="toggle('${k}')"><div class="left"><span class="box">${isDone(k)?'✓':''}</span><span class="label">${x}</span></div><span class="tag">${isDone(k)?'Done':'To do'}</span></div>`}).join('')}</div></div><div class="panel"><h2>First things first</h2><p>Start with the plans that unlock the most fun later.</p><div class="book-list"><div class="book-row"><div class="left"><span>01</span><span class="label">Lock in CABO</span></div></div><div class="book-row"><div class="left"><span>02</span><span class="label">Plan the ski trip</span></div></div><div class="book-row"><div class="left"><span>03</span><span class="label">Start golf lessons</span></div></div></div></div></div>`;
 document.querySelector('#ideasView').innerHTML=`<div class="section-head"><div><h2>The 2027 themes</h2><p>Little reminders for the kind of year you want.</p></div></div><div class="idea-grid">${ideas.map(x=>`<div class="idea"><div class="icon">${x.i}</div><h3>${x.t}</h3><p>${x.p}</p></div>`).join('')}</div>`;
 const all=months.reduce((n,m,mi)=>n+m.items.length,0)+booking.length; const complete=Object.values(state).filter(Boolean).length; document.querySelector('#progressText').textContent=`${complete} of ${all} complete`; document.querySelector('#progressBar').style.width=`${Math.min(100,complete/all*100)}%`;
}
document.querySelectorAll('.action').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.action').forEach(b=>b.classList.remove('active'));btn.classList.add('active');document.querySelectorAll('.view').forEach(v=>v.classList.add('hidden'));document.querySelector('#'+btn.dataset.view+'View').classList.remove('hidden')}));
render();
document.querySelector('#showLogin').onclick=()=>showAuth('login');
document.querySelector('#showSignup').onclick=()=>showAuth('signup');
document.querySelector('#cancelAuth').onclick=()=>document.querySelector('#authForm').classList.add('hidden');
document.querySelector('#authForm').onsubmit=async(e)=>{e.preventDefault();if(!supabaseClient){setAuthMessage('Connect Supabase first using the setup instructions.');return;}const email=document.querySelector('#emailInput').value,password=document.querySelector('#passwordInput').value;const result=authMode==='login'?await supabaseClient.auth.signInWithPassword({email,password}):await supabaseClient.auth.signUp({email,password});if(result.error)setAuthMessage(result.error.message);else{setAuthMessage(authMode==='signup'?'Check your email to confirm your account.':'');document.querySelector('#authForm').classList.add('hidden');}};
initAuth();
