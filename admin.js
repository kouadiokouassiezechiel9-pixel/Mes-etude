/* Espaces propriétaire, direction ou scolarité, éducateur (suivi), annonces, exports */
function ensureX(){S.accounts=S.accounts||[];S.etabs=S.etabs||[];S.users=S.users||[];S.ann=S.ann||[];S.log=S.log||[];S.affs=S.affs||[];S.ues=S.ues||[];S.sess=S.sess||null}
const nm=id=>(S.accounts.find(a=>a.id==id)||{}).name||'–';
const lg=t=>{S.log.unshift({d:new Date().toLocaleString('fr-FR'),t});S.log=S.log.slice(0,30)};
const stg=s=>`<span class="tag ${s=='Suspendu'?'r':s=='En attente'?'o':''}">${s}</span>`;
const kp=(b,s)=>`<div class="kpi"><b>${b}</b><span>${s}</span></div>`;
const nivName=n=>n=='sup'?'Enseignement supérieur':'Collège et lycée';
const clsStats=c=>{const m=stu(c.id).map(s=>avg(s.id,c.id)).filter(x=>x!=null),r=S.att.filter(a=>a.cls==c.id).flatMap(a=>Object.values(a.rec));
  return{m:m.length?m.reduce((a,b)=>a+b,0)/m.length:null,ok:m.length?Math.round(m.filter(x=>x>=10).length/m.length*100):null,p:r.length?Math.round(r.filter(x=>x=='Présent'||x=='En retard').length/r.length*100):null}};
/* libellé du rôle d’un membre du personnel selon le niveau de son établissement */
function ulab(u){const n=((S.etabs.find(e=>e.id==u.et)||{}).niv)||'sec';return u.r=='dir'?W('dir',n):u.r=='educ'?'Éducateur':W('prof',n)}

/* ---------- propriétaire ---------- */
function adm(){
  return`${hero('Administration','générale','Établissements, comptes et journal des opérations.')}<div class="grid">${kp(S.etabs.length,'Établissements')}${kp(S.etabs.filter(e=>e.st=='En attente').length,'À valider')}${kp(S.users.filter(u=>u.r=='prof').length,'Professeurs et enseignants')}${kp(S.students.length,'Élèves et étudiants')}${kp(S.users.filter(u=>u.st=='Suspendu').length+S.etabs.filter(e=>e.st=='Suspendu').length,'Suspendus')}</div>
  <div class="card"><div class="row"><input id="xn" placeholder="Nom de l’établissement"><input id="xv" placeholder="Ville"><select id="xl"><option value="sec">Collège et lycée</option><option value="sup">Enseignement supérieur</option></select><label class="chk"><input type="checkbox" id="xc">Compensation entre UE (supérieur)</label><button class="btn" onclick="addEt()">Enregistrer</button></div>
  <div class="tw"><table><tr><th>Établissement</th><th>Ville</th><th>Niveau</th><th>Statut</th><th></th></tr>${S.etabs.map(e=>`<tr><td>${esc(e.name)}</td><td>${esc(e.ville)}</td><td>${nivName(e.niv)}</td><td>${stg(e.st)}</td><td>${e.st=='En attente'?`<button class="btn sm" onclick="setEt('${e.id}','Validé')">Valider</button>`:e.st=='Suspendu'?`<button class="btn s sm" onclick="setEt('${e.id}','Validé')">Réactiver</button>`:`<button class="btn d sm" onclick="setEt('${e.id}','Suspendu')">Suspendre</button>`}</td></tr>`).join('')}</table></div></div>`;
}
function addEt(){if(!ok('admin'))return toast('Action non autorisée');
  const n=$('xn').value.trim();if(!n)return toast('Saisissez le nom de l’établissement');
  if(S.etabs.some(e=>e.name.toLowerCase()==n.toLowerCase()))return toast('Cet établissement existe déjà');
  const nv=$('xl').value=='sup'?'sup':'sec';
  S.etabs.push({id:'et'+uid(),name:n,ville:$('xv').value.trim()||'–',st:'En attente',niv:nv,compens:nv=='sup'&&!!$('xc').checked});lg('Établissement enregistré : '+n+' ('+nivName(nv)+')');save();render();toast('Établissement en attente de validation')}
