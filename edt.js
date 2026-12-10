/* Emplois du temps : personnels à chaque espace. Le professeur les saisit à la main ou importe un PDF
   (qui peut contenir plusieurs professeurs : seuls ses cours sont gardés). Les élèves et les parents
   voient automatiquement les cours des professeurs de leurs classes. */
const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dowIso=d=>{const w=(new Date(d+'T00:00:00').getDay()+6)%7;return w>5?-1:w};
const ownerOf=t=>t.owner||(S.affs.find(a=>a.id==t.aff)||{}).prof;
const nz=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const fmtD=d=>new Date(d+'T00:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});

/* ---------- qui voit quoi ---------- */
function myCls(){const U=acc();if(!U)return[];
  if(isP()){const m=(me()||{}).mat;return(U.links||[]).filter(l=>l.sid&&(S.students.find(s=>s.id==l.sid)||{}).mat==m).map(l=>l.cls)}
  return(U.links||[]).filter(l=>l.sid).map(l=>l.cls)}
function mySched(){const U=acc();if(!U)return[];
  if(role=='prof')return S.sched.filter(t=>ownerOf(t)==U.id);
  if(role=='eleve'){const ids=myCls();return S.sched.filter(t=>ids.includes(t.cls))}
  if(role=='educ'||role=='dir')return S.sched.filter(t=>mine().some(c=>c.id==t.cls));
  return[]}

/* ---------- prochaines occurrences ---------- */
function occ(t,now){const b=new Date(now.getFullYear(),now.getMonth(),now.getDate()),mins=now.getHours()*60+now.getMinutes(),e=t.end.split(':'),over=mins>=(+e[0])*60+(+e[1]);
  if(t.date){const d=new Date(t.date+'T00:00:00');return d<b||(d.getTime()==b.getTime()&&over)?null:d}
  const i=DAYS.indexOf(t.day);if(i<0)return null;let k=(i-(b.getDay()+6)%7+7)%7;if(k==0&&over)k=7;
  return new Date(b.getFullYear(),b.getMonth(),b.getDate()+k)}
function dayLabel(d,now){const b=new Date(now.getFullYear(),now.getMonth(),now.getDate()),k=Math.round((d-b)/864e5);
  return k==0?'Aujourd’hui':k==1?'Demain':d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'short'}).replace(/^./,c=>c.toUpperCase())}
function upcoming(list,n){const now=new Date();return list.map(t=>({t,d:occ(t,now)})).filter(x=>x.d).sort((a,b)=>a.d-b.d||a.t.start.localeCompare(b.t.start)).slice(0,n).map(x=>({...x.t,day:dayLabel(x.d,now)}))}
const nextCourse=l=>upcoming(l,1)[0];
const dayCount=(list,dt)=>list.filter(t=>t.date?t.date==isoD(dt):t.day==DAYS[(dt.getDay()+6)%7]).length;
function clash(t,pool){return(pool||mySched()).find(u=>u.id!=t.id&&u.start<t.end&&t.start<u.end&&((!u.date&&!t.date&&u.day==t.day)||(u.date&&t.date&&u.date==t.date)))}

/* ---------- lecture du PDF ---------- */
/* Le lecteur est cherché dans plusieurs emplacements (dossier « lib » ou à côté de la page). */
const PDF_SRC=[['lib/pdf.classic.js','lib/pdf.worker.classic.js'],['pdf_classic.js','pdf_worker_classic.js'],['lib/pdf_classic.js','lib/pdf_worker_classic.js'],['pdf.classic.js','pdf.worker.classic.js']];
let pdfP=null;
const loadScript=src=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();ko(new Error(src))};document.head.appendChild(s)});
function loadPdfJs(){if(window.pdfjsLib&&pdfjsLib.getDocument)return Promise.resolve(pdfjsLib);
  return pdfP||(pdfP=(async()=>{
    for(const[lib,wk]of PDF_SRC){try{await loadScript(wk);await loadScript(lib);if(window.pdfjsLib&&pdfjsLib.getDocument){pdfjsLib.GlobalWorkerOptions.workerSrc=wk;return pdfjsLib}}catch(e){}}
    pdfP=null;throw new Error('Le lecteur de PDF est introuvable. Placez pdf.classic.js et pdf.worker.classic.js dans le dossier « lib » (ou à côté de app.html).')})())}
async function pdfItems(file){
  const lib=await loadPdfJs(),doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise,pages=[];
  for(let p=1;p<=doc.numPages&&p<=12;p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),vp=pg.getViewport({scale:1});
    pages.push(tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str.trim(),x:i.transform[4],y:vp.height-i.transform[5],w:i.width||0,h:i.height||Math.abs(i.transform[3])||10})))}
  return pages}
const DAYN=['lundi','mardi','mercredi','jeudi','vendredi','samedi'],DAYA=['lun','mar','mer','jeu','ven','sam'];
function dayIdx(s){const n=nz(s).trim();let m=n.match(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi)\b/);if(m)return DAYN.indexOf(m[1]);
  m=n.match(/^(lun|mar|mer|jeu|ven|sam)\.?(?:\s|$|\d)/);return m?DAYA.indexOf(m[1]):-1}
