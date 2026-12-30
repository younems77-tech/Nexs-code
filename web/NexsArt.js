// NexsArt : personnages, objets et décors dessinés à la main pour le moteur téléphone.
function NexsArt(ctx,temps,POLICE){
const TAU=Math.PI*2,ENCRE='#2b2140'
const rgb=c=>{c=String(c||'#ff7a59');if(c[0]!=='#')return [255,122,89];if(c.length<6)c='#'+[...c.slice(1,4)].map(v=>v+v).join('');return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)||0)}
const teinte=(c,k)=>{const v=rgb(c),q=k<0?0:255,a=Math.abs(k);return '#'+v.map(x=>Math.round(x+(q-x)*a).toString(16).padStart(2,'0')).join('')}
let ep=2.5
function peins(c,trait=true,h=0,y=0){if(c){if(h){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,teinte(c,.22));g.addColorStop(.55,c);g.addColorStop(1,teinte(c,-.16));ctx.fillStyle=g}else ctx.fillStyle=c;ctx.fill()}if(trait){ctx.strokeStyle=ENCRE;ctx.lineWidth=ep;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}}
const ell=(x,y,a,b,c,t=true,r=0)=>{ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,TAU);peins(c,t,c&&t?b*2:0,y-b)}
const poly=(p,c,t=true,h=0,y=0)=>{ctx.beginPath();p.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]));ctx.closePath();peins(c,t,h,y)}
const boite=(x,y,w,h,r,c,t=true)=>{r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();peins(c,t,c?h:0,y)}
const courbe=(p,c,e=ep)=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);if(p.length===6)ctx.quadraticCurveTo(p[2],p[3],p[4],p[5]);else ctx.lineTo(p[2],p[3]);ctx.strokeStyle=c||ENCRE;ctx.lineWidth=e;ctx.lineCap='round';ctx.stroke()}
const ombre=(x,y,w)=>{ctx.fillStyle='#1b144026';ctx.beginPath();ctx.ellipse(x,y,w,w*.24,0,0,TAU);ctx.fill()}
const reflet=(x,y,a,b,r=-.5)=>{ctx.fillStyle='#ffffff8c';ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,TAU);ctx.fill()}
// Visage commun : yeux qui clignent, joues, bouche selon l'humeur.
function visage(x,y,s,h,cle=0,ecart=.38){
 const cil=((temps()+cle*.7)%3.4)<.13||h==='dort'
 for(const k of [-1,1]){const X=x+k*s*ecart
  if(cil)courbe([X-s*.13,y,X,y+s*.09,X+s*.13,y],ENCRE,s*.075)
  else if(h==='joie')courbe([X-s*.14,y+s*.05,X,y-s*.16,X+s*.14,y+s*.05],ENCRE,s*.08)
  else{const g=h==='peur'?1.22:1;ctx.fillStyle=ENCRE;ctx.beginPath();ctx.ellipse(X,y,s*.125*g,s*.18*g,0,0,TAU);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X-s*.035,y-s*.07,s*.055,0,TAU);ctx.fill()}
  if(h==='colere')courbe([X-k*s*.18,y-s*.19,X+k*s*.18,y-s*.33],ENCRE,s*.085)
  if(h==='triste')courbe([X-k*s*.16,y-s*.33,X+k*s*.16,y-s*.23],ENCRE,s*.065)
  ctx.fillStyle='#ff6b8a66';ctx.beginPath();ctx.ellipse(x+k*s*(ecart+.24),y+s*.24,s*.13,s*.08,0,0,TAU);ctx.fill()}
 const b=y+s*.3
 if(h==='peur'){ctx.fillStyle='#7a2844';ctx.beginPath();ctx.ellipse(x,b+s*.05,s*.09,s*.12,0,0,TAU);ctx.fill()}
 else if(h==='triste'||h==='colere')courbe([x-s*.14,b+s*.1,x,b-s*.03,x+s*.14,b+s*.1],ENCRE,s*.075)
 else if(h==='joie'){ctx.beginPath();ctx.moveTo(x-s*.2,b-s*.04);ctx.quadraticCurveTo(x,b+s*.36,x+s*.2,b-s*.04);ctx.closePath();ctx.fillStyle='#a8324f';ctx.fill();ctx.strokeStyle=ENCRE;ctx.lineWidth=s*.06;ctx.stroke()}
 else courbe([x-s*.13,b,x,b+s*.12,x+s*.13,b],ENCRE,s*.075)
}
function chapeau(n,x,y,s,c){
 if(n==='couronne')poly([[x-s*.5,y],[x-s*.55,y-s*.55],[x-s*.22,y-s*.25],[x,y-s*.65],[x+s*.22,y-s*.25],[x+s*.55,y-s*.55],[x+s*.5,y]],'#ffcf3f',true,s*.6,y-s*.6)
 else if(n==='paille'){ell(x,y,s*1.08,s*.24,'#f3cf74');ctx.beginPath();ctx.ellipse(x,y-s*.05,s*.62,s*.5,0,Math.PI,TAU);ctx.closePath();peins('#f7dc8c',true,s*.5,y-s*.5);boite(x-s*.6,y-s*.2,s*1.2,s*.15,s*.04,'#e4574c')}
 else if(n==='casquette'){ctx.beginPath();ctx.ellipse(x,y,s*.8,s*.62,0,Math.PI,TAU);ctx.closePath();peins(c||'#3f7de0',true,s*.6,y-s*.6);boite(x+s*.1,y-s*.1,s*1.02,s*.18,s*.09,teinte(c||'#3f7de0',-.2))}
 else if(n==='toque'){boite(x-s*.5,y-s*.42,s,s*.45,s*.06,'#fff');ell(x-s*.36,y-s*.56,s*.36,s*.3,'#fff');ell(x+s*.36,y-s*.56,s*.36,s*.3,'#fff');ell(x,y-s*.7,s*.4,s*.34,'#fff')}
 else if(n==='bonnet'){ctx.beginPath();ctx.ellipse(x,y,s*.8,s*.72,0,Math.PI,TAU);ctx.closePath();peins(c||'#e4574c',true,s*.7,y-s*.7);boite(x-s*.86,y-s*.14,s*1.72,s*.27,s*.13,'#fff');ell(x,y-s*.78,s*.2,s*.2,'#fff')}
 else if(n==='casque'){ctx.beginPath();ctx.ellipse(x,y,s*.86,s*.76,0,Math.PI,TAU);ctx.closePath();peins(c||'#ffb52e',true,s*.7,y-s*.7);boite(x-s,y-s*.12,s*2,s*.2,s*.1,c||'#ffb52e');boite(x-s*.12,y-s*.78,s*.24,s*.66,s*.08,teinte(c||'#ffb52e',.3))}
 else if(n==='sorcier'){poly([[x-s*.66,y],[x+s*.1,y-s*1.4],[x+s*.66,y]],c||'#6a4bc4',true,s*1.3,y-s*1.3);ell(x,y,s*1.02,s*.2,c||'#6a4bc4')}
}
// type : humain, blob, robot, chat, lapin, ours, renard, poulet, fantome, monstre. (x,y) = les pieds.
function heros(type,x,y,t=70,o={}){
 const c=o.couleur,h=o.humeur||'content',m=o.marche||0,pas=Math.sin(m),cle=(o.cle||0)+x*.01,rebond=m?Math.abs(Math.sin(m))*t*.035:Math.sin(temps()*2.2+cle*5)*t*.012,ec=Math.max(-.5,Math.min(.8,o.ecrase||0))
 ep=Math.max(1.6,t*.034);ombre(x,y,t*.32);ctx.save();ctx.translate(x,y);ctx.scale((o.sens<0?-1:1)*(1+ec*.3),1-ec*.3);ctx.rotate(o.penche||0);x=0;y=-rebond
 if(type==='humain'){
  const co=c||'#3f8fe0',peau=o.peau||'#f6c9a0',chv=o.cheveux||'#5b3a29',bas=o.bas||'#3b4a78',hy=y-t*.66,R=t*.265
  for(const k of [-1,1]){const d=k*pas*t*.085;boite(k*t*.085-t*.06+d*.5,y-t*.2,t*.12,t*.2+Math.min(0,d*.4),t*.05,bas);ell(k*t*.09+d+t*.015,y-t*.018+Math.min(0,k*pas)*t*.03,t*.082,t*.044,'#4a3226')}
  for(const k of [-1,1]){ctx.save();ctx.translate(k*t*.165,y-t*.37);ctx.rotate(o.bras==='haut'?k*-2.5:o.bras==='avant'?-1.25:k*-.28-k*pas*.6);boite(-t*.045,0,t*.09,t*.17,t*.045,co);ell(0,t*.185,t*.05,t*.05,peau);ctx.restore()}
  boite(-t*.165,y-t*.42,t*.33,t*.27,t*.09,co);if(o.tablier){boite(-t*.11,y-t*.36,t*.22,t*.22,t*.04,'#fff');}
  if(o.long){ell(0,hy+t*.05,R*1.12,R*1.16,chv)}
  ell(-R*.98,hy+R*.14,R*.2,R*.24,peau);ell(R*.98,hy+R*.14,R*.2,R*.24,peau);ell(0,hy,R,R*.95,peau)
  ctx.beginPath();ctx.moveTo(-R*1.02,hy-R*.02);ctx.bezierCurveTo(-R*1.2,-R*1.35+hy,R*1.2,-R*1.35+hy,R*1.02,hy-R*.02);ctx.quadraticCurveTo(R*.7,hy-R*.5,R*.2,hy-R*.42);ctx.quadraticCurveTo(-R*.35,hy-R*.66,-R*.62,hy-R*.28);ctx.closePath();peins(chv,true,R,hy-R)
  visage(0,hy+R*.2,R*.98,h,cle);if(o.chapeau)chapeau(o.chapeau,0,hy-R*.44,R*.98,o.couleurChapeau)
 }else if(type==='robot'){
  const co=c||'#58b7d6',hy=y-t*.62
  for(const k of [-1,1]){boite(k*t*.12-t*.055+k*pas*t*.03,y-t*.17,t*.11,t*.16,t*.03,'#6d7690');boite(k*t*.12-t*.08+k*pas*t*.03,y-t*.05,t*.16,t*.055,t*.025,'#454d66');courbe([k*t*.2,y-t*.34,k*t*.33,y-t*.28+pas*k*t*.04,k*t*.29,y-t*.15],'#6d7690',t*.055);ell(k*t*.29,y-t*.15,t*.05,t*.05,co)}
  boite(-t*.2,y-t*.42,t*.4,t*.29,t*.07,co);boite(-t*.1,y-t*.35,t*.2,t*.12,t*.03,'#e9f7ff');ell(0,y-t*.29,t*.03+Math.sin(temps()*5)*t*.006,t*.03,'#ff6b6b',false)
  courbe([0,hy-t*.2,0,hy-t*.3],'#6d7690',t*.03);ell(0,hy-t*.32,t*.038,t*.038,'#ffcf3f');boite(-t*.26,hy-t*.2,t*.52,t*.37,t*.11,co);boite(-t*.2,hy-t*.13,t*.4,t*.23,t*.07,'#20304d');const e=h==='colere'?'#ff7a6b':'#7ff5e2'
  for(const k of [-1,1]){if(h==='joie'||h==='dort'||((temps()+cle)%3.4)<.13)courbe([k*t*.09-t*.035,hy-t*.01,k*t*.09,hy+(h==='joie'?-t*.05:t*.02),k*t*.09+t*.035,hy-t*.01],e,t*.026);else ell(k*t*.09,hy-t*.02,t*.032,t*.045,e,false)}
 }else if(type==='poulet'){
  const co=c||'#ffffff';for(const k of [-1,1])courbe([k*t*.09,y-t*.17,k*t*.09+pas*k*t*.06,y],'#f08a24',t*.045)
  poly([[-t*.26,y-t*.38],[-t*.44,y-t*.56],[-t*.38,y-t*.3]],teinte(co,-.1));ell(0,y-t*.38,t*.31,t*.28,co);ell(-t*.05,y-t*.34,t*.15,t*.1+pas*t*.02,teinte(co,-.08),true,.3)
  for(const q of [[-.05,.93],[.05,.97],[.15,.92]])ell(q[0]*t+t*.05,y-q[1]*t+t*.02,t*.055,t*.06,'#e8434f');ell(t*.1,y-t*.7,t*.2,t*.2,co);poly([[t*.26,y-t*.74],[t*.43,y-t*.67],[t*.26,y-t*.61]],'#ffb52e');ctx.save();ctx.translate(t*.1,0);visage(0,y-t*.73,t*.17,h==='content'?'':h,cle,.42);ctx.restore()
 }else if(['chat','lapin','ours','renard'].includes(type)){
  const co=c||{chat:'#f2a65a',lapin:'#f3e9e4',ours:'#a8744f',renard:'#ee7a3b'}[type],cl=type==='lapin'?'#ffc9d4':'#fff3e2',hy=y-t*(type==='lapin'?.52:.6),R=t*.28
  if(type==='chat'||type==='renard'){const a=Math.sin(temps()*3+cle)*t*.05;if(type==='renard'){ell(-t*.27,y-t*.27+a,t*.1,t*.21,co,true,-.6);ell(-t*.35,y-t*.41+a,t*.055,t*.085,'#fff',false,-.6)}else{courbe([-t*.14,y-t*.14,-t*.42,y-t*.12,-t*.34,y-t*.42+a],ENCRE,t*.1);courbe([-t*.14,y-t*.14,-t*.42,y-t*.12,-t*.34,y-t*.42+a],co,t*.05)}}
  for(const k of [-1,1]){ell(k*t*.11+k*pas*t*.04,y-t*.03,t*.09,t*.05,co)}
  ell(0,y-t*.21,t*.2,t*.19,co);ell(0,y-t*.18,t*.115,t*.12,cl,false)
  for(const k of [-1,1])ell(k*t*.19,y-t*.24+k*pas*t*.03,t*.05,t*.085,co,true,k*-.5)
  for(const k of [-1,1]){if(type==='lapin'){ell(k*R*.42,hy-R*1.45,R*.24,R*.72,co,true,k*.14);ell(k*R*.42,hy-R*1.4,R*.11,R*.48,cl,false,k*.14)}else if(type==='ours'){ell(k*R*.76,hy-R*.72,R*.32,R*.32,co);ell(k*R*.76,hy-R*.7,R*.15,R*.15,'#f2c9a4',false)}else{poly([[k*R*.94,hy-R*.12],[k*R*.86,hy-R*1.32],[k*R*.2,hy-R*.78]],co);poly([[k*R*.8,hy-R*.5],[k*R*.78,hy-R*1.02],[k*R*.42,hy-R*.76]],type==='renard'?ENCRE:'#ffb3bf',false)}}
  ell(0,hy,R*1.05,R*.92,co);if(type!=='lapin')ell(0,hy+R*.42,R*.5,R*.36,cl,false);visage(0,hy+R*.08,R*.96,h,cle,.44);ell(0,hy+R*.22,R*.1,R*.075,type==='lapin'?'#ff8fa5':ENCRE,false)
  if(o.tablier){boite(-t*.12,y-t*.32,t*.24,t*.2,t*.04,'#fff')}if(o.chapeau)chapeau(o.chapeau,0,hy-R*.62,R*.86,o.couleurChapeau)
 }else if(type==='fantome'){
  const co=c||'#eef3ff',f=Math.sin(temps()*2.4+cle)*t*.04,b=y-t*.08+f;ctx.beginPath();ctx.moveTo(-t*.29,b);ctx.lineTo(-t*.29,b-t*.42);ctx.bezierCurveTo(-t*.29,b-t*.94,t*.29,b-t*.94,t*.29,b-t*.42);ctx.lineTo(t*.29,b);for(let i=0;i<4;i++)ctx.quadraticCurveTo(t*(.29-.145*i-.036),b-t*.12,t*(.29-.145*(i+1)),b-(i<3?t*.015:0));ctx.closePath();ctx.globalAlpha*=.94;peins(co,true,t*.8,b-t*.8);visage(0,b-t*.46,t*.27,h,cle);for(const k of [-1,1])ell(k*t*.31,b-t*.27,t*.07,t*.055,co,true,k*.5)
 }else if(type==='monstre'){
  const co=c||'#7a5bd6',hy=y-t*.42;for(const k of [-1,1]){ell(k*t*.15+k*pas*t*.03,y-t*.035,t*.1,t*.055,co);poly([[k*t*.13,y-t*.72],[k*t*.3,y-t*.96],[k*t*.3,y-t*.62]],'#fff1cf');courbe([k*t*.3,y-t*.4,k*t*.45,y-t*.36+pas*k*t*.05,k*t*.42,y-t*.2],ENCRE,t*.12);courbe([k*t*.3,y-t*.4,k*t*.45,y-t*.36+pas*k*t*.05,k*t*.42,y-t*.2],co,t*.07)}
  boite(-t*.33,y-t*.8,t*.66,t*.76,t*.28,co);ell(0,y-t*.24,t*.19,t*.16,teinte(co,.38),false);for(const q of [[-.2,-.68],[.21,-.6],[.24,-.42]])ell(q[0]*t,y+q[1]*t,t*.035,t*.03,teinte(co,-.18),false)
  ell(0,hy-t*.14,t*.155,t*.155,'#fff');ell(Math.sin(temps())*t*.03,hy-t*.13,t*.07,t*.085,ENCRE,false);ell(-t*.02,hy-t*.16,t*.026,t*.026,'#fff',false);if(h==='colere')courbe([-t*.17,hy-t*.36,t*.0,hy-t*.27,t*.17,hy-t*.36],ENCRE,t*.045);ctx.beginPath();ctx.moveTo(-t*.15,hy+t*.07);ctx.quadraticCurveTo(0,hy+t*.21,t*.15,hy+t*.07);ctx.closePath();peins('#7a2844');for(const k of [-1,1])poly([[k*t*.09,hy+t*.085],[k*t*.06,hy+t*.14],[k*t*.03,hy+t*.095]],'#fff',false)
 }else{
  const co=c||'#ff7a59',a=t*.42;ctx.beginPath();ctx.moveTo(-a,y-t*.04);ctx.bezierCurveTo(-a*1.16,y-t*.62,-a*.62,y-t*.94,0,y-t*.94);ctx.bezierCurveTo(a*.62,y-t*.94,a*1.16,y-t*.62,a,y-t*.04);ctx.quadraticCurveTo(0,y+t*.05,-a,y-t*.04);ctx.closePath();peins(co,true,t*.94,y-t*.94)
  ctx.fillStyle=teinte(co,.3)+'77';ctx.beginPath();ctx.ellipse(0,y-t*.16,a*.68,t*.1,0,0,TAU);ctx.fill();reflet(-a*.46,y-t*.72,t*.1,t*.055);reflet(-a*.68,y-t*.55,t*.035,t*.028);visage(0,y-t*.46,t*.38,h,cle);if(o.chapeau)chapeau(o.chapeau,0,y-t*.84,t*.32,o.couleurChapeau)
 }
 ctx.restore();ep=2.5
}
// (x,y) = centre, t = taille.
function objet(n,x,y,t=40,c){
 ep=Math.max(1.4,t*.055);ctx.save();ctx.translate(x,y);const s=t/2
 const O={
 piece(){const a=Math.max(.2,Math.abs(Math.cos(temps()*2.4+x*.02)));ell(0,0,s*.86*a+s*.04,s*.9,'#ffc62e');ctx.fillStyle='#ffe489';ctx.beginPath();ctx.ellipse(0,0,s*.55*a,s*.6,0,0,TAU);ctx.fill();if(a>.5)boite(-s*.09*a,-s*.36,s*.18*a,s*.72,s*.05,'#e79a12',false)},
 gemme(){c=c||'#3fd0e8';poly([[-s*.55,-s*.6],[s*.55,-s*.6],[s*.92,-s*.12],[0,s*.9],[-s*.92,-s*.12]],c,true,t,-s);poly([[-s*.3,-s*.12],[s*.3,-s*.12],[0,s*.82]],teinte(c,.4),false);poly([[-s*.5,-s*.52],[-s*.1,-s*.52],[-s*.34,-s*.16],[-s*.8,-s*.16]],'#ffffff99',false)},
 coeur(){ctx.beginPath();ctx.moveTo(0,s*.82);ctx.bezierCurveTo(-s*1.35,-s*.1,-s*.72,-s*1.08,0,-s*.36);ctx.bezierCurveTo(s*.72,-s*1.08,s*1.35,-s*.1,0,s*.82);ctx.closePath();peins(c||'#f2435f',true,t,-s);reflet(-s*.42,-s*.36,s*.17,s*.1)},
 etoile(){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?s*.48:s*.95;p.push([Math.cos(a)*d,Math.sin(a)*d])}poly(p,c||'#ffcf3f',true,t,-s);reflet(-s*.14,-s*.3,s*.12,s*.07)},
 coffre(){boite(-s*.9,-s*.1,s*1.8,s*.85,s*.12,'#b06a35');ctx.beginPath();ctx.ellipse(0,-s*.1,s*.9,s*.62,0,Math.PI,TAU);ctx.closePath();peins('#c97f43',true,s*.6,-s*.7);for(const k of [-1,1])boite(k*s*.58-s*.09,-s*.6,s*.18,s*1.33,s*.04,'#ffcf3f');boite(-s*.18,-s*.22,s*.36,s*.4,s*.08,'#ffe489')},
 bombe(){ell(0,s*.14,s*.74,s*.74,c||'#3a3550');boite(-s*.2,-s*.76,s*.4,s*.28,s*.05,'#5d5779');courbe([0,-s*.76,s*.2,-s*1.05,s*.5,-s*.92],'#c79a5a',s*.12);ell(s*.55,-s*.92,s*.14+Math.sin(temps()*20)*s*.04,s*.14,'#ff9f2e',false);reflet(-s*.3,-s*.16,s*.18,s*.11)},
 pomme(){ctx.beginPath();ctx.moveTo(0,-s*.45);ctx.bezierCurveTo(-s*1.2,-s*.95,-s*1.05,s*.9,-s*.2,s*.82);ctx.quadraticCurveTo(0,s*.72,s*.2,s*.82);ctx.bezierCurveTo(s*1.05,s*.9,s*1.2,-s*.95,0,-s*.45);ctx.closePath();peins(c||'#ec4a4a',true,t,-s);courbe([0,-s*.45,s*.04,-s*.75,s*.14,-s*.92],'#7a4a2b',s*.12);ell(s*.4,-s*.74,s*.28,s*.13,'#6cc04a',true,-.4);reflet(-s*.42,-s*.2,s*.13,s*.2,.4)},
 orange(){ell(0,s*.08,s*.8,s*.78,c||'#ff9a2e');ell(s*.12,-s*.7,s*.3,s*.14,'#6cc04a',true,-.3);reflet(-s*.32,-s*.22,s*.18,s*.11);for(const q of [[.3,.3],[.05,.5],[-.2,.35],[.42,-.02]])ell(q[0]*s,q[1]*s,s*.035,s*.035,'#e07a12',false)},
 fraise(){ctx.beginPath();ctx.moveTo(0,s*.92);ctx.bezierCurveTo(-s*1.25,s*.2,-s*.85,-s*.72,0,-s*.5);ctx.bezierCurveTo(s*.85,-s*.72,s*1.25,s*.2,0,s*.92);ctx.closePath();peins(c||'#f0455a',true,t,-s);for(const q of [[-.4,-.12],[0,-.2],[.4,-.12],[-.2,.18],[.2,.18],[0,.5]])ell(q[0]*s,q[1]*s,s*.045,s*.075,'#ffe08a',false);for(const k of [-.45,0,.45])ell(k*s,-s*.58,s*.28,s*.13,'#5bb545',true,k)},
 banane(){ctx.beginPath();ctx.moveTo(-s*.7,-s*.72);ctx.quadraticCurveTo(-s*.5,s*.5,s*.75,s*.42);ctx.quadraticCurveTo(s*.92,s*.62,s*.6,s*.78);ctx.quadraticCurveTo(-s*1,s*.95,-s*.92,-s*.66);ctx.closePath();peins(c||'#ffd84a',true,t,-s);boite(-s*.95,-s*.92,s*.24,s*.28,s*.05,'#8a6a2a')},
 raisin(){for(const q of [[-.4,-.15],[0,-.2],[.4,-.15],[-.2,.18],[.2,.18],[0,.52]])ell(q[0]*s,q[1]*s,s*.29,s*.29,c||'#8c5bd6');courbe([0,-s*.45,s*.05,-s*.9],'#7a4a2b',s*.12);ell(s*.32,-s*.72,s*.3,s*.16,'#6cc04a',true,-.3)},
 carotte(){ctx.beginPath();ctx.moveTo(-s*.42,-s*.4);ctx.quadraticCurveTo(0,-s*.66,s*.42,-s*.4);ctx.quadraticCurveTo(s*.32,s*.4,0,s*.95);ctx.quadraticCurveTo(-s*.32,s*.4,-s*.42,-s*.4);ctx.closePath();peins(c||'#ff8b2e',true,t,-s);for(const k of [-.3,0,.3])ell(k*s,-s*.76,s*.12,s*.28,'#5bb545',true,k*1.4);courbe([-s*.24,-s*.06,-s*.02,-s*.02],'#d9660f',s*.07)},
 champignon(){boite(-s*.3,-s*.05,s*.6,s*.88,s*.2,'#fff0d9');ctx.beginPath();ctx.ellipse(0,s*.05,s*.95,s*.92,0,Math.PI,TAU);ctx.quadraticCurveTo(0,s*.32,-s*.95,s*.05);ctx.closePath();peins(c||'#ea4b4b',true,s,-s);for(const q of [[-.45,-.25,.17],[.1,-.5,.2],[.52,-.16,.14]])ell(q[0]*s,q[1]*s,s*q[2],s*q[2]*.85,'#fff',false)},
 fleur(){courbe([0,s*.1,s*.1,s*.5,0,s*.95],'#4fa63f',s*.13);for(let i=0;i<6;i++){const a=i*TAU/6;ell(Math.cos(a)*s*.42,-s*.25+Math.sin(a)*s*.42,s*.27,s*.27,c||'#ff8fc2')}ell(0,-s*.25,s*.25,s*.25,'#ffcf3f')},
 arbre(){boite(-s*.16,s*.1,s*.32,s*.85,s*.08,'#96623c');const v=c||'#58b04c';ell(-s*.44,-s*.02,s*.48,s*.44,v);ell(s*.44,-s*.02,s*.48,s*.44,v);ell(0,-s*.42,s*.6,s*.54,v);ctx.fillStyle=v;ctx.beginPath();ctx.ellipse(0,-s*.1,s*.5,s*.32,0,0,TAU);ctx.fill();reflet(-s*.22,-s*.6,s*.18,s*.1)},
 sapin(){boite(-s*.13,s*.55,s*.26,s*.42,s*.05,'#8a5a38');const v=c||'#2f8f6a';for(const [a,b,w] of [[.62,-.05,.78],[.2,-.45,.62],[-.2,-.98,.44]])poly([[-s*w,s*a],[0,s*b],[s*w,s*a]],v,true,s*.7,s*b)},
 buisson(){const v=c||'#58b04c';for(const [a,b,r] of [[-.5,.22,.44],[.5,.22,.44],[0,-.05,.56]])ell(a*s,b*s,r*s,r*s*.9,v);boite(-s*.9,s*.3,s*1.8,s*.34,s*.16,v,false)},
 rocher(){poly([[-s*.92,s*.6],[-s*.7,-s*.12],[-s*.2,-s*.62],[s*.42,-s*.5],[s*.85,s*.05],[s*.95,s*.6]],c||'#9aa3b5',true,s*1.2,-s*.6);poly([[-s*.55,-s*.05],[-s*.16,-s*.45],[s*.2,-s*.38],[-s*.1,-s*.02]],'#ffffff55',false)},
 caisse(){boite(-s*.82,-s*.7,s*1.64,s*1.5,s*.1,c||'#d99a55');for(const k of [-.2,.3])courbe([-s*.8,k*s,s*.8,k*s],ENCRE,s*.06);boite(-s*.82,-s*.7,s*.28,s*1.5,s*.06,teinte(c||'#d99a55',-.14));boite(s*.54,-s*.7,s*.28,s*1.5,s*.06,teinte(c||'#d99a55',-.14))},
 cadeau(){boite(-s*.74,-s*.28,s*1.48,s*1.1,s*.1,c||'#58a6f0');boite(-s*.86,-s*.5,s*1.72,s*.34,s*.08,teinte(c||'#58a6f0',.15));boite(-s*.14,-s*.5,s*.28,s*1.32,s*.02,'#ffcf3f');ell(-s*.3,-s*.68,s*.28,s*.18,'#ffcf3f',true,.5);ell(s*.3,-s*.68,s*.28,s*.18,'#ffcf3f',true,-.5)},
 maison(){boite(-s*.68,-s*.15,s*1.36,s*1.02,s*.05,c||'#ffe3b8');poly([[-s*.95,-s*.08],[0,-s*.95],[s*.95,-s*.08]],'#e8604c',true,s*.9,-s*.95);boite(-s*.18,s*.28,s*.36,s*.59,s*.05,'#8a5a38');for(const k of [-1,1])boite(k*s*.43-s*.13,s*.1,s*.26,s*.26,s*.04,'#9fe0ff')},
 cle(){ctx.beginPath();ctx.arc(-s*.45,0,s*.36,0,TAU);ctx.lineWidth=s*.3;ctx.strokeStyle=ENCRE;ctx.stroke();ctx.lineWidth=s*.16;ctx.strokeStyle='#ffcf3f';ctx.stroke();boite(-s*.1,-s*.1,s*.98,s*.2,s*.05,'#ffcf3f');boite(s*.5,s*.05,s*.14,s*.3,s*.03,'#ffcf3f');boite(s*.74,s*.05,s*.14,s*.24,s*.03,'#ffcf3f')},
 bouclier(){ctx.beginPath();ctx.moveTo(0,-s*.88);ctx.quadraticCurveTo(s*.5,-s*.62,s*.8,-s*.66);ctx.quadraticCurveTo(s*.88,s*.5,0,s*.92);ctx.quadraticCurveTo(-s*.88,s*.5,-s*.8,-s*.66);ctx.quadraticCurveTo(-s*.5,-s*.62,0,-s*.88);ctx.closePath();peins(c||'#4a8fe8',true,t,-s);poly([[0,-s*.5],[s*.16,-s*.08],[s*.48,-s*.02],[0,s*.52],[-s*.48,-s*.02],[-s*.16,-s*.08]],'#ffe489',false)},
 epee(){ctx.rotate(.75);poly([[-s*.13,s*.3],[-s*.13,-s*.75],[0,-s*1.02],[s*.13,-s*.75],[s*.13,s*.3]],'#dfe8f5');boite(-s*.42,s*.28,s*.84,s*.17,s*.07,'#ffcf3f');boite(-s*.1,s*.45,s*.2,s*.42,s*.06,'#8a5a38')},
 potion(){boite(-s*.2,-s*.9,s*.4,s*.55,s*.06,'#dff3ff');boite(-s*.26,-s*1,s*.52,s*.2,s*.06,'#b98252');ell(0,s*.24,s*.68,s*.66,'#dff3ff');ctx.beginPath();ctx.ellipse(0,s*.24,s*.56,s*.54,0,0,Math.PI);ctx.closePath();peins(c||'#b05be0',false);ell(s*.16,s*.42,s*.08,s*.08,'#ffffffaa',false);reflet(-s*.32,0,s*.09,s*.2,.3)},
 eclair(){poly([[s*.2,-s*.95],[-s*.6,s*.14],[-s*.08,s*.14],[-s*.24,s*.95],[s*.6,-s*.2],[s*.08,-s*.2]],c||'#ffcf3f',true,t,-s)},
 horloge(){ell(0,0,s*.86,s*.86,c||'#fff');for(let i=0;i<12;i+=3){const a=i*TAU/12;courbe([Math.cos(a)*s*.62,Math.sin(a)*s*.62,Math.cos(a)*s*.72,Math.sin(a)*s*.72],ENCRE,s*.09)}courbe([0,0,0,-s*.5],ENCRE,s*.1);courbe([0,0,s*.34,s*.12],'#e8434f',s*.1)},
 aimant(){ctx.lineCap='butt';for(const [w,k] of [[.62,ENCRE],[.46,c||'#e8434f']]){ctx.beginPath();ctx.arc(0,-s*.05,s*.52,Math.PI,TAU);ctx.lineTo(s*.52,s*.62);ctx.moveTo(-s*.52,-s*.05);ctx.lineTo(-s*.52,s*.62);ctx.lineWidth=s*w;ctx.strokeStyle=k;ctx.stroke()}for(const k of [-1,1])boite(k*s*.52-s*.24,s*.4,s*.48,s*.32,s*.02,'#e9eef7')},
 botte(){ctx.beginPath();ctx.moveTo(-s*.5,-s*.85);ctx.lineTo(s*.12,-s*.85);ctx.lineTo(s*.16,s*.02);ctx.quadraticCurveTo(s*.92,s*.04,s*.86,s*.6);ctx.lineTo(-s*.52,s*.6);ctx.closePath();peins(c||'#e4574c',true,t,-s);boite(-s*.6,s*.56,s*1.5,s*.24,s*.08,'#fff');boite(-s*.6,-s*.95,s*.82,s*.26,s*.1,'#fff')},
 sac(){ctx.beginPath();ctx.moveTo(-s*.26,-s*.48);ctx.bezierCurveTo(-s*1.2,s*.1,-s*.95,s*.92,0,s*.9);ctx.bezierCurveTo(s*.95,s*.92,s*1.2,s*.1,s*.26,-s*.48);ctx.closePath();peins(c||'#c98f4f',true,t,-s);poly([[-s*.42,-s*.86],[s*.42,-s*.86],[s*.24,-s*.44],[-s*.24,-s*.44]],c||'#c98f4f');boite(-s*.32,-s*.54,s*.64,s*.16,s*.06,'#8a5a38')},
 nuage(){for(const [a,b,r] of [[-.52,.12,.4],[.52,.14,.38],[-.1,-.16,.54],[.26,-.04,.42]])ell(a*s,b*s,r*s,r*s*.9,c||'#fff',false);boite(-s*.9,s*.1,s*1.8,s*.38,s*.18,c||'#fff',false)},
 poisson(){poly([[-s*.5,0],[-s*.98,-s*.45],[-s*.98,s*.45]],teinte(c||'#4ab3e8',-.1));ell(s*.08,0,s*.72,s*.48,c||'#4ab3e8');ell(s*.42,-s*.08,s*.12,s*.14,'#fff',false);ell(s*.45,-s*.07,s*.06,s*.08,ENCRE,false);ell(0,s*.05,s*.18,s*.1,teinte(c||'#4ab3e8',-.15),true,.5)},
 fusee(){for(const k of [-1,1])poly([[k*s*.36,s*.1],[k*s*.8,s*.72],[k*s*.3,s*.6]],'#e8604c');poly([[-s*.18,s*.62],[0,s*(.9+Math.random()*.14)],[s*.18,s*.62]],'#ffb52e',false);ctx.beginPath();ctx.moveTo(0,-s*.98);ctx.bezierCurveTo(s*.62,-s*.5,s*.46,s*.4,s*.3,s*.64);ctx.lineTo(-s*.3,s*.64);ctx.bezierCurveTo(-s*.46,s*.4,-s*.62,-s*.5,0,-s*.98);ctx.closePath();peins(c||'#f2f5fb',true,t,-s);ell(0,-s*.22,s*.2,s*.2,'#6fd0f5')},
 cadenas(){ctx.beginPath();ctx.arc(0,-s*.22,s*.36,Math.PI,TAU);ctx.lineWidth=s*.34;ctx.strokeStyle=ENCRE;ctx.stroke();ctx.lineWidth=s*.18;ctx.strokeStyle='#cfd6e4';ctx.stroke();boite(-s*.6,-s*.2,s*1.2,s*1,s*.16,c||'#ffcf3f');ell(0,s*.22,s*.12,s*.14,ENCRE,false)}
 };
 (O[n]||O.etoile)();ctx.restore();ep=2.5
}
const LISTE='piece gemme coeur etoile coffre bombe pomme orange fraise banane raisin carotte champignon fleur arbre sapin buisson rocher caisse cadeau maison cle bouclier epee potion eclair horloge aimant botte sac nuage poisson fusee cadenas'.split(' ')
const DECORS={prairie:['#6fc9ff','#d6f3ff','#a5dc86','#7cc661','#5cab4a'],ferme:['#7fd0ff','#fff1cf','#d9cf74','#a8cf62','#7fb84b'],foret:['#8fd8c9','#e4f7dc','#5fb08a','#3f9468','#2e7a50'],plage:['#5cc6f5','#e2f8ff','#38b6d8','#f7dfa0','#efcf86'],neige:['#9cc8f0','#f1f8ff','#c4dcf2','#e6f1fb','#ffffff'],ville:['#ffb98a','#ffe9c9','#c98fa8','#8d6f9e','#5d5580'],nuit:['#1c1b4a','#5a4a9c','#3a3478','#2c285f','#221f4c'],espace:['#130f36','#3b2470','#5a3a94','#7b5bb8','#4a3480'],volcan:['#5a1f3a','#f08a4b','#7a2f42','#5b2338','#3f1a2c'],grotte:['#2b2a4a','#514b7a','#454069','#38345a','#2a2747']}
function decor(n,L,H,sol){
 const d=DECORS[n]||DECORS.prairie,t=temps(),S=sol||H*.78,g=ctx.createLinearGradient(0,0,0,S);g.addColorStop(0,d[0]);g.addColorStop(1,d[1]);ctx.fillStyle=g;ctx.fillRect(-20,-20,L+40,H+40)
 const al=i=>{const v=Math.sin(i*127.1+n.length*31.7)*43758.5;return v-Math.floor(v)},nuit=['nuit','espace','grotte'].includes(n)
 if(n==='nuit'||n==='espace')for(let i=0;i<34;i++){ctx.globalAlpha=.35+.6*Math.abs(Math.sin(t*(.6+al(i))+i));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(al(i)*L,al(i+50)*S*.75,.8+al(i+9)*1.5,0,TAU);ctx.fill()}ctx.globalAlpha=1
 if(n==='espace'){ell(L*.8,S*.24,38,38,'#f0a35c',false);ctx.save();ctx.translate(L*.8,S*.24);ctx.rotate(-.35);ctx.strokeStyle='#ffd9a0';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,60,13,0,-.35,Math.PI+.35);ctx.stroke();ctx.restore();ell(L*.16,S*.42,16,16,'#8fd3ff',false)}
 else if(n==='nuit'){ell(L*.78,S*.2,30,30,'#fff3cf',false);ell(L*.78+11,S*.2-6,25,25,teinte(d[0],.06),false)}
 else if(n!=='grotte'){const v=n==='volcan'?'#ffd08a':'#fff6cf';ctx.globalAlpha=.35;ell(L*.8,S*.19,48,48,v,false);ctx.globalAlpha=1;ell(L*.8,S*.19,30,30,v,false);if(n!=='volcan')for(let i=0;i<3;i++){const w=60+al(i)*46,x=((al(i+3)*L+t*(5+i*3))%(L+140))-70;ctx.globalAlpha=.9;objet('nuage',x,S*(.13+i*.13),w);ctx.globalAlpha=1}}
 const vague=(y,a,p,f,c)=>{ctx.beginPath();ctx.moveTo(-10,H+20);for(let x=-10;x<=L+10;x+=10)ctx.lineTo(x,y+Math.sin(x*f+p)*a+Math.sin(x*f*2.3+p*2)*a*.35);ctx.lineTo(L+10,H+20);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
 if(n==='ville'){for(let k=0;k<2;k++)for(let i=0;i<7;i++){const w=46+al(i+k*9)*22,h=S*(k?.2+al(i+4)*.16:.34+al(i+2)*.2),x=i*56-14+k*22,y=S-h;ctx.fillStyle=k?d[3]:d[2];ctx.fillRect(x,y,w,h+8);ctx.fillStyle=k?'#ffe08a':'#ffd9a077';for(let a=0;a<3;a++)for(let b=0;b<Math.floor(h/22)-1;b++)if(al(a*7+b*3+i*11+k)>.42)ctx.fillRect(x+8+a*(w-16)/3,y+10+b*22,7,10)}}
 else if(n==='volcan'){poly([[L*.06,S+6],[L*.36,S*.4],[L*.56,S*.4],[L*.9,S+6]],d[2],false);poly([[L*.36,S*.4],[L*.56,S*.4],[L*.5,S*.52],[L*.46,S*.47],[L*.41,S*.55]],'#ffb13d',false);for(let i=0;i<8;i++){const q=(t*.25+al(i))%1;ctx.globalAlpha=1-q;ell(L*.46+Math.sin(i*3+t)*18*q+(al(i)-.5)*90*q,S*(.4-.28*q),3+al(i)*3,3+al(i)*3,i%2?'#ffb13d':'#ff6b3d',false)}ctx.globalAlpha=1;vague(S-S*.07,8,1,.022,d[3])}
 else if(n==='grotte'){for(let i=0;i<8;i++){const w=24+al(i)*26,x=i*50+al(i+3)*16-14;poly([[x,-4],[x+w,-4],[x+w/2,40+al(i+7)*90]],d[3],false)}for(let i=0;i<4;i++){const x=al(i+20)*L;ctx.globalAlpha=.5+.4*Math.sin(t*2+i);objet('gemme',x,S*(.45+al(i)*.35),16,i%2?'#6ff0e0':'#c58bff')}ctx.globalAlpha=1;vague(S-S*.1,16,2,.03,d[2])}
 else if(n==='plage'){ctx.fillStyle=d[2];ctx.fillRect(-20,S-S*.2,L+40,S*.3);for(let i=0;i<7;i++){ctx.globalAlpha=.55;const x=(al(i)*L+Math.sin(t+i)*8);ctx.fillStyle='#fff';ctx.fillRect(x,S-S*(.17-al(i+5)*.13),22+al(i)*18,2.5)}ctx.globalAlpha=1}
 else if(n!=='espace'){vague(S-S*.17,17,1.2,.018,d[2]);vague(S-S*.08,12,3.4,.026,d[3])}
 else vague(S-S*.05,9,1,.03,d[2])
 if(n==='neige'||n==='foret')for(let i=0;i<7;i++)objet('sapin',al(i)*L,S-S*.09+al(i+4)*S*.05,54+al(i+2)*34,n==='neige'?'#7fb8a8':['#2f8f6a','#3f9f68','#277a5c'][i%3])
 if(n==='prairie')for(let i=0;i<4;i++)objet('arbre',al(i+1)*L,S-S*.11+al(i)*10,52+al(i+2)*22,['#58b04c','#6cbf55'][i%2])
 if(n==='ferme'){objet('maison',L*.17,S-S*.12,72,'#f7dcb0');objet('arbre',L*.86,S-S*.1,62);for(let i=0;i<9;i++)boite(i*44-8,S-22,7,24,2,'#fff',false);ctx.fillStyle='#fff';ctx.fillRect(-10,S-16,L+20,4)}
 // Sol
 const gs=ctx.createLinearGradient(0,S,0,H);gs.addColorStop(0,d[4]);gs.addColorStop(1,teinte(d[4],-.2));ctx.fillStyle=gs;ctx.fillRect(-20,S,L+40,H-S+30);ctx.fillStyle=teinte(d[4],.22);ctx.fillRect(-20,S,L+40,5)
 for(let i=0;i<12;i++){const x=al(i+60)*L,y=S+16+al(i+70)*Math.max(1,H-S-24);ctx.globalAlpha=.45;ell(x,y,5+al(i)*8,2+al(i)*2,teinte(d[4],nuit?.14:-.12),false)}ctx.globalAlpha=1
 if(n==='neige')for(let i=0;i<26;i++){ctx.fillStyle='#ffffffd0';ctx.beginPath();ctx.arc((al(i)*L+Math.sin(t+i)*14+L)%L,(al(i+30)*H+t*(24+al(i)*26))%H,1.5+al(i)*1.8,0,TAU);ctx.fill()}
}
function lettres(t,x,y,taille,c='#fff',ou='center',max=0,trait=ENCRE){
 ctx.font='700 '+taille+'px '+POLICE;t=String(t);if(max){const w=ctx.measureText(t)?.width;if(w>max)ctx.font='700 '+(taille*max/w)+'px '+POLICE}
 ctx.textAlign=ou;ctx.textBaseline='middle';ctx.lineJoin='round';if(trait){ctx.strokeStyle=trait;ctx.lineWidth=Math.max(2.5,taille*.2);ctx.strokeText(t,x,y);ctx.fillStyle=trait;ctx.fillText(t,x,y+taille*.07)}ctx.fillStyle=c;ctx.fillText(t,x,y)
}
function panneau(x,y,w,h,c='#fff8ea',r=18){ctx.fillStyle='#1b144038';ctx.beginPath();boite(x+2,y+6,w,h,r,null,false);ctx.fill();ep=3;boite(x,y,w,h,r,c);ep=2.5;ctx.strokeStyle='#ffffff99';ctx.lineWidth=2;const m=4;ctx.beginPath();ctx.moveTo(x+r,y+m);ctx.lineTo(x+w-r,y+m);ctx.stroke()}
function bouton(t,x,y,w,h,c,bas,icone){const o=bas?4:0;ep=3;boite(x,y+5,w,h,Math.min(18,h*.34),teinte(c,-.38));boite(x,y+o,w,h,Math.min(18,h*.34),c);ep=2.5;ctx.fillStyle='#ffffff40';boite(x+6,y+o+5,w-12,h*.34,h*.17,null,false);ctx.fill();const i=icone?h*.52:0;lettres(t,x+w/2+i*.42,y+h/2+o,Math.min(24,h*.42),'#fff','center',w-18-i*1.2);if(icone)objet(icone,x+Math.max(h*.42,w/2-Math.min(w/2-14,String(t).length*Math.min(24,h*.42)*.29)-i*.36),y+h/2+o,i)}
function bulle(t,x,y,max=150){ctx.font='600 14px '+POLICE;const m=String(t).replace(/ ([!?:;»])/g,'\u00a0$1').split(' '),l=[''];for(const w of m)if((l.at(-1)+' '+w).length>Math.floor(max/7.4))l.push(w);else l[l.length-1]=(l.at(-1)+' '+w).trim();const L=Math.min(max,Math.max(...l.map(v=>v.length))*7.7+22),H=l.length*18+14,X=Math.max(6,Math.min(354-L,x-L/2)),Y=y-H-10;ep=2.2;ctx.beginPath();poly([[x-7,Y+H-2],[x,y],[x+7,Y+H-2]],'#fff');boite(X,Y,L,H,11,'#fff');ctx.fillStyle='#fff';ctx.fillRect(x-6,Y+H-5,12,5);ep=2.5;l.forEach((v,i)=>{ctx.fillStyle=ENCRE;ctx.font='600 14px '+POLICE;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(v,X+L/2,Y+16+i*18)})}
return {heros,objet,decor,lettres,panneau,bouton,bulle,boite,teinte,LISTE,DECORS:Object.keys(DECORS),TYPES:['humain','blob','robot','chat','lapin','ours','renard','poulet','fantome','monstre'],ENCRE}
}
