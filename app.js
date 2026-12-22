{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],el=h=>{const d=document.createElement("div");d.innerHTML=h.trim();return d.firstElementChild};
const SCI=["Première","Terminale","MPSI","MP"],MAT=["Maths","Physique","Chimie","Biologie","Économie","Histoire","Concours X"],NM=MAT.length;
const NIVS=[SCI,SCI,SCI,["Corps humain","Cellule","Animaux"],["Première","Terminale","Prépa HEC"],["Première","Terminale"],["Vers l’X"]];
const type=c=>c.m<3?(c.v<2?"Type bac":"Type concours"):c.m==3?"Problème":c.m==4&&c.v==2?"Type HEC":"Type bac";const lieu=c=>c.m==6?"Concours X":MAT[c.m]+", "+NIVS[c.m][c.v];
const NOM=[["Euler","Gauss","Galois","Hilbert"],["Galilée","Newton","Maxwell","Schrödinger"],["Lavoisier","Curie","Nernst","Van ’t Hoff"],["Franklin","Pasteur","Darwin"],["Smith","Keynes","Walras"],["Michelet","Bloch"],["X"]];
const TH=[{hi:"#9cc8ff",rgb:"156,200,255"},{hi:"#ff9f73",rgb:"255,159,115"},{hi:"#86e6b4",rgb:"134,230,180"},{hi:"#f5a9c9",rgb:"245,169,201"},{hi:"#f0cf6e",rgb:"240,207,110"},{hi:"#dfb68f",rgb:"223,182,143"},{hi:"#ffc79a",rgb:"255,199,154"}].map(t=>({...t,ink:"#f1eff4",bg:"#15151b",soft:"rgba(241,239,244,.36)",dim:"rgba(241,239,244,.3)",faint:"rgba(241,239,244,.09)"}));
const PART=["Intro","Cours","Application","","Recherche"];
const jour=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,0)+"-"+String(d.getDate()).padStart(2,0)};

/* ---------- sauvegarde (appareil + compte) ---------- */
// S.c[chapitre]={i,c,k,a:{n°:1|0},b:{…},r:{…},t} · S.d[jour]=exercices faits
const vide=()=>({c:{},d:{},best:0,vu:{v:0,m:0},son:true});let S=vide();
const lit=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
S=Object.assign(S,lit("terminusx3")||{});{const o=lit("terminusx2");if(o&&!lit("terminusx3")){S.best=o.best||0;S.d=o.d||{}}}
let doc=null,distant=false,tim=0,envoi=false,encore=false;
function fusion(a,b){const r=Object.assign(vide(),a);r.c={...a.c};for(const k in b.c||{})if(!r.c[k]||(b.c[k].t||0)>(r.c[k].t||0))r.c[k]=b.c[k];r.d={...a.d};for(const k in b.d||{})r.d[k]=Math.max(r.d[k]||0,b.d[k]);r.best=Math.max(a.best||0,b.best||0);return r}
async function pousse(){if(!doc||!distant)return;if(envoi){encore=true;return}envoi=true;try{const s=await doc.get();if(s.exists&&!s.metadata?.fromCache)S=fusion(S,s.data());await doc.set(JSON.parse(JSON.stringify(S)))}catch(e){}envoi=false;if(encore){encore=false;pousse()}}
function sauve(){try{localStorage.setItem("terminusx3",JSON.stringify(S))}catch(e){}clearTimeout(tim);tim=setTimeout(pousse,1500)}
(async()=>{try{const db=await window.claude?.use("db"),u=await window.claude?.use("user"),id=u&&await u.id();if(!db||!id)return;doc=db.doc("data/users/"+id+"/app/univers");const s=await doc.get();if(s.metadata?.fromCache)return;distant=true;if(s.exists)S=fusion(S,s.data());sauve();if(vue=="ciel")ciel()}catch(e){}})();
addEventListener("visibilitychange",()=>{if(document.hidden)pousse()});
const C=id=>S.c[id]||(S.c[id]={a:{},b:{},r:{}}),touche=id=>{const c=C(id);c.t=Date.now();c.a=c.a||{};c.b=c.b||{};c.r=c.r||{};return c};
const plus1=()=>{S.d[jour()]=(S.d[jour()]||0)+1};
// avancement des 5 parties, de 0 à 1
function parts(ch){const c=S.c[ch.id]||{};if(ch.w==3){const q=c.k?1:Math.min(1,Object.keys(c.r||{}).length/((c.N||[0,0,10])[2]||10));return[q,q,q,q,q]}const z=0; const n=o=>Object.keys(o||{}).length;if(c.k)return[1,1,1,1,1];const N=c.N||[6,5,5];return[c.i?1:0,c.c?1:0,Math.min(1,n(c.a)/N[0]),ch.w==1?0:Math.min(1,n(c.b)/N[1]),ch.w==1?0:Math.min(1,n(c.r)/N[2])]}
const av=ch=>{const p=parts(ch);return p.reduce((a,b)=>a+b,0)/(ch.w==1&&!S.c[ch.id]?.k?3:5)};
const liste=(v,m)=>CHAP.filter(c=>c.v==v&&c.m==m),avP=(v,m)=>{const L=liste(v,m);return L.reduce((a,c)=>a+av(c),0)/L.length};