const RT=/(\d{1,2})\s*(?:h|:)\s*(\d{2})?\s*(?:-|–|—|à|a|\/)\s*(\d{1,2})\s*(?:h|:)\s*(\d{2})?/i;
const tmS=(h,m)=>String(+h).padStart(2,'0')+':'+String(m||'00').padStart(2,'0');
function rng(s){const m=String(s).match(RT);return m&&+m[1]<24&&+m[3]<24?{start:tmS(m[1],m[2]),end:tmS(m[3],m[4]),raw:m[0]}:null}
function one(s){const m=String(s).trim().match(/^(\d{1,2})\s*(?:h|:)\s*(\d{2})?$/i);return m&&+m[1]<24?tmS(m[1],m[2]):null}
function dateIn(s){if(!(dayIdx(s)>=0||/\d\/\d|\d{4}/.test(s)))return'';
  const m=String(s).match(/\b(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{2,4}))?\b/);if(!m)return'';const d=+m[1],mo=+m[2];let y=m[3]?+m[3]:0;if(d<1||d>31||mo<1||mo>12)return'';
  if(!y){const n=new Date(),sy=n.getMonth()>=7?n.getFullYear():n.getFullYear()-1;y=mo>=9?sy:sy+1}else if(y<100)y+=2000;
  return y+'-'+String(mo).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
const plus1=t=>{const[h,m]=t.split(':').map(Number);return tmS(Math.min(h+1,23),m)};
function mkLines(its){const s=[...its].sort((a,b)=>a.y-b.y||a.x-b.x),L=[];
  s.forEach(it=>{const l=L[L.length-1];if(l&&Math.abs(l.y-it.y)<=Math.max(2,it.h*.6))l.its.push(it);else L.push({y:it.y,its:[it]})});
  return L.map(l=>({y:l.y,t:l.its.sort((a,b)=>a.x-b.x).map(i=>i.s).join(' ')}))}
function cluster(vals,tol){const s=[...vals].sort((a,b)=>a-b),g=[];s.forEach(v=>{const l=g[g.length-1];if(l&&v-l[l.length-1]<=tol)l.push(v);else g.push([v])});return g}
/* plan en grille : jours en colonnes (horaires à gauche) ou jours en lignes (horaires en haut) */
function parseGrid(items){
  const D=items.map(i=>({...i,d:dayIdx(i.s),cx:i.x+i.w/2})).filter(i=>i.d>=0);
  if(new Set(D.map(i=>i.d)).size<3)return[];
  let best=null;
  D.forEach(a=>{const row=D.filter(b=>Math.abs(b.y-a.y)<=Math.max(3,a.h*.7)),col=D.filter(b=>Math.abs(b.cx-a.cx)<=Math.max(12,a.h*1.2));
    const r=new Set(row.map(i=>i.d)).size,c=new Set(col.map(i=>i.d)).size;
    if(!best||r>best.n)best={o:'c',g:row,n:r};if(c>best.n)best={o:'r',g:col,n:c}});
  if(!best||best.n<3)return[];
  const seen=new Set(),H=[];best.g.sort((a,b)=>a.y-b.y||a.x-b.x).forEach(i=>{if(!seen.has(i.d)){seen.add(i.d);H.push(i)}});
  return best.o=='c'?gridCols(items,H):gridRows(items,H)}
function cellsOut(map,mk){return[...map.values()].map(c=>{const L=mkLines(c.its).map(l=>l.t);return L.join(' ').length>=2?mk(c,L):null}).filter(Boolean)}
function gridCols(items,H){
  H.sort((a,b)=>a.cx-b.cx);const C=H.map(h=>h.cx),cw=C.length>1?(C[C.length-1]-C[0])/(C.length-1):100,left=C[0]-cw/2,hy=Math.max(...H.map(h=>h.y)),hset=new Set(H);
  const dates=H.map(h=>dateIn(h.s));
  items.forEach(i=>{if(i.y>hy&&i.y<=hy+Math.max(14,i.h*2.2)){const k=C.findIndex(c=>Math.abs(c-(i.x+i.w/2))<cw/2);if(k>=0&&!dates[k]){const d=dateIn(i.s);if(d)dates[k]=d}}});
  let lab=items.filter(i=>i.y>hy&&i.x+i.w/2<left&&(rng(i.s)||one(i.s))).sort((a,b)=>a.y-b.y).map(i=>({y:i.y,r:rng(i.s)||{start:one(i.s)},id:i}));
  const M=[];lab.forEach(l=>{const p=M[M.length-1];if(p&&!p.r.end&&!l.r.end&&l.y-p.y<=Math.max(l.id.h*2.4,16))M[M.length-1]={y:(p.y+l.y)/2,r:{start:p.r.start,end:l.r.start},id:p.id,ids:[p.id,l.id]};else M.push({...l,ids:[l.id]})});
  if(!M.length)return[];
  const lset=new Set(M.flatMap(m=>m.ids)),map=new Map();
  items.forEach(i=>{if(hset.has(i)||lset.has(i)||i.y<=hy||i.x+i.w/2<left)return;
    let k=-1,dk=1e9;C.forEach((c,j)=>{const d=Math.abs(c-(i.x+i.w/2));if(d<dk){dk=d;k=j}});if(dk>cw*.75)return;
    let r=0,dr=1e9;M.forEach((m,j)=>{const d=Math.abs(m.y-i.y);if(d<dr){dr=d;r=j}});
    const key=k+'|'+r;if(!map.has(key))map.set(key,{k,r,its:[]});map.get(key).its.push(i)});
  return cellsOut(map,(c,L)=>{const m=M[c.r],end=m.r.end||(M[c.r+1]&&M[c.r+1].r.start)||plus1(m.r.start);return{day:H[c.k].d,date:dates[c.k],start:m.r.start,end:end>m.r.start?end:plus1(m.r.start),lines:L,text:L.join(' ')}})}
