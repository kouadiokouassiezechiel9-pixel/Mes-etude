try{const t=localStorage.getItem('edu-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}
const I=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
const ICO={grid:I('<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'),
home:I('<path d="M4 11 12 4l8 7v9H4v-9Z"/><path d="M10 20v-6h4v6"/>'),
school:I('<path d="M3 21h18M5 21V9l7-5 7 5v12"/><path d="M10 21v-6h4v6"/>'),
users:I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c2 .6 3.2 2.3 3.5 5.2"/>'),
user:I('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'),
check:I('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m8 12.2 2.8 2.8 5.4-5.6"/>'),
cal:I('<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
edit:I('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m14.5 7.5 3 3"/>'),
file:I('<path d="M6 3h8l4.5 4.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>'),
bell:I('<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z"/><path d="M10 21h4"/>'),
sun:I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>'),
list:I('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
out:I('<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M15 8l4 4-4 4M19 12H9"/>')};
const TI={dash:'grid',home:'home',adm:'school',eta:'school',usr:'user',prs:'user',classes:'users',pres:'check',edt:'cal',notes:'edit',bul:'file',ann:'bell',appel:'list',saisie:'edit',suivi:'grid',vs:'check',clv:'school'};
function toggleTheme(){const d=document.documentElement,dk=d.dataset.theme?d.dataset.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches;d.dataset.theme=dk?'light':'dark';try{localStorage.setItem('edu-theme',d.dataset.theme)}catch(e){}}
const hero=(a,em,p,btn,right)=>`<div class="hero"><div><h2>${a} <em>${em}</em></h2><p>${p}</p>${btn||''}</div>${right||''}</div>`;
const ini=n=>esc((n.trim()[0]||'?').toUpperCase());
const avs=l=>l.length?`<div class="avs">${l.slice(0,4).map(s=>`<i>${ini(s.name)}</i>`).join('')}${l.length>4?`<i class="more">+${l.length-4}</i>`:''}</div>`:'';
function countUp(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;document.querySelectorAll('.kpi b,.cu').forEach(el=>{if(el.childNodes.length!=1)return;const m=el.textContent.match(/^(\d+(?:,\d+)?)(.*)$/);if(!m)return;const to=parseFloat(m[1].replace(',','.')),dec=(m[1].split(',')[1]||'').length,t0=performance.now();(function s(t){const p=Math.min(1,(t-t0)/700),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec).replace('.',',')+m[2];if(p<1)requestAnimationFrame(s)})(t0)})}
let lastKey='',lastAl=null;
const isP=()=>(acc()||{}).role=='parent';
const isDel=()=>rl()=='eleve'&&!isP()&&!!sid&&!!cur()&&cur().deleg==sid;
const yr=()=>{const d=new Date(),y=d.getFullYear();return d.getMonth()>=7?y+'-'+(y+1):(y-1)+'-'+y};
const parentsOf=id=>S.accounts.filter(a=>a.role=='parent'&&(a.links||[]).some(l=>l.sid==id));
const wa=t=>{t=String(t||'').replace(/\D/g,'');return t.length==10?'225'+t:t};
function side(){
  const U=acc();if(!U)return'';
  const d=new Date(),mo=d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}),dow=(d.getDay()+6)%7,r=rl(),sup=niv()=='sup';
  const sc=mySched();
  let n=[];
  if(r=='eleve'&&sid)n=S.att.filter(a=>a.cls==cls&&(a.rec[sid]=='Absent'||a.rec[sid]=='Justifiée')).slice(-2).reverse().map(a=>(sup?'Absence enregistrée le '+a.date+' ('+a.subject+')':'Alerte absence : '+(isP()?me().name.split(' ')[0]+' était absent(e)':'absence enregistrée')+' le '+a.date+' ('+a.subject+')')).concat(S.evals.filter(e=>e.cls==cls&&e.pub&&e.g[sid]!==undefined).slice(-3).reverse().map(e=>'Nouvelle note publiée : '+e.name)).concat(S.evals.filter(e=>e.cls==cls&&e.corr&&e.corrPub).slice(-2).reverse().map(e=>'Correction disponible : '+e.name));
  else if(r=='prof'){const ids=myAffs().map(a=>a.id);S.evals.filter(e=>ids.includes(e.aff)&&!e.pub).slice(-3).forEach(e=>n.push('Notes non publiées : '+e.name))}
  else if(r=='educ'||r=='dir'){const q=mine().reduce((t,c)=>t+(c.req||[]).length,0);if(q)n.push(q+' demande(s) d’inscription à confirmer');
    if(r=='dir'){const p=S.users.filter(u=>u.et==U.et&&u.st=='En attente').length;if(p)n.push(p+' compte(s) du personnel à valider')}
    S.ann.filter(a=>!a.et||a.et==U.et).slice(0,3).forEach(a=>n.push(a.txt))}
  else if(r=='admin'){const q=S.etabs.filter(e=>e.st=='En attente').length;if(q)n.push(q+' établissement(s) à valider');S.log.slice(0,3).forEach(l=>n.push(l.t))}
  else S.ann.filter(a=>!a.et||a.et==U.et).slice(0,3).forEach(a=>n.push(a.txt));
  const cal=r=='admin'?'':`<h3>${mo[0].toUpperCase()+mo.slice(1)}</h3><div class="cal">${DAYS.map((x,i)=>{const dt=new Date(d);dt.setDate(d.getDate()-dow+i);return`<div class="${i==dow?'on':''}"><small>${x.slice(0,3)}</small><b>${dt.getDate()}</b><u>${'•'.repeat(Math.min(dayCount(sc,dt),3))}</u></div>`}).join('')}</div>
  <h4>Prochains cours</h4>${upcoming(sc,4).length?upcoming(sc,4).map(t=>`<div class="it"><b>${t.day} ${t.start}–${t.end}</b><span>${esc(cn(t.cls))} · ${esc(t.subject)}${t.type?' · '+t.type:''}${t.room?' · '+esc(t.room):''}</span></div>`).join(''):'<div class="it"><span>Aucun cours programmé.</span></div>'}`;
  return`${cal}<h4 style="${r=='admin'?'margin-top:0':''}">Notifications</h4>${n.length?n.map(t=>`<div class="it${t.startsWith('Alerte')?' al':''}">${esc(t)}</div>`).join(''):'<div class="it"><span>Rien de nouveau.</span></div>'}`;
}

/* ---------- état et données ---------- */
const K='edusuivi-ci-v2';
let S,role='prof',tab='dash',cls,sid,affId,evId,dr={},drKey='',dAff='';
const uid=()=>Math.random().toString(36).slice(2,8);
const DAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
const ST=['Présent','Absent','En retard','Justifiée'];
const f=n=>n==null?'–':n.toFixed(2).replace('.',',');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toISOString().slice(0,10);
function seed(){return{ver:3,classes:[],students:[],affs:[],ues:[],att:[],sched:[],evals:[]}}
const guessLevel=n=>{const t=nz(n);return/terminale|\btle\b/.test(t)?'Tle':/2nde|seconde|\b2de\b/.test(t)?'2nde':/1(ere|re)\b|premiere/.test(t)?'1ère':(t.match(/\b([3-6])\s*(e|eme)\b/)||[])[1]?(t.match(/\b([3-6])\s*(e|eme)\b/)[1]+'e'):''};
/* Ancien modèle (une classe par professeur, avec owner et subject) → classe officielle + affectation. Rien n’est perdu : les identifiants de classe sont conservés. */
function migrate(){
  if(S.ver>=3)return;
  S.affs=S.affs||[];S.ues=S.ues||[];
  S.etabs.forEach(e=>{if(!e.niv)e.niv='sec';if(e.compens===undefined)e.compens=false});
  S.accounts.forEach(a=>{if(a.role=='staff')a.role='dir'});
  const map={};
  S.classes.forEach(c=>{
    if(c.owner){const a={id:'af'+c.id,cls:c.id,prof:c.owner,subject:c.subject||'Matière',coef:+c.coef||1,ue:null};S.affs.push(a);map[c.id]=a}
    if(!c.et){const o=S.accounts.find(x=>x.id==c.owner);if(o&&o.et)c.et=o.et}
    c.level=c.level||guessLevel(c.name);c.educs=c.educs||[];c.req=c.req||[];c.deleg=c.deleg||null;
    delete c.owner;delete c.subject;delete c.coef});
  const tie=x=>{const a=map[x.cls];if(a&&!x.aff)x.aff=a.id};
  S.evals.forEach(tie);S.att.forEach(tie);S.sched.forEach(x=>{const a=map[x.cls];if(a){if(!x.aff)x.aff=a.id;if(!x.owner)x.owner=a.prof}});
  S.users.forEach(u=>{u.r=u.r||'prof';u.st=u.st||'Actif'});
  S.accounts.forEach(a=>{if((a.role=='prof'||a.role=='dir'||a.role=='educ')&&!S.users.some(u=>u.id==a.id))S.users.push({id:a.id,name:a.name,subject:a.subject||'–',et:a.et,r:a.role,st:'Actif'})});
  S.ver=3}
function load(){try{S=JSON.parse(localStorage.getItem(K))}catch(e){}if(!S||!S.classes)S=seed();ensureX();migrate();
  try{const v=localStorage.getItem('edu-term');TM=v===null?termNow():+v}catch(e){TM=termNow()}
  cls=S.classes[0]?.id;sid=S.students[0]?.id}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){toast('Enregistrement impossible : le stockage du navigateur est plein.')}}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
