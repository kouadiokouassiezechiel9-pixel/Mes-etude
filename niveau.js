/* Niveau de l’établissement : 'sec' (collège et lycée) ou 'sup' (enseignement supérieur).
   Vocabulaire, périodes, onglets selon le rôle, et tous les calculs de notes. */
const LV={sec:['6e','5e','4e','3e','2nde','1ère','Tle'],sup:['L1','L2','L3','M1','M2']};
const SEM0={L1:0,L2:2,L3:4,M1:0,M2:2};
const EVT={sec:['Interrogation','Devoir','Composition','Examen'],sup:['Contrôle continu','TD','TP','Examen','Rattrapage']};
const SEANCES=['CM','TD','TP'];
const WD={
 sec:{eleve:'Élève',eleves:'Élèves',eleveL:'élève',elevesL:'élèves',prof:'Professeur',profs:'Professeurs',dir:'Direction',cls:'Classe',clss:'Classes',clsL:'classe',clssL:'classes',mat:'Matricule',doc:'Bulletin',docs:'Bulletins',notes:'Notes et bulletin',per:'Année scolaire',classes:'Classes et élèves',cl2:'Classes et affectations'},
 sup:{eleve:'Étudiant',eleves:'Étudiants',eleveL:'étudiant',elevesL:'étudiants',prof:'Enseignant',profs:'Enseignants',dir:'Scolarité',cls:'Promotion',clss:'Promotions',clsL:'promotion',clssL:'promotions',mat:'Numéro étudiant',doc:'Relevé de notes',docs:'Relevés de notes',notes:'Notes et relevé',per:'Année universitaire',classes:'Promotions et étudiants',cl2:'Filières, UE et enseignements'}};

/* établissement et niveau courants */
const etOf=c=>{const k=c&&typeof c=='object'?c:S.classes.find(x=>x.id==c);return k?S.etabs.find(e=>e.id==k.et)||null:null};
const nivC=c=>(etOf(c)||{}).niv||'sec';
function curEt(){const U=acc();if(!U)return null;if(U.et)return S.etabs.find(e=>e.id==U.et)||null;return etOf(cur())}
const niv=()=>(curEt()||{}).niv||'sec';
const W=(k,n)=>(WD[n||niv()]||WD.sec)[k]||WD.sec[k]||k;

/* périodes : 3 trimestres (0 = année) ou 2 semestres */
let TM=1;
const monthTerm=(m,n)=>n=='sup'?(m>=9||m==1?1:2):(m>=9?1:m<=3?2:3);
const termNow=()=>monthTerm(new Date().getMonth()+1,niv());
const termOf=d=>monthTerm(+String(d).slice(5,7),niv());
const semNum=(lv,t)=>(SEM0[lv]||0)+t;
function normTM(){if(niv()=='sup'){if(TM!=1&&TM!=2)TM=termNow()}else if(TM<0||TM>3)TM=termNow()}
function TL(t,short){
  if(niv()=='sup'){if(!t)return'Année';const c=typeof cur=='function'?cur():null,k=semNum(c&&c.level,t);return short?'S'+k:'Semestre '+k}
  return t?(t==1?'1er':t+'e')+(short?' trim.':' trimestre'):short?'Année':'Année scolaire'}
const tlg=t=>niv()=='sup'?'Sem. '+t:TL(t,1);
const termSeg=()=>`<div class="seg">${(niv()=='sup'?[1,2]:[1,2,3,0]).map(t=>`<button class="${TM==t?'on':''}" onclick="setTerm(${t})">${TL(t,1)}</button>`).join('')}</div>`;

/* mentions */
function mention(m,n){if(m==null)return'';n=n||niv();
  if(n=='sup')return m>=16?'Très bien':m>=14?'Bien':m>=12?'Assez bien':m>=10?'Passable':'Ajourné';
  return m>=16?'Excellent travail':m>=14?'Très bien':m>=12?'Bien':m>=10?'Passable':'Insuffisant, des efforts sont attendus'}

/* ---------- calculs ---------- */
const affOf=id=>S.affs.find(a=>a.id==id);
const ueOf=id=>S.ues.find(u=>u.id==id);
/* période d’une évaluation : au supérieur elle vient de l’UE de l’enseignement */
function evT(e){const a=affOf(e.aff);if(a&&a.ue){const u=ueOf(a.ue);if(u)return u.sem}return e.term||1}
/* moyenne /20 d’un élève dans une affectation (au supérieur : un EC). Le rattrapage remplace la moyenne s’il est meilleur. */
function avgA(id,a,pub,t){
  const T=t===undefined?TM:t;let x=0,y=0,rat=null;
  S.evals.forEach(e=>{if(e.aff!=a.id||(pub&&!e.pub)||(T&&evT(e)!=T))return;const v=e.g[id];if(v===undefined||v===''||v===null)return;
    const n=v/e.max*20;if(e.type=='Rattrapage'){rat=rat==null?n:Math.max(rat,n);return}x+=n*e.coef;y+=e.coef});
  const m=y?x/y:null;return rat==null?m:m==null?rat:Math.max(m,rat)}