function setEt(id,st){if(!ok('admin'))return toast('Action non autorisée');const e=S.etabs.find(x=>x.id==id);if(!e)return;e.st=st;lg(e.name+' : '+st);save();render()}

function usr(){
  return`<h2>Utilisateurs</h2><div class="card tw"><table><tr><th>Nom</th><th>Rôle</th><th>Statut</th><th></th></tr>
  ${S.users.map(u=>row('u',u.id,u.name,ulab(u),u.st||'Actif')).join('')}${S.students.map(s=>row('eleve',s.id,s.name,W('eleve',nivC(s.cls)),s.st||'Actif')).join('')}</table></div>
  <h3>Journal des opérations</h3><div class="card">${S.log.length?S.log.map(l=>`<div class="row mu" style="margin:0">${l.d} : ${esc(l.t)}</div>`).join(''):'<p class="empty">Aucune opération enregistrée.</p>'}</div>`;
}
const row=(k,id,n,r,st)=>`<tr><td>${esc(n)}</td><td>${r}</td><td>${stg(st)}</td><td><button class="btn ${st=='Suspendu'?'s':'d'} sm" onclick="tgl('${k}','${id}')">${st=='Suspendu'?'Réactiver':'Suspendre'}</button></td></tr>`;
function tgl(k,id){if(!ok('admin'))return toast('Action non autorisée');const u=(k=='u'?S.users:S.students).find(x=>x.id==id);if(!u)return;u.st=(u.st=='Suspendu')?'Actif':'Suspendu';lg('Compte '+u.name+' : '+u.st);save();render()}

/* ---------- direction ou scolarité : vue d’ensemble ---------- */
function eta(){
  const U=acc(),e=S.etabs.find(x=>x.id==U.et),ks=mine(),n=ks.reduce((t,c)=>t+stu(c.id).length,0),pe=S.users.filter(u=>u.et==U.et&&u.st=='En attente').length;
  return`${hero(W('dir'),esc(e?e.name:'Mon établissement'),nivName(e&&e.niv)+' : résultats et présences de tout l’établissement.')}
  ${e&&e.st=='En attente'?'<div class="hint" style="background:var(--ot);color:var(--o)">Votre établissement attend sa validation par l’administration de la plateforme.</div>':''}
  ${pe?`<div class="hint" style="background:var(--ot);color:var(--o)">${pe} compte(s) du personnel attendent votre validation. <button class="btn sm" onclick="go('prs')">Voir le personnel</button></div>`:''}
  <div class="row">${termSeg()}</div><div class="grid">${kp(n,W('eleves'))}${kp(S.users.filter(u=>u.et==U.et&&u.r=='prof'&&u.st=='Actif').length,W('profs'))}${kp(ks.length,W('clss'))}${kp(S.affs.filter(a=>ks.some(c=>c.id==a.cls)).length,niv()=='sup'?'Enseignements':'Affectations')}</div>
  ${ks.length?`<div class="card tw"><table><tr><th>${W('cls')}</th><th>Niveau</th><th>Effectif</th><th>Moyenne</th><th>Réussite</th><th>Présence</th></tr>${ks.map(c=>{const s=clsStats(c);return`<tr><td>${esc(c.name)}</td><td>${esc(c.level||'–')}</td><td>${stu(c.id).length}</td><td>${f(s.m)}</td><td>${s.ok==null?'–':s.ok+' %'}</td><td>${s.p==null?'–':s.p+' %'}</td></tr>`}).join('')}</table></div>
  <div class="card"><b>Moyenne par ${W('clsL')}</b>${ks.map(c=>{const m=clsStats(c).m;return`<div class="row"><span style="width:110px">${esc(c.name)}</span><div class="bar" style="flex:1"><i style="width:${m==null?0:m*5}%"></i></div><b>${f(m)}</b></div>`}).join('')}</div>
  <div class="card"><div class="ch">Évolution par ${niv()=='sup'?'semestre':'trimestre'}</div>${lineChart(terms().map(tlg),ks.slice(0,4).map((c,i)=>({n:c.name,c:['var(--g)','var(--o)','#4a7fd1','#b05fc0'][i],vals:terms().map(t=>classAvg(c.id,false,t))})))}</div>
  <h3>Suivi du travail des ${W('profs').toLowerCase()}</h3>${suiviTable(ks)}`:`<p class="empty">Aucune ${W('clsL')} pour le moment. Créez la première dans « ${W('cl2')} ».</p>`}`;
}
const terms=()=>niv()=='sup'?[1,2]:[1,2,3];

