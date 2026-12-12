'use strict';
/* DGA Wall v3 — vanilla JS. Data lives in your Supabase project (free tier). */
const SUBJECTS=['General Mathematics','General Science','Life and Career Skills','Empowerment Technology','Religious Education','Mabisang Komunikasyon','Effective Communication','Homeroom Guidance','Kasaysayan'];
const POST_SUBJECTS=[...SUBJECTS,'DGA'];
const SUBJ_COL=['#c11a1a','#2f9e44','#f59f00','#8c5230','#e6dec8','#339af0','#7d30ae','#001478','#f06595','#d66b24'];
const sc=s=>{const i=POST_SUBJECTS.indexOf(s);return SUBJ_COL[Math.max(0,i)%SUBJ_COL.length]};
const isLightCol=c=>{const h=c.replace('#','');if(h.length!==6)return false;const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return(r*299+g*587+b*114)/1000>185};
const TYPES=['Performance Task','Mini Task','Assignment','Reminder','Announcement'];
const TASK_TYPES=['Performance Task','Mini Task','Assignment'];
const isTaskType=t=>TASK_TYPES.includes(t);
const shortType=t=>t==='Performance Task'?'PETA':t;
const TC={'Performance Task':'#ffffff','Mini Task':'#ffffff','Assignment':'#ffffff','Reminder':'#ffffff','Announcement':'#ffffff'};
const ROLES={student:'Student',officer:'Class officer',teacher:'Teacher',adviser:'Adviser',admin:'Admin'};
const ACC=[['Indigo','#3b5bdb'],['Rose','#e03a6f'],['Green','#1f9d6b'],['Orange','#e8590c'],['Violet','#8b3fd9'],['Teal','#0c8599']];
const STAT={online:'Online',idle:'Idle',dnd:'Do not disturb',offline:'Offline'};
const STAT_SHORT={online:'Online',idle:'Idle',dnd:'DND',offline:'Offline'};
const FILE='chaste-wall.json';
/* Admin passkey is "040210041210". Only its SHA-256 is stored here, not the plain text. */
const ADMIN_HASH='f79e49da5c3d711d03e28261e74a449386f99649f4778fac55f2897292027f55';

/* ---------- Client Security & Input Shield ---------- */
const cleanStr=(s,max=300)=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').trim().slice(0,max);
const isSafeUrl=u=>/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(String(u||'').trim());
let _lastActionTs=0;
const rateOk=(ms=350)=>{const now=Date.now();if(now-_lastActionTs<ms)return false;_lastActionTs=now;return true};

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
bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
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
cal:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
ungroup:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M14 5h5v5M10 19H5v-5"/>',
pin:'<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
list:'<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
thumb:'<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>'
};
const ic=(n,s=22)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- Core state + helpers ---------- */
for(const[k,v]of Object.entries({image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 9"/>',clip:'<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7L9.2 17.2a1.7 1.7 0 0 1-2.4-2.4L14.5 7"/>',download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',upload:'<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',send:'<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'}))P[k]??=v;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let cfg=LS.get('cw_cfg',{}),me=LS.get('cw_me',null),db=null,pres={},route='welcome',step=0,A={mode:'login',role:null,pend:null,adm:false,as:'student'},filt={type:'',subject:'',section:null,q:'',dueSoon:false,hasAtt:false,noDue:false,doneMode:'all'},wallView='grid',mf='all',sf='all',mq='',wFiltOpen=false,wSrchOpen=false,mFiltOpen=false,composing=false,editing=null,detail=null,viewProfileId=null,sheetBottom=false,busy=false,fresh=true,idleAt=Date.now(),shellFor='',IO=null;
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

/* ---------- Personal Checklist Helpers ---------- */
const getMyDoneSet=u=>{
  const arr=(u&&Array.isArray(u.donePosts))?u.donePosts:(LS.get('cw_done_'+me,[]));
  return new Set(arr);
};
const isPostDone=(pid,u=U())=>getMyDoneSet(u).has(pid);
async function toggleTaskDone(pid,ev){
  if(ev)ev.stopPropagation();
  const u=U();if(!u)return;
  const localKey='cw_done_'+u.id;
  const cur=getMyDoneSet(u);
  const nextState=!cur.has(pid);
  if(nextState)cur.add(pid);else cur.delete(pid);
  const arr=[...cur];
  LS.set(localKey,arr);
  u.donePosts=arr;
  sfx(nextState?'ok':'tap');
  render();
  try{
    await load(true);
    const target=db.users.find(x=>x.id===u.id);
    if(target){target.donePosts=arr;await save()}
  }catch{}
}

/* ---------- Pinning, Reactions & Clarification Helpers ---------- */
const canPin=u=>u&&['admin','teacher','adviser','officer'].includes(u.role);
async function togglePinPost(pid){
  const u=U();if(!canPin(u))return;
  await mutate(d=>{
    const p=d.posts.find(x=>x.id===pid);
    if(p)p.pinned=!p.pinned;
  },'Pin updated');
}
async function toggleReaction(pid,kind,ev){
  if(ev)ev.stopPropagation();
  const u=U();if(!u)return;
  sfx('tap');
  await mutate(d=>{
    const p=d.posts.find(x=>x.id===pid);
    if(!p)return;
    if(!p.rx||typeof p.rx!=='object')p.rx={};
    const arr=Array.isArray(p.rx[kind])?p.rx[kind]:[];
    p.rx[kind]=arr.includes(u.id)?arr.filter(id=>id!==u.id):[...arr,u.id];
  });
}
async function toggleClarification(pid,ev){
  if(ev)ev.stopPropagation();
  const u=U();if(!u)return;
  sfx('tap');
  await mutate(d=>{
    const p=d.posts.find(x=>x.id===pid);
    if(!p)return;
    p.clarify=!p.clarify;
    p.clarifyBy=p.clarify?name(u):'';
  });
}