const cur=()=>S.classes.find(c=>c.id==cls);
const stu=c=>S.students.filter(s=>s.cls==(c||cls)).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
const me=()=>S.students.find(s=>s.id==sid);
const attOf=id=>{const s=S.students.find(x=>x.id==id);return s?S.att.filter(a=>a.cls==s.cls):[]};
const recs=(id,l)=>(l||attOf(id)).map(a=>a.rec[id]).filter(Boolean);
const absN=(id,l)=>recs(id,l).filter(r=>r=='Absent'||r=='Justifiée').length;
function rate(id,l){const r=recs(id,l);return r.length?Math.round(r.filter(x=>x=='Présent'||x=='En retard').length/r.length*100)+' %':'–'}
function setTerm(n){TM=n;try{localStorage.setItem('edu-term',n)}catch(e){}render()}
function setWho(v){
  if(rl()=='prof'){const a=myAffs().find(x=>x.id==v);if(!a)return;affId=a.id;cls=a.cls}
  else if(rl()=='eleve'){if(isP()){const s=S.students.find(x=>x.id==v&&(acc().links||[]).some(l=>l.sid==x.id));if(!s)return;sid=v;cls=s.cls}else{const l=(acc().links||[]).find(l=>l.cls==v&&l.sid);if(!l)return;cls=v;sid=l.sid}}
  else{if(!mine().some(c=>c.id==v))return;cls=v}
  evId=undefined;drKey='';render()}
function go(t){tab=t;render()}

const NEEDS={dash:1,pres:1,notes:1,appel:1,saisie:1,vs:1};
function gate(){
  if(role=='prof'&&!myAffs().length)return`<div class="card"><b>Aucune affectation pour le moment.</b><p class="mu">La ${W('dir').toLowerCase()} doit vous affecter à une ${W('clsL')} et à une matière. Dès que ce sera fait, vos ${W('clssL')}, vos évaluations et votre emploi du temps apparaîtront ici.</p></div>`;
  if(role=='educ'&&!mine().length)return'<div class="card"><b>Aucune classe ne vous est confiée.</b><p class="mu">La direction doit vous confier une ou plusieurs classes. Elles apparaîtront ici dès que ce sera fait.</p></div>';
  return''}
function render(){
  const U=acc();document.body.classList.toggle('out',!U);$('who').style.display=U?'flex':'none';
  if(!U){$('nav').innerHTML='';$('rb').innerHTML='';$('side').innerHTML='';$('app').innerHTML=auth();return}
  role=ROLEMAP[U.role]||'eleve';$('me').textContent=U.name;
  const rb=`<button data-l="Thème clair ou sombre" title="Thème" onclick="toggleTheme()">${ICO.sun}<span>Thème</span></button><button data-l="Déconnexion" title="Déconnexion" onclick="logout()">${ICO.out}<span>Sortir</span></button>`;
  const su=SELF(U);
  if(su&&role!='admin'&&su.st!='Actif'){$('nav').innerHTML='';$('rb').innerHTML=rb;$('sel').style.display='none';$('side').innerHTML='';
    $('app').innerHTML=su.st=='Suspendu'?'<div class="card"><b>Ce compte est suspendu.</b><p class="mu">Contactez l’administration.</p></div>':'<div class="card"><b>Compte en attente de validation.</b><p class="mu">La direction de votre établissement doit valider votre inscription. Revenez après sa confirmation.</p></div>';return}
  normTM();
  if(role=='prof'){const a=curAff()||myAffs()[0];affId=a?a.id:undefined;cls=a?a.cls:undefined}
  else if(role!='eleve'&&!mine().some(c=>c.id==cls))cls=(mine()[0]||{}).id;
  const tabs=TABS();if(!tabs.some(t=>t[0]==tab))tab=tabs[0][0];
  $('nav').innerHTML=tabs.map(t=>`<button class="${tab==t[0]?'on':''}" data-l="${t[1]}" title="${t[1]}" onclick="go('${t[0]}')">${ICO[TI[t[0]]]}<span>${t[1]}</span></button>`).join('');
  $('rb').innerHTML=rb;
  const mk=mine();$('sel').style.display=role=='admin'||!mk.length?'none':'';
  $('sel').innerHTML=role=='prof'?myAffs().map(a=>`<option value="${a.id}" ${a.id==affId?'selected':''}>${esc(cn(a.cls))} · ${esc(a.subject)}</option>`).join(''):isP()?(U.links||[]).filter(l=>l.sid).map(l=>{const s=S.students.find(x=>x.id==l.sid),c=S.classes.find(x=>x.id==l.cls);return s&&c?`<option value="${s.id}" ${s.id==sid?'selected':''}>${esc(s.name)} · ${esc(c.name)}</option>`:''}).join(''):mk.map(c=>`<option value="${c.id}" ${c.id==cls?'selected':''}>${esc(c.name)}</option>`).join('');
  const V={dash,classes,pres,edt,notes,bul,home,appel,saisie,vs:appel,...VIEWS}[tab],g=gate();
  $('app').innerHTML=g&&tab!='ann'?g:(NEEDS[tab]&&!cls)?'<p class="empty">Aucune '+W('clsL')+' sélectionnée.</p>':V();
  $('side').innerHTML=side();
  const k=role+tab;if(k!=lastKey){lastKey=k;const c=$('cols');c.classList.remove('anim');void c.offsetWidth;c.classList.add('anim');countUp();
    document.querySelectorAll('.vb i').forEach(i=>{const h=i.style.height;i.style.height='0';requestAnimationFrame(()=>requestAnimationFrame(()=>i.style.height=h))})}
}
function $(s){return document.querySelector('#'+s)}

/* ---------- suppression avec nettoyage complet (notes, présences, PDF, liens, emploi du temps) ---------- */
function rmFiles(evs){evs.forEach(e=>[e.subj,e.corr].forEach(m=>m&&IDB.del(m.fid)))}
function wipeEvals(l){rmFiles(l);const ids=new Set(l.map(e=>e.id));S.evals=S.evals.filter(e=>!ids.has(e.id))}
function dropAff(id){wipeEvals(S.evals.filter(e=>e.aff==id));S.att=S.att.filter(a=>a.aff!=id);S.sched=S.sched.filter(t=>t.aff!=id);S.affs=S.affs.filter(a=>a.id!=id)}
function delAff(id){if(!ok('dir'))return toast('Action non autorisée');const a=S.affs.find(x=>x.id==id);if(!a||!mine().some(c=>c.id==a.cls))return;
  if(!confirm('Retirer cette affectation avec ses évaluations, notes, PDF, présences et cours ?'))return;
  dropAff(id);evId=undefined;lg('Affectation retirée : '+cn(a.cls)+' · '+a.subject);save();render()}
function delUE(id){if(!ok('dir'))return toast('Action non autorisée');const u=S.ues.find(x=>x.id==id);if(!u||!mine().some(c=>c.id==u.cls))return;
  if(!confirm('Supprimer cette UE et ses enseignements (notes, PDF, présences, cours) ?'))return;
  S.affs.filter(a=>a.ue==id).forEach(a=>dropAff(a.id));S.ues=S.ues.filter(x=>x.id!=id);save();render()}
