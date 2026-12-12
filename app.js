'use strict';
/* DGA Wall v3 — vanilla JS. Data lives in your Supabase project (free tier). */
const SUBJECTS=['General Mathematics','General Science','Life and Career Skills','Empowerment Technology','Religious Education','Mabisang Komunikasyon','Effective Communication','Homeroom Guidance','Kasaysayan'];
const POST_SUBJECTS=[...SUBJECTS,'DGA'];
const SUBJ_COL=['#c11a1a','#2f9e44','#f59f00','#8c5230','#e6dec8','#339af0','#7d30ae','#001478','#f06595','#d66b24'];
const sc=s=>{const i=POST_SUBJECTS.indexOf(s);return SUBJ_COL[Math.max(0,i)%SUBJ_COL.length]};
const isLightCol=c=>{const h=c.replace('#','');if(h.length!==6)return false;const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return(r*299+g*587+b*114)/1000>185};
const TYPES=['Performance Task','Mini Task','Assignment','Reminder','Announcement'];
const TC={'Performance Task':'#ffffff','Mini Task':'#ffffff','Assignment':'#ffffff','Reminder':'#ffffff','Announcement':'#ffffff'};
const ROLES={student:'Student',officer:'Class officer',teacher:'Teacher',adviser:'Adviser',admin:'Admin'};
const ACC=[['Indigo','#3b5bdb'],['Rose','#e03a6f'],['Green','#1f9d6b'],['Orange','#e8590c'],['Violet','#8b3fd9'],['Teal','#0c8599']];
const STAT={online:'Online',idle:'Idle',dnd:'Do not disturb',offline:'Offline'};
const STAT_SHORT={online:'Online',idle:'Idle',dnd:'DND',offline:'Offline'};
const FILE='chaste-wall.json';
/* Admin passkey is "040210041210". Only its SHA-256 is stored here, not the plain text. */
const ADMIN_HASH='f79e49da5c3d711d03e28261e74a449386f99649f4778fac55f2897292027f55';

/* ---------- Icons ---------- */
const P={
wall:'<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3-5.5 6.5-5.5s6 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .6 3.3 2.3 3.6 5.2"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.7-4.2 3.7-6.5 8-6.5s7.3 2.3 8 6.5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
eyeoff:'<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4M6.5 7.5C3.8 9.3 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.2-1"/>',
refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
dots:'<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>',
chev:'<path d="M6 9l6 6 6-6"/>',
chevr:'<path d="M9 6l6 6-6 6"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
msg:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
sound:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
palette:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.5-2.2-.5-1.2.2-2.3 1.5-2.3H17a4 4 0 0 0 4-4C21 6.7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1" fill="currentColor"/><circle cx="10" cy="7.5" r="1" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1" fill="currentColor"/>',
link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/>',
logout:'<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
back:'<path d="M15 6l-6 6 6 6"/>',
filter:'<path d="M4 7h16M7 12h10M10 17h4"/>',
cal:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>'
};
const ic=(n,s=22)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- Core state + helpers ---------- */
for(const[k,v]of Object.entries({image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>',clip:'<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7L9.2 17.2a1.7 1.7 0 0 1-2.4-2.4L14.5 7"/>',download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',upload:'<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'}))P[k]??=v;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let cfg=LS.get('cw_cfg',{}),me=LS.get('cw_me',null),db=null,pres={},route='welcome',step=0,A={mode:'login',role:null,pend:null,adm:false,as:'student'},filt={type:'',subject:'',section:null},mf='all',sf='all',wFiltOpen=false,mFiltOpen=false,composing=false,editing=null,detail=null,sheetBottom=false,busy=false,fresh=true,idleAt=Date.now(),shellFor='',IO=null;
let UMAP=new Map();
const syncMap=()=>{UMAP=new Map((db&&db.users||[]).map(u=>[u.id,u]))};
const userById=id=>UMAP.get(id)||(db&&db.users.find(u=>u.id===id));
const U=()=>userById(me);
const name=u=>`${u.first} ${u.mi?u.mi+'. ':''}${u.last}`;
const uid=()=>Math.random().toString(36).slice(2,10);
const sections=()=>(db&&db.sections)||['CHASTE'];
const hash=async(id,pw)=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id+':'+pw));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const save_=()=>LS.set('cw_cfg',cfg);
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* Optional: paste your Supabase Project URL and anon/publishable key here so classmates never see the connect page. */
const SUPA={url:'https://qrzjmhuxkjijudxdmqlu.supabase.co',key:'sb_publishable_Wvn3YGkuJlq9NRuElHmuFw_oSDTAIIW'};
const sbCfg=()=>({url:(SUPA.url||cfg.url||'').trim().replace(/\/+$/,''),key:(SUPA.key||cfg.key||'').trim()});
const hasGist=()=>{const c=sbCfg();return!!(c.url&&c.key)};

/* ---------- Sound ---------- */
const TONES={tap:[[520,.05]],pop:[[660,.06],[880,.09]],ok:[[523,.07],[659,.07],[784,.13]],err:[[220,.12],[170,.18]]};
let ac;function sfx(n){if(cfg.sfx===false)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();let t=ac.currentTime;const v=(cfg.vol??60)/100*.25;if(v<=0)return;for(const[f,d]of TONES[n]){const o=ac.createOscillator(),g=ac.createGain();o.type=n=='err'?'sawtooth':'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02);t+=d*.9}}catch{}}
const toast=(m,bad)=>{const t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');sfx(bad?'err':'ok');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',3800)};

/* ---------- Supabase storage ---------- */
const BUCKET='attachments';
async function sb(path,opt={}){const c=sbCfg(),h={apikey:c.key,...(c.key.startsWith('eyJ')?{Authorization:'Bearer '+c.key}:{}),...(opt.headers||{})};
  if(typeof opt.body=='string'&&!h['Content-Type'])h['Content-Type']='application/json';
  let r;try{r=await fetch(c.url+path,{...opt,headers:h})}catch{throw new Error('Could not reach Supabase. Check your internet and the Project URL.')}
  if(!r.ok){let m='',code='';try{const j=await r.json();m=j.message||j.error||'';code=String(j.code||'')}catch{}
    if(r.status===401||(r.status===403&&/jwt|api ?key/i.test(m)))throw new Error('Supabase rejected the key. Paste the anon / publishable key from Project Settings, API.');
    if(r.status===404||code==='PGRST205'||code==='42P01')throw new Error('Tables not found. Run the setup SQL in Supabase first.');
    if(r.status===403||code==='42501')throw new Error('Supabase blocked this request (policy). Run the setup SQL again.');
    if(r.status===429)throw new Error('Too many requests. Wait a minute, then try again.');
    throw new Error('Supabase error '+r.status+(m?': '+m:''))}
  if(r.status===204)return null;return(r.headers.get('content-type')||'').includes('json')?r.json():r}
const UPSERT={Prefer:'resolution=merge-duplicates,return=minimal'};
let _loadInflight=null,_lastLoadAt=0,_purgeSaving=false,PURGED=[];
const load=async(force=false)=>{
  if(_loadInflight&&!force)return _loadInflight;
  if(!force&&db&&Date.now()-_lastLoadAt<4000)return db;
  const p=(async()=>{try{
    const[rows,pr]=await Promise.all([sb('/rest/v1/wall?select=data&id=eq.main'),sb('/rest/v1/presence?select=uid,t,s')]),np={};
    for(const x of pr||[])np[x.uid]={t:+x.t,s:x.s};
    pres={...np,...(me&&pres[me]&&(!np[me]||pres[me].t>np[me].t)?{[me]:pres[me]}:{})};
    const d0=rows&&rows[0]&&rows[0].data;db=d0&&Object.keys(d0).length?d0:{users:[],posts:[],sections:['CHASTE']};
    if(!Array.isArray(db.users))db.users=[];if(!Array.isArray(db.posts))db.posts=[];if(!Array.isArray(db.sections)||!db.sections.length)db.sections=['CHASTE'];
    const before=db.posts.length,deadAtts=purgeExpiredPosts(db);
    if(db.posts.length!==before){
      deadAtts.forEach(a=>{if(!PURGED.some(x=>x.g===a.g&&x.fn===a.fn))PURGED.push(a)});
      const u=db.users.find(x=>x.id===me);
      if(u&&u.role==='admin'&&!_purgeSaving){_purgeSaving=true;save().catch(()=>{}).finally(()=>{_purgeSaving=false})}
    }
    syncMap();_lastLoadAt=Date.now();return db;
  }finally{if(_loadInflight===p)_loadInflight=null}})();
  _loadInflight=p;return p;
};
const save=async()=>{_lastLoadAt=0;await sb('/rest/v1/wall?on_conflict=id',{method:'POST',headers:UPSERT,body:JSON.stringify({id:'main',data:db,updated_at:new Date().toISOString()})});if(PURGED.length){const d=PURGED;PURGED=[];dropAtts(d)}};
async function run(fn,ok){if(busy)return false;busy=true;let good=false;try{await fn();good=true;ok&&toast(ok)}catch(e){toast(e.message||'Something went wrong',1)}busy=false;return good}
const mutate=(fn,ok)=>run(async()=>{await load(true);fn(db);syncMap();await save();render()},ok);
const go=r=>{closeMenu();route=r;composing=false;editing=null;detail=null;fresh=true;render();scrollTo(0,0)};
const fd=e=>{e.preventDefault();return new FormData(e.target)};
const nextAfterIntro=()=>{LS.set('cw_seen',1);go(hasGist()?'auth':'connect')};

/* ---------- Presence ---------- */
['pointerdown','keydown','scroll'].forEach(e=>addEventListener(e,()=>idleAt=Date.now(),{passive:true}));
const myState=()=>{const m=cfg.status||'auto';return m=='dnd'||m=='offline'||m=='idle'?m:(document.hidden||Date.now()-idleAt>3e5?'idle':'online')};
const stOf=id=>{if(id==me)return myState();const p=pres[id];return!p||Date.now()-p.t>9e5?'offline':p.s};
let lastBeat=0,beatPause=0;
async function beat(s,force){const id=me;if(!id||!hasGist()||Date.now()<beatPause)return;if(!force&&Date.now()-lastBeat<24e4)return;lastBeat=Date.now();pres[id]={t:Date.now(),s:s||myState()};
  try{await sb('/rest/v1/presence?on_conflict=uid',{method:'POST',headers:UPSERT,body:JSON.stringify({uid:id,t:pres[id].t,s:pres[id].s})})}catch{beatPause=Date.now()+6e5}}
setInterval(()=>{if(me&&!document.hidden)beat()},48e4);
setInterval(()=>{if(route=='members'&&me&&!document.hidden&&!MENU&&!busy)load(true).then(()=>render()).catch(()=>{})},6e4);
document.addEventListener('visibilitychange',()=>{if(me&&!document.hidden)beat()});
const statusSeg=()=>{const m=cfg.status||'auto';return`<div class="seg four">${[['auto','Online','online'],['idle','Idle','idle'],['dnd','DND','dnd'],['offline','Offline','offline']].map(([k,l,d])=>`<button class="${m==k?'on':''}" onclick="setStatus('${k}')"><i class="dot s ${d}"></i>${l}</button>`).join('')}</div>`};
const setStatus=s=>{cfg.status=s;save_();beat(s=='auto'?undefined:s,true);render()};

/* ---------- Floating menus + custom dropdowns (no browser UI) ---------- */
let MENU=null;const REG={};let rid=0;
function closeMenu(){const l=$('#layer');if(l)l.innerHTML='';if(MENU&&MENU.btn)MENU.btn.classList.remove('open');document.querySelectorAll('.dd-btn.open').forEach(b=>b.classList.remove('open'));MENU=null}
function openMenu(btn,items,o={}){
  if(MENU&&MENU.btn===btn){closeMenu();return}
  closeMenu();const l=$('#layer'),m=document.createElement('div');m.className='menu';m.setAttribute('role','menu');
  items.forEach(it=>{const b=document.createElement('button');b.type='button';b.className='mi'+(it.sel?' sel':'')+(it.danger?' bad':'');
    b.innerHTML=(it.color?`<i class="mdot" style="background:${it.color}"></i>`:it.ic?ic(it.ic,18):'')+`<span>${esc(it.l)}</span>`+(it.sel?ic('check',16):'');
    b.onclick=ev=>{ev.stopPropagation();closeMenu();it.fn&&it.fn()};m.appendChild(b)});
  l.appendChild(m);btn.classList.add('open');
  const r=btn.getBoundingClientRect(),vw=innerWidth,vh=innerHeight,w=Math.max(o.w||r.width,170);
  m.style.minWidth=w+'px';m.style.maxWidth=Math.min(vw-16,360)+'px';
  const mh=m.offsetHeight,below=vh-r.bottom-12,above=r.top-12,up=mh>below&&above>below,mw=m.offsetWidth;
  let left=o.align=='right'?r.right-mw:r.left;left=Math.max(8,Math.min(left,vw-mw-8));
  m.style.left=left+'px';m.style.maxHeight=Math.max(140,up?above:below)+'px';
  if(up){m.style.bottom=(vh-r.top+6)+'px';m.style.transformOrigin='bottom'}else{m.style.top=(r.bottom+6)+'px'}
  MENU={btn};
}
document.addEventListener('pointerdown',e=>{if(MENU&&!e.target.closest('.menu')&&e.target.closest('button')!==MENU.btn)closeMenu()});
document.addEventListener('scroll',e=>{if(MENU&&!(e.target.closest&&e.target.closest('.menu')))closeMenu()},true);
addEventListener('resize',closeMenu);
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(MENU)closeMenu();else if($('#modal').innerHTML){const c=$('#modal .cancel');if(c)c.click();else{closeAvatarStudio();$('#modal').innerHTML=''}}else if(composing||detail)closeSheet()}});
/* opts: [{v,l,color}] */
const dd=(name,opts,val,fn)=>{const id='d'+(++rid);REG[id]={opts,fn};const cur=opts.find(x=>x.v==val)||opts[0];
  return`<div class="dd"><input type="hidden" name="${name}" value="${esc(cur?cur.v:'')}"><button type="button" class="dd-btn" id="${id}" aria-haspopup="listbox" onclick="ddOpen('${id}')">${cur&&cur.color?`<i class="mdot" style="background:${cur.color}"></i>`:''}<span>${esc(cur?cur.l:'')}</span>${ic('chev',18)}</button></div>`};