function gridRows(items,H){
  H.sort((a,b)=>a.y-b.y);const Y=H.map(h=>h.y),rh=Y.length>1?(Y[Y.length-1]-Y[0])/(Y.length-1):60,xr=Math.max(...H.map(h=>h.x+h.w)),hset=new Set(H),top=Y[0]-rh*.5;
  const T=items.filter(i=>i.y<top&&(rng(i.s)||one(i.s))).map(i=>({cx:i.x+i.w/2,x:i.x,r:rng(i.s)||{start:one(i.s)},id:i})).sort((a,b)=>a.cx-b.cx);
  if(!T.length)return[];
  const tset=new Set(T.map(t=>t.id)),map=new Map();
  items.forEach(i=>{if(hset.has(i)||tset.has(i)||i.y<top||i.x+i.w/2<=xr)return;
    let r=0,dr=1e9;Y.forEach((y,j)=>{const d=Math.abs(y-i.y);if(d<dr){dr=d;r=j}});
    let k=0,dk=1e9;T.forEach((t,j)=>{const d=Math.abs(t.cx-(i.x+i.w/2));if(d<dk){dk=d;k=j}});
    const key=k+'|'+r;if(!map.has(key))map.set(key,{k,r,its:[]});map.get(key).its.push(i)});
  return cellsOut(map,(c,L)=>{const t=T[c.k],end=t.r.end||(T[c.k+1]&&T[c.k+1].r.start)||plus1(t.r.start);return{day:H[c.r].d,date:dateIn(H[c.r].s),start:t.r.start,end:end>t.r.start?end:plus1(t.r.start),lines:L,text:L.join(' ')}})}
/* plan en liste : une ligne par cours, éventuellement sous un titre de jour */
function parseLines(items){const out=[];let ctx={d:-1,date:''};
  mkLines(items).forEach(l=>{const di=dayIdx(l.t),r=rng(l.t),dt=dateIn(l.t);
    if(di>=0)ctx={d:di,date:dt};
    if(!r)return;let d=di>=0?di:ctx.d,date=di>=0?dt:(dt||ctx.date);if(d<0&&date)d=dowIso(date);if(d<0)return;
    let rest=l.t.replace(r.raw,' ').replace(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi)\b/ig,' ').replace(/\d{1,2}[\/.\-]\d{1,2}(?:[\/.\-]\d{2,4})?/g,' ').replace(/\s+/g,' ').trim();
    out.push({day:d,date,start:r.start,end:r.end>r.start?r.end:plus1(r.start),lines:[rest],text:rest})});
  return out}
/* classe d'une page : d'après son titre, puis le nom du fichier, puis le contenu de la page (une seule classe possible) */
function pageCls(items,fname){
  const K=mine().map(c=>({id:c.id,k:ckey(c.name)})).filter(x=>x.k.length>=2);if(!K.length||!items.length)return'';
  const ys=items.map(i=>i.y),y0=Math.min(...ys),y1=Math.max(...ys),top=items.filter(i=>i.y<=y0+(y1-y0)*.22).map(i=>i.s).join(' ');
  const hit=t=>{const k=ckey(t),h=K.filter(x=>k.includes(x.k));return h.filter(x=>!h.some(o=>o!==x&&o.k.length>x.k.length&&o.k.includes(x.k)))};
  for(const t of[top,fname||'',items.map(i=>i.s).join(' ')]){const h=hit(t);if(h.length==1)return h[0].id}
  return''}
async function pdfRaw(file){const pages=await pdfItems(file);let n=0,c=[];
  pages.forEach((p,pi)=>{n+=p.length;let r=parseGrid(p);if(!r.length)r=parseLines(p);const pc=pageCls(p,file.name);c=c.concat(r.map(x=>({...x,file:file.name,pg:pi+1,pc})))});
  return{text:n>0,cands:c}}