/* moyenne d’une UE : EC pondérés par leur coefficient */
function ueAvg(id,u,pub){let x=0,y=0;S.affs.filter(a=>a.ue==u.id).forEach(a=>{const m=avgA(id,a,pub,0);if(m!=null){x+=m*a.coef;y+=a.coef}});return y?x/y:null}
/* résultat d’un semestre : UE (≥10 validée), moyenne pondérée par les crédits, crédits acquis, compensation si activée */
function semRes(id,c,sem,pub){
  const k=c&&typeof c=='object'?c:S.classes.find(x=>x.id==c),et=etOf(k);
  const rows=S.ues.filter(u=>u.cls==(k||{}).id&&(!sem||u.sem==sem)).sort((a,b)=>a.sem-b.sem||String(a.code).localeCompare(String(b.code))).map(u=>({u,m:ueAvg(id,u,pub),cred:+u.credits||0,ecs:S.affs.filter(a=>a.ue==u.id).map(a=>({a,m:avgA(id,a,pub,0)}))}));
  let x=0,y=0;rows.forEach(r=>{if(r.m!=null){x+=r.m*r.cred;y+=r.cred}});
  const m=y?x/y:null,comp=!!(et&&et.compens)&&m!=null&&m>=10;
  rows.forEach(r=>{r.ok=r.m!=null&&r.m>=10;r.comp=!r.ok&&comp&&r.m!=null;r.acq=r.ok||r.comp?r.cred:0});
  const tot=rows.reduce((t,r)=>t+r.cred,0),acq=rows.reduce((t,r)=>t+r.acq,0),done=rows.length>0&&rows.every(r=>r.ok||r.comp);
  return{rows,m,tot,acq,comp,valid:done}}
/* moyenne générale : pondérée par les coefficients des affectations (collège et lycée), ou moyenne du semestre (supérieur) */
function avg(id,c,pub,t){
  const T=t===undefined?TM:t,k=S.classes.find(x=>x.id==c);if(!k)return null;
  if(nivC(k)=='sup')return semRes(id,k,T,pub).m;
  let a=0,b=0;S.affs.filter(x=>x.cls==c).forEach(x=>{const m=avgA(id,x,pub,T);if(m!=null){a+=m*x.coef;b+=x.coef}});return b?a/b:null}
function rank(id,c,pub,t){if(window.NOPEERS&&role=='eleve')return'–';const m=avg(id,c,pub,t);if(m==null)return'–';const l=S.students.filter(s=>s.cls==c).map(s=>avg(s.id,c,pub,t)).filter(x=>x!=null).sort((a,b)=>b-a);return(l.indexOf(m)+1)+'/'+l.length}
function rankA(id,a,pub,t){if(window.NOPEERS&&role=='eleve')return'–';const m=avgA(id,a,pub,t);if(m==null)return'–';const l=S.students.filter(s=>s.cls==a.cls).map(s=>avgA(s.id,a,pub,t)).filter(x=>x!=null).sort((x,y)=>y-x);return(l.indexOf(m)+1)+'/'+l.length}
const mean=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const classAvg=(c,pub,t)=>window.NOPEERS&&role=='eleve'?null:mean(S.students.filter(s=>s.cls==c).map(s=>avg(s.id,c,pub,t)));
const classAvgA=(a,pub,t)=>window.NOPEERS&&role=='eleve'?null:mean(S.students.filter(s=>s.cls==a.cls).map(s=>avgA(s.id,a,pub,t)));

/* ---------- onglets selon le rôle et le niveau ---------- */
function TABS(){
  const s=niv()=='sup';
  if(role=='admin')return[['adm','Établissements'],['usr','Utilisateurs et journal'],['ann','Annonces']];
  if(role=='dir')return[['eta','Vue d’ensemble'],['clv',W('cl2')],['classes',W('classes')],['bul',W('docs')],['prs','Personnel'],['edt','Emplois du temps'],['ann','Annonces']];
  if(role=='educ')return s?[['ann','Annonces']]:[['suivi','Mes classes'],['classes','Élèves et délégués'],['vs','Vie scolaire'],['bul','Bulletins'],['edt','Emploi du temps'],['ann','Annonces']];
  if(role=='prof')return[['dash','Tableau de bord'],['classes','Mes '+W('clssL')],['pres','Présences'],['edt','Emploi du temps'],['notes','Évaluations'],['ann','Annonces']];
  const b=[['home','Accueil'],['bul',W('notes')],['pres','Présences'],['edt','Emploi du temps'],['ann','Annonces']];
  if(!sid)return[['home','Accueil']];
  return isDel()?[...b.slice(0,3),['appel','Faire l’appel'],['saisie','Saisie des notes'],...b.slice(3)]:b}
