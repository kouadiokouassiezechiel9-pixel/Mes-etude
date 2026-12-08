/* Inscription, connexion, permissions et rattachement aux classes par code */
let am='login',ar='eleve';
const ROLEMAP={prof:'prof',eleve:'eleve',parent:'eleve',educ:'educ',dir:'dir',admin:'admin'};
const acc=()=>(S.accounts||[]).find(a=>a.id==S.sess);
const rl=()=>ROLEMAP[(acc()||{}).role]||'';
const SELF=U=>(S.users||[]).find(x=>x.id==(U||acc()||{}).id);
const hp=s=>{let h=5381;for(const c of s)h=((h*33)^c.charCodeAt(0))>>>0;return h.toString(36)};
const gv=i=>(($(i)||{}).value||'').trim();
const err=m=>{$('ae').textContent=m};

/* Contrôle du rôle côté code : vrai si la session a l’un des rôles demandés (et, pour le personnel, un compte validé) */
function ok(...r){const U=acc();if(!U)return false;const x=rl();if(!r.includes(x))return false;return x=='eleve'||x=='admin'||(SELF(U)||{}).st=='Actif'}
const canCls=c=>!!c&&((ok('dir')&&c.et==acc().et)||(ok('educ')&&c.et==acc().et&&(c.educs||[]).includes(acc().id)));
const myAffs=()=>{const U=acc();return U&&ok('prof')?S.affs.filter(a=>a.prof==U.id&&S.classes.some(c=>c.id==a.cls)):[]};
const curAff=()=>myAffs().find(a=>a.id==affId);

function mine(){const U=acc();if(!U)return[];
  if(role=='eleve')return S.classes.filter(c=>(U.links||[]).some(l=>l.cls==c.id&&l.sid));
  if(role=='dir')return ok('dir')?S.classes.filter(c=>c.et&&c.et==U.et):[];
  if(role=='educ')return ok('educ')?S.classes.filter(c=>c.et==U.et&&(c.educs||[]).includes(U.id)):[];
  if(role=='prof'){const ids=new Set(myAffs().map(a=>a.cls));return S.classes.filter(c=>ids.has(c.id))}
  return[]}

/* refus d’inscription : ni éducateur ni parent dans l’enseignement supérieur */
function regRefuse(r,et){
  if(et&&et.niv=='sup'){
    if(r=='educ')return'Il n’y a pas d’éducateur dans l’enseignement supérieur.';
    if(r=='parent')return'Les parents ne sont pas inscrits dans l’enseignement supérieur.'}
  return''}