/* ---------- repérer ses cours dans le PDF ---------- */
const ckey=s=>nz(s).replace(/[^a-z0-9]/g,'').replace(/(eme|ere|nde)/g,'e');
function nameToks(name){return nz(name).split(/[^a-z]+/).filter(t=>t.length>=3&&!/^(mme|mlle|prof|monsieur|madame|mons)$/.test(t))}
function enrich(cands,name){
  const toks=nameToks(name),K=mine(),cl=K.map(c=>({c,k:ckey(c.name)})).filter(x=>x.k.length>=2).sort((a,b)=>b.k.length-a.k.length);
  const U=(S.users.find(u=>u.id==(acc()||{}).id)||{}),defS=U.subject&&U.subject!='–'?U.subject:'';
  const words=l=>l.split(/\s+/).filter(Boolean);
  let rows=cands.map(r=>{
    const tn=nz(r.text),hits=toks.filter(t=>new RegExp('\\b'+t+'\\b').test(tn)),m=toks.length&&hits.length==toks.length?2:hits.length?1:0;
    const tk=ckey(r.text),cm=cl.find(x=>tk.includes(x.k)),pcl=!cm&&r.pc?K.find(c=>c.id==r.pc):null,cc=cm?cm.c:pcl||(K.length==1?K[0]:null);
    const L=r.lines.map(l=>{let w=words(l).filter(x=>{const n=nz(x).replace(/[^a-z0-9]/g,'');return n&&!toks.includes(n)&&!/^(m|mr|mme|mlle|prof|professeur|monsieur|madame)$/.test(n)});
      if(cm)for(let n=3;n>=1;n--)for(let i=0;i+n<=w.length;i++)if(ckey(w.slice(i,i+n).join(''))==cm.k){w.splice(i,n);n=0;break}
      return w.join(' ').replace(/^[\s|\-–,;:()]+|[\s|\-–,;:()]+$/g,'')}).filter(l=>l&&!/^(salle|s\.?\s*\d)/i.test(l));
    const subject=L[0]||defS||(cc?subjOf(cc.id):'');
    return{...r,m,subject,cls:cc?cc.id:'',clsOk:!!cc,on:m>0,bySub:false}});
  /* fichier qui ne cite aucun nom d’enseignant (emploi du temps d’une classe) : repérage par la matière */
  const named={};rows.forEach(r=>{if(r.m>0)named[r.file]=1});
  rows.forEach(r=>{if(named[r.file])return;const subs=[defS,...S.affs.filter(x=>x.prof==U.id&&(!r.cls||x.cls==r.cls)).map(x=>x.subject)].map(ckey).filter(k=>k.length>=3);
    if(subs.some(k=>ckey(r.text).includes(k))){r.m=1;r.on=true;r.bySub=true}});
  /* mêmes créneaux trouvés dans plusieurs fichiers : une seule ligne */
  const M=new Map();rows.forEach(r=>{const k=[r.cls,r.day,r.date||'',r.start,r.end,r.m>0?1:0].join('|'),o=M.get(k);
    if(!o){M.set(k,{...r,files:[r.file]});return}if(!o.files.includes(r.file))o.files.push(r.file);if(r.on)o.on=true});
  return[...M.values()].sort((a,b)=>a.day-b.day||a.start.localeCompare(b.start))}

/* ---------- construire l’emploi du temps final ---------- */
const sameSlot=(a,b)=>a.cls==b.cls&&a.day==b.day&&(a.date||'')==(b.date||'')&&a.start==b.start&&a.end==b.end;
const fl=t=>t.files||(t.file?[t.file]:[]);
const mins=t=>{const a=t.start.split(':'),b=t.end.split(':');return(+b[0]*60+ +b[1])-(+a[0]*60+ +a[1])};
const fh=m=>Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
const cn=id=>(S.classes.find(c=>c.id==id)||{}).name||'';
const subjOf=id=>{const a=myAffs().find(x=>x.cls==id);return a?a.subject:''};
/* affectation du professeur correspondant à une classe (et à la matière lue dans le PDF s’il en a plusieurs) */
const affFor=(cid,sub)=>{const l=myAffs().filter(a=>a.cls==cid);if(l.length<2)return l[0]||null;const k=ckey(sub||'');return l.find(a=>k&&(ckey(a.subject).includes(k)||k.includes(ckey(a.subject))))||l[0]};
/* place un cours dans l’emploi du temps : doublon, fusion avec un créneau voisin de la même classe et matière, conflit ou nouveau cours */
function place(t,pool,force){
  if(pool.some(u=>sameSlot(u,t)))return{r:'dup'};
  const m=pool.find(u=>u.cls==t.cls&&nz(u.subject)==nz(t.subject)&&u.day==t.day&&(u.date||'')==(t.date||'')&&u.start<=t.end&&t.start<=u.end);
  if(m){const s=t.start<m.start?t.start:m.start,e=t.end>m.end?t.end:m.end,x=clash({...m,start:s,end:e},pool.filter(u=>u!=m));
    if(!x){m.start=s;m.end=e;return{r:'merge',u:m}}}
  const x=clash(t,pool);if(x&&!force)return{r:'clash',u:x};
  return{r:'new'}}
function confl(list){const L=list.slice().sort((a,b)=>(a.date||'').localeCompare(b.date||'')||DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.start.localeCompare(b.start)),o=[];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(clash(L[i],[L[j]]))o.push([L[i],L[j]]);return o}
const lbl=t=>(t.date?fmtD(t.date):t.day)+' '+t.start+'–'+t.end+' · '+cn(t.cls)+' · '+t.subject;

