/* Liaison avec Supabase : l’application garde son objet S en mémoire ; ce fichier le charge depuis la base
   puis y envoie uniquement ce qui a changé. Les droits sont contrôlés par la base (RLS). */
const sb=supabase.createClient('https://lpokibndkffundjlohbb.supabase.co','sb_publishable_YI1yKoz5duvTqcrjwkFILQ_NxV8fDN9');
const vide=()=>({ver:3,classes:[],students:[],affs:[],ues:[],att:[],sched:[],evals:[],etabs:[],users:[],accounts:[],ann:[],log:[],sess:null});
const PK={schools:'id',classes:'id',class_educators:'class_id,educator_id',students:'id',course_units:'id',assignments:'id',evaluations:'id',grades:'eval_id,student_id',attendance_sheets:'id',attendance_marks:'sheet_id,student_id',schedule_slots:'id',announcements:'id'};
let base=null,file=Promise.resolve(),moi=null;
window.NOPEERS=1; /* un élève ne reçoit pas les notes des autres : ni rang ni moyenne de classe */

async function tout(t,tri){let l=[];for(let i=0;;i+=1000){let q=sb.from(t).select('*');tri.split(',').forEach(c=>q=q.order(c));
  const{data,error}=await q.range(i,i+999);if(error)throw error;l=l.concat(data);if(data.length<1000)return l}}

async function pull(){
  const noms=[...Object.keys(PK),'profiles','student_links','join_requests','audit_log'];
  const tri={...PK,profiles:'id',student_links:'user_id,student_id',join_requests:'id',audit_log:'id'};
  const R={};await Promise.all(noms.map(async t=>R[t]=await tout(t,tri[t])));
  const P=R.profiles,staff=P.filter(p=>['prof','educ','dir'].includes(p.role)),u=v=>v||undefined;
  S={...vide(),sess:moi.id,
  etabs:R.schools.map(s=>({id:s.id,name:s.name,ville:s.city||'–',st:s.status,niv:s.level,compens:s.compensation})),
  accounts:P.map(p=>({id:p.id,role:p.role,name:p.full_name,email:p.id==moi.id?moi.email:'',et:u(p.school_id),subject:p.subject,tel:p.phone,mat:p.matricule,
    links:[...R.student_links.filter(l=>l.user_id==p.id).map(l=>({cls:l.class_id,sid:l.student_id})),...R.join_requests.filter(q=>q.user_id==p.id).map(q=>({cls:q.class_id,sid:null}))]})),
  users:staff.map(p=>({id:p.id,name:p.full_name,subject:p.subject||'–',et:p.school_id,r:p.role,st:p.status})),
  classes:R.classes.map(c=>({id:c.id,et:c.school_id,name:c.name,level:c.level,code:c.code,deleg:c.delegate_id,
    educs:R.class_educators.filter(x=>x.class_id==c.id).map(x=>x.educator_id),
    req:R.join_requests.filter(q=>q.class_id==c.id).map(q=>({acc:q.user_id,rid:q.id,name:q.full_name,mat:q.matricule}))})),
  students:R.students.map(s=>({id:s.id,name:s.full_name,mat:s.matricule,cls:s.class_id,st:s.status=='Suspendu'?'Suspendu':undefined})),
  ues:R.course_units.map(x=>({id:x.id,cls:x.class_id,sem:x.semester,code:x.code,name:x.name,credits:x.credits})),
  affs:R.assignments.map(a=>({id:a.id,cls:a.class_id,prof:a.teacher_id,subject:a.subject,coef:a.coef,ue:a.unit_id})),
  evals:R.evaluations.map(e=>({id:e.id,aff:e.assignment_id,cls:e.class_id,name:e.name,type:e.type,term:e.term,max:e.max_score,coef:e.coef,date:e.held_on,deleg:e.delegate_can_enter,pub:e.published,
    g:Object.fromEntries(R.grades.filter(g=>g.eval_id==e.id).map(g=>[g.student_id,g.value]))})),
  att:R.attendance_sheets.map(a=>({id:a.id,cls:a.class_id,aff:a.assignment_id,date:a.held_on,type:u(a.session_type),subject:a.subject,by:a.taken_label,
    rec:Object.fromEntries(R.attendance_marks.filter(m=>m.sheet_id==a.id).map(m=>[m.student_id,m.status]))})),
  sched:R.schedule_slots.map(t=>({id:t.id,owner:t.teacher_id,aff:t.assignment_id,cls:t.class_id,day:t.day,date:u(t.held_on),start:t.start_time.slice(0,5),end:t.end_time.slice(0,5),subject:t.subject,type:u(t.session_type),room:u(t.room)})),
  ann:R.announcements.sort((a,b)=>b.created_at.localeCompare(a.created_at)).map(a=>({id:a.id,who:a.author_label,txt:a.body,date:a.created_at.slice(0,10),et:u(a.school_id),cls:a.class_id||''})),
  log:R.audit_log.reverse().map(l=>({d:new Date(l.at).toLocaleString('fr-FR'),t:l.message}))};
  base=lignes();
}