function ddOpen(id){const b=document.getElementById(id),r=REG[id],h=b.parentNode.querySelector('input');
  openMenu(b,r.opts.map(x=>({l:x.l,color:x.color,sel:String(x.v)===h.value,fn:()=>{h.value=x.v;b.innerHTML=(x.color?`<i class="mdot" style="background:${x.color}"></i>`:'')+`<span>${esc(x.l)}</span>`+ic('chev',18);r.fn&&r.fn(x.v)}})),{w:b.offsetWidth})}

/* ---------- Custom dialog (replaces confirm / prompt) ---------- */
const ask=o=>new Promise(res=>{const m=$('#modal');const done=v=>{m.innerHTML='';document.body.classList.remove('lock');res(v)};
  m.innerHTML=`<div class="back mid"><form class="dlg"><h3>${esc(o.title)}</h3>${o.msg?`<p class="note">${esc(o.msg)}</p>`:''}${o.input?`<input name="v" type="${o.input}" placeholder="${esc(o.ph||'')}" autocomplete="off" required minlength="${o.min||1}">`:''}<div class="row" style="margin-top:1rem"><button type="button" class="btn ghost cancel">Cancel</button><button class="btn ${o.danger?'danger':''}">${esc(o.ok||'OK')}</button></div></form></div>`;
  const f=m.querySelector('form');f.onsubmit=e=>{e.preventDefault();done(o.input?f.v.value:true)};m.querySelector('.cancel').onclick=()=>done(null);
  m.querySelector('.back').onclick=e=>{if(e.target.classList.contains('back'))done(null)};if(f.v)setTimeout(()=>f.v.focus(),50)});

/* ---------- Small view helpers ---------- */
const pwf=(n,ac,x='')=>`<div class="pw"><input name="${n}" type="password" required autocomplete="${ac}" ${x}><button type="button" class="eye" aria-label="Show or hide password" onclick="eye(this)">${ic('eye',20)}</button></div>`;
const eye=b=>{const i=b.previousElementSibling,s=i.type=='password';i.type=s?'text':'password';b.innerHTML=ic(s?'eyeoff':'eye',20)};
const wv=(t,o=0)=>[...t].map((c,i)=>`<i style="--i:${i+o}">${c}</i>`).join('');
const AV_BG=[
  ['Indigo','linear-gradient(145deg,#5c7cfa,#364fc7)'],
  ['Sunset','linear-gradient(145deg,#ff922b,#e8590c)'],
  ['Berry','linear-gradient(145deg,#f06595,#c2255c)'],
  ['Mint','linear-gradient(145deg,#38d9a9,#0ca678)'],
  ['Grape','linear-gradient(145deg,#b197fc,#7048e8)'],
  ['Ocean','linear-gradient(145deg,#3bc9db,#0b7285)'],
  ['Gold','linear-gradient(145deg,#ffd43b,#f08c00)'],
  ['Obsidian','linear-gradient(145deg,#495057,#161b33)'],
  ['Aurora','linear-gradient(135deg,#38d9a9,#3b5bdb 55%,#ae3ec9)'],
  ['Ember','linear-gradient(135deg,#ffd43b,#f76707 52%,#c92a2a)'],
  ['Royal Eclipse','linear-gradient(135deg,#161b33 0%,#364fc7 52%,#ffd43b 100%)']
];
const AV_PRE=[
  ['prism','Prism','linear-gradient(145deg,#5c7cfa,#364fc7)',`<polygon points="50,14 84,38 70,82 30,82 16,38" fill="#fff" opacity=".18"/><polygon points="50,14 84,38 50,52" fill="#fff" opacity=".88"/><polygon points="50,14 16,38 50,52" fill="#fff" opacity=".55"/><polygon points="50,52 84,38 70,82" fill="#ffd43b" opacity=".92"/><polygon points="50,52 16,38 30,82" fill="#74c0fc" opacity=".82"/><polygon points="50,52 70,82 30,82" fill="#fff" opacity=".35"/>`],
  ['orbit','Orbit','linear-gradient(145deg,#3bc9db,#0b7285)',`<circle cx="50" cy="50" r="15" fill="#ffd43b"/><ellipse cx="50" cy="50" rx="36" ry="13" transform="rotate(-28 50 50)" fill="none" stroke="#fff" stroke-width="3.5" opacity=".9"/><ellipse cx="50" cy="50" rx="36" ry="13" transform="rotate(32 50 50)" fill="none" stroke="#fff" stroke-width="2.5" opacity=".55"/><circle cx="78" cy="34" r="4.5" fill="#fff"/><circle cx="24" cy="67" r="3.5" fill="#99e9f2"/>`],
  ['wave','Dunes','linear-gradient(145deg,#ff922b,#e8590c)',`<circle cx="66" cy="32" r="10" fill="#ffd43b" opacity=".95"/><path d="M0 58 Q28 40 54 58 T100 54 L100 100 L0 100 Z" fill="#fff" opacity=".42"/><path d="M0 70 Q32 52 64 70 T100 66 L100 100 L0 100 Z" fill="#fff" opacity=".88"/>`],
  ['bloom','Lotus','linear-gradient(145deg,#f06595,#c2255c)',`<g transform="translate(50 50)"><ellipse rx="10" ry="28" fill="#fff" opacity=".85"/><ellipse rx="10" ry="28" transform="rotate(45)" fill="#fff" opacity=".62"/><ellipse rx="10" ry="28" transform="rotate(90)" fill="#fff" opacity=".85"/><ellipse rx="10" ry="28" transform="rotate(135)" fill="#fff" opacity=".62"/><circle r="9" fill="#ffd43b"/></g>`],
  ['bauhaus','Bauhaus','linear-gradient(145deg,#495057,#161b33)',`<rect x="20" y="20" width="28" height="28" rx="6" fill="#ff6b6b"/><circle cx="66" cy="34" r="14" fill="#ffd43b"/><polygon points="20,80 48,52 48,80" fill="#4dabf7"/><path d="M52 52 A28 28 0 0 1 80 80 L52 80 Z" fill="#fff" opacity=".9"/>`],
  ['vortex','Vortex','linear-gradient(145deg,#b197fc,#7048e8)',`<circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="36 16" opacity=".45"/><circle cx="50" cy="50" r="23" fill="none" stroke="#ffd43b" stroke-width="5" stroke-dasharray="26 12" opacity=".9"/><circle cx="50" cy="50" r="12" fill="none" stroke="#fff" stroke-width="4.5" stroke-dasharray="16 8"/><circle cx="50" cy="50" r="4.5" fill="#fff"/>`],
  ['crystal','Shard','linear-gradient(145deg,#38d9a9,#0ca678)',`<polygon points="50,12 76,46 50,88 24,46" fill="#fff" opacity=".85"/><polygon points="50,12 76,46 50,52" fill="#e6fcf5"/><polygon points="50,52 76,46 50,88" fill="#ffd43b" opacity=".85"/><polygon points="50,12 24,46 50,52" fill="#96f2d7"/>`],
  ['totem','Monolith','linear-gradient(145deg,#ffd43b,#f08c00)',`<rect x="24" y="24" width="52" height="14" rx="7" fill="#fff" opacity=".92"/><rect x="32" y="43" width="36" height="14" rx="7" fill="#161b33" opacity=".82"/><rect x="20" y="62" width="60" height="14" rx="7" fill="#fff" opacity=".7"/>`]
];
const defaultAbsFor=u=>{const h=[...String(u.id)].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,7);return{mode:'init',bg:h%AV_BG.length,pre:'prism'}};
const av=(u,s,l)=>{
  const raw=u.av||defaultAbsFor(u);
  const isAdm=u.role==='admin';
  let bgIdx=typeof raw.bg=='number'?raw.bg:defaultAbsFor(u).bg;
  if(bgIdx<0||bgIdx>=AV_BG.length)bgIdx=0;
  const bg=AV_BG[bgIdx]?.[1]||AV_BG[0][1];
  let inner=esc((u.first[0]||'')+(u.last[0]||''));
  if(raw.mode=='pre'){
    const p=AV_PRE.find(x=>x[0]==raw.pre)||AV_PRE[0];
    inner=`<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${p[3]}</svg>`;
  }
  const admRing=isAdm?' av-adm':'';
  return`<div class="av${admRing}"><div class="avatar ${l?'lg':''}" style="background:${bg}">${inner}</div>${s?`<i class="dot ${s}" title="${STAT[s]}"></i>`:''}</div>`;
};
const brand=()=>`<div class="brand"><span class="logo">${ic('wall',18)}</span><span>DGA Wall</span></div>`;
const canPost=u=>['admin','officer','teacher','adviser'].includes(u.role);
const roleLabel=u=>ROLES[u.role]+(u.role=='admin'&&u.as?' · '+(u.as=='student'?'Student':'Teacher'):'');
const canEdit=(p,u)=>u.role=='admin'||u.id==p.uid;
const mySubjects=u=>['teacher','adviser'].includes(u.role)&&u.subjects&&u.subjects.length?u.subjects:SUBJECTS;
function dueDays(d){
  if(!d)return null;
  const dt=new Date(d+'T23:59:59');
  if(Number.isNaN(dt.getTime()))return null;
  return Math.ceil((dt.getTime()-Date.now())/864e5);
}
function dueInfo(d){
  const n=dueDays(d);
  if(n===null)return null;
  if(n<0){
    const od=Math.abs(n);
    return{n,overdue:true,tier:'maroon',label:od===1?'Overdue · 1d':`Overdue · ${od}d`};
  }
  if(n===0)return{n,overdue:false,tier:'red',label:'Due today'};
  if(n===1)return{n,overdue:false,tier:'red',label:'Due tomorrow'};
  if(n===2)return{n,overdue:false,tier:'red',label:'Due in 2 days'};
  if(n===3)return{n,overdue:false,tier:'orange',label:'Due in 3 days'};
  if(n<=5)return{n,overdue:false,tier:'yellow',label:`Due in ${n} days`};
  return{n,overdue:false,tier:'white',label:`Due in ${n} days`};
}
function due(d){
  const info=dueInfo(d);
  if(!info)return'';
  return`<span class="due due-${info.tier}${info.overdue?' late':''}">${info.label}</span>`;
}
function purgeExpiredPosts(d){
  if(!d||!Array.isArray(d.posts))return[];
  const deadAtts=[],kept=[];
  for(const p of d.posts){
    const n=dueDays(p.due);
    if(n!==null&&n<-5){
      if(Array.isArray(p.att))deadAtts.push(...p.att);
    }else{
      kept.push(p);
    }
  }
  if(kept.length!==d.posts.length)d.posts=kept;
  return deadAtts;
}

/* ---------- Welcome (hero + scroll section) ---------- */
const welcome=()=>`<div class="landing">
<div class="w-mesh" aria-hidden="true"><span class="m1"></span><span class="m2"></span><span class="m3"></span><i class="w-grid"></i></div>
<section class="hero">
  <div class="w-topbar">
    <button class="toplogin" onclick="nextAfterIntro()">Log in</button>
  </div>
  <div class="hero-in">
    <div class="hello"><span>Welcome</span><span>Maligayang pagdating</span><span>Kumusta</span></div>
    <h1 class="wv" aria-label="DGA Wall"><span class="w1" aria-hidden="true">${wv('DGA')}</span><span class="w2" aria-hidden="true"><b class="hl"></b><span class="wl">${wv('WALL',4)}</span></span></h1>
    <p class="lead">Tasks, due dates, and class announcements in one place—no digging through group chats.</p>
    <div class="w-pills" aria-hidden="true">
      <span class="w-pill" style="--pc:#d9480f"><i></i>Performance Tasks</span>
      <span class="w-pill" style="--pc:#364fc7"><i></i>Assignments</span>
      <span class="w-pill" style="--pc:#862e9c"><i></i>Reminders</span>
    </div>
  </div>
  <button class="cue" onclick="$('#cta').scrollIntoView({behavior:reduced()?'auto':'smooth'})" aria-label="Scroll down"><span class="cue-pill"><span>See more</span><span class="cue-chev" aria-hidden="true"><i></i><i></i></span></span></button>
</section>
<section class="cta" id="cta"><div class="cta-in">
  <div class="w-showcase rv" aria-hidden="true">
    <div class="w-mock w-mock-b"><span class="w-mtag">Reminder</span><b>Group slide deck check</b><small>Due in 2 days</small></div>
    <div class="w-mock w-mock-a"><span class="w-mtag">Performance Task</span><b>Quarter output &amp; rubric</b><small>Due in 5 days</small></div>
    <div class="w-mock w-mock-c"><span class="w-mtag">Announcement</span><b>Homeroom brief &amp; notes</b><small>Pinned today</small></div>
  </div>
  <span class="w-eyebrow rv" style="--d:1">For our class</span>
  <h2 class="rv" style="--d:1">Keep track of what's due.</h2>
  <p class="rv" style="--d:2">Colored cards, due date badges, files, and comments so nobody misses a thing.</p>
  <div class="w-perks rv" style="--d:2">
    <span>${ic('check',15)} Due date badges</span>
    <span>${ic('check',15)} Photos &amp; files</span>
    <span>${ic('check',15)} Who's online</span>
  </div>
  <div class="rv w-actions" style="--d:3">
    <button class="btn big" onclick="step=0;go('tour')">Take the tour</button>
    <p class="note" style="margin-top:.9rem">Already have an account? <button class="link" onclick="nextAfterIntro()">Log in</button></p>
  </div>
</div></section></div>`;
function initLanding(){if(IO)IO.disconnect();IO=null;if(route!='welcome')return;syncLandingScroll();
  if(!('IntersectionObserver' in window)){document.querySelectorAll('.rv').forEach(n=>n.classList.add('in'));return}
  IO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');IO.unobserve(e.target)}}),{threshold:.25});
  document.querySelectorAll('.rv').forEach(n=>IO.observe(n))}