/* ---------- état et actions ---------- */
let tmode='w',edtF='',imp={name:'',raw:[],files:[],rows:[],mode:'w',busy:false,err:''};
function setTM(m){tmode=m;render()}
function setEF(id){edtF=id;render()}
function addT(){
  if(!ok('prof'))return toast('Action non autorisée');
  const a=myAffs().find(x=>x.id==$('tk').value);if(!a)return toast('Choisissez une classe et une matière');
  const t={id:uid(),owner:acc().id,aff:a.id,cls:a.cls,start:$('ts').value,end:$('te').value,subject:$('tsub').value.trim()||a.subject,src:'manuel'};
  if(niv()=='sup'){t.type=($('tty')||{}).value||'CM';t.room=((($('trm')||{}).value)||'').trim()}
  if(tmode=='d'){const d=$('tdt').value;if(!d)return toast('Choisissez la date du cours');const w=dowIso(d);if(w<0)return toast('Il n’y a pas de cours le dimanche');t.date=d;t.day=DAYS[w]}else t.day=$('td').value;
  if(!t.start||!t.end||t.end<=t.start)return toast('L’heure de fin doit suivre le début');
  const p=place(t,mySched());
  if(p.r=='dup')return toast('Ce cours existe déjà dans votre emploi du temps');
  if(p.r=='clash')return toast('Conflit avec votre cours de '+p.u.start+' à '+p.u.end+' ('+cn(p.u.cls)+')');
  if(p.r=='new')S.sched.push(t);
  save();render();toast(p.r=='merge'?'Cours fusionné avec le créneau voisin de la même classe':'Cours ajouté')}
function delT(id){const t=S.sched.find(x=>x.id==id);if(!t||!ok('prof')||ownerOf(t)!=acc().id)return toast('Action non autorisée');S.sched=S.sched.filter(x=>x.id!=id);save();render()}
function fusion(){
  if(!ok('prof'))return toast('Action non autorisée');
  const U=acc().id,own=S.sched.filter(t=>ownerOf(t)==U).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||DAYS.indexOf(a.day)-DAYS.indexOf(b.day)||a.start.localeCompare(b.start)),out=[];let dup=0,mg=0;
  own.forEach(t=>{const p=place(t,out,true);if(p.r=='dup')dup++;else if(p.r=='merge')mg++;else{t.owner=t.owner||U;out.push(t)}});
  S.sched=S.sched.filter(t=>ownerOf(t)!=U).concat(out);save();render();const k=confl(out).length;
  toast(dup+mg?dup+' doublon(s) supprimé(s), '+mg+' créneau(x) fusionné(s)'+(k?', '+k+' conflit(s) à résoudre':''):k?k+' conflit(s) à résoudre':'Votre emploi du temps est déjà propre')}
function delSrc(n){if(!ok('prof'))return;const U=acc().id;
  S.sched=S.sched.map(t=>{if(ownerOf(t)!=U||t.src!='pdf')return t;const a=fl(t);if(!a.includes(n))return t;const b=a.filter(x=>x!=n);if(!b.length)return null;t.files=b;return t}).filter(Boolean);save();render();toast('Cours issus de « '+n+' » retirés')}
async function impFile(input){
  const fs=[...input.files];input.value='';if(!fs.length||!ok('prof'))return;
  imp.name=($('pname')||{}).value||imp.name||acc().name;imp.err='';
  if(!mine().length){imp.err='Créez d’abord au moins une classe dans « Classes et élèves ».';return render()}
  imp.busy=true;render();const errs=[];
  for(const f of fs){
    if(!/\.pdf$/i.test(f.name)&&f.type!='application/pdf'){errs.push(f.name+' : ce n’est pas un PDF');continue}
    if(imp.files.some(x=>x.name==f.name)){errs.push(f.name+' : déjà chargé');continue}
    try{const r=await pdfRaw(f);
      if(!r.text){errs.push(f.name+' : aucun texte lisible (photo ou scan)');continue}
      if(!r.cands.length){errs.push(f.name+' : aucun cours reconnu (jours et horaires introuvables)');continue}
      imp.raw=imp.raw.concat(r.cands);imp.files.push({name:f.name,n:r.cands.length})}
    catch(e){errs.push(f.name+' : lecture impossible ('+(e&&e.message?e.message:'fichier invalide')+')')}}
  imp.busy=false;imp.err=errs.join(' · ');if(imp.raw.length)impRun();render()}
function impRun(){imp.rows=enrich(imp.raw,imp.name);imp.mode=imp.rows.some(r=>r.m>0&&r.date)?'d':'w'}
function impAgain(){imp.name=$('pname').value;if(imp.raw.length)impRun();render()}
function impRm(n){imp.raw=imp.raw.filter(r=>r.file!=n);imp.files=imp.files.filter(f=>f.name!=n);if(imp.raw.length)impRun();else imp.rows=[];render()}
function impSet(i,k,v){imp.rows[i][k]=v}
function impDate(i,v){const r=imp.rows[i];r.date=v;const w=v?dowIso(v):-1;if(w>=0){r.day=w;render()}}
function impMode(m){imp.mode=m;render()}
function impReset(){imp={name:imp.name,raw:[],files:[],rows:[],mode:'w',busy:false,err:''};render()}
function impAdd(){
  if(!ok('prof'))return toast('Action non autorisée');
  const sel=imp.rows.filter(r=>r.on);if(!sel.length)return toast('Cochez au moins un cours');
  let n=0,dup=0,bad=0,cl=0,mg=0;const pool=mySched().slice(),U=acc().id;
  sel.sort((a,b)=>(a.date||'').localeCompare(b.date||'')||a.day-b.day||a.start.localeCompare(b.start)).forEach(r=>{
    const c=affFor(r.cls,r.subject);if(!c||!r.start||!r.end||r.end<=r.start){bad++;return}
    const t={id:uid(),owner:U,aff:c.id,cls:c.cls,day:DAYS[r.day],start:r.start,end:r.end,subject:(r.subject||c.subject||'').trim(),src:'pdf',files:r.files||[r.file]};
    if(imp.mode=='d'&&r.date){t.date=r.date;t.day=DAYS[dowIso(r.date)]||t.day}
    const p=place(t,pool);
    if(p.r=='dup'){dup++;const u=pool.find(x=>sameSlot(x,t));if(u&&u.src=='pdf')u.files=[...new Set([...fl(u),...t.files])];return}
    if(p.r=='clash'){cl++;return}
    if(p.r=='merge'){mg++;return}
    S.sched.push(t);pool.push(t);n++});
  save();impReset();toast(n+' cours ajouté(s)'+(mg?', '+mg+' fusionné(s)':'')+(dup?', '+dup+' déjà présent(s)':'')+(cl?', '+cl+' ignoré(s) pour conflit d’horaire (voir plus bas)':'')+(bad?', '+bad+' incomplet(s) (classe à choisir)':''))}