/* S -> lignes de la base, indexées par clé primaire */
function lignes(){
  const idx=(t,l)=>Object.fromEntries(l.map(r=>[PK[t].split(',').map(c=>r[c]).join('|'),r]));
  const T={
  schools:S.etabs.map(e=>({id:e.id,name:e.name,city:e.ville=='–'?'':e.ville,level:e.niv,status:e.st,compensation:!!e.compens})),
  classes:S.classes.map(c=>({id:c.id,school_id:c.et,name:c.name,level:c.level||null,code:c.code})),
  class_educators:S.classes.flatMap(c=>(c.educs||[]).map(e=>({class_id:c.id,educator_id:e}))),
  students:S.students.map(s=>({id:s.id,class_id:s.cls,full_name:s.name,matricule:s.mat,status:s.st=='Suspendu'?'Suspendu':'Actif'})),
  course_units:S.ues.map(x=>({id:x.id,class_id:x.cls,semester:x.sem,code:x.code,name:x.name,credits:x.credits})),
  assignments:S.affs.map(a=>({id:a.id,class_id:a.cls,teacher_id:a.prof,subject:a.subject,coef:a.coef,unit_id:a.ue||null})),
  evaluations:S.evals.map(e=>({id:e.id,assignment_id:e.aff,class_id:e.cls,name:e.name,type:e.type,term:e.term||1,max_score:+e.max,coef:+e.coef,held_on:e.date,delegate_can_enter:!!e.deleg,published:!!e.pub})),
  grades:S.evals.flatMap(e=>Object.entries(e.g||{}).filter(([s,v])=>v!==''&&v!=null&&S.students.some(x=>x.id==s)).map(([s,v])=>({eval_id:e.id,student_id:s,class_id:e.cls,value:+v}))),
  attendance_sheets:S.att.map(a=>({id:a.id,class_id:a.cls,assignment_id:a.aff||null,held_on:a.date,session_type:a.type||'',subject:a.subject||null,taken_label:a.by||null})),
  attendance_marks:S.att.flatMap(a=>Object.entries(a.rec||{}).filter(([s])=>S.students.some(x=>x.id==s)).map(([s,v])=>({sheet_id:a.id,student_id:s,class_id:a.cls,status:v}))),
  schedule_slots:S.sched.map(t=>({id:t.id,teacher_id:t.owner,assignment_id:t.aff,class_id:t.cls,day:t.day,held_on:t.date||null,start_time:t.start,end_time:t.end,subject:t.subject,session_type:t.type||null,room:t.room||null})),
  announcements:S.ann.map(a=>({id:a.id,author_label:a.who,school_id:a.et||null,class_id:a.cls||null,body:a.txt}))};
  const out={};for(const t in PK)out[t]=idx(t,T[t]);
  out.deleg=Object.fromEntries(S.classes.map(c=>[c.id,c.deleg||null]));
  out.st=Object.fromEntries(S.users.map(x=>[x.id,x.st]));
  return out;
}

/* les nouveaux identifiants courts de l’application deviennent des UUID */
function uuids(){
  const m={};['etabs','classes','students','ues','affs','evals','att','sched','ann'].forEach(k=>S[k].forEach(r=>{if(!/^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(r.id))m[r.id]=crypto.randomUUID()}));
  if(!Object.keys(m).length)return;
  const walk=v=>{if(typeof v=='string')return m[v]||v;if(v&&typeof v=='object')for(const k of Object.keys(v)){const x=walk(v[k]);if(m[k]){delete v[k];v[m[k]]=x}else v[k]=x}return v};
  walk(S);cls=m[cls]||cls;sid=m[sid]||sid;affId=m[affId]||affId;evId=m[evId]||evId;
}

const run=async q=>{const{error}=await q;if(error)throw error};
const cle=(t,r)=>Object.fromEntries(PK[t].split(',').map(c=>[c,r[c]]));
async function sync(){
  if(!base||!S.sess)return;uuids();const now=lignes(),old=base;
  for(const t in PK){const neufs=[];
    for(const k in now[t]){if(!old[t][k])neufs.push(now[t][k]);else if(JSON.stringify(old[t][k])!=JSON.stringify(now[t][k]))await run(sb.from(t).update(now[t][k]).match(cle(t,now[t][k])))}
    if(neufs.length)await run(sb.from(t).insert(neufs))}
  if(role=='dir')for(const e of S.etabs){const o=old.schools[e.id];if(o&&o.compensation!=!!e.compens)await run(sb.rpc('set_compensation',{p_school:e.id,p_value:!!e.compens}))}
  for(const c in now.deleg)if((old.deleg[c]||null)!=now.deleg[c])await run(sb.rpc('set_delegate',{p_class:c,p_student:now.deleg[c]}));
  for(const id in old.st){const a=old.st[id],b=now.st[id];if(a==b)continue;
    if(a=='En attente'&&(b=='Actif'||!b))await run(sb.rpc('validate_staff',{p_user:id,p_accept:!!b}));
    else if(b)await run(sb.rpc('set_user_status',{p_user:id,p_status:b}))}
  for(const t of Object.keys(PK).reverse())for(const k in old[t])if(!now[t][k])await run(sb.from(t).delete().match(cle(t,old[t][k])));
  base=now;
}