let ptick=0;function syncLandingScroll(){const l=$('.landing');if(!l)return;const y=window.scrollY||document.documentElement.scrollTop||0;const p=Math.max(0,Math.min(1,y/Math.max(1,innerHeight*.75)));l.style.setProperty('--p',p.toFixed(3));const c=l.querySelector('.cue');if(c)c.dataset.gone=p>.28?'1':'0'}
addEventListener('scroll',()=>{if(route!='welcome'||ptick)return;ptick=requestAnimationFrame(()=>{ptick=0;syncLandingScroll()})},{passive:true});

/* ---------- Tutorial with animated illustrations ---------- */
const mini=(n,x,y,c)=>`<g class="c c${n}"><rect x="${x}" y="${y}" width="82" height="82" rx="22" fill="${c}"/><rect x="${x+14}" y="${y+16}" width="30" height="8" rx="4" fill="#fff"/><rect x="${x+14}" y="${y+34}" width="52" height="6" rx="3" fill="#fff" opacity=".55"/><rect x="${x+14}" y="${y+46}" width="38" height="6" rx="3" fill="#fff" opacity=".55"/><circle cx="${x+62}" cy="${y+20}" r="3" fill="#fff" opacity=".8"/></g>`;
const mrow=(i,c,st,w)=>{const y=24+i*42,cy=y+18,col={on:'#2f9e44',idle:'#f59f00',dnd:'#e03131',off:'#868e96'}[st];
  return`<g class="mr mr${i}"><circle cx="62" cy="${cy}" r="15" fill="${c}"/><circle cx="62" cy="${cy-3}" r="4.5" fill="#fff"/><path d="M53 ${cy+9}c1-5 5-7 9-7s8 2 9 7z" fill="#fff"/><rect x="88" y="${cy-9}" width="${w}" height="7" rx="3.5" fill="var(--ink)" opacity=".75"/><rect x="88" y="${cy+3}" width="40" height="6" rx="3" fill="var(--mute)" opacity=".45"/><rect x="170" y="${cy-9}" width="46" height="18" rx="9" fill="${col}" opacity=".16"/><circle cx="181" cy="${cy}" r="3.4" fill="${col}"/><rect x="190" y="${cy-2}" width="19" height="4" rx="2" fill="${col}" opacity=".7"/>${st=='on'?`<circle class="pulse" cx="73" cy="${cy+11}" r="6" fill="${col}"/>`:''}<circle cx="73" cy="${cy+11}" r="6" fill="${col}" stroke="var(--card)" stroke-width="2.5"/>${st=='dnd'?`<rect x="70.6" y="${cy+10}" width="4.8" height="2" rx="1" fill="#fff"/>`:''}</g>`};
const ILL=[
`<svg class="il il-wall" viewBox="0 0 260 200" fill="none"><ellipse class="il-sh" cx="130" cy="190" rx="86" ry="6"/>${mini(1,40,10,'#d9480f')}${mini(2,138,10,'#364fc7')}${mini(3,40,100,'#862e9c')}${mini(4,138,100,'#2b8a3e')}</svg>`,
`<svg class="il il-su" viewBox="0 0 260 200" fill="none"><rect x="46" y="12" width="168" height="176" rx="28" fill="var(--card)" stroke="var(--line)" stroke-width="2"/><g class="su-av"><circle cx="130" cy="58" r="24" fill="var(--acc)"/><circle cx="130" cy="51" r="8" fill="#fff"/><path d="M115 76c1.5-9 7-14 15-14s13.5 5 15 14z" fill="#fff"/></g><g class="su-ok"><circle cx="152" cy="76" r="10" fill="#2f9e44" stroke="var(--card)" stroke-width="3"/><path d="M147.5 76l3 3 5-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="64" y="104" width="132" height="22" rx="11" fill="var(--field)"/><rect class="su-t su-t1" x="76" y="112" width="74" height="6" rx="3" fill="var(--acc)"/><rect x="64" y="134" width="132" height="22" rx="11" fill="var(--field)"/><rect class="su-t su-t2" x="76" y="142" width="96" height="6" rx="3" fill="var(--acc)"/><rect class="su-b" x="64" y="164" width="132" height="16" rx="8" fill="var(--acc)"/></svg>`,
`<svg class="il il-po" viewBox="0 0 260 200" fill="none"><g class="po-card"><rect x="58" y="12" width="150" height="90" rx="26" fill="#364fc7"/><rect x="76" y="30" width="38" height="9" rx="4.5" fill="#fff"/><rect x="76" y="52" width="100" height="7" rx="3.5" fill="#fff" opacity=".6"/><rect x="76" y="67" width="70" height="7" rx="3.5" fill="#fff" opacity=".6"/><circle cx="170" cy="34" r="2.3" fill="#fff"/><circle cx="178" cy="34" r="2.3" fill="#fff"/><circle cx="186" cy="34" r="2.3" fill="#fff"/></g><g class="po-bub"><rect x="104" y="122" width="122" height="46" rx="18" fill="var(--line)"/><rect x="104" y="119" width="122" height="46" rx="18" fill="var(--card)"/><path d="M122 163l-10 12 24-12z" fill="var(--card)"/><circle class="bd b1" cx="140" cy="142" r="4.5" fill="var(--acc)"/><circle class="bd b2" cx="160" cy="142" r="4.5" fill="var(--acc)"/><circle class="bd b3" cx="180" cy="142" r="4.5" fill="var(--acc)"/></g><g class="po-fab"><circle class="po-ring" cx="56" cy="150" r="22" fill="var(--hi)"/><circle cx="56" cy="150" r="22" fill="var(--hi)"/><path d="M56 140v20M46 150h20" stroke="#161b33" stroke-width="3.6" stroke-linecap="round"/></g></svg>`,
`<svg class="il il-mem" viewBox="0 0 260 200" fill="none"><rect x="30" y="8" width="200" height="184" rx="28" fill="var(--card)" stroke="var(--line)" stroke-width="2"/>${mrow(0,'#d9480f','on',64)}${mrow(1,'#364fc7','idle',52)}${mrow(2,'#862e9c','dnd',70)}${mrow(3,'#0b7285','off',44)}</svg>`];
const TOUR=[['Your class wall','Every performance task, mini task, assignment and reminder lives on one wall as colored cards.'],['Sign up once','Students use their LRN, teachers pick their subjects. After that, log in anytime with your ID and password.'],['Post and comment','Officers and teachers post with the + button. Tap any card to read more and join the comments.'],['See who is around','The Members tab shows who is online, idle, busy or offline.']];
let tdir=1;
const slide=()=>{const[t,d]=TOUR[step];return`<div class="slide ${tdir<0?'rev':''}"><div class="stagebox">${ILL[step]}</div><h2>${t}</h2><p>${d}</p></div>`};
const tour=()=>`<div class="center tour"><div class="tbar"><div class="tdots" id="tdots">${TOUR.map((_,k)=>`<button aria-label="Step ${k+1}" class="${k==step?'on':k<step?'done':''}" onclick="tourTo(${k})"></button>`).join('')}</div><button class="link plain" onclick="nextAfterIntro()">Skip</button></div><div id="stage">${slide()}</div><div class="row nav"><button class="btn ghost" id="tback" onclick="tourTo(step-1)" style="${step?'':'display:none'}">Back</button><button class="btn" id="tnext" onclick="tourTo(step+1)">${step==TOUR.length-1?"I'm ready":'Next'}</button></div></div>`;
function tourTo(n){if(n>=TOUR.length)return nextAfterIntro();if(n<0)return;tdir=n>=step?1:-1;step=n;$('#stage').innerHTML=slide();document.querySelectorAll('#tdots button').forEach((b,k)=>b.className=k==step?'on':k<step?'done':'');$('#tnext').textContent=step==TOUR.length-1?"I'm ready":'Next';$('#tback').style.display=step?'':'none'}

/* ---------- Supabase connect + auth ---------- */
const connect=()=>{const c=sbCfg();return`<div class="center"><div class="panel">${brand()}<h2>Connect Supabase</h2><p class="note">Paste your Supabase Project URL and the anon (publishable) key from Project Settings, API. Never use the secret or service_role key.</p><form onsubmit="doConnect(event)"><label>Project URL</label><input name="url" required placeholder="https://abcd.supabase.co" inputmode="url" autocomplete="off" value="${esc(c.url)}"><label>Anon / publishable key</label>${pwf('key','off','value="'+esc(c.key)+'"')}<button class="btn full" style="margin-top:1.2rem">Connect</button></form><p class="note" style="margin-top:1rem">They stay on this device only.${hasGist()?` <button class="link" onclick="go('auth')">Back to log in</button>`:''}</p></div></div>`};
const capsule=s=>`<label class="cap" style="--c:${sc(s)}"><input type="checkbox" name="sub" value="${esc(s)}"><span>${ic('check',14)}${esc(s)}</span></label>`;
const secRow=mi=>`<div class="row">${mi?`<div><label>Middle initial</label><input name="mi" maxlength="2"></div>`:''}<div><label>${mi?'Section':'Advisory section'}</label>${dd('section',sections().map(s=>({v:s,l:s})),sections()[0])}</div></div>`;
const subBlock=opt=>`<label>Your subjects${opt?' (optional)':''}</label><div class="caps">${SUBJECTS.map(capsule).join('')}</div>`;
const adminAs=v=>{A.as=v;const st=v=='student';$('#asst').hidden=!st;$('#aste').hidden=st;document.querySelectorAll('#asst input,#aste input').forEach(i=>i.disabled=!!i.closest('[hidden]'));$('#idl').textContent=st?'LRN (12 digits)':'Username';const i=$('#idi');i.pattern=st?'[0-9]{12}':'[A-Za-z0-9_.\-]{3,}';i.inputMode=st?'numeric':'text'};
const auth=()=>{const su=A.mode=='signup',r=A.role;let f;
 if(A.pend){f=`<form onsubmit="doAdminKey(event)"><p class="note">This is an admin account. Enter the admin passkey to continue.</p><label>Admin passkey</label>${pwf('key','off')}<button class="btn full" style="margin-top:1.2rem">Continue</button><button type="button" class="link" onclick="A.pend=null;render()">Cancel</button></form>`}
 else if(!su){const adm=A.adm;f=`<div class="seg two"><button type="button" class="${adm?'':'on'}" onclick="A.adm=false;render()">Member</button><button type="button" class="${adm?'on':''}" onclick="A.adm=true;render()">${ic('shield',16)} Admin</button></div><form onsubmit="doLogin(event)"><label>${adm?'Admin ID or username':'LRN or Teacher ID'}</label><input name="id" required autocomplete="username"><label>Password</label>${pwf('pw','current-password')}${adm?`<label>Admin passkey</label>${pwf('key','off')}`:''}<button class="btn full" style="margin-top:1.2rem">${adm?'Admin log in':'Log in'}</button></form>`}
 else if(!r)f=`<p class="note">Who are you?</p>${[['student','user','Student','Sign up with your LRN'],['teacher','users','Teacher','Pick your name and subjects'],['adviser','wall','Adviser','Advise a section and post for it'],['admin','shield','Admin','Needs the admin passkey']].map(([k,i,t,d])=>`<button class="pick" onclick="A.role='${k}';A.as='student';render()"><span class="pi">${ic(i,22)}</span><span>${t}<small>${d}</small></span>${ic('chevr',18)}</button>`).join('')}`;
 else{const ad=r=='admin',kind=ad?A.as:r,st=kind=='student';f=`<form onsubmit="doSignup(event)">${ad?`<label>I am also a</label>${dd('as',[{v:'student',l:'Student'},{v:'teacher',l:'Teacher'}],A.as,adminAs)}`:''}<label id="idl">${st?'LRN (12 digits)':'Username'}</label><input id="idi" name="id" required ${st?'inputmode="numeric" pattern="[0-9]{12}"':'pattern="[A-Za-z0-9_.\-]{3,}"'}><div class="row"><div><label>Last name</label><input name="last" required></div><div><label>First name</label><input name="first" required></div></div>${ad?`<div id="asst">${secRow(true)}</div><div id="aste" hidden>${subBlock()}</div>`:st?secRow(true):r=='teacher'?subBlock():r=='adviser'?secRow(false)+subBlock(true):''}<label>Password (6+ characters)</label>${pwf('pw','new-password','minlength=6')}${ad?`<label>Admin passkey</label>${pwf('key','off')}`:''}<button class="btn full" style="margin-top:1.2rem">Create ${ROLES[r].toLowerCase()} account</button><button type="button" class="link" onclick="A.role=null;render()">Change role</button></form>`}
 return`<div class="center"><div class="panel">${brand()}<h2>${A.pend?'One more step':su?'Create your account':'Welcome back'}</h2>${A.pend?'':`<div class="tabs"><button class="${su?'':'on'}" onclick="A.mode='login';render()">Log in</button><button class="${su?'on':''}" onclick="A.mode='signup';A.role=null;render()">Sign up</button></div>`}${f}<button class="link subtle" onclick="go('connect')">Gist settings</button></div></div>`};

/* ---------- App shell + sheets ---------- */
const shell=(t,c)=>({t,c});
const dockHtml=u=>{const it=(r,i,l)=>`<button data-r="${r}" onclick="go('${r}')">${ic(i)}<span>${l}</span></button>`;return`<nav class="dock" id="dock">${it('wall','wall','Wall')}${it('members','users','Members')}${canPost(u)?`<button class="fab" aria-label="New post" onclick="openCompose()">${ic('plus',28)}</button>`:''}${it('profile','user','Profile')}${it('settings','gear','Settings')}</nav>`};
const topHtml=u=>`<header class="top">${brand()}<div>${u.role=='admin'?`<button class="iconbtn" aria-label="Admin panel" onclick="go('admin')">${ic('shield',20)}</button>`:''}<button class="iconbtn" aria-label="Refresh" onclick="refresh()">${ic('refresh',20)}</button></div></header>`;
const openCompose=()=>{PEND=[];composing=true;editing=null;detail=null;sfx('pop');render()};
const openPost=id=>{const u=U(),p=db&&db.posts.find(x=>x.id==id);if(u&&p&&!canSwitchSec(u)&&p.section!==u.section){toast('You can only view posts in '+u.section+'.',1);return}detail=id;sfx('pop');render()};
const closeSheet=()=>{composing=false;editing=null;detail=null;PEND=[];render()};
const editPost=id=>{const p0=db.posts.find(x=>x.id==id);PEND=((p0&&p0.att)||[]).map(a=>({...a}));editing=id;composing=true;detail=null;render()};
const postMenu=(btn,id)=>openMenu(btn,[{l:'Edit',ic:'edit',fn:()=>editPost(id)},{l:'Delete',ic:'trash',danger:1,fn:()=>delPost(id)}],{align:'right',w:170});

