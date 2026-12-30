// NexsTel : moteur de jeux pour téléphone. Écrit à la main, l'IA s'en sert sans le modifier.
// Il gère l'accueil, les niveaux, l'argent, la boutique, la fin et les étoiles.
function NexsTel(ctx,opt){
const L=360,H=Math.max(520,Math.min(800,opt.H||640)),TAU=Math.PI*2,POLICE='Nexs,"Trebuchet MS",system-ui,sans-serif'
const THEMES={Cartoon:['#7fd3ff','#d8f6ff','#ff7a59','#2b2140','prairie'],Nature:['#8fd694','#e9f7c9','#ff9f1c','#2b2140','foret'],Volcan:['#3a1220','#a83a24','#ff9f2e','#fff1e0','volcan'],Glace:['#5aa9e6','#e8f7ff','#4a8fe8','#2b2140','neige'],Neon:['#150f33','#40206e','#19c9b0','#f4eeff','nuit'],Sombre:['#0d1014','#2a2f2b','#c98a3f','#eceadf','grotte']}
const pal=THEMES[opt.theme]||THEMES.Cartoon,A=NexsArt(ctx,()=>horloge,POLICE),B=NexsSombre(ctx,()=>horloge),SERIF='ui-serif,Georgia,"Times New Roman",serif',SANS='system-ui,-apple-system,"Segoe UI",sans-serif'
const mignon={bouton:A.bouton,panneau:A.panneau,lettres:A.lettres,boite:A.boite},adulte=()=>jeu?.style==='ambiance'
// Style ambiance : mêmes fonctions, dessin sobre.
const plat=(x,y,w,h,r,c,t)=>{r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();if(c){ctx.fillStyle=c;ctx.fill()}if(t){ctx.strokeStyle=t;ctx.lineWidth=1;ctx.stroke()}}
A.lettres=(t,x,y,taille,c='#fff',ou='center',max=0,trait)=>{if(!adulte())return mignon.lettres(t,x,y,taille,c,ou,max,trait);let s=taille;ctx.font='600 '+s+'px '+SERIF;const w=ctx.measureText(String(t))?.width;if(max&&w>max){s*=max/w;ctx.font='600 '+s+'px '+SERIF}ctx.textAlign=ou;ctx.textBaseline='middle';ctx.fillStyle='#000000b0';ctx.fillText(String(t),x,y+2);ctx.fillStyle=c;ctx.fillText(String(t),x,y)}
A.panneau=(x,y,w,h,c,r)=>adulte()?plat(x,y,w,h,8,'#0c0f17eb','#ffffff2b'):mignon.panneau(x,y,w,h,c,r)
A.bouton=(t,x,y,w,h,c,bas,icone)=>{if(!adulte())return mignon.bouton(t,x,y,w,h,c,bas,icone);plat(x,y,w,h,7,B.mix(c,'#10131c',bas?.2:.38)+'f2','#ffffff40');const m=couper(t,w-26,16).slice(0,2);m.forEach((v,i)=>{ctx.fillStyle='#f3efe6';ctx.font='600 '+(m.length>1?14.5:16)+'px '+SANS;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(v,x+w/2,y+h/2+(i-(m.length-1)/2)*18)})}
function couper(t,max,taille){ctx.font='500 '+taille+'px '+SANS;const o=[];let l='';for(const w of String(t).replace(/ ([!?:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').split(' ')){const e=l?l+' '+w:w;if(l&&ctx.measureText(e)?.width>max){o.push(l);l=w}else l=e}if(l)o.push(l);return o}
let jeu=null,etat='accueil',attente=0,zones=[],eclats=[],gains=[],secousse=0,scoreVu=0,pulse=0,finTxt='',finOk=false,neuf=false,horloge=0,gagne=0,etoiles=0,msgAchat='',page=0,decors=0,solJeu=0
const j={L,H,t:0,score:0,record:Number(opt.lire('record',0))||0,hud:{},accent:pal[2],encre:pal[3],theme:opt.theme||'Cartoon',niveau:0,n:{},argent:Number(opt.lire('argent',0))||0}
const n=(v,d=0)=>Number.isFinite(v)?v:d,lus=new Set()
const NIV=()=>Array.isArray(jeu?.niveaux)?jeu.niveaux:[],BOU=()=>Array.isArray(jeu?.boutique)?jeu.boutique:[]
const ouvert=()=>Math.min(Math.max(0,NIV().length-1),Number(opt.lire('ouvert',0))||0)
const possede=id=>Number(opt.lire('a_'+id,0))||0
const prix=a=>{const k=possede(a.id);return Array.isArray(a.prix)?a.prix[k]:k<(a.max||5)?Math.round(a.prix*Math.pow(1.7,k)/5)*5:undefined}
j.niv=id=>{lus.add(id);return possede(id)}
j.gagne=(v,x,y)=>{v=Math.max(0,Math.round(n(v)));if(!v)return;j.argent+=v;gagne+=v;opt.garder('argent',j.argent);if(x!==undefined)j.gain('+'+v,x,y,'#ffcf3f')}
j.hasard=(a,b)=>a+opt.alea()*(b-a)
j.choix=l=>l[Math.floor(opt.alea()*l.length)]
j.distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
j.touche=(a,b)=>j.distance(a,b)<(a.r||0)+(b.r||0)
j.borne=(v,a,b)=>Math.max(a,Math.min(b,v))
j.court=v=>{v=n(Number(v));const s=v<0?'-':'';v=Math.abs(v);const u=['','K','M','B','T'];let i=0;while(v>=1000&&i<4){v/=1000;i++}return s+(i?String(Math.floor(v*100)/100):String(Math.floor(v)))+u[i]}
j.rond=(x,y,r,c)=>{ctx.fillStyle=c||pal[2];ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,TAU);ctx.fill()}
j.rect=(x,y,w,h,c,coin=0)=>{w=Math.max(0,w);h=Math.max(0,h);ctx.fillStyle=c||pal[2];const r=Math.max(0,Math.min(coin,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill()}
j.boite=(x,y,w,h,c,coin=10)=>A.boite(x,y,w,h,coin,c||pal[2])
j.ligne=(x1,y1,x2,y2,c,e=4)=>{ctx.strokeStyle=c||pal[3];ctx.lineWidth=e;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
j.texte=(t,x,y,taille=20,c,ou='center')=>{if(adulte()&&(!c||c===A.ENCRE||c==='#6b6180'))c=c==='#6b6180'?'#b9bfcc':'#f3efe6';ctx.fillStyle=c||pal[3];ctx.font='600 '+taille+'px '+(adulte()?SANS:POLICE);ctx.textAlign=ou;ctx.textBaseline='middle';ctx.fillText(String(t),x,y)}
j.titre=(t,x,y,taille=30,c='#fff',max=0)=>A.lettres(t,x,y,taille,c,'center',max)
j.barre=(x,y,w,h,p,c)=>{A.boite(x,y,w,h,h/2,'#fff');const q=j.borne(n(p),0,1);if(q>.03)j.rect(x+2,y+2,Math.max(h-4,(w-4)*q),h-4,c||pal[2],(h-4)/2)}
j.heros=(type,x,y,taille,o)=>{if(!A.TYPES.includes(type))throw Error('Personnage inconnu : '+type+'. Choix : '+A.TYPES.join(', '));A.heros(type,x,y,taille,o)}
j.objet=(nom,x,y,taille,c)=>{if(!A.LISTE.includes(nom))throw Error('Objet inconnu : '+nom+'. Choix : '+A.LISTE.join(', '));A.objet(nom,x,y,taille,c)}
j.decor=(nom,sol)=>{if(B.LIEUX.includes(nom)&&(adulte()||!A.DECORS.includes(nom)))return j.lieu(nom,jeu?.meteo);if(!A.DECORS.includes(nom))throw Error('Décor inconnu : '+nom+'. Choix : '+A.DECORS.concat(B.LIEUX).join(', '));if(!opt.rapide||decors++<2)A.decor(nom,L,H,sol)}
j.lieu=(nom,meteo)=>{if(!B.LIEUX.includes(nom))throw Error('Lieu inconnu : '+nom+'. Choix : '+B.LIEUX.join(', '));if(!opt.rapide||decors++<2)B.lieu(nom,L,H,{meteo})}
j.portrait=(x,y,taille,o)=>B.portrait(x,y,taille,o);j.lueur=(x,y,r,c,f)=>B.halo(x,y,r,c||'#ffb066',f)
j.couper=couper;j.voile=f=>{ctx.fillStyle='rgba(6,7,12,'+j.borne(n(f),0,1)+')';ctx.fillRect(-20,-20,L+40,H+40)}
j.fonce=(x,y,h)=>{const g=ctx.createLinearGradient(0,y,0,y+h*.5);g.addColorStop(0,'#06070c00');g.addColorStop(1,'#06070ce6');ctx.fillStyle=g;ctx.fillRect(-20,y,L+40,h+20)}
j.cadre=(x,y,w,h)=>plat(x,y,w,h,8,'#0c0f17e6','#ffffff26');j.nom=(t,x,y,c)=>{ctx.fillStyle=c||'#ffb873';ctx.font='600 17px '+SERIF;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(String(t),x,y)}
j.phrase=(t,x,y,recit,c,s=17)=>{ctx.fillStyle=c||(recit?'#b9bfcc':'#f3efe6');ctx.font=(recit?'italic ':'')+'500 '+s+'px '+SANS;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
j.suite=(x,y)=>{const d=Math.sin(horloge*5)*2.5;ctx.fillStyle='#ffb873';ctx.beginPath();ctx.moveTo(x-6,y-4+d);ctx.lineTo(x+6,y-4+d);ctx.lineTo(x,y+5+d);ctx.fill()}
j.panneau=(x,y,w,h,c)=>A.panneau(x,y,w,h,c)
j.bulle=(t,x,y,max)=>A.bulle(t,x,y,max)
// Anciennes fonctions, gardées pour les jeux déjà faits.
j.perso=(x,y,r,c,humeur='content',ecrase=0)=>A.heros('blob',x,y+r,r*2.1,{couleur:c||pal[2],humeur,ecrase})
j.piece=(x,y,r=12)=>A.objet('piece',x,y,r*2)
j.etoile=(x,y,r=14,c)=>A.objet('etoile',x,y,r*2.1,c)
j.eclats=(x,y,c,nb=12)=>{for(let i=0;i<Math.min(40,nb)&&eclats.length<160;i++){const a=opt.alea()*TAU,v=60+opt.alea()*190;eclats.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,r:3+opt.alea()*4,c:c||pal[2],v:.7})}}
j.gain=(t,x=L/2,y=H/2,c)=>{if(gains.length<20)gains.push({t:String(t),x,y,c:c||'#fff',v:.95})}
j.secousse=(f=6)=>{secousse=Math.max(secousse,Math.min(16,n(f)))}
j.son=nom=>opt.son(nom);j.vibre=ms=>opt.vibre(Math.min(80,n(ms,20)))
j.lire=(k,d)=>opt.lire('p_'+k,d);j.garder=(k,v)=>opt.garder('p_'+k,v)
// À appeler dans dessine. Sur un bouton gris, l'appui ne fait rien.
j.bouton=(t,x,y,w,h,action,actif=true,c,icone)=>{const b={x,y,w,h,action,actif,cle:t+x+'/'+y},bas=zones.appui===b.cle&&zones.quand>horloge-.12;A.bouton(t,x,y,w,h,actif?c||pal[2]:'#a9adbb',bas,icone);zones.push(b)}
j.fin=(ok,t,nbEtoiles)=>{if(etat!=='jeu')return;etat='fin';attente=.6;finOk=!!ok;finTxt=String(t||'');etoiles=finOk?j.borne(Math.round(n(nbEtoiles,1)),1,3):0;neuf=n(j.score)>j.record;if(neuf){j.record=j.score;opt.garder('record',j.record)}
 if(finOk&&NIV().length){if(etoiles>(Number(opt.lire('e_'+j.niveau,0))||0))opt.garder('e_'+j.niveau,etoiles);if(j.niveau>=ouvert()&&j.niveau<NIV().length-1)opt.garder('ouvert',j.niveau+1)}
 j.son(ok?'rare':'mal');if(!ok)j.secousse(10);j.eclats(L/2,H*.35,'#ffcf3f',ok||neuf?40:0);opt.fin(j.score,finOk,jeu.recit?finTxt:'')}
function lancer(i=j.niveau){j.niveau=j.borne(Math.floor(n(i)),0,Math.max(0,NIV().length-1));j.n=NIV()[j.niveau]||{};j.t=0;j.score=0;scoreVu=0;gagne=0;j.hud={};eclats=[];gains=[];secousse=0;etat='jeu';jeu.debut?.(j)}
function acheter(a){const p=prix(a);if(p===undefined||j.argent<p)return;j.argent-=p;opt.garder('argent',j.argent);opt.garder('a_'+a.id,possede(a.id)+1);j.son('rare');j.vibre(25);j.eclats(L-70,150,'#ffcf3f',16);msgAchat=a.nom+' amélioré !'}
function appel(nom,x,y){
 const z=nom==='appuie'?[...zones].reverse().find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h):null
 if(z){zones.appui=z.cle;zones.quand=horloge;if(z.actif){j.son('pop');z.action?.()}else j.son('mal');return}
 if(etat==='jeu')jeu[nom]?.(j,x,y)
}
function pas(dt){
 horloge+=dt;if(etat==='jeu'||!NIV().length&&etat!=='fin')j.t+=dt;attente-=dt;secousse=Math.max(0,secousse-dt*40);pulse=Math.max(0,pulse-dt*5)
 for(const e of eclats){e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=420*dt;e.v-=dt}eclats=eclats.filter(e=>e.v>0)
 for(const g of gains){g.y-=55*dt;g.v-=dt}gains=gains.filter(g=>g.v>0)
 if(etat==='jeu')jeu.maj?.(j,dt)
 if(j.score!==scoreVu){if(Math.abs(j.score-scoreVu)<1)scoreVu=j.score;else{scoreVu+=(j.score-scoreVu)*Math.min(1,dt*14)}pulse=1}
}
const pastille=(x,y,w,h)=>adulte()?plat(x,y,w,h,7,'#0c0f17d9','#ffffff33'):A.boite(x,y,w,h,h/2,'#fff8ea')
const bourse=(x,y)=>{pastille(x,y,92,30);A.objet('piece',x+16,y+15,24);j.texte(j.court(j.argent),x+56,y+16,16,A.ENCRE)}
const fond=()=>jeu.recit?j.lieu(jeu.lieu||'rue',jeu.meteo):j.decor(NIV()[j.niveau]?.decor||jeu.decor||pal[4],solJeu&&(etat==='jeu'||etat==='fin')?H*solJeu:undefined)
function rangEtoiles(x,y,t,nb,quand=9){for(let i=0;i<3;i++){const q=j.borne((quand-i*.28)*4,0,1),k=i<nb?q:1;A.objet('etoile',x+(i-1)*t*1.08,y-(i===1?t*.16:0),t*(i<nb?.4+.6*k+Math.sin(k*Math.PI)*.35:1),i<nb&&q>.02?'#ffcf3f':'#b9b4c9')}}
function image(){
 const a=zones.appui,q=zones.quand;zones=[];zones.appui=a;zones.quand=q
 ctx.save();if(secousse&&!opt.calme)ctx.translate((opt.alea()-.5)*secousse,(opt.alea()-.5)*secousse)
 if(etat==='jeu'||etat==='fin'&&!jeu.recit){if(!jeu.decor&&!NIV().length){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fillRect(-20,-20,L+40,H+40)}else fond();jeu.dessine?.(j)}else fond()
 if(etat!=='fin')effets();ctx.restore()
 if(etat==='jeu'&&!jeu.recit)tableau();if(etat==='accueil')accueil();if(etat==='boutique')boutique()
 if(etat==='fin'){fin();effets()}
}
function effets(){for(const e of eclats){ctx.globalAlpha=Math.min(1,e.v*2);j.rond(e.x,e.y,e.r,e.c)}for(const e of gains){ctx.globalAlpha=Math.min(1,e.v*2.4);A.lettres(e.t,e.x,e.y,25,e.c)}ctx.globalAlpha=1}
function tableau(){A.lettres(j.court(Math.round(scoreVu)),L/2,34,32+pulse*7);const l=Object.entries(j.hud||{}).slice(0,3);l.forEach(([k,v],i)=>{const t=k+' '+(typeof v==='number'?j.court(v):v),w=j.borne(t.length*8.2+22,64,112),x=i===1?L-w-8:8,y=i===2?46:12;pastille(x,y,w,28);j.texte(t,x+w/2,y+15,14,A.ENCRE)})}
function recitAccueil(){
 j.fonce(0,H*.35,H*.7);const m=couper(jeu.titre||'Jeu',250,30).slice(0,3);m.forEach((v,i)=>A.lettres(v,L/2,H*.2+i*48,46,'#f6efe2','center',318));lignes(jeu.regle,H*.62,'#d5d3cf',16,34,3)
 const r=jeu.reprend(j),f=jeu.trouvees(j);j.bouton(r?'Continuer':'Commencer',L/2-110,H*.76,220,56,()=>lancer());if(r)j.bouton('Recommencer',L/2-110,H*.76+66,220,48,()=>{jeu.efface(j);lancer()},true,'#2b3448');else if(f)j.texte('Fins trouvées : '+f+' sur '+jeu.fins,L/2,H*.76+82,15,'#b9bfcc')
}
function recitFin(){
 j.voile(.72);const m=couper(finTxt,230,26).slice(0,4);j.texte(finOk?'Fin':'Mauvaise fin',L/2,H*.24,16,finOk?'#ffb873':'#e87a6a');m.forEach((v,i)=>A.lettres(v,L/2,H*.31+i*40,34,'#f6efe2','center',318));j.texte('Fins trouvées : '+jeu.trouvees(j)+' sur '+jeu.fins,L/2,H*.31+m.length*40+22,16,'#b9bfcc')
 if(attente<=0){j.bouton('Rejouer l’histoire',L/2-110,H*.7,220,56,()=>lancer());j.bouton('Accueil',L/2-110,H*.7+66,220,48,()=>{etat='accueil'},true,'#2b3448')}
}
function accueil(){
 if(jeu.recit)return recitAccueil()
 const N=NIV(),t=jeu.titre||'Jeu';A.lettres(t,L/2,H*.15,46,'#fff','center',320)
 if(jeu.accueil)jeu.accueil(j);else if(!adulte())A.heros('blob',L/2,H*.5,110,{couleur:pal[2],humeur:'joie'})
 if(!N.length){lignes(jeu.regle||'',H*.62,'#fff');if(j.record)A.lettres('Record : '+j.court(j.record),L/2,H*.74,17);j.bouton('Jouer',L/2-90,H*.8,180,60,()=>lancer());return}
 const v=N[j.niveau]||{},y=H*.575,bloque=j.niveau>ouvert();bourse(L-102,12);A.panneau(24,y,L-48,118);A.lettres('Niveau '+(j.niveau+1),L/2,y+24,22,'#ffcf3f');j.texte(v.nom||'',L/2,y+48,18,A.ENCRE);lignes(v.but||jeu.regle||'',y+70,A.ENCRE,15,36,2)
 if(bloque)A.objet('cadenas',L/2,y+110,34);else rangEtoiles(L/2,y+114,26,Number(opt.lire('e_'+j.niveau,0))||0)
 if(j.niveau>0)j.bouton('‹',6,y+36,40,48,()=>{j.niveau--});if(j.niveau<N.length-1)j.bouton('›',L-46,y+36,40,48,()=>{j.niveau++})
 const yb=Math.min(H-74,y+146);if(BOU().length){j.bouton('Jouer',24,yb,186,60,()=>lancer(),!bloque,pal[2]);const peut=BOU().some(a=>prix(a)<=j.argent);j.bouton('Boutique',220,yb,116,60,()=>{etat='boutique';msgAchat='';page=0},true,'#4a8fe8');if(peut)A.boite(326,yb-8,18,18,9,'#e8434f')}else j.bouton('Jouer',L/2-90,yb,180,60,()=>lancer(),!bloque)
}
function boutique(){
 const B=BOU(),par=Math.max(1,Math.floor((H-190)/94)),pages=Math.ceil(B.length/par);A.lettres('Boutique',L/2,44,34);bourse(L/2-46,72)
 B.slice(page*par,page*par+par).forEach((a,i)=>{const y=116+i*94,p=prix(a),k=possede(a.id);A.panneau(14,y,L-28,82);(adulte()?plat(24,y+13,56,56,7,'#262c3b','#ffffff26'):A.boite(24,y+13,56,56,14,'#ffe3b8'));A.objet(A.LISTE.includes(a.icone)?a.icone:'etoile',52,y+41,42);j.texte(a.nom||'',90,y+20,17,A.ENCRE,'left');lignesG(a.detail||'',90,y+40,13.5,'#6b6180',22);j.texte('Niv. '+k,90,y+70,13,'#c2661f','left');if(p===undefined){A.boite(L-112,y+20,86,42,14,'#58b04c');j.texte('Max',L-69,y+42,17,'#fff')}else j.bouton(j.court(p),L-116,y+18,92,44,()=>acheter(a),j.argent>=p,'#ff9f2e','piece')})
 if(msgAchat)A.lettres(msgAchat,L/2,H-84,16,'#ffe489');if(pages>1)j.bouton('›',L-62,H-64,50,50,()=>{page=(page+1)%pages});j.bouton('Retour',L/2-80,H-64,160,52,()=>{etat='accueil'},true,'#4a8fe8')
}
function fin(){
 if(jeu.recit)return recitFin()
 ctx.fillStyle='#1b1440a8';ctx.fillRect(-20,-20,L+40,H+40);const N=NIV().length,y=H*.14,h=N?318:290,vu=.6-attente;A.panneau(26,y,L-52,h);A.lettres(finOk?'Gagné !':'Raté',L/2,y+36,40,finOk?'#ffcf3f':'#ff8a7a')
 if(N&&finOk)rangEtoiles(L/2,y+98,50,etoiles,vu);else if(adulte())A.lettres(finOk?'✓':'✕',L/2,y+100,46,finOk?'#ffb873':'#e87a6a');else A.heros(jeu.heros&&A.TYPES.includes(jeu.heros)?jeu.heros:'blob',L/2,y+136,74,{humeur:finOk?'joie':'triste',couleur:jeu.heros?undefined:pal[2]})
 lignes(finTxt,y+156,A.ENCRE,16,30,2);A.lettres(j.court(Math.round(j.score)),L/2,y+218,44);j.texte(neuf?'Nouveau record !':'Record : '+j.court(j.record),L/2,y+250,15,neuf?'#c2661f':'#6b6180')
 if(N&&gagne){A.objet('piece',L/2-34,y+284,30);A.lettres('+'+j.court(gagne),L/2+16,y+285,24,'#ffcf3f')}
 if(attente>0)return;const yb=y+h+18
 if(!N){j.bouton('Rejouer',L/2-90,yb,180,60,()=>lancer());return}
 const suite=finOk&&j.niveau<N-1;j.bouton(suite?'Niveau suivant':'Rejouer',26,yb,L-52,60,()=>lancer(j.niveau+(suite?1:0)));if(BOU().length)j.bouton('Boutique',26,yb+72,(L-62)/2,52,()=>{etat='boutique';msgAchat='';page=0},true,'#4a8fe8');j.bouton('Accueil',BOU().length?L/2+5:L/2-75,yb+72,BOU().length?(L-62)/2:150,52,()=>{etat='accueil'},true,'#8c7bb0')
}
function coupe(t,max){const o=[];let l='';for(const w of String(t).replace(/ ([!?:;»])/g,'\u00a0$1').split(' ')){if((l+' '+w).length>max){o.push(l);l=w}else l=l?l+' '+w:w}o.push(l);return o.filter(Boolean)}
function lignes(t,y,c,taille=17,max=32,nb=4){coupe(t,max).slice(0,nb).forEach((v,i)=>c==='#fff'?A.lettres(v,L/2,y+i*(taille+6),taille):j.texte(v,L/2,y+i*(taille+4),taille,c))}
function lignesG(t,x,y,taille,c,max){coupe(t,max).slice(0,2).forEach((v,i)=>j.texte(v,x,y+i*(taille+1.5),taille,c,'left'))}
return {j,L,H,charger(x){if(x?.histoire)x=NexsRecit(x);if(!x||typeof x!=='object'||typeof x.maj!=='function'||typeof x.dessine!=='function')throw Error('Il manque const jeu avec maj et dessine.');jeu=x;solJeu=x.sol>.2&&x.sol<=1?x.sol:0;const N=NIV(),B=BOU();if(N.length&&N.some(v=>!v||typeof v.nom!=='string'))throw Error('Chaque niveau doit avoir un nom.');for(const a of B)if(!a||!/^\w+$/.test(a.id||'')||!a.nom||!(Array.isArray(a.prix)?a.prix.length&&a.prix.every(v=>v>0):a.prix>0))throw Error('Boutique : chaque amélioration a besoin de id, nom et prix.');j.niveau=ouvert();j.n=N[j.niveau]||{}},
 lancer,pas,image,appel,etat:()=>etat,zones:()=>zones,montre(e){etat=e},gagne:()=>gagne,etoiles:()=>etoiles,meta:()=>({recit:jeu.recit?jeu.bilan():null,niveaux:NIV().length,boutique:BOU().length,inutiles:BOU().filter(a=>!lus.has(a.id)).map(a=>String(a.nom)).slice(0,6)}),tout(v){for(const a of BOU())opt.garder('a_'+a.id,Array.isArray(a.prix)?a.prix.length:a.max||5);opt.garder('ouvert',99);j.niveau=v}}
}