/* ---------- remplacement du stockage et de la connexion locale ---------- */
load=()=>{};
save=()=>{file=file.then(sync).catch(async e=>{console.error(e);toast('Enregistrement refusé : '+(e.message||'erreur réseau'));await pull();render()})};
putPdf=async()=>{throw new Error('les PDF ne sont pas encore disponibles en ligne')};

async function quitter(msg){await sb.auth.signOut();S=vide();base=null;am=msg&&/Inscription/.test(msg)?'reg':am;render();if(msg)err(msg)}
async function demarrer(meta){
  try{
    const{data:{session}}=await sb.auth.getSession();if(!session){S=vide();return render()}
    moi=session.user;
    const{data:p,error}=await sb.from('profiles').select('id').eq('id',moi.id).maybeSingle();if(error)throw error;
    if(!p){const m=Object.fromEntries(Object.entries(meta||moi.user_metadata||{}).filter(([k])=>k.startsWith('p_')));
      if(window.ADMIN_PAGE)return quitter('Ce compte n’est pas encore activé comme propriétaire.');
      if(!m.p_role)return quitter('Inscription incomplète : utilisez « Créer un compte ».');
      const r=await sb.rpc('register_profile',m);if(r.error)return quitter('Inscription : '+r.error.message)}
    await pull();const A=acc(),et=S.etabs.find(e=>e.id==A.et);
    if((A.role=='admin')!=!!window.ADMIN_PAGE)return quitter('E-mail ou mot de passe incorrect.');
    if((SELF(A)||{}).st=='Suspendu'||(et||{}).st=='Suspendu')return quitter('Ce compte ou cet établissement est suspendu.');
    enter();
  }catch(e){console.error(e);toast('Connexion à la base impossible : '+e.message)}
}

const identifiants=()=>({email:gv('re').toLowerCase(),password:($('rp')||{}).value||''});
async function inscrire(meta){
  const c=identifiants();if(!c.email||c.password.length<6)return err('Renseignez un e-mail et un mot de passe de 6 caractères minimum.');
  let r=await sb.auth.signUp({...c,options:meta?{data:meta}:{}});
  if(r.error){r=await sb.auth.signInWithPassword(c);if(r.error)return err('Inscription impossible : e-mail déjà utilisé ou mot de passe refusé.')}
  if(!r.data.session)return err('Compte créé : ouvrez l’e-mail de confirmation, puis connectez-vous.');
  await demarrer(meta);
}
doReg=()=>{const n=gv('rn');if(!n)return err('Saisissez votre nom.');
  return inscrire({p_role:ar,p_name:n,p_school:gv('rxn')||null,p_city:gv('rxv')||null,p_level:gv('rxl')||'sec',p_subject:gv('rs')||null,p_phone:gv('rt')||null,p_matricule:gv('rm')||null,p_code:gv('rc')||null})};
doSetup=()=>inscrire(null);
doLogin=async()=>{const{error}=await sb.auth.signInWithPassword(identifiants());if(error)return err('E-mail ou mot de passe incorrect, ou e-mail non confirmé.');await demarrer()};
logout=()=>{am='login';return file.then(()=>quitter())};
doJoin=async()=>{const{data,error}=await sb.rpc('join_class',{p_code:gv('jc'),p_matricule:gv('jm')||null});if(error)return toast(error.message);
  await pull();enter();toast(data=='pending'?'Demande envoyée à l’établissement':'Classe rejointe')};
decide=async(id,okk)=>{const q=(cur().req||[]).find(x=>x.acc==id);if(!q)return;
  const{error}=await sb.rpc('decide_join',{p_request:q.rid,p_accept:!!okk});if(error)return toast(error.message);await pull();render()};
const authLocal=auth;
auth=()=>window.ADMIN_PAGE?`<div class="card" style="max-width:420px;margin:18px auto"><h2>Espace propriétaire</h2><div class="row"><input id="re" type="email" placeholder="Adresse e-mail" style="flex:1"></div><div class="row"><input id="rp" type="password" placeholder="Mot de passe (6 caractères minimum)" style="flex:1"></div><p id="ae" style="color:var(--r);margin:0 0 10px"></p><div class="row"><button class="btn" onclick="doLogin()">Se connecter</button><button class="btn s" onclick="doSetup()">Créer mon compte</button></div></div>`:authLocal();

S=vide();render();demarrer();