/* ---------- Sound ---------- */
const TONES={tap:[[520,.05]],pop:[[660,.06],[880,.09]],ok:[[523,.07],[659,.07],[784,.13]],err:[[220,.12],[170,.18]],notif:[[587,.07],[880,.12]]};
let ac;function sfx(n){if(cfg.sfx===false)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();let t=ac.currentTime;const v=(cfg.vol??60)/100*.25;if(v<=0)return;for(const[f,d]of TONES[n]){const o=ac.createOscillator(),g=ac.createGain();o.type=n=='err'?'sawtooth':'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.02);t+=d*.9}}catch{}}
const toast=(m,bad)=>{const t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');sfx(bad?'err':'ok');clearTimeout(toast.h);toast.h=setTimeout(()=>t.className='',3800)};

/* ---------- Notifications ("What's New") ---------- */
let NOTIFS=LS.get('cw_notifs',[]),notifOpen=false,_snap=null;
const saveNotifs=()=>LS.set('cw_notifs',NOTIFS.slice(0,40));
const unreadNotifCount=()=>NOTIFS.filter(n=>!n.read).length;
function updateNotifBadge(){
  const b=$('#notif-badge');
  if(!b)return;
  const c=unreadNotifCount();
  b.textContent=c>9?'9+':String(c);
  b.hidden=c===0;
}
let _bannerTimer=null;
function showWhatsNewBanner(customSub){
  if(cfg.notifBanner===false)return;
  const count=unreadNotifCount();
  if(!count&&!customSub)return;
  let el=$('#notif-banner');
  if(!el){
    el=document.createElement('div');
    el.id='notif-banner';
    el.className='notif-banner';
    el.setAttribute('role','status');
    el.setAttribute('aria-live','polite');
    document.body.appendChild(el);
  }
  const sub=customSub||`${count} unread ${count===1?'update':'updates'} on the wall · Tap to view`;
  el.innerHTML=`
    <button type="button" class="nb-main" onclick="hideWhatsNewBanner();openNotifs();">
      <span class="nb-ic">${ic('bell',18)}</span>
      <span class="nb-txt">
        <b>Check out what's new</b>
        <small>${esc(sub)}</small>
      </span>
      <span class="nb-go">View</span>
    </button>
    <button type="button" class="nb-x" aria-label="Dismiss" onclick="event.stopPropagation();hideWhatsNewBanner();">
      ${ic('x',15)}
    </button>
  `;
  requestAnimationFrame(()=>el.classList.add('show'));
  clearTimeout(_bannerTimer);
  _bannerTimer=setTimeout(hideWhatsNewBanner,6500);
}
function hideWhatsNewBanner(){
  clearTimeout(_bannerTimer);
  const el=$('#notif-banner');
  if(el)el.classList.remove('show');
}
function persistSnap(u){
  if(!u||!_snap)return;
  const postsObj={};
  _snap.posts.forEach((v,k)=>{postsObj[k]={...v,cIds:[...v.cIds]}});
  LS.set('cw_snap_'+u.id,{posts:postsObj,users:[..._snap.users]});
}
function buildSnap(d,u){
  if(!d||!u)return null;
  const sec=userSec(u);
  const posts=new Map();
  (d.posts||[]).filter(p=>canSwitchSec(u)||p.section===sec).forEach(p=>{
    posts.set(p.id,{title:p.title,subject:p.subject,type:p.type,by:p.by,uid:p.uid,cIds:new Set((p.c||[]).map(c=>c.id))});
  });
  const users=new Set((d.users||[]).map(x=>x.id));
  return{posts,users};
}
function detectChanges(prev,d,u){
  if(!prev||!d||!u)return;
  const sec=userSec(u),added=[];
  for(const p of d.posts||[]){
    if(!canSwitchSec(u)&&p.section!==sec)continue;
    const old=prev.posts.get(p.id);
    if(!old){
      if(p.uid!==u.id){
        added.push({id:uid(),kind:'post',pid:p.id,title:`New ${p.type}: ${p.title}`,sub:`${p.subject} · by ${p.by}`,t:p.t||Date.now(),read:false});
      }
    }else{
      for(const c of p.c||[]){
        if(!old.cIds.has(c.id)&&c.uid!==u.id){
          added.push({id:uid(),kind:'comment',pid:p.id,title:`${c.by} commented on "${p.title}"`,sub:c.text,t:c.t||Date.now(),read:false});
        }
      }
    }
  }
  for(const x of d.users||[]){
    if(!prev.users.has(x.id)&&x.id!==u.id){
      added.push({id:uid(),kind:'member',uid:x.id,title:`${name(x)} joined DGA Wall`,sub:roleLabel(x)+(x.section?' · '+x.section:''),t:x.t||Date.now(),read:false});
    }
  }
  if(added.length){
    const newest=[...added].reverse();
    NOTIFS=[...newest,...NOTIFS].slice(0,40);
    saveNotifs();
    updateNotifBadge();
    sfx('notif');
    if(!notifOpen){
      showWhatsNewBanner(newest[0].title);
    }
  }
}
function openNotifs(){
  hideWhatsNewBanner();
  notifOpen=true;composing=false;detail=null;openStackId=null;viewProfileId=null;
  NOTIFS.forEach(n=>n.read=true);
  saveNotifs();
  updateNotifBadge();
  sfx('pop');
  render();
}
function clearNotifs(){
  NOTIFS=[];
  saveNotifs();
  updateNotifBadge();
  render();
}
const notifSheet=()=>`<div class="back" onclick="if(event.target==this)closeSheet()"><div class="sheet nsheet">
  <div class="shead">
    <div><h3>What's new</h3><small class="note">Recent posts, comments &amp; members</small></div>
    <div style="display:flex;gap:.35rem;align-items:center">
      ${NOTIFS.length?`<button type="button" class="link plain" onclick="clearNotifs()">Clear all</button>`:''}
      <button type="button" class="iconbtn" aria-label="Close" onclick="closeSheet()">${ic('x',20)}</button>
    </div>
  </div>
  <div class="nlist">
    ${NOTIFS.length?NOTIFS.map(n=>`<div class="nitem ${n.kind}" role="button" tabindex="0" onclick="notifOpen=false;${n.pid?`openPost('${n.pid}')`:n.uid?`openViewProfile('${n.uid}')`:'closeSheet()'}">
      <span class="nic">${ic(n.kind==='comment'?'msg':n.kind==='member'?'users':'wall',17)}</span>
      <div class="ub"><b>${esc(n.title)}</b><small>${esc(n.sub)}</small></div>
      <span class="ntime">${ago(n.t)}</span>
    </div>`).join(''):`<div class="empty" style="margin:1.2rem 0;padding:1.8rem 1rem"><div class="e-ic">${ic('bell',26)}</div><b>All caught up</b><span>New cards, comments, and members will appear here automatically.</span></div>`}
  </div>
</div></div>`;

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
    const d0=rows&&rows[0]&&rows[0].data;db=d0&&typeof d0==='object'&&!Array.isArray(d0)&&Object.keys(d0).length?d0:{users:[],posts:[],sections:['CHASTE']};delete db.__proto__;delete db.constructor;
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
const mutate=(fn,ok)=>run(async()=>{await load(true);fn(db);syncMap();await save();if(U()){_snap=buildSnap(db,U());persistSnap(U())}render()},ok);
const go=r=>{closeMenu();route=r;composing=false;editing=null;detail=null;openStackId=null;viewProfileId=null;notifOpen=false;exitSelMode(false);fresh=true;render();scrollTo(0,0)};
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
setInterval(async()=>{
  if(!me||!hasGist()||document.hidden||MENU||busy||composing)return;
  const u=U();if(!u)return;
  const prev=_snap||buildSnap(db,u);
  try{
    await load(true);
    detectChanges(prev,db,u);
    _snap=buildSnap(db,u);
    persistSnap(u);
    if(route==='wall'||route==='members')render();
  }catch{}
},120000);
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
document.addEventListener('keydown',e=>{if(e.key=='Escape'){if(MENU)closeMenu();else if($('#modal').innerHTML){const c=$('#modal .cancel');if(c)c.click();else{closeAvatarStudio();$('#modal').innerHTML=''}}else if(composing||detail||openStackId||viewProfileId||notifOpen)closeSheet();else if(SEL_MODE)exitSelMode()}});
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
function scrollToCta(){
  const target=$('#cta');
  if(!target)return;
  const behavior=reduced()?'auto':'smooth';
  target.scrollIntoView({behavior,block:'start'});
  if(behavior==='auto'){
    syncLandingScroll();
    document.querySelectorAll('#cta .rv').forEach(n=>n.classList.add('in'));
  }
}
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
  <button type="button" class="cue" onclick="scrollToCta()" aria-label="Get started — scroll to details"><span class="cue-pill"><span>See more</span><span class="cue-chev" aria-hidden="true"><i></i><i></i></span></span></button>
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
    <button type="button" class="btn big w-getstarted" onclick="step=0;go('tour')">Get started</button>
    <div class="w-login-under">
      <span class="note">Already have an account?</span>
      <button type="button" class="link" onclick="nextAfterIntro()">Log in</button>
    </div>
  </div>
</div></section></div>`;
function initLanding(){
  if(IO)IO.disconnect();
  IO=null;
  if(route!='welcome')return;
  syncLandingScroll();
  if(!('IntersectionObserver' in window)||reduced()){
    document.querySelectorAll('.rv').forEach(n=>n.classList.add('in'));
    return;
  }
  IO=new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting||e.boundingClientRect.top<innerHeight){
      e.target.classList.add('in');
      IO.unobserve(e.target);
    }
  }),{threshold:.08,rootMargin:'0px 0px -24px 0px'});
  document.querySelectorAll('.rv').forEach(n=>IO.observe(n));
}
let ptick=0;function syncLandingScroll(){const l=$('.landing');if(!l)return;const y=window.scrollY||document.documentElement.scrollTop||0;const p=Math.max(0,Math.min(1,y/Math.max(1,innerHeight*.75)));l.style.setProperty('--p',p.toFixed(3));const c=l.querySelector('.cue');if(c)c.dataset.gone=p>.28?'1':'0'}
addEventListener('scroll',()=>{if(route!='welcome'||ptick)return;ptick=requestAnimationFrame(()=>{ptick=0;syncLandingScroll()})},{passive:true});

/* ---------- Tutorial with animated illustrations ---------- */
const mini=(n,x,y,c)=>`<g class="c c${n}"><rect x="${x}" y="${y}" width="82" height="82" rx="22" fill="${c}"/><rect x="${x+14}" y="${y+16}" width="30" height="8" rx="4" fill="#fff"/><rect x="${x+14}" y="${y+34}" width="52" height="6" rx="3" fill="#fff" opacity=".55"/><rect x="${x+14}" y="${y+46}" width="38" height="6" rx="3" fill="#fff" opacity=".55"/><circle cx="${x+62}" cy="${y+20}" r="3" fill="#fff" opacity=".8"/></g>`;
const mrow=(i,c,st,w)=>{const y=24+i*42,cy=y+18,col={on:'#2f9e44',idle:'#f59f00',dnd:'#e03131',off:'#868e96'}[st];
  return`<g class="mr mr${i}"><circle cx="62" cy="${cy}" r="15" fill="${c}"/><circle cx="62" cy="${cy-3}" r="4.5" fill="#fff"/><path d="M53 ${cy+9}c1-5 5-7 9-7s8 2 9 7z" fill="#fff"/><rect x="88" y="${cy-9}" width="${w}" height="7" rx="3.5" fill="var(--ink)" opacity=".75"/><rect x="88" y="${cy+3}" width="40" height="6" rx="3" fill="var(--mute)" opacity=".45"/><rect x="170" y="${cy-9}" width="46" height="18" rx="9" fill="${col}" opacity=".16"/><circle cx="181" cy="${cy}" r="3.4" fill="${col}"/><rect x="190" y="${cy-2}" width="19" height="4" rx="2" fill="${col}" opacity=".7"/>${st=='on'?`<circle class="pulse" cx="73" cy="${cy+11}" r="6" fill="${col}"/>`:''}<circle cx="73" cy="${cy+11}" r="6" fill="${col}" stroke="var(--card)" stroke-width="2.5"/>${st=='dnd'?`<rect x="70.6" y="${cy+10}" width="4.8" height="2" rx="1" fill="#fff"/>`:''}</g>`};
const ILL=[
`<svg class="il il-wall" viewBox="0 0 260 200" fill="none"><ellipse class="il-sh" cx="130" cy="190" rx="86" ry="6"/>${mini(1,40,10,'#d9480f')}${mini(2,138,10,'#364fc7')}${mini(3,40,100,'#862e9c')}${mini(4,138,100,'#2b8a3e')}</svg>`,
`<svg class="il il-su" viewBox="0 0 260 200" fill="none"><rect x="46" y="12" width="168" height="176" rx="28" fill="var(--card)" stroke="var(--line)" stroke-width="2"/><g class="su-av"><circle cx="130" cy="58" r="24" fill="var(--acc)"/><circle cx="130" cy="51" r="8" fill="#fff"/><path d="M115 76c1.5-9 7-14 15-14s13.5 5 15 14z" fill="#fff"/></g><g class="su-ok"><circle cx="152" cy="76" r="10" fill="var(--ok)" stroke="var(--card)" stroke-width="3"/><path d="M147.5 76l3 3 5-6" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="64" y="104" width="132" height="22" rx="11" fill="var(--field)"/><rect class="su-t su-t1" x="76" y="112" width="74" height="6" rx="3" fill="var(--acc)"/><rect x="64" y="134" width="132" height="22" rx="11" fill="var(--field)"/><rect class="su-t su-t2" x="76" y="142" width="96" height="6" rx="3" fill="var(--acc)"/><rect class="su-b" x="64" y="164" width="132" height="16" rx="8" fill="var(--acc)"/></svg>`,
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
const topHtml=u=>{const nc=unreadNotifCount();return`<header class="top">${brand()}<div><button class="iconbtn notif-btn" aria-label="What's new" onclick="openNotifs()">${ic('bell',20)}<span id="notif-badge" class="nbadge" ${nc?'':'hidden'}>${nc>9?'9+':nc}</span></button>${u.role=='admin'?`<button class="iconbtn" aria-label="Admin panel" onclick="go('admin')">${ic('shield',20)}</button>`:''}<button class="iconbtn" aria-label="Refresh" onclick="refresh()">${ic('refresh',20)}</button></div></header>`};
const openCompose=()=>{PEND=[];composing=true;editing=null;detail=null;sfx('pop');render()};
const openPost=id=>{const u=U(),p=db&&db.posts.find(x=>x.id==id);if(u&&p&&!canSwitchSec(u)&&p.section!==u.section){toast('You can only view posts in '+u.section+'.',1);return}detail=id;sfx('pop');render()};
const closeSheet=()=>{composing=false;editing=null;detail=null;openStackId=null;viewProfileId=null;notifOpen=false;PEND=[];render()};
const editPost=id=>{const p0=db.posts.find(x=>x.id==id);PEND=((p0&&p0.att)||[]).map(a=>({...a}));editing=id;composing=true;detail=null;render()};
const postMenu=(btn,id)=>{
  const u=U(),p=db.posts.find(x=>x.id==id);
  if(!p)return;
  const items=[];
  if(canPin(u))items.push({l:p.pinned?'Unpin from top':'Pin to top',ic:'pin',fn:()=>togglePinPost(id)});
  if(canEdit(p,u)){
    items.push({l:'Edit',ic:'edit',fn:()=>editPost(id)});
    items.push({l:'Delete',ic:'trash',danger:1,fn:()=>delPost(id)});
  }
  openMenu(btn,items,{align:'right',w:180});
};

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
    const tEl=card.querySelector('.ptag');if(tEl){tEl.textContent=shortType(typ);tEl.style.setProperty('--tc',TC[typ]||TC[TYPES[0]])}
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
     <div class="pc-top"><span class="ptag" style="--tc:${TC[initType]||TC[TYPES[0]]}">${esc(shortType(initType))}</span></div>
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
const detailSheet=(p,u)=>{
 const cm=p.c||[],att=p.att||[],au=userById(p.uid);
 const task=isTaskType(p.type),done=task&&isPostDone(p.id,u);
 const rx=p.rx||{};
 const gotIt=Array.isArray(rx.got)?rx.got:[];
 const quest=Array.isArray(rx.q)?rx.q:[];
 const myGot=gotIt.includes(u.id),myQuest=quest.includes(u.id);
 const showDots=canPin(u)||canEdit(p,u);
 return`<div class="back" onclick="if(event.target==this)closeSheet()"><div class="sheet dsheet${isLightCol(sc(p.subject))?' pc-light':''}" style="--c:${sc(p.subject)}"><div class="dhead"><div class="dtop"><span class="ptag" style="--tc:${TC[p.type]}">${esc(shortType(p.type))}</span>${p.pinned?`<span class="ptag pin-pill">${ic('pin',12)} Pinned</span>`:''}<span class="grow"></span>${showDots?`<button class="iconbtn glass" aria-label="Post options" onclick="postMenu(this,'${p.id}')">${ic('dots',20)}</button>`:''}<button class="iconbtn glass" aria-label="Close" onclick="closeSheet()">${ic('x',20)}</button></div><h2>${esc(p.title)}</h2><p>${esc(p.subject)}</p><div class="dby${au?' dby-click':''}" ${au?`role="button" tabindex="0" onclick="openViewProfile('${au.id}')" onkeydown="if(event.key=='Enter')openViewProfile('${au.id}')"`:''}>${au?av(au):''}<span><b>${esc(p.by)}</b><small>${ago(p.t)}</small></span></div></div>
 <div class="dbody">
  <div class="d-quickrow">
    ${task?`<button type="button" class="done-toggle ${done?'on':''}" onclick="toggleTaskDone('${p.id}',event)">${ic('check',16)}<span>${done?'Completed (Personal)':'Mark as Done'}</span></button>`:''}
    <button type="button" class="rx-btn ${myGot?'on':''}" onclick="toggleReaction('${p.id}','got',event)">${ic('thumb',15)}<span>Got it</span>${gotIt.length?`<em>${gotIt.length}</em>`:''}</button>
    <button type="button" class="rx-btn ${myQuest?'on':''}" onclick="toggleReaction('${p.id}','q',event)">${ic('help',15)}<span>Question</span>${quest.length?`<em>${quest.length}</em>`:''}</button>
    <button type="button" class="clar-btn ${p.clarify?'on':''}" onclick="toggleClarification('${p.id}',event)">${ic('help',15)}<span>${p.clarify?'Clarification needed':'Flag confusion'}</span></button>
  </div>
  ${p.clarify?`<div class="clar-banner">${ic('help',16)}<span><b>Clarification needed</b>${p.clarifyBy?' · flagged by '+esc(p.clarifyBy):''}</span></div>`:''}
  <div class="dinfo"><div class="itile"><small>Published</small><b>${fdt(p.t)}</b></div>${p.edited?`<div class="itile"><small>Edited</small><b>${fdt(p.edited)}</b></div>`:''}<div class="itile"><small>Due</small><b>${p.due?new Date(p.due+'T00:00').toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'}):'No due date'}</b>${due(p.due)}</div></div>
 ${p.body?`<div class="body">${esc(p.body)}</div>`:''}${att.length?`<h4>Attachments <em>${att.length}</em></h4>${foldersHtml(att,false,p.id)}`:''}
 <h4>Comments <em>${cm.length}</em></h4>${cm.length?cm.map(c=>{const cu=userById(c.uid);return`<div class="cmt ${c.uid==u.id?'mine':''}">${cu?`<span role="button" tabindex="0" style="cursor:pointer" onclick="openViewProfile('${cu.id}')" onkeydown="if(event.key=='Enter')openViewProfile('${cu.id}')">${av(cu)}</span>`:`<div class="av"><div class="avatar">?</div></div>`}<div class="cb"><div class="ch"><b ${cu?`role="button" tabindex="0" style="cursor:pointer" onclick="openViewProfile('${cu.id}')"` :''}>${esc(c.by)}</b>${c.t?`<small title="${fdt(c.t)}">${ago(c.t)}</small>`:''}${u.role=='admin'||u.id==c.uid?`<button class="link plain" aria-label="Delete comment" data-p="${p.id}" data-c="${c.id}" onclick="delCm(this.dataset.p,this.dataset.c)">${ic('x',14)}</button>`:''}</div><p>${esc(c.text)}</p></div></div>`}).join(''):`<p class="note cempty">No comments yet. Start the conversation.</p>`}</div>
 <form class="cmbar" onsubmit="doCm(event,'${p.id}')"><input name="text" placeholder="Write a comment…" required maxlength="300" autocomplete="off"><button class="send" aria-label="Send comment">${ic('send',18)}</button></form></div></div>`};
function renderSheet(u){const slot=$('#sheetslot');if(!slot)return;let key='',h='';
 if(composing){key='c'+(editing||'');if(slot.dataset.k==key)return;h=sheet(u)}
 else if(detail){const p=db.posts.find(x=>x.id==detail);if(p&&(canSwitchSec(u)||p.section===u.section)){key='d'+detail;h=detailSheet(p,u)}else detail=null}
 else if(openStackId){const stObj=stackById(openStackId);if(stObj&&(canSwitchSec(u)||stObj.section===u.section)){key='s'+openStackId;h=stackDetailSheet(stObj,u)}else openStackId=null}
 else if(viewProfileId){const tu=userById(viewProfileId);if(tu){key='vp'+viewProfileId;h=profileDetailSheet(tu,u)}else viewProfileId=null}
 else if(notifOpen){key='notif';h=notifSheet()}
 const keep=key&&slot.dataset.k==key,old=$('.sheet'),st=old?old.scrollTop:0;slot.dataset.k=key;slot.innerHTML=h;
 if(keep&&slot.firstChild)slot.firstChild.classList.add('still');const n=$('.sheet');if(n&&keep)n.scrollTop=sheetBottom?n.scrollHeight:st;sheetBottom=false;
 document.body.classList.toggle('lock',!!key)}

/* ---------- Wall & Card Stacking / Multi-Select ---------- */
let SEL_MODE=false,SEL_IDS=new Set(),openStackId=null,LP_TIMER=null,LP_FIRED=false,LP_START=null;

function getStacks(){
  if(!db)return[];
  if(!Array.isArray(db.stacks))db.stacks=[];
  return db.stacks;
}
const stackById=sid=>getStacks().find(s=>s.id===sid);
const canManageStack=(s,u)=>u&&(u.role==='admin'||s.uid===u.id);

const matchWallQuery=(p,q)=>{
  if(!q)return true;
  const t=q.trim().toLowerCase();
  if(!t)return true;
  return[p.title,p.body,p.subject,p.type,p.by,...(p.c||[]).map(c=>c.text)].some(x=>String(x||'').toLowerCase().includes(t));
};
const matchWallFilters=(p,u)=>{
  if(filt.type&&p.type!==filt.type)return false;
  if(filt.subject&&p.subject!==filt.subject)return false;
  if(!matchWallQuery(p,filt.q))return false;
  if(filt.dueSoon){
    const d=dueDays(p.due);
    if(d===null||d<0||d>3)return false;
  }
  if(filt.noDue&&p.due)return false;
  if(filt.hasAtt&&!(p.att&&p.att.length))return false;
  if(filt.doneMode==='todo'){
    if(!isTaskType(p.type)||isPostDone(p.id,u))return false;
  }else if(filt.doneMode==='done'){
    if(!isTaskType(p.type)||!isPostDone(p.id,u))return false;
  }
  return true;
};
function visibleWallPostIds(){
  const u=U();
  if(!u||!db)return[];
  const sec=userSec(u);
  return db.posts.filter(p=>p.section==sec&&matchWallFilters(p,u)).map(p=>p.id);
}

function syncSelNumbersOnly(){
  const u=U();
  const bar=$('.selbar');
  if(!bar)return;
  const cntEl=bar.querySelector('.sel-cnt b');
  if(cntEl)cntEl.textContent=String(SEL_IDS.size);
  const visIds=visibleWallPostIds();
  const allBtn=bar.querySelector('.sel-all');
  if(allBtn){
    const allSel=visIds.length>0&&visIds.every(id=>SEL_IDS.has(id));
    allBtn.textContent=allSel?'Deselect all':'Select all';
  }
  const grpBtn=bar.querySelector('.sel-act.grp');
  if(grpBtn)grpBtn.disabled=SEL_IDS.size<2;
  const deletableCount=u?[...SEL_IDS].filter(pid=>{const p=db.posts.find(x=>x.id===pid);return p&&canEdit(p,u)}).length:0;
  const delBtn=bar.querySelector('.sel-act.del');
  if(delBtn){
    delBtn.disabled=deletableCount===0;
    const lbl=delBtn.querySelector('span');
    if(lbl)lbl.textContent='Delete'+(deletableCount>0?' ('+deletableCount+')':'');
  }
  document.querySelectorAll('#main .grid > article.pc').forEach(el=>{
    const oc=el.getAttribute('onclick')||'';
    const m=oc.match(/onCardTap\(event,'([^']+)'\)/);
    if(!m)return;
    const isSel=SEL_IDS.has(m[1]);
    el.classList.toggle('is-sel',isSel);
    const chk=el.querySelector('.sel-chk');
    if(chk){
      chk.classList.toggle('on',isSel);
      chk.innerHTML=isSel?ic('check',14):'';
    }
  });
  document.querySelectorAll('#main .grid > .stack-wrap').forEach(wrap=>{
    const art=wrap.querySelector('.pc-stack');
    const oc=art?(art.getAttribute('onclick')||''):'';
    const m=oc.match(/onStackTap\(event,'([^']+)'\)/);
    if(!m)return;
    const st=stackById(m[1]);
    const members=st?(st.postIds||[]).filter(pid=>db.posts.some(p=>p.id===pid)):[];
    const selCount=members.filter(pid=>SEL_IDS.has(pid)).length;
    const allSel=selCount===members.length&&members.length>0;
    const partSel=selCount>0&&!allSel;
    wrap.classList.toggle('is-sel',allSel);
    wrap.classList.toggle('part-sel',partSel);
    if(art)art.classList.toggle('is-sel',allSel);
    const chk=wrap.querySelector('.sel-chk');
    if(chk){
      chk.classList.toggle('on',allSel);
      chk.classList.toggle('part',partSel);
      chk.innerHTML=allSel?ic('check',14):partSel?'–':'';
    }
  });
}

function enterSelMode(initialId){
  SEL_MODE=true;
  SEL_IDS=new Set(initialId?[initialId]:[]);
  sfx('pop');
  render();
}
function exitSelMode(doRender=true){
  SEL_MODE=false;
  SEL_IDS.clear();
  if(doRender)render();
}
function toggleSelectCard(id){
  if(!SEL_MODE)return;
  if(SEL_IDS.has(id))SEL_IDS.delete(id);
  else SEL_IDS.add(id);
  sfx('tap');
  if(SEL_IDS.size===0)exitSelMode();
  else syncSelNumbersOnly();
}
function selectAllVisible(ids){
  if(!SEL_MODE)SEL_MODE=true;
  const list=Array.isArray(ids)&&ids.length?ids:visibleWallPostIds();
  const allSelected=list.length>0&&list.every(id=>SEL_IDS.has(id));
  if(allSelected)SEL_IDS.clear();
  else list.forEach(id=>SEL_IDS.add(id));
  sfx('tap');
  if(SEL_IDS.size===0)exitSelMode();
  else syncSelNumbersOnly();
}

function lpDown(e,id){
  if(e.button&&e.button!==0)return;
  if(e.target.closest('button'))return;
  LP_FIRED=false;
  LP_START={x:e.clientX,y:e.clientY};
  clearTimeout(LP_TIMER);
  LP_TIMER=setTimeout(()=>{
    LP_FIRED=true;
    if(!SEL_MODE){
      enterSelMode(id);
    }else{
      toggleSelectCard(id);
    }
  },480);
}
function lpMove(e){
  if(!LP_TIMER||!LP_START)return;
  if(Math.hypot(e.clientX-LP_START.x,e.clientY-LP_START.y)>10){
    clearTimeout(LP_TIMER);
    LP_TIMER=null;
  }
}
function lpUp(){
  clearTimeout(LP_TIMER);
  LP_TIMER=null;
}
function onCardTap(e,id){
  if(LP_FIRED){LP_FIRED=false;return}
  if(SEL_MODE){toggleSelectCard(id);return}
  openPost(id);
}
function onStackTap(e,sid){
  if(LP_FIRED){LP_FIRED=false;return}
  const st=stackById(sid);
  if(!st)return;
  if(SEL_MODE){
    const members=(st.postIds||[]).filter(pid=>db.posts.some(p=>p.id===pid));
    const allIn=members.length>0&&members.every(pid=>SEL_IDS.has(pid));
    if(allIn)members.forEach(pid=>SEL_IDS.delete(pid));
    else members.forEach(pid=>SEL_IDS.add(pid));
    sfx('tap');
    if(SEL_IDS.size===0)exitSelMode();
    else syncSelNumbersOnly();
    return;
  }
  openStack(sid);
}
function openStack(sid){
  openStackId=sid;
  detail=null;
  composing=false;
  sfx('pop');
  render();
}
const stackMenu=(btn,sid)=>{
  const u=U(),st=stackById(sid);
  if(!st)return;
  const items=[{l:'Open stack',ic:'layers',fn:()=>openStack(sid)}];
  if(canManageStack(st,u)){
    items.push({l:'Rename stack',ic:'edit',fn:()=>renameStack(sid)});
    items.push({l:'Ungroup cards',ic:'ungroup',fn:()=>ungroupStack(sid)});
  }
  if(u.role==='admin'||(st.postIds||[]).every(pid=>{const p=db.posts.find(x=>x.id===pid);return p&&canEdit(p,u)})){
    items.push({l:'Delete stack & cards',ic:'trash',danger:1,fn:()=>deleteStackAndPosts(sid)});
  }
  openMenu(btn,items,{align:'right',w:195});
};

async function groupSelectedCards(){
  const u=U(),ids=[...SEL_IDS];
  if(ids.length<2){toast('Select at least 2 cards to group into a stack.',1);return}
  const firstPost=db.posts.find(p=>p.id===ids[0]);
  const defaultTitle=firstPost?`${firstPost.subject} Stack`:'Card Stack';
  const title=await ask({title:'Group '+ids.length+' cards into a stack',msg:'Give this stack a name so classmates can browse them together.',input:'text',ph:defaultTitle,min:1,ok:'Create stack'});
  if(!title||!title.trim())return;
  const cleanTitle=title.trim().slice(0,60);
  const sec=userSec(u);
  const ok=await mutate(d=>{
    if(!Array.isArray(d.stacks))d.stacks=[];
    for(const st of d.stacks){
      if(Array.isArray(st.postIds))st.postIds=st.postIds.filter(pid=>!ids.includes(pid));
    }
    d.stacks=d.stacks.filter(st=>Array.isArray(st.postIds)&&st.postIds.length>=2);
    const validIds=ids.filter(pid=>d.posts.some(p=>p.id===pid));
    if(validIds.length<2)throw new Error('Need at least 2 valid cards to group.');
    d.stacks.push({id:uid(),title:cleanTitle,section:sec,uid:u.id,by:name(u),t:Date.now(),postIds:validIds});
  },'Grouped into stack');
  if(ok)exitSelMode();
}

async function renameStack(sid){
  const st=stackById(sid);if(!st)return;
  const title=await ask({title:'Rename stack',msg:'Enter a new name for this card stack.',input:'text',ph:st.title,min:1,ok:'Save'});
  if(!title||!title.trim())return;
  await mutate(d=>{
    const target=(d.stacks||[]).find(x=>x.id===sid);
    if(target)target.title=title.trim().slice(0,60);
  },'Stack renamed');
}

async function ungroupStack(sid){
  const st=stackById(sid);if(!st)return;
  if(await ask({title:'Ungroup this stack?',msg:'All cards inside will return individually to the wall.',ok:'Ungroup'})){
    await mutate(d=>{
      d.stacks=(d.stacks||[]).filter(x=>x.id!==sid);
      if(openStackId===sid)openStackId=null;
    },'Stack ungrouped');
  }
}

async function removePostFromStack(sid,pid){
  await mutate(d=>{
    const st=(d.stacks||[]).find(x=>x.id===sid);
    if(!st)return;
    st.postIds=(st.postIds||[]).filter(x=>x!==pid);
    if(st.postIds.length<2){
      d.stacks=d.stacks.filter(x=>x.id!==sid);
      if(openStackId===sid)openStackId=null;
    }
  },'Removed from stack');
}

async function deleteSelectedCards(){
  const u=U(),ids=[...SEL_IDS];
  if(!ids.length)return;
  const deletable=ids.filter(pid=>{const p=db.posts.find(x=>x.id===pid);return p&&canEdit(p,u)});
  if(!deletable.length){toast('You do not have permission to delete the selected cards.',1);return}
  const skipped=ids.length-deletable.length;
  const msg=skipped>0
    ?`You can delete ${deletable.length} of ${ids.length} selected cards (${skipped} belong to others). Their photos and files will be deleted too.`
    :`Delete ${deletable.length} selected ${deletable.length===1?'card':'cards'}? Their photos and files will be deleted too.`;
  if(await ask({title:`Delete ${deletable.length} ${deletable.length===1?'card':'cards'}?`,msg,ok:'Delete',danger:1})){
    let dead=[];
    const ok=await mutate(d=>{
      for(const pid of deletable){
        const p=d.posts.find(x=>x.id===pid);
        if(p&&Array.isArray(p.att))dead.push(...p.att);
      }
      d.posts=d.posts.filter(x=>!deletable.includes(x.id));
      if(Array.isArray(d.stacks)){
        for(const st of d.stacks){
          if(Array.isArray(st.postIds))st.postIds=st.postIds.filter(pid=>!deletable.includes(pid));
        }
        d.stacks=d.stacks.filter(st=>Array.isArray(st.postIds)&&st.postIds.length>=2);
      }
      if(detail&&deletable.includes(detail))detail=null;
      if(openStackId&&!d.stacks.some(st=>st.id===openStackId))openStackId=null;
    },`Deleted ${deletable.length} ${deletable.length===1?'card':'cards'}`);
    if(ok){
      dropAtts(dead);
      exitSelMode();
    }
  }
}

async function deleteStackAndPosts(sid){
  const u=U(),st=stackById(sid);if(!st)return;
  const deletable=(st.postIds||[]).filter(pid=>{const p=db.posts.find(x=>x.id===pid);return p&&canEdit(p,u)});
  if(!deletable.length){toast('You cannot delete the cards in this stack.',1);return}
  if(await ask({title:'Delete stack and all its cards?',msg:`This will delete ${deletable.length} ${deletable.length===1?'card':'cards'} and their attachments.`,ok:'Delete all',danger:1})){
    let dead=[];
    const ok=await mutate(d=>{
      for(const pid of deletable){
        const p=d.posts.find(x=>x.id===pid);
        if(p&&Array.isArray(p.att))dead.push(...p.att);
      }
      d.posts=d.posts.filter(x=>!deletable.includes(x.id));
      d.stacks=(d.stacks||[]).filter(x=>x.id!==sid);
      if(openStackId===sid)openStackId=null;
    },'Stack deleted');
    if(ok)dropAtts(dead);
  }
}

const stackDetailSheet=(st,u)=>{
  const members=sortPosts((st.postIds||[]).map(pid=>db.posts.find(p=>p.id===pid)).filter(Boolean),wSort);
  if(!members.length){openStackId=null;return''}
  const topPost=members[0];
  const col=sc(topPost.subject);
  const lt=isLightCol(col);
  const canEditSt=canManageStack(st,u);
  return`<div class="back" onclick="if(event.target==this)closeSheet()"><div class="sheet dsheet stack-sheet${lt?' pc-light':''}" style="--c:${col}">
    <div class="dhead">
      <div class="dtop">
        <span class="ptag" style="--tc:${TC[topPost.type]}">${ic('layers',13)} Stack · ${members.length} cards</span>
        <span class="grow"></span>
        ${canEditSt?`<button class="iconbtn glass" aria-label="Stack options" onclick="stackMenu(this,'${st.id}')">${ic('dots',20)}</button>`:''}
        <button class="iconbtn glass" aria-label="Close" onclick="closeSheet()">${ic('x',20)}</button>
      </div>
      <h2>${esc(st.title)}</h2>
      <p>Grouped by ${esc(st.by||'Member')} · ${ago(st.t)}</p>
    </div>
    <div class="dbody">
      <div class="stack-sheet-bar">
        <span class="note">Tap any card to open details${canEditSt?' or remove it from this stack':''}.</span>
        ${canEditSt?`<button type="button" class="btn ghost sm" onclick="ungroupStack('${st.id}')">${ic('ungroup',15)} Ungroup all</button>`:''}
      </div>
      <div class="grid stack-grid">
        ${members.map(p=>{
          const di=dueInfo(p.due),od=di&&di.overdue,pcol=sc(p.subject),plt=!od&&isLightCol(pcol);
          return`<article class="pc${od?' overdue':''}${plt?' pc-light':''}" style="--c:${pcol}" tabindex="0" role="button" onclick="openPost('${p.id}')" onkeydown="if(event.key=='Enter')openPost('${p.id}')">
            <div class="pc-top">
              <span class="ptag" style="--tc:${TC[p.type]}">${esc(shortType(p.type))}</span>
              ${canEditSt?`<button class="dots" title="Remove from stack" aria-label="Remove from stack" onclick="event.stopPropagation();removePostFromStack('${st.id}','${p.id}')">${ic('x',15)}</button>`:''}
            </div>
            <div class="pc-sub">${esc(p.subject)}</div>
            <h3>${esc(p.title)}</h3>
            <div class="pc-foot">${due(p.due)}<span class="cs">${(p.att||[]).length?`<span class="cc">${ic('clip',14)}${p.att.length}</span>`:''}<span class="cc">${ic('msg',14)}${(p.c||[]).length}</span></span></div>
          </article>`;
        }).join('')}
      </div>
    </div>
  </div></div>`;
};

const canSwitchSec=u=>['admin','teacher','adviser'].includes(u.role)||!u.section;
const userSec=u=>canSwitchSec(u)?(filt.section||u.section||sections()[0]):u.section;
const wFiltCount=u=>{
  const defSec=u.section||sections()[0];
  return(filt.type?1:0)+(filt.subject?1:0)+((canSwitchSec(u)&&filt.section&&filt.section!==defSec)?1:0)+(filt.dueSoon?1:0)+(filt.hasAtt?1:0)+(filt.noDue?1:0)+(filt.doneMode!=='all'?1:0)+(wSort!=='due_asc'?1:0);
};
const hasFilt=u=>wFiltCount(u)>0||!!(filt.q&&filt.q.trim());
let wSort='due_asc';
const WALL_SORTS=[
  ['due_asc','Due soonest'],
  ['due_desc','Due furthest'],
  ['newest','Newest posted'],
  ['oldest','Oldest posted']
];
function sortPosts(list,mode=wSort){
  const copy=[...list];
  if(mode==='newest')return copy.sort((a,b)=>b.t-a.t);
  if(mode==='oldest')return copy.sort((a,b)=>a.t-b.t);
  const rank=p=>{
    const d=dueDays(p.due);
    if(d!==null&&d>=0)return[0,d,-p.t];
    if(d===null)return[1,-p.t,0];
    return[2,Math.abs(d),-p.t];
  };
  const dir=mode==='due_desc'?-1:1;
  return copy.sort((a,b)=>{
    const ra=rank(a),rb=rank(b);
    if(ra[0]!==rb[0])return ra[0]-rb[0];
    if(ra[0]===0&&ra[1]!==rb[1])return(ra[1]-rb[1])*dir;
    if(ra[0]===2&&ra[1]!==rb[1])return ra[1]-rb[1];
    return ra[2]-rb[2];
  });
}
const resetFilt=u=>{filt={type:'',subject:'',section:u.section||sections()[0],q:'',dueSoon:false,hasAtt:false,noDue:false,doneMode:'all'};wSort='due_asc';render()};
const togQuickChip=(key,val)=>{
  if(key==='doneMode'){
    filt.doneMode=filt.doneMode===val?'all':val;
  }else if(key==='dueSoon'){
    filt.dueSoon=!filt.dueSoon;
    if(filt.dueSoon)filt.noDue=false;
  }else if(key==='noDue'){
    filt.noDue=!filt.noDue;
    if(filt.noDue)filt.dueSoon=false;
  }else{
    filt[key]=!filt[key];
  }
  sfx('tap');
  render();
};
const togWFilt=()=>{wFiltOpen=!wFiltOpen;if(wFiltOpen)wSrchOpen=false;const d=$('#wfb'),sd=$('#wsb');if(d){d.classList.toggle('open',wFiltOpen);if(sd)sd.classList.toggle('open',wSrchOpen);$('#wfbtn')?.classList.toggle('on',wFiltOpen||wFiltCount(U())>0);$('#wsbtn')?.classList.toggle('on',wSrchOpen||!!(filt.q&&filt.q.trim()))}else render()};
const togWSrch=()=>{wSrchOpen=!wSrchOpen;if(wSrchOpen)wFiltOpen=false;const sd=$('#wsb'),d=$('#wfb');if(sd){sd.classList.toggle('open',wSrchOpen);if(d)d.classList.toggle('open',wFiltOpen);$('#wsbtn')?.classList.toggle('on',wSrchOpen||!!(filt.q&&filt.q.trim()));$('#wfbtn')?.classList.toggle('on',wFiltOpen||wFiltCount(U())>0);if(wSrchOpen)setTimeout(()=>$('#wsrch-inp')?.focus(),50)}else render()};

function agendaViewHtml(ps,u){
  if(!ps.length)return`<div class="empty rise"><div class="e-ic">${ic('cal',30)}</div><b>Nothing scheduled</b><span>${hasFilt(u)?'Try clearing your search or filters.':canPost(u)?'Tap the + button to add the first post.':'Check back soon.'}</span></div>`;
  const buckets={overdue:[],today:[],week:[],nextWeek:[],later:[],nodue:[]};
  const now=new Date();
  const dow=now.getDay();
  const daysToEndOfWeek=7-dow;
  for(const p of ps){
    const d=dueDays(p.due);
    if(d===null)buckets.nodue.push(p);
    else if(d<0)buckets.overdue.push(p);
    else if(d===0)buckets.today.push(p);
    else if(d<=daysToEndOfWeek)buckets.week.push(p);
    else if(d<=daysToEndOfWeek+7)buckets.nextWeek.push(p);
    else buckets.later.push(p);
  }
  const groups=[
    ['overdue','Overdue',buckets.overdue,'#6c757d'],
    ['today','Today',buckets.today,'#f76707'],
    ['week','This Week',buckets.week,'var(--acc)'],
    ['nextWeek','Next Week',buckets.nextWeek,'#0c8599'],
    ['later','Upcoming Later',buckets.later,'var(--mute)'],
    ['nodue','No Due Date',buckets.nodue,'var(--mute)']
  ].filter(g=>g[2].length);

  return`<div class="agenda-list rise">${groups.map(([key,label,items,accent])=>`
    <div class="ag-group">
      <div class="ag-head"><i class="mdot" style="background:${accent}"></i><b>${label}</b><em>${items.length}</em></div>
      <div class="card ag-card">
        ${items.map(p=>{
          const task=isTaskType(p.type),done=task&&isPostDone(p.id,u);
          const col=sc(p.subject);
          const dtLabel=p.due?new Date(p.due+'T00:00').toLocaleDateString([],{weekday:'short',month:'short',day:'numeric'}):'';
          return`<div class="ag-row ${done?'is-done':''}" role="button" tabindex="0" onclick="openPost('${p.id}')" onkeydown="if(event.key=='Enter')openPost('${p.id}')">
            ${task?`<button type="button" class="done-chk ${done?'on':''}" aria-label="${done?'Mark as to do':'Mark as done'}" onclick="toggleTaskDone('${p.id}',event)">${done?ic('check',13):''}</button>`:`<i class="ag-bar" style="background:${col}"></i>`}
            <div class="ub">
              <div class="ag-top">
                <span class="ag-sub" style="--c:${col}">${esc(p.subject)}</span>
                <span class="ag-type">${esc(p.type)}</span>
                ${p.pinned?`<span class="ag-pin" title="Pinned">${ic('pin',12)}</span>`:''}
                ${p.clarify?`<span class="ag-clar" title="Clarification needed">${ic('help',13)}</span>`:''}
              </div>
              <b class="ag-title">${esc(p.title)}</b>
              <small>${dtLabel?dtLabel+' · ':''}${esc(p.by)}${(p.att||[]).length?' · '+p.att.length+' file'+(p.att.length>1?'s':''):''}</small>
            </div>
            ${due(p.due)}
          </div>`;
        }).join('')}
      </div>
    </div>
  `).join('')}</div>`;
}

function buildWallContent(ps,sec,u){
  if(wallView==='agenda')return agendaViewHtml(ps,u);
  const stacks=getStacks().filter(st=>st.section===sec);
  const postToStack=new Map();
  for(const st of stacks){
    const matching=(st.postIds||[]).map(pid=>ps.find(p=>p.id===pid)).filter(Boolean);
    if(matching.length>=2)for(const mp of matching)postToStack.set(mp.id,{stack:st,members:matching});
  }
  const renderedStacks=new Set(),wallItems=[];
  for(const p of ps){
    const entry=postToStack.get(p.id);
    if(entry){
      if(!renderedStacks.has(entry.stack.id)){renderedStacks.add(entry.stack.id);wallItems.push({kind:'stack',stack:entry.stack,members:entry.members})}
    }else wallItems.push({kind:'post',post:p});
  }
  return wallItems.length?`<div class="grid${SEL_MODE?' sel-mode':''}">${wallItems.map(it=>it.kind==='stack'?stackCard(it.stack,it.members,u):card(it.post,u)).join('')}</div>`:`<div class="empty rise"><div class="e-ic">${ic('wall',30)}</div><b>Nothing here yet</b><span>${hasFilt(u)?'Try clearing your search or filters.':canPost(u)?'Tap the + button to add the first post.':'Check back soon.'}</span></div>`;
}

function setWallSearch(v){
  filt.q=v;
  const u=U(),sec=userSec(u);
  const ps=sortPosts(db.posts.filter(p=>p.section==sec&&matchWallFilters(p,u)),wSort);
  const visibleIds=ps.map(p=>p.id);
  const bodyEl=$('#wall-body');
  if(bodyEl)bodyEl.innerHTML=buildWallContent(ps,sec,u);
  const cntEl=$('#wall-count');
  if(cntEl)cntEl.textContent=`${ps.length} ${ps.length===1?'post':'posts'} · Hi, ${u.first}`;
  const clr=$('#wsrch-clr');
  if(clr)clr.hidden=!v;
  $('#wsbtn')?.classList.toggle('on',wSrchOpen||!!v.trim());
  const allBtn=$('.selbar .sel-all');
  if(allBtn)allBtn.setAttribute('onclick',`selectAllVisible(${JSON.stringify(visibleIds)})`);
}

function wall(){
 const u=U(),multi=canSwitchSec(u),sec=userSec(u),cnt=wFiltCount(u),hasQ=!!(filt.q&&filt.q.trim());
 const allSecPosts=db.posts.filter(p=>p.section==sec);
 const pinnedPosts=sortPosts(allSecPosts.filter(p=>p.pinned),'newest');
 const ps=sortPosts(allSecPosts.filter(p=>matchWallFilters(p,u)),wSort);
 const visibleIds=ps.map(p=>p.id);

 const secTasks=allSecPosts.filter(p=>isTaskType(p.type));
 const doneSet=getMyDoneSet(u);
 const doneCount=secTasks.filter(p=>doneSet.has(p.id)).length;
 const todoCount=secTasks.length-doneCount;

 const deletableCount=[...SEL_IDS].filter(pid=>{const p=db.posts.find(x=>x.id===pid);return p&&canEdit(p,u)}).length;
 const selBar=SEL_MODE?`<div class="selbar" role="region" aria-label="Selection actions">
   <div class="selbar-in">
     <button type="button" class="sel-x" aria-label="Cancel selection" onclick="exitSelMode()">${ic('x',18)}</button>
     <span class="sel-cnt"><b>${SEL_IDS.size}</b> selected</span>
     <button type="button" class="sel-all" onclick='selectAllVisible(${JSON.stringify(visibleIds)})'>${visibleIds.length>0&&visibleIds.every(id=>SEL_IDS.has(id))?'Deselect all':'Select all'}</button>
     <span class="grow"></span>
     <button type="button" class="sel-act grp" ${SEL_IDS.size<2?'disabled':''} onclick="groupSelectedCards()">${ic('layers',16)}<span>Group</span></button>
     <button type="button" class="sel-act del" ${deletableCount===0?'disabled':''} onclick="deleteSelectedCards()">${ic('trash',16)}<span>Delete${deletableCount>0?' ('+deletableCount+')':''}</span></button>
   </div>
 </div>`:'';

 const pinnedBanner=pinnedPosts.length&&!SEL_MODE?`<div class="pin-banner rise">
   <div class="pin-bhead">${ic('pin',14)}<span>Pinned</span><em>${pinnedPosts.length}</em></div>
   <div class="pin-strip">
     ${pinnedPosts.map(p=>`<button type="button" class="pin-card" style="--c:${sc(p.subject)}" onclick="openPost('${p.id}')">
       <span class="pin-sub">${esc(p.subject)}</span>
       <b>${esc(p.title)}</b>
       <small>${p.due?due(p.due):esc(p.type)}</small>
     </button>`).join('')}
   </div>
 </div>`:'';

 const top=`<div class="rise">
   <div class="w-toprow">
     <div class="w-id">
       <h2 class="w-sec">${esc(sec)}</h2>
       <span class="note" id="wall-count">${ps.length} ${ps.length===1?'post':'posts'} · Hi, ${esc(u.first)}</span>
     </div>
     <div class="w-actions">
       <div class="view-tog" role="group" aria-label="Wall layout">
         <button type="button" class="${wallView==='grid'?'on':''}" aria-label="Grid view" title="Grid view" onclick="wallView='grid';sfx('tap');render()">${ic('wall',15)}</button>
         <button type="button" class="${wallView==='agenda'?'on':''}" aria-label="Upcoming agenda view" title="Upcoming agenda" onclick="wallView='agenda';sfx('tap');render()">${ic('list',15)}</button>
       </div>
       <button type="button" id="wfbtn" class="fbtn ${(wFiltOpen||cnt)?'on':''}" onclick="togWFilt()" aria-expanded="${wFiltOpen}">${ic('filter',16)}<span>Filter</span>${cnt?`<em>${cnt}</em>`:''}</button>
       <button type="button" id="wsbtn" class="sbtn ${(wSrchOpen||hasQ)?'on':''}" onclick="togWSrch()" aria-label="Search wall" aria-expanded="${wSrchOpen}">${ic('search',16)}</button>
     </div>
   </div>
   <div class="chips qchips" role="group" aria-label="Quick filters">
     <button type="button" class="chip ${filt.doneMode==='all'&&!filt.dueSoon&&!filt.hasAtt&&!filt.noDue?'on':''}" style="--c:var(--ink)" onclick="filt.doneMode='all';filt.dueSoon=false;filt.hasAtt=false;filt.noDue=false;sfx('tap');render()">All</button>
     <button type="button" class="chip ${filt.doneMode==='todo'?'on':''}" style="--c:var(--acc)" onclick="togQuickChip('doneMode','todo')">To Do${secTasks.length?` <em>${todoCount}</em>`:''}</button>
     <button type="button" class="chip ${filt.doneMode==='done'?'on':''}" style="--c:#2f9e44" onclick="togQuickChip('doneMode','done')">Done${secTasks.length?` <em>${doneCount}</em>`:''}</button>
     <button type="button" class="chip ${filt.dueSoon?'on':''}" style="--c:#f76707" onclick="togQuickChip('dueSoon')">Due ≤ 3d</button>
     <button type="button" class="chip ${filt.hasAtt?'on':''}" style="--c:#0c8599" onclick="togQuickChip('hasAtt')">Has files</button>
     <button type="button" class="chip ${filt.noDue?'on':''}" style="--c:var(--mute)" onclick="togQuickChip('noDue')">No due</button>
   </div>
   ${pinnedBanner}
   <div class="fdrawer ${wFiltOpen?'open':''}" id="wfb"><div class="fdrawer-in"><div class="fbar">
     ${dd('sort',WALL_SORTS.map(([v,l])=>({v,l:'Sort: '+l})),wSort,v=>{wSort=v;render()})}
     ${multi?dd('sec',sections().map(s=>({v:s,l:'Section: '+s})),sec,v=>{filt.section=v;exitSelMode(false);render()}):''}
     ${dd('sub',[{v:'',l:'All subjects'},...POST_SUBJECTS.map(s=>({v:s,l:s,color:sc(s)}))],filt.subject,v=>{filt.subject=v;render()})}
     ${dd('typ',[{v:'',l:'All types'},...TYPES.map(t=>({v:t,l:t,color:TC[t]}))],filt.type,v=>{filt.type=v;render()})}
     ${hasFilt(u)?`<button type="button" class="fclr" onclick="resetFilt(U())">${ic('x',14)}<span>Reset</span></button>`:''}
   </div></div></div>
   <div class="fdrawer ${wSrchOpen?'open':''}" id="wsb"><div class="fdrawer-in"><div class="wsbar">
     <div class="srch grow">${ic('search',17)}<input id="wsrch-inp" type="search" placeholder="Search posts, subjects, authors, or comments…" value="${esc(filt.q)}" oninput="setWallSearch(this.value)"></div>
     <button type="button" id="wsrch-clr" class="fclr" ${filt.q?'':'hidden'} onclick="filt.q='';const i=$('#wsrch-inp');if(i)i.value='';setWallSearch('')">${ic('x',14)}<span>Clear</span></button>
   </div></div></div>
 </div>`;
 const bodyHtml=buildWallContent(ps,sec,u);
 return shell('',selBar+top+`<div id="wall-body">${bodyHtml}</div>`)}

const stackCard=(st,members,u)=>{
  const top=members[0];
  const col=sc(top.subject);
  const back1=members[1]?sc(members[1].subject):col;
  const back2=members[2]?sc(members[2].subject):back1;
  const lt=isLightCol(col);
  const selCount=members.filter(m=>SEL_IDS.has(m.id)).length;
  const allSel=selCount===members.length&&members.length>0;
  const partSel=selCount>0&&!allSel;
  const earliest=members.find(m=>m.due);
  const totalAtt=members.reduce((n,m)=>n+(m.att||[]).length,0);
  const totalCm=members.reduce((n,m)=>n+(m.c||[]).length,0);
  return`<div class="stack-wrap rise${allSel?' is-sel':''}${partSel?' part-sel':''}" style="--c:${col};--c1:${back1};--c2:${back2}">
    <i class="stk-layer stk-l2" aria-hidden="true"></i>
    <i class="stk-layer stk-l1" aria-hidden="true"></i>
    <article class="pc pc-stack${lt?' pc-light':''}${allSel?' is-sel':''}" style="--c:${col}" tabindex="0" role="button"
      onpointerdown="lpDown(event,'${top.id}')" onpointermove="lpMove(event)" onpointerup="lpUp()" onpointercancel="lpUp()"
      oncontextmenu="if(SEL_MODE){event.preventDefault()}"
      onclick="onStackTap(event,'${st.id}')" onkeydown="if(event.key=='Enter')onStackTap(event,'${st.id}')">
      <div class="pc-top">
        <span class="ptag stk-badge" style="--tc:var(--hi)">${ic('layers',13)} ${members.length} stacked</span>
        ${SEL_MODE
          ?`<span class="sel-chk${allSel?' on':partSel?' part':''}" aria-hidden="true">${allSel?ic('check',14):partSel?'–':''}</span>`
          :`<button class="dots" aria-label="Stack options" onclick="event.stopPropagation();stackMenu(this,'${st.id}')">${ic('dots',18)}</button>`}
      </div>
      <div class="pc-sub">${esc([...new Set(members.map(m=>m.subject))].join(' · '))}</div>
      <h3>${esc(st.title)}</h3>
      <div class="stk-preview">${members.slice(0,2).map(m=>`<span>• ${esc(m.title)}</span>`).join('')}</div>
      <div class="pc-foot">${earliest?due(earliest.due):'<span class="stk-cnt">Tap to open stack</span>'}<span class="cs">${totalAtt?`<span class="cc">${ic('clip',14)}${totalAtt}</span>`:''}<span class="cc">${ic('msg',14)}${totalCm}</span></span></div>
    </article>
  </div>`;
};

const card=(p,u)=>{
  const di=dueInfo(p.due),od=di&&di.overdue,col=sc(p.subject),lt=!od&&isLightCol(col);
  const isSel=SEL_IDS.has(p.id);
  const task=isTaskType(p.type),done=task&&isPostDone(p.id,u);
  const showMenu=canPin(u)||canEdit(p,u);
  const rx=p.rx||{};
  const gotCnt=Array.isArray(rx.got)?rx.got.length:0;
  const qCnt=Array.isArray(rx.q)?rx.q.length:0;
  return`<article class="pc rise${od?' overdue':''}${lt?' pc-light':''}${isSel?' is-sel':''}${done?' is-done':''}" data-pid="${p.id}" style="--c:${col}" tabindex="0" role="button"
    onpointerdown="lpDown(event,'${p.id}')" onpointermove="lpMove(event)" onpointerup="lpUp()" onpointercancel="lpUp()"
    oncontextmenu="if(SEL_MODE){event.preventDefault()}"
    onclick="onCardTap(event,'${p.id}')" onkeydown="if(event.key=='Enter')onCardTap(event,'${p.id}')">
    <div class="pc-top">
      <span class="ptag" style="--tc:${TC[p.type]}">${esc(shortType(p.type))}</span>
      <div class="pc-top-r">
        ${p.pinned?`<span class="pc-pin" title="Pinned">${ic('pin',12)}</span>`:''}
        ${SEL_MODE
          ?`<span class="sel-chk${isSel?' on':''}" aria-hidden="true">${isSel?ic('check',14):''}</span>`
          :`${task?`<button type="button" class="done-chk ${done?'on':''}" aria-label="${done?'Mark as to do':'Mark as done'}" title="${done?'Done':'Mark as Done'}" onclick="toggleTaskDone('${p.id}',event)">${done?ic('check',13):''}</button>`:''}
            ${showMenu?`<button class="dots" aria-label="Post options" onclick="event.stopPropagation();postMenu(this,'${p.id}')">${ic('dots',18)}</button>`:''}`}
      </div>
    </div>
    <div class="pc-sub">${esc(p.subject)}</div>
    <h3>${esc(p.title)}</h3>
    ${p.clarify?`<div class="pc-clar">${ic('help',12)} Clarification needed</div>`:''}
    <div class="pc-foot">${due(p.due)}<span class="cs">${gotCnt?`<span class="cc">${ic('thumb',13)}${gotCnt}</span>`:''}${qCnt?`<span class="cc">${ic('help',13)}${qCnt}</span>`:''}${(p.att||[]).length?`<span class="cc">${ic('clip',14)}${p.att.length}</span>`:''}<span class="cc">${ic('msg',14)}${(p.c||[]).length}</span></span></div>
  </article>`;
};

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
function setMemberSearch(v){
  mq=v;
  const body=$('#mem-body');
  if(body)body.innerHTML=buildMembersBody();
}
function buildMembersBody(){
  const keys=['online','idle','dnd','offline'],byName=(a,b)=>name(a.x).localeCompare(name(b.x));
  const q=mq.trim().toLowerCase();
  const base=db.users.filter(x=>(rf=='all'||rgrp(x)==rf)&&(sf=='all'||x.section==sf)&&(!q||(name(x)+' '+(x.section||'')+' '+(x.subjects||[]).join(' ')+' '+ROLES[x.role]).toLowerCase().includes(q))).map(x=>({x,s:stOf(x.id)}));
  const list=(mf=='all'?base:base.filter(a=>a.s==mf)).sort((a,b)=>keys.indexOf(a.s)-keys.indexOf(b.s)||byName(a,b));
  if(!list.length)return`<div class="empty rise"><div class="e-ic">${ic('users',28)}</div><b>No matching members</b><span>Try adjusting your search or filter selections.</span></div>`;
  const row=({x,s})=>{
    const subLine=[x.section,(x.subjects||[]).slice(0,3).join(', ')+((x.subjects||[]).length>3?` +${x.subjects.length-3}`:'')].filter(Boolean).join(' · ')||(s=='offline'&&pres[x.id]?'Last active '+ago(pres[x.id].t):'');
    return`<div class="mem-row" tabindex="0" role="button" onclick="openViewProfile('${x.id}')" onkeydown="if(event.key=='Enter')openViewProfile('${x.id}')">
      ${av(x,s)}
      <div class="mem-info">
        <div class="mem-name"><b>${esc(name(x))}</b>${x.id===me?'<span class="mem-you">You</span>':''}</div>
        <div class="mem-sub"><span class="mem-role ${x.role}">${esc(roleLabel(x))}</span>${subLine?`<span class="mem-sep">·</span><span>${esc(subLine)}</span>`:''}</div>
      </div>
      <div class="mem-right">
        <span class="sl ${s}">${STAT_SHORT[s]}</span>
        ${ic('chevr',16)}
      </div>
    </div>`;
  };
  return`<div class="mem-list rise">${list.map(row).join('')}</div>`;
}
function members(){
  const keys=['online','idle','dnd','offline'],cnt=mFiltCount();
  const baseAll=db.users.filter(x=>(rf=='all'||rgrp(x)==rf)&&(sf=='all'||x.section==sf)).map(x=>({x,s:stOf(x.id)}));
  const scnt=k=>k=='all'?baseAll.length:baseAll.filter(a=>a.s==k).length;
  const st=stOf(me);
  return shell('',`
  <div class="mem-head rise">
    <div>
      <h2 class="w-sec">Directory</h2>
      <span class="note">${db.users.length} ${db.users.length===1?'person':'people'} in class</span>
    </div>
    <button type="button" class="ystat-pill" onclick="myStatus(this)" aria-label="Change your status">
      <i class="dot s ${st}"></i>
      <span>${STAT_SHORT[st]}</span>
      ${ic('chev',15)}
    </button>
  </div>
  <div class="mem-controls rise">
    <div class="srch grow">${ic('search',16)}<input type="search" placeholder="Find classmate, teacher, or subject…" value="${esc(mq)}" oninput="setMemberSearch(this.value)"></div>
    <button type="button" id="mfbtn" class="fbtn ${(mFiltOpen||cnt)?'on':''}" onclick="togMFilt()" aria-expanded="${mFiltOpen}">${ic('filter',16)}<span>Filter</span>${cnt?`<em>${cnt}</em>`:''}</button>
  </div>
  <div class="fdrawer ${mFiltOpen?'open':''}" id="mfb"><div class="fdrawer-in"><div class="fbar">
    ${dd('msec',[{v:'all',l:'All sections'},...sections().map(s=>({v:s,l:'Section: '+s}))],sf,v=>{sf=v;render()})}
    ${dd('mstat',[{v:'all',l:'All statuses ('+scnt('all')+')'},...keys.map(k=>({v:k,l:STAT_SHORT[k]+' ('+scnt(k)+')',color:SCOL[k]}))],mf,v=>{mf=v;render()})}
    ${dd('mrole',RG.map(([k,l])=>({v:k,l})),rf,v=>{rf=v;render()})}
    ${cnt?`<button type="button" class="fclr" onclick="resetMFilt()">${ic('x',14)}<span>Clear</span></button>`:''}
  </div></div></div>
  <div id="mem-body">${buildMembersBody()}</div>`);
}

/* ---------- Profile / settings / about / admin ---------- */
const profileSummaryLine=(tu,postsCount,commentsCount)=>{
  const isAdm=tu.role==='admin';
  const third=isAdm
    ?`${sections().length} ${sections().length===1?'section':'sections'}`
    :(tu.subjects&&tu.subjects.length?`${tu.subjects.length} ${tu.subjects.length===1?'subject':'subjects'}`:(tu.section||'DGA'));
  return`${postsCount} ${postsCount===1?'post':'posts'} · ${commentsCount} ${commentsCount===1?'comment':'comments'} · ${esc(third)}`;
};

/* ---------- View Other Member Profile Sheet ---------- */
function openViewProfile(uidTarget){
  if(!uidTarget||!userById(uidTarget))return;
  if(uidTarget===me){
    detail=null;openStackId=null;viewProfileId=null;
    go('profile');
    return;
  }
  detail=null;openStackId=null;composing=false;
  viewProfileId=uidTarget;
  sfx('pop');
  render();
}

const profileDetailSheet=(tu,viewer)=>{
  const st=stOf(tu.id),isAdm=tu.role==='admin';
  const rawAv=tu.av||defaultAbsFor(tu);
  const bannerBg=AV_BG[typeof rawAv.bg=='number'?rawAv.bg:0]?.[1]||AV_BG[0][1];
  const uPosts=db.posts.filter(p=>p.uid==tu.id).sort((a,b)=>b.t-a.t);
  const uComments=[];
  db.posts.forEach(p=>(p.c||[]).forEach(c=>{if(c.uid==tu.id)uComments.push({c,p})}));
  uComments.sort((a,b)=>(b.c.t||0)-(a.c.t||0));
  const joined=tu.t?new Date(tu.t).toLocaleDateString([],{month:'short',day:'numeric',year:'numeric'}):'Member';
  const recentItems=[
    ...uPosts.slice(0,4).map(p=>`<div class="p-act" role="button" tabindex="0" onclick="viewProfileId=null;openPost('${p.id}')"><i class="dotc" style="--c:${TC[p.type]}"></i><div class="ub"><b>${esc(p.title)}</b><small>${esc(p.type)} · ${esc(p.subject)} · ${ago(p.t)}</small></div>${ic('chevr',16)}</div>`),
    ...uComments.slice(0,4).map(({c,p})=>`<div class="p-act" role="button" tabindex="0" onclick="viewProfileId=null;openPost('${p.id}')"><span class="p-act-ic">${ic('msg',15)}</span><div class="ub"><b>“${esc(c.text)}”</b><small>On ${esc(p.title)} · ${c.t?ago(c.t):''}</small></div>${ic('chevr',16)}</div>`)
  ];
  return`<div class="back" onclick="if(event.target==this)closeSheet()"><div class="sheet vp-sheet">
    <div class="vp-banner ${isAdm?'adm-banner':''}" style="background:${bannerBg}">
      <button type="button" class="iconbtn glass" aria-label="Close" onclick="closeSheet()">${ic('x',20)}</button>
    </div>
    <div class="vp-body">
      <div class="vp-av">${av(tu,st,1)}</div>
      <div class="vp-head">
        <h3>${esc(name(tu))}</h3>
        <span class="sl ${st}">${STAT[st]}</span>
      </div>
      <div class="p-badges" style="justify-content:flex-start">
        <span class="p-badge ${isAdm?'crown':'acc'}">${isAdm?ic('shield',13):''} ${roleLabel(tu)}</span>
        ${tu.section?`<span class="p-badge">${esc(tu.section)}</span>`:''}
      </div>
      ${tu.bio?`<p class="p-bio" style="text-align:left;margin:.45rem 0 .45rem">${esc(tu.bio)}</p>`:''}
      <p class="p-inline-stats" style="text-align:left">${profileSummaryLine(tu,uPosts.length,uComments.length)}</p>
      <div class="card" style="margin:.85rem 0 0;padding:.85rem">
        <div class="p-meta-list">
          <div class="p-mrow"><span>ID</span><b><button type="button" class="p-copy" onclick="copyId('${esc(tu.id)}')">${esc(tu.id)} ${ic('copy',14)}</button></b></div>
          <div class="p-mrow"><span>Role</span><b>${roleLabel(tu)}</b></div>
          ${tu.section?`<div class="p-mrow"><span>Section</span><b>${esc(tu.section)}</b></div>`:''}
          ${(tu.subjects&&tu.subjects.length)?`<div class="p-mrow"><span>Subjects</span><b>${esc(tu.subjects.join(', '))}</b></div>`:''}
          <div class="p-mrow"><span>Joined</span><b>${joined}</b></div>
        </div>
      </div>
      <div class="card" style="margin:.85rem 0 0;padding:.85rem">
        <h4 style="margin:0 0 .35rem">Recent activity</h4>
        ${recentItems.length?recentItems.join(''):`<p class="note" style="margin:.35rem 0 0">No public posts or comments yet.</p>`}
      </div>
    </div>
  </div></div>`;
};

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

  const sec=userSec(u);
  const secTasks=db.posts.filter(p=>p.section===sec&&isTaskType(p.type));
  const doneSet=getMyDoneSet(u);
  const doneTasksCount=secTasks.filter(p=>doneSet.has(p.id)).length;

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
        ${secTasks.length?`<div class="p-mrow"><span>Tasks completed</span><b>${doneTasksCount} of ${secTasks.length}</b></div>`:''}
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
      <p class="p-inline-stats">${profileSummaryLine(u,myPosts.length,myCommentsList.length)}${secTasks.length?` · ${doneTasksCount}/${secTasks.length} tasks done`:''}</p>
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
function settings(){
  const u=U(),mo=cfg.mode||'auto',ac=cfg.acc||ACC[0][1],so=cfg.sfx!==false,vol=cfg.vol??60;
  return shell('',`
  <div class="set-head rise">
    <h2 class="w-sec">Settings</h2>
    <span class="note">Preferences &amp; workspace</span>
  </div>
  <button class="set-account rise" onclick="go('profile')">
    ${av(u,stOf(u.id),0)}
    <div class="ub">
      <b>${esc(name(u))}</b>
      <small>${esc(roleLabel(u))}${u.section?' · '+esc(u.section):''}</small>
    </div>
    <span class="set-pill">Profile ${ic('chevr',15)}</span>
  </button>

  <div class="set-sec rise">
    <div class="set-stitle">Display &amp; Theme</div>
    <div class="set-card pad">
      <div class="themes">${[['light','Light'],['dark','Dark'],['auto','System']].map(([k,l])=>`<button type="button" class="tt ${mo==k?'on':''}" onclick="pref('mode','${k}',this)"><i class="pv ${k}"></i><span>${l}</span></button>`).join('')}</div>
      <div class="set-divider"></div>
      <div class="between" style="margin-bottom:.6rem"><span class="set-lbl">Accent color</span><small class="note">${ACC.find(x=>x[1]===ac)?.[0]||'Custom'}</small></div>
      <div class="swatches">${ACC.map(([n,h])=>`<button type="button" class="sw ${ac==h?'on':''}" style="--c:${h}" aria-label="${n}" title="${n}" onclick="pref('acc','${h}',this)">${ic('check',15)}</button>`).join('')}</div>
    </div>
  </div>

  <div class="set-sec rise">
    <div class="set-stitle">Notifications</div>
    <div class="set-card">
      <div class="set-row">
        <span class="set-ic acc">${ic('bell',18)}</span>
        <div class="ub"><b>What's new popup banner</b><small>Show a banner when you open the wall; bell badge stays on</small></div>
        <button type="button" class="switch ${cfg.notifBanner!==false?'on':''}" role="switch" aria-checked="${cfg.notifBanner!==false}" aria-label="What's new popup banner" onclick="togNotifBanner(this)"><i></i></button>
      </div>
    </div>
  </div>

  <div class="set-sec rise">
    <div class="set-stitle">Audio Feedback</div>
    <div class="set-card">
      <div class="set-row">
        <span class="set-ic">${ic('sound',18)}</span>
        <div class="ub"><b>Interface sounds</b><small>Subtle audio cues for taps and alerts</small></div>
        <button type="button" class="switch ${so?'on':''}" role="switch" aria-checked="${so}" aria-label="Sound effects" onclick="togSfx(this)"><i></i></button>
      </div>
      <div class="set-row col">
        <div class="between"><span class="set-lbl">Volume</span><small class="set-val" id="vl">${vol}%</small></div>
        <input class="rng" type="range" min="0" max="100" value="${vol}" style="--v:${vol}%" oninput="vol(this)" onchange="sfx('ok')" aria-label="Volume">
      </div>
    </div>
  </div>

  <div class="set-sec rise">
    <div class="set-stitle">Connection &amp; Workspace</div>
    <div class="set-card">
      <div class="set-row">
        <span class="set-ic ok">${ic('link',18)}</span>
        <div class="ub"><b>Database synced</b><small>Connected to Supabase</small></div>
        <span class="sl online">Active</span>
      </div>
      <button type="button" class="set-row act" onclick="go('connect')">
        <span class="set-ic">${ic('key',18)}</span>
        <div class="ub"><b>Project credentials</b><small>Update Supabase URL or anon key</small></div>
        ${ic('chevr',17)}
      </button>
      ${u.role=='admin'?`<button type="button" class="set-row act" onclick="go('admin')">
        <span class="set-ic acc">${ic('shield',18)}</span>
        <div class="ub"><b>Admin workbench</b><small>Manage members, posts &amp; sections</small></div>
        ${ic('chevr',17)}
      </button>`:''}
      <button type="button" class="set-row act" onclick="go('about')">
        <span class="set-ic">${ic('info',18)}</span>
        <div class="ub"><b>About DGA Wall</b><small>Version &amp; guide</small></div>
        ${ic('chevr',17)}
      </button>
    </div>
  </div>`);
}
const about=()=>shell('About',`<button class="link goback" onclick="go('settings')">${ic('back',16)} Settings</button><div class="card rise"><h3>DGA Wall</h3><p>A calm, shared space built for our class so deadlines, reminders, and updates stay easy to find instead of getting buried in long chats.</p><p><b>Students</b> can check upcoming tasks, open attachments, and join discussions. <b>Class officers</b> keep everyone aligned with timely updates. <b>Teachers</b> share lessons and guidance for their subjects, while <b>Admins</b> look after sections, roles, and overall wall setup.</p><p class="note">Everything stays synced through a Supabase project so your class space stays organized and accessible.</p></div>`);
const aList=()=>db.users.filter(x=>(ar=='all'||rgrp(x)==ar)&&(!aq||(name(x)+' '+x.id).toLowerCase().includes(aq.toLowerCase()))).sort((a,b)=>name(a).localeCompare(name(b))).map(x=>`<div class="user">${av(x,stOf(x.id))}<div class="ub"><b>${esc(name(x))}</b><div class="note">${esc(x.id)}${x.section?' · '+x.section:''}</div></div><div class="rolebox">${dd('role',Object.entries(ROLES).map(([k,v])=>({v:k,l:v})),x.role,v=>setRole(x.id,v))}</div><button class="iconbtn" aria-label="More" data-id="${esc(x.id)}" onclick="userMenu(this)">${ic('dots',18)}</button></div>`).join('')||`<p class="note">No matches.</p>`;
const drawAList=()=>{const l=$('#alist');if(l)l.innerHTML=aList()};
function adminTab(){
 if(at=='mem'){
   const filtered=db.users.filter(x=>(ar=='all'||rgrp(x)==ar)&&(!aq||(name(x)+' '+x.id).toLowerCase().includes(aq.toLowerCase())));
   return`<div class="adm-box rise">
     <div class="adm-toolbar">
       <div class="srch grow">${ic('search',17)}<input placeholder="Filter by name or ID…" value="${esc(aq)}" oninput="aq=this.value;drawAList()"></div>
       <span class="adm-count">${filtered.length} shown</span>
     </div>
     <div class="chips" style="margin:.55rem 0 .2rem">${RG.map(([k,l])=>`<button class="chip ${ar==k?'on':''}" style="--c:var(--acc)" onclick="ar='${k}';render()">${l}</button>`).join('')}</div>
     <div id="alist">${aList()}</div>
   </div>`;
 }
 if(at=='posts'){
   const ps=[...db.posts].sort((a,b)=>b.t-a.t);
   return ps.length?`<div class="adm-box rise">
     <div class="adm-bhead"><h3>All Wall Posts</h3><span>${ps.length} total</span></div>
     ${ps.map(p=>`<div class="arow">
       <span class="adm-tag" style="--c:${sc(p.subject)}">${esc(shortType(p.type))}</span>
       <div class="ub"><b>${esc(p.title)}</b><small>${esc(p.subject)} · ${esc(p.section)} · ${esc(p.by)} · ${ago(p.t)}${(p.att||[]).length?' · '+p.att.length+' file'+(p.att.length>1?'s':''):''}</small></div>
       <button class="iconbtn" title="Pin/Unpin" aria-label="Pin post" onclick="togglePinPost('${p.id}')">${ic('pin',17)}</button>
       <button class="iconbtn" title="Open" aria-label="Open post" onclick="openPost('${p.id}')">${ic('eye',17)}</button>
       <button class="iconbtn" title="Delete" aria-label="Delete post" onclick="delPost('${p.id}')">${ic('trash',17)}</button>
     </div>`).join('')}
   </div>`:`<div class="empty rise"><b>No posts yet</b></div>`;
 }
 if(at=='setup'){
   return`<div class="adm-box rise">
     <div class="adm-bhead"><h3>Class Sections</h3><span>${sections().length} active</span></div>
     ${sections().map(s=>{const pn=db.posts.filter(p=>p.section==s).length,un=db.users.filter(x=>x.section==s).length;return`<div class="arow"><div class="ub"><b>${esc(s)}</b><small>${un} ${un===1?'member':'members'} · ${pn} ${pn===1?'post':'posts'}</small></div>${!pn&&!un&&sections().length>1?`<button class="iconbtn" aria-label="Remove section" data-s="${esc(s)}" onclick="delSection(this.dataset.s)">${ic('trash',18)}</button>`:''}</div>`}).join('')}
     <form class="row" onsubmit="addSection(event)" style="margin-top:.85rem"><input name="s" placeholder="Add a section (e.g. GRACE)" required maxlength="30"><button class="btn sm" style="flex:0 0 auto">Add section</button></form>
   </div>
   <div class="adm-box rise">
     <div class="adm-bhead"><h3>Supabase Endpoint</h3><button type="button" class="link" onclick="copyId('${esc(sbCfg().url)}')">Copy URL</button></div>
     <p class="note">Share this Project URL and your anon key with classmates, or hardcode them in <code>SUPA</code> inside <code>app.js</code>.</p>
     <div class="code">${esc(sbCfg().url)}</div>
   </div>`;
 }
 const on=db.users.filter(x=>stOf(x.id)!='offline').length;
 const cmn=db.posts.reduce((n,p)=>n+(p.c||[]).length,0);
 const fl=db.posts.reduce((n,p)=>n+(p.att||[]).length,0);
 const flagged=db.posts.filter(p=>p.clarify);
 const bySub=POST_SUBJECTS.map(s=>[s,db.posts.filter(p=>p.subject==s).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const rc={student:0,teacher:0,admin:0};db.users.forEach(x=>rc[rgrp(x)]++);
 const recent=[...db.posts].sort((a,b)=>b.t-a.t).slice(0,4);
 return`
 <div class="adm-ledger rise">
   <div><span>Members</span><b>${db.users.length}</b><small>${on} active now</small></div>
   <div><span>Posts</span><b>${db.posts.length}</b><small>${sections().length} ${sections().length===1?'section':'sections'}</small></div>
   <div><span>Comments</span><b>${cmn}</b><small>${fl} attachments</small></div>
 </div>
 ${flagged.length?`<div class="adm-box adm-alert rise">
   <div class="adm-bhead"><h3>${ic('help',16)} Needs Clarification</h3><span>${flagged.length}</span></div>
   ${flagged.map(p=>`<div class="arow" role="button" tabindex="0" onclick="openPost('${p.id}')"><div class="ub"><b>${esc(p.title)}</b><small>${esc(p.subject)} · Flagged${p.clarifyBy?' by '+esc(p.clarifyBy):''}</small></div>${ic('chevr',16)}</div>`).join('')}
 </div>`:''}
 <div class="adm-box rise">
   <div class="adm-bhead"><h3>Roster Breakdown</h3><button type="button" class="link" onclick="at='mem';render()">Manage roles</button></div>
   <div class="adm-kv">
     <div><span>Students</span><b>${rc.student}</b></div>
     <div><span>Teachers &amp; Advisers</span><b>${rc.teacher}</b></div>
     <div><span>Admins</span><b>${rc.admin}</b></div>
   </div>
 </div>
 <div class="adm-box rise">
   <div class="adm-bhead"><h3>Subject Activity</h3><span>${bySub.length} active</span></div>
   ${bySub.length?`<div class="adm-sublist">${bySub.map(([s,n])=>`<div class="adm-subpill"><i class="mdot" style="background:${sc(s)}"></i><span>${esc(s)}</span><b>${n}</b></div>`).join('')}</div>`:`<p class="note">No posts recorded yet.</p>`}
 </div>
 <div class="adm-box rise">
   <div class="adm-bhead"><h3>Recent Activity</h3>${db.posts.length?`<button type="button" class="link" onclick="at='posts';render()">All posts</button>`:''}</div>
   ${recent.length?recent.map(p=>`<div class="arow" role="button" tabindex="0" onclick="openPost('${p.id}')"><span class="adm-tag" style="--c:${sc(p.subject)}">${esc(shortType(p.type))}</span><div class="ub"><b>${esc(p.title)}</b><small>${esc(p.by)} · ${ago(p.t)}</small></div>${ic('chevr',16)}</div>`).join(''):`<p class="note">Nothing posted yet.</p>`}
 </div>`;
}
function admin(){
 const u=U();if(u.role!='admin')return shell('Admin',`<div class="empty"><b>Admins only</b></div>`);
 const seg=`<div class="adm-nav rise">${[['over','Summary'],['mem','Members'],['posts','Posts'],['setup','Setup']].map(([k,l])=>`<button class="${at==k?'on':''}" onclick="at='${k}';render()">${l}</button>`).join('')}</div>`;
 return shell('',`<div class="adm-top rise"><button class="link goback" onclick="go('settings')">${ic('back',16)} Settings</button><h2>Admin Workbench</h2></div>${seg}${adminTab()}`);
}
const delSection=s=>mutate(d=>{d.sections=d.sections.filter(x=>x!=s)},'Section removed');
const userMenu=btn=>{const id=btn.dataset.id,u=U();openMenu(btn,[{l:'Reset password',ic:'key',fn:()=>resetPw(id)},...(id!=u.id?[{l:'Remove account',ic:'trash',danger:1,fn:()=>delUser(id)}]:[])],{align:'right',w:190})};

/* ---------- Actions ---------- */
const applyTheme=()=>{const m=cfg.mode||'auto',d=m=='auto'?matchMedia('(prefers-color-scheme:dark)').matches:m=='dark',r=document.documentElement;r.dataset.theme=d?'dark':'light';r.style.setProperty('--acc',cfg.acc||ACC[0][1]);const t=document.querySelector('meta[name=theme-color]');if(t)t.content=cfg.acc||ACC[0][1]};
const pref=(k,v,el)=>{cfg[k]=v;save_();applyTheme();if(el){el.parentNode.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));el.classList.add('on');if(k==='acc'){const lbl=el.closest('.set-card')?.querySelector('.set-divider + .between small');if(lbl)lbl.textContent=ACC.find(x=>x[1]===v)?.[0]||'Custom'}}};
const togSfx=el=>{const on=!el.classList.contains('on');el.classList.toggle('on',on);el.setAttribute('aria-checked',on);cfg.sfx=on;save_();if(on)sfx('ok')};
const togNotifBanner=el=>{const on=!el.classList.contains('on');el.classList.toggle('on',on);el.setAttribute('aria-checked',on);cfg.notifBanner=on;save_();if(!on)hideWhatsNewBanner();toast(on?"What's new banner enabled":'Banner hidden (bell badge kept)')};
const vol=el=>{cfg.vol=+el.value;el.style.setProperty('--v',el.value+'%');$('#vl').textContent=el.value+'%';save_()};
const keyRole=k=>{try{return JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role}catch{return''}};
const doConnect=e=>{const f=fd(e);run(async()=>{const url=f.get('url').trim().replace(/\/+$/,''),key=f.get('key').trim();
 if(!/^https:\/\/[^\s/]+$/i.test(url))throw new Error('Project URL should look like https://abcd.supabase.co');
 if(/^sb_secret_/.test(key)||keyRole(key)==='service_role')throw new Error('That is a secret key. Use the anon / publishable key instead.');
 const old=cfg;cfg={...cfg,url,key};delete cfg.token;delete cfg.gist;
 try{const r=await sb('/rest/v1/wall?select=id&id=eq.main');if(!r.length)await sb('/rest/v1/wall?on_conflict=id',{method:'POST',headers:UPSERT,body:JSON.stringify({id:'main',data:{users:[],posts:[],sections:['CHASTE']}})});await load(true)}
 catch(err){cfg=old;throw err}
 save_();go('auth')},'Connected')};
const login=(u,isNew)=>{me=u.id;LS.set('cw_me',me);A.pend=null;_snap=buildSnap(db,u);persistSnap(u);beat(undefined,true);celebrate(isNew?"You're Set!":'Welcome Back!',isNew?`Hi ${u.first}, let's get started.`:`Good to see you, ${u.first}.`,()=>go('wall'))};
const doLogin=e=>{const f=fd(e),adm=A.adm;run(async()=>{await load(true);const id=f.get('id').trim(),u=db.users.find(x=>x.id==id);if(!u||u.pw!=await hash(id,f.get('pw')))throw new Error('Wrong ID or password.');if(adm){if(u.role!='admin')throw new Error('This account is not an admin. Use Member login.');if(await hash('passkey',(f.get('key')||'').trim())!==ADMIN_HASH)throw new Error('Wrong admin passkey.');login(u,false);return}if(u.role=='admin'){A.pend=u.id;render();return}login(u,false)})};
const doAdminKey=e=>{const f=fd(e);run(async()=>{if(await hash('passkey',f.get('key').trim())!==ADMIN_HASH)throw new Error('Wrong admin passkey.');const u=db.users.find(x=>x.id==A.pend);if(!u)throw new Error('Account not found.');login(u,false)})};
const doSignup=e=>{const f=fd(e);run(async()=>{const id=f.get('id').trim(),r=A.role,kind=r=='admin'?(f.get('as')||'student'):r,st=kind=='student',tch=kind=='teacher'||r=='adviser';
 if(r=='admin'&&await hash('passkey',(f.get('key')||'').trim())!==ADMIN_HASH)throw new Error('Wrong admin passkey.');
 if(st&&!/^\d{12}$/.test(id))throw new Error('LRN must be exactly 12 digits.');
 if(kind=='teacher'&&!f.getAll('sub').length)throw new Error('Pick at least one subject.');
 await load(true);if(db.users.some(x=>x.id==id))throw new Error('That ID already has an account.');
 const u={id,last:f.get('last').trim(),first:f.get('first').trim(),mi:(f.get('mi')||'').trim().toUpperCase(),role:r,section:(st||r=='adviser')?f.get('section'):'',subjects:tch?f.getAll('sub'):[],pw:await hash(id,f.get('pw')),t:Date.now()};if(r=='admin')u.as=kind;db.users.push(u);await save();login(u,true)})};
const doPost=e=>{if(busy)return;const f=fd(e);if(!rateOk(500))return;const u=U(),sec=canSwitchSec(u)?e.target.dataset.sec:u.section,eid=editing,rawType=f.get('type'),rawSub=f.get('subject'),base={type:TYPES.includes(rawType)?rawType:TYPES[0],subject:cleanStr(rawSub,60)||SUBJECTS[0],title:cleanStr(f.get('title'),100),body:cleanStr(f.get('body'),2500),due:/^\d{4}-\d{2}-\d{2}$/.test(f.get('due')||'')?f.get('due'):''};if(!base.title){CSTEP=0;setComposeStep(1);$('#ptitle')?.focus();toast('Add a title first.',1);return;}
 const btn=$('#c-pub-btn'),backBtn=$('#c-back-btn'),origHtml=btn?btn.innerHTML:'';
 if(btn){btn.disabled=true;btn.classList.add('loading');btn.innerHTML=`<span class="btn-spin"></span><span>${eid?'Saving…':'Publishing…'}</span>`}
 if(backBtn)backBtn.disabled=true;
 run(async()=>{let made=null;try{
  const up=await putAtts(PEND.filter(a=>!a.g));if(up)made=up;
  const atts=PEND.map(a=>({id:a.id,name:a.name,type:a.type,size:a.size,k:a.k,th:a.th,g:a.g||up.gid,fn:a.g?a.fn:up.map[a.id]}));
  await load(true);let gone=[];
  if(eid){const p=db.posts.find(x=>x.id==eid);if(!p)throw new Error('That post no longer exists.');if(!(u.role=='admin'||p.uid==u.id))throw new Error('You can only edit your own posts.');gone=(p.att||[]).filter(x=>!atts.some(y=>y.id==x.id));Object.assign(p,base,{edited:Date.now(),att:atts})}
  else db.posts.push({id:uid(),uid:u.id,by:name(u),section:sec,...base,t:Date.now(),c:[],att:atts,rx:{},pinned:false,clarify:false});
  await save();made=null;composing=false;editing=null;PEND=[];render();if(gone.length)dropAtts(gone)}
  catch(err){if(made)rmObjects(made.done);throw err}
  finally{if(btn&&document.body.contains(btn)){btn.disabled=false;btn.classList.remove('loading');btn.innerHTML=origHtml}if(backBtn&&document.body.contains(backBtn))backBtn.disabled=false}},eid?'Saved':'Published')};
const doCm=(e,id)=>{const f=fd(e);if(!rateOk(400))return;const txt=cleanStr(f.get('text'),300);if(!txt)return;const u=U();sheetBottom=true;mutate(d=>{const p=d.posts.find(p=>p.id==id);if(!p)throw new Error('That post no longer exists.');(p.c=p.c||[]).push({id:uid(),uid:u.id,by:name(u),text:txt,t:Date.now()})})};
const delPost=async id=>{if(await ask({title:'Delete this post?',msg:'Its photos and files will be deleted too.',ok:'Delete',danger:1})){let dead=[];if(await mutate(d=>{const p=d.posts.find(x=>x.id==id);dead=(p&&p.att)||[];d.posts=d.posts.filter(x=>x.id!=id);if(Array.isArray(d.stacks)){for(const st of d.stacks){if(Array.isArray(st.postIds))st.postIds=st.postIds.filter(pid=>pid!=id)}d.stacks=d.stacks.filter(st=>Array.isArray(st.postIds)&&st.postIds.length>=2)}if(detail==id)detail=null;if(openStackId&&!(d.stacks||[]).some(st=>st.id===openStackId))openStackId=null},'Deleted'))dropAtts(dead)}};
const delCm=(pid,cid)=>mutate(d=>{const p=d.posts.find(p=>p.id==pid);if(p)p.c=(p.c||[]).filter(c=>c.id!=cid)});
const doProfile=e=>{const f=fd(e),id=me;mutate(d=>Object.assign(d.users.find(u=>u.id==id),{first:f.get('first').trim(),last:f.get('last').trim(),mi:(f.get('mi')||'').trim().toUpperCase(),bio:(f.get('bio')||'').trim()}),'Profile updated')};
const setRole=async(id,r)=>{if(id==me&&r!='admin'&&!await ask({title:'Remove your own admin access?',msg:'You will not be able to open the admin panel anymore.',ok:'Yes, change it',danger:1})){render();return}mutate(d=>{const x=d.users.find(u=>u.id==id);if(!x)throw new Error('Member not found.');x.role=r},'Role updated')};
const delUser=async id=>{if(await ask({title:'Remove this account?',msg:'They will need to sign up again.',ok:'Remove',danger:1}))mutate(d=>d.users=d.users.filter(u=>u.id!=id),'Removed')};
const resetPw=async id=>{const p=await ask({title:'Reset password',msg:'Type a new password for this member (6+ characters).',input:'text',ph:'New password',min:6,ok:'Reset'});if(p&&p.length>=6)run(async()=>{await load(true);db.users.find(u=>u.id==id).pw=await hash(id,p);await save()},'Password reset')};
const addSection=e=>{const f=fd(e),s=f.get('s').trim();mutate(d=>{if(!d.sections.includes(s))d.sections.push(s)},'Section added')};
const logout=()=>{beat('offline',true);me=null;LS.set('cw_me',null);A={mode:'login',role:null,pend:null,adm:false,as:'student'};go('auth')};
const refresh=()=>run(async()=>{const u=U(),prev=_snap||buildSnap(db,u);await load(true);if(u){detectChanges(prev,db,u);_snap=buildSnap(db,u);persistSnap(u)}render()},'Updated');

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
(async()=>{
  if(hasGist()&&(me||LS.get('cw_seen'))){
    route='boot';render();
    try{
      await load();
      route=me&&U()?'wall':'auth';
      if(route=='wall'){
        const u=U();
        const savedSnap=LS.get('cw_snap_'+u.id,null);
        if(savedSnap){
          detectChanges({
            posts:new Map(Object.entries(savedSnap.posts||{}).map(([k,v])=>[k,{...v,cIds:new Set(v.cIds||[])}])),
            users:new Set(savedSnap.users||[])
          },db,u);
        }
        _snap=buildSnap(db,u);
        persistSnap(u);
        beat();
      }
    }catch(e){route='auth';toast(e.message,1)}
    fresh=true;
  }else if(hasGist())route='welcome';
  else if(LS.get('cw_seen'))route='connect';
  render();
  if(route==='wall'&&unreadNotifCount()>0){
    setTimeout(()=>showWhatsNewBanner(),450);
  }
})();
