// Les ambiances : matin, jour, soir, nuit. « auto » suit l'heure du téléphone. Chargé en tête de page pour éviter un flash sombre.
// Les couleurs de la page sont dans index.html (variables CSS) ; ici, le choix de l'ambiance, le ciel et les couleurs des figures.
const THEME=(()=>{
const T={
matin:{nom:"Matin",clair:1,barre:"#8a4a5c",ink:"#2c1d26",rgb:"44,29,38",bg:"#fffaf5",pan:"#efe2dc",haut:"#f3b7a6",bas:"#fff0d8"},
jour:{nom:"Jour",clair:1,barre:"#2458a0",ink:"#141a2b",rgb:"20,26,43",bg:"#ffffff",pan:"#e3e9f3",haut:"#86bdf4",bas:"#eef7ff"},
soir:{nom:"Soir",clair:0,barre:"#382e58",ink:"#fbf6ff",rgb:"251,246,255",bg:"#3a3159",haut:"#2c2560",bas:"#9c4d63"},
nuit:{nom:"Nuit",clair:0,barre:"#0c0c11",ink:"#f1eff4",rgb:"241,239,244",bg:"#15151b"}};
const CLE="terminusx-ambiance",suivi=[];let choix="auto",nom="";
try{const c=localStorage.getItem(CLE);if(c in T)choix=c}catch(e){}
const heure=(d=new Date())=>{const h=d.getHours();return h<6||h>=23?"nuit":h<10?"matin":h<18?"jour":"soir"};
function pose(){const n=choix=="auto"?heure():choix;if(n==nom)return;nom=n;const r=document.documentElement;r.dataset.th=n;r.toggleAttribute("data-clair",!!T[n].clair);document.querySelector("meta[name=theme-color]")?.setAttribute("content",T[n].barre);suivi.forEach(f=>f(n))}
pose();setInterval(pose,30000);document.addEventListener("visibilitychange",()=>document.hidden||pose());

/* couleurs : les figures sont écrites pour un fond sombre, on les traduit pour un fond clair */
const lit=h=>{h=h.slice(1);if(h.length==3)h=[...h].map(x=>x+x).join("");return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const lum=c=>c.map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
const ecrit=(c,a)=>a==null?`rgb(${c.map(Math.round).join(",")})`:`rgba(${c.map(Math.round).join(",")},${a})`;
// fonce une couleur vive jusqu'à ce qu'elle se lise sur du blanc (et le blanc sur elle)
function fonce(c){const M=Math.max(...c)/255,m=Math.min(...c)/255,d=M-m;let l=(M+m)/2;if(!d){while(lum([l*255,l*255,l*255])>.165)l-=.01;return[l*255,l*255,l*255]}const s=Math.min(.92,d/(1-Math.abs(2*l-1))),[r,g,b]=c.map(x=>x/255),h=M==r?((g-b)/d+6)%6:M==g?(b-r)/d+2:(r-g)/d+4,f=l=>[0,8,4].map(n=>{const k=(n+h*2)%12;return 255*(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))});let k=f(l);while(lum(k)>.165&&l>0)k=f(l-=.01);return k}
// l'orange des leçons doit rester orange (les textes disent « en orange »), pas virer au rouge
const FIXE={"#ff8f6b":"#c2500a"};
const memo={};
function traduit(v){if(typeof v!="string")return v;const cle=nom+v;if(cle in memo)return memo[cle];if(v in FIXE)return FIXE[v];const t=T[nom];let c,a=null;
 if(/^#([\da-f]{3}|[\da-f]{6})$/i.test(v))c=lit(v);else{const m=v.match(/^rgba?\(([^)]*)\)$/);if(!m)return v;const p=m[1].split(",").map(Number);c=p.slice(0,3);if(p.length>3)a=p[3]}
 const L=lum(c),vif=Math.max(...c)-Math.min(...c);let r;
 if(L<.012)r=a==null?t.bg:v;else if(L<.035&&vif<30)r=t.pan;else if(vif<34&&L>.3)r=ecrit(t.rgb.split(",").map(x=>+x+(1-L)*110),a);else r=ecrit(fonce(c),a);
 if(Object.keys(memo).length>3000)for(const k in memo)delete memo[k];return memo[cle]=r}
// ces figures montrent de la vraie lumière ou une vraie scène : elles gardent leur fond sombre
const SCENE=new Set(["rvb","young","anneaux","points","contraste","maillard","pixels","lune","spots","cones","paire","filtre","objet","spectre","grain","uvvis","flamme","negat","fente","franges","lunette2","kepler","bilanT","panneau","chaleur3","chocs2","cata","echph","daniell"]);
const sombre=f=>!T[nom].clair||SCENE.has(f);
const P=typeof CanvasRenderingContext2D=="undefined"?null:CanvasRenderingContext2D.prototype,D=P&&Object.fromEntries(["fillStyle","strokeStyle"].map(k=>[k,Object.getOwnPropertyDescriptor(P,k)]));
// branche la traduction sur le dessin d'une figure ; x.garde : couleurs déjà prêtes pour l'ambiance
function branche(x){if(x.garde)return;x.garde=new Set();for(const k in D)Object.defineProperty(x,k,{get(){return D[k].get.call(this)},set(v){D[k].set.call(this,this.sombre||typeof v!="string"||this.garde.has(v)||this.doux&&v.startsWith(this.doux)?v:traduit(v))}})}
// thème d'une figure à partir des couleurs vives de la matière
function figure(x,f,h){branche(x);const s=x.sombre=sombre(f),t=T[s&&T[nom].clair?"nuit":nom],k=s?{hi:h.hi,rgb:h.rgb}:teinte(h),o={...h,...k,ink:t.ink,bg:t.bg,soft:`rgba(${t.rgb},${s?.36:.5})`,dim:`rgba(${t.rgb},${s?.3:.4})`,faint:`rgba(${t.rgb},${s?.09:.12})`};if(!s){x.garde=new Set([o.hi,o.ink,o.bg,o.soft,o.dim,o.faint]);x.doux=`rgba(${o.rgb},`}return o}
// couleur vive d'une matière ou d'un thème, lisible dans l'ambiance du moment
function teinte(h){if(!T[nom].clair||!h.hi)return{hi:h.hi,rgb:h.rgb};const c=fonce(lit(h.hi)).map(Math.round);return{hi:ecrit(c),rgb:c.join(",")}}
return{T,heure,figure,teinte,traduit,sombre,suivre:f=>suivi.push(f),get nom(){return nom},get clair(){return!!T[nom].clair},get ciel(){return T[nom]},get choix(){return choix},set choix(c){choix=c in T?c:"auto";try{localStorage.setItem(CLE,choix)}catch(e){}pose()}}
})();