function auth(){
  if(window.ADMIN_PAGE){const first=!S.accounts.some(a=>a.role=='admin');
    return`<div class="card" style="max-width:420px;margin:18px auto"><h2>${first?'Créer le compte propriétaire':'Espace propriétaire'}</h2>${first?'<div class="row"><input id="rn" placeholder="Votre nom" style="flex:1"></div>':''}<div class="row"><input id="re" type="email" placeholder="Adresse e-mail" style="flex:1"></div><div class="row"><input id="rp" type="password" placeholder="Mot de passe (6 caractères minimum)" style="flex:1"></div><p id="ae" style="color:var(--r);margin:0 0 10px"></p><button class="btn" onclick="${first?'doSetup()':'doLogin()'}">${first?'Créer mon compte':'Se connecter'}</button></div>`}
  const reg=am=='reg',R=[['eleve','Élève ou étudiant'],['parent','Parent'],['prof','Professeur ou enseignant'],['educ','Éducateur'],['dir','Direction ou scolarité']];
  const eo=S.etabs.filter(e=>e.st!='Suspendu').map(e=>`<option value="${e.id}">${esc(e.name)} (${e.niv=='sup'?'supérieur':'collège et lycée'})</option>`).join('');
  const sel=`<select id="rx" style="flex:1"><option value="">${ar=='dir'?'Établissement existant (ou créez-le ci-dessous)':'Choisissez votre établissement'}</option>${eo}</select>`;
  const X={parent:'<input id="rt" placeholder="Votre numéro WhatsApp (ex. 07 00 00 00 00)" style="flex:1"></div><div class="row"><input id="rm" placeholder="Matricule de votre enfant" style="flex:1"></div><div class="row"><input id="rc" placeholder="Code de classe donné par l’établissement" style="flex:1">',
    eleve:'<input id="rm" placeholder="Votre matricule ou numéro étudiant" style="flex:1"></div><div class="row"><input id="rc" placeholder="Code de la classe ou de la promotion" style="flex:1">',
    prof:`<input id="rs" placeholder="Matière enseignée" style="flex:1"></div><div class="row">${sel}`,
    educ:`<input id="rs" placeholder="Fonction (éducateur, surveillant…)" style="flex:1"></div><div class="row">${sel}`,
    dir:`<input id="rs" placeholder="Fonction (proviseur, censeur, scolarité…)" style="flex:1"></div><div class="row">${sel}</div><p class="mu" style="margin:0 0 8px">Votre établissement n’est pas dans la liste ? Créez-le :</p><div class="row"><input id="rxn" placeholder="Nom du nouvel établissement" style="flex:1"><input id="rxv" placeholder="Ville"></div><div class="row"><select id="rxl"><option value="sec">Collège et lycée</option><option value="sup">Enseignement supérieur</option></select>`};
  return`<div class="card" style="max-width:480px;margin:18px auto"><h2>${reg?'Créer mon compte':'Connexion'}</h2>
  ${reg?`<p class="mu" style="margin-top:0">Vous vous inscrivez en tant que :</p><div class="seg" style="margin-bottom:12px">${R.map(r=>`<button class="${ar==r[0]?'on':''}" onclick="ar='${r[0]}';render()">${r[1]}</button>`).join('')}</div><div class="row"><input id="rn" placeholder="Nom et prénoms" style="flex:1"></div>`:''}
  <div class="row"><input id="re" type="email" placeholder="Adresse e-mail" style="flex:1"></div>
  <div class="row"><input id="rp" type="password" placeholder="Mot de passe (6 caractères minimum)" style="flex:1"></div>
  ${reg?`<div class="row">${X[ar]}</div>${ar=='prof'||ar=='educ'||ar=='dir'?'<p class="mu" style="margin:0 0 8px">Votre compte restera « En attente » jusqu’à sa validation par la direction (sauf pour le premier compte de direction d’un établissement).</p>':''}`:''}
  <p id="ae" style="color:var(--r);margin:0 0 10px"></p>
  <div class="row"><button class="btn" onclick="${reg?'doReg()':'doLogin()'}">${reg?'Créer mon compte':'Se connecter'}</button><button class="btn s" onclick="am='${reg?'login':'reg'}';render()">${reg?'J’ai déjà un compte':'Créer un compte'}</button></div></div>`;
}

/* Rattache un élève à sa classe : code + matricule (un seul code par classe officielle) */
function joinClass(code,mat,U){
  const c=S.classes.find(k=>k.code.toUpperCase()==String(code).trim().toUpperCase());
  if(!c)return'Code de classe introuvable. Vérifiez-le auprès de votre établissement.';
  U.links=U.links||[];
  if(U.links.some(l=>l.cls==c.id))return'Vous avez déjà rejoint cette classe.';
  const r=S.students.find(s=>s.cls==c.id&&s.mat.toLowerCase()==String(mat).toLowerCase()&&!S.accounts.some(a=>a.id!=U.id&&(a.links||[]).some(l=>l.sid==s.id)));
  if(r){U.links.push({cls:c.id,sid:r.id});return''}
  c.req=c.req||[];c.req.push({acc:U.id,name:U.name,mat});U.links.push({cls:c.id,sid:null});return'pending';
}
function joinKid(code,mat,U){const c=S.classes.find(k=>k.code.toUpperCase()==String(code).trim().toUpperCase());if(!c)return'Code de classe introuvable. Vérifiez-le auprès de l’établissement.';
  const bad=regRefuse('parent',etOf(c));if(bad)return bad;
  const s=S.students.find(x=>x.cls==c.id&&x.mat.toLowerCase()==String(mat).trim().toLowerCase());if(!s)return'Matricule introuvable dans cette classe. Demandez à l’établissement d’ajouter votre enfant.';
  U.links=U.links||[];if(U.links.some(l=>l.sid==s.id))return'Cet enfant est déjà ajouté.';U.links.push({cls:c.id,sid:s.id});return''}