/* ---------- affichage ---------- */
const PAL=['mint','peach','blue','sun','lil'],pal=s=>PAL[[...String(s||'')].reduce((a,c)=>a+c.charCodeAt(0),0)%PAL.length];
function block(t,del){const c=S.classes.find(k=>k.id==t.cls);
  return`<div class="cb ${pal(t.subject)}"><b>${t.start}–${t.end}</b><span>${esc(t.subject)}</span><small>${esc(c?c.name:'')}${t.type?' · '+t.type:''}${t.room?' · '+esc(t.room):''}${role!='prof'?' · '+esc(nm(ownerOf(t))):''}</small>${t.date?`<i>${fmtD(t.date)}</i>`:''}${t.src=='pdf'&&role=='prof'?'<i>PDF</i>':''}${del?`<button class="x" title="Supprimer" onclick="delT('${t.id}')">×</button>`:''}</div>`}
function edtWeek(list,del){
  const now=new Date(),dow=(now.getDay()+6)%7,mon=new Date(now.getFullYear(),now.getMonth(),now.getDate()-dow);
  const wk=DAYS.map((d,i)=>{const dt=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i),iso=isoD(dt);
    const it=list.filter(t=>t.date?t.date==iso:t.day==d).sort((a,b)=>a.start.localeCompare(b.start));
    return`<div class="wd ${i==dow?'now':''}"><h4>${d}<small>${dt.getDate()}/${dt.getMonth()+1}</small></h4>${it.length?it.map(t=>block(t,del)).join(''):'<span class="mu">Libre</span>'}</div>`}).join('');
  return`<h3>Cette semaine</h3><div class="wk">${wk}</div>`}
function edtDated(list,del){const today=isoD(new Date()),l=list.filter(t=>t.date).sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start));if(!l.length)return'';
  return`<h3>Cours à date précise</h3><div class="card tw"><table><tr><th>Date</th><th>Horaire</th><th>Matière</th><th>Classe</th>${del?'<th></th>':''}</tr>${l.map(t=>`<tr style="${t.date<today?'opacity:.5':''}"><td>${fmtD(t.date)}</td><td>${t.start}–${t.end}</td><td>${esc(t.subject)}</td><td>${esc(cn(t.cls))}</td>${del?`<td><button class="btn d sm" onclick="delT('${t.id}')">Supprimer</button></td>`:''}</tr>`).join('')}</table></div>`}
/* résumé : l’emploi du temps final regroupe toutes les classes du professeur */
function edtSum(list){
  const wk=list.filter(t=>!t.date),ids=[...new Set(list.map(t=>t.cls))],k=confl(list).length;
  const per=ids.map(id=>[cn(id),wk.filter(t=>t.cls==id).reduce((a,t)=>a+mins(t),0)]).filter(x=>x[0]);
  return`<div class="grid">${kp(wk.length,'Cours par semaine')}${kp(fh(wk.reduce((a,t)=>a+mins(t),0)),'Heures par semaine')}${kp(ids.length,'Classes')}${kp(k,'Conflits')}</div>
  <div class="card"><div class="ch">Mon emploi du temps final<button class="btn s sm" onclick="fusion()">Fusionner et nettoyer</button></div>
  <p class="mu" style="margin:0 0 8px">Vous enseignez dans plusieurs classes, chacune avec son propre emploi du temps. My School rassemble tous les cours qui vous concernent en <b>un seul emploi du temps</b>, visible par vous seul. Les doublons sont supprimés et les créneaux qui se suivent dans une même classe sont fusionnés.</p>
  ${per.length?`<div class="row">${per.map(x=>`<span class="tag">${esc(x[0])} : ${fh(x[1])} par semaine</span>`).join('')}</div>`:''}</div>`}