function delCls(id){if(!ok('dir'))return toast('Action non autorisée');if(!mine().some(c=>c.id==id))return;
  if(!confirm('Supprimer cette '+W('clsL')+' avec sa liste, ses affectations, notes, PDF, présences et cours ?'))return;
  S.affs.filter(a=>a.cls==id).forEach(a=>dropAff(a.id));wipeEvals(S.evals.filter(e=>e.cls==id));
  S.ues=S.ues.filter(u=>u.cls!=id);S.classes=S.classes.filter(c=>c.id!=id);S.students=S.students.filter(s=>s.cls!=id);S.sched=S.sched.filter(t=>t.cls!=id);S.att=S.att.filter(a=>a.cls!=id);S.ann=(S.ann||[]).filter(a=>a.cls!=id);
  S.accounts.forEach(a=>{if(a.links)a.links=a.links.filter(l=>l.cls!=id)});
  if(cls==id)cls=mine()[0]?.id;evId=undefined;save();render()}
function delStu(id){const st=S.students.find(s=>s.id==id);if(!st||!canCls(S.classes.find(c=>c.id==st.cls)))return toast('Action non autorisée');
  S.students=S.students.filter(s=>s.id!=id);S.classes.forEach(c=>{if(c.deleg==id)c.deleg=null});
  S.evals.forEach(e=>{delete e.g[id]});S.att.forEach(a=>{delete a.rec[id]});S.accounts.forEach(a=>{if(a.links)a.links=a.links.filter(l=>l.sid!=id)});save();render()}