/* ---------- Custom Date Picker UI ---------- */
const MONTHS_SHORT=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WK_SHORT=['Su','Mo','Tu','We','Th','Fr','Sa'];
let DP={open:false,val:'',y:2026,m:0};
const isoDate=(y,m,d)=>`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
const todayIso=()=>{const t=new Date();return isoDate(t.getFullYear(),t.getMonth(),t.getDate())};
const addDaysIso=days=>{const t=new Date();t.setDate(t.getDate()+days);return isoDate(t.getFullYear(),t.getMonth(),t.getDate())};
function fmtDueLabel(v){
  if(!v)return'No due date';
  const dt=new Date(v+'T00:00:00');
  if(Number.isNaN(dt.getTime()))return v;
  const di=dueInfo(v);
  const base=dt.toLocaleDateString([],{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  return di?`${base} · ${di.label}`:base;
}
function initDatePicker(v){
  const base=v&&!Number.isNaN(new Date(v+'T00:00:00').getTime())?new Date(v+'T00:00:00'):new Date();
  DP={open:false,val:v||'',y:base.getFullYear(),m:base.getMonth()};
}
function setDueDate(v){
  DP.val=v||'';
  if(v){
    const dt=new Date(v+'T00:00:00');
    if(!Number.isNaN(dt.getTime())){DP.y=dt.getFullYear();DP.m=dt.getMonth()}
  }
  const hid=$('#pdue');if(hid)hid.value=DP.val;
  const lbl=$('#dp-lbl');if(lbl){
    lbl.textContent=fmtDueLabel(DP.val);
    lbl.classList.toggle('empty',!DP.val);
  }
  const clr=$('#dp-clr');if(clr)clr.hidden=!DP.val;
  const badge=$('#dp-preview');
  if(badge){badge.innerHTML=DP.val?due(DP.val):'';badge.hidden=!DP.val;}
  sfx('tap');
  renderDateGrid();
  syncComposePreview();
}
function toggleDatePicker(){
  DP.open=!DP.open;
  const pop=$('#dp-pop'),btn=$('#dp-trig');
  if(pop)pop.hidden=!DP.open;
  if(btn)btn.classList.toggle('open',DP.open);
  if(DP.open)renderDateGrid();
  sfx('tap');
}
function navDateMonth(delta){
  DP.m+=delta;
  if(DP.m<0){DP.m=11;DP.y--}
  else if(DP.m>11){DP.m=0;DP.y++}
  sfx('tap');
  renderDateGrid();
}
function jumpDateMonth(y,m){
  DP.y=+y;DP.m=+m;
  sfx('tap');
  renderDateGrid();
}
const pickMonth=btn=>openMenu(btn,MONTHS_FULL.map((n,i)=>({l:n,sel:i===DP.m,fn:()=>jumpDateMonth(DP.y,i)})),{w:170});
const pickYear=btn=>{const cy=new Date().getFullYear(),ys=[...new Set([DP.y,cy-1,cy,cy+1,cy+2])].sort();openMenu(btn,ys.map(y=>({l:String(y),sel:y===DP.y,fn:()=>jumpDateMonth(y,DP.m)})),{w:120})};
function renderDateGrid(){
  const pop=$('#dp-pop');if(!pop||pop.hidden)return;
  const firstDow=new Date(DP.y,DP.m,1).getDay();
  const daysInMonth=new Date(DP.y,DP.m+1,0).getDate();
  const tod=todayIso();
  const curYear=new Date().getFullYear();
  const years=[curYear-1,curYear,curYear+1,curYear+2];
  const cells=[];
  for(let i=0;i<firstDow;i++)cells.push('<span class="dp-blank"></span>');
  for(let d=1;d<=daysInMonth;d++){
    const iso=isoDate(DP.y,DP.m,d);
    const di=dueInfo(iso);
    const cls=['dp-day'];
    if(iso===tod)cls.push('today');
    if(iso===DP.val)cls.push('sel');
    if(di)cls.push('tier-'+di.tier);
    const titleParts=[iso];
    if(iso===tod)titleParts.push('Today');
    if(di)titleParts.push(di.label);
    cells.push(`<button type="button" class="${cls.join(' ')}" title="${esc(titleParts.join(' · '))}" aria-label="${esc(titleParts.join(', '))}" onclick="setDueDate('${iso}')">${d}${iso===tod?'<i class="dp-tdot"></i>':''}</button>`);
  }
  pop.innerHTML=`
    <div class="dp-presets" role="group" aria-label="Quick due dates">
      <button type="button" class="dp-chip ${DP.val===addDaysIso(0)?'active':''}" onclick="setDueDate('${addDaysIso(0)}')">Today</button>
      <button type="button" class="dp-chip ${DP.val===addDaysIso(1)?'active':''}" onclick="setDueDate('${addDaysIso(1)}')">Tomorrow</button>
      <button type="button" class="dp-chip ${DP.val===addDaysIso(3)?'active':''}" onclick="setDueDate('${addDaysIso(3)}')">In 3 days</button>
      <button type="button" class="dp-chip ${DP.val===addDaysIso(7)?'active':''}" onclick="setDueDate('${addDaysIso(7)}')">Next week</button>
      <button type="button" class="dp-chip ${DP.val===addDaysIso(14)?'active':''}" onclick="setDueDate('${addDaysIso(14)}')">In 2 weeks</button>
      ${DP.val?`<button type="button" class="dp-chip clear" onclick="setDueDate('')">No due date</button>`:''}
    </div>
    <div class="dp-head">
      <button type="button" class="dp-nav" aria-label="Previous month" onclick="navDateMonth(-1)">${ic('back',16)}</button>
      <div class="dp-ym">
        <button type="button" class="dp-sel" aria-label="Month" onclick="pickMonth(this)">${MONTHS_FULL[DP.m]}${ic('chev',14)}</button>
        <button type="button" class="dp-sel" aria-label="Year" onclick="pickYear(this)">${DP.y}${ic('chev',14)}</button>
      </div>
      <button type="button" class="dp-nav" aria-label="Next month" onclick="navDateMonth(1)">${ic('chevr',16)}</button>
    </div>
    <div class="dp-wk">${WK_SHORT.map(w=>`<span>${w}</span>`).join('')}</div>
    <div class="dp-grid">${cells.join('')}</div>
    <div class="dp-legend">
      <span class="dp-dot white">6d+</span>
      <span class="dp-dot yellow">4–5d</span>
      <span class="dp-dot orange">3d</span>
      <span class="dp-dot red">0–2d</span>
      <span class="dp-dot maroon">Overdue</span>
    </div>
  `;
}
const duePickerHtml=val=>{
  return`<div class="dp-wrap">
    <input type="hidden" id="pdue" name="due" value="${esc(val||'')}">
    <div class="dp-bar">
      <button type="button" id="dp-trig" class="dp-trig" onclick="toggleDatePicker()">
        <span class="dp-ic">${ic('cal',18)}</span>
        <span id="dp-lbl" class="dp-lbl${val?'':' empty'}">${esc(fmtDueLabel(val))}</span>
        <span id="dp-preview" ${val?'':'hidden'}>${val?due(val):''}</span>
        <span class="dp-arr">${ic('chev',17)}</span>
      </button>
      <button type="button" id="dp-clr" class="dp-x" aria-label="Clear due date" ${val?'':'hidden'} onclick="setDueDate('')">${ic('x',15)}</button>
    </div>
    <div id="dp-pop" class="dp-pop" hidden></div>
  </div>`;
};


let CSTEP=0;
const CSTEPS=[
  {n:1,t:'Kind & Subject',hint:'What kind of post & subject color'},
  {n:2,t:'Title & Notes',hint:'Keep it clear & helpful'},
  {n:3,t:'Due Date',hint:'Optional deadline'},
  {n:4,t:'Photos & Files',hint:'Attach handouts or pics'}
];
function setComposeStep(n){
  const clamped=Math.max(0,Math.min(CSTEPS.length-1,n));
  if(clamped>CSTEP&&CSTEP===1){
    const titleInp=$('#ptitle');
    if(titleInp&&!titleInp.value.trim()){
      titleInp.focus();
      toast('Add a title first.',1);
      return;
    }
  }
  CSTEP=clamped;
  sfx('tap');
  const form=$('.compose-modal');
  if(!form)return;
  form.querySelectorAll('.c-pane').forEach(p=>{
    const idx=+p.dataset.step;
    p.hidden=idx!==CSTEP;
  });
  form.querySelectorAll('.c-step-pill').forEach(b=>{
    const idx=+b.dataset.step;
    const isCur=idx===CSTEP;
    b.setAttribute('aria-selected',isCur?'true':'false');
    b.classList.toggle('on',isCur);
    b.classList.toggle('done',idx<CSTEP);
  });
  const prog=$('#c-prog-fill');
  if(prog)prog.style.width=((CSTEP+1)/CSTEPS.length*100)+'%';
  const meta=$('#c-step-meta');
  if(meta){
    const cur=CSTEPS[CSTEP];
    meta.innerHTML=`<span>${cur.n}/${CSTEPS.length} · ${esc(cur.t)}</span><small>${esc(cur.hint)}</small>`;
  }
  const backBtn=$('#c-back-btn');
  const nextBtn=$('#c-next-btn');
  const pubBtn=$('#c-pub-btn');
  const isLast=CSTEP===CSTEPS.length-1;
  if(backBtn)backBtn.hidden=CSTEP===0;
  if(nextBtn)nextBtn.hidden=isLast;
  if(pubBtn)pubBtn.hidden=!isLast;
  if(CSTEP===1){
    const ti=$('#ptitle');
    if(ti&&!ti.value.trim())requestAnimationFrame(()=>ti.focus());
  }
  syncComposePreview();
}
function syncComposePreview(){
  const form=$('.compose-modal');if(!form)return;
  const typ=form.querySelector('input[name="type"]')?.value||TYPES[0];
  const sub=form.querySelector('input[name="subject"]')?.value||SUBJECTS[0];
  const ttl=(form.querySelector('input[name="title"]')?.value||'').trim()||'Untitled post';
  const dueVal=form.querySelector('input[name="due"]')?.value||'';
  const col=sc(sub);
  const card=$('#cprev-card');
  if(card){
    card.style.setProperty('--c',col);
    const di=dueInfo(dueVal);
    card.classList.toggle('overdue',!!(di&&di.overdue));
    card.classList.toggle('pc-light',!(di&&di.overdue)&&isLightCol(col));
    const tEl=card.querySelector('.ptag');if(tEl){tEl.textContent=typ;tEl.style.setProperty('--tc',TC[typ]||TC[TYPES[0]])}
    const sEl=card.querySelector('.pc-sub');if(sEl)sEl.textContent=sub;
    const hEl=card.querySelector('h3');if(hEl)hEl.textContent=ttl;
    const fEl=card.querySelector('.pc-foot');
    if(fEl){
      const existingPost=editing?db.posts.find(x=>x.id==editing):null;
      const cCnt=existingPost?(existingPost.c||[]).length:0;
      fEl.innerHTML=`${due(dueVal)||'<span class="cprev-nodue">No due date</span>'}<span class="cs">${PEND.length?`<span class="cc">${ic('clip',14)}${PEND.length}</span>`:''}<span class="cc">${ic('msg',14)}${cCnt}</span></span>`;
    }
  }
}
const sheet=u=>{
 const p=editing&&db.posts.find(x=>x.id==editing);
 const sec=p?p.section:userSec(u);
 const baseSubs=[...mySubjects(u),'DGA'];const subs=p&&!baseSubs.includes(p.subject)?[...baseSubs,p.subject]:baseSubs;
 const initType=p?p.type:TYPES[0];
 const initSub=p?p.subject:(subs.includes(filt.subject)?filt.subject:subs[0]);
 const initTitle=p&&p.title||'';
 const initBody=p&&p.body||'';
 const initDue=p&&p.due||'';
 CSTEP=0;
 initDatePicker(initDue);
 const cur=CSTEPS[CSTEP];
 return`<div class="back c-back" onclick="if(event.target==this)closeSheet()"><form class="c-stage compose-modal" data-sec="${esc(sec)}" onsubmit="doPost(event)" oninput="syncComposePreview()" onkeydown="if(event.key==='Enter'&&event.target.tagName==='INPUT'){event.preventDefault();if(CSTEP<CSTEPS.length-1)setComposeStep(CSTEP+1)}">
 <div class="sheet compose-sheet">
  <div class="shead">
   <div>
    <span class="c-badge">Posting to ${esc(sec)}</span>
    <h3>${p?'Edit post':'Put something on the wall'}</h3>
   </div>
   <button type="button" class="iconbtn" aria-label="Close" onclick="closeSheet()">${ic('x',20)}</button>
  </div>

  <div class="c-prog"><i id="c-prog-fill" style="width:${100/CSTEPS.length}%"></i></div>
  <div class="c-stepper" role="tablist" aria-label="Post steps">
   ${CSTEPS.map((st,i)=>`<button type="button" role="tab" aria-selected="${i===CSTEP?'true':'false'}" data-step="${i}" class="c-step-pill ${i===CSTEP?'on':''}" onclick="setComposeStep(${i})"><span>${st.n}</span><b>${esc(st.t)}</b></button>`).join('')}
  </div>
  <div class="c-step-meta" id="c-step-meta"><span>${cur.n}/${CSTEPS.length} · ${esc(cur.t)}</span><small>${esc(cur.hint)}</small></div>

  <div class="cprev-wrap">
   <div class="cprev-stage">
    <article id="cprev-card" class="pc cprev-card${isLightCol(sc(initSub))?' pc-light':''}" style="--c:${sc(initSub)}">
     <div class="pc-top"><span class="ptag" style="--tc:${TC[initType]||TC[TYPES[0]]}">${esc(initType)}</span></div>
     <div class="pc-sub">${esc(initSub)}</div>
     <h3>${esc(initTitle||'Untitled post')}</h3>
     <div class="pc-foot">${due(initDue)||'<span class="cprev-nodue">No due date</span>'}<span class="cs">${PEND.length?`<span class="cc">${ic('clip',14)}${PEND.length}</span>`:''}<span class="cc">${ic('msg',14)}${p?(p.c||[]).length:0}</span></span></div>
    </article>
   </div>
  </div>

  <div class="c-pane" data-step="0">
   <div class="compose-card">
    <div class="row">
     <div><label>What kind?</label>${dd('type',TYPES.map(t=>({v:t,l:t,color:TC[t]})),initType,()=>syncComposePreview())}</div>
     <div><label>Subject</label>${dd('subject',subs.map(s=>({v:s,l:s,color:sc(s)})),initSub,()=>syncComposePreview())}</div>
    </div>
   </div>
  </div>

  <div class="c-pane" data-step="1" hidden>
   <div class="compose-card">
    <div class="field-top"><label for="ptitle">What's it about?</label><span class="char-cnt" id="tcnt">${initTitle.length}/100</span></div>
    <input id="ptitle" name="title" maxlength="100" placeholder="e.g. Chapter 2 worksheet or group check-in" value="${esc(initTitle)}" oninput="const c=$('#tcnt');if(c)c.textContent=this.value.length+'/100'">
    <label for="pbody">Extra notes</label>
    <textarea id="pbody" name="body" placeholder="Any reminders, links, or instructions classmates should know…">${esc(initBody)}</textarea>
   </div>
  </div>

  <div class="c-pane" data-step="2" hidden>
   <div class="compose-card">
    <div class="field-top"><label>When is it due?</label><span class="char-cnt">Cleared 5d after due</span></div>
    ${duePickerHtml(initDue)}
   </div>
  </div>

  <div class="c-pane" data-step="3" hidden>
   <div class="compose-card">
    ${attBlock()}
   </div>
  </div>
 </div>

 <div class="compose-float-bar">
  <button type="button" id="c-back-btn" class="c-pill-btn ghost" onclick="setComposeStep(CSTEP-1)" hidden>${ic('back',16)}<span>Back</span></button>
  <button type="button" id="c-next-btn" class="c-pill-btn primary" onclick="setComposeStep(CSTEP+1)"><span>Next</span>${ic('chevr',16)}</button>
  <button type="submit" id="c-pub-btn" class="c-pill-btn primary" hidden><span>${p?'Save':'Post it'}</span></button>
 </div>
