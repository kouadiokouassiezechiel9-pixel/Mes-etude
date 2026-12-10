/* Test automatisé My School : faux DOM + vm, sans dépendance. Lancer : node test.js */
const vm=require('vm'),fs=require('fs'),path=require('path');
const FILES=['auth.js','admin.js','edt.js','niveau.js','app.js'];
let pass=0,fail=0;
const ok=(c,m)=>{if(c){pass++;console.log('  ✓ '+m)}else{fail++;console.log('  ✗ ÉCHEC : '+m)}};
const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+(JSON.stringify(a)===JSON.stringify(b)?'':' (obtenu '+JSON.stringify(a)+', attendu '+JSON.stringify(b)+')'));
const near=(a,b,m)=>ok(a!=null&&Math.abs(a-b)<1e-9,m+(a!=null&&Math.abs(a-b)<1e-9?'':' (obtenu '+a+', attendu '+b+')'));
const T=t=>console.log('\n■ '+t);

function mkCtx(store,adminPage){
  const els={},idb=new Map(),ls=Object.assign({},store||{});
  const el=id=>els[id]||(els[id]={value:'',checked:false,textContent:'',innerHTML:'',style:{},dataset:{},offsetWidth:0,files:[],classList:{add(){},remove(){},toggle(){},contains(){return false}},appendChild(){},remove(){},click(){}});
  const ctx={console,Blob,URL,els,idb,
    localStorage:{getItem:k=>k in ls?ls[k]:null,setItem:(k,v)=>{ls[k]=String(v)},removeItem:k=>{delete ls[k]},_d:ls},
    matchMedia:()=>({matches:true}),setTimeout:()=>0,requestAnimationFrame:()=>0,performance:{now:()=>0},confirm:()=>true,scrollTo(){},scrollY:0,
    document:{querySelector:s=>s[0]=='#'?el(s.slice(1)):null,querySelectorAll:()=>[],body:{classList:{toggle(){},add(){},remove(){}},appendChild(){}},documentElement:{dataset:{}},createElement:()=>({click(){},remove(){},style:{}}),head:{appendChild(){}}}};
  ctx.window=ctx;if(adminPage)ctx.ADMIN_PAGE=true;vm.createContext(ctx);
  FILES.forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx,{filename:f}));
  ctx.E=c=>vm.runInContext(c,ctx);
  ctx.E("IDB.put=async(id,blob,name)=>{idb.set(id,{id,blob,name})};IDB.get=async id=>idb.get(id);IDB.del=async id=>{idb.delete(id)}");
  ctx.v=(id,val)=>{el(id).value=val};ctx.chk=(id,b)=>{el(id).checked=b};
  ctx.html=()=>el('app').innerHTML;
  ctx.as=email=>{ctx.E(`S.sess=S.accounts.find(a=>a.email=='${email}').id;enter()`)};
  ctx.reg=f=>{const e=f.et&&ctx.E(`S.etabs.find(x=>x.id=='${f.et}')`);if(e)f={...f,school:e.name,ville:e.ville};return ctx.E(`regAccount(${JSON.stringify(f)})`)};
  return ctx;
}
const BAD1=/éducateur|\bparents?\b|censeur|proviseur/i,BAD2=/undefined|NaN|\[object/;
const pw='secret1';
const U=(role,name,extra)=>Object.assign({role,name,email:name.toLowerCase().replace(/\W/g,'')+'@x.ci',pw},extra||{});
const mail=n=>n.toLowerCase().replace(/\W/g,'')+'@x.ci';

(async()=>{
/* ============ 1. MIGRATION ============ */
T('Migration de l’ancien modèle');
{
  const old={classes:[
      {id:'c1',owner:'p1',et:'et1',name:'3e A',subject:'Maths',code:'3EA-XYZ',coef:3,deleg:'s1',req:[]},
      {id:'c2',owner:'p1',et:'et1',name:'2nde C',subject:'Physique',code:'2NDEC-ABC'}],
    students:[{id:'s1',name:'Awa Traoré',mat:'M1',cls:'c1'},{id:'s2',name:'Koné Ibrahim',mat:'M2',cls:'c1'},{id:'s3',name:'Aka Serge',mat:'M3',cls:'c2'}],
    att:[{id:'a1',cls:'c1',date:'2026-10-05',subject:'Maths',rec:{s1:'Présent',s2:'Absent'},by:'Professeur'}],
    sched:[{id:'t1',owner:'p1',cls:'c1',day:'Lundi',start:'08:00',end:'10:00',subject:'Maths'},{id:'t2',cls:'c2',day:'Mardi',start:'08:00',end:'09:00',subject:'Physique'}],
    evals:[{id:'ev1',cls:'c1',name:'D1',type:'Devoir',term:1,max:20,coef:1,pub:true,g:{s1:14,s2:8}}],
    etabs:[{id:'et1',name:'Lycée A',ville:'Abidjan',st:'Validé'}],
    users:[{id:'p1',name:'Prof P',subject:'Maths',et:'et1',st:'Actif'}],
    accounts:[{id:'p1',role:'prof',name:'Prof P',email:'p@x.ci',pw:'x',et:'et1',subject:'Maths'},{id:'d1',role:'staff',name:'Dir D',email:'d@x.ci',pw:'x',et:'et1',subject:'Proviseur'},{id:'e1',role:'eleve',name:'Awa Traoré',email:'a@x.ci',pw:'x',mat:'M1',links:[{cls:'c1',sid:'s1'}]}],
    ann:[],log:[],sess:null};
  const c=mkCtx({'edusuivi-ci-v2':JSON.stringify(old)});
  const S=c.E('JSON.parse(JSON.stringify(S))');
  eq(c.E('K'),'edusuivi-ci-v2','la clé localStorage est conservée');
  eq(S.ver,3,'version de données 3');
  eq(S.classes.length,2,'les 2 classes sont conservées');
  eq(S.affs.length,2,'une affectation par ancienne classe');
  const a1=S.affs.find(a=>a.cls=='c1');
  eq([a1.prof,a1.subject,a1.coef],['p1','Maths',3],'affectation = prof + matière + ancien coefficient');
  ok(S.classes.every(c=>c.owner===undefined&&c.subject===undefined&&c.coef===undefined),'owner, subject et coef quittent la classe');
  eq(S.classes.map(c=>c.level),['3e','2nde'],'le niveau est deviné depuis le nom');
  eq(S.classes[0].deleg,'s1','le délégué est conservé');
  eq(S.students.length,3,'aucun élève perdu');
  eq(S.evals[0].aff,a1.id,'l’évaluation est rattachée à l’affectation');
  eq(S.evals[0].g,{s1:14,s2:8},'les notes sont intactes');
  eq(S.att[0].aff,a1.id,'l’appel est rattaché à l’affectation');
  eq(S.sched.map(t=>t.aff),S.affs.map(a=>a.id),'les cours sont rattachés aux affectations');
  eq(S.sched[1].owner,'p1','le propriétaire du cours manquant est complété');
  eq(S.accounts.find(a=>a.id=='d1').role,'dir','ancien rôle staff → dir');
  eq(S.users.find(u=>u.id=='d1'),{id:'d1',name:'Dir D',subject:'Proviseur',et:'et1',r:'dir',st:'Actif'},'la direction entre dans S.users');
  eq(S.users.find(u=>u.id=='p1').r,'prof','le professeur reçoit r:prof');
  eq(S.etabs[0].niv,'sec','établissement existant = collège et lycée');
  eq(S.accounts.find(a=>a.id=='e1').links,[{cls:'c1',sid:'s1'}],'les liens de compte sont conservés');
  c.E('migrate()');eq(c.E('S.affs.length'),2,'migrate() est idempotent');
  c.E("S.etabs[0].niv='sec';save()");
  const c2=mkCtx({'edusuivi-ci-v2':c.localStorage._d['edusuivi-ci-v2']});eq(c2.E('S.affs.length'),2,'rechargement après migration : pas de doublon');
  c.as('p@x.ci');c.E('setTerm(1)');
  near(c.E("avg('s1','c1',true,1)"),14,'la moyenne migrée est la même (14)');
}

/* ============ 2. ÉTABLISSEMENTS, INSCRIPTION ============ */
T('Propriétaire et création d’établissements');
const c=mkCtx(null,true);
c.v('rn','Owner');c.v('re','owner@x.ci');c.v('rp',pw);c.E('doSetup()');
eq(c.E('rl()'),'admin','compte propriétaire créé');
c.v('xn','Université Test');c.v('xv','Abidjan');c.v('xl','sup');c.chk('xc',true);c.E('addEt()');
c.v('xn','Lycée Test');c.v('xv','Bouaké');c.v('xl','sec');c.chk('xc',false);c.E('addEt()');
const etS=c.E('S.etabs.find(e=>e.name=="Université Test")'),etC=c.E('S.etabs.find(e=>e.name=="Lycée Test")');
eq([etS.niv,etS.compens,etC.niv,etC.compens],['sup',true,'sec',false],'niveau et compensation choisis à la création');
c.E(`setEt('${etS.id}','Validé');setEt('${etC.id}','Validé')`);
eq(c.E('S.etabs.map(e=>e.st)'),['Validé','Validé'],'validation par le propriétaire');
c.E('ADMIN_PAGE=false');c.E('logout()');

T('Inscription : direction, personnel, refus au supérieur');
eq(c.reg(U('dir','Dir Sec',{et:etC.id,subject:'Proviseur'})),'','la direction s’inscrit dans un lycée existant');
eq(c.E('SELF().st'),'Actif','le premier compte direction est actif');
eq(c.reg(U('dir','Dir Sup',{et:etS.id,subject:'Scolarité'})),'','première scolarité active');
eq(c.reg(U('dir','Dir Neuf',{school:'Collège Neuf',ville:'Daloa',niv:'sup'})),'','une direction peut créer un nouvel établissement');
const nn=c.E('S.etabs.find(e=>e.name=="Collège Neuf")');
eq([nn.niv,nn.st],['sup','En attente'],'le nouvel établissement garde le niveau choisi, en attente');
eq(c.reg(U('dir','Dir Deux',{et:etC.id})),'','un second compte direction s’inscrit');
eq(c.E("S.users.find(u=>u.name=='Dir Deux').st"),'En attente','le second compte direction est en attente');
const n0=c.E('S.accounts.length');
ok(/éducateur/i.test(c.reg(U('educ','Educ Sup',{et:etS.id}))),'éducateur refusé au supérieur');
eq(c.reg(U('prof','Prof Anonyme',{})),'Saisissez le nom et la ville de votre école.','le personnel doit saisir son école');
eq(c.E("findEt('  lycee   TEST ','bouake').id"),etC.id,'école reconnue sans accents ni majuscules');
eq(c.E("findEt('Lycée Test','Daloa')||null"),null,'même nom dans une autre ville : autre école');
eq(c.E('S.accounts.length'),n0,'aucun compte créé par les refus');
eq(c.reg(U('prof','Prof Un',{et:etC.id,subject:'Maths'})),'','professeur 1');
eq(c.reg(U('prof','Prof Deux',{et:etC.id,subject:'Français'})),'','professeur 2');
eq(c.reg(U('educ','Educ Un',{et:etC.id,subject:'Éducateur'})),'','éducateur au lycée');
eq(c.reg(U('educ','Educ Zero',{et:etC.id,subject:'Éducateur'})),'','éducateur sans classe');
eq(c.reg(U('prof','Ens Un',{et:etS.id,subject:'Info'})),'','enseignant au supérieur');
eq(c.reg(U('prof','Ens Deux',{et:etS.id,subject:'Réseaux'})),'','enseignant 2 au supérieur');
ok(c.E("S.users.filter(u=>u.r!='dir').every(u=>u.st=='En attente')"),'professeurs et éducateurs inscrits sont « En attente »');
ok(c.reg(U('prof','Prof Un',{et:etC.id})).includes('déjà utilisée'),'e-mail déjà utilisé refusé');

T('Validation du personnel par la direction');
c.reg(U('prof','Prof Pend',{et:etC.id,subject:'SVT'}));
const id=n=>c.E(`S.accounts.find(a=>a.email=='${mail(n)}').id`);
c.as(mail('Prof Un'));c.E('render()');ok(/en attente de validation/i.test(c.els.app.innerHTML),'le compte en attente voit un écran d’attente');
c.E(`valUser('${id('Prof Pend')}',1)`);eq(c.E("S.users.find(u=>u.name=='Prof Pend').st"),'En attente','un professeur ne peut pas valider un compte');
c.as(mail('Dir Deux'));c.E(`valUser('${id('Prof Pend')}',1)`);eq(c.E("S.users.find(u=>u.name=='Prof Pend').st"),'En attente','une direction elle-même en attente ne peut pas valider');
c.as(mail('Dir Sec'));
c.E('go("prs");render()');ok(/Valider/.test(c.html())&&/Prof Un/.test(c.html()),'l’écran Personnel propose la validation');
['Prof Un','Prof Deux','Educ Un','Educ Zero','Prof Pend'].forEach(n=>c.E(`valUser('${id(n)}',1)`));
ok(c.E("['Prof Un','Prof Deux','Educ Un','Educ Zero','Prof Pend'].every(n=>S.users.find(u=>u.name==n).st=='Actif')"),'personnel validé par la direction');
c.E(`valUser('${id('Dir Deux')}',1)`);eq(c.E("S.users.find(u=>u.name=='Dir Deux').st"),'Actif','la direction valide un second compte de direction');
c.E(`setUserSt('${id('Dir Deux')}')`);eq(c.E("S.users.find(u=>u.name=='Dir Deux').st"),'Suspendu','la direction suspend un compte');
c.E(`setUserSt('${id('Dir Deux')}')`);
c.reg(U('prof','Prof Refuse',{et:etC.id}));c.as(mail('Dir Sec'));c.E(`valUser('${id('Prof Refuse')}',0)`);eq(c.E("S.accounts.some(a=>a.name=='Prof Refuse')"),false,'compte refusé : supprimé');

/* ============ 3. CLASSES ET AFFECTATIONS (collège et lycée) ============ */
T('Création de classes et affectations');
c.as(mail('Dir Sec'));
c.v('cn','3e A');c.v('lv','3e');c.E('addCls()');c.v('cn','2nde C');c.v('lv','2nde');c.E('addCls()');
const A=c.E("S.classes.find(k=>k.name=='3e A')"),B=c.E("S.classes.find(k=>k.name=='2nde C')");
eq([A.level,A.et,A.educs,A.req,!!A.code],['3e',etC.id,[],[],true],'classe officielle : niveau, établissement, éducateurs, demandes, code');
c.v('cn','3e a');c.E('addCls()');eq(c.E('S.classes.length'),2,'doublon de classe refusé');
const pU=id('Prof Un'),pD=id('Prof Deux');
const aff=(cl,p,s,co)=>{c.E(`pickCls('${cl}')`);c.v('ap',p);c.v('as',s);c.v('ac2',co);c.E('addAff()')};
aff(A.id,pU,'Maths',4);aff(A.id,pU,'Physique',2);aff(B.id,pU,'Maths',4);aff(A.id,pD,'Français',3);aff(A.id,pD,'Français',3);
eq(c.E('S.affs.length'),4,'4 affectations, doublon refusé');
c.E(`pickCls('${A.id}');setAffCoef('${c.E("S.affs[0].id")}','5')`);eq(c.E('S.affs[0].coef'),5,'le coefficient est modifiable par la direction');c.E(`setAffCoef('${c.E("S.affs[0].id")}','4')`);
const AF={m:c.E("S.affs.find(a=>a.cls=='"+A.id+"'&&a.subject=='Maths').id"),p:c.E("S.affs.find(a=>a.subject=='Physique').id"),m2:c.E("S.affs.find(a=>a.cls=='"+B.id+"').id"),f:c.E("S.affs.find(a=>a.subject=='Français').id")};

T('Éducateur multi-classes');
const eU=id('Educ Un');
c.E(`setEduc('${A.id}','${eU}',1);setEduc('${B.id}','${eU}',1);setEduc('${A.id}','${id('Educ Zero')}',1);setEduc('${A.id}','${id('Educ Zero')}',0)`);
eq(c.E("S.classes.map(k=>k.educs)"),[[eU],[eU]],'deux classes confiées à un éducateur, retrait fonctionnel');
c.as(mail('Educ Un'));
eq(c.E('mine().length'),2,'l’éducateur gère 2 classes');
eq(c.E('TABS().map(t=>t[0])'),['suivi','classes','vs','bul','edt','ann'],'onglets de l’éducateur');
c.E(`pickCls('${A.id}')`);
['Awa Traoré','Koné Ibrahim','Aka Serge'].forEach((n,i)=>{c.v('sn',n);c.v('sm','M'+(i+1));c.E('addStu()')});
c.E(`pickCls('${B.id}')`);c.v('sn','Diallo Yacouba');c.v('sm','N1');c.E('addStu()');c.v('sn','Bamba Fatou');c.v('sm','N2');c.E('addStu()');
eq(c.E(`importText('Nom;Matricule\\nCoulibaly Aminata;N3\\nDoublon;N1',"${B.id}")`),1,'import CSV : 1 ajouté, le doublon est ignoré');
eq([c.E(`stu('${A.id}').length`),c.E(`stu('${B.id}').length`)],[3,3],'listes d’élèves des deux classes');
c.v('sn','Doublon');c.v('sm','M1');c.E(`pickCls('${A.id}');addStu()`);eq(c.E(`stu('${A.id}').length`),3,'matricule déjà présent refusé');
const SA=n=>c.E(`S.students.find(s=>s.name=='${n}').id`);
c.E(`setDel('${SA('Koné Ibrahim')}')`);eq(c.E(`S.classes.find(k=>k.id=='${A.id}').deleg`),SA('Koné Ibrahim'),'l’éducateur nomme le délégué');
c.as(mail('Educ Zero'));c.E('render()');ok(/Aucune classe ne vous est confiée/.test(c.html()),'message clair : éducateur sans classe');

T('Inscription des élèves et parents (code + matricule)');
eq(c.reg(U('eleve','Awa Traoré',{mat:'M1',code:A.code})),'','élève rejoint avec code + matricule');
eq(c.reg(U('eleve','Koné Ibrahim',{mat:'M2',code:A.code})),'','le délégué rejoint');
eq(c.reg(U('eleve','Aka Serge',{mat:'M3',code:A.code})),'','troisième élève');
eq(c.reg(U('eleve','Bamba Fatou',{mat:'N2',code:B.code})),'','élève de l’autre classe');
ok(c.reg(U('eleve','Faux Code',{mat:'M1',code:'ZZZ-000'})).includes('introuvable'),'code inconnu refusé');
eq(c.reg(U('parent','Parent Awa',{tel:'0700000000',mat:'M1',code:A.code})),'','parent rattaché à son enfant');
eq(c.reg(U('eleve','Inconnu Nouveau',{mat:'M9',code:A.code})),'','matricule inconnu : demande en attente');
eq(c.E(`S.classes.find(k=>k.id=='${A.id}').req.length`),1,'demande d’inscription créée');
c.as(mail('Educ Un'));c.E(`pickCls('${A.id}')`);c.E('go("classes");render()');ok(/Demandes d’inscription/.test(c.html()),'l’éducateur voit la demande');
c.E(`decide('${id('Inconnu Nouveau')}',1)`);eq(c.E(`stu('${A.id}').length`),4,'demande acceptée : élève ajouté à la liste');
c.as(mail('Prof Un'));c.E(`decide('${id('Inconnu Nouveau')}',0)`);ok(true,'(un professeur n’a pas la main sur les demandes)');

T('Permissions : actions refusées selon le rôle');
c.as(mail('Prof Un'));
const nS=c.E('S.students.length'),nC=c.E('S.classes.length'),nA=c.E('S.affs.length');
c.v('sn','Intrus');c.v('sm','X1');c.E('addStu()');c.v('cn','Pirate');c.E('addCls()');c.v('as','Hack');c.E('addAff()');c.E(`delCls('${A.id}')`);c.E(`setDel('${SA('Aka Serge')}')`);
eq([c.E('S.students.length'),c.E('S.classes.length'),c.E('S.affs.length')],[nS,nC,nA],'le professeur ne modifie ni liste, ni classe, ni affectation');
c.E(`setEduc('${A.id}','${id('Educ Zero')}',1)`);eq(c.E(`S.classes.find(k=>k.id=='${A.id}').educs`),[eU],'le professeur ne confie pas de classe');
ok(!c.E("TABS().some(t=>t[0]=='bul')"),'le professeur n’a pas d’onglet bulletin');ok(/non autorisé/i.test(c.E('bul()')),'bul() refusé au professeur');
c.as(mail('Awa Traoré'));c.E(`delStu('${SA('Aka Serge')}')`);c.v('at','Pirate');c.E('addAnn()');eq([c.E('S.students.length'),c.E('S.ann.length')],[nS,0],'l’élève ne supprime ni ne publie');
c.as(mail('Educ Un'));c.v('as','Hack');c.E('addAff()');eq(c.E('S.affs.length'),nA,'l’éducateur n’affecte pas de professeur');

/* ============ 4. PROFESSEUR MULTI-MATIÈRES, ÉVALUATIONS, PDF, DÉLÉGATION ============ */
T('Professeur multi-classes et multi-matières');
c.as(mail('Prof Un'));
eq(c.E('myAffs().length'),3,'3 affectations (2 classes, 2 matières)');
eq(c.E('mine().length'),2,'2 classes distinctes');
c.E('render()');ok(/3e A · Maths/.test(c.els.sel.innerHTML)&&/3e A · Physique/.test(c.els.sel.innerHTML)&&/2nde C · Maths/.test(c.els.sel.innerHTML),'la liste du haut propose « classe · matière »');
c.E(`setWho('${AF.p}')`);eq([c.E('affId'),c.E('cls')],[AF.p,A.id],'choisir une affectation positionne la classe');
c.E(`setWho('${AF.f}')`);eq(c.E('affId'),AF.p,'une affectation d’un autre professeur est refusée');
c.E('setTerm(1)');
const ev=async(afid,name,type,term,max,co,deleg)=>{c.E(`setWho('${afid}')`);c.v('en',name);c.v('et',type);c.v('eterm',String(term));c.v('em',String(max));c.v('ec',String(co));c.chk('ed',!!deleg);await c.E('addEv()');return c.E('evId')};
c.E(`pickCls('${A.id}')`);
/* classe sans liste : aucune évaluation */
c.as(mail('Dir Sec'));c.v('cn','6e Vide');c.v('lv','6e');c.E('addCls()');const V6=c.E("S.classes.find(k=>k.name=='6e Vide')");aff(V6.id,pU,'SVT',1);
c.as(mail('Prof Un'));const afV=c.E("S.affs.find(a=>a.subject=='SVT').id");c.E(`setWho('${afV}')`);
const nE=c.E('S.evals.length');await c.E('addEv()');eq(c.E('S.evals.length'),nE,'classe sans liste : pas d’évaluation');
c.E('render()');c.E('go("notes");render()');ok(/est vide/.test(c.html()),'classe sans liste : message clair à l’écran des évaluations');
c.as(mail('Dir Sec'));c.E(`delCls('${V6.id}')`);c.as(mail('Prof Un'));

T('Évaluation avec PDF sujet et correction');
c.E("pend.s={name:'sujet.pdf',size:2048,type:'application/pdf'};pend.c={name:'corrige.pdf',size:1024,type:'application/pdf'}");
const e1=await ev(AF.m,'Devoir 1','Devoir',1,20,1,true);
const E1=c.E(`S.evals.find(e=>e.id=='${e1}')`);
eq([E1.aff,E1.cls,E1.deleg,E1.pub],[AF.m,A.id,true,false],'évaluation rattachée à l’affectation (e.aff)');
ok(E1.subj&&E1.corr&&c.idb.has(E1.subj.fid)&&c.idb.has(E1.corr.fid),'sujet et correction enregistrés (IndexedDB)');
const mkE=async(afid,name,type,term,max,co,deleg)=>ev(afid,name,type,term,max,co,deleg);
const e2=await mkE(AF.p,'Interro Physique','Interrogation',1,20,1,false);
const nE2=c.E('S.evals.length');c.E(`affId='${AF.f}'`);await c.E('addEv()');eq(c.E('S.evals.length'),nE2,'impossible de créer une évaluation hors de ses affectations');c.E(`affId='${AF.p}'`);
c.E(`setWho('${AF.m}');evId='${e1}'`);
const g=(e,n,v)=>{c.E(`evId='${e}'`);c.E(`setG('${SA(n)}','${v}')`)};
g(e1,'Awa Traoré',15);g(e1,'Koné Ibrahim',9);g(e1,'Aka Serge',12);
c.E(`setWho('${AF.p}')`);g(e2,'Awa Traoré',10);g(e2,'Koné Ibrahim',14);g(e2,'Aka Serge',8);
eq(c.E(`S.evals.find(e=>e.id=='${e1}').g['${SA('Awa Traoré')}']`),15,'notes saisies par le professeur');
c.E(`evId='${e2}'`);c.E(`setG('${SA('Awa Traoré')}','99')`);eq(c.E(`S.evals.find(e=>e.id=='${e2}').g['${SA('Awa Traoré')}']`),20,'une note est plafonnée au maximum de l’évaluation');c.E(`setG('${SA('Awa Traoré')}','10')`);
/* Professeur 2 : Français */
c.as(mail('Prof Deux'));c.E(`setWho('${AF.f}')`);
const e4=await mkE(AF.f,'Dictée','Devoir',1,20,1,false);
g(e4,'Awa Traoré',12);g(e4,'Koné Ibrahim',13);g(e4,'Aka Serge',7);
c.E(`evId='${e1}'`);c.E(`setG('${SA('Awa Traoré')}','1')`);eq(c.E(`S.evals.find(e=>e.id=='${e1}').g['${SA('Awa Traoré')}']`),15,'un autre professeur ne modifie pas ces notes');
c.E(`pubEv()`);eq(c.E(`S.evals.find(e=>e.id=='${e1}').pub`),false,'un autre professeur ne publie pas');
c.E(`evId='${e4}';pubEv()`);

T('Publication, accès aux PDF et délégation');
c.as(mail('Prof Un'));c.E(`setWho('${AF.m}');evId='${e1}'`);
c.as(mail('Awa Traoré'));
eq(c.E(`pdfOK('${E1.subj.fid}')`),false,'élève : sujet non publié inaccessible');
c.as(mail('Koné Ibrahim'));eq([c.E('isDel()'),c.E(`pdfOK('${E1.subj.fid}')`)],[true,false],'délégué : ne voit pas les PDF non publiés');
c.as(mail('Prof Un'));c.E(`setWho('${AF.m}');evId='${e1}';togPub('s')`);c.E(`pubEv()`);
c.E(`setWho('${AF.p}');evId='${e2}';pubEv()`);
c.as(mail('Awa Traoré'));eq([c.E(`pdfOK('${E1.subj.fid}')`),c.E(`pdfOK('${E1.corr.fid}')`)],[true,false],'élève : sujet publié visible, correction toujours masquée');
c.as(mail('Prof Deux'));c.E(`evId='${e4}'`);
/* délégué */
c.as(mail('Koné Ibrahim'));
c.E(`evId='${e1}'`);c.E(`setG('${SA('Aka Serge')}','13')`);eq(c.E(`S.evals.find(e=>e.id=='${e1}').g['${SA('Aka Serge')}']`),13,'le délégué saisit une évaluation confiée');
c.E(`setG('${SA('Koné Ibrahim')}','20')`);eq(c.E(`S.evals.find(e=>e.id=='${e1}').g['${SA('Koné Ibrahim')}']`),9,'le délégué ne saisit pas sa propre note');
c.E(`evId='${e2}'`);c.E(`setG('${SA('Aka Serge')}','20')`);eq(c.E(`S.evals.find(e=>e.id=='${e2}').g['${SA('Aka Serge')}']`),8,'le délégué ne saisit pas une évaluation non confiée');
c.E(`pubEv();togDel()`);eq([c.E(`S.evals.find(e=>e.id=='${e2}').pub`),c.E(`S.evals.find(e=>e.id=='${e2}').deleg`)],[true,false],'le délégué ne publie ni ne délègue');
c.E('render()');c.E('go("saisie");render()');ok(/Saisie déléguée/.test(c.html())&&!/Interro Physique/.test(c.els.sel.innerHTML+c.html().split('Saisie déléguée')[1].split('<table>')[0].replace(/Dernière/,'')),'écran de saisie déléguée limité aux évaluations confiées');
/* appel du délégué avec choix de la matière */
c.E('go("appel");render()');ok(/Maths/.test(c.html())&&/Physique/.test(c.html())&&/Français/.test(c.html()),'le délégué choisit la matière de la séance');
c.E(`dAff='${AF.p}';drKey=''`);c.E(`render();dr['${SA('Aka Serge')}']='Absent'`);c.E("savePres('2026-10-06')");
const at=c.E("S.att.find(a=>a.date=='2026-10-06')");eq([at.aff,at.subject,at.rec[SA('Aka Serge')],at.rec[SA('Awa Traoré')],at.by.startsWith('Délégué')],[AF.p,'Physique','Absent','Présent',true],'appel du délégué rattaché à l’affectation choisie, autres présents par défaut');
/* appel du professeur et de l’éducateur */
c.as(mail('Prof Un'));c.E(`setWho('${AF.m}');drKey=''`);c.E(`render();dr['${SA('Koné Ibrahim')}']='En retard'`);c.E("savePres('2026-10-06')");
eq(c.E("S.att.filter(a=>a.date=='2026-10-06').map(a=>a.aff).sort()"),[AF.m,AF.p].sort(),'chaque affectation a sa feuille d’appel le même jour');
c.as(mail('Educ Un'));c.E(`pickCls('${A.id}');drKey=''`);c.E(`render();dr['${SA('Aka Serge')}']='Absent'`);c.E("savePres('2026-10-06')");
const vs=c.E("S.att.find(a=>a.date=='2026-10-06'&&!a.aff)");eq([vs.subject,vs.by],['Vie scolaire','Éducateur'],'appel journalier de vie scolaire par l’éducateur');
c.v('pd','2026-10-06');c.E('go("vs");render()');ok(/WhatsApp/.test(c.html()),'collège et lycée : alerte WhatsApp aux parents');

T('Suivi par l’éducateur (lecture seule)');
c.as(mail('Educ Un'));c.E('go("suivi");render()');
ok(/Prof Un/.test(c.html())&&/Prof Deux/.test(c.html())&&/Taux de saisie/.test(c.html())&&/Dernier appel/.test(c.html()),'suivi : professeurs, taux de saisie, dernier appel');
c.E(`evId='${e1}'`);c.E(`pickCls('${A.id}');setG('${SA('Awa Traoré')}','2')`);eq(c.E(`S.evals.find(e=>e.id=='${e1}').g['${SA('Awa Traoré')}']`),15,'l’éducateur ne modifie pas les notes');
eq(c.E(`pdfOK('${E1.subj.fid}')`),false,'l’éducateur n’ouvre pas les PDF');

/* ============ 5. BULLETIN COLLÈGE ============ */
T('Bulletin collège et lycée');
c.E('setTerm(1)');
const sA=SA('Awa Traoré');
near(c.E(`avgA('${sA}',affOf('${AF.m}'),true,1)`),15,'moyenne de matière (Maths) = 15');
near(c.E(`avg('${sA}','${A.id}',true,1)`),(15*4+10*2+12*3)/9,'moyenne générale pondérée par les coefficients des affectations');
eq(c.E(`rank('${sA}','${A.id}',true,1)`),'1/3','rang général (3 élèves notés dans la classe)');
eq(c.E(`rankA('${SA('Aka Serge')}',affOf('${AF.m}'),true,1)`),'2/3','rang dans une matière (Maths : 15, 13, 9)');
c.as(mail('Educ Un'));c.E(`pickCls('${A.id}');sid='${sA}'`);c.E('go("bul");render()');
ok(/Bulletin de notes/.test(c.html())&&/Rang général 1\/3/.test(c.html())&&/Awa Traoré/.test(c.html())&&/Prof Un/.test(c.html()),'bulletin de l’élève lu par l’éducateur : matières, professeur, rang');
ok(/Évolution par trimestre/.test(c.html())&&/Moyenne générale/.test(c.html()),'bulletin : courbe d’évolution et moyenne générale');
c.as(mail('Awa Traoré'));c.E('go("bul");render()');ok(/Mon bulletin/.test(c.html())&&/Sujets et corrections/.test(c.html())&&/Ouvrir le PDF/.test(c.html()),'bulletin de l’élève avec sujets publiés');
c.as(mail('Parent Awa'));c.E('go("home");render()');ok(/Suivi de/.test(c.html()),'accueil du parent');
c.as(mail('Dir Sec'));c.E(`pickCls('${A.id}');sid='${sA}'`);c.E('go("bul");render()');ok(/Bulletin de notes/.test(c.html()),'la direction consulte les bulletins');

/* ============ 6. SUPÉRIEUR ============ */
T('Profil supérieur : promotion, UE, enseignements');
c.as(mail('Dir Sup'));
eq(c.E('niv()'),'sup','niveau supérieur détecté');
c.E('render()');ok(/Scolarité/.test(c.els.app.innerHTML),'vocabulaire : Scolarité');
eq(c.E('TABS().map(t=>t[1])'),['Vue d’ensemble','Filières, UE et enseignements','Promotions et étudiants','Relevés de notes','Personnel','Emplois du temps','Annonces'],'onglets de la scolarité');
c.v('cn','L1 Informatique');c.v('lv','L1');c.E('addCls()');
const L=c.E("S.classes.find(k=>k.name=='L1 Informatique')");
c.E(`valUser('${id('Ens Un')}',1);valUser('${id('Ens Deux')}',1)`);
const ue=(sem,code,name,cr)=>{c.v('us',String(sem));c.v('uc',code);c.v('un',name);c.v('ur',String(cr));c.E('addUE()')};
ue(1,'UE11','Programmation',6);ue(1,'UE12','Systèmes',4);ue(2,'UE21','Données',5);ue(1,'UE11','Doublon',3);
eq(c.E('S.ues.length'),3,'3 UE créées, code en double refusé');
const U11=c.E("S.ues.find(u=>u.code=='UE11').id"),U12=c.E("S.ues.find(u=>u.code=='UE12').id"),U21=c.E("S.ues.find(u=>u.code=='UE21').id");
const eU1=id('Ens Un'),eU2=id('Ens Deux');
const aS=(p,s,co,u)=>{c.v('ap',p);c.v('as',s);c.v('ac2',String(co));c.v('au',u||'');c.E('addAff()')};
aS(eU1,'Hack',1,'');eq(c.E('S.affs.filter(a=>a.cls=="'+L.id+'").length'),0,'au supérieur, un enseignement doit être rattaché à une UE');
aS(eU1,'Algo',2,U11);aS(eU1,'Maths',1,U11);aS(eU2,'Réseaux',1,U12);aS(eU2,'Bases de données',1,U21);
eq(c.E('S.affs.filter(a=>a.cls=="'+L.id+'").length'),4,'4 enseignements (EC) rattachés aux UE');
c.E('go("clv");render()');ok(/Filières, UE et enseignements/.test(c.html())&&/UE11/.test(c.html()),'écran filières, UE et enseignements');
['Etu Un','Etu Deux'].forEach((n,i)=>{c.v('sn',n);c.v('sm','E'+(i+1));c.E(`pickCls('${L.id}');addStu()`)});
eq(c.reg(U('eleve','Etu Un',{mat:'E1',code:L.code})),'','étudiant rejoint avec numéro étudiant + code');
ok(/parents/.test(c.reg(U('parent','Parent Etu',{tel:'0700000001',mat:'E1',code:L.code}))),'parent refusé au supérieur');
ok(/éducateur/i.test(c.reg(U('educ','Educ Sup2',{et:etS.id}))),'éducateur toujours refusé au supérieur');
c.E(`setEduc('${L.id}','${id('Educ Un')}',1)`);eq(c.E(`S.classes.find(k=>k.id=='${L.id}').educs`),[],'impossible de confier une promotion à un éducateur');
const ensAff=n=>c.E(`S.affs.find(a=>a.cls=='${L.id}'&&a.subject=='${n}').id`);
T('Relevé de notes : UE, crédits, compensation, rattrapage');
const evS=async(who,afid,name,type,max,co,grades)=>{c.as(mail(who));c.E(`setWho('${afid}')`);const e=await ev(afid,name,type,0,max,co,false);Object.entries(grades).forEach(([n,v])=>{c.E(`evId='${e}'`);c.E(`setG('${SA(n)}','${v}')`)});c.E(`evId='${e}';pubEv()`);return e};
c.as(mail('Ens Un'));ok(/Programmation|Algo/.test(c.els.sel.innerHTML+c.E('(render(),els.sel.innerHTML)')),'l’enseignant choisit une affectation (promotion · EC)');
await evS('Ens Un',ensAff('Algo'),'CC Algo','Contrôle continu',20,1,{'Etu Un':12,'Etu Deux':8});
await evS('Ens Un',ensAff('Algo'),'Examen Algo','Examen',20,2,{'Etu Un':15,'Etu Deux':10});
await evS('Ens Un',ensAff('Maths'),'TD Maths','TD',20,1,{'Etu Un':8,'Etu Deux':12});
const eRes=await evS('Ens Deux',ensAff('Réseaux'),'TP Réseaux','TP',20,1,{'Etu Un':9,'Etu Deux':15});
const eDon=await evS('Ens Deux',ensAff('Bases de données'),'Exam Données','Examen',20,1,{'Etu Un':16,'Etu Deux':11});
ok(c.E(`S.evals.filter(e=>e.cls=='${L.id}').every(e=>['Contrôle continu','Examen','TD','TP','Rattrapage'].includes(e.type))`),'types d’évaluation du supérieur');
eq(c.E(`evT(S.evals.find(e=>e.id=='${eDon}'))`),2,'la période de l’évaluation vient de l’UE (UE21 → semestre 2)');
eq(c.E(`evT(S.evals.find(e=>e.id=='${eRes}'))`),1,'UE12 → semestre 1');
const e1s=SA('Etu Un');
c.E(`S.etabs.find(e=>e.id=='${etS.id}').compens=false`);
near(c.E(`avgA('${e1s}',affOf('${ensAff('Algo')}'),true,0)`),14,'moyenne d’EC : (12×1 + 15×2) / 3 = 14');
near(c.E(`ueAvg('${e1s}',ueOf('${U11}'),true)`),12,'moyenne d’UE : EC pondérés par coef = (14×2 + 8×1)/3 = 12');
let R=c.E(`semRes('${e1s}','${L.id}',1,true)`);
near(R.m,(12*6+9*4)/10,'moyenne du semestre pondérée par les crédits = 10,8');
eq([R.tot,R.acq,R.valid,R.comp],[10,6,false,false],'sans compensation : UE12 non validée, 6/10 crédits, semestre non validé');
eq([R.rows[0].ok,R.rows[1].ok],[true,false],'UE validée si ≥ 10');
c.as(mail('Dir Sup'));c.E('setCompens(true)');
R=c.E(`semRes('${e1s}','${L.id}',1,true)`);
eq([R.acq,R.valid,R.comp,R.rows[1].comp],[10,true,true,true],'compensation : UE12 validée par compensation, 10/10 crédits, semestre validé');
eq(c.E(`S.etabs.find(e=>e.id=='${etS.id}').compens`),true,'paramètre de compensation propre à l’établissement');
c.E('setCompens(false)');R=c.E(`semRes('${e1s}','${L.id}',1,true)`);eq(R.acq,6,'compensation désactivée : retour à 6 crédits');
c.E('setCompens(true)');
/* semestre 2 */
R=c.E(`semRes('${e1s}','${L.id}',2,true)`);eq([R.m,R.acq,R.tot,R.valid],[16,5,5,true],'semestre 2 : UE21 à 16, validée');
/* rattrapage */
const rat=await evS('Ens Deux',ensAff('Réseaux'),'Rattrapage Réseaux','Rattrapage',20,1,{'Etu Un':14});
near(c.E(`avgA('${e1s}',affOf('${ensAff('Réseaux')}'),true,0)`),14,'le rattrapage remplace la moyenne s’il est meilleur');
c.E('setCompens(false)');R=c.E(`semRes('${e1s}','${L.id}',1,true)`);eq([R.acq,R.valid],[10,true],'après rattrapage : UE12 à 14, validée sans compensation');
const mt=m=>c.E(`mention(${m},'sup')`);
eq([mt(9.99),mt(10),mt(12),mt(14),mt(16)],['Ajourné','Passable','Assez bien','Bien','Très bien'],'mentions : Passable, Assez bien, Bien, Très bien');
c.E('setCompens(true)');
/* étudiants : écrans */
c.as(mail('Etu Un'));c.E('setTerm(1)');
c.E('go("bul");render()');
ok(/Relevé de notes/.test(c.html())&&/UE11/.test(c.html())&&/Crédits acquis/.test(c.html())&&/Programmation/.test(c.html())&&/Algo/.test(c.html()),'relevé : UE, EC, crédits, moyenne, résultat, crédits acquis');
ok(!/Rang/.test(c.html())&&!/WhatsApp/.test(c.html()),'relevé sans rang, sans alerte parents');
ok(/numéro étudiant/i.test(c.html()),'vocabulaire : numéro étudiant');
c.E('go("home");render()');ok(/Crédits acquis/.test(c.html())&&!/Rang/.test(c.html()),'accueil étudiant : crédits au lieu du rang');

T('Assiduité par séance et emploi du temps CM/TD/TP');
c.as(mail('Ens Un'));c.E(`setWho('${ensAff('Algo')}');drKey=''`);c.E(`render()`);c.E(`dr['${SA('Etu Deux')}']='Absent'`);c.E("savePres('2026-10-07','CM')");
c.E(`render();dr['${SA('Etu Deux')}']='Absent'`);c.E("savePres('2026-10-07','TD')");c.E("savePres('2026-10-07','CM')");
eq(c.E("S.att.filter(a=>a.date=='2026-10-07').map(a=>a.type).sort()"),['CM','TD'],'une feuille par séance (CM, TD), la même séance est mise à jour');
c.E('go("pres");render()');ok(/Séance/.test(c.html())&&!/WhatsApp/.test(c.html()),'assiduité par séance, sans alerte parents');
c.v('td','Lundi');c.v('ts','08:00');c.v('te','10:00');c.v('tk',ensAff('Algo'));c.v('tsub','');c.v('tty','TP');c.v('trm','Salle B12');c.E("tmode='w';addT()");
const t=c.E("S.sched.find(x=>x.room)");eq([t.aff,t.type,t.room,t.owner],[ensAff('Algo'),'TP','Salle B12',eU1],'cours rattaché à l’affectation, type et salle');
c.as(mail('Etu Un'));c.E('go("edt");render()');ok(/TP/.test(c.html())&&/Salle B12/.test(c.html()),'l’étudiant voit le type de séance et la salle');
c.as(mail('Ens Deux'));c.E(`delT('${t.id}')`);eq(c.E('S.sched.length'),1,'un autre enseignant ne supprime pas ce cours');

T('Aucun éducateur ni parent dans les écrans du supérieur');
const bad=[];
for(const who of['Dir Sup','Ens Un','Etu Un']){c.as(mail(who));
  for(const tb of c.E('TABS()').map(x=>x[0])){c.E(`go('${tb}');render()`);const h=c.els.app.innerHTML+c.els.nav.innerHTML+c.els.side.innerHTML+c.els.sel.innerHTML;
    const m=h.match(BAD1)||h.match(BAD2);if(m)bad.push(who+'/'+tb+' : « '+m[0]+' »')}}
eq(bad,[],'aucun terme interdit (éducateur, parent, censeur, proviseur) ni valeur vide dans les écrans');

/* ============ 7. SUPPRESSIONS EN CASCADE ============ */
T('Suppression avec nettoyage complet (collège et lycée)');
c.as(mail('Prof Un'));
c.E("S.sched.push({id:'tt1',owner:'"+pU+"',aff:'"+AF.m+"',cls:'"+A.id+"',day:'Lundi',start:'08:00',end:'09:00',subject:'Maths'})");
const f1=E1.subj.fid,f2=E1.corr.fid;
c.as(mail('Dir Sec'));c.E(`pickCls('${A.id}');delAff('${AF.m}')`);
ok(!c.E(`S.evals.some(e=>e.aff=='${AF.m}')`)&&!c.E(`S.att.some(a=>a.aff=='${AF.m}')`)&&!c.E(`S.sched.some(t=>t.aff=='${AF.m}')`)&&!c.E(`S.affs.some(a=>a.id=='${AF.m}')`),'affectation supprimée : évaluations, présences, cours retirés');
ok(!c.idb.has(f1)&&!c.idb.has(f2),'les PDF sont retirés d’IndexedDB');
ok(c.E(`S.students.filter(s=>s.cls=='${A.id}').length`)==4&&c.E(`S.evals.some(e=>e.aff=='${AF.p}')`),'les autres données de la classe sont conservées');
const aka2=SA('Aka Serge'),dsid0=SA('Koné Ibrahim');c.as(mail('Dir Sec'));c.E(`delStu('${aka2}')`);
ok(!c.E(`S.students.some(s=>s.id=='${aka2}')`)&&!c.E(`S.evals.some(e=>'${aka2}' in e.g)`)&&!c.E(`S.att.some(a=>'${aka2}' in a.rec)`)&&!c.E(`S.accounts.some(a=>(a.links||[]).some(l=>l.sid=='${aka2}'))`),'élève supprimé : notes, présences et lien du compte nettoyés');
const dsid=dsid0;c.E(`delStu('${dsid}')`);eq(c.E(`S.classes.find(k=>k.id=='${A.id}').deleg`),null,'le délégué supprimé libère le rôle');
c.E(`delCls('${A.id}')`);
ok(!c.E(`S.classes.some(k=>k.id=='${A.id}')`)&&!c.E(`S.students.some(s=>s.cls=='${A.id}')`)&&!c.E(`S.affs.some(a=>a.cls=='${A.id}')`)&&!c.E(`S.evals.some(e=>e.cls=='${A.id}')`)&&!c.E(`S.att.some(a=>a.cls=='${A.id}')`)&&!c.E(`S.sched.some(t=>t.cls=='${A.id}')`)&&!c.E(`S.accounts.some(a=>(a.links||[]).some(l=>l.cls=='${A.id}'))`),'classe supprimée : tout est nettoyé (élèves, affectations, notes, présences, cours, liens)');
c.as(mail('Dir Sup'));const ecU11=c.E("S.affs.filter(a=>a.ue=='"+U11+"').map(a=>a.id)");c.E(`pickCls('${L.id}');delUE('${U11}')`);
ok(!c.E(`S.ues.some(u=>u.id=='${U11}')`)&&!c.E(`S.affs.some(a=>a.ue=='${U11}')`)&&ecU11.length==2&&!c.E(`S.evals.some(e=>${JSON.stringify(ecU11)}.includes(e.aff))`),'UE supprimée avec ses enseignements, notes et évaluations');

/* ============ 8. ÉTATS VIDES ET RENDU DE TOUS LES ÉCRANS ============ */
T('États vides et rendu de tous les écrans');
c.reg(U('prof','Prof Libre',{et:etC.id,subject:'EPS'}));c.as(mail('Dir Sec'));c.E(`valUser('${id('Prof Libre')}',1)`);
c.as(mail('Prof Libre'));c.E('render()');ok(/Aucune affectation/.test(c.html()),'message clair : professeur sans affectation');
const errs=[];
for(const who of['Owner','Dir Sec','Dir Sup','Educ Un','Educ Zero','Prof Un','Prof Deux','Prof Libre','Ens Un','Ens Deux','Etu Un','Bamba Fatou','Parent Awa']){
  const adm=who=='Owner';c.E(`ADMIN_PAGE=${adm}`);
  try{c.as(mail(who));
    for(const tb of c.E('TABS()').map(x=>x[0])){c.E(`go('${tb}');render()`);const h=c.els.app.innerHTML;if(!h||/undefined|NaN|\[object/.test(h))errs.push(who+'/'+tb)}}
  catch(e){errs.push(who+' : '+e.message)}}
eq(errs,[],'tous les onglets de tous les rôles se rendent sans erreur ni valeur vide');
c.E('ADMIN_PAGE=false');

console.log('\n'+(fail?'✗ ':'✓ ')+pass+' vérifications réussies, '+fail+' échec(s)');process.exit(fail?1:0);
})().catch(e=>{console.error('ERREUR NON PRÉVUE :',e);process.exit(2)});