function lineChart(labels,series){
  const W=560,H=210,L=34,R=30,T=14,B=30,n=labels.length,x=i=>L+(n==1?(W-L-R)/2:i*(W-L-R)/(n-1)),y=v=>T+(1-v/20)*(H-T-B);
  const grid=[0,5,10,15,20].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${L-8}" y="${y(v)+4}" class="gt" text-anchor="end">${v}</text>`).join('');
  const lb=labels.map((t,i)=>`<text x="${x(i)}" y="${H-8}" class="gt" text-anchor="middle">${esc(t)}</text>`).join('');
  const ss=series.map((s,k)=>{const pts=s.vals.map((v,i)=>v==null?null:[x(i),y(Math.max(0,Math.min(20,v))),v]).filter(Boolean);if(!pts.length)return'';
    const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
    const area=k==0&&pts.length>1?`<path d="${d} L${pts[pts.length-1][0].toFixed(1)} ${y(0)} L${pts[0][0].toFixed(1)} ${y(0)}Z" style="fill:${s.c};opacity:.12"/>`:'';
    return area+`<path class="${s.dash?'':'ln'}" pathLength="1" d="${d}" style="fill:none;stroke:${s.c};stroke-width:3;stroke-linecap:round;stroke-linejoin:round${s.dash?';stroke-dasharray:6 6':''}"/>`+pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" style="fill:var(--sf);stroke:${s.c};stroke-width:2.5"><title>${f(p[2])}</title></circle>`).join('')}).join('');
  return`<svg viewBox="0 0 ${W} ${H}" class="lc" role="img" aria-label="Courbe d’évolution des moyennes">${grid}${lb}${ss}</svg><div class="lg2">${series.map(s=>`<span><i style="background:${s.c}"></i>${esc(s.n)}</span>`).join('')}</div>`}
const evAvg=e=>{const v=Object.values(e.g).filter(x=>x!==''&&x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length/e.max*20:null};
const evPer=e=>!TM||evT(e)==TM;
function evoClass(){const ev=S.evals.filter(e=>e.aff==affId&&evPer(e));if(ev.length<2)return'<p class="empty">Créez au moins deux évaluations pour voir l’évolution de la '+W('clsL')+'.</p>';
  return lineChart(ev.map(e=>e.name.slice(0,10)),[{n:'Moyenne de la '+W('clsL'),c:'var(--g)',vals:ev.map(evAvg)}])}
function evoStu(){const ev=S.evals.filter(e=>e.cls==cls&&e.pub&&e.g[sid]!==undefined&&evPer(e));if(!ev.length)return'<p class="empty">Aucune note publiée pour cette période.</p>';
  return lineChart(ev.map(e=>e.name.slice(0,10)),[{n:W('eleve'),c:'var(--g)',vals:ev.map(e=>e.g[sid]/e.max*20)},{n:'Moyenne de la '+W('clsL'),c:'var(--o)',dash:1,vals:ev.map(evAvg)}])}

/* ---------- tableau de bord du professeur (sur son affectation) ---------- */
function dash(){
  const a=curAff(),c=cur(),l=stu(),m=l.map(s=>avgA(s.id,a)).filter(x=>x!=null),t=m.length;
  const mc=t?m.reduce((x,y)=>x+y,0)/t:null,pc=t?Math.round(m.filter(x=>x>=10).length/t*100):null;
  const hi=m.filter(x=>x>=14).length,mid=m.filter(x=>x>=10&&x<14).length,lo=m.filter(x=>x<10).length,P=n=>t?Math.round(n/t*100):0;
  const at=S.att.filter(x=>x.aff==a.id),r=at.flatMap(x=>Object.values(x.rec)),pr=r.length?Math.round(r.filter(x=>x=='Présent'||x=='En retard').length/r.length*100):null;
  const next=nextCourse(mySched()),evs=S.evals.filter(e=>e.aff==a.id),ls=evs.slice(-1)[0],on=pc==null?0:Math.round(pc/100*30);
  return`${hero('Bonjour, voici',esc(c.name)+' · '+esc(a.subject),myAffs().length+' affectation(s). '+l.length+' '+W('elevesL')+' dans cette '+W('clsL')+'.','<button class="btn o" onclick="go(\'pres\')">Faire l’appel</button>',avs(l))}
  <div class="row">${termSeg()}</div>
  <div class="g3">
   <div class="card"><div class="ch">${W('eleves')}<span class="tag">${l.length}</span></div>${l.length?`<div class="mem">${l.slice(0,6).map(s=>`<div><i>${ini(s.name)}</i>${esc(s.name.split(' ')[0])}</div>`).join('')}</div>`:`<p class="empty">Aucun ${W('eleveL')} : la liste est tenue par ${niv()=='sup'?'la scolarité':'l’éducateur ou la direction'}.</p>`}</div>
   <div class="card"><div class="ch">Moyenne en ${esc(a.subject)}</div><div class="big"><span class="cu">${f(mc)}</span><small>/20</small></div>
    <div class="seg3">${t?[[hi,'var(--g)'],[mid,'#8fd6b8'],[lo,'var(--o)']].filter(x=>x[0]).map(x=>`<i style="flex:${x[0]} 1 0;background:${x[1]}"></i>`).join(''):'<i style="flex:1;background:var(--gt)"></i>'}</div>
    <div class="lg2"><span><i style="background:var(--g)"></i>${P(hi)} % ≥ 14</span><span><i style="background:#8fd6b8"></i>${P(mid)} % de 10 à 14</span><span><i style="background:var(--o)"></i>${P(lo)} % sous 10</span></div></div>
   <div class="card"><div class="ch">Moyennes par ${W('eleveL')}</div>${l.length?`<div class="vb">${l.slice(0,8).map(s=>{const x=avgA(s.id,a);return`<div><u><i style="height:${x==null?0:Math.max(x*5,4)}%"></i></u>${esc(s.name.split(' ')[0])}<b>${f(x)}</b></div>`}).join('')}</div>`:`<p class="empty">Aucun ${W('eleveL')}.</p>`}</div>
  </div>
  <div class="g2" style="margin-top:14px">
   <div class="card"><div class="ch">Réussite et ${niv()=='sup'?'assiduité':'présence'}<span class="tag">${esc(a.subject)}</span></div><div class="big"><span class="cu">${pc==null?'–':pc+' %'}</span><small>de réussite</small></div>
    <div class="dots">${Array.from({length:30},(_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}</div>
    <div class="tiles"><div><b class="cu">${evs.length}</b>Évaluation(s)</div><div><b>${pr==null?'–':pr+' %'}</b>Taux de présence</div></div></div>
   <div class="card dk"><div class="ch">Prochain cours</div>${next?`<div class="nx">${next.day} ${next.start}–${next.end}<small>${esc(cn(next.cls))} · ${esc(next.subject)}</small></div>`:'<div class="nx">Aucun cours programmé</div>'}<div class="mu">Dernière évaluation : ${ls?esc(ls.name)+(ls.pub?' (publiée)':' (non publiée)'):'aucune'}</div></div>
  </div>
  <div class="card" style="margin-top:14px"><div class="ch">Évolution, évaluation par évaluation</div>${evoClass()}</div>`;
}

/* ---------- classes et élèves ---------- */
const clsSeg=()=>role!='prof'&&mine().length>1?`<div class="row"><div class="seg">${mine().map(c=>`<button class="${c.id==cls?'on':''}" onclick="pickCls('${c.id}')">${esc(c.name)}</button>`).join('')}</div></div>`:'';
function pickCls(id){if(!mine().some(c=>c.id==id))return;cls=id;evId=undefined;drKey='';render()}
function classes(){
  if(role=='prof')return classesRO();
  if(!ok('dir','educ'))return'<p class="empty">Accès non autorisé.</p>';
  const c=cur(),mg=canCls(c),ks=mine(),sup=niv()=='sup';
  const t=`<h2>${role=='educ'?'Élèves et délégués':W('classes')}</h2>`;
  if(!ks.length)return t+`<p class="empty">Aucune ${W('clsL')} pour le moment.${role=='dir'?' Créez-la dans « '+W('cl2')+' ».':''}</p>`;
  return`${t}<div class="card tw"><table><tr><th>${W('cls')}</th><th>Niveau</th><th>Effectif</th><th>Code d’accès</th><th></th></tr>${ks.map(k=>`<tr><td>${esc(k.name)}</td><td>${esc(k.level||'–')}</td><td>${stu(k.id).length}</td><td><span class="tag o">${k.code}</span></td><td><button class="btn s sm" onclick="pickCls('${k.id}')">${k.id==cls?'Liste affichée':'Voir la liste'}</button></td></tr>`).join('')}</table>
  <p class="mu">Les ${W('elevesL')}${sup?'':' et les parents'} rejoignent avec le code d’accès et leur ${W('mat').toLowerCase()}. Chaque ${W('clsL')} a une seule liste officielle.</p></div>
  ${c?`${clsSeg()}<div class="card"><h3 style="margin-top:0">Liste : ${esc(c.name)} <span class="tag">${stu().length} ${W('elevesL')}</span></h3>
  <div class="row"><input id="sn" placeholder="Nom et prénoms"><input id="sm" placeholder="${W('mat')}"><button class="btn" onclick="addStu()">Ajouter</button><input type="file" accept=".csv,.txt" onchange="impCSV(this)" title="CSV : nom;matricule">${stu().length?'<button class="btn s sm" onclick="exportList()">Exporter la liste</button>':''}</div>
  ${stu().length?`<div class="tw"><table><tr><th>Nom</th><th>${W('mat')}</th><th>Délégué</th><th></th></tr>${stu().map(s=>`<tr><td>${esc(s.name)}</td><td>${esc(s.mat)}</td><td>${c.deleg==s.id?`<span class="tag o">Délégué</span> <button class="btn s sm" onclick="setDel('')">Retirer le rôle</button>`:`<button class="btn s sm" onclick="setDel('${s.id}')">Nommer délégué</button>`}</td><td><button class="btn d sm" onclick="delStu('${s.id}')">Retirer</button></td></tr>`).join('')}</table></div>`:`<p class="empty">Aucun ${W('eleveL')}. Ajoutez la liste ci-dessus ou importez un fichier CSV : sans liste, les professeurs ne peuvent ni créer d’évaluation ni saisir de notes.</p>`}</div>`:''}${reqCard()}`;
}
/* le professeur consulte ses classes en lecture seule */
function classesRO(){
  const as=myAffs(),c=cur(),a=curAff();
  return`<h2>Mes ${W('clssL')}</h2><div class="card tw"><table><tr><th>${W('cls')}</th><th>Matière</th><th>Coef.</th><th>Effectif</th><th>Délégué</th><th></th></tr>${as.map(x=>`<tr><td>${esc(cn(x.cls))}</td><td>${esc(x.subject)}</td><td>${x.coef}</td><td>${stu(x.cls).length}</td><td>${esc((S.students.find(s=>s.id==(S.classes.find(k=>k.id==x.cls)||{}).deleg)||{}).name||'–')}</td><td><button class="btn s sm" onclick="setWho('${x.id}')">${x.id==affId?'Affichée':'Afficher'}</button></td></tr>`).join('')}</table>
  <p class="mu">La liste d’une ${W('clsL')} est tenue par ${niv()=='sup'?'la scolarité':'l’éducateur ou la direction'} : vous la consultez, sans la modifier.</p></div>
  ${c?`<div class="card"><h3 style="margin-top:0">${esc(c.name)} · ${esc(a.subject)} <span class="tag">${stu().length} ${W('elevesL')}</span></h3>${stu().length?`<div class="tw"><table><tr><th>Nom</th><th>${W('mat')}</th><th>Moyenne</th></tr>${stu().map(s=>`<tr><td>${esc(s.name)}${c.deleg==s.id?' <span class="tag o">Délégué</span>':''}</td><td>${esc(s.mat)}</td><td>${f(avgA(s.id,a))}</td></tr>`).join('')}</table></div>`:'<p class="empty">La liste de cette '+W('clsL')+' est vide : aucune évaluation ne peut être créée pour l’instant.</p>'}</div>`:''}`;
}
function addStu(){const c=cur();if(!canCls(c))return toast('Action non autorisée');
  const n=$('sn').value.trim(),m=$('sm').value.trim();if(!n||!m)return toast('Saisissez le nom et le '+W('mat').toLowerCase());
  if(stu().some(s=>s.mat.toLowerCase()==m.toLowerCase()))return toast('Ce '+W('mat').toLowerCase()+' est déjà dans la liste');
  S.students.push({id:'s'+uid(),name:n,mat:m,cls});save();render();toast(W('eleve')+' ajouté')}
function setDel(id){const c=cur();if(!canCls(c))return toast('Action non autorisée');if(id&&!stu().some(s=>s.id==id))return;c.deleg=id||null;save();render();toast(id?'Délégué nommé. Il peut faire l’appel et saisir les notes que le professeur lui confie.':'Rôle de délégué retiré')}

/* ---------- présences ---------- */
const pres=()=>rl()=='eleve'?presEleve():appel();
function presEleve(){const l=S.att.filter(a=>a.cls==cls&&a.rec[sid]);return`<h2>${isP()?'Présences de '+esc(me().name.split(' ')[0]):'Mes '+(niv()=='sup'?'assiduités':'présences')}</h2><div class="grid"><div class="kpi"><b>${rate(sid)}</b><span>Taux de présence</span></div><div class="kpi"><b>${absN(sid)}</b><span>Absences</span></div></div><div class="card tw">${l.length?`<table><tr><th>Date</th><th>Matière</th><th>Statut</th></tr>${l.map(a=>`<tr><td>${a.date}</td><td>${esc(a.subject)}${a.type?' · '+a.type:''}</td><td><span class="tag ${a.rec[sid]=='Absent'?'r':a.rec[sid]=='En retard'?'o':''}">${a.rec[sid]}</span></td></tr>`).join('')}</table>`:'<p class="empty">Aucune présence enregistrée.</p>'}</div>`}
/* contexte de l’appel : professeur → son affectation ; délégué → la matière choisie ; éducateur → vie scolaire */
function appelCtx(){
  if(ok('prof')){const a=curAff();return a?{aff:a.id,sub:a.subject}:null}
  if(ok('educ')&&canCls(cur()))return{aff:null,sub:'Vie scolaire'};
  if(ok('eleve')&&isDel()){const l=S.affs.filter(a=>a.cls==cls);if(!l.length)return null;if(!l.some(a=>a.id==dAff))dAff=l[0].id;const a=l.find(x=>x.id==dAff);return{aff:a.id,sub:a.subject,list:l}}
  return null}
function appel(){
  const x=appelCtx();
  if(!x)return rl()=='eleve'&&!isDel()?'<p class="empty">Accès réservé au délégué de la '+W('clsL')+'.</p>':rl()=='eleve'?'<p class="empty">Aucune matière n’est encore affectée à votre '+W('clsL')+'.</p>':'<p class="empty">Accès non autorisé.</p>';
  const sup=niv()=='sup',d=($('pd')||{}).value||today(),ty=sup?(($('pty')||{}).value||'CM'):'',key=cls+'|'+(x.aff||'vs')+'|'+d+'|'+ty,l=stu(),del=rl()=='eleve';
  const same=a=>a.cls==cls&&(a.aff||null)==(x.aff||null)&&(a.type||'')==ty;
  if(drKey!=key){drKey=key;const ex=S.att.find(a=>same(a)&&a.date==d);dr=ex?Object.fromEntries(Object.entries(ex.rec).filter(y=>y[1]!='Présent')):{}}
  const nab=l.filter(s=>dr[s.id]=='Absent'||dr[s.id]=='Justifiée').length,nr=l.filter(s=>dr[s.id]=='En retard').length;
  const hist=S.att.filter(a=>a.cls==cls&&(a.aff||null)==(x.aff||null)).slice().reverse();
  const al=!sup&&lastAl&&lastAl.key==key?lastAl.ids.map(i=>S.students.find(s=>s.id==i)).filter(Boolean):[];
  const title=rl()=='educ'?'Vie scolaire : appel du jour':'Faire l’appel';
  return`<h2>${title}</h2>
  <div class="card"><div class="row"><input type="date" id="pd" value="${d}" onchange="render()">${x.list?`<select onchange="dAff=this.value;drKey='';render()">${x.list.map(a=>`<option value="${a.id}" ${a.id==x.aff?'selected':''}>${esc(a.subject)}</option>`).join('')}</select>`:`<span class="tag">${esc(x.sub)}</span>`}${sup?`<select id="pty" onchange="render()">${SEANCES.map(s=>`<option ${s==ty?'selected':''}>${s}</option>`).join('')}</select>`:''}${del?'<span class="tag o">Délégué</span>':'<button class="btn s sm" onclick="exportPres()">Exporter en CSV</button>'}</div>
  <div class="hint">Touchez seulement les <b>absents</b>. Tous les autres ${W('elevesL')} seront automatiquement marqués présents à la validation.${rl()=='educ'?' Cet appel de vie scolaire est indépendant de l’appel des cours.':''}</div>
  ${l.length?`<div class="acount"><span><b>${l.length-nab}</b> présent(s)</span><span><b class="r">${nab}</b> absent(s)</span><span><b class="o">${nr}</b> en retard</span></div>
  ${l.map(s=>{const v=dr[s.id],ab=v=='Absent'||v=='Justifiée';return`<div class="arow ${ab?'ab':v?'lt':''}"><i class="av">${ini(s.name)}</i><span class="nm">${esc(s.name)}${ab||v?'':' <small class="mu">présent</small>'}</span><div class="seg">${[['Absent','Absent','a'],['En retard','Retard','l'],['Justifiée','Justifiée','j']].map(t=>`<button class="${v==t[0]?'on '+t[2]:''}" onclick="setSt('${s.id}','${t[0]}')">${t[1]}</button>`).join('')}</div></div>`}).join('')}
  <div class="row" style="margin-top:12px"><button class="btn" onclick="savePres()">Valider l’appel (${nab} absent${nab>1?'s':''})</button></div>`:`<p class="empty">La liste de cette ${W('clsL')} est vide : l’appel est impossible.</p>`}</div>
  ${al.length?`<div class="card" style="border-left:5px solid var(--r)"><div class="ch">Absences enregistrées<span class="tag r">${al.length}</span></div><p class="mu" style="margin-top:0">Les parents inscrits sur My School sont alertés dans leur espace. Vous pouvez aussi les prévenir sur WhatsApp :</p>${al.map(s=>{const P=parentsOf(s.id),tel=(P.find(p=>p.tel)||{}).tel||'',msg=encodeURIComponent('My School : '+s.name+' ('+cur().name+') a été absent(e) le '+lastAl.d+' en '+x.sub+'.');return`<div class="row" style="justify-content:space-between"><span>${esc(s.name)} <span class="mu">${P.length?P.length+' parent(s) alerté(s)':'aucun parent inscrit'}</span></span><a class="btn s sm" target="_blank" rel="noopener" href="https://wa.me/${wa(tel)}?text=${msg}">Prévenir sur WhatsApp</a></div>`}).join('')}</div>`:''}
  <h3>Historique</h3><div class="card tw">${hist.length?`<table><tr><th>Date</th>${sup?'<th>Séance</th>':''}<th>Présents</th><th>Absents</th><th>Saisi par</th></tr>${hist.map(a=>{const v=Object.values(a.rec);return`<tr><td>${a.date}</td>${sup?`<td>${a.type||'–'}</td>`:''}<td>${v.filter(y=>y=='Présent'||y=='En retard').length}</td><td>${v.filter(y=>y=='Absent'||y=='Justifiée').length}</td><td>${esc(a.by||'Professeur')}</td></tr>`}).join('')}</table>`:'<p class="empty">Aucune feuille validée pour le moment.</p>'}
  ${hist.length&&!del?`<h3>Taux par ${W('eleveL')}</h3>${stu().map(s=>`<div class="row"><span style="width:150px">${esc(s.name)}</span><b>${rate(s.id,hist)}</b><span class="mu">${absN(s.id,hist)} absence(s)</span></div>`).join('')}`:''}</div>`;
}
function setSt(id,t){if(!appelCtx())return;if(dr[id]==t)delete dr[id];else dr[id]=t;const y=window.scrollY;render();window.scrollTo(0,y)}
function savePres(date,type){const x=appelCtx();if(!x)return toast('Action non autorisée');if(!stu().length)return toast('La liste est vide');
  const d=date||$('pd').value,ty=niv()=='sup'?(type||(($('pty')||{}).value)||'CM'):'',rec={};
  stu().forEach(s=>rec[s.id]=dr[s.id]||'Présent');
  const by=rl()=='eleve'?'Délégué '+me().name:rl()=='educ'?'Éducateur':niv()=='sup'?'Enseignant':'Professeur';
  const a=S.att.find(y=>y.cls==cls&&(y.aff||null)==(x.aff||null)&&y.date==d&&(y.type||'')==ty);
  if(a){a.rec=rec;a.by=by}else S.att.push({id:uid(),cls,aff:x.aff,date:d,subject:x.sub,type:ty||undefined,rec,by});
  const ids=stu().filter(s=>rec[s.id]=='Absent'||rec[s.id]=='Justifiée').map(s=>s.id),key=cls+'|'+(x.aff||'vs')+'|'+d+'|'+ty;lastAl={key,d,ids};drKey=key;save();render();
  toast(ids.length?'Appel validé : '+ids.length+' absent(s), les autres sont présents':'Appel validé : tous présents')}
const saisie=()=>notes(true);
const IDB={db:null,
 open(){return this.db?Promise.resolve(this.db):new Promise((ok,ko)=>{if(!window.indexedDB)return ko(new Error('ce navigateur ne peut pas conserver de fichiers'));const r=indexedDB.open('edusuivi-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>ok(this.db=r.result);r.onerror=()=>ko(r.error||new Error('stockage indisponible'))})},
 async tx(mode,fn){const db=await this.open();return new Promise((ok,ko)=>{const t=db.transaction('f',mode),q=fn(t.objectStore('f'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>ko(t.error||new Error('erreur de stockage'))})},
 put(id,blob,name){return this.tx('readwrite',st=>st.put({id,blob,name}))},
 get(id){return this.tx('readonly',st=>st.get(id))},
 del(id){return this.tx('readwrite',st=>st.delete(id)).catch(()=>{})}};
const MAXPDF=8*1048576,FK={s:['subj','subjPub','Sujet'],c:['corr','corrPub','Correction']};
const sz=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' Mo':Math.max(1,Math.round(n/1024))+' Ko';
const chkPdf=f=>!(/\.pdf$/i.test(f.name)||f.type=='application/pdf')?'Choisissez un fichier PDF.':f.size>MAXPDF?'Ce PDF dépasse 8 Mo.':'';
async function putPdf(f){const fid='f'+uid()+uid();await IDB.put(fid,new Blob([f],{type:'application/pdf'}),f.name);return{fid,name:f.name,size:f.size}}
/* droits sur les évaluations : le professeur gère celles de ses affectations, le délégué saisit celles qui lui sont confiées */
const myEv=id=>{const e=S.evals.find(x=>x.id==id);return e&&ok('prof')&&myAffs().some(a=>a.id==e.aff)?e:null};
const canSeeEv=e=>!!e&&ok('prof')&&myAffs().some(a=>a.id==e.aff);
function canGrade(e,id){
  if(!e||e.cls!=cls||!S.students.some(s=>s.id==id&&s.cls==e.cls))return false;
  if(ok('prof'))return myAffs().some(a=>a.id==e.aff);
  if(ok('eleve'))return !isP()&&isDel()&&!!e.deleg&&id!=sid;
  return false}
function pdfOK(fid){const e=S.evals.find(x=>(x.subj&&x.subj.fid==fid)||(x.corr&&x.corr.fid==fid));if(!e)return false;
  if(ok('prof'))return myAffs().some(a=>a.id==e.aff);
  if(ok('eleve'))return mine().some(c=>c.id==e.cls)&&!!((e.subj&&e.subj.fid==fid&&e.subjPub)||(e.corr&&e.corr.fid==fid&&e.corrPub));
  return false}
async function openPdf(fid){if(!pdfOK(fid))return toast('Ce document n’est pas accessible');
  try{const r=await IDB.get(fid);if(!r)return toast('Fichier introuvable sur cet appareil');const u=URL.createObjectURL(r.blob),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.download=r.name||'document.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
  catch(e){toast('Ouverture impossible : '+(e&&e.message||'erreur'))}}
let pend={s:null,c:null},dft={n:'',t:'Interrogation',term:0,max:20,coef:1,d:false};
function snap(){if($('en'))dft={n:$('en').value,t:$('et').value,term:+(($('eterm')||{}).value)||0,max:+$('em').value||20,coef:+$('ec').value||1,d:$('ed').checked}}
function pickPend(k,input){const f=input.files[0];input.value='';if(!f)return;const m=chkPdf(f);if(m)return toast(m);snap();pend[k]=f;render()}
function dropPend(k){snap();pend[k]=null;render()}
async function setEvFile(k,input){if(!ok('prof'))return;const f=input.files[0];input.value='';if(!f)return;const m=chkPdf(f);if(m)return toast(m);
  const e=myEv(evId);if(!e)return toast('Action non autorisée');const a=FK[k][0];
  try{const meta=await putPdf(f);if(e[a])IDB.del(e[a].fid);e[a]=meta;save();render();toast(FK[k][2]+' enregistré')}catch(x){toast('Impossible d’enregistrer ce PDF : '+(x&&x.message||'erreur'))}}
function rmEvFile(k){const e=myEv(evId);if(!e||!e[FK[k][0]])return;IDB.del(e[FK[k][0]].fid);delete e[FK[k][0]];delete e[FK[k][1]];save();render()}
function togPub(k){const e=myEv(evId);if(!e||!e[FK[k][0]])return;e[FK[k][1]]=!e[FK[k][1]];save();render();toast(e[FK[k][1]]?FK[k][2]+' visible par les '+W('elevesL')+(niv()=='sup'?'':' et les parents'):FK[k][2]+' masqué')}
const evStats=(e,l)=>{const v=l.map(s=>e.g[s.id]).filter(x=>x!==undefined&&x!==''&&x!==null);return`<div class="kpi"><b>${v.length?f(v.reduce((a,b)=>a+b,0)/v.length):'–'}</b><span>Moyenne</span></div><div class="kpi"><b>${v.length?Math.max(...v):'–'}</b><span>Meilleure note</span></div><div class="kpi"><b>${v.length?Math.min(...v):'–'}</b><span>Note la plus faible</span></div><div class="kpi"><b>${v.length?Math.round(v.filter(x=>x>=e.max/2).length/v.length*100)+' %':'–'}</b><span>Réussite</span></div>`};
function updG(e,id){const l=stu(),k=$('evk'),a=affOf(e.aff);if(k)k.innerHTML=evStats(e,l);
  document.querySelectorAll('[data-avg]').forEach(td=>td.textContent=f(a?avgA(td.dataset.avg,a):null));
  const i=document.querySelector('.gin[data-s="'+id+'"]');if(i)i.value=e.g[id]??'';
  const b=$('evby');if(b)b.textContent='Dernière saisie : '+e.by}
function notes(){
  const del=rl()=='eleve';
  if(del&&!isDel())return'<p class="empty">Accès réservé au délégué de la '+W('clsL')+'.</p>';
  if(!del&&!ok('prof'))return'<p class="empty">Accès non autorisé.</p>';
  const sup=niv()=='sup',l=stu(),c=cur(),a=curAff(),ttl=`<h2>${del?'Saisie des notes':'Évaluations'} · ${esc(c.name)}${a?' · '+esc(a.subject):''}</h2>`;
  if(!l.length)return`${ttl}<div class="card"><b>La liste de ${esc(c.name)} est vide.</b><p class="mu">Aucune évaluation ni saisie de notes n’est possible tant que la liste officielle de la ${W('clsL')} est vide. ${del?'':'Elle est tenue par '+(sup?'la scolarité':'l’éducateur ou la direction')+'.'}</p></div>`;
  const evs=S.evals.filter(e=>(del?e.cls==cls&&e.deleg:e.aff==affId)&&evPer(e));if(!evs.find(e=>e.id==evId))evId=evs[0]?.id;
  const e=evs.find(x=>x.id==evId),dn=c.deleg?(S.students.find(s=>s.id==c.deleg)||{}).name:'',types=EVT[niv()];
  if(!types.includes(dft.t))dft.t=types[0];
  const pf=k=>pend[k]?`<span class="tag">${esc(pend[k].name)}</span><button class="btn d sm" onclick="dropPend('${k}')">×</button>`:'<span class="mu">aucun fichier</span>';
  const ue=a&&a.ue?ueOf(a.ue):null;
  const head=del?`<div class="card dk"><div class="ch">Saisie déléguée</div><div class="mu">Le ${W('prof').toLowerCase()} vous confie la saisie des évaluations ci-dessous. Il vérifie les notes avant de les publier. Vous ne pouvez pas saisir votre propre note.</div></div>`:
  `<div class="card"><div class="ch">Nouvelle évaluation</div>
  <div class="row"><input id="en" placeholder="Nom (ex. ${sup?'TD 2':'Devoir 2'})" value="${esc(dft.n)}"><select id="et">${types.map(x=>`<option ${x==dft.t?'selected':''}>${x}</option>`).join('')}</select>${sup?`<span class="tag">${ue?TL(ue.sem)+' (UE '+esc(ue.code)+')':'Période de l’UE'}</span>`:`<select id="eterm">${[1,2,3].map(t=>`<option value="${t}" ${t==(dft.term||TM||1)?'selected':''}>${TL(t)}</option>`).join('')}</select>`}<input type="number" id="em" value="${dft.max}" title="Note maximale"><input type="number" id="ec" value="${dft.coef}" title="Coefficient"></div>
  <div class="row"><b style="width:90px">Sujet</b><label class="btn s sm" style="cursor:pointer">Choisir un PDF<input type="file" accept="application/pdf,.pdf" hidden onchange="pickPend('s',this)"></label>${pf('s')}</div>
  <div class="row"><b style="width:90px">Correction</b><label class="btn s sm" style="cursor:pointer">Choisir un PDF<input type="file" accept="application/pdf,.pdf" hidden onchange="pickPend('c',this)"></label>${pf('c')}</div>
  <div class="row"><label class="chk"><input type="checkbox" id="ed" ${dft.d?'checked':''}>Autoriser le délégué à saisir les notes</label><span class="mu">${dn?'Délégué : '+esc(dn):'Aucun délégué nommé : demandez-le à '+(sup?'la scolarité':'l’éducateur ou à la direction')+'.'}</span></div>
  <div class="row"><button class="btn" onclick="addEv()">Créer l’évaluation</button></div></div>`;
  const docs=e&&!del?`<div class="card"><div class="ch">Documents de l’évaluation</div>${['s','c'].map(k=>{const fa=FK[k][0],p=FK[k][1],lb=FK[k][2];
    return`<div class="row"><b style="width:90px">${lb}</b>${e[fa]?`<button class="btn s sm" onclick="openPdf('${e[fa].fid}')">${esc(e[fa].name)} (${sz(e[fa].size)})</button><label class="chk"><input type="checkbox" ${e[p]?'checked':''} onchange="togPub('${k}')">Visible par les ${W('elevesL')}${sup?'':' et les parents'}</label><label class="btn s sm" style="cursor:pointer">Remplacer<input type="file" accept="application/pdf,.pdf" hidden onchange="setEvFile('${k}',this)"></label><button class="btn d sm" onclick="rmEvFile('${k}')">Retirer</button>`:`<span class="mu">Aucun PDF</span><label class="btn s sm" style="cursor:pointer">Ajouter le PDF<input type="file" accept="application/pdf,.pdf" hidden onchange="setEvFile('${k}',this)"></label>`}</div>`}).join('')}<p class="mu" style="margin:0">Le sujet et la correction restent masqués tant que vous ne cochez pas « Visible ».</p></div>`:'';
  const body=e?`<div class="card"><div class="row"><select onchange="evId=this.value;render()">${evs.map(x=>`<option value="${x.id}" ${x.id==evId?'selected':''}>${del?esc((affOf(x.aff)||{}).subject||'')+' · ':''}${esc(x.name)}</option>`).join('')}</select><span class="mu">sur ${e.max}, coef. ${e.coef}</span>${del?'<span class="tag o">Confiée par le professeur</span>':`<span class="tag ${e.pub?'':'o'}">${e.pub?'Publiée':'Non publiée'}</span><span class="tag o" id="evby" style="${e.by?'':'display:none'}">Dernière saisie : ${e.by||''}</span><label class="chk"><input type="checkbox" ${e.deleg?'checked':''} ${dn||e.deleg?'':'disabled'} onchange="togDel()">Autoriser le délégué à saisir</label><button class="btn s sm" onclick="pubEv()">${e.pub?'Dépublier':'Publier'}</button><button class="btn d sm" onclick="delEv()">Supprimer</button><button class="btn s sm" onclick="exportEv()">Exporter en CSV</button>`}</div>
  <p class="mu" style="margin:0 0 8px">Liste officielle : ${esc(c.name)}, ${l.length} ${W('elevesL')}</p>
  <div class="tw"><table><tr><th>N°</th><th>${W('eleve')}</th><th>Note</th>${del?'':'<th>Moyenne en '+esc(a.subject)+'</th>'}</tr>${l.map((s,i)=>`<tr><td>${i+1}</td><td>${esc(s.name)}</td><td><input class="gin" data-s="${s.id}" type="number" step="0.25" min="0" max="${e.max}" value="${e.g[s.id]??''}" ${del&&s.id==sid?'disabled title="Vous ne pouvez pas saisir votre propre note"':''} onchange="setG('${s.id}',this.value)"></td>${del?'':`<td data-avg="${s.id}">${f(avgA(s.id,a))}</td>`}</tr>`).join('')}</table></div>
  ${del?'':`<div class="grid" id="evk" style="margin-top:12px">${evStats(e,l)}</div>`}</div>${docs}`:`<p class="empty">${del?'Aucune évaluation confiée par le '+W('prof').toLowerCase()+' pour cette période.':'Aucune évaluation pour cette période. Créez-en une ci-dessus.'}</p>`;
  return`${ttl}<div class="row">${termSeg()}</div>${head}${body}`;
}
async function addEv(){const a=curAff();if(!ok('prof')||!a)return toast('Action non autorisée');
  if(!stu().length)return toast('La liste officielle de la '+W('clsL')+' est vide : demandez à '+(niv()=='sup'?'la scolarité':'l’éducateur ou à la direction')+' de l’ajouter');
  snap();const sup=niv()=='sup',e={id:'e'+uid(),aff:a.id,cls:a.cls,name:dft.n.trim()||dft.t,type:dft.t,date:today(),term:0,max:dft.max||20,coef:dft.coef||1,deleg:dft.d,pub:false,g:{}};
  if(!EVT[niv()].includes(e.type))e.type=EVT[niv()][0];
  e.term=sup?evT({aff:a.id}):(dft.term||TM||1);
  try{if(pend.s)e.subj=await putPdf(pend.s);if(pend.c)e.corr=await putPdf(pend.c)}catch(x){rmFiles([e]);return toast('Impossible d’enregistrer le PDF : '+(x&&x.message||'erreur'))}
  const warn=e.deleg&&!cur().deleg;S.evals.push(e);evId=e.id;pend={s:null,c:null};dft={n:'',t:EVT[niv()][0],term:0,max:20,coef:1,d:false};save();render();toast(warn?'Évaluation créée. Un délégué doit être nommé pour qu’il puisse saisir.':'Évaluation créée')}
function setG(id,v){const e=S.evals.find(x=>x.id==evId);
  if(!canGrade(e,id))return toast('Action non autorisée');
  if(v==='')delete e.g[id];else{const n=+String(v).replace(',','.');if(isNaN(n))return;e.g[id]=Math.max(0,Math.min(n,e.max))}
  e.by=rl()=='eleve'?'délégué':niv()=='sup'?'enseignant':'professeur';save();updG(e,id)}
function togDel(){const e=myEv(evId);if(!e)return toast('Action non autorisée');
  if(!e.deleg&&!cur().deleg){render();return toast('Un délégué doit d’abord être nommé.')}
  e.deleg=!e.deleg;save();render();toast(e.deleg?'Le délégué peut saisir cette évaluation':'Saisie retirée au délégué')}
function pubEv(){const e=myEv(evId);if(!e)return toast('Action non autorisée');e.pub=!e.pub;save();render();toast(e.pub?'Notes publiées':'Notes retirées')}
function delEv(){const e=myEv(evId);if(!e)return toast('Action non autorisée');if(!confirm('Supprimer cette évaluation, ses notes et ses PDF ?'))return;rmFiles([e]);S.evals=S.evals.filter(x=>x.id!=evId);save();render()}

/* ---------- accueil élève, étudiant ou parent ---------- */
function home(){if(!sid)return joinCard(true);return homeX()+joinCard()}
function homeX(){
  const sup=niv()=='sup',m=avg(sid,cls,true),n=S.evals.filter(e=>e.cls==cls&&e.pub&&e.g[sid]!==undefined&&evPer(e)).slice(-3).reverse(),next=nextCourse(mySched()),fn=esc(me().name.split(' ')[0]);
  const ab=S.att.filter(a=>a.cls==cls&&(a.rec[sid]=='Absent'||a.rec[sid]=='Justifiée')).slice(-3).reverse(),R=sup?semRes(sid,cls,TM,true):null;
  return`${isP()?hero('Suivi de',fn,'Notes publiées, présences et alertes d’absence de votre enfant.'):hero('Bonjour,',fn,isDel()?'Vous êtes le délégué de '+esc(cur().name)+'. Vous pouvez faire l’appel et saisir les notes que le professeur vous confie.':'Vos notes publiées, '+(sup?'vos crédits':'votre rang')+' et vos '+(sup?'assiduités':'présences')+', rien que pour vous.',isDel()?'<button class="btn o" onclick="go(\'appel\')">Faire l’appel</button>':'')}
  <div class="row">${termSeg()}</div>
  <div class="grid"><div class="kpi"><b>${f(m)}</b><span>Moyenne ${TM?'du '+TL(TM).toLowerCase():'de l’année'}</span></div>${sup?`<div class="kpi"><b>${R.acq}/${R.tot}</b><span>Crédits acquis</span></div>`:`<div class="kpi"><b>${rank(sid,cls,true)}</b><span>Rang</span></div>`}<div class="kpi"><b>${absN(sid)}</b><span>Absences</span></div><div class="kpi"><b>${rate(sid)}</b><span>${sup?'Assiduité':'Présence'}</span></div></div>
  ${ab.length?`<div class="card" style="border-left:5px solid var(--r)"><div class="ch">${isP()?'Alertes d’absence':'Absences récentes'}<span class="tag r">${ab.length}</span></div>${ab.map(a=>`<div class="row" style="margin:0 0 4px"><b>${a.date}</b><span class="mu">${esc(a.subject)}</span>${a.rec[sid]=='Justifiée'?'<span class="tag o">Justifiée</span>':''}</div>`).join('')}</div>`:''}
  <div class="card"><div class="ch">Évolution des notes${isP()?' de '+fn:''}</div>${evoStu()}</div>
  <div class="card dk"><div class="ch">Prochain cours</div>${next?`<div class="nx">${next.day} ${next.start}–${next.end}<small>${esc(next.subject)}${next.type?' · '+next.type:''}${next.room?' · '+esc(next.room):''}</small></div>`:'<div class="mu">Aucun cours programmé</div>'}</div>
  <div class="card"><b>Dernières notes publiées</b>${n.length?n.map(e=>`<div class="row" style="justify-content:space-between;margin:6px 0 0"><span>${esc(e.name)}</span><b>${e.g[sid]}/${e.max}</b></div>`).join(''):'<p class="mu">Aucune note publiée pour le moment.</p>'}</div>`;
}

/* ---------- bulletin (collège et lycée) ou relevé de notes (supérieur) ---------- */
function docsCard(c,s){
  const dc=S.evals.filter(e=>e.cls==c.id&&((e.subj&&e.subjPub)||(e.corr&&e.corrPub))&&evPer(e));
  return`<div class="card"><div class="ch">Sujets et corrections</div>${dc.length?`<div class="tw"><table><tr><th>Évaluation</th><th>Matière</th><th>Sujet</th><th>Correction</th></tr>${dc.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc((affOf(e.aff)||{}).subject||'')}</td><td>${e.subj&&e.subjPub?`<button class="btn s sm" onclick="openPdf('${e.subj.fid}')">Ouvrir le PDF</button>`:'–'}</td><td>${e.corr&&e.corrPub?`<button class="btn s sm" onclick="openPdf('${e.corr.fid}')">Ouvrir le PDF</button>`:'–'}</td></tr>`).join('')}</table></div>`:'<p class="empty">Aucun sujet ou correction disponible pour cette période.</p>'}</div>`}
function bul(){
  if(!ok('eleve','educ','dir'))return'<p class="empty">Accès non autorisé.</p>';
  const el=rl()=='eleve',s=el?me():(S.students.find(x=>x.id==sid&&x.cls==cls)||stu()[0]);
  if(!s||!cur()||!mine().some(c=>c.id==s.cls))return`<h2>${W('docs')}</h2><p class="empty">Ajoutez des ${W('elevesL')} à la liste officielle pour générer ${niv()=='sup'?'un relevé de notes':'un bulletin'}.</p>`;
  const c=S.classes.find(k=>k.id==s.cls);
  const pick=el?'':`<div class="row"><select onchange="sid=this.value;render()">${stu().map(x=>`<option value="${x.id}" ${x.id==s.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>`;
  return(nivC(c)=='sup'?releve(s,c,el,pick):bulletin(s,c,el,pick))}
function bulletin(s,c,el,pick){
  const as=S.affs.filter(a=>a.cls==c.id),g=avg(s.id,c.id,true),mc=classAvg(c.id,true),et=etOf(c),first=esc(s.name.split(' ')[0]);
  const abs=S.att.filter(a=>a.cls==c.id&&(!TM||termOf(a.date)==TM)&&(a.rec[s.id]=='Absent'||a.rec[s.id]=='Justifiée')).length;
  const dt=S.evals.filter(e=>e.cls==c.id&&e.pub&&e.g[s.id]!==undefined&&evPer(e));
  return`<h2>${el?(isP()?'Bulletin de '+first:'Mon bulletin'):'Bulletins'}</h2>${pick}<div class="row">${termSeg()}</div>
  <div class="card sheet"><div class="sh"><div><div class="mu">${esc(et?et.name:'Établissement')} · Année scolaire ${yr()}</div><h3>Bulletin de notes · ${TL(TM)}</h3><div>${esc(s.name)}, ${esc(c.name)}, matricule ${esc(s.mat)}</div></div><div class="gen"><small>Moyenne générale</small><b>${f(g)}</b><span>/20</span></div></div>
  <div class="tw"><table><tr><th>Matière</th><th>Professeur</th><th>Élève</th><th>Classe</th><th>Coef.</th><th>Rang</th><th>Appréciation</th></tr>${as.map(a=>{const m=avgA(s.id,a,true);return`<tr><td>${esc(a.subject)}</td><td>${esc(nm(a.prof))}</td><td><b>${f(m)}</b></td><td>${f(classAvgA(a,true))}</td><td>${a.coef}</td><td>${rankA(s.id,a,true)}</td><td>${mention(m,'sec')||'–'}</td></tr>`}).join('')||'<tr><td colspan="7" class="empty">Aucune matière n’est encore affectée à cette classe.</td></tr>'}</table></div>
  <div class="row" style="margin-top:12px"><span class="tag o">Rang général ${rank(s.id,c.id,true)}</span><span class="tag ${g!=null&&g<10?'r':''}">${mention(g,'sec')||'–'}</span><span class="tag ${abs?'r':''}">${abs} absence(s)</span><span class="mu">Moyenne de la classe : ${f(mc)}</span><button class="btn s sm" onclick="window.print()">Imprimer ou enregistrer en PDF</button></div></div>
  <div class="card"><div class="ch">Évolution par trimestre</div>${lineChart(['1er trim.','2e trim.','3e trim.'],[{n:'Moyenne générale',c:'var(--g)',vals:[1,2,3].map(t=>avg(s.id,c.id,true,t))},{n:'Moyenne de la classe',c:'var(--o)',dash:1,vals:[1,2,3].map(t=>classAvg(c.id,true,t))}])}</div>
  <div class="card"><div class="ch">Détail des évaluations</div>${dt.length?`<div class="tw"><table><tr><th>Évaluation</th><th>Matière</th><th>Type</th><th>Note</th><th>Coef.</th></tr>${dt.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc((affOf(e.aff)||{}).subject||'')}</td><td>${e.type}</td><td>${e.g[s.id]}/${e.max}</td><td>${e.coef}</td></tr>`).join('')}</table></div>`:'<p class="empty">Aucune note disponible pour cette période.</p>'}</div>${el?docsCard(c,s):''}`;
}
function releve(s,c,el,pick){
  const R=semRes(s.id,c,TM,true),et=etOf(c),mc=classAvg(c.id,true),dt=S.evals.filter(e=>e.cls==c.id&&e.pub&&e.g[s.id]!==undefined&&evPer(e));
  const res=r=>r.ok?'<span class="tag">UE validée</span>':r.comp?'<span class="tag o">Validée par compensation</span>':r.m==null?'–':'<span class="tag r">Non validée</span>';
  return`<h2>${el?'Mon relevé de notes':'Relevés de notes'}</h2>${pick}<div class="row">${termSeg()}</div>
  <div class="card sheet"><div class="sh"><div><div class="mu">${esc(et?et.name:'Établissement')} · Année universitaire ${yr()}</div><h3>Relevé de notes · ${TL(TM)}</h3><div>${esc(s.name)}, ${esc(c.name)}, numéro étudiant ${esc(s.mat)}</div></div><div class="gen"><small>Moyenne du semestre</small><b>${f(R.m)}</b><span>/20</span></div></div>
  <div class="tw"><table><tr><th>UE / EC</th><th>Crédits</th><th>Coef.</th><th>Moyenne</th><th>Résultat</th><th>Crédits acquis</th></tr>${R.rows.map(r=>`<tr class="uh"><td><b>${esc(r.u.code)}</b> · ${esc(r.u.name)}</td><td>${r.cred}</td><td></td><td><b>${f(r.m)}</b></td><td>${res(r)}</td><td>${r.acq}</td></tr>${r.ecs.map(x=>`<tr><td style="padding-left:24px">${esc(x.a.subject)} <span class="mu">${esc(nm(x.a.prof))}</span></td><td></td><td>${x.a.coef}</td><td>${f(x.m)}</td><td></td><td></td></tr>`).join('')}`).join('')||'<tr><td colspan="6" class="empty">Aucune UE pour ce semestre.</td></tr>'}</table></div>
  <div class="row" style="margin-top:12px"><span class="tag o">Crédits acquis ${R.acq}/${R.tot}</span><span class="tag ${R.valid?'':'r'}">${R.m==null?'–':R.valid?'Semestre validé':'Semestre non validé'}</span><span class="tag">${mention(R.m,'sup')||'–'}</span>${R.comp?'<span class="tag o">Compensation appliquée</span>':''}<span class="mu">Moyenne de la promotion : ${f(mc)}</span><button class="btn s sm" onclick="window.print()">Imprimer ou enregistrer en PDF</button></div></div>
  <div class="card"><div class="ch">Évolution par semestre</div>${lineChart([1,2].map(t=>TL(t,1)),[{n:'Moyenne du semestre',c:'var(--g)',vals:[1,2].map(t=>semRes(s.id,c,t,true).m)},{n:'Moyenne de la promotion',c:'var(--o)',dash:1,vals:[1,2].map(t=>classAvg(c.id,true,t))}])}</div>
  <div class="card"><div class="ch">Détail des évaluations</div>${dt.length?`<div class="tw"><table><tr><th>Évaluation</th><th>EC</th><th>Type</th><th>Note</th><th>Coef.</th></tr>${dt.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc((affOf(e.aff)||{}).subject||'')}</td><td>${e.type}</td><td>${e.g[s.id]}/${e.max}</td><td>${e.coef}</td></tr>`).join('')}</table></div>`:'<p class="empty">Aucune note disponible pour ce semestre.</p>'}</div>${el?docsCard(c,s):''}`;
}
load();enter();