</form></div>`};
const detailSheet=(p,u)=>{const cm=p.c||[],att=p.att||[],au=userById(p.uid);
 return`<div class="back" onclick="if(event.target==this)closeSheet()"><div class="sheet dsheet${isLightCol(sc(p.subject))?' pc-light':''}" style="--c:${sc(p.subject)}"><div class="dhead"><div class="dtop"><span class="ptag" style="--tc:${TC[p.type]}">${esc(p.type)}</span><span class="grow"></span>${canEdit(p,u)?`<button class="iconbtn glass" aria-label="Post options" onclick="postMenu(this,'${p.id}')">${ic('dots',20)}</button>`:''}<button class="iconbtn glass" aria-label="Close" onclick="closeSheet()">${ic('x',20)}</button></div><h2>${esc(p.title)}</h2><p>${esc(p.subject)}</p><div class="dby">${au?av(au):''}<span><b>${esc(p.by)}</b><small>${ago(p.t)}</small></span></div></div>
 <div class="dbody"><div class="dinfo"><div class="itile"><small>Published</small><b>${fdt(p.t)}</b></div>${p.edited?`<div class="itile"><small>Edited</small><b>${fdt(p.edited)}</b></div>`:''}<div class="itile"><small>Due</small><b>${p.due?new Date(p.due+'T00:00').toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'}):'No due date'}</b>${due(p.due)}</div></div>
 ${p.body?`<div class="body">${esc(p.body)}</div>`:''}${att.length?`<h4>Attachments <em>${att.length}</em></h4>${foldersHtml(att,false,p.id)}`:''}
 <h4>Comments <em>${cm.length}</em></h4>${cm.length?cm.map(c=>{const cu=userById(c.uid);return`<div class="cmt ${c.uid==u.id?'mine':''}">${cu?av(cu):`<div class="av"><div class="avatar">?</div></div>`}<div class="cb"><div class="ch"><b>${esc(c.by)}</b>${c.t?`<small title="${fdt(c.t)}">${ago(c.t)}</small>`:''}${u.role=='admin'||u.id==c.uid?`<button class="link plain" aria-label="Delete comment" data-p="${p.id}" data-c="${c.id}" onclick="delCm(this.dataset.p,this.dataset.c)">${ic('x',14)}</button>`:''}</div><p>${esc(c.text)}</p></div></div>`}).join(''):`<p class="note cempty">No comments yet. Start the conversation.</p>`}</div>
 <form class="cmbar" onsubmit="doCm(event,'${p.id}')"><input name="text" placeholder="Write a comment…" required maxlength="300" autocomplete="off"><button class="send" aria-label="Send comment">${ic('send',18)}</button></form></div></div>`};
function renderSheet(u){const slot=$('#sheetslot');if(!slot)return;let key='',h='';
 if(composing){key='c'+(editing||'');if(slot.dataset.k==key)return;h=sheet(u)}
 else if(detail){const p=db.posts.find(x=>x.id==detail);if(p&&(canSwitchSec(u)||p.section===u.section)){key='d'+detail;h=detailSheet(p,u)}else detail=null}
 const keep=key&&slot.dataset.k==key,old=$('.sheet'),st=old?old.scrollTop:0;slot.dataset.k=key;slot.innerHTML=h;
 if(keep&&slot.firstChild)slot.firstChild.classList.add('still');const n=$('.sheet');if(n&&keep)n.scrollTop=sheetBottom?n.scrollHeight:st;sheetBottom=false;
 document.body.classList.toggle('lock',!!key)}

/* ---------- Wall ---------- */
const canSwitchSec=u=>['admin','teacher','adviser'].includes(u.role)||!u.section;
const userSec=u=>canSwitchSec(u)?(filt.section||u.section||sections()[0]):u.section;
const wFiltCount=u=>{const defSec=u.section||sections()[0];return(filt.type?1:0)+(filt.subject?1:0)+((canSwitchSec(u)&&filt.section&&filt.section!==defSec)?1:0)};
const hasFilt=u=>wFiltCount(u)>0;
const resetFilt=u=>{filt={type:'',subject:'',section:u.section||sections()[0]};render()};
const togWFilt=()=>{wFiltOpen=!wFiltOpen;const d=$('#wfb');if(d){d.classList.toggle('open',wFiltOpen);$('#wfbtn')?.classList.toggle('on',wFiltOpen||hasFilt(U()))}else render()};
function wall(){const u=U(),multi=canSwitchSec(u),sec=userSec(u),cnt=wFiltCount(u);
 const ps=db.posts.filter(p=>p.section==sec&&(!filt.type||p.type==filt.type)&&(!filt.subject||p.subject==filt.subject)).sort((a,b)=>b.t-a.t);
 const top=`<div class="rise">
   <div class="between" style="margin-bottom:.55rem;gap:.5rem">
     <p class="note hi" style="margin:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Hi, ${esc(u.first)} · ${roleLabel(u)} · ${esc(sec)}</p>
     <button type="button" id="wfbtn" class="fbtn ${(wFiltOpen||cnt)?'on':''}" onclick="togWFilt()" aria-expanded="${wFiltOpen}">${ic('filter',16)}<span>Filter</span>${cnt?`<em>${cnt}</em>`:''}</button>
   </div>
   <div class="fdrawer ${wFiltOpen?'open':''}" id="wfb"><div class="fdrawer-in"><div class="fbar">
     ${multi?dd('sec',sections().map(s=>({v:s,l:'Section: '+s})),sec,v=>{filt.section=v;render()}):''}
     ${dd('sub',[{v:'',l:'All subjects'},...POST_SUBJECTS.map(s=>({v:s,l:s,color:sc(s)}))],filt.subject,v=>{filt.subject=v;render()})}
     ${dd('typ',[{v:'',l:'All types'},...TYPES.map(t=>({v:t,l:t,color:TC[t]}))],filt.type,v=>{filt.type=v;render()})}
     ${cnt?`<button type="button" class="fclr" onclick="resetFilt(U())">${ic('x',14)}<span>Clear</span></button>`:''}
   </div></div></div>
   <p class="note" style="margin:.45rem 0 .2rem">${ps.length} ${ps.length===1?'post':'posts'} in ${esc(sec)}</p>
 </div>`;
 return shell('',top+(ps.length?`<div class="grid">${ps.map(p=>card(p,u)).join('')}</div>`:`<div class="empty rise"><div class="e-ic">${ic('wall',30)}</div><b>Nothing here yet</b><span>${hasFilt(u)?'Try clearing your filters.':canPost(u)?'Tap the + button to add the first post.':'Check back soon.'}</span></div>`))}
const card=(p,u)=>{const di=dueInfo(p.due),od=di&&di.overdue,col=sc(p.subject),lt=!od&&isLightCol(col);return`<article class="pc rise${od?' overdue':''}${lt?' pc-light':''}" style="--c:${col}" tabindex="0" role="button" onclick="openPost('${p.id}')" onkeydown="if(event.key=='Enter')openPost('${p.id}')"><div class="pc-top"><span class="ptag" style="--tc:${TC[p.type]}">${esc(p.type)}</span>${canEdit(p,u)?`<button class="dots" aria-label="Post options" onclick="event.stopPropagation();postMenu(this,'${p.id}')">${ic('dots',18)}</button>`:''}</div><div class="pc-sub">${esc(p.subject)}</div><h3>${esc(p.title)}</h3><div class="pc-foot">${due(p.due)}<span class="cs">${(p.att||[]).length?`<span class="cc">${ic('clip',14)}${p.att.length}</span>`:''}<span class="cc">${ic('msg',14)}${(p.c||[]).length}</span></span></div></article>`};

/* ---------- Attachments (files live in Supabase Storage, loaded only when opened) ---------- */
let PEND=[];const FC={},MAXF=10*1024*1024,MAXN=8;
const kb=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const ago=t=>{if(!t)return'';const s=(Date.now()-t)/1e3;return s<60?'just now':s<3600?Math.floor(s/60)+'m ago':s<86400?Math.floor(s/3600)+'h ago':s<604800?Math.floor(s/86400)+'d ago':new Date(t).toLocaleDateString()};
const fdt=t=>new Date(t).toLocaleString([],{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
const ext=n=>(n.includes('.')?n.split('.').pop():'FILE').slice(0,4).toUpperCase();
const readURL=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('Could not read '+f.name));r.readAsDataURL(f)});
const loadImg=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('That image could not be opened'));i.src=src});
async function shrink(src,max,q){const i=await loadImg(src),k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*k));c.height=Math.max(1,Math.round(i.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)}
async function prep(f){const raw=await readURL(f);
 if(f.type.startsWith('image/')&&!/svg|gif/.test(f.type)){const full=await shrink(raw,1400,.76),th=await shrink(raw,150,.55);return{id:uid(),name:f.name.replace(/\.\w+$/,'')+'.jpg',type:'image/jpeg',size:Math.round(full.length*.75),k:'photo',th,data:full}}
 if(f.size>MAXF)throw new Error(f.name+' is over '+kb(MAXF)+'. Use a smaller file.');
 return{id:uid(),name:f.name,type:f.type||'application/octet-stream',size:f.size,k:'file',data:raw}}
async function addFiles(l){
 const fs=[...l].filter(Boolean);
 if(!fs.length)return;
 const slots=MAXN-PEND.length;
 if(slots<=0){toast('Up to '+MAXN+' photos and files per post.',1);return}
 const batch=fs.slice(0,slots);
 if(fs.length>slots)toast('Only '+slots+' more item'+(slots===1?'':'s')+' allowed (max '+MAXN+').',1);
 const results=await Promise.all(batch.map(async f=>{
  try{return{ok:true,item:await prep(f)}}
  catch(e){return{ok:false,err:e.message}}
 }));
 for(const r of results){
  if(r.ok)PEND.push(r.item);
  else toast(r.err,1);
 }
 drawFolders();
}
const rmAtt=id=>{PEND=PEND.filter(a=>a.id!=id);drawFolders()};
const drawFolders=()=>{const f=$('#fold');if(f)f.innerHTML=foldersHtml(PEND,true);const ac=$('#acnt');if(ac)ac.textContent=PEND.length+'/'+MAXN;syncComposePreview()};
const foldersHtml=(L,edit,pid)=>{const ph=L.filter(a=>a.k=='photo'),fl=L.filter(a=>a.k!='photo');
 const rm=a=>edit?`<button type="button" class="xbtn" aria-label="Remove" onclick="event.stopPropagation();rmAtt('${a.id}')">${ic('x',14)}</button>`:'';
 const head=(i,c,t,n)=>`<div class="fh"><span class="ftile" style="--t:${c}">${ic(i,18)}</span><b>${t}</b><em>${n}</em></div>`;
 const A=(edit||ph.length)?`<div class="fold">${head('image','#e03a6f','Photos',ph.length)}${ph.length?`<div class="pgrid">${ph.map(a=>`<div class="ph" ${edit?'':`role="button" onclick="viewPhoto('${pid}','${a.id}')"`}><img src="${a.th}" alt="${esc(a.name)}">${rm(a)}</div>`).join('')}</div>`:`<p class="note fe">Added photos show up here</p>`}</div>`:'';
 const B=(edit||fl.length)?`<div class="fold">${head('clip','#3b5bdb','Files',fl.length)}${fl.length?`<div class="flist">${fl.map(a=>`<div class="fi" ${edit?'':`role="button" onclick="getFile('${pid}','${a.id}')"`}><span class="fx">${esc(ext(a.name))}</span><span class="fn"><b>${esc(a.name)}</b><small>${kb(a.size)}</small></span>${edit?rm(a):ic('download',18)}</div>`).join('')}</div>`:`<p class="note fe">Added files show up here</p>`}</div>`:'';
 return A+B};
const attBlock=()=>`<div class="field-top"><label for="fpick">Pics or files</label><span class="char-cnt" id="acnt">${PEND.length}/${MAXN}</span></div><input type="file" id="fpick" accept="image/*,*/*" multiple style="display:none" onchange="addFiles(this.files);this.value=''"><div class="drop" role="button" tabindex="0" onclick="const inp=$('#fpick');if(inp){inp.value='';inp.click()}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();const inp=$('#fpick');if(inp){inp.value='';inp.click()}}" ondragover="event.preventDefault();this.classList.add('over')" ondragleave="this.classList.remove('over')" ondrop="event.preventDefault();this.classList.remove('over');addFiles(event.dataTransfer.files)">${ic('upload',26)}<b>Pick photos or files</b><small>Select a few items or drag them here (up to ${MAXN}).</small></div><div id="fold">${foldersHtml(PEND,true)}</div>`;
const attKey=a=>'sb/'+(a.fn||'');
const objPath=p=>p.split('/').map(encodeURIComponent).join('/');
async function fetchAtt(a){const key=attKey(a);if(FC[key])return FC[key];if(!a.fn)throw new Error('That file could not be found.');
 let r;try{r=await fetch(sbCfg().url+'/storage/v1/object/public/'+BUCKET+'/'+objPath(a.fn))}catch{throw new Error('Could not reach Supabase.')}
 if(!r.ok)throw new Error('That file could not be found.');return FC[key]=await readURL(await r.blob())}
const safeName=n=>String(n).replace(/[^\w.\-]+/g,'_').slice(0,60)||'file';
const rmObjects=async paths=>{if(paths&&paths.length)try{await sb('/storage/v1/object/'+BUCKET,{method:'DELETE',body:JSON.stringify({prefixes:paths})})}catch{}};
async function putAtts(list){if(!list.length)return null;const map={},done=[];
 try{for(const a of list){const fn='files/'+a.id+'_'+safeName(a.name),blob=await(await fetch(a.data)).blob();
   await sb('/storage/v1/object/'+BUCKET+'/'+objPath(fn),{method:'POST',headers:{'Content-Type':a.type||'application/octet-stream','x-upsert':'false'},body:blob});map[a.id]=fn;done.push(fn)}}
 catch(e){await rmObjects(done);throw e}
 return{gid:'sb',map,done}}
/* removes a file from storage once no post uses it any more */
function dropAtts(list){const alive=new Set();(db&&db.posts||[]).forEach(p=>(p.att||[]).forEach(x=>x.fn&&alive.add(x.fn)));
 rmObjects((list||[]).filter(a=>a&&a.fn&&!alive.has(a.fn)).map(a=>a.fn));(list||[]).forEach(a=>{if(a)delete FC[attKey(a)]})}
const saveData=(d,n)=>{const l=document.createElement('a');l.href=d;l.download=n;document.body.appendChild(l);l.click();l.remove()};
const attOf=(pid,aid)=>{const p=db.posts.find(x=>x.id==pid);return p&&(p.att||[]).find(x=>x.id==aid)};
async function getFile(pid,aid){const a=attOf(pid,aid);if(!a)return;try{toast('Preparing '+a.name+'…');saveData(await fetchAtt(a),a.name)}catch(e){toast(e.message,1)}}
async function viewPhoto(pid,aid){const a=attOf(pid,aid);if(!a)return;const m=$('#modal');
 m.innerHTML=`<div class="back mid lb" onclick="if(event.target==this)this.parentNode.innerHTML=''"><div class="lbox"><img src="${a.th}" alt=""><div class="lbs"><div class="spin"></div></div><div class="lbar"><span>${esc(a.name)}</span><button class="iconbtn glass" id="lbd" aria-label="Save photo">${ic('download',20)}</button><button class="iconbtn glass" aria-label="Close" onclick="$('#modal').innerHTML=''">${ic('x',20)}</button></div></div></div>`;
 try{const d=await fetchAtt(a),im=m.querySelector('img');if(im){im.src=d;m.querySelector('.lbs').remove();const lb=$('#lbd');if(lb)lb.onclick=()=>saveData(d,a.name)}}catch(e){toast(e.message,1)}}

/* ---------- Members ---------- */
let rf='all',at='over',aq='',ar='all';
const rgrp=x=>x.role=='admin'?'admin':['teacher','adviser'].includes(x.role)?'teacher':'student';
const RG=[['all','Everyone'],['student','Students'],['teacher','Teachers'],['admin','Admins']];
const SCOL={online:'#2f9e44',idle:'#f59f00',dnd:'#e03131',offline:'#868e96'};
const mFiltCount=()=>(mf!='all'?1:0)+(rf!='all'?1:0)+(sf!='all'?1:0);
const resetMFilt=()=>{mf='all';rf='all';sf='all';render()};
const togMFilt=()=>{mFiltOpen=!mFiltOpen;const d=$('#mfb');if(d){d.classList.toggle('open',mFiltOpen);$('#mfbtn')?.classList.toggle('on',mFiltOpen||mFiltCount()>0)}else render()};
const myStatus=btn=>openMenu(btn,[['auto','Online','online'],['idle','Idle','idle'],['dnd','Do not disturb','dnd'],['offline','Offline','offline']].map(([k,l,s])=>({l,color:SCOL[s],sel:(cfg.status||'auto')==k,fn:()=>setStatus(k)})),{w:240});
function members(){const keys=['online','idle','dnd','offline'],byName=(a,b)=>name(a.x).localeCompare(name(b.x)),cnt=mFiltCount();
 const base=db.users.filter(x=>(rf=='all'||rgrp(x)==rf)&&(sf=='all'||x.section==sf)).map(x=>({x,s:stOf(x.id)})),scnt=k=>k=='all'?base.length:base.filter(a=>a.s==k).length;
 const list=(mf=='all'?base:base.filter(a=>a.s==mf)).sort((a,b)=>keys.indexOf(a.s)-keys.indexOf(b.s)||byName(a,b)),st=stOf(me);
 const row=({x,s})=>`<div class="user">${av(x,s)}<div class="ub"><b>${esc(name(x))}</b><div class="mmeta"><span class="rtag">${roleLabel(x)}</span></div><div class="note">${esc([x.section,(x.subjects||[]).join(', ')].filter(Boolean).join(' · ')||(s=='offline'&&pres[x.id]?'Last seen '+ago(pres[x.id].t):''))}</div></div><span class="sl ${s}">${STAT_SHORT[s]}</span></div>`;
 return shell('Members',`<div class="rise"><button class="ystat" onclick="myStatus(this)"><i class="dot s ${st}"></i><span class="grow"><small>Your status</small><b>${STAT[st]}</b></span>${ic('chev',18)}</button>
 <div class="between" style="margin-bottom:.5rem;gap:.5rem">
   <p class="note" style="margin:0">${list.length} ${list.length===1?'member':'members'}${sf!='all'?' in '+esc(sf):''}</p>
   <button type="button" id="mfbtn" class="fbtn ${(mFiltOpen||cnt)?'on':''}" onclick="togMFilt()" aria-expanded="${mFiltOpen}">${ic('filter',16)}<span>Filter</span>${cnt?`<em>${cnt}</em>`:''}</button>
 </div>
 <div class="fdrawer ${mFiltOpen?'open':''}" id="mfb"><div class="fdrawer-in"><div class="fbar">
   ${dd('msec',[{v:'all',l:'All sections'},...sections().map(s=>({v:s,l:'Section: '+s}))],sf,v=>{sf=v;render()})}
   ${dd('mstat',[{v:'all',l:'All statuses ('+scnt('all')+')'},...keys.map(k=>({v:k,l:STAT_SHORT[k]+' ('+scnt(k)+')',color:SCOL[k]}))],mf,v=>{mf=v;render()})}
   ${dd('mrole',RG.map(([k,l])=>({v:k,l})),rf,v=>{rf=v;render()})}
   ${cnt?`<button type="button" class="fclr" onclick="resetMFilt()">${ic('x',14)}<span>Clear</span></button>`:''}
 </div></div></div></div>
 ${list.length?`<div class="card rise">${list.map(row).join('')}</div>`:`<div class="empty rise"><b>No one here</b><span>Nobody matches these filters right now.</span></div>`}`)}

/* ---------- Profile / settings / about / admin ---------- */
let AV_DRAFT=null,PROF_TAB='overview';
function openAvatarStudio(){
  const u=U(),cur=u.av||defaultAbsFor(u);
  const mode=cur.mode=='pre'?'pre':'init';
  AV_DRAFT={
    mode,
    bg:typeof cur.bg=='number'?cur.bg:defaultAbsFor(u).bg,
    pre:cur.pre||'prism'
  };
  sfx('pop');
  renderAvatarStudio();
}
function closeAvatarStudio(){
  const m=$('#modal');if(m)m.innerHTML='';
  document.body.classList.remove('lock');
  AV_DRAFT=null;
}
function setAvDraft(k,v){
  if(!AV_DRAFT)return;
  AV_DRAFT[k]=v;
  sfx('tap');
  renderAvatarStudio();
}
function saveAvatarStudio(){
  if(!AV_DRAFT)return;
  const snap={mode:AV_DRAFT.mode=='pre'?'pre':'init',bg:AV_DRAFT.bg,pre:AV_DRAFT.pre},id=me;
  closeAvatarStudio();
  mutate(d=>{const u=d.users.find(x=>x.id==id);if(u)u.av=snap},'Avatar saved');
}
function renderAvatarStudio(){
  const u=U(),m=$('#modal');if(!u||!m||!AV_DRAFT)return;
  const isAdm=u.role==='admin';
  const prevUser={...u,av:AV_DRAFT};
  const bgs=AV_BG.map((item,i)=>({item,i}));
  const presets=AV_PRE;
  const bgRow=`<label style="margin-top:.7rem">Gradient</label><div class="av-bgs">${bgs.map(({item:[n,g,adm],i})=>`<button type="button" class="av-bg ${AV_DRAFT.bg===i?'on':''}${adm?' adm-bg':''}" style="background:${g}" title="${n}" aria-label="${n}" onclick="setAvDraft('bg',${i})">${AV_DRAFT.bg===i?ic('check',15):''}</button>`).join('')}</div>`;
  const body=AV_DRAFT.mode=='pre'
    ?`${bgRow}<label>Art presets</label><div class="av-pregrid">${presets.map(([k,lbl,col,svg,adm])=>`<button type="button" class="av-pre ${AV_DRAFT.pre===k?'on':''}${adm?' adm-pre':''}" onclick="setAvDraft('pre','${k}')"><span class="av-pre-ic" style="background:${AV_BG[AV_DRAFT.bg]?.[1]||col}"><svg viewBox="0 0 100 100" width="44" height="44">${svg}</svg></span><small>${lbl}</small></button>`).join('')}</div>`
    :`${bgRow}<p class="note" style="margin-top:.75rem">Clean initials (${esc((u.first[0]||'')+(u.last[0]||''))}) over a soft gradient.</p>`;
  document.body.classList.add('lock');
  const existingShell=m.querySelector('.av-sheet');
  if(existingShell){
    const prevSlot=m.querySelector('#av-prev-slot');
    const bodySlot=m.querySelector('#av-body-slot');
    if(prevSlot)prevSlot.innerHTML=av(prevUser,stOf(u.id),1);
    if(bodySlot)bodySlot.innerHTML=body;
    m.querySelectorAll('.av-modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===AV_DRAFT.mode));
    return;
  }
  m.innerHTML=`<div class="back" onclick="if(event.target==this)closeAvatarStudio()"><div class="sheet av-sheet">
    <div class="shead"><h3>Avatar style</h3><button type="button" class="iconbtn" aria-label="Close" onclick="closeAvatarStudio()">${ic('x',20)}</button></div>
    <div class="av-preview" id="av-prev-slot">${av(prevUser,stOf(u.id),1)}</div>
    <div class="seg two av-modes" style="margin:.6rem 0">
      <button type="button" data-m="init" class="${AV_DRAFT.mode=='init'?'on':''}" onclick="setAvDraft('mode','init')">Monogram</button>
      <button type="button" data-m="pre" class="${AV_DRAFT.mode=='pre'?'on':''}" onclick="setAvDraft('mode','pre')">Art Presets</button>
    </div>
    <div id="av-body-slot">${body}</div>
    <div class="row" style="margin-top:1.1rem">
      <button type="button" class="btn ghost" onclick="closeAvatarStudio()">Cancel</button>
      <button type="button" class="btn" onclick="saveAvatarStudio()">Apply</button>
    </div>
  </div></div>`;
}
const copyId=id=>{try{navigator.clipboard.writeText(id).then(()=>toast('ID copied'),()=>toast('Could not copy',1))}catch{toast('Could not copy',1)}};
function setProfTab(t){
  if(PROF_TAB===t)return;
  PROF_TAB=t;
  fresh=false;
  render();
}
function profile(){
  const u=U(),st=stOf(u.id),isAdm=u.role==='admin';
  const rawAv=u.av||defaultAbsFor(u);
  const bannerBg=AV_BG[typeof rawAv.bg=='number'?rawAv.bg:0]?.[1]||AV_BG[0][1];
  const myPosts=db.posts.filter(p=>p.uid==u.id).sort((a,b)=>b.t-a.t);
  const myCommentsList=[];
  db.posts.forEach(p=>(p.c||[]).forEach(c=>{if(c.uid==u.id)myCommentsList.push({c,p})}));
  myCommentsList.sort((a,b)=>(b.c.t||0)-(a.c.t||0));
  const joined=u.t?new Date(u.t).toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'}):'Member';

  let tabBody='';
  if(PROF_TAB=='activity'){
    const items=[
      ...myPosts.slice(0,5).map(p=>`<div class="p-act" role="button" tabindex="0" onclick="openPost('${p.id}')"><i class="dotc" style="--c:${TC[p.type]}"></i><div class="ub"><b>${esc(p.title)}</b><small>${esc(p.type)} · ${esc(p.subject)} · ${ago(p.t)}</small></div>${ic('chevr',16)}</div>`),
      ...myCommentsList.slice(0,5).map(({c,p})=>`<div class="p-act" role="button" tabindex="0" onclick="openPost('${p.id}')"><span class="p-act-ic">${ic('msg',15)}</span><div class="ub"><b>“${esc(c.text)}”</b><small>On ${esc(p.title)} · ${c.t?ago(c.t):''}</small></div>${ic('chevr',16)}</div>`)
    ];
    tabBody=`<div class="card rise">
      <h3 style="margin-bottom:.35rem">Recent activity</h3>
      ${items.length?items.join(''):`<div class="empty" style="margin:.6rem 0;padding:1.5rem 1rem"><b>Nothing yet</b><span>Posts and comments you make will show up here.</span></div>`}
    </div>`;
  }else if(PROF_TAB=='edit'){
    tabBody=`<form class="card rise" onsubmit="doProfile(event)">
      <h3>Edit profile</h3>
      <div class="row">
        <div><label>First name</label><input name="first" value="${esc(u.first)}" required maxlength="30"></div>
        <div><label>Last name</label><input name="last" value="${esc(u.last)}" required maxlength="30"></div>
        <div style="flex:.48"><label>M.I.</label><input name="mi" maxlength="2" value="${esc(u.mi)}"></div>
      </div>
      <label>Bio</label>
      <input name="bio" maxlength="80" placeholder="A short line about you…" value="${esc(u.bio||'')}">
      <button class="btn full" style="margin-top:1.1rem">Save changes</button>
    </form>`;
  }else{
    tabBody=`<div class="card rise">
      <div class="between"><h3 style="margin:0">Status</h3><span class="sl ${st}">${STAT[st]}</span></div>
      <p class="note" style="margin:.3rem 0 .65rem">Automatically shifts to Idle when away.</p>
      ${statusSeg()}
    </div>
    <div class="card rise">
      <div class="p-meta-list">
        <div class="p-mrow"><span>ID</span><b><button type="button" class="p-copy" onclick="copyId('${esc(u.id)}')">${esc(u.id)} ${ic('copy',14)}</button></b></div>
        <div class="p-mrow"><span>Role</span><b>${roleLabel(u)}</b></div>
        ${u.section?`<div class="p-mrow"><span>Section</span><b>${esc(u.section)}</b></div>`:''}
        <div class="p-mrow"><span>Joined</span><b>${joined}</b></div>
      </div>
      ${isAdm?`<button type="button" class="btn ghost full" style="margin-top:.9rem" onclick="go('admin')">${ic('shield',16)} Open Admin Panel</button>`:''}
    </div>`;
  }

  return shell('Profile',`
  <div class="card p-hero ${isAdm?'adm-hero':''} rise">
    <div class="p-banner ${isAdm?'adm-banner':''}" style="background:${bannerBg}">
      <button type="button" class="p-studio-btn" onclick="openAvatarStudio()">${ic('palette',15)}<span>Avatar</span></button>
    </div>
    <div class="p-hero-body">
      <div class="av-hero-wrap" role="button" tabindex="0" onclick="openAvatarStudio()" onkeydown="if(event.key=='Enter')openAvatarStudio()" aria-label="Change avatar">
        ${av(u,st,1)}
        <span class="av-edit-badge">${ic('palette',14)}</span>
      </div>
      <h3>${esc(name(u))}</h3>
      <div class="p-badges">
        <span class="p-badge ${isAdm?'crown':'acc'}">${isAdm?ic('shield',13):''} ${roleLabel(u)}</span>
        ${u.section?`<span class="p-badge">${esc(u.section)}</span>`:''}
      </div>
      ${u.bio?`<p class="p-bio">${esc(u.bio)}</p>`:''}
      <div class="stats mini p-kpis">
        <div><b>${myPosts.length}</b><span>Posts</span></div>
        <div><b>${myCommentsList.length}</b><span>Comments</span></div>
        <div><b>${isAdm?sections().length:(u.subjects&&u.subjects.length?u.subjects.length:(u.section||'DGA'))}</b><span>${isAdm?'Sections':(u.subjects&&u.subjects.length?'Subjects':'Section')}</span></div>
      </div>
    </div>
  </div>
  <div class="seg rise p-tabs" style="margin:.2rem 0 .6rem">
    <button type="button" class="${PROF_TAB=='overview'?'on':''}" onclick="setProfTab('overview')">Overview</button>
    <button type="button" class="${PROF_TAB=='activity'?'on':''}" onclick="setProfTab('activity')">Activity</button>
    <button type="button" class="${PROF_TAB=='edit'?'on':''}" onclick="setProfTab('edit')">Edit</button>
  </div>
  <div id="p-tab-body" class="p-tab-body">${tabBody}</div>
  <button class="btn danger full rise" style="margin-top:.5rem" onclick="logout()">${ic('logout',18)} Log out</button>`);
}
const tile=(i,c)=>`<span class="tile" style="--t:${c}">${ic(i,20)}</span>`;
function settings(){const u=U(),mo=cfg.mode||'auto',ac=cfg.acc||ACC[0][1],so=cfg.sfx!==false,vol=cfg.vol??60;
 return shell('Settings',`<button class="group me rise" onclick="go('profile')">${av(u,stOf(u.id),0)}<span class="grow"><b>${esc(name(u))}</b><small>${ROLES[u.role]}</small></span>${ic('chevr',18)}</button>
 <p class="gl">Appearance</p><div class="group pad rise"><div class="themes">${[['light','Light'],['dark','Dark'],['auto','Auto']].map(([k,l])=>`<button class="tt ${mo==k?'on':''}" onclick="pref('mode','${k}',this)"><i class="pv ${k}"></i>${l}</button>`).join('')}</div><p class="note" style="margin:1rem 0 .6rem">Accent color</p><div class="swatches">${ACC.map(([n,h])=>`<button class="sw ${ac==h?'on':''}" style="--c:${h}" aria-label="${n}" onclick="pref('acc','${h}',this)">${ic('check',16)}</button>`).join('')}</div></div>
 <p class="gl">Sound</p><div class="group rise"><div class="item">${tile('sound','#e8590c')}<span class="grow"><b>Sound effects</b><small>Taps, pops and confirmations</small></span><button class="switch ${so?'on':''}" role="switch" aria-checked="${so}" aria-label="Sound effects" onclick="togSfx(this)"><i></i></button></div><div class="item col"><div class="between"><b>Volume</b><small id="vl">${vol}%</small></div><input class="rng" type="range" min="0" max="100" value="${vol}" style="--v:${vol}%" oninput="vol(this)" onchange="sfx('ok')" aria-label="Volume"></div></div>
 <p class="gl">Storage</p><div class="group rise"><div class="item">${tile('link','#2f9e44')}<span class="grow"><b>Supabase connected</b><small>Your class data and files are saved in your Supabase project</small></span><i class="dot s online"></i></div><button class="item btnrow" onclick="go('connect')">${tile('key','#3b5bdb')}<span class="grow"><b>Change project</b></span>${ic('chevr',18)}</button></div>
 <p class="gl">More</p><div class="group rise"><button class="item btnrow" onclick="go('about')">${tile('info','#0c8599')}<span class="grow"><b>About DGA Wall</b></span>${ic('chevr',18)}</button>${u.role=='admin'?`<button class="item btnrow" onclick="go('admin')">${tile('shield','#862e9c')}<span class="grow"><b>Admin panel</b></span>${ic('chevr',18)}</button>`:''}</div>`)}
const about=()=>shell('About',`<button class="link goback" onclick="go('settings')">${ic('back',16)} Settings</button><div class="card rise"><h3>DGA Wall</h3><p>A calm, shared space built for our class so deadlines, reminders, and updates stay easy to find instead of getting buried in long chats.</p><p><b>Students</b> can check upcoming tasks, open attachments, and join discussions. <b>Class officers</b> keep everyone aligned with timely updates. <b>Teachers</b> share lessons and guidance for their subjects, while <b>Admins</b> look after sections, roles, and overall wall setup.</p><p class="note">Everything stays synced through a Supabase project so your class space stays organized and accessible.</p></div>`);
const aList=()=>db.users.filter(x=>(ar=='all'||rgrp(x)==ar)&&(!aq||(name(x)+' '+x.id).toLowerCase().includes(aq.toLowerCase()))).sort((a,b)=>name(a).localeCompare(name(b))).map(x=>`<div class="user">${av(x,stOf(x.id))}<div class="ub"><b>${esc(name(x))}</b><div class="note">${esc(x.id)}${x.section?' · '+esc(x.section):''}</div></div><div class="rolebox">${dd('role',Object.entries(ROLES).map(([k,v])=>({v:k,l:v})),x.role,v=>setRole(x.id,v))}</div><button class="iconbtn" aria-label="More" data-id="${esc(x.id)}" onclick="userMenu(this)">${ic('dots',18)}</button></div>`).join('')||`<p class="note">No matches.</p>`;
const drawAList=()=>{const l=$('#alist');if(l)l.innerHTML=aList()};
function adminTab(){
 if(at=='mem')return`<div class="srch rise">${ic('search',18)}<input placeholder="Search name or ID" value="${esc(aq)}" oninput="aq=this.value;drawAList()"></div><div class="chips rise" style="margin-top:.6rem">${RG.map(([k,l])=>`<button class="chip ${ar==k?'on':''}" style="--c:var(--acc)" onclick="ar='${k}';render()">${l}</button>`).join('')}</div><div class="card rise" id="alist">${aList()}</div>`;
 if(at=='posts'){const ps=[...db.posts].sort((a,b)=>b.t-a.t);return ps.length?`<div class="card rise">${ps.map(p=>`<div class="arow"><i class="dotc" style="--c:${TC[p.type]}"></i><div class="ub"><b>${esc(p.title)}</b><small>${esc(p.subject)} · ${esc(p.section)} · ${esc(p.by)} · ${ago(p.t)}${(p.att||[]).length?' · '+p.att.length+' files':''}</small></div><button class="iconbtn" aria-label="Open post" onclick="openPost('${p.id}')">${ic('eye',18)}</button><button class="iconbtn" aria-label="Delete post" onclick="delPost('${p.id}')">${ic('trash',18)}</button></div>`).join('')}</div>`:`<div class="empty rise"><b>No posts yet</b></div>`}
 if(at=='setup')return`<div class="card rise"><h3>Sections</h3>${sections().map(s=>{const pn=db.posts.filter(p=>p.section==s).length,un=db.users.filter(x=>x.section==s).length;return`<div class="arow"><i class="dotc" style="--c:var(--acc)"></i><div class="ub"><b>${esc(s)}</b><small>${un} students · ${pn} posts</small></div>${!pn&&!un&&sections().length>1?`<button class="iconbtn" aria-label="Remove section" data-s="${esc(s)}" onclick="delSection(this.dataset.s)">${ic('trash',18)}</button>`:''}</div>`}).join('')}<form class="row" onsubmit="addSection(event)" style="margin-top:.8rem"><input name="s" placeholder="New section name" required maxlength="30"><button class="btn sm" style="flex:0">Add</button></form></div><div class="card rise"><h3>Share the wall</h3><p class="note">Classmates paste the same Project URL and anon key on the Connect page, or you can put them in SUPA at the top of app.js so nobody has to.</p><div class="code">${esc(sbCfg().url)}</div></div><div class="card rise"><h3>Admin access</h3><p class="note">New admins must enter the secret passkey when they sign up. Change anyone's role in the Members tab.</p></div>`;
 const on=db.users.filter(x=>stOf(x.id)!='offline').length,cmn=db.posts.reduce((n,p)=>n+(p.c||[]).length,0),fl=db.posts.reduce((n,p)=>n+(p.att||[]).length,0);
 const bySub=POST_SUBJECTS.map(s=>[s,db.posts.filter(p=>p.subject==s).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]),mx=Math.max(1,...bySub.map(x=>x[1]));
 const rc={student:0,teacher:0,admin:0},RC={student:'#3b5bdb',teacher:'#2f9e44',admin:'#862e9c'},RN={student:'Students',teacher:'Teachers',admin:'Admins'};db.users.forEach(x=>rc[rgrp(x)]++);
 const recent=[...db.posts].sort((a,b)=>b.t-a.t).slice(0,3);
 return`<div class="stats four rise">${[['Members',db.users.length],['Online',on],['Posts',db.posts.length],['Comments',cmn]].map(([l,n])=>`<div><b>${n}</b>${l}</div>`).join('')}</div>
 <div class="card rise"><div class="between"><h3>People &amp; roles</h3><span class="note">${sections().length} ${sections().length===1?'section':'sections'} · ${fl} files</span></div><div class="stk">${Object.entries(rc).filter(e=>e[1]).map(([k,n])=>`<i style="--c:${RC[k]};flex:${n}"></i>`).join('')}</div><div class="leg">${Object.entries(rc).map(([k,n])=>`<span><i style="--c:${RC[k]}"></i>${RN[k]} ${n}</span>`).join('')}</div></div>
 <div class="card rise"><h3>Posts by subject</h3>${bySub.length?bySub.map(([s,n])=>`<div class="abar"><span class="al">${esc(s)}</span><span class="at"><i style="--c:${sc(s)};width:${n/mx*100}%"></i></span><b>${n}</b></div>`).join(''):`<p class="note">No posts yet.</p>`}<div class="between" style="margin-top:1.1rem"><h3 style="margin:0">Latest posts</h3>${db.posts.length?`<button type="button" class="link" onclick="at='posts';render()">All posts</button>`:''}</div>${recent.length?recent.map(p=>`<div class="arow"><i class="dotc" style="--c:${TC[p.type]}"></i><div class="ub"><b>${esc(p.title)}</b><small>${esc(p.by)} · ${ago(p.t)}</small></div></div>`).join(''):`<p class="note" style="margin-top:.4rem">Nothing yet.</p>`}</div>`}