/* ---------- direction : classes, affectations, UE ---------- */
function clv(){
  if(!ok('dir'))return'<p class="empty">Accès réservé à la '+W('dir').toLowerCase()+'.</p>';
  const s=niv()=='sup',U=acc(),ks=mine(),c=cur(),et=S.etabs.find(x=>x.id==U.et);
  const profs=S.users.filter(u=>u.et==U.et&&u.r=='prof'&&u.st=='Actif'),educs=S.users.filter(u=>u.et==U.et&&u.r=='educ'&&u.st=='Actif');
  const ues=c?S.ues.filter(u=>u.cls==c.id).sort((a,b)=>a.sem-b.sem||String(a.code).localeCompare(String(b.code))):[];
  const as=c?S.affs.filter(a=>a.cls==c.id):[];
  const head=`<h2>${W('cl2')}</h2><div class="card"><div class="row"><input id="cn" placeholder="Nom (ex. ${s?'Licence 1 Informatique':'2nde C'})" style="flex:1;min-width:160px"><select id="lv">${LV[niv()].map(l=>`<option>${l}</option>`).join('')}</select><button class="btn" onclick="addCls()">Créer la ${W('clsL')}</button></div>
  ${ks.length?`<div class="tw"><table><tr><th>${W('cls')}</th><th>Niveau</th><th>Effectif</th><th>Code d’accès</th>${s?'':'<th>Éducateurs</th>'}<th></th></tr>${ks.map(k=>`<tr><td>${esc(k.name)}</td><td>${esc(k.level||'–')}</td><td>${stu(k.id).length}</td><td><span class="tag o">${k.code}</span></td>${s?'':`<td>${(k.educs||[]).map(id=>`<span class="chip">${esc(nm(id))}<button title="Retirer" onclick="setEduc('${k.id}','${id}',0)">×</button></span>`).join(' ')} <select onchange="setEduc('${k.id}',this.value,1);this.value=''"><option value="">+ Éducateur</option>${educs.filter(x=>!(k.educs||[]).includes(x.id)).map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></td>`}<td><button class="btn s sm" onclick="pickCls('${k.id}')">${k.id==cls?'Sélectionnée':'Gérer'}</button> <button class="btn d sm" onclick="delCls('${k.id}')">Supprimer</button></td></tr>`).join('')}</table></div>`:`<p class="empty">Aucune ${W('clsL')}. Créez-la ci-dessus, puis affectez-y des ${W('profs').toLowerCase()}.</p>`}
  <p class="mu" style="margin:0">Les ${W('elevesL')}${s?'':' et les parents'} rejoignent avec le code d’accès et leur ${W('mat').toLowerCase()}. Il n’y a qu’une seule liste officielle par ${W('clsL')}.</p></div>`;
  if(!c)return head;
  const ueCard=s?`<div class="card"><div class="ch">Unités d’enseignement de ${esc(c.name)}<label class="chk"><input type="checkbox" ${et&&et.compens?'checked':''} onchange="setCompens(this.checked)">Compensation entre UE d’un même semestre</label></div>
   <div class="row"><select id="us">${[1,2].map(t=>`<option value="${t}">${TL(t)}</option>`).join('')}</select><input id="uc" placeholder="Code (ex. UE11)" style="width:110px"><input id="un" placeholder="Intitulé de l’UE" style="flex:1;min-width:150px"><input type="number" id="ur" value="6" min="1" title="Crédits"><button class="btn" onclick="addUE()">Ajouter l’UE</button></div>
   ${ues.length?`<div class="tw"><table><tr><th>Semestre</th><th>Code</th><th>UE</th><th>Crédits</th><th></th></tr>${ues.map(u=>`<tr><td>${TL(u.sem,1)}</td><td>${esc(u.code)}</td><td>${esc(u.name)}</td><td>${u.credits}</td><td><button class="btn d sm" onclick="delUE('${u.id}')">Supprimer</button></td></tr>`).join('')}</table></div>`:'<p class="empty">Aucune UE. Créez les UE avant d’affecter les enseignants.</p>'}</div>`:'';
  const affCard=`<div class="card"><div class="ch">${s?'Enseignements (EC)':'Affectations'} : ${esc(c.name)}<span class="tag">${as.length}</span></div>
   ${profs.length?`<div class="row"><select id="ap">${profs.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><input id="as" placeholder="${s?'Élément constitutif (EC)':'Matière'}" style="flex:1;min-width:140px"><input type="number" id="ac2" value="1" min="0.5" step="0.5" title="Coefficient">${s?`<select id="au"><option value="">UE…</option>${ues.map(u=>`<option value="${u.id}">${esc(u.code)} · ${TL(u.sem,1)}</option>`).join('')}</select>`:''}<button class="btn" onclick="addAff()">Affecter</button></div>`:`<p class="mu">Aucun ${W('prof').toLowerCase()} validé dans votre établissement. Validez les comptes dans « Personnel ».</p>`}
   ${as.length?`<div class="tw"><table><tr><th>${W('prof')}</th><th>${s?'EC':'Matière'}</th><th>Coef.</th>${s?'<th>UE</th>':''}<th></th></tr>${as.map(a=>`<tr><td>${esc(nm(a.prof))}</td><td>${esc(a.subject)}</td><td><input type="number" min="0.5" step="0.5" value="${a.coef}" onchange="setAffCoef('${a.id}',this.value)"></td>${s?`<td>${esc((ueOf(a.ue)||{}).code||'–')}</td>`:''}<td><button class="btn d sm" onclick="delAff('${a.id}')">Retirer</button></td></tr>`).join('')}</table></div>`:'<p class="empty">Aucune affectation pour cette '+W('clsL')+'.</p>'}
   <p class="mu" style="margin:0">Un ${W('prof').toLowerCase()} peut avoir plusieurs ${W('clssL')} et plusieurs matières. Le coefficient pèse dans la moyenne ${s?'de l’UE':'générale'}.</p></div>`;
  return head+clsSeg()+(s?ueCard:'')+affCard;
}
function addCls(){if(!ok('dir'))return toast('Action non autorisée');
  const n=$('cn').value.trim();if(!n)return toast('Saisissez un nom');
  if(mine().some(c=>ckey(c.name)==ckey(n)))return toast('« '+n+' » existe déjà dans votre établissement.');
  let code;do{code=n.replace(/\W/g,'').toUpperCase().slice(0,6)+'-'+uid().slice(0,3).toUpperCase()}while(S.classes.some(c=>c.code==code));
  const id='c'+uid();S.classes.push({id,et:acc().et,name:n,level:$('lv').value,code,educs:[],deleg:null,req:[]});cls=id;save();render();toast(W('cls')+' créée. Affectez maintenant des '+W('profs').toLowerCase()+'.')}
function setEduc(cid,uidd,on){if(!ok('dir')||!uidd)return;const c=mine().find(k=>k.id==cid),u=S.users.find(x=>x.id==uidd&&x.et==acc().et&&x.r=='educ'&&x.st=='Actif');
  if(!c||!u||niv()=='sup')return toast('Action non autorisée');c.educs=c.educs||[];
  if(on){if(!c.educs.includes(uidd))c.educs.push(uidd)}else c.educs=c.educs.filter(x=>x!=uidd);lg((on?'Classe confiée à ':'Classe retirée à ')+u.name+' : '+c.name);save();render()}
function addAff(){if(!ok('dir'))return toast('Action non autorisée');
  const c=cur();if(!c||!mine().some(k=>k.id==c.id))return toast('Choisissez une '+W('clsL'));
  const p=S.users.find(x=>x.id==$('ap').value&&x.et==acc().et&&x.r=='prof'&&x.st=='Actif'),sub=$('as').value.trim(),co=+$('ac2').value;
  if(!p)return toast('Choisissez un '+W('prof').toLowerCase()+' validé');if(!sub)return toast('Indiquez la matière');if(!(co>0))return toast('Le coefficient doit être positif');
  let ue=null;if(niv()=='sup'){ue=$('au').value;if(!S.ues.some(u=>u.id==ue&&u.cls==c.id))return toast('Choisissez l’UE de cet enseignement')}
  if(S.affs.some(a=>a.cls==c.id&&a.prof==p.id&&ckey(a.subject)==ckey(sub)))return toast('Cette affectation existe déjà');
  S.affs.push({id:'af'+uid(),cls:c.id,prof:p.id,subject:sub,coef:co,ue});lg(p.name+' affecté(e) à '+c.name+' : '+sub);save();render();toast('Affectation enregistrée')}
function setAffCoef(id,v){if(!ok('dir'))return;const a=S.affs.find(x=>x.id==id);if(!a||!mine().some(c=>c.id==a.cls))return;const n=+String(v).replace(',','.');if(!(n>0))return toast('Coefficient invalide');a.coef=n;save();toast('Coefficient enregistré')}
function setCompens(v){if(!ok('dir')||niv()!='sup')return;const e=S.etabs.find(x=>x.id==acc().et);e.compens=!!v;lg('Compensation '+(v?'activée':'désactivée')+' : '+e.name);save();render();toast(v?'Compensation activée':'Compensation désactivée')}
function addUE(){if(!ok('dir')||niv()!='sup')return toast('Action non autorisée');
  const c=cur();if(!c||!mine().some(k=>k.id==c.id))return toast('Choisissez une promotion');
  const code=$('uc').value.trim(),name=$('un').value.trim(),cr=+$('ur').value,sem=+$('us').value;
  if(!code||!name)return toast('Indiquez le code et l’intitulé de l’UE');if(!(cr>0))return toast('Les crédits doivent être positifs');if(sem!=1&&sem!=2)return toast('Semestre invalide');
  if(S.ues.some(u=>u.cls==c.id&&u.code.toLowerCase()==code.toLowerCase()))return toast('Ce code d’UE existe déjà');
  S.ues.push({id:'ue'+uid(),cls:c.id,sem,code,name,credits:cr});save();render();toast('UE ajoutée')}

/* ---------- direction : personnel ---------- */
function prs(){
  if(!ok('dir'))return'<p class="empty">Accès réservé à la '+W('dir').toLowerCase()+'.</p>';
  const U=acc(),P=S.users.filter(u=>u.et==U.et);
  return`<h2>Personnel</h2><div class="card tw">${P.length?`<table><tr><th>Nom</th><th>Fonction</th><th>Matière</th><th>${W('clss')}</th><th>Statut</th><th></th></tr>${P.map(u=>{
    const cl=u.r=='prof'?S.affs.filter(a=>a.prof==u.id).map(a=>(cn(a.cls)||'?')+' · '+a.subject):u.r=='educ'?S.classes.filter(c=>(c.educs||[]).includes(u.id)).map(c=>c.name):[],self=u.id==U.id;
    const act=self?'':u.st=='En attente'?`<button class="btn sm" onclick="valUser('${u.id}',1)">Valider</button> <button class="btn d sm" onclick="valUser('${u.id}',0)">Refuser</button>`:u.st=='Suspendu'?`<button class="btn s sm" onclick="setUserSt('${u.id}')">Réactiver</button>`:`<button class="btn d sm" onclick="setUserSt('${u.id}')">Suspendre</button>`;
    return`<tr><td>${esc(u.name)}</td><td>${ulab(u)}</td><td>${esc(u.subject||'–')}</td><td>${esc(cl.join(', ')||'–')}</td><td>${stg(u.st||'Actif')}</td><td>${act}</td></tr>`}).join('')}</table>`:'<p class="empty">Aucun membre du personnel.</p>'}</div>`;
}
function valUser(id,yes){if(!ok('dir'))return toast('Action non autorisée');
  const u=S.users.find(x=>x.id==id&&x.et==acc().et&&x.st=='En attente');if(!u||u.id==acc().id)return;
  if(yes){u.st='Actif';lg('Compte validé : '+u.name)}
  else{S.affs.filter(a=>a.prof==id).forEach(a=>dropAff(a.id));S.classes.forEach(c=>{c.educs=(c.educs||[]).filter(x=>x!=id)});S.users=S.users.filter(x=>x.id!=id);S.accounts=S.accounts.filter(a=>a.id!=id);lg('Compte refusé : '+u.name)}
  save();render();toast(yes?'Compte validé':'Compte refusé')}
function setUserSt(id){if(!ok('dir'))return toast('Action non autorisée');const u=S.users.find(x=>x.id==id&&x.et==acc().et);if(!u||u.id==acc().id||u.st=='En attente')return;
  u.st=u.st=='Suspendu'?'Actif':'Suspendu';lg('Compte '+u.name+' : '+u.st);save();render()}

/* ---------- suivi du travail des professeurs (éducateur et direction, lecture seule) ---------- */
function suiviTable(ks){
  return ks.map(c=>{const l=stu(c.id),as=S.affs.filter(a=>a.cls==c.id),vs=S.att.filter(a=>a.cls==c.id&&!a.aff).map(a=>a.date).sort().pop(),s=clsStats(c);
    return`<div class="card"><div class="ch"><b>${esc(c.name)}</b><span class="tag">${l.length} ${W('elevesL')}</span></div>
    <div class="row mu" style="margin:0 0 8px"><span>Moyenne : <b>${f(s.m)}</b></span><span>Présence : <b>${s.p==null?'–':s.p+' %'}</b></span><span>Délégué : <b>${esc((S.students.find(x=>x.id==c.deleg)||{}).name||'aucun')}</b></span>${niv()=='sup'?'':`<span>Dernier appel de vie scolaire : <b>${vs||'–'}</b></span>`}</div>
    ${as.length?`<div class="tw"><table><tr><th>${W('prof')}</th><th>Matière</th><th>Évaluations</th><th>Publiées</th><th>Taux de saisie</th><th>Dernier appel</th></tr>${as.map(a=>{const ev=S.evals.filter(e=>e.aff==a.id),n=ev.reduce((t,e)=>t+l.filter(x=>e.g[x.id]!==undefined&&e.g[x.id]!=='').length,0),tx=ev.length&&l.length?Math.round(n/(ev.length*l.length)*100)+' %':'–',la=S.att.filter(x=>x.aff==a.id).map(x=>x.date).sort().pop();
      return`<tr><td>${esc(nm(a.prof))}</td><td>${esc(a.subject)}</td><td>${ev.length}</td><td>${ev.filter(e=>e.pub).length}</td><td>${tx}</td><td>${la||'–'}</td></tr>`}).join('')}</table></div>`:'<p class="empty">Aucun professeur affecté à cette classe.</p>'}</div>`}).join('')}
function suivi(){
  if(!ok('educ','dir'))return'<p class="empty">Accès non autorisé.</p>';
  const ks=mine(),n=ks.reduce((t,c)=>t+stu(c.id).length,0),ev=S.evals.filter(e=>ks.some(c=>c.id==e.cls));
  return`${hero('Mes','classes','Le travail des professeurs dans vos classes, en lecture seule.')}<div class="row">${termSeg()}</div><div class="grid">${kp(ks.length,'Classes')}${kp(n,'Élèves')}${kp(ev.length,'Évaluations')}${kp(ev.filter(e=>e.pub).length,'Notes publiées')}</div>${suiviTable(ks)}`}

/* ---------- annonces ---------- */
function ann(){
  const r=rl(),who={prof:W('prof'),educ:'Éducateur',dir:W('dir'),admin:'Administration'}[r];
  let list=r=='admin'?S.ann:S.ann.filter(x=>!x.et||x.et==acc().et),notif='';
  if(r=='eleve'){list=S.ann.filter(a=>a.cls?mine().some(c=>c.id==a.cls):(!a.et||mine().some(c=>c.et==a.et)));
    const n=S.evals.filter(e=>e.cls==cls&&e.pub&&e.g[sid]!==undefined).map(e=>'Nouvelle note publiée : '+e.name);
    notif=`<h3>Notifications</h3><div class="card">${n.length?n.map(t=>`<div class="row" style="margin:0 0 6px"><span class="tag o">Nouveau</span>${esc(t)}</div>`).join(''):'<p class="empty">Aucune notification.</p>'}</div>`}
  else if(r!='admin')list=list.filter(a=>!a.cls||mine().some(c=>c.id==a.cls));
  const form=r=='eleve'?'':`<div class="card"><div class="row"><input id="at" placeholder="Votre annonce" style="flex:1;min-width:200px"><select id="ac"><option value="">${r=='admin'?'Tout le monde':'Toutes les '+W('clssL')}</option>${mine().map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><button class="btn" onclick="addAnn()">Publier</button></div></div>`;
  return`<h2>Annonces</h2>${form}<div class="card">${list.length?list.map(a=>`<div style="padding:8px 0;border-bottom:1px solid var(--bd)"><b>${esc(a.who)}</b> <span class="mu">${a.date}${a.cls?', '+esc((S.classes.find(c=>c.id==a.cls)||{}).name||''):''}</span><div>${esc(a.txt)}</div></div>`).join(''):'<p class="empty">Aucune annonce publiée.</p>'}</div>${notif}`;
}
function addAnn(){if(!ok('prof','educ','dir','admin'))return toast('Action non autorisée');
  const r=rl(),t=$('at').value.trim();if(!t)return toast('Écrivez votre annonce');
  const c=$('ac').value;if(c&&!mine().some(k=>k.id==c))return toast('Action non autorisée');
  const who={prof:W('prof'),educ:'Éducateur',dir:W('dir'),admin:'Administration'}[r];
  S.ann.unshift({id:uid(),who,txt:t,date:today(),et:acc().et,cls:c});save();render();toast('Annonce publiée')}

/* ---------- exports et imports ---------- */
function dl(n,rows){const b=new Blob(['\ufeff'+rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(';')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click()}
function exportEv(){const e=S.evals.find(x=>x.id==evId);if(!e||!canSeeEv(e))return toast('Action non autorisée');dl(e.name+'.csv',[[W('mat'),'Nom','Note sur '+e.max],...stu(e.cls).map(s=>[s.mat,s.name,e.g[s.id]??''])])}
function exportPres(){if(!ok('prof','educ'))return toast('Action non autorisée');const x=appelCtx();if(!x)return;
  dl('presences-'+cur().name+'.csv',[['Date','Matière','Séance',W('eleve'),'Statut'],...S.att.filter(a=>a.cls==cls&&(a.aff||null)==(x.aff||null)).flatMap(a=>stu().filter(s=>a.rec[s.id]).map(s=>[a.date,a.subject,a.type||'',s.name,a.rec[s.id]]))])}
function exportList(){if(!canCls(cur())&&!ok('prof'))return toast('Action non autorisée');dl('liste-'+cur().name+'.csv',[['Nom',W('mat')],...stu().map(s=>[s.name,s.mat])])}
function impCSV(i){const f=i.files[0];if(!f)return;if(!canCls(cur())){i.value='';return toast('Action non autorisée')}
  const c0=cls,r=new FileReader();
  r.onload=()=>{let n=0,d=0;const have=new Set(stu(c0).map(s=>s.mat.toLowerCase()));
    String(r.result).replace(/^\ufeff/,'').split(/\r?\n/).forEach((l,k)=>{const c=l.split(/[;,\t]/).map(x=>x.replace(/^"|"$/g,'').trim());if(!c[0]||(k==0&&/nom/i.test(c[0])))return;
      const mat=c[1]||'CI'+uid().toUpperCase();if(have.has(mat.toLowerCase())){d++;return}have.add(mat.toLowerCase());S.students.push({id:'s'+uid(),name:c[0],mat,cls:c0});n++});
    i.value='';save();render();toast(n+' '+W('elevesL')+' importé(s)'+(d?', '+d+' déjà dans la liste':''))};r.readAsText(f)}
/* import testable : même logique à partir d’un texte */
function importText(txt,c0){if(!canCls(S.classes.find(c=>c.id==c0)))return -1;let n=0;const have=new Set(stu(c0).map(s=>s.mat.toLowerCase()));
  String(txt).replace(/^\ufeff/,'').split(/\r?\n/).forEach((l,k)=>{const c=l.split(/[;,\t]/).map(x=>x.replace(/^"|"$/g,'').trim());if(!c[0]||(k==0&&/nom/i.test(c[0])))return;
    const mat=c[1]||'CI'+uid().toUpperCase();if(have.has(mat.toLowerCase()))return;have.add(mat.toLowerCase());S.students.push({id:'s'+uid(),name:c[0],mat,cls:c0});n++});save();return n}
const VIEWS={adm,usr,eta,prs,ann,clv,suivi};