function edtConf(list){const c=confl(list);if(!c.length)return'';
  return`<div class="card" style="border-left:5px solid var(--r)"><div class="ch">Conflits d’horaire<span class="tag r">${c.length}</span></div><p class="mu" style="margin-top:0">Vous ne pouvez pas être dans deux classes en même temps. Gardez un seul des deux cours.</p>
  ${c.map(p=>`<div class="pvr"><span style="flex:1;min-width:200px">${esc(lbl(p[0]))}</span><span class="mu">et</span><span style="flex:1;min-width:200px">${esc(lbl(p[1]))}</span><button class="btn s sm" onclick="delT('${p[1].id}')">Garder le premier</button><button class="btn s sm" onclick="delT('${p[0].id}')">Garder le second</button></div>`).join('')}</div>`}
function edtFilt(list){const ids=mine().filter(c=>list.some(t=>t.cls==c.id));if(ids.length<2)return'';
  return`<div class="row"><div class="seg"><button class="${edtF?'':'on'}" onclick="setEF('')">Toutes mes classes</button>${ids.map(c=>`<button class="${edtF==c.id?'on':''}" onclick="setEF('${c.id}')">${esc(c.name)}</button>`).join('')}</div></div>`}
function edtSrc(list){const M=new Map();let man=0;list.forEach(t=>{if(t.src=='pdf')fl(t).forEach(f=>M.set(f,(M.get(f)||0)+1));else man++});if(!M.size&&!man)return'';
  return`<details><summary>D’où viennent mes cours ?</summary><div class="card">${man?`<div class="row" style="justify-content:space-between"><span>Saisis à la main</span><span class="tag">${man} cours</span></div>`:''}${[...M].map(x=>`<div class="row" style="justify-content:space-between"><span>${esc(x[0])}</span><span><span class="tag">${x[1]} cours</span> <button class="btn d sm" onclick="delSrc(${esc(JSON.stringify(x[0])).replace(/'/g,'&#39;')})">Retirer</button></span></div>`).join('')}</div></details>`}
function edtAdd(){const K=myAffs(),sup=niv()=='sup';
  if(!K.length)return'<div class="card"><p class="empty">Aucune affectation : la direction doit d’abord vous affecter à une classe et une matière.</p></div>';
  return`<div class="card"><div class="ch">Ajouter un cours<div class="seg"><button class="${tmode=='w'?'on':''}" onclick="setTM('w')">Chaque semaine</button><button class="${tmode=='d'?'on':''}" onclick="setTM('d')">Date précise</button></div></div>
  <div class="row">${tmode=='w'?`<select id="td">${DAYS.map(d=>`<option>${d}</option>`).join('')}</select>`:`<input type="date" id="tdt" value="${today()}">`}
  <input type="time" id="ts" value="08:00"><input type="time" id="te" value="10:00">
  <select id="tk">${K.map(a=>`<option value="${a.id}" ${a.id==affId?'selected':''}>${esc(cn(a.cls))} · ${esc(a.subject)}</option>`).join('')}</select>
  ${sup?`<select id="tty">${SEANCES.map(x=>`<option>${x}</option>`).join('')}</select><input id="trm" placeholder="Salle" style="width:100px">`:''}
  <input id="tsub" placeholder="Matière (par défaut : celle de l’affectation)" style="flex:1;min-width:170px"><button class="btn" onclick="addT()">Ajouter le cours</button></div></div>`}
function rowClash(r,i){
  const key=x=>imp.mode=='d'&&x.date?'d'+x.date:'w'+x.day;
  const t={id:'p'+i,day:DAYS[r.day],date:imp.mode=='d'?r.date:'',start:r.start,end:r.end};
  if(mySched().some(u=>sameSlot(u,{...t,cls:r.cls})))return{dup:1};
  const a=clash(t);if(a&&!(a.cls==r.cls&&nz(a.subject)==nz(r.subject)))return{c:lbl(a)};
  const b=imp.rows.find((q,j)=>j<i&&q.on&&r.on&&q.cls!=r.cls&&key(q)==key(r)&&q.start<r.end&&r.start<q.end);
  return b?{c:'une autre ligne cochée ('+cn(b.cls)+' '+b.start+'–'+b.end+')'}:{}}