function admin(){const u=U();if(u.role!='admin')return shell('Admin',`<div class="empty"><b>Admins only</b></div>`);
 const seg=`<div class="seg four rise">${[['over','Overview'],['mem','Members'],['posts','Posts'],['setup','Setup']].map(([k,l])=>`<button class="${at==k?'on':''}" onclick="at='${k}';render()">${l}</button>`).join('')}</div>`;
 return shell('Admin panel',`<button class="link goback" onclick="go('settings')">${ic('back',16)} Settings</button>${seg}${adminTab()}`)}
const delSection=s=>mutate(d=>{d.sections=d.sections.filter(x=>x!=s)},'Section removed');
const userMenu=btn=>{const id=btn.dataset.id,u=U();openMenu(btn,[{l:'Reset password',ic:'key',fn:()=>resetPw(id)},...(id!=u.id?[{l:'Remove account',ic:'trash',danger:1,fn:()=>delUser(id)}]:[])],{align:'right',w:190})};

/* ---------- Actions ---------- */
const applyTheme=()=>{const m=cfg.mode||'auto',d=m=='auto'?matchMedia('(prefers-color-scheme:dark)').matches:m=='dark',r=document.documentElement;r.dataset.theme=d?'dark':'light';r.style.setProperty('--acc',cfg.acc||ACC[0][1]);const t=document.querySelector('meta[name=theme-color]');if(t)t.content=cfg.acc||ACC[0][1]};
const pref=(k,v,el)=>{cfg[k]=v;save_();applyTheme();if(el){el.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));el.classList.add('on')}};
const togSfx=el=>{const on=!el.classList.contains('on');el.classList.toggle('on',on);el.setAttribute('aria-checked',on);cfg.sfx=on;save_();if(on)sfx('ok')};
const vol=el=>{cfg.vol=+el.value;el.style.setProperty('--v',el.value+'%');$('#vl').textContent=el.value+'%';save_()};
const keyRole=k=>{try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role}catch{return''}};
const doConnect=e=>{const f=fd(e);run(async()=>{const url=f.get('url').trim().replace(/\/+$/,''),key=f.get('key').trim();
 if(!/^https:\/\/[^\s/]+$/i.test(url))throw new Error('Project URL should look like https://abcd.supabase.co');
 if(/^sb_secret_/.test(key)||keyRole(key)==='service_role')throw new Error('That is a secret key. Use the anon / publishable key instead.');
 const old=cfg;cfg={...cfg,url,key};delete cfg.token;delete cfg.gist;
 try{const r=await sb('/rest/v1/wall?select=id&id=eq.main');if(!r.length)await sb('/rest/v1/wall?on_conflict=id',{method:'POST',headers:UPSERT,body:JSON.stringify({id:'main',data:{users:[],posts:[],sections:['CHASTE']}})});await load(true)}
 catch(err){cfg=old;throw err}
 save_();go('auth')},'Connected')};