/* ---------- sons ---------- */
let ac;function note(f,d=.15,q=0,v=.09,ty="sine"){if(!S.son)return;try{ac=ac||new(window.AudioContext||webkitAudioContext)();if(ac.state=="suspended")ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+q;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
const bon=()=>{note(587,.2);note(880,.35,.08)},faux=()=>note(165,.25,0,.12,"triangle");

/* ---------- texte et formules ---------- */
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const inse=s=>s.replace(/(\p{L})'/gu,"$1’").replace(/ ([:;?!»%€])/g,"\u00a0$1").replace(/« /g,"«\u00a0").replace(/(\d) (?=\d{3}(?!\d)|(?:cm|mg|m|kg|€|h|heures?|ans)\b)/g,"$1\u00a0");
const tex=(s,d)=>window.katex?katex.renderToString(s,{displayMode:d,throwOnError:false}):`<code>${esc(s)}</code>`;
function md(s){return s.split(/(```[\s\S]*?```|\$\$[\s\S]+?\$\$|\$[^$]+?\$)/).map((x,i)=>{if(!(i%2))return inse(esc(x)).replace(/(^|[\s(’'])\*([^*\n]+)\*/g,"$1<i>$2</i>").replace(/\n/g,"<br>");
 if(x.startsWith("```"))return`<pre>${esc(x.slice(3,-3).trim())}</pre>`;if(x.startsWith("$$"))return`<span class="dm">${tex(x.slice(2,-2),true)}</span>`;return tex(x.slice(1,-1),false)}).join("").replace(/\*\*([\s\S]+?)\*\*/g,"<b>$1</b>").replace(/(<\/span>)([.,;)])(?=[\s<]|$)/g,"$1$2").replace(/<br>\s*(<pre|<span class="dm")/g,"$1").replace(/(<\/pre>)\s*<br>/g,"$1")}
const FIGS={parab:[["c, dans x² − 4x + c",-2,8,.5,1]],arith:[["Raison r",-2,5,.5,3]],seuil:[["n",0,25,1,8]],secante:[["Écart h",.05,2,.05,1.5]],varia:[["x",-2.2,2.2,.1,-1.6]],enclos:[["Largeur, périmètre fixé à 40 m",1,19,1,4]],scal:[["Angle en A, en degrés",0,180,5,50]],cercleq:[["Centre, abscisse a",-4,4,1,2],["Centre, ordonnée b",-2,2,1,-1],["Rayon R",1,4,1,3]],arbre:[["P(A), en %",2,98,1,40],["P(B) sachant A, en %",5,95,5,50]],loi:[["Probabilité de pile, en %",0,100,5,50]],expo:[["Point de contact",-2,1.6,.1,0]],cercle:[["Angle",-180,360,15,60]],frise:[["Date",1,10,1,1]],pile:[["Intensité débitée, en A",0,3,.1,.5]],chute:[["Chute, en %",0,100,1,30]],onde:[["Fréquence",1,5,.5,2]],lentille:[["Distance objet–lentille, en cm (f ′ = 10)",4,34,1,24]],rvb:[["Rouge",0,100,1,100],["Vert",0,100,1,100],["Bleu",0,100,1,0]],niveaux:[["Niveau de départ n",3,6,1,3]],titrage:[["Volume versé, en mL",0,20,.5,4]],molec:[["Molécule",1,4,1,1]],ir:[["Famille",1,3,1,1]],reflux:[],liaisons:[["Progression, en %",0,100,5,100]],enzyme:[["Concentration en substrat",0,20,.5,3]],mendel:[["Croisement",1,3,1,1]],immun:[["Jour",0,70,1,20]],corps:[["Organe",1,9,1,3]],coeur:[["Fréquence cardiaque",45,180,5,70]],neurone:[["Intensité du stimulus",1,8,1,4]],glyc:[["Action de l’insuline, en %",10,100,5,100]],cellA:[["Organite",1,7,1,1]],cellV:[["Élément",1,6,1,2]],atp:[["Dioxygène (0 : absent, 1 : présent)",0,1,1,1]],arbreV:[["Ancêtre",1,5,1,5]],offre:[["Déplacement de la demande",-30,30,5,0],["Taxe",0,15,1,0]],mono:[["Quantité vendue",0,80,1,25]],externe:[["Dommage par unité",0,40,2,20]],credit:[["Montant du crédit",0,100,5,40]],solow:[["Taux d’épargne, en %",5,60,5,20]],ricardo:[["Prix du drap, en vin",.7,1.3,.02,1]],multi:[["Propension à consommer, en %",0,90,5,75]],bulle:[["Temps",0,100,1,45]],islm:[["Dépenses publiques G",220,460,20,300],["Masse monétaire M/P",500,760,20,600]],courbeJ:[["Mois après la dévaluation",0,24,1,4]],prof:[["Profondeur, en m",0,50,1,10]],coul:[["Distance, en m",.6,4,.1,1.5]],force:[["Force, en N",0,20,1,8]],hist:[["Nombre de mesures",1,60,1,9]],mole:[["Masse d’eau, en g",0,72,1,18]],beer:[["Concentration, en mmol/L",0,5,.1,2]],redox:[["Atomes Al",1,4,1,2],["Ions Cu²⁺",1,4,1,3]],avanc:[["Avancement x, en mol",0,2,.25,1]],adn:[]};

/* ---------- lecture des chapitres ---------- */
const cache={};
async function charge(ch){if(cache[ch.id])return cache[ch.id];let D;if(ch.w>=2){const r=await fetch("cours/"+ch.id+".txt");if(!r.ok)throw 0;D=analyse(await r.text())}else D=court(ch);return cache[ch.id]=D}
const ligne=x=>x.replace(/^\S+ /,"").split("¦").map(y=>y.trim());
const question=l=>{const p=ligne(l);return l[0]=="?"?{q:md(p[0]),r:p.slice(1,5).map(md),i:md(p[5]),e:md(p[6])}:{q:md(p[0]),n:p[1],i:md(p[2]),e:md(p[3])}};
function analyse(t){const D={intro:"",cours:[],app:[]};for(const s of t.split(/^@/m).slice(1)){const k=s.match(/^\w+/)[0],c=s.slice(k.length).trim();
 if(k=="intro")D.intro=c.split("\n").map(p=>`<p>${md(p)}</p>`).join("");
 else if(k=="cours"){let b=[];for(const l of c.split("\n")){if(/^(## |:(def|prop|demo|ex|meth|rem|fig) )/.test(l))b.push(l);else if(b.length)b[b.length-1]+="\n"+l;else b.push(l)}
  D.cours=b.map(l=>{if(l.startsWith("## "))return{k:"h",t:md(l.slice(3).trim())};const m=l.match(/^:(\w+) ([\s\S]*)$/);if(!m)return{k:"p",h:md(l)};const p=m[2].split("¦").map(x=>x.trim());if(m[1]=="fig")return{k:"fig",f:p[0]};return{k:m[1],t:md(p[0]),p:p.slice(1).map(md)}})}
 else if(k=="app")D.app=c.split("\n").map(question);
 else if(k=="cas")D.cas=c.split("\n").map(l=>{const x=ligne(l);return{q:md(x[0]),c:md(x[1]),i:md(x[2])}});
 else{const L=c.split("\n"),p=L[0].split("¦").map(x=>x.trim());D[k]={t:md(p[0]),e:md(p[1]),o:p[2]&&md(p[2]),s:L.slice(1).map(l=>{const x=ligne(l);return{q:md(x[0]),c:md(x[1]),i:md(x[2])}})}}}
 return D}
// anciens cours courts, déjà en HTML
function court(ch){const K=Object.keys(LECONS).filter(k=>k.startsWith(ch.id+".")||ch.id=="1M01"&&k=="1M03.1"),D={intro:"",cours:[],app:[],court:1};K.forEach((k,j)=>{const l=LECONS[k];if(!j)D.intro=`<p><b>${l.hook[0]}</b></p><p>${l.hook[2]}</p>`;l.ideas.forEach(([t,h],i)=>{D.cours.push({k:"h",t},{k:"p",h});if(!i&&l.man)D.cours.push({k:"fig",f:l.man.f,s:l.man.s.map(s=>[s[0]+(s[1]?", en "+s[1]:""),s[2],s[3],s[4],s[5]]),d:l.man.ask})});if(l.demo)D.cours.push({k:"demo",t:l.demo[0],p:l.demo[1]});l.q.forEach(q=>D.app.push({q:q[0],r:q[1],i:q[2],e:q[3]}))});return D}

/* ---------- navigation ---------- */
let vue="ciel",niv=S.vu.v,mat=S.vu.m,chap=null,part=0;niv=Math.min(niv,NIVS[mat].length-1);
function montre(v){vue=v;for(const k of["ciel","sol","livre","sprint","carnet"])$("#v-"+k).hidden=k!=v;$("nav").hidden=v=="livre";document.body.dataset.m=v=="sprint"||v=="carnet"?0:v=="livre"?chap.m:mat;const X=mat==6;$$("nav button").forEach(b=>b.setAttribute("aria-current",b.dataset.v==(v=="sol"?"ciel":v)));ESPACE.on(v!="livre");
 ESPACE.go(v=="ciel"&&X?{x:4,y:3,r:.3,bx:0,by:portrait()?.17:.12,bh:.115,dim:1}:v=="sol"&&X?{x:4,y:3,r:.3,bx:portrait()?.3:.7,by:portrait()?.86:.36,bh:.13,dim:.6}:v=="ciel"?{x:0,y:.17,r:.32,bx:.33,by:portrait()?.74:.36,dim:1}:v=="sol"?{x:portrait()?.2:.75,y:portrait()?1.02:.5,r:.62,bx:3,by:3,dim:.62}:{x:.5,y:-.9,r:.5,bx:3,by:3,dim:.35})}
const portrait=()=>innerHeight>innerWidth;
function hist(){try{const h=vue=="livre"?chap.id.toLowerCase():vue=="sol"?"planete-"+niv+"-"+mat:vue=="ciel"?"":vue;if(location.hash.slice(1)!=h)history.pushState(null,"",h?"#"+h:location.pathname+location.search)}catch(e){}}
function route(){const h=location.hash.slice(1),m=h.match(/^planete-(\d)-(\d)$/),c=CHAP.find(c=>c.id.toLowerCase()==h);if(c){niv=c.v;mat=c.m;ouvre(c)}else if(m&&MAT[m[2]]&&NIVS[m[2]][m[1]]){niv=+m[1];mat=+m[2];sol()}else if(h=="sprint"||h=="carnet"){h=="carnet"?carnet():montre("sprint")}else ciel()}
addEventListener("popstate",route);

function ciel(){S.vu={v:niv,m:mat};montre("ciel");ESPACE.planete(mat,niv,avP(niv,mat));
 const Z=$("#niv");Z.innerHTML="";Z.hidden=mat==6;NIVS[mat].forEach((t,i)=>{const b=el(`<button aria-pressed="${i==niv}">${t}</button>`);b.onclick=()=>{if(i==niv)return;niv=i;note(260+i*70,.3,0,.05);ESPACE.met({r:.02});ciel()};Z.append(b)});
 $$("#mat button").forEach((b,i)=>{b.setAttribute("aria-pressed",i==mat);if(i==mat){const p=b.parentNode;p.scrollTo({left:b.offsetLeft-p.clientWidth/2+b.offsetWidth/2,behavior:"smooth"})}});
 const L=liste(niv,mat),n=L.filter(c=>av(c)>=.99).length,ec=L.filter(c=>c.w).length;$("#pn").textContent=mat==6?"Le trou noir au bout du voyage":"Planète "+NOM[mat][niv];$("#pm").textContent=MAT[mat];$("#pp").textContent=mat==6?"Le concours et une banque de cas classiques":`${NIVS[mat][niv]} · ${ec} chapitre${ec>1?"s":""} sur ${L.length}${n?`, ${n} terminé${n>1?"s":""}`:ec<L.length?" à lire":""}`;hist()}
function tourne(d){const m=(mat+d+NM)%NM;ESPACE.met({x:ESPACE.v.x});ESPACE.go({x:-d*1.1});note(300+m*60,.2,0,.04);setTimeout(()=>{mat=m;niv=Math.min(niv,NIVS[m].length-1);ESPACE.met({x:d*1.1});ciel()},matchMedia("(prefers-reduced-motion:reduce)").matches?0:210)}
MAT.forEach(t=>$("#mat").append(el(`<button>${t}</button>`)));
function saute(i){const d=i>mat?1:-1;ESPACE.go({x:-d*1.1});setTimeout(()=>{mat=i;niv=Math.min(niv,NIVS[i].length-1);ESPACE.met({x:d*1.1});ciel()},matchMedia("(prefers-reduced-motion:reduce)").matches?0:210)}
$$("#mat button").forEach((b,i)=>b.onclick=()=>{if(i!=mat){saute(i)}});
{const z=$("#zone");let x0=null,dx=0;z.onpointerdown=e=>{x0=e.clientX;dx=0;z.setPointerCapture(e.pointerId)};z.onpointermove=e=>{if(x0==null)return;dx=e.clientX-x0;ESPACE.met({x:dx/Math.min(innerWidth,innerHeight)})};z.onpointerup=z.onpointercancel=e=>{if(x0==null)return;x0=null;if(Math.abs(dx)>55)tourne(dx<0?1:-1);else{ESPACE.go({x:0});if(Math.abs(dx)<8&&e.type=="pointerup")sol()}}}
$("#att").onclick=()=>sol();
addEventListener("keydown",e=>{if(vue=="ciel"&&(e.key=="ArrowRight"||e.key=="ArrowLeft"))tourne(e.key=="ArrowRight"?1:-1);if(e.key=="Escape"&&(vue=="livre"||vue=="sol"))vue=="livre"?sol():ciel()});

const jauge=c=>`<span class="jg" aria-label="${Math.round(av(c)*100)} % fait">${parts(c).map(p=>`<i style="--p:${p*100}%"></i>`).join("")}</span>`;
function sol(){montre("sol");ESPACE.planete(mat,niv,avP(niv,mat));note(196,.5,0,.05);const L=liste(niv,mat);let g="";$("#v-sol .in").innerHTML=`<button class="ret">Univers</button><h1>${MAT[mat]}</h1><p class="sous">${mat==6?"Des situations à avoir rencontrées avant le jour J.":`${NIVS[mat][niv]}, planète ${NOM[mat][niv]}. Choisis ce que tu veux, dans l’ordre que tu veux.`}</p><div class="lst"></div>`;
 const l=$("#v-sol .lst");L.forEach(c=>{if(c.g&&c.g!=g){g=c.g;l.append(el(`<h2>${g}</h2>`))}const b=el(`<button class="ch${c.w?"":" vide"}"><b></b>${c.w?jauge(c):""}<small>${c.w==3?(c.id=="x0"?"Épreuves, méthode, calendrier":"Exercices classiques corrigés"):c.w==2?"Cours complet et 3 séries d’exos":c.w==1?"Cours court et application":"À écrire"}</small></button>`);$("b",b).textContent=c.t;b.onclick=()=>ouvre(c);l.append(b)});
 $("#v-sol .ret").onclick=ciel;$("#v-sol").scrollTop=0;hist()}

/* ---------- le livre de bord : un chapitre ---------- */
let figs=[];
async function ouvre(c,p){chap=c;part=p??0;montre("livre");hist();const V=$("#v-livre");$("#lt").textContent=c.t;$("#lr").onclick=sol;const P=$("#lp");P.innerHTML="";figs=[];
 const o=$("#onglets");o.innerHTML="";o.hidden=!c.w||c.w==3;
 if(!c.w){const z=`Dans mon app Terminus X, écris le chapitre complet ${c.id} « ${c.t} » (${lieu(c)}) : intro, cours avec démonstrations et exemples, application, ${type(c).toLowerCase()}, recherche.`;P.append(el(`<div><h1>${c.t}</h1><p class="lead">Ce chapitre n’est pas encore écrit. Voici ce qu’il doit couvrir :</p><ul class="not">${c.n.map(n=>`<li>${inse(esc(n))}</li>`).join("")}</ul><button class="go">Copier la demande pour Claude</button><button class="lien"></button></div>`));
  $(".go",P).onclick=async e=>{try{await navigator.clipboard.writeText(z);e.target.textContent="Copié, colle-la dans la discussion"}catch(x){e.target.replaceWith(el(`<p class="sel">${z}</p>`))}};const b=$(".lien",P),m=()=>b.textContent=S.c[c.id]?.k?"Annuler « je maîtrise déjà »":"Je maîtrise déjà ce chapitre";m();b.onclick=()=>{const k=touche(c.id);k.k=k.k?0:1;sauve();m()};return}
 PART.forEach((t,i)=>{const b=el(`<button role="tab">${i==3?type(c):t}<i></i></button>`);b.onclick=()=>page(i);o.append(b)});P.innerHTML=`<p class="lead">Chargement…</p>`;
 let D;try{D=await charge(c)}catch(e){P.innerHTML=`<p class="lead">Le chapitre n’a pas pu se charger. Vérifie ta connexion.</p><button class="go">Réessayer</button>`;$(".go",P).onclick=()=>ouvre(c,p);return}
 if(chap!=c)return;touche(c.id).N=[D.app.length,D.pb?.s.length||5,(D.cas||D.plus?.s)?.length||5];c.w==3?banque():page(part)}
function banque(){figs=[];const D=cache[chap.id],P=$("#lp"),m=touche(chap.id).r;P.innerHTML="";const e=el(`<div class="pg"><h1>${inse(chap.t)}</h1><div class="intro">${D.intro}</div></div>`);P.append(e);if(chap.id=="x0"){D.cas.forEach(q=>e.append(el(`<div class="q"><div class="qq">${q.q}</div><p>${q.c}</p></div>`)));C(chap.id).k=1}else D.cas.forEach((q,j)=>e.append(sousq(q,j,m,()=>{})));sauve()}
function onglets(){if(chap.w==3)return;const p=parts(chap);$$("#onglets button").forEach((b,i)=>{b.setAttribute("aria-selected",i==part);$("i",b).style.setProperty("--p",p[i]*100+"%")})}
function page(i){part=i;figs=[];const D=cache[chap.id],P=$("#lp"),c=touche(chap.id);P.innerHTML="";const e=el(`<div class="pg"></div>`);P.append(e);
 const suite=(j,t)=>{const b=el(`<button class="go">${t}</button>`);b.onclick=()=>page(j);e.append(b)};
 if(i==0){e.append(el(`<div class="intro"><h1>${inse(chap.t)}</h1>${D.intro}</div>`),el(`<details><summary>Ce que tu vas apprendre</summary><ul class="not">${chap.n.map(n=>`<li>${inse(esc(n))}</li>`).join("")}</ul></details>`));c.i=1;suite(1,"Lire le cours")}
 else if(i==1){const H=D.cours.filter(b=>b.k=="h");if(H.length>2){const pl=el(`<div class="plan"></div>`);H.forEach((h,j)=>{const b=el(`<button>${h.t}</button>`);b.onclick=()=>$$(".pg h2")[j].scrollIntoView({behavior:"smooth",block:"start"});pl.append(b)});e.append(pl)}
  const TT={def:"Définition",prop:"Propriété",demo:"Démonstration",ex:"Exemple",meth:"Méthode",rem:"À savoir"};
  for(const b of D.cours){if(b.k=="h")e.append(el(`<h2>${b.t}</h2>`));else if(b.k=="p")e.append(el(`<p>${b.h}</p>`));else if(b.k=="fig")e.append(figure(b));
   else if(b.k=="ex"){const x=el(`<div class="bl ex"><h3>Exemple</h3><p>${b.t}</p><button class="mini">Voir la solution</button></div>`);$(".mini",x).onclick=v=>v.target.replaceWith(el(`<p class="sol">${b.p.join("<br>")}</p>`));e.append(x)}
   else if(b.k=="demo")e.append(el(`<div class="bl demo"><h3>Démonstration</h3><h4>${b.t}</h4><ol>${b.p.map(x=>`<li>${x}</li>`).join("")}</ol></div>`));
   else e.append(el(`<div class="bl ${b.k}"><h3>${TT[b.k]}</h3><h4>${b.t}</h4>${b.p.map(x=>`<p>${x}</p>`).join("")}</div>`))}
  const b=el(`<button class="go">${c.c?"Passer à l’application":"J’ai fini le cours"}</button>`);b.onclick=()=>{if(!c.c){c.c=1;plus1();bon()}sauve();page(2)};e.append(b)}
 else if(i==2){e.append(el(`<h1>Application</h1>`),el(`<p class="lead">Des questions directes sur le cours. Commence par celle que tu veux.</p>`));D.app.forEach((q,j)=>e.append(exo(q,j,c)));const R=Object.keys(c.a).length?el(`<button class="lien">Tout recommencer</button>`):null;suite(D.pb?3:1,D.pb?type(chap):"Revoir le cours");if(R){R.onclick=()=>{c.a={};sauve();page(2)};e.append(R)}}
 else{const X=i==3?D.pb:D.plus;if(!X)e.append(el(`<h1>${i==3?type(chap):"Recherche"}</h1>`),el(`<p class="lead">Cette série n’est pas encore écrite pour ce chapitre. Le cours court et l’application sont là en attendant.</p>`));
  else{e.append(el(`<h1>${X.t}</h1>`),el(`<div class="enonce">${X.e}</div>`),el(`<p class="lead">${i==3?"Cherche sur papier, comme en contrôle, puis compare.":"Ici, pas de recette. Prends ton temps, une question peut demander dix minutes."}</p>`));const m=i==3?c.b:c.r,F=()=>{if(X.o&&Object.keys(m).length>=X.s.length&&!$(".ouv",e))e.append(el(`<div class="ouv"><h3>Où ça mène</h3><p>${X.o}</p></div>`))};X.s.forEach((q,j)=>e.append(sousq(q,j,m,F)));if(i==3)suite(4,"Aller plus loin");F()}}
 onglets();sauve();$("#lp").scrollTop=0;const a=$$("#onglets button")[i];a&&a.scrollIntoView({inline:"center",block:"nearest"})}
const melange=a=>a.map((x,i)=>[Math.random(),x,i]).sort((x,y)=>x[0]-y[0]).map(x=>[x[1],x[2]]);
const val=s=>{s=s.trim().replace(/\s/g,"").replace(/[−–]/g,"-").replace(",",".");const m=s.match(/^([-+]?\d*\.?\d+)(?:\/(\d*\.?\d+))?$/);return m?m[1]/(m[2]||1):NaN};
function exo(q,j,c){const e=el(`<div class="q"><h3>${j+1}</h3><div class="qq">${q.q}</div><div class="zr"></div></div>`),z=$(".zr",e),fin=ok=>{c.a[j]=ok?1:0;c.t=Date.now();plus1();sauve();onglets();ok?bon():faux();pied(ok)},pied=ok=>{$(".mini",e)?.remove();e.classList.add(ok?"ok":"ko");e.append(el(`<div class="sol"><b>${ok?"Juste.":"Raté."}</b> ${q.e}</div>`))};
 const ind=()=>{const b=el(`<button class="mini">Indice</button>`);b.onclick=()=>b.replaceWith(el(`<p class="ind">${q.i}</p>`));e.append(b)};
 if(j in c.a){z.append(el(`<p class="rj">Réponse : <b>${q.r?q.r[0]:q.n.replace(".",",").replace("-","−")}</b></p>`));pied(c.a[j]);const b=el(`<button class="mini">Refaire</button>`);b.onclick=()=>{delete c.a[j];sauve();onglets();e.replaceWith(exo(q,j,c))};e.append(b);return e}
 if(q.r){z.className="zr ch2";melange(q.r).forEach(([t,k])=>{const b=el(`<button class="r">${t}</button>`);if(!k)b.dataset.b=1;b.onclick=()=>{$$(".r",z).forEach(x=>x.disabled=true);b.classList.add(k?"non":"oui");$("[data-b]",z).classList.add("oui");fin(!k)};z.append(b)})}
 else{const f=el(`<form class="num"><button type="button" aria-label="Changer le signe">±</button><input inputmode="decimal" autocomplete="off" aria-label="Ta réponse" placeholder="Ta réponse"><button type="button" aria-label="Barre de fraction">/</button><button class="ok">OK</button></form>`),n=$("input",f),B=$$("button",f);B[0].onclick=()=>{n.value=n.value.startsWith("-")?n.value.slice(1):"-"+n.value;n.focus()};B[1].onclick=()=>{if(!n.value.includes("/"))n.value+="/";n.focus()};f.onsubmit=v=>{v.preventDefault();const x=val(n.value);if(isNaN(x)){n.placeholder="Un nombre, ex. −3 ou 1/2";n.value="";return}n.disabled=true;B.forEach(b=>b.disabled=true);n.blur();fin(Math.abs(x-val(q.n))<5e-4)};z.append(f)}
 ind();return e}
function sousq(q,j,m,F){const e=el(`<div class="q"><h3>${j+1}</h3><div class="qq">${q.q}</div><div class="bt"></div></div>`),b=$(".bt",e);
 const corr=()=>{b.innerHTML="";$(".ind",e)?.remove();e.append(el(`<div class="sol">${q.c}</div>`));const z=el(`<div class="bt"></div>`);[["J’avais trouvé",1],["À refaire",0]].forEach(([t,v])=>{const x=el(`<button class="mini" aria-pressed="${m[j]===v}">${t}</button>`);x.onclick=()=>{if(!(j in m))plus1();m[j]=v;C(chap.id).t=Date.now();v?bon():note(330,.15);sauve();onglets();$$("button",z).forEach(y=>y.setAttribute("aria-pressed",y==x));F()};z.append(x)});e.append(z)};
 if(j in m)corr();else{const i=el(`<button class="mini">Indice</button>`),k=el(`<button class="mini">Correction</button>`);i.onclick=()=>i.replaceWith(el(`<p class="ind">${q.i}</p>`));k.onclick=corr;b.append(i,k)}return e}
function figure(b){const s=b.s||(b.f=="frise"?[["Date",1,FRISE[chap.id].length,1,1]]:FIGS[b.f]),e=el(`<figure>${b.d?`<figcaption>${b.d}</figcaption>`:""}<canvas role="img" aria-label="Figure que tu règles avec les curseurs"></canvas></figure>`),F={f:b.f,c:$("canvas",e),but:s.map(x=>x[4]),v:s.map(x=>x[4]),sale:1};
 s.forEach((x,k)=>{const r=el(`<label><span>${x[0]}</span><output>${String(x[4]).replace(".",",").replace("-","−")}</output><input type="range" min="${x[1]}" max="${x[2]}" step="${x[3]}" value="${x[4]}"></label>`);$("input",r).oninput=i=>{F.but[k]=+i.target.value;$("output",r).textContent=i.target.value.replace(".",",").replace("-","−")};e.append(r)});figs.push(F);return e}

/* ---------- boucle : figures et chrono ---------- */
const sp={on:false};
function boucle(t){requestAnimationFrame(boucle);if(document.hidden)return;if(sp.on)tic(t);if(vue!="livre")return;for(const f of figs){const r=f.c.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue;const k=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*k),H=Math.round(r.height*k);if(f.c.width!=W||f.c.height!=H){f.c.width=W;f.c.height=H}const x=f.c.getContext("2d");x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,r.width,r.height);f.v=f.v.map((v,i)=>Math.abs(f.but[i]-v)<1e-3?f.but[i]:v+(f.but[i]-v)*.2);try{FIG[f.f](outils(x,r.width,r.height,{...TH[chap.m],id:chap.id}),f.v,t/1000)}catch(z){console.error(f.f,z)}}}

/* ---------- sprint ---------- */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),N=x=>String(x).replace("-","−").replace(".",","),sg=(x,f)=>x==0?"":(x<0?" − ":" + ")+(f&&Math.abs(x)==1?"":Math.abs(x))+f,nb="\u00a0";
const GEN=[
()=>{const p=[10,20,25,30,40,60,75][R(0,6)],b=R(2,12)*20;return[`${p}${nb}% de ${b}`,b*p/100,[b*p/100+10,b*p/50,b*p/200]]},
()=>{const a=[5,10,15,20,25,30,40][R(0,6)],h=R(0,1);return[`${h?"+":"−"}${a}${nb}% : on multiplie par`,h?1+a/100:1-a/100,[h?1-a/100:1+a/100,a/100,+(h?1+a/1000:1-a/1000).toFixed(3)],x=>N(+x.toFixed(3))]},
()=>{const a=R(1,3),b=R(-6,6),c=R(-5,5),d=b*b-4*a*c;return[`Δ de ${a==1?"":a}x²${sg(b,"x")}${sg(c,"")}`,d,[b*b+4*a*c,b*b-2*a*c,d+4]]},
()=>{let a=R(-6,6)||2,b=R(-6,6);if(!b||b==a||b==-a)b=a>0?a+1:a-1;if(!b)b=7;const f=(x,y)=>[Math.min(x,y),Math.max(x,y)].map(N).join(" et ");return[`Racines de (x${sg(-a,"")})(x${sg(-b,"")})`,f(a,b),[f(-a,-b),f(a,-b),f(-a,b)]]},
()=>{const a=R(2,5),n=R(2,4),f=(k,m)=>`${k}x${m==1?"":["","","²","³","⁴"][m]}`;return[`Dérivée de ${f(a,n)}`,f(a*n,n-1),[f(a,n-1),f(a*n,n),f(a+n,n-1)]]},
()=>{const a=R(2,9);return[`Dérivée de e${[...String(a)].map(x=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[x]).join("")}ˣ`,`${a}e${"⁰¹²³⁴⁵⁶⁷⁸⁹"[a]}ˣ`,[`e${"⁰¹²³⁴⁵⁶⁷⁸⁹"[a]}ˣ`,`${a}xe${"⁰¹²³⁴⁵⁶⁷⁸⁹"[a]}ˣ`,`${a}eˣ`]]},
()=>{const T=[["cos(π/3)","1/2"],["sin(π/6)","1/2"],["cos(π/4)","√2/2"],["sin(π/3)","√3/2"],["cos(π/6)","√3/2"],["cos(π)","−1"],["sin(π/2)","1"],["cos(2π/3)","−1/2"],["sin(−π/6)","−1/2"],["cos(5π/6)","−√3/2"]],q=T[R(0,9)],V=["1/2","−1/2","√2/2","√3/2","−√3/2","1","−1","0"].filter(x=>x!=q[1]).sort(()=>Math.random()-.5);return[q[0],q[1],V.slice(0,3)]},
()=>{const u=R(-5,9),r=R(2,7),n=R(5,12);return[`u₀ = ${N(u)}, raison ${r}, suite arithmétique : u${[...String(n)].map(x=>"₀₁₂₃₄₅₆₇₈₉"[x]).join("")}`,u+n*r,[u+(n-1)*r,u+(n+1)*r,n*r+r-u]]},
()=>{const a=[R(-5,5),R(-5,5)],b=[R(-5,5),R(-5,5)],d=a[0]*b[0]+a[1]*b[1];return[`(${N(a[0])}${nb};${nb}${N(a[1])}) · (${N(b[0])}${nb};${nb}${N(b[1])})`,d,[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0],d+2]]},
()=>{const m=R(-4,5)||2,a=R(0,3),d=R(1,4),y=R(-3,5);return[`Pente de A(${a}${nb};${nb}${N(y)}) à B(${a+d}${nb};${nb}${N(y+m*d)})`,m,[-m,m*d+(d==1?1:0),m+2]]}];
function genere(){for(let k=0;k<40;k++){const[a,b,c,f=N]=GEN[R(0,GEN.length-1)](),r=[b,...c].map(x=>typeof x=="number"?f(x):x);if(new Set(r).size==4&&a!=sp.der){sp.der=a;return[a,r]}}return["7 × 8",["56","54","63","48"]]}
function poser(){const[q,r]=genere(),b=$("#sr");$("#sq").textContent=q;b.innerHTML="";melange(r).forEach(([t,k])=>{const x=el(`<button class="r"></button>`);x.textContent=t;if(!k)x.dataset.b=1;x.onclick=()=>{if(!sp.on||sp.blo)return;sp.blo=1;if(!k){sp.sc++;sp.fin+=1000;note(440+40*(sp.sc%12),.15);x.classList.add("oui")}else{sp.fin-=3000;faux();x.classList.add("non");$("[data-b]",b).classList.add("oui")}$("#ss").textContent=sp.sc;setTimeout(()=>{sp.blo=0;if(sp.on)poser()},k?900:170)};b.append(x)})}
function tic(t){const r=Math.max(0,sp.fin-t);$("#st").style.transform=`scaleX(${Math.min(1,r/60000)})`;$("#sn").textContent=Math.ceil(r/1000);ESPACE.go({y:-.9+Math.min(1,1-r/60000)*.35});if(!r)finSprint()}
$("#sg").onclick=()=>{sp.on=true;sp.sc=0;sp.blo=0;sp.fin=performance.now()+60000;$("#v-sprint").classList.add("jeu");$("#ss").textContent=0;poser()};
function finSprint(){sp.on=false;const rec=sp.sc>S.best;S.best=Math.max(S.best,sp.sc);if(sp.sc)plus1();sauve();$("#v-sprint").classList.remove("jeu");$("#sm").innerHTML=`<h1>${sp.sc} bonne${sp.sc>1?"s":""} réponse${sp.sc>1?"s":""}</h1><p class="lead">${rec?"Nouveau record.":"Ton record : "+S.best+"."}</p>`;$("#sg").textContent="Rejouer"}

/* ---------- carnet ---------- */
function carnet(){montre("carnet");let f=0,o=S.d[jour()]?0:-1;while(S.d[jour(o)]){f++;o--}const F=CHAP.filter(c=>av(c)>=.99).length,E=[];CHAP.forEach(c=>{const s=S.c[c.id];if(!s)return;[["a",2],["b",3],["r",4]].forEach(([k,p])=>{const n=Object.values(s[k]||{}).filter(v=>v===0).length;if(n)E.push([c,p,n])})});const enc=CHAP.filter(c=>c.w&&av(c)>0&&av(c)<.99).sort((a,b)=>(S.c[b.id].t||0)-(S.c[a.id].t||0)).slice(0,4);
 $("#v-carnet .in").innerHTML=`<h1>${f?f+" jour"+(f>1?"s":"")+" de vol d’affilée":"Carnet de bord"}</h1><div class="sem">${[-6,-5,-4,-3,-2,-1,0].map(o=>{const d=new Date();d.setDate(d.getDate()+o);return`<div><i class="${S.d[jour(o)]?"plein":""}"></i>${"DLMMJVS"[d.getDay()]}</div>`}).join("")}</div>${enc.length?`<h2>Reprendre</h2><div class="lst" id="cr"></div>`:""}<h2>À refaire</h2>${E.length?`<div class="lst" id="ce"></div>`:`<p class="lead">Rien pour l’instant. Tes erreurs s’affichent ici, et tu les reprends quand tu veux.</p>`}<h2>Où tu en es</h2>${MAT.map((n,v)=>{const L=CHAP.filter(c=>c.m==v),d=L.filter(c=>av(c)>=.99).length;return`<div class="niv"><span>${n}</span><div class="voie"><i style="width:${L.reduce((a,c)=>a+av(c),0)/L.length*100}%"></i></div><b>${d} / ${L.length}</b></div>`}).join("")}<p class="lead">${F} chapitre${F>1?"s":""} terminé${F>1?"s":""}. Record au sprint : ${S.best}.</p><button class="lien" id="son"></button><p class="pt">${distant?"Progression enregistrée sur ton compte.":"Progression enregistrée sur cet appareil."}</p><details><summary>Transférer ma progression</summary><p class="lead">Copie ce code, puis colle-le dans l’app sur ton autre appareil.</p><button class="mini" id="cop">Copier mon code</button><form id="col" class="num" style="grid-template-columns:1fr 90px;margin-top:10px"><input id="code" aria-label="Code de progression" placeholder="Coller un code" autocomplete="off"><button class="ok">Charger</button></form><p class="pt" id="cm" role="status"></p></details>`;$("#cop").onclick=async()=>{const z=btoa(unescape(encodeURIComponent(JSON.stringify(S))));try{await navigator.clipboard.writeText(z);$("#cm").textContent="Code copié."}catch(e){$("#code").value=z;$("#cm").textContent="Sélectionne et copie le code ci-dessus."}};$("#col").onsubmit=e=>{e.preventDefault();try{const o=JSON.parse(decodeURIComponent(escape(atob($("#code").value.trim()))));if(!o||typeof o.c!="object")throw 0;S=fusion(S,o);sauve();carnet();$("#cm").textContent="Progression ajoutée."}catch(x){$("#cm").textContent="Ce code n’est pas valide."}};
 enc.forEach(c=>{const b=el(`<button class="ch"><b></b>${jauge(c)}<small>${lieu(c)}</small></button>`);$("b",b).textContent=c.t;b.onclick=()=>{niv=c.v;mat=c.m;const p=parts(c).findIndex(x=>x<1);ouvre(c,c.w==1&&p>2?2:Math.max(0,p))};$("#cr").append(b)});
 E.forEach(([c,p,n])=>{const b=el(`<button class="ch"><b></b><small>${p==3?type(c):PART[p]} · ${n} question${n>1?"s":""}</small></button>`);$("b",b).textContent=c.t;b.onclick=()=>{niv=c.v;mat=c.m;ouvre(c,p)};$("#ce").append(b)});
 const s=$("#son"),m=()=>s.textContent=S.son?"Couper le son":"Remettre le son";m();s.onclick=()=>{S.son=!S.son;sauve();m()}}
$$("nav button").forEach(b=>b.onclick=()=>{if(sp.on){sp.on=false;$("#v-sprint").classList.remove("jeu")}const v=b.dataset.v;v=="ciel"?ciel():v=="carnet"?carnet():montre("sprint");hist()});
document.addEventListener("gesturestart",e=>e.preventDefault());
addEventListener("resize",()=>montre(vue));
route();requestAnimationFrame(boucle);
if("serviceWorker"in navigator&&/github\.io$|^localhost$/.test(location.hostname))navigator.serviceWorker.register("sw.js").catch(()=>{});
}