/* Création de compte (sans toucher au DOM) : renvoie un message d’erreur, ou '' si tout est bon */
function regAccount(f){
  const n=(f.name||'').trim(),e=(f.email||'').trim().toLowerCase(),p=f.pw||'',r=f.role;
  if(!n||!e||p.length<6)return'Renseignez votre nom, un e-mail et un mot de passe de 6 caractères minimum.';
  if(!['eleve','parent','prof','educ','dir'].includes(r))return'Profil d’inscription inconnu.';
  if(S.accounts.some(a=>a.email==e))return'Cette adresse e-mail est déjà utilisée.';
  const U={id:'a'+uid(),role:r,name:n,email:e,pw:hp(p)};
  if(r=='eleve'){U.mat=(f.mat||'').trim();if(!U.mat||!(f.code||'').trim())return'Le matricule et le code de classe sont obligatoires.';
    const x=joinClass(f.code,U.mat,U);if(x&&x!='pending')return x}
  else if(r=='parent'){U.tel=(f.tel||'').trim();U.links=[];if(!U.tel||!(f.mat||'').trim()||!(f.code||'').trim())return'Le numéro WhatsApp, le matricule de l’enfant et le code de classe sont obligatoires.';
    const x=joinKid(f.code,f.mat,U);if(x)return x}
  else{
    let et=S.etabs.find(x=>x.id==f.et),made=null;
    if(!et&&r=='dir'){const nn=(f.newName||'').trim();
      if(!nn)return'Choisissez votre établissement, ou saisissez le nom du nouvel établissement.';
      et=S.etabs.find(x=>x.name.toLowerCase()==nn.toLowerCase());
      if(!et)et=made={id:'et'+uid(),name:nn,ville:(f.ville||'').trim()||'–',st:'En attente',niv:f.niv=='sup'?'sup':'sec',compens:false}}
    if(!et)return'Choisissez votre établissement dans la liste. S’il n’y figure pas, sa direction doit s’inscrire d’abord.';
    if(et.st=='Suspendu')return'Cet établissement est suspendu.';
    const bad=regRefuse(r,et);if(bad)return bad;
    const first=r=='dir'&&(made||!S.users.some(u=>u.et==et.id&&u.r=='dir'&&u.st=='Actif'));
    U.et=et.id;U.subject=(f.subject||'').trim()||'–';
    if(made){S.etabs.push(made);lg('Établissement créé : '+made.name+' ('+(made.niv=='sup'?'supérieur':'collège et lycée')+')')}
    S.users.push({id:U.id,name:n,subject:U.subject,et:et.id,r,st:first?'Actif':'En attente'})}
  S.accounts.push(U);S.sess=U.id;save();return''}
function doReg(){
  const r=regAccount({role:ar,name:gv('rn'),email:gv('re'),pw:($('rp')||{}).value||'',mat:gv('rm'),code:gv('rc'),tel:gv('rt'),subject:gv('rs'),et:gv('rx'),newName:gv('rxn'),ville:gv('rxv'),niv:gv('rxl')});
  if(r)return err(r);enter();toast('Bienvenue '+acc().name.split(' ')[0]);
}
function doLogin(){
  const U=S.accounts.find(a=>a.email==gv('re').toLowerCase()&&a.pw==hp(($('rp')||{}).value||''));
  if(!U||(U.role=='admin')!=!!window.ADMIN_PAGE)return err('E-mail ou mot de passe incorrect.');
  const su=SELF(U),et=U.et?S.etabs.find(e=>e.id==U.et):null;
  if((su||{}).st=='Suspendu')return err('Ce compte est suspendu. Contactez l’administration.');
  if(et&&et.st=='Suspendu')return err('Cet établissement est suspendu. Contactez l’administration.');
  if(et&&regRefuse(U.role,et))return err(regRefuse(U.role,et));
  S.sess=U.id;save();enter();
}
function doSetup(){const n=gv('rn'),e=gv('re').toLowerCase(),p=($('rp')||{}).value||'';
  if(!n||!e||p.length<6)return err('Renseignez votre nom, un e-mail et un mot de passe de 6 caractères minimum.');
  if(S.accounts.some(a=>a.role=='admin'))return err('Le compte propriétaire existe déjà.');
  const U={id:'a'+uid(),role:'admin',name:n,email:e,pw:hp(p)};S.accounts.push(U);S.sess=U.id;save();enter()}