const login=(u,isNew)=>{me=u.id;LS.set('cw_me',me);A.pend=null;beat(undefined,true);celebrate(isNew?"You're Set!":'Welcome Back!',isNew?`Hi ${u.first}, let's get started.`:`Good to see you, ${u.first}.`,()=>go('wall'))};
const doLogin=e=>{const f=fd(e),adm=A.adm;run(async()=>{await load(true);const id=f.get('id').trim(),u=db.users.find(x=>x.id==id);if(!u||u.pw!=await hash(id,f.get('pw')))throw new Error('Wrong ID or password.');if(adm){if(u.role!='admin')throw new Error('This account is not an admin. Use Member login.');if(await hash('passkey',(f.get('key')||'').trim())!==ADMIN_HASH)throw new Error('Wrong admin passkey.');login(u,false);return}if(u.role=='admin'){A.pend=u.id;render();return}login(u,false)})};
const doAdminKey=e=>{const f=fd(e);run(async()=>{if(await hash('passkey',f.get('key').trim())!==ADMIN_HASH)throw new Error('Wrong admin passkey.');const u=db.users.find(x=>x.id==A.pend);if(!u)throw new Error('Account not found.');login(u,false)})};
const doSignup=e=>{const f=fd(e);run(async()=>{const id=f.get('id').trim(),r=A.role,kind=r=='admin'?(f.get('as')||'student'):r,st=kind=='student',tch=kind=='teacher'||r=='adviser';
 if(r=='admin'&&await hash('passkey',(f.get('key')||'').trim())!==ADMIN_HASH)throw new Error('Wrong admin passkey.');
 if(st&&!/^\d{12}$/.test(id))throw new Error('LRN must be exactly 12 digits.');
 if(kind=='teacher'&&!f.getAll('sub').length)throw new Error('Pick at least one subject.');
 await load(true);if(db.users.some(x=>x.id==id))throw new Error('That ID already has an account.');
 const u={id,last:f.get('last').trim(),first:f.get('first').trim(),mi:(f.get('mi')||'').trim().toUpperCase(),role:r,section:(st||r=='adviser')?f.get('section'):'',subjects:tch?f.getAll('sub'):[],pw:await hash(id,f.get('pw')),t:Date.now()};if(r=='admin')u.as=kind;db.users.push(u);await save();login(u,true)})};