function prow(r,i){const K=mine(),ck=rowClash(r,i);
  return`<div class="pvr ${r.on?'':'off'}"><input type="checkbox" ${r.on?'checked':''} onchange="impSet(${i},'on',this.checked);this.closest('.pvr').classList.toggle('off',!this.checked)">
  <select onchange="impSet(${i},'day',+this.value)">${DAYS.map((d,k)=>`<option value="${k}" ${k==r.day?'selected':''}>${d}</option>`).join('')}</select>
  ${imp.mode=='d'?`<input type="date" value="${r.date||''}" onchange="impDate(${i},this.value)">`:''}
  <input type="time" value="${r.start}" onchange="impSet(${i},'start',this.value)"><input type="time" value="${r.end}" onchange="impSet(${i},'end',this.value)">
  <input value="${esc(r.subject)}" placeholder="Matière" onchange="impSet(${i},'subject',this.value)" style="flex:1;min-width:130px">
  <select onchange="impSet(${i},'cls',this.value)"><option value="" ${r.cls?'':'selected'}>Choisir la classe…</option>${K.map(c=>`<option value="${c.id}" ${c.id==r.cls?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
  ${r.m==1&&!r.bySub?'<span class="tag o">nom partiel</span>':''}${r.bySub?'<span class="tag o">repéré par la matière</span>':''}${!r.cls?'<span class="tag r">classe à choisir</span>':r.m>0&&!r.clsOk?'<span class="tag o">classe à vérifier</span>':''}${ck.dup?'<span class="tag">déjà dans votre emploi du temps</span>':''}${ck.c?`<span class="tag r">chevauche : ${esc(ck.c)}</span>`:''}
  <small class="mu pvt">${esc(r.text.slice(0,90))}${r.files&&r.files.length>1?' · trouvé dans '+r.files.length+' fichiers':''}</small></div>`}
function edtImp(){
  const mt=imp.rows.map((r,i)=>[r,i]).filter(x=>x[0].m>0),ot=imp.rows.map((r,i)=>[r,i]).filter(x=>!x[0].m),dated=imp.rows.some(r=>r.date);
  return`<div class="card"><div class="ch">Importer les emplois du temps en PDF</div>
  <p class="mu" style="margin-top:0">Chaque classe a son emploi du temps. Choisissez <b>tous</b> les PDF d’un coup (un par classe, ou le PDF général de l’école). My School analyse chaque fichier, repère vos cours grâce à votre nom, reconnaît la classe d’après le titre du PDF, puis fabrique <b>un seul emploi du temps</b> pour vous. Chaque élève de vos classes verra seulement ses cours.</p>
  <div class="row"><input id="pname" value="${esc(imp.name||acc().name)}" oninput="imp.name=this.value" placeholder="Votre nom tel qu’il est écrit dans les PDF" style="flex:1;min-width:200px">
  <label class="btn s" style="cursor:pointer">${imp.files.length?'Ajouter d’autres PDF':'Choisir les PDF'}<input type="file" id="pf" accept="application/pdf,.pdf" multiple onchange="impFile(this)" hidden></label>${imp.raw.length?'<button class="btn s" onclick="impAgain()">Chercher ce nom</button>':''}</div>
  ${imp.busy?'<div class="hint">Lecture des PDF en cours…</div>':''}${imp.err?`<div class="hint" style="background:var(--rt);color:var(--r)">${esc(imp.err)}</div>`:''}
  ${imp.files.length?`<div class="row">${imp.files.map(f=>`<span class="tag">${esc(f.name)} · ${f.n} lignes <a href="#" onclick="impRm(${esc(JSON.stringify(f.name)).replace(/'/g,'&#39;')});return false" title="Retirer ce fichier" style="color:inherit;text-decoration:none">×</a></span>`).join('')}</div>`:''}
  ${imp.raw.length?`<div class="hint">${imp.files.length} fichier(s) analysé(s) : ${imp.rows.length} créneaux détectés, dont <b>${mt.length}</b> pour « ${esc(imp.name)} ». Vérifiez, corrigez si besoin, puis ajoutez.</div>
  ${dated?`<div class="row"><span class="mu">Ces PDF contiennent des dates. Ajouter les cours :</span><div class="seg"><button class="${imp.mode=='w'?'on':''}" onclick="impMode('w')">Chaque semaine</button><button class="${imp.mode=='d'?'on':''}" onclick="impMode('d')">À la date du PDF</button></div></div>`:''}
  ${mt.length?mt.map(x=>prow(x[0],x[1])).join(''):'<p class="empty">Aucune ligne ne contient ce nom. Vérifiez l’orthographe ci-dessus, ou cochez des lignes parmi les autres.</p>'}
  ${ot.length?`<details><summary>Autres lignes des PDF (${ot.length}), autres professeurs</summary>${ot.map(x=>prow(x[0],x[1])).join('')}</details>`:''}
  <div class="row" style="margin-top:12px"><button class="btn" onclick="impAdd()">Ajouter la sélection à mon emploi du temps</button><button class="btn s" onclick="impReset()">Annuler</button></div>`:''}</div>`}
function edt(){
  const list=mySched(),prof=role=='prof';
  if(!prof){const staff=role=='educ'||role=='dir';if(edtF&&!mine().some(c=>c.id==edtF))edtF='';const shown=staff&&edtF?list.filter(t=>t.cls==edtF):list;
    return`<h2>${staff?(role=='dir'?'Emplois du temps':'Emploi du temps de mes classes'):'Mon emploi du temps'}</h2><div class="hint">${staff?'Les emplois du temps sont saisis par les '+W('profs').toLowerCase()+' pour leurs affectations. Vous les consultez ici.':'Cet emploi du temps se remplit automatiquement avec les cours que vos '+W('profs').toLowerCase()+' ajoutent pour votre '+W('clsL')+'.'}</div>${staff?edtFilt(list):''}${edtWeek(shown,false)}${edtDated(shown,false)}${list.length?'':'<p class="empty">Aucun cours programmé pour le moment.</p>'}`}
  if(edtF&&!mine().some(c=>c.id==edtF))edtF='';
  const shown=edtF?list.filter(t=>t.cls==edtF):list;
  return`<h2>Mon emploi du temps</h2>${edtSum(list)}${edtConf(list)}${edtFilt(list)}${edtWeek(shown,true)}${edtDated(shown,true)}${list.length?'':'<p class="empty">Aucun cours programmé pour le moment. Importez les PDF de vos classes ou ajoutez vos cours ci-dessous.</p>'}${edtSrc(list)}${edtAdd()}${edtImp()}`}