function logout(){S.sess=null;am='login';save();render()}
function enter(){
  const U=acc();if(!U)return render();
  role=ROLEMAP[U.role]||'eleve';evId=undefined;drKey='';
  if(role=='eleve'){const l=(U.links||[]).find(x=>x.sid);sid=l?l.sid:undefined;cls=l?l.cls:undefined;affId=undefined}
  else if(role=='prof'){const a=myAffs()[0];affId=a?a.id:undefined;cls=a?a.cls:undefined;sid=undefined}
  else{sid=undefined;affId=undefined;cls=mine()[0]?.id}
  normTM();tab=(TABS()[0]||['home'])[0];render();
}
function joinCard(only){
  const U=acc(),P=isP(),p=(U.links||[]).filter(l=>!l.sid).map(l=>S.classes.find(c=>c.id==l.cls)).filter(Boolean);
  return`${only?`<h2>Bienvenue ${esc(U.name.split(' ')[0])}</h2>`:''}${p.length?`<div class="card"><b>Demandes en attente</b>${p.map(c=>`<div class="mu">${esc(c.name)} : l’établissement doit confirmer votre inscription.</div>`).join('')}</div>`:''}
  <div class="card"><b>${P?'Ajouter un enfant ou une matière':'Rejoindre une '+W('clsL')}</b><div class="row" style="margin-top:8px">${P?'<input id="jm" placeholder="Matricule de l’enfant">':''}<input id="jc" placeholder="Code de la ${W('clsL')}"><button class="btn" onclick="doJoin()">${P?'Ajouter':'Rejoindre'}</button></div><p class="mu" style="margin:0">${P?'Le code de classe suffit pour suivre toutes les matières de votre enfant.':`Votre ${W('mat').toLowerCase()} (${esc(U.mat)}) est vérifié dans la liste officielle de la ${W('clsL')}.`}</p></div>`;
}
function doJoin(){const U=acc();if(!U||rl()!='eleve')return;
  if(isP()){const r=joinKid(gv('jc'),gv('jm'),U);if(r)return toast(r);save();render();return toast('Enfant ajouté')}
  const r=joinClass(gv('jc'),U.mat,U);if(r&&r!='pending')return toast(r);
  save();if(!sid){const l=U.links.find(x=>x.sid);if(l){sid=l.sid;cls=l.cls}}render();toast(r=='pending'?'Demande envoyée à l’établissement':'Classe rejointe')}

/* demandes d’inscription : traitées par l’éducateur de la classe ou par la direction, jamais par le professeur */
function reqCard(){const c=cur();if(!canCls(c)||!(c.req||[]).length)return'';
  return`<div class="card"><h3 style="margin-top:0">Demandes d’inscription</h3>${c.req.map(q=>`<div class="row" style="justify-content:space-between"><span>${esc(q.name)}, ${W('mat').toLowerCase()} ${esc(q.mat)}</span><span><button class="btn sm" onclick="decide('${q.acc}',1)">Accepter</button> <button class="btn d sm" onclick="decide('${q.acc}',0)">Refuser</button></span></div>`).join('')}</div>`}
function decide(id,okk){const c=cur();if(!canCls(c))return toast('Action non autorisée');
  const q=(c.req||[]).find(x=>x.acc==id),A=S.accounts.find(a=>a.id==id);if(!q||!A)return;const l=(A.links||[]).find(x=>x.cls==c.id);c.req=c.req.filter(x=>x!=q);
  if(okk){const n='s'+uid();S.students.push({id:n,name:q.name,mat:q.mat,cls:c.id});if(l)l.sid=n}else A.links=(A.links||[]).filter(x=>x!=l);save();render();toast(okk?W('eleve')+' accepté':'Demande refusée')}