const doPost=e=>{if(busy)return;const f=fd(e),u=U(),sec=canSwitchSec(u)?e.target.dataset.sec:u.section,eid=editing,base={type:f.get('type'),subject:f.get('subject'),title:(f.get('title')||'').trim(),body:(f.get('body')||'').trim(),due:f.get('due')||''};if(!base.title){CSTEP=0;setComposeStep(1);$('#ptitle')?.focus();toast('Add a title first.',1);return;}
 const btn=$('#c-pub-btn'),backBtn=$('#c-back-btn'),origHtml=btn?btn.innerHTML:'';
 if(btn){btn.disabled=true;btn.classList.add('loading');btn.innerHTML=`<span class="btn-spin"></span><span>${eid?'Saving…':'Publishing…'}</span>`}
 if(backBtn)backBtn.disabled=true;
 run(async()=>{let made=null;try{
  const up=await putAtts(PEND.filter(a=>!a.g));if(up)made=up;
  const atts=PEND.map(a=>({id:a.id,name:a.name,type:a.type,size:a.size,k:a.k,th:a.th,g:a.g||up.gid,fn:a.g?a.fn:up.map[a.id]}));
  await load(true);let gone=[];
  if(eid){const p=db.posts.find(x=>x.id==eid);if(!p)throw new Error('That post no longer exists.');if(!(u.role=='admin'||p.uid==u.id))throw new Error('You can only edit your own posts.');gone=(p.att||[]).filter(x=>!atts.some(y=>y.id==x.id));Object.assign(p,base,{edited:Date.now(),att:atts})}
  else db.posts.push({id:uid(),uid:u.id,by:name(u),section:sec,...base,t:Date.now(),c:[],att:atts});
  await save();made=null;composing=false;editing=null;PEND=[];render();if(gone.length)dropAtts(gone)}
  catch(err){if(made)rmObjects(made.done);throw err}
  finally{if(btn&&document.body.contains(btn)){btn.disabled=false;btn.classList.remove('loading');btn.innerHTML=origHtml}if(backBtn&&document.body.contains(backBtn))backBtn.disabled=false}},eid?'Saved':'Published')};
const doCm=(e,id)=>{const f=fd(e),u=U();sheetBottom=true;mutate(d=>{const p=d.posts.find(p=>p.id==id);if(!p)throw new Error('That post no longer exists.');(p.c=p.c||[]).push({id:uid(),uid:u.id,by:name(u),text:f.get('text').trim(),t:Date.now()})})};
const delPost=async id=>{if(await ask({title:'Delete this post?',msg:'Its photos and files will be deleted too.',ok:'Delete',danger:1})){let dead=[];if(await mutate(d=>{const p=d.posts.find(x=>x.id==id);dead=(p&&p.att)||[];d.posts=d.posts.filter(x=>x.id!=id);if(detail==id)detail=null},'Deleted'))dropAtts(dead)}};
const delCm=(pid,cid)=>mutate(d=>{const p=d.posts.find(p=>p.id==pid);if(p)p.c=(p.c||[]).filter(c=>c.id!=cid)});
const doProfile=e=>{const f=fd(e),id=me;mutate(d=>Object.assign(d.users.find(u=>u.id==id),{first:f.get('first').trim(),last:f.get('last').trim(),mi:(f.get('mi')||'').trim().toUpperCase(),bio:(f.get('bio')||'').trim()}),'Profile updated')};
const setRole=async(id,r)=>{if(id==me&&r!='admin'&&!await ask({title:'Remove your own admin access?',msg:'You will not be able to open the admin panel anymore.',ok:'Yes, change it',danger:1})){render();return}mutate(d=>{const x=d.users.find(u=>u.id==id);if(!x)throw new Error('Member not found.');x.role=r},'Role updated')};
const delUser=async id=>{if(await ask({title:'Remove this account?',msg:'They will need to sign up again.',ok:'Remove',danger:1}))mutate(d=>d.users=d.users.filter(u=>u.id!=id),'Removed')};
const resetPw=async id=>{const p=await ask({title:'Reset password',msg:'Type a new password for this member (6+ characters).',input:'text',ph:'New password',min:6,ok:'Reset'});if(p&&p.length>=6)run(async()=>{await load(true);db.users.find(u=>u.id==id).pw=await hash(id,p);await save()},'Password reset')};
const addSection=e=>{const f=fd(e),s=f.get('s').trim();mutate(d=>{if(!d.sections.includes(s))d.sections.push(s)},'Section added')};
const logout=()=>{beat('offline',true);me=null;LS.set('cw_me',null);A={mode:'login',role:null,pend:null,adm:false,as:'student'};go('auth')};
const refresh=()=>run(async()=>{await load(true);render()},'Updated');

/* ---------- Celebration: confetti burst behind popping text ---------- */
function confetti(cv){const x=cv.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+'px';cv.style.height=H+'px';x.setTransform(dpr,0,0,dpr,0,0);
 const cols=['#ffd43b','#e8590c','#3b5bdb','#e03a6f','#2f9e44','#ae3ec9','#0c8599','#ffffff'],ps=[];
 const burst=n=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,s=5+Math.random()*11;ps.push({x:W/2,y:H/2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-4,r:Math.random()*6.283,vr:(Math.random()-.5)*.4,w:7+Math.random()*8,h:4+Math.random()*6,c:cols[Math.random()*cols.length|0],k:Math.random()<.3,l:0,m:80+Math.random()*50})}};
 burst(120);const t2=setTimeout(()=>burst(70),380);let raf,on=true;
 const tick=()=>{x.clearRect(0,0,W,H);for(const p of ps){p.vx*=.985;p.vy=p.vy*.985+.28;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l++;const al=Math.max(0,1-Math.max(0,p.l-p.m*.6)/(p.m*.4));if(!al)continue;x.save();x.globalAlpha=al;x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;if(p.k){x.beginPath();x.arc(0,0,p.w/2.4,0,6.3);x.fill()}else x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}if(on)raf=requestAnimationFrame(tick)};tick();
 return()=>{on=false;clearTimeout(t2);cancelAnimationFrame(raf)}}
function celebrate(title,sub,done){const o=document.createElement('div');o.className='cel';
 o.innerHTML=`<canvas aria-hidden="true"></canvas><div class="cel-t"><i class="ring r1"></i><i class="ring r2"></i><h1>${title.split(' ').map((w,i)=>`<span style="--k:${i}">${esc(w)}</span>`).join(' ')}</h1><p>${esc(sub)}</p></div>`;
 document.body.appendChild(o);document.body.classList.add('lock');sfx('ok');const stop=reduced()?()=>{}:confetti(o.querySelector('canvas'));
 setTimeout(()=>{done();o.classList.add('out');document.body.classList.remove('lock');setTimeout(()=>{stop();o.remove()},500)},reduced()?900:2300)}

/* ---------- Render ---------- */
const boot=()=>`<div class="center"><div class="spin" aria-label="Loading"></div></div>`;
const VIEWS={boot,welcome,tour,connect,auth,wall,members,profile,settings,about,admin};
const APP=['wall','members','profile','settings','about','admin'];
function render(){applyTheme();
 if(APP.includes(route)&&!U()){me=null;route='auth'}
 const a=$('#app'),v=VIEWS[route]();
 if(APP.includes(route)){const u=U(),k=me+':'+u.role;
  if(!$('#shell')||shellFor!=k){a.className='';a.innerHTML=`<div id="shell" class="shell enter">${topHtml(u)}<main class="wrap" id="main"></main>${dockHtml(u)}</div><div id="sheetslot"></div>`;shellFor=k}
  const y=scrollY,m=$('#main');m.className='wrap'+(fresh?' fresh':'');m.innerHTML=`${v.t?`<h2 class="rise">${v.t}</h2>`:''}${v.c}`;if(!fresh)scrollTo(0,y);
  document.querySelectorAll('#dock [data-r]').forEach(b=>b.classList.toggle('on',b.dataset.r==route||(b.dataset.r=='settings'&&(route=='about'||route=='admin'))));
  renderSheet(u)}
 else{shellFor='';document.body.classList.remove('lock');a.className=fresh?'fresh':'';a.innerHTML=v;initLanding();if(route=='auth'&&$('#asst'))adminAs(A.as)}
 fresh=false}
window.__DGA_BOOTED__=true;
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('tap')});
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',applyTheme);
(async()=>{if(hasGist()&&(me||LS.get('cw_seen'))){route='boot';render();try{await load();route=me&&U()?'wall':'auth';if(route=='wall')beat()}catch(e){route='auth';toast(e.message,1)}fresh=true}else if(hasGist())route='welcome';else if(LS.get('cw_seen'))route='connect';render()})();
