(function(){
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var nav=document.getElementById('nav'),pg=document.getElementById('pg');
function onS(){var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;nav.classList.toggle('s',y>40);pg.style.width=(h>0?y/h*100:0)+'%'}
addEventListener('scroll',onS,{passive:true});onS();
/* apparition au défilement */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');if(e.target.querySelector('.num'))e.target.querySelectorAll('.num').forEach(cnt);if(e.target.classList.contains('num'))cnt(e.target);io.unobserve(e.target)}})},{threshold:.18});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
function cnt(el){if(el.dataset.d)return;el.dataset.d=1;var to=+el.dataset.n,s=el.dataset.s||'',t0=performance.now();if(rm){el.textContent=to+s;return}
  (function f(t){var p=Math.min(1,(t-t0)/1400),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e)+s;if(p<1)requestAnimationFrame(f)})(t0)}
/* inclinaison 3D du téléphone */
var h=document.querySelector('.hero'),r=document.getElementById('rig');
if(h&&r&&!rm){h.addEventListener('pointermove',function(e){var b=h.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;r.style.setProperty('--ry',(x*18)+'deg');r.style.setProperty('--rx',(-y*12)+'deg')});
  h.addEventListener('pointerleave',function(){r.style.setProperty('--ry','0deg');r.style.setProperty('--rx','0deg')})}
/* démo de l'appel */
var N=['Awa Traoré','Ibrahim Koné','Marie Kouadio','Yacouba Diallo','Fatou Bamba','Serge Aka','Aminata Coulibaly','Koffi N’Guessan'],ab={};
var dl=document.getElementById('dl'),dc=document.getElementById('dcnt'),dres=document.getElementById('dres');
function draw(){dl.innerHTML=N.map(function(n,i){var x=ab[i];return'<button class="st'+(x?' x':'')+'" data-i="'+i+'"><i>'+n[0]+'</i><span>'+n+'</span><small>'+(x?'Absent':'Présent')+'</small></button>'}).join('');
  var k=Object.keys(ab).length;dc.textContent=k+' absent'+(k>1?'s':'');dc.classList.toggle('x',k>0);dres.classList.remove('on')}
dl.addEventListener('click',function(e){var b=e.target.closest('.st');if(!b)return;var i=b.dataset.i;if(ab[i])delete ab[i];else ab[i]=1;draw()});
document.getElementById('dv').addEventListener('click',function(){var k=Object.keys(ab),n=N.length-k.length;
  dres.innerHTML=k.length?'<b>Appel enregistré.</b> '+n+' présents, '+k.length+' absent'+(k.length>1?'s':'')+' ('+k.map(function(i){return N[i].split(' ')[0]}).join(', ')+'). Les parents sont prévenus.':'<b>Appel enregistré.</b> Les '+N.length+' élèves sont présents.';
  dres.classList.remove('on');void dres.offsetWidth;dres.classList.add('on')});
draw();
/* rôles */
var R=[
['P','Professeur','Votre classe en <em>un coup d’œil</em>','Tout ce qu’il faut pour suivre vos élèves au quotidien.',['Appel en touchant seulement les absents','Emploi du temps personnel, saisi ou importé depuis un PDF','Évaluations par trimestre et bulletins','Délégué de classe pour vous aider']],
['É','Élève','Vos notes, <em>rien que pour vous</em>','Un espace simple pour suivre sa progression.',['Notes publiées, moyenne et rang','Courbe d’évolution de ses résultats','Emploi du temps rempli par ses professeurs','Jamais les résultats des autres']],
['Pa','Parent','Suivez votre enfant <em>de près</em>','Informé dès qu’il se passe quelque chose.',['Alerte d’absence dans son espace','Bulletin et notes publiées','Plusieurs enfants, plusieurs matières','Contact WhatsApp du professeur']],
['D','Délégué','Un coup de main, <em>sans les clés</em>','Le délégué aide le professeur dans un cadre précis.',['Fait l’appel de la classe','Saisit les notes confiées par le professeur','Ne publie rien, ne voit pas les moyennes','Ne peut pas saisir sa propre note']],
['É','Établissement','Toute l’école <em>d’un regard</em>','Pour la direction, les censeurs et les éducateurs.',['Professeurs et classes de l’école','Résultats et présences par classe','Évolution par trimestre','Annonces à toute l’école']],
['A','Administration','Le contrôle <em>de la plateforme</em>','Pour le propriétaire de l’application.',['Validation des établissements','Suspension de comptes','Journal de toutes les opérations','Annonces générales']]];
var tb=document.getElementById('tabs'),pn=document.getElementById('pn');
tb.innerHTML=R.map(function(x,i){return'<button data-i="'+i+'"><i>'+x[0]+'</i>'+x[1]+'</button>'}).join('');
function show(i){var x=R[i];tb.querySelectorAll('button').forEach(function(b,k){b.classList.toggle('on',k==i)});
  pn.innerHTML='<h3>'+x[2]+'</h3><p>'+x[3]+'</p><ul>'+x[4].map(function(l){return'<li>'+l+'</li>'}).join('')+'</ul>';pn.classList.remove('sw');void pn.offsetWidth;pn.classList.add('sw')}
tb.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(+b.dataset.i)});show(0);
})();
