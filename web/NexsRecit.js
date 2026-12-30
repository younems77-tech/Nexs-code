// NexsRecit : jeux d'histoire et d'ambiance. Lieux, portraits, dialogues, choix, indices et fins.
function NexsSombre(ctx,temps){
const TAU=Math.PI*2,rgb=c=>{c=String(c||'#888888');if(c.length<6)c='#'+[...c.slice(1,4)].map(v=>v+v).join('');return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)||0)}
const mix=(a,b,k)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('')}
const al=i=>{const v=Math.sin(i*127.1+11.7)*43758.5;return v-Math.floor(v)}
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
const P=(p,c)=>{ctx.beginPath();p.forEach((q,i)=>ctx[i?'lineTo':'moveTo'](q[0],q[1]));ctx.closePath();ctx.fillStyle=c;ctx.fill()}
const E=(x,y,a,b,c,r=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),r,0,TAU);ctx.fill()}
const V=(y0,y1,a,b)=>{const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function halo(x,y,r,c,f=.5){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#00000000');ctx.globalAlpha=f;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()}
const tremble=(k=1)=>1-.05*Math.abs(Math.sin(temps()*2.3*k))-(Math.sin(temps()*.9+k*3)>.985?.45:0)
const LIEUX={chambre:['#1a1c2c','#0e0f18','#ffb066'],studio:['#1b1418','#0d0a0d','#ff5a4a'],rue:['#141a2a','#0a0d15','#ffb45e'],couloir:['#1a211f','#0a0d0c','#cfe8c8'],foret:['#16232a','#070d0e','#a9c8d8'],bureau:['#231b16','#0e0a08','#ffc27a'],toit:['#1c2036','#0b0d17','#ff7f6a'],gare:['#17202a','#0a0e13','#e8f0ff'],cave:['#17130f','#080605','#ffa04a'],route:['#10141f','#07090e','#ffe2a8']}
function pluie(L,H,n=70,f=1){ctx.strokeStyle='#b8cbe63a';ctx.lineWidth=1.1;ctx.beginPath();for(let i=0;i<n;i++){const v=620+al(i)*380,x=(al(i+9)*(L+80)+temps()*-40)%(L+80),y=(al(i+40)*H+temps()*v*f)%(H+30)-20,X=(x+L+80)%(L+80)-20;ctx.moveTo(X,y);ctx.lineTo(X-3,y+17)}ctx.stroke()}
function brume(L,y,h,c='#9fb4c4'){for(let i=0;i<5;i++){const x=((al(i)*L*1.6+temps()*(6+i*3))%(L*1.8))-L*.4;ctx.globalAlpha=.07;E(x,y+al(i+5)*h,L*.5,h*.4,c)}ctx.globalAlpha=1}
function ville(L,S,c,base,n=9){for(let i=0;i<n;i++){const w=L/n*1.35,h=S*(.18+al(i+base)*.34),x=i*L/n-8;R(x,S-h,w,h,c);for(let a=0;a<3;a++)for(let b=0;b<h/17-1;b++)if(al(i*31+a*7+b*3+base)>.8)R(x+6+a*(w-12)/3,S-h+8+b*17,4,6,al(i+a+b)>.5?'#ffc77a99':'#8fb4e077')}}
function fenetre(x,y,w,h,pl,c='#26344e'){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();R(x,y,w,h,V(y,y+h,mix(c,'#000000',.35),mix(c,'#8fa8cc',.18)));ctx.translate(x,y);ville(w,h,'#101728',3,5);if(pl)pluie(w,h,26,.7);ctx.restore();ctx.strokeStyle='#07080c';ctx.lineWidth=7;ctx.strokeRect(x,y,w,h);ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+w/2,y);ctx.lineTo(x+w/2,y+h);ctx.moveTo(x,y+h*.45);ctx.lineTo(x+w,y+h*.45);ctx.stroke()}
function lieu(n,L,H,o={}){
 const d=LIEUX[n]||LIEUX.rue,m=o.meteo,pl=m==='pluie'||m==='orage',S=H*.62,g=d[2],k=tremble(),T=temps()
 R(-20,-20,L+40,H+40,V(0,H,d[0],d[1]))
 if(n==='chambre'){fenetre(L*.1,H*.1,L*.36,H*.27,pl);P([[L*.1,H*.37],[L*.46,H*.37],[L*.7,H*.78],[L*.12,H*.78]],'#6f8fc00d');R(-10,S,L+20,H,V(S,H,'#15131a','#08070b'));R(L*.62,H*.16,L*.24,H*.13,'#0c0d15');R(L*.64,H*.17,L*.2,H*.11,'#2a2f45');P([[-10,S+20],[L*.56,S+6],[L*.72,H],[-10,H]],'#20253a');P([[-10,S+20],[L*.24,S+13],[L*.27,S+46],[-10,S+56]],'#3a4260');R(L*.76,S-26,L*.3,90,'#120f14');R(L*.85,S-62,5,38,'#050507');P([[L*.79,S-58],[L*.95,S-58],[L*.91,S-92],[L*.83,S-92]],mix(g,'#ffffff',.2));halo(L*.87,S-62,170,g,.5*k)}
 else if(n==='studio'){for(let i=0;i<7;i++)for(let q=0;q<9;q++)P([[i*56-10,q*44],[i*56+40,q*44],[i*56+15,q*44+20]],(i+q)%2?'#241a20':'#1f171c');fenetre(L*.18,H*.17,L*.64,H*.2,false,'#1f2a34');R(L*.36,H*.075,L*.28,H*.055,'#1a0606');R(L*.37,H*.08,L*.26,H*.045,Math.sin(T*2)>-.6?'#ff3b2f':'#7a1a16');ctx.fillStyle='#fff';ctx.font='700 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('EN DIRECT',L/2,H*.103);halo(L/2,H*.1,190,'#ff3b2f',.4);P([[-10,S],[L+10,S],[L+10,H],[-10,H]],'#17131a');for(let i=0;i<9;i++){const h=(.25+.75*Math.abs(Math.sin(T*(2+al(i)*4)+i)))*34;R(24+i*12,S+48-h,8,h,h>26?'#ff6a4a':'#6fd08a')}for(let i=0;i<8;i++){R(L*.46+i*23,S+14,4,48,'#050507');R(L*.46+i*23-6,S+22+al(i)*28,16,8,'#8a8794')}ctx.strokeStyle='#060608';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(L*.98,S);ctx.lineTo(L*.86,H*.44);ctx.lineTo(L*.72,H*.47);ctx.stroke();E(L*.7,H*.48,17,24,'#2c2930',.5)}
 else if(n==='rue'){ville(L,S,'#1b2438',1);ville(L,S*1.04,'#0f1522',20,6);R(-10,S,L+20,H,V(S,H,'#161a24','#07080c'));for(const [x,q] of [[L*.2,1],[L*.86,.72]]){R(x-3*q,S-H*.4*q,6*q,H*.4*q+8,'#05060a');R(x-3*q,S-H*.4*q,34*q,5*q,'#05060a');E(x+31*q,S-H*.4*q+7,10*q,5,'#fff0c8');P([[x+24*q,S-H*.4*q+8],[x+38*q,S-H*.4*q+8],[x+92*q,S+34],[x-32*q,S+34]],'#ffc87a17');halo(x+31*q,S-H*.4*q+8,125*q,g,.65*k);ctx.globalAlpha=.24;E(x+30*q,S+56*q,48*q,10*q,g);ctx.globalAlpha=1}for(let i=0;i<8;i++){ctx.globalAlpha=.12;R(al(i)*L,S+18+al(i+4)*H*.3,30+al(i+2)*70,2,'#cfe0ff')}ctx.globalAlpha=1}
 else if(n==='couloir'){const cx=L/2,cy=H*.36;P([[0,0],[cx-44,cy-60],[cx-44,cy+62],[0,H*.92]],'#1c2523');P([[L,0],[cx+44,cy-60],[cx+44,cy+62],[L,H*.92]],'#161e1c');P([[0,H*.92],[cx-44,cy+62],[cx+44,cy+62],[L,H*.92],[L,H],[0,H]],'#0d1211');P([[0,0],[L,0],[cx+44,cy-60],[cx-44,cy-60]],'#121817');R(cx-44,cy-60,88,122,'#070a09');R(cx-17,cy-26,34,88,'#26302c');R(cx+9,cy+18,4,4,'#c9b27a');for(const [a,b] of [[.12,.3],[.42,.55]])for(const s of [-1,1])P([[cx+s*L*(.5-a*.75),H*.16+a*90],[cx+s*L*(.5-b*.75),H*.16+b*110],[cx+s*L*(.5-b*.75),H*.74-b*170],[cx+s*L*(.5-a*.75),H*.82-a*160]],'#0b100f');for(let i=0;i<3;i++){const y=H*(.05+i*.075),w=78-i*21;P([[cx-w,y],[cx+w,y],[cx+w*.8,y+9-i*2],[cx-w*.8,y+9-i*2]],i===1&&k<.8?'#39443c':'#eafbe4');halo(cx,y,130-i*30,g,(i===1?k-.4:.3))}}
 else if(n==='foret'){E(L*.72,H*.15,30,30,'#d9e6ea');halo(L*.72,H*.15,170,g,.5);for(let z=0;z<3;z++){const c=['#1d2d35','#132026','#080e10'][z];for(let i=0;i<9-z;i++){const x=al(i+z*20)*L*1.1-15,w=7+z*8+al(i)*5;P([[x-w/2,-10],[x+w/2,-10],[x+w*.8,S+30+z*34],[x-w*.8,S+30+z*34]],c);ctx.strokeStyle=c;ctx.lineWidth=2+z*1.5;ctx.beginPath();for(let q=0;q<3;q++){const y=H*(.08+al(i*3+q+z)*.3),s=q%2?1:-1;ctx.moveTo(x,y+26);ctx.lineTo(x+s*(30+z*12),y)}ctx.stroke()}brume(L,S*(.62+z*.16),90)}R(-10,S+34,L+20,H,V(S+34,H,'#0b1213','#040707'));P([[L*.42,S+34],[L*.56,S+34],[L*.86,H],[L*.1,H]],'#141d1d')}
 else if(n==='bureau'){for(let i=0;i<4;i++){R(L*.05+i*L*.24,H*.06,L*.21,H*.36,'#130d0a');for(let q=0;q<3;q++)for(let b=0;b<6;b++){const h=H*(.055+al(i*9+q*4+b)*.035);R(L*.065+i*L*.24+b*L*.031,H*(.165+q*.115)-h,L*.024,h,['#5a2f28','#3a4a42','#6b5532','#33384c'][Math.floor(al(i+q*5+b*3)*4)])}}R(-10,S,L+20,H,V(S,H,'#2e1f16','#0f0906'));R(-10,S,L+20,5,'#5a3c26');P([[L*.1,S+30],[L*.36,S+22],[L*.4,S+56],[L*.12,S+66]],'#d8ceb8');P([[L*.24,S+38],[L*.48,S+34],[L*.5,S+64],[L*.25,S+70]],'#bdb198');R(L*.79,S-56,5,58,'#0a0706');P([[L*.68,S-52],[L*.92,S-52],[L*.87,S-84],[L*.73,S-84]],'#3f7a5a');halo(L*.8,S-40,190,g,.6*k)}
 else if(n==='toit'){ville(L,S*1.02,'#161b30',5,10);ville(L,S*1.1,'#0e1120',31,7);R(-10,S,L+20,H,V(S,H,'#191b28','#07080d'));R(-10,S-14,L+20,18,'#262a3c');R(L*.74,H*.2,5,S-H*.2,'#05060a');for(let i=0;i<4;i++)R(L*.74-20+i*3,H*(.23+i*.05),46-i*6,3,'#05060a');if(Math.sin(T*2.4)>0){E(L*.74+2,H*.195,5,5,'#ff5a4a');halo(L*.74+2,H*.195,90,'#ff4a3a',.8)}R(L*.05,S-62,L*.2,64,'#10121c')}
 else if(n==='gare'){P([[0,0],[L,0],[L,H*.12],[0,H*.2]],'#0d1218');for(let i=0;i<4;i++){const x=L*(.1+i*.27);R(x,H*.14,9,S-H*.14,'#0b1016')}R(L*.52,H*.24,L*.4,H*.09,'#05080b');ctx.fillStyle='#ffb84a';ctx.font='700 14px ui-monospace,Menlo,monospace';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('00:47  RETARD',L*.55,H*.285);E(L*.27,H*.27,25,25,'#e9eef2');ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(L*.27,H*.27);ctx.lineTo(L*.27,H*.27-17);ctx.moveTo(L*.27,H*.27);ctx.lineTo(L*.27+11,H*.27+7);ctx.stroke();R(-10,S,L+20,H,V(S,H,'#1d252d','#080b0e'));R(-10,S+38,L+20,6,'#c9a83a');R(-10,S+44,L+20,H,'#07090c');for(const x of [L*.3,L*.78]){R(x-34,H*.155,68,5,'#f4f8ff');halo(x,H*.16,170,g,.35*k)}}
 else if(n==='cave'){for(let q=0;q<15;q++)for(let i=0;i<8;i++)R(i*52-(q%2)*26,q*27,49,24,mix('#1f1913','#2c231a',al(i+q*9)));R(-10,S,L+20,H,V(S,H,'#1a1510','#060403'));for(let i=0;i<5;i++)R(L*.05+i*16,S-38-i*24,L*.3,26,mix('#120e0a','#2a2118',i/6));R(L*.6,S-66,58,70,'#15100b');R(L*.72,S-38,64,42,'#1c150e');const b=Math.sin(T*.9)*9;ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(L*.5,0);ctx.lineTo(L*.5+b,H*.17);ctx.stroke();E(L*.5+b,H*.18,8,11,'#fff0c0');halo(L*.5+b,H*.18,230,g,.7*k)}
 else{P([[L*.44,S*.62],[L*.56,S*.62],[L*1.25,H],[-L*.25,H]],'#14161c');ville(L,S*.62,'#0c1019',8,12);R(-10,S*.62,L+20,3,'#1c2230');for(let i=0;i<7;i++){const q=((i+T*1.4)%7)/7,z=q*q,y=S*.62+z*(H-S*.62);P([[L/2-1-z*7,y],[L/2+1+z*7,y],[L/2+2+z*12,y+4+z*58],[L/2-2-z*12,y+4+z*58]],'#d8c98a')}for(let i=0;i<4;i++){const q=((i+T*.7)%4)/4,z=q*q;for(const s of [-1,1])R(L/2+s*(30+z*L*.8),S*.62-z*130,3+z*9,z*200+12,'#07090d')}halo(L/2,S*.95,230,g,.32)}
 if(m==='brume'||n==='foret')brume(L,H*.42,140);if(pl&&!['chambre','studio','couloir','bureau','cave'].includes(n))pluie(L,H);if(m==='orage'&&Math.sin(T*.8)+Math.sin(T*2.9)>1.86)R(-20,-20,L+40,H+40,'#cfe0ff38')
 const z=ctx.createRadialGradient(L/2,H*.4,H*.18,L/2,H*.45,H*.72);z.addColorStop(0,'#00000000');z.addColorStop(1,'#000000c8');ctx.fillStyle=z;ctx.fillRect(-20,-20,L+40,H+40)
}
// Buste éclairé de côté. (x,y) = bas du buste, t = hauteur totale.
function portrait(x,y,t,o={}){
 const peau=o.peau||'#d9a583',ch=o.cheveux||'#2a1f1c',ha=o.habit||'#3a4356',lum=o.lumiere||'#ffb873',h=o.humeur||'neutre',c=o.coiffure||'court',s=o.sens<0?-1:1,r=t*.185,souffle=Math.sin(temps()*1.5+x)*t*.006,cy=y-t*.66+souffle,cil=(temps()+(o.cle||0)*.9)%4.2<.12
 ctx.save();ctx.translate(x,0);ctx.scale(s,1)
 const ligne=(p,co,e)=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.quadraticCurveTo(p[2],p[3],p[4],p[5]);ctx.strokeStyle=co;ctx.lineWidth=e;ctx.lineCap='round';ctx.stroke()}
 const G=(co,a=.16,b=.62)=>{const g=ctx.createLinearGradient(-r*1.6,0,r*1.6,0);g.addColorStop(0,mix(co,lum,a));g.addColorStop(.42,co);g.addColorStop(1,mix(co,'#06070c',b));return g}
 if(c==='long'){ctx.beginPath();ctx.moveTo(-r*1.02,cy-r*.3);ctx.bezierCurveTo(-r*1.5,cy+r,-r*1.25,cy+r*2,-r*.95,cy+r*2.3);ctx.lineTo(r*.95,cy+r*2.3);ctx.bezierCurveTo(r*1.25,cy+r*2,r*1.5,cy+r,r*1.02,cy-r*.3);ctx.closePath();ctx.fillStyle=G(mix(ch,'#000000',.25));ctx.fill()}
 ctx.beginPath();ctx.moveTo(-t*.36,y+(o.bas||0));ctx.lineTo(-t*.36,y);ctx.bezierCurveTo(-t*.37,y-t*.25,-t*.26,y-t*.31,-r*.55,y-t*.37+souffle);ctx.lineTo(r*.55,y-t*.37+souffle);ctx.bezierCurveTo(t*.26,y-t*.31,t*.37,y-t*.25,t*.36,y);ctx.lineTo(t*.36,y+(o.bas||0));ctx.closePath();const tors=ctx.createLinearGradient(-t*.36,0,t*.36,0);tors.addColorStop(0,mix(ha,lum,.3));tors.addColorStop(.3,ha);tors.addColorStop(1,mix(ha,'#05060a',.7));ctx.fillStyle=tors;ctx.fill()
 P([[-r*.44,cy+r*.7],[r*.44,cy+r*.7],[r*.5,y-t*.355+souffle],[0,y-t*.28],[-r*.5,y-t*.355+souffle]],G(mix(peau,'#1a0f14',.34)))
 P([[-r*.62,y-t*.385+souffle],[-r*.12,y-t*.24],[-r*.5,y-t*.2],[-r*1.05,y-t*.33]],mix(ha,lum,.2));P([[r*.62,y-t*.385+souffle],[r*.12,y-t*.24],[r*.5,y-t*.2],[r*1.05,y-t*.33]],mix(ha,'#05060a',.45))
 E(-r*.98,cy+r*.12,r*.16,r*.27,mix(peau,lum,.2));E(r*.97,cy+r*.12,r*.15,r*.26,mix(peau,'#06070c',.6))
 ctx.beginPath();ctx.moveTo(-r*.95,cy-r*.35);ctx.bezierCurveTo(-r*1.02,cy+r*.35,-r*.82,cy+r*.82,-r*.3,cy+r*1.16);ctx.quadraticCurveTo(0,cy+r*1.3,r*.3,cy+r*1.16);ctx.bezierCurveTo(r*.82,cy+r*.82,r*1.02,cy+r*.35,r*.95,cy-r*.35);ctx.bezierCurveTo(r*.9,cy-r*1.3,-r*.9,cy-r*1.3,-r*.95,cy-r*.35);ctx.closePath();ctx.fillStyle=G(peau);ctx.fill()
 const om=mix(peau,'#2a0f1a',.55),tr=mix(ch,'#0a0608',.4)
 for(const k of [-1,1]){const X=k*r*.4,Y=cy+r*.1;ctx.globalAlpha=.3;E(X,Y-r*.02,r*.27,r*.17,om);ctx.globalAlpha=1
  if(cil||h==='ferme')ligne([X-r*.2,Y,X,Y+r*.08,X+r*.2,Y],tr,r*.06)
  else{const o2=h==='peur'?1.35:h==='mefiant'?.62:1;E(X,Y,r*.2,r*.105*o2,k<0?'#eee6dc':'#b9b0ac');E(X+r*.02,Y,r*.095,r*.1*Math.min(1.1,o2),'#1a1412');E(X-r*.02,Y-r*.035,r*.028,r*.028,'#ffffff');ligne([X-r*.21,Y-r*.02,X,Y-r*.17*o2,X+r*.21,Y-r*.01],tr,r*.055)}
  const b=Y-r*.33-(h==='peur'?r*.09:0),i=h==='colere'||h==='mefiant'?r*.13:h==='triste'||h==='peur'?-r*.12:0;ligne([X-k*r*.24,b+i,X,b-r*.06,X+k*r*.25,b-i*.3+r*.03],tr,r*.085)}
 ligne([-r*.03,cy+r*.12,r*.17,cy+r*.5,-r*.02,cy+r*.55],om,r*.05);ctx.globalAlpha=.25;P([[r*.04,cy+r*.08],[r*.2,cy+r*.52],[r*.04,cy+r*.56]],om);ctx.globalAlpha=1
 const by=cy+r*.83,q={sourire:.13,triste:-.1,colere:-.07,peur:-.03,mefiant:-.02}[h]||.02;if(h==='peur')E(0,by,r*.12,r*.07,'#3a1218');else{ligne([-r*.26,by-q*r*.5,0,by+q*r*1.4,r*.27,by-q*r*.7],mix(om,'#3a0f18',.4),r*.065);ctx.globalAlpha=.3;ligne([-r*.12,by+r*.13,0,by+r*.17,r*.12,by+r*.13],om,r*.05);ctx.globalAlpha=1}
 if(o.barbe){ctx.beginPath();ctx.moveTo(-r*.94,cy+r*.25);ctx.bezierCurveTo(-r*.86,cy+r*.9,-r*.4,cy+r*1.42,0,cy+r*1.4);ctx.bezierCurveTo(r*.4,cy+r*1.42,r*.86,cy+r*.9,r*.94,cy+r*.25);ctx.quadraticCurveTo(r*.6,cy+r*.72,r*.34,cy+r*.66);ctx.quadraticCurveTo(0,cy+r*.58,-r*.34,cy+r*.66);ctx.quadraticCurveTo(-r*.6,cy+r*.72,-r*.94,cy+r*.25);ctx.closePath();ctx.globalAlpha=.88;ctx.fillStyle=G(ch);ctx.fill();ctx.globalAlpha=1;ligne([-r*.2,by,0,by+q*r,r*.2,by],mix(om,'#000000',.2),r*.06)}
 ctx.fillStyle=G(ch,.34,.6)
 if(c==='capuche'){ctx.beginPath();ctx.moveTo(-r*.92,cy+r*1.3);ctx.bezierCurveTo(-r*1.7,cy+r*.4,-r*1.45,cy-r*1.55,0,cy-r*1.6);ctx.bezierCurveTo(r*1.45,cy-r*1.55,r*1.7,cy+r*.4,r*.92,cy+r*1.3);ctx.bezierCurveTo(r*1.12,cy+r*.3,r*1,cy-r*.85,0,cy-r*.9);ctx.bezierCurveTo(-r*1,cy-r*.85,-r*1.12,cy+r*.3,-r*.92,cy+r*1.3);ctx.closePath();ctx.fillStyle=G(ha,.34,.6);ctx.fill();ctx.globalAlpha=.42;E(0,cy-r*.45,r*.88,r*.5,'#05060a');ctx.globalAlpha=1}
 else if(c==='rase'){ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(-r*.95,cy-r*.3);ctx.bezierCurveTo(-r*.95,cy-r*1.32,r*.95,cy-r*1.32,r*.95,cy-r*.3);ctx.quadraticCurveTo(0,cy-r*.95,-r*.95,cy-r*.3);ctx.fill();ctx.globalAlpha=1}
 else if(c==='boucle'){for(let i=0;i<13;i++){const a=Math.PI*(1.02+i/12*.96)+(i%2?.04:0);E(Math.cos(a)*r*1.05,cy-r*.22+Math.sin(a)*r*.98,r*.36,r*.35,G(ch,.34,.6))}E(0,cy-r*.92,r*.8,r*.34,G(ch,.34,.6))}
 else{ctx.beginPath();ctx.moveTo(-r*1.04,cy+(c==='long'?r*.75:r*.05));ctx.bezierCurveTo(-r*1.24,cy-r*1.1,-r*.5,cy-r*1.52,r*.1,cy-r*1.42);ctx.bezierCurveTo(r*.95,cy-r*1.38,r*1.2,cy-r*.8,r*1.03,cy+(c==='long'?r*.75:r*.05));ctx.quadraticCurveTo(r*.92,cy-r*.5,r*.45,cy-r*.74);ctx.quadraticCurveTo(-r*.2,cy-r*.45,-r*.72,cy-r*.52);ctx.quadraticCurveTo(-r*.92,cy-r*.35,-r*1.04,cy+(c==='long'?r*.75:r*.05));ctx.closePath();ctx.fill();if(c==='chignon')E(r*.1,cy-r*1.5,r*.32,r*.27,G(ch,.34,.6))}
 if(o.lunettes){ctx.strokeStyle='#0c0c10';ctx.lineWidth=r*.065;for(const k of [-1,1]){ctx.beginPath();ctx.ellipse(k*r*.41,cy+r*.11,r*.3,r*.24,0,0,TAU);ctx.stroke();ctx.fillStyle='#bfe0ff1c';ctx.fill()}ctx.beginPath();ctx.moveTo(-r*.11,cy+r*.08);ctx.lineTo(r*.11,cy+r*.08);ctx.stroke()}
 if(o.casque){ctx.strokeStyle='#17171d';ctx.lineWidth=r*.17;ctx.beginPath();ctx.arc(0,cy-r*.1,r*1.28,Math.PI*1.04,Math.PI*1.96);ctx.stroke();E(-r*1.1,cy+r*.12,r*.25,r*.42,mix('#22222a',lum,.22));E(r*1.1,cy+r*.12,r*.25,r*.42,'#0e0e13')}
 ctx.restore()
}
return {lieu,portrait,halo,mix,LIEUX:Object.keys(LIEUX)}
}
// Vérifie qu'une histoire se tient : liens, impasses, indices inutiles, fins atteignables.
function controleRecit(h){
 const pb=[],S=h?.scenes||{},ids=Object.keys(S),I=h?.indices||{},per=h?.personnages||{},HUM=['neutre','sourire','triste','colere','peur','mefiant','ferme'],COI=['court','long','chignon','boucle','rase','capuche']
 if(!S[h?.debut])return ['La scène de départ « '+h?.debut+' » n’existe pas.']
 const liste=v=>v===undefined?[]:[].concat(v)
 for(const [id,p] of Object.entries(per))if(p.coiffure&&!COI.includes(p.coiffure))pb.push('Coiffure inconnue pour '+id+' : '+p.coiffure+'. Choix : '+COI.join(', '))
 for(const id of ids){const s=S[id];if(!Array.isArray(s.texte)||!s.texte.length)pb.push('La scène « '+id+' » n’a pas de texte.')
  else for(const l of s.texte){if(typeof l==='string')continue;if(!l||typeof l.dit!=='string')pb.push('Réplique illisible dans « '+id+' ».');else if(!per[l.qui])pb.push('« '+l.qui+' » parle dans « '+id+' » sans être dans personnages.');else if(l.humeur&&!HUM.includes(l.humeur))pb.push('Humeur inconnue « '+l.humeur+' ». Choix : '+HUM.join(', '))}
  if(s.qui&&!per[s.qui])pb.push('Personnage inconnu « '+s.qui+' » dans « '+id+' ».')
  if(!s.fin&&!(Array.isArray(s.choix)&&s.choix.length))pb.push('La scène « '+id+' » est une impasse : ni choix, ni fin.')
  for(const c of s.choix||[]){if(!S[c.va])pb.push('Dans « '+id+' », un choix mène à « '+c.va+' », qui n’existe pas.');if(!c.dire)pb.push('Un choix sans texte dans « '+id+' ».')}
  for(const k of [...liste(s.donne),...(s.choix||[]).flatMap(c=>[...liste(c.donne),...liste(c.si),...liste(c.sauf)])])if(!I[k])pb.push('Indice inconnu « '+k+' » dans « '+id+' ».')}
 if(pb.length)return [...new Set(pb)].slice(0,5)
 const vus=new Set(),file=[[h.debut,liste(S[h.debut].donne).sort().join()]],scenes=new Set(),blocs=new Set();let n=0
 while(file.length&&n++<6000){const [id,k]=file.pop(),cle=id+'|'+k;if(vus.has(cle))continue;vus.add(cle);scenes.add(id);const s=S[id],a=new Set(k.split(',').filter(Boolean));if(s.fin)continue;const ok=s.choix.filter(c=>permis(c,a));if(!ok.length)blocs.add(id);for(const c of ok){const b=new Set([...a,...liste(c.donne),...liste(S[c.va].donne)]);file.push([c.va,[...b].sort().join()])}}
 if(blocs.size)pb.push('Le joueur peut rester bloqué dans : '+[...blocs].slice(0,4).join(', ')+'. Garde toujours un choix sans condition.')
 if(n<6000){const perdues=ids.filter(i=>!scenes.has(i));if(perdues.length)pb.push('Scènes jamais atteignables : '+perdues.slice(0,5).join(', ')+'.')}
 const sert=new Set(ids.flatMap(i=>(S[i].choix||[]).flatMap(c=>[...liste(c.si),...liste(c.sauf)])));const inutiles=Object.keys(I).filter(i=>!sert.has(i));if(Object.keys(I).length&&inutiles.length>Object.keys(I).length/2)pb.push('Plus de la moitié des indices ne servent à rien : '+inutiles.slice(0,5).join(', ')+'. Un indice doit ouvrir un choix.')
 return pb
}
function permis(c,a){return [].concat(c.si??[]).every(k=>a.has(k))&&![].concat(c.sauf??[]).some(k=>a.has(k))}
// Transforme une histoire en jeu pour NexsTel.
function NexsRecit(x){
 const h=x.histoire,S=h.scenes,per=h.personnages||{},I=h.indices||{},liste=v=>v===undefined?[]:[].concat(v),pb=controleRecit(h);if(pb.length)throw Error(pb.join(' '))
 const fins=Object.keys(S).filter(i=>S[i].fin);let id,li,car,a,carnet=false,neuf='',tNeuf=0,tScene=0
 const met=(j,l)=>{for(const k of liste(l))if(!a.has(k)){a.add(k);neuf=I[k].nom;tNeuf=3;j.son('rare');j.score=a.size}}
 const garde=j=>j.garder('pos',{id,a:[...a]}),ligne=()=>{const v=S[id].texte[li];return typeof v==='string'?{dit:v}:v}
 function aller(j,k){id=k;li=0;car=0;tScene=0;met(j,S[k].donne);garde(j)}
 return {titre:x.titre,regle:x.regle||'',decor:x.decor,recit:true,style:'ambiance',fins:fins.length,lieu:S[h.debut].lieu,meteo:S[h.debut].meteo,
 reprend(j){const p=j.lire('pos',null);return !!(p&&S[p.id]&&!S[p.id].fin&&p.id!==h.debut)},efface(j){j.garder('pos',null)},trouvees:j=>(j.lire('fins',[])||[]).filter(f=>S[f]?.fin).length,
 debut(j){a=new Set();carnet=false;neuf='';const p=j.lire('pos',null);if(p&&S[p.id]&&!S[p.id].fin&&Array.isArray(p.a)){a=new Set(p.a.filter(k=>I[k]));id=p.id;li=0;car=0;tScene=0;j.score=a.size}else aller(j,h.debut)},
 maj(j,dt){tNeuf-=dt;tScene+=dt;if(!carnet)car+=dt*46},
 appuie(j){if(carnet){carnet=false;return}const l=ligne(),s=S[id];if(car<l.dit.length){car=l.dit.length;return}if(li<s.texte.length-1){li++;car=0;j.son('pop');return}if(s.fin){const f=new Set(j.lire('fins',[])||[]);f.add(id);j.garder('fins',[...f]);j.garder('pos',null);j.fin(s.bonne!==false,s.fin)}},
 dessine(j){
  const s=S[id],l=ligne(),q=l.qui||s.qui,p=per[q],L=j.L,H=j.H,tout=car>=l.dit.length,der=li===s.texte.length-1,ch=!carnet&&tout&&der&&!s.fin?s.choix.filter(c=>permis(c,a)).slice(0,4):[]
  j.lieu(s.lieu||'rue',s.meteo);const txt=j.couper(l.dit,L-60,17),hc=ch.length*58,hp=Math.max(118,txt.length*24+(l.qui?58:36)),y=H-16-hc-hp
  if(p)j.portrait(q==='moi'?L*.3:L*.5,Math.min(H*.72,y+30),Math.min(H*.5,330),{...p,bas:Math.max(0,y+30-H*.72),humeur:l.qui===q&&l.humeur||s.humeur||p.humeur,sens:p.sens})
  j.fonce(0,y-70,H-y+90);j.cadre(14,y,L-28,hp);let ty=y+26;if(l.qui){j.nom(per[l.qui].nom||l.qui,30,y+24,per[l.qui].couleur);ty=y+54}
  let reste=Math.floor(car);for(const v of txt){if(reste<=0)break;j.phrase(v.slice(0,reste),30,ty,!l.qui);reste-=v.length+1;ty+=24}
  if(tout&&(!der||s.fin))j.suite(L-34,y+hp-18)
  ch.forEach((c,i)=>j.bouton(c.dire,14,H-12-hc+i*58,L-28,50,()=>{met(j,c.donne);aller(j,c.va)},true,c.si?'#7a5a2c':'#2b3448'))
  if(Object.keys(I).length&&!carnet)j.bouton('Carnet '+a.size,L-112,14,98,44,()=>{carnet=true},true,'#2b3448')
  if(tNeuf>0&&!carnet){j.cadre(14,66,L-28,44);j.phrase('Noté : '+neuf,30,88,false,'#ffd08a')}
  if(tScene<.5)j.voile(1-tScene*2)
  if(carnet){j.voile(.93);j.nom('Carnet',30,56,'#ffd08a');let yy=94;if(!a.size)j.phrase('Rien pour l’instant.',30,yy,true);for(const k of [...a].slice(-9)){j.nom(I[k].nom,30,yy);yy+=22;for(const v of j.couper(I[k].detail||'',L-60,15).slice(0,2)){j.phrase(v,30,yy,true,null,15);yy+=20}yy+=12}j.bouton('Fermer',L/2-70,H-74,140,52,()=>{carnet=false},true,'#2b3448')}
 },bilan:()=>({scenes:Object.keys(S).length,fins:fins.length,indices:Object.keys(I).length,persos:Object.keys(per).length,choix:Object.values(S).filter(s=>(s.choix||[]).length>1).length})}
}
