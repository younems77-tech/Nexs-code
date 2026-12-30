// Moules : le petit cerveau remplit une fiche, Nexs fabrique le jeu. Aucun code n'est demandé au modèle.
;(()=>{
const S={type:'string'},E=l=>({type:'string',enum:l}),O=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false}),A=(x,a,b)=>({type:'array',items:x,minItems:a,maxItems:b})
const LIEUX=['chambre','studio','rue','couloir','foret','bureau','toit','gare','cave','route'],COI=['court','long','chignon','boucle','rase','capuche'],HUM=['neutre','sourire','triste','colere','peur','mefiant'],OBJ=['piece','gemme','coeur','etoile','coffre','bombe','pomme','orange','fraise','banane','raisin','carotte','champignon','fleur','rocher','caisse','cadeau','cle','bouclier','epee','potion','eclair','horloge','poisson','fusee','cadenas'],HER=['humain','blob','robot','chat','lapin','ours','renard','poulet','fantome','monstre'],DEC=['prairie','ferme','foret','plage','neige','ville','nuit','espace','volcan','grotte']
const plat=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const court=(t,n,d='')=>{t=String(t??'').replace(/[*_#`]/g,'').replace(/'/g,'’').replace(/"/g,'').replace(/\s+/g,' ').trim();if(!t)return d;if(t.length<=n)return t;const c=t.slice(0,n),f=Math.max(c.lastIndexOf('. '),c.lastIndexOf('! '),c.lastIndexOf('? '),c.lastIndexOf('… '));if(f>n*.4)return c.slice(0,f+1);const e=c.slice(0,n-1);return (e.includes(' ')?e.slice(0,e.lastIndexOf(' ')):e).replace(/[,;:\s]+$/,'')+(n>40?'…':'')}
const ecrit=o=>JSON.stringify(o,null,1).replace(/^(\s*)"([a-z]\w*)":/gm,'$1$2:')
const hash=t=>[...String(t)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),un=(l,k)=>l[k%l.length],parmi=(v,l,d)=>l.includes(v)?v:d
const PERSO=O({nom:S,role:S,secret:S,coiffure:E(COI),humeur:E(HUM)})
function perso(x,d,k){const h=hash((x?.nom||d)+k);return {nom:court(x?.nom,18,d),coiffure:parmi(x?.coiffure,COI,un(COI,h)),humeur:parmi(x?.humeur,HUM,'neutre'),peau:un(['#e6bd9c','#d9a583','#c98a5e','#a8714f','#8a5a40','#6b4330'],h>>2),cheveux:un(['#1b1512','#3a241a','#5a4636','#8d8781','#b0713a'],h>>5),habit:un(['#33424a','#6b2530','#2f3f3a','#3a3350','#5a4a2c','#1c2430'],h>>7),lunettes:h%4===0,barbe:h%5===0&&!['long','chignon'].includes(x?.coiffure)}}
const LIGNE=q=>A(O({qui:E(q),dit:S}),2,4)
// Nettoie des répliques : locuteur connu, pas de doublon, jamais vide.
function lignes(l,ok,defaut,vus){const out=[];for(const x of Array.isArray(l)?l:[]){const dit=court(x?.dit,150).replace(/^[«"“]\s*|\s*[»"”]$/g,'');if(!dit||vus?.has(plat(dit)))continue;vus?.add(plat(dit));out.push(ok.includes(x.qui)?{qui:x.qui,dit}:dit)}return out.length?out.slice(0,4):[defaut]}
const paire=(c,a,b)=>{const x=court(c?.[0],48,a),y=court(c?.[1],48,b);return plat(x)===plat(y)?[a,b]:[x,y]}
const TONVRAI='Écris en français, comme des gens qui parlent vraiment : phrases courtes, sous-entendus, détails concrets. Chaque réplique dit quelque chose de nouveau. Pas de violence gratuite. "moi" est le joueur. "narration" décrit ce qu’on voit.'

// ---- Histoire : 15 scènes, 4 indices, 4 fins. Le chemin est fixe, tout le reste vient de l'idée.
const SC={ // qui : personnages présents. role : ce que la scène doit raconter.
 s1:['L',['p1'],'Le problème tombe d’un coup. p1 demande de l’aide au joueur.','Accepter de l’aider','Demander ce qu’il cache'],
 s2:['L',['p1'],'p1 se confie et lâche un détail important : i1.','Aller fouiller sur place','Aller voir l’autre personne'],
 s3:['L',['p1'],'p1 évite la question et devient nerveux. Le joueur remarque un détail bizarre.','Aller fouiller sur place','Aller voir l’autre personne'],
 s4:['C',[],'Le joueur fouille seul un endroit. Il trouve i2.','Montrer ce que tu as trouvé','Suivre le bruit derrière toi'],
 s5:['R',['p2'],'p2 répond avec assurance, mais se trompe sur un détail : i3.','Le contredire','Faire semblant de le croire'],
 s6:['R',['p2'],'p2 propose un marché ou fait comprendre qu’il vaut mieux arrêter.','Garder tout pour toi','Parler à quelqu’un'],
 s7:['R',['p3'],'p3 a tout vu et finit par parler. Il donne i4.','Lui promettre de le protéger','Lui demander de témoigner'],
 s8:['L',['p1'],'Retour chez p1. Ce qu’il a dit au début ne colle plus.','Lui poser la vraie question','Le suivre sans rien dire'],
 s9:['L',['p1'],'p1 avoue une partie de la vérité. Pas tout.','Y aller maintenant','Prendre une minute'],
 s10:['F',[],'Le joueur suit quelqu’un et comprend que tout se joue ici, ce soir.','Se montrer','Attendre encore'],
 s11:['F',['p1','p2'],'Tout le monde est là. Le joueur doit décider.','',''],
 s12:['F',['p2'],'FIN. Le joueur accuse p2 avec la preuve i3. Ce qui se passe après.','',''],
 s13:['F',['p1'],'FIN. Le joueur accuse p1 à cause de i1. Ce qui se passe après, triste ou ambigu.','',''],
 s14:['F',[],'FIN. Le joueur part sans rien dire. Des semaines plus tard, il comprend ce qu’il a laissé.','',''],
 s15:['F',['p1','p3'],'FIN. Grâce à i2 et i4, toute la vérité sort. La meilleure fin.','','']}
const VA={s1:['s2','s3'],s2:['s4','s5'],s3:['s4','s5'],s4:['s7','s6'],s5:['s6','s7'],s6:['s8','s7'],s7:['s8','s10'],s8:['s9','s10'],s9:['s11','s10'],s10:['s11','s11']},DON={s2:'i1',s4:'i2',s5:'i3',s7:'i4'}
const HISTOIRE={
 etapes:[
  {dire:'J’invente les personnages et la vérité…',max:900,schema:O({titre:S,regle:S,lieu:E(LIEUX),cachette:E(LIEUX),rencontre:E(LIEUX),lieu_final:E(LIEUX),meteo:E(['pluie','brume','orage','rien']),p1:PERSO,p2:PERSO,p3:PERSO,verite:S,i1:O({nom:S,detail:S}),i2:O({nom:S,detail:S}),i3:O({nom:S,detail:S}),i4:O({nom:S,detail:S}),accuser_p2:S,accuser_p1:S,partir:S,tout_dire:S}),
   demande:()=>'Prépare la fiche d’un jeu d’histoire à choix.\ntitre : 3 mots maximum. regle : une phrase qui donne envie. p1 demande de l’aide, p2 cache quelque chose, p3 a tout vu : trois prénoms ou noms différents. verite : ce qui s’est vraiment passé, deux phrases. i1 à i4 : quatre objets ou détails concrets qui prouvent la vérité, nom en 3 mots, detail en une phrase. accuser_p2, accuser_p1, partir, tout_dire : le texte du bouton pour chaque fin, 6 mots maximum.'},
  ...[['s1','s2','s3','s4'],['s5','s6','s7','s8'],['s9','s10','s11'],['s12','s13','s14','s15']].map((g,k)=>({dire:'J’écris les scènes… '+(k+1)+' sur 4',max:1500,
   schema:O(Object.fromEntries(g.map(s=>[s,O({...(+s.slice(1)>11?{nom_fin:S}:{}),texte:LIGNE([...SC[s][1],'moi','narration']),...(VA[s]?{choix:A(S,2,2)}:{})})]))),
   demande:f=>'Écris ces scènes de l’histoire, 2 à 4 répliques chacune.'+(k<3?' choix : ce que le joueur peut dire ou faire ensuite, 7 mots maximum chacun.':' nom_fin : le titre de la fin, 4 mots maximum.')+'\n'+g.map(s=>s+' : '+role(SC[s][2],f)+(VA[s]?' Choix 1 dans l’idée de « '+SC[s][3]+' », choix 2 dans l’idée de « '+SC[s][4]+' ».':'')).join('\n')}))],
 fabriquer(f){
  const b=f[0],s={...f[1],...f[2],...f[3],...f[4]},vus=new Set(),L={L:parmi(b.lieu,LIEUX,'chambre'),C:parmi(b.cachette,LIEUX,'cave'),R:parmi(b.rencontre,LIEUX,'rue'),F:parmi(b.lieu_final,LIEUX,'toit')},ind={},sc={}
  if(L.C===L.L)L.C=L.L==='cave'?'couloir':'cave';for(const [i,d] of [['i1','Le premier doute'],['i2','Ce qui était caché'],['i3','La contradiction'],['i4','Le témoignage']])ind[i]={nom:court(b[i]?.nom,28,d),detail:court(b[i]?.detail,120,'Quelque chose ne colle pas.')}
  for(const [id,[ou,qui,r,c1,c2]] of Object.entries(SC)){const x=s[id]||{},n=+id.slice(1),e={lieu:L[ou],texte:lignes(x.texte,[...qui,'moi'],role(r,f).replace(/^FIN\. /,''),vus)};if(b.meteo&&b.meteo!=='rien')e.meteo=b.meteo;if(qui.length)e.qui=qui.at(-1)
   if(DON[id])e.donne=DON[id];if(VA[id]){const [a,z]=paire(x.choix,c1,c2);e.choix=[{dire:a,va:VA[id][0]},{dire:z,va:VA[id][1]}];if(VA[id][0]===VA[id][1])e.choix.pop()}
   if(n===11)e.choix=[{dire:court(b.tout_dire,48,'Tout raconter, preuves en main'),va:'s15',si:['i2','i4']},{dire:court(b.accuser_p2,48,'Accuser '+nomP(b.p2,'l’autre')),va:'s12',si:'i3'},{dire:court(b.accuser_p1,48,'Accuser '+nomP(b.p1,'l’ami')),va:'s13',si:'i1'},{dire:court(b.partir,48,'Partir sans rien dire'),va:'s14'}]
   if(n>11){e.fin=court(x.nom_fin,34,['La preuve de trop','Le mauvais ami','Le silence','Toute la vérité'][n-12]);if(n===13||n===14)e.bonne=false}sc[id]=e}
  const p={p1:perso(b.p1,'Sam',1),p2:perso(b.p2,'Victor',2),p3:perso(b.p3,'Lina',3),moi:{nom:'Toi',coiffure:'capuche',peau:'#d9a583',habit:'#20242e',humeur:'neutre'}}
  return '// thème : Sombre\nconst jeu = '+ecrit({titre:court(b.titre,26,'Ce soir-là'),regle:court(b.regle,90,'Trouve ce qu’on te cache.'),style:'ambiance',histoire:{debut:'s1',personnages:p,indices:ind,scenes:sc}})+'\n'}}
const nomP=(x,d)=>court(x?.nom,18,d)
const role=(t,f)=>t.replace(/\bp([123])\b/g,(m,n)=>nomP(f[0]?.['p'+n],m)).replace(/\bi([1-4])\b/g,(m,n)=>'« '+court(f[0]?.['i'+n]?.nom,28,'un indice')+' »')

// ---- Ville en 3D : 5 missions, 3 fins.
const MONDE={
 etapes:[
  {dire:'J’invente la ville et les personnages…',max:900,schema:O({titre:S,accroche:S,metier:S,heure:E(['nuit','crepuscule','aube']),meteo:E(['pluie','sec','brume','orage']),voiture:E(['berline','citadine','sportive','van']),p1:PERSO,p2:PERSO,p3:PERSO,objet:S,verite:S,quartiers:A(S,4,4),enseignes:A(S,5,5),lieux:O({depart:S,rendez_vous:S,garage:S,cachette:S,final:S})}),
   demande:()=>'Prépare la fiche d’un jeu de ville en 3D où l’on conduit et marche.\ntitre : 3 mots maximum. accroche : une phrase qui donne envie. metier : le travail du joueur et pourquoi il est dehors. p1 est la personne qu’il transporte ou aide, p2 est son contact au téléphone et au garage, p3 veut récupérer l’objet. Trois noms différents. objet : ce que tout le monde cherche, 3 mots. verite : ce qui se passe vraiment, deux phrases. quartiers : quatre noms de quartier. enseignes : cinq noms de magasin. lieux : cinq noms de lieu, 14 lettres maximum.'},
  {dire:'J’écris les missions… 1 sur 3',max:1700,schema:O({intro:LIGNE(['p2','moi','narration']),m1:O({nom:S,rencontre:LIGNE(['p1','moi','narration']),trajet:LIGNE(['p1','moi','narration']),depart:LIGNE(['p1','moi','narration'])}),m2:O({nom:S,appel:LIGNE(['p2','moi','narration']),fuite:LIGNE(['moi','narration']),garage:LIGNE(['p2','moi','narration']),choix:A(S,2,2),suite_1:LIGNE(['p2','moi','narration']),suite_2:LIGNE(['p2','moi','narration'])})}),
   demande:f=>roleM('Écris le début, 2 à 4 répliques par morceau. intro : la nuit commence, p2 appelle. m1 : p1 monte dans la voiture, parle pendant le trajet, puis part en oubliant OBJET. m2 : p2 prévient au téléphone qu’on cherche le joueur, une voiture le suit, il se cache au garage de p2. choix 1 : ouvrir OBJET. choix 2 : le laisser fermé. nom : 4 mots maximum.',f)},
  {dire:'J’écris les missions… 2 sur 3',max:1600,schema:O({m3:O({nom:S,appel:LIGNE(['p2','moi','narration']),filature:LIGNE(['moi','narration']),a_trouver:S}),m4:O({nom:S,offre:LIGNE(['p3','moi','narration']),choix:A(S,2,2),suite_1:LIGNE(['p3','moi','narration']),suite_2:LIGNE(['p3','moi','narration'])})}),
   demande:f=>roleM('Écris le milieu, 2 à 4 répliques par morceau. m3 : p2 a repéré la voiture, le joueur la suit puis fouille la cachette. a_trouver : ce qu’il ramasse, 3 mots. m4 : p3 propose un marché pour OBJET. choix 1 : accepter. choix 2 : refuser. nom : 4 mots maximum.',f)},
  {dire:'J’écris les missions… 3 sur 3',max:1600,schema:O({m5:O({nom:S,retrouvailles:LIGNE(['p1','moi','narration']),trajet:LIGNE(['p1','p2','moi','narration']),decision:LIGNE(['p1','moi','narration']),choix:A(S,2,2),suite_1:LIGNE(['p1','moi','narration']),suite_2:LIGNE(['p1','moi','narration'])}),fin_ensemble:O({titre:S,texte:S}),fin_seul:O({titre:S,texte:S}),fin_marche:O({titre:S,texte:S})}),
   demande:f=>roleM('Écris la fin, 2 à 4 répliques par morceau. m5 : le joueur retrouve p1, apprend la vérité, puis roule contre la montre. choix 1 : aller jusqu’au bout avec p1. choix 2 : le laisser y aller sans toi. fin_ensemble, fin_seul, fin_marche (il a accepté l’offre de p3) : titre de 4 mots, texte de deux phrases qui racontent la suite.',f)}],
 fabriquer(f){
  const b=f[0],a=f[1],m=f[2],z=f[3],v=new Set(),l=(x,q,d)=>lignes(x,q,d,v),nl=(x,d)=>court(x,14,d),lx=b.lieux||{},P={p1:perso(b.p1,'Salma',1),p2:perso(b.p2,'Idir',2),p3:perso(b.p3,'Vidal',3)},n=k=>P[k].nom,ob=court(b.objet,26,'le paquet')
  const ch=(x,d1,d2,k1,k2,s1,s2,q)=>{const [t1,t2]=paire(x,d1,d2);return [{dire:t1,donne:k1,suite:l(s1,q,'C’est fait. Impossible de revenir en arrière.')},{dire:t2,donne:k2,suite:l(s2,q,'Tu gardes ça pour toi. Pour l’instant.')}]}
  const w={titre:court(b.titre,24,'Dernière course'),accroche:court(b.accroche,100,'Cette nuit, quelqu’un a laissé quelque chose dans ta voiture.'),intro:l(a.intro,['p2','moi'],'La nuit commence. Ton téléphone vibre.'),ambiance:{heure:parmi(b.heure,['nuit','crepuscule','aube'],'nuit'),meteo:parmi(b.meteo,['pluie','sec','brume','orage'],'pluie'),musique:'lente'},
   ville:{taille:6,quartiers:['centre','vieux','industrie','neon'].map((type,i)=>({nom:court(b.quartiers?.[i],18,['Le Centre','La Vieille Ville','Les Docks','Rue Neuve'][i]),type})),enseignes:(b.enseignes||[]).map(x=>court(x,16)).filter(Boolean).concat(['Le Comptoir','Laverie 24h','Tabac'])},heros:{nom:'Toi',habit:'#20242e',cheveux:'#1b1512'},voiture:{modele:parmi(b.voiture,['berline','citadine','sportive','van'],'berline'),couleur:un(['#161d29','#3a1418','#1c3026','#4a4f58'],hash(b.titre))},personnages:P,
   lieux:{depart:{nom:nl(lx.depart,'La Gare'),quartier:0},rdv:{nom:nl(lx.rendez_vous,'L’Hôtel'),quartier:1},garage:{nom:nl(lx.garage,'Le Garage'),quartier:3,type:'garage'},cache:{nom:nl(lx.cachette,'Quai 4'),quartier:2},fin:{nom:nl(lx.final,'La Place'),quartier:0}},
   courses:[[{dit:'Un client fatigué te donne une adresse et ferme les yeux.'}],[{dit:'La radio grésille. Personne ne demande de changer.'}]],
   missions:[
    {id:'m1',nom:court(a.m1?.nom,28,'La première course'),donneur:'p1',lieu:'depart',gain:45,etapes:[{type:'parler',qui:'p1',texte:l(a.m1?.rencontre,['p1','moi'],'Quelqu’un attend, l’air pressé.')},{type:'monter',qui:'p1'},{type:'aller',lieu:'rdv',dire:l(a.m1?.trajet,['p1','moi'],'Le trajet commence en silence.')},{type:'descendre',texte:l(a.m1?.depart,['p1','moi'],n('p1')+' s’en va. Sur le siège, il reste '+ob+'.')}]},
    {id:'m2',nom:court(a.m2?.nom,28,'Suivi'),si:'m1',lieu:'rdv',gain:20,etapes:[{type:'parler',qui:'p2',tel:true,texte:l(a.m2?.appel,['p2','moi'],{qui:'p2',dit:'Quelqu’un a demandé après toi. Bouge de là.'})},{type:'semer',duree:35,dire:l(a.m2?.fuite,['moi'],'Des phares, juste derrière.')},{type:'aller',lieu:'garage'},{type:'parler',qui:'p2',lieu:'garage',texte:l(a.m2?.garage,['p2','moi'],'Le rideau du garage descend derrière toi.'),choix:ch(a.m2?.choix,'L’ouvrir','Le laisser fermé','ouvert','ferme',a.m2?.suite_1,a.m2?.suite_2,['p2','moi'])}]},
    {id:'m3',nom:court(m.m3?.nom,28,'À ton tour'),si:'m2',lieu:'garage',gain:30,etapes:[{type:'parler',qui:'p2',tel:true,texte:l(m.m3?.appel,['p2','moi'],{qui:'p2',dit:'Ta voiture mystère vient de repasser. Suis-la de loin.'})},{type:'suivre',lieu:'cache',dire:l(m.m3?.filature,['moi'],'Garde tes distances.')},{type:'trouver',lieu:'cache',objet:court(m.m3?.a_trouver,26,'des papiers'),nb:3}]},
    {id:'m4',nom:court(m.m4?.nom,28,'L’offre'),si:'m3',donneur:'p3',lieu:'cache',gain:0,etapes:[{type:'parler',qui:'p3',texte:l(m.m4?.offre,['p3','moi'],n('p3')+' veut '+ob+'. Il a l’air sûr de lui.'),choix:ch(m.m4?.choix,'Accepter','Refuser','marche','refus',m.m4?.suite_1,m.m4?.suite_2,['p3','moi'])}]},
    {id:'m5',nom:court(z.m5?.nom,28,'Avant l’aube'),si:['m4','refus'],donneur:'p1',lieu:'fin',gain:60,etapes:[{type:'parler',qui:'p1',texte:l(z.m5?.retrouvailles,['p1','moi'],{qui:'p1',dit:'Je l’avais laissé exprès. Tu étais ma seule chance.'})},{type:'monter',qui:'p1'},{type:'aller',lieu:'depart',temps:160,dire:l(z.m5?.trajet,['p1','p2','moi'],'Il faut arriver avant eux.')},{type:'parler',qui:'p1',texte:l(z.m5?.decision,['p1','moi'],'C’est ici. Tu peux encore faire demi-tour.'),choix:ch(z.m5?.choix,'Y aller ensemble','Attendre ici','ensemble','seul',z.m5?.suite_1,z.m5?.suite_2,['p1','moi'])},{type:'descendre'}]}],
   fins:[['ensemble','fin_ensemble','Jusqu’au bout','Vous y allez à deux. Le lendemain, toute la ville en parle.'],['seul','fin_seul','Sans toi','Tu apprends la suite plus tard, comme tout le monde.'],['marche','fin_marche','Le prix du silence','L’argent est là. Le reste, tu essaies de ne pas y penser.']].map(([si,k,t,x])=>({si,titre:court(z[k]?.titre,30,t),texte:court(z[k]?.texte,220,x),...(si==='marche'?{bonne:false}:{})}))}
  return '// thème : Sombre\nconst monde = '+ecrit(w)+'\n'}}
const roleM=(t,f)=>role(t,f).replaceAll('OBJET','« '+court(f[0]?.objet,26,'le paquet')+' »')

// ---- Action : une mécanique solide au choix, habillée par l'idée.
const MECA={attrape:'des objets tombent du ciel, on déplace le héros pour attraper les bons et éviter les mauvais',esquive:'on court et on change de file pour ramasser et éviter',tape:'des choses surgissent, on tape vite les bonnes et surtout pas les mauvaises',tir:'le héros lance des projectiles sur des ennemis qui descendent'}
const ACTION={
 etapes:[{dire:'Je choisis le jeu, le héros et les niveaux…',max:900,schema:O({titre:S,regle:S,mecanique:E(Object.keys(MECA)),heros:E(HER),chapeau:E(['aucun','couronne','paille','casquette','toque','bonnet','casque','sorcier']),bons:A(E(OBJ),3,3),mauvais:E(OBJ),ennemi:E(HER),niveaux:A(O({nom:S,decor:E(DEC)}),5,5),achat_aide:S,achat_vie:S,achat_bonus:S,bravo:S,rate:S}),
  demande:()=>'Prépare la fiche d’un jeu d’action au doigt.\ntitre : 3 mots maximum. regle : une phrase courte à l’impératif.\nmecanique, choisis celle qui colle le mieux à l’idée :\n'+Object.entries(MECA).map(([k,v])=>'- '+k+' : '+v).join('\n')+'\nheros, bons, mauvais, ennemi : ce qui ressemble le plus à l’idée. mauvais n’est pas dans bons. niveaux : cinq endroits différents qui racontent une progression, nom de 4 mots maximum. achat_aide, achat_vie, achat_bonus : trois améliorations de boutique dans le thème, 3 mots maximum. bravo et rate : une phrase drôle.'}],
 fabriquer(f){
  const b=f[0],bons=[...new Set((b.bons||[]).filter(x=>OBJ.includes(x)))],mv=parmi(b.mauvais,OBJ,'bombe'),k=parmi(b.mecanique,Object.keys(MECA),'attrape');let g=bons.filter(x=>x!==mv);if(!g.length)g=['etoile','piece'].filter(x=>x!==mv)
  const F={k,heros:parmi(b.heros,HER,'blob'),chapeau:b.chapeau&&b.chapeau!=='aucun'?b.chapeau:undefined,bons:g,mauvais:mv,ennemi:parmi(b.ennemi,HER,'monstre'),bravo:court(b.bravo,60,'Bien joué !'),rate:court(b.rate,60,'Raté. Améliore-toi et reviens.')},noms=['Échauffement','Ça se corse','Mauvais temps','Sous pression','Le grand final']
  const but=[{attrape:'Attrape ',esquive:'Ramasse ',tape:'Tape ',tir:'Touche '}[k],{attrape:' objets.',esquive:' objets sans tomber.',tape:' cibles.',tir:' ennemis.'}[k]],plus=['',' Ça va plus vite.',' Le vent pousse.',' Deux fois plus de pièges.',' Tout à la fois.'],obj=[10,15,20,25,32]
  const niveaux=obj.map((objectif,i)=>({nom:court(b.niveaux?.[i]?.nom,26,noms[i]),but:but[0]+objectif+but[1]+plus[i],decor:parmi(b.niveaux?.[i]?.decor,DEC,un(DEC,hash(b.titre)+i)),objectif,duree:50+i*5,vitesse:[1,1.2,1.3,1.4,1.55][i],rythme:[.95,.8,.72,.64,.55][i],pieges:[.18,.24,.28,.42,.4][i],vent:i===2||i===4?1:0}))
  const boutique=[{id:'aide',nom:court(b.achat_aide,22,'Coup de main'),detail:{attrape:'Attrape de plus loin.',esquive:'Ramasse aussi à côté.',tape:'Les cibles restent plus longtemps.',tir:'Tire plus vite.'}[k],icone:'aimant',prix:[30,70,140,260]},{id:'vie',nom:court(b.achat_vie,22,'Peau dure'),detail:'Une erreur de plus autorisée.',icone:'coeur',prix:[50,120,240]},{id:'bonus',nom:court(b.achat_bonus,22,'Poches pleines'),detail:'Chaque réussite rapporte plus.',icone:'piece',prix:[40,90,180,320]}]
  return '// thème : '+(b.theme||'Cartoon')+'\nconst F = '+JSON.stringify(F)+'\nconst jeu = {\n  titre: '+JSON.stringify(court(b.titre,24,'Attrape tout'))+',\n  regle: '+JSON.stringify(court(b.regle,80,'Attrape les bons, évite les mauvais.'))+',\n  heros: F.heros,\n  niveaux: '+JSON.stringify(niveaux)+',\n  boutique: '+JSON.stringify(boutique)+',\n'+BASE+MOTEURS[k]+'}\n'}}
const BASE=`  accueil(j) {
    const y = j.H * 0.52
    j.heros(F.heros, j.L / 2, y, 128, { humeur: 'joie', chapeau: F.chapeau, marche: j.t * 4 })
    F.bons.forEach((o, i) => j.objet(o, 80 + i * 100, y - 150 + Math.sin(j.t * 3 + i) * 8, 40))
  },
  debut(j) {
    this.x = j.L / 2; this.but = this.x; this.file = 1; this.l = []; this.tirs = []; this.pris = 0; this.serie = 0
    this.vies = 3 + j.niv('vie'); this.prochain = 0.5; this.humeur = 'content'; this.th = 0; this.pas = 0; this.rate = 0; this.tir = 0; this.sens = 1
    this.sol = j.H * 0.86
  },
  reussi(j, x, y) {
    this.pris++; this.serie++; this.humeur = 'joie'; this.th = 0.6
    j.score += 10 * Math.min(5, this.serie)
    if (this.serie % 4 === 0) { j.gagne(4 + j.niv('bonus') * 2, x, y - 40); j.gain('Série x' + Math.min(5, this.serie), j.L / 2, j.H * 0.3); j.son('rare') } else { j.gagne(1 + j.niv('bonus'), x, y - 30); j.son('bien') }
    j.eclats(x, y, '#ffcf3f', 10); j.vibre(10)
  },
  touche(j, x, y) {
    this.vies--; this.serie = 0; this.humeur = 'peur'; this.th = 0.9
    j.gain('Aïe !', x, y - 40, '#ff8a7a'); j.son('mal'); j.secousse(9); j.vibre(40)
  },
  suite(j, dt) {
    this.th -= dt; if (this.th <= 0) this.humeur = 'content'
    const reste = Math.ceil(j.n.duree - j.t)
    j.hud = { But: this.pris + '/' + j.n.objectif, Vies: Math.max(0, this.vies), Temps: Math.max(0, reste) }
    if (this.pris >= j.n.objectif) { const e = this.vies >= 3 + j.niv('vie') ? 3 : this.vies > 1 ? 2 : 1; j.gagne(20 + j.niveau * 12 + e * 8); return j.fin(true, F.bravo, e) }
    if (this.vies <= 0 || reste <= 0) j.fin(false, F.rate)
  },
`
const MOTEURS={
attrape:`  appuie(j, x) { this.but = x },
  glisse(j, x) { this.but = x },
  maj(j, dt) {
    const d = j.borne(this.but, 34, j.L - 34) - this.x
    this.x += j.borne(d, -620 * dt, 620 * dt); if (Math.abs(d) > 3) { this.sens = Math.sign(d); this.pas += dt * 14 } else this.pas = 0
    this.prochain -= dt
    if (this.prochain <= 0) { const p = j.hasard(0, 1) < j.n.pieges; this.l.push({ x: j.hasard(34, j.L - 34), y: 84, p, o: p ? F.mauvais : j.choix(F.bons), v: j.hasard(150, 210) * j.n.vitesse, w: j.n.vent * j.hasard(-60, 60) }); this.prochain = j.n.rythme * j.hasard(0.7, 1.2) }
    for (const o of this.l) {
      o.y += o.v * dt; o.x += o.w * dt; if (o.x < 24 || o.x > j.L - 24) o.w *= -1
      const r = o.p ? 34 : 46 + j.niv('aide') * 9
      if (!o.fini && Math.abs(o.x - this.x) < r && o.y > this.sol - 96 && o.y < this.sol - 4) { o.fini = true; if (o.p) this.touche(j, o.x, o.y); else this.reussi(j, o.x, o.y) }
    }
    for (const o of this.l) if (!o.fini && o.y >= j.H + 30) { o.fini = true; if (!o.p) { this.serie = 0; if (++this.rate % 5 === 0) this.touche(j, this.x, this.sol - 60) } }
    this.l = this.l.filter((o) => !o.fini)
    this.suite(j, dt)
  },
  dessine(j) {
    for (const o of this.l) j.objet(o.o, o.x, o.y, o.p ? 42 : 38)
    j.heros(F.heros, this.x, this.sol, 104, { humeur: this.humeur, chapeau: F.chapeau, marche: this.pas, sens: this.sens })
  },
`,
esquive:`  voie(j, i) { return j.L / 2 + (i - 1) * 108 },
  appuie(j, x) { const v = x < this.x - 30 ? -1 : x > this.x + 30 ? 1 : x < j.L / 2 ? -1 : 1; this.file = j.borne(this.file + v, 0, 2); this.sens = v; j.son('pop') },
  maj(j, dt) {
    const c = this.voie(j, this.file); this.x += (c - this.x) * Math.min(1, dt * 14); this.pas += dt * 14
    this.prochain -= dt
    if (this.prochain <= 0) {
      const a = Math.floor(j.hasard(0, 3)); this.l.push({ f: a, y: 70, p: false, o: j.choix(F.bons), w: 0 })
      if (j.hasard(0, 1) < j.n.pieges * 2.2) { const b = (a + 1 + Math.floor(j.hasard(0, 2))) % 3; this.l.push({ f: b, y: 70, p: true, o: F.mauvais, w: j.n.vent && j.hasard(0, 1) < 0.4 ? 1 : 0 }) }
      this.prochain = j.n.rythme * 1.15
    }
    for (const o of this.l) {
      o.y += 270 * j.n.vitesse * dt; if (o.w && o.y > j.H * 0.4) { o.f = (o.f + 1) % 3; o.w = 0 }
      const dx = Math.abs(this.voie(j, o.f) - this.x)
      if (!o.fini && o.y > this.sol - 80 && o.y < this.sol - 6 && dx < (o.p ? 44 : 50 + j.niv('aide') * 18)) { o.fini = true; if (o.p) this.touche(j, this.x, o.y); else this.reussi(j, this.voie(j, o.f), o.y) }
    }
    this.l = this.l.filter((o) => !o.fini && o.y < j.H + 40)
    this.suite(j, dt)
  },
  dessine(j) {
    for (let i = 0; i < 3; i++) j.rect(this.voie(j, i) - 48, 96, 96, j.H, '#00000024', 20)
    for (const o of this.l) j.objet(o.o, this.voie(j, o.f), o.y, 46)
    j.heros(F.heros, this.x, this.sol, 104, { humeur: this.humeur, chapeau: F.chapeau, marche: this.pas, sens: this.sens })
  },
`,
tape:`  place(j, i) { return { x: 66 + (i % 3) * 114, y: j.H * 0.3 + Math.floor(i / 3) * 118 } },
  appuie(j, x, y) {
    let c = null
    for (const o of this.l) { const p = this.place(j, o.i); if (!o.fini && Math.abs(p.x - x) < 54 && Math.abs(p.y - y) < 56) c = o }
    if (!c) { this.serie = 0; return }
    c.fini = true; const p = this.place(j, c.i); if (c.p) this.touche(j, p.x, p.y); else this.reussi(j, p.x, p.y)
  },
  maj(j, dt) {
    this.prochain -= dt
    if (this.prochain <= 0) {
      const libres = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !this.l.some((o) => o.i === i))
      if (libres.length) { const p = j.hasard(0, 1) < j.n.pieges, v = (1.7 + j.niv('aide') * 0.3) / j.n.vitesse; this.l.push({ i: j.choix(libres), p, o: p ? F.mauvais : j.choix(F.bons), t: v, max: v }) }
      this.prochain = j.n.rythme * (j.n.vent ? j.hasard(0.4, 1.3) : 0.9)
    }
    for (const o of this.l) { o.t -= dt; if (o.t <= 0 && !o.fini) { o.fini = true; if (!o.p) { this.serie = 0; if (++this.rate % 4 === 0) this.touche(j, this.place(j, o.i).x, this.place(j, o.i).y) } } }
    this.l = this.l.filter((o) => !o.fini)
    this.suite(j, dt)
  },
  dessine(j) {
    for (let i = 0; i < 9; i++) { const p = this.place(j, i); j.boite(p.x - 50, p.y - 50, 100, 100, '#ffffff66', 24) }
    for (const o of this.l) { const p = this.place(j, o.i), s = Math.min(1, (o.max - o.t) * 7, o.t * 7); j.objet(o.o, p.x, p.y - 4, 66 * s); j.barre(p.x - 32, p.y + 36, 64, 8, o.t / o.max, o.p ? '#e8434f' : '#58b04c') }
    j.heros(F.heros, j.L / 2, j.H * 0.96, 96, { humeur: this.humeur, chapeau: F.chapeau })
  },
`,
tir:`  appuie(j, x) { this.but = x },
  glisse(j, x) { this.but = x },
  maj(j, dt) {
    const d = j.borne(this.but, 34, j.L - 34) - this.x
    this.x += j.borne(d, -560 * dt, 560 * dt); if (Math.abs(d) > 3) { this.sens = Math.sign(d); this.pas += dt * 14 } else this.pas = 0
    this.tir -= dt; if (this.tir <= 0) { this.tirs.push({ x: this.x, y: this.sol - 104 }); this.tir = 0.52 / (1 + j.niv('aide') * 0.28) }
    this.prochain -= dt
    if (this.prochain <= 0) { const dur = j.hasard(0, 1) < j.n.pieges; this.l.push({ x: j.hasard(44, j.L - 44), y: 110, pv: dur ? 3 : 1, dur, a: j.hasard(0, 6), v: (dur ? 42 : 62) * j.n.vitesse }); this.prochain = j.n.rythme * 1.5 }
    for (const t of this.tirs) { t.y -= 560 * dt; for (const e of this.l) if (!t.fini && e.pv > 0 && Math.abs(e.x - t.x) < 36 && Math.abs(e.y - 34 - t.y) < 42) { t.fini = true; e.pv--; e.choc = 0.15; j.son('pop'); if (e.pv <= 0) this.reussi(j, e.x, e.y - 30) } }
    for (const e of this.l) { e.y += e.v * dt; e.a += dt * 2; e.x = j.borne(e.x + Math.cos(e.a) * (j.n.vent ? 80 : 26) * dt, 40, j.L - 40); e.choc = Math.max(0, (e.choc || 0) - dt); if (e.pv > 0 && e.y > this.sol - 40) { e.pv = 0; this.touche(j, e.x, e.y) } }
    this.tirs = this.tirs.filter((t) => !t.fini && t.y > 70); this.l = this.l.filter((e) => e.pv > 0)
    this.suite(j, dt)
  },
  dessine(j) {
    for (const t of this.tirs) j.objet(F.bons[0], t.x, t.y, 24)
    for (const e of this.l) { j.heros(F.ennemi, e.x, e.y, e.dur ? 92 : 70, { humeur: e.choc ? 'peur' : 'colere', cle: Math.round(e.v), couleur: e.dur ? '#7a3b8f' : undefined }); if (e.dur) j.barre(e.x - 26, e.y - 100, 52, 8, e.pv / 3, '#e8434f') }
    j.heros(F.heros, this.x, this.sol, 104, { humeur: this.humeur, chapeau: F.chapeau, marche: this.pas, sens: this.sens })
  },
`}
const MOULES={histoire:HISTOIRE,monde:MONDE,action:ACTION}
// Le genre se lit dans la phrase. Une histoire ou une ville se reconnaît à ses mots.
function genre(t){t=' '+plat(t)+' ';if(/\b(3d|villes?|monde ouvert|voitures?|taxi|conduire|conduis|rouler|roule|livreur|livraisons?|chauffeur|gta|quartiers?)\b/.test(t))return 'monde';if(/\b(histoires?|enquetes?|mysteres?|dialogues?|choix|horreur|drame|radio|recit|roman|detective|policier|meurtre|disparu\w*|secrets?|hante\w*|fantastique|suspense|thriller|visual novel)\b/.test(t))return 'histoire';return 'action'}
function messages(g,k,idee,faites,plus){
 const m=MOULES[g].etapes[k],b=faites[0]
 return 'Tu écris pour un jeu vidéo. Tu remplis une fiche en JSON, rien d’autre. Reste collé à l’idée de la personne et invente des détails précis. '+TONVRAI+'\n\n====\n\nIdée de la personne : '+String(idee).slice(0,900)+(plus?'\nConsigne en plus : '+String(plus).slice(0,500):'')+(b?'\n\nFiche déjà décidée, respecte-la :\n'+JSON.stringify(Object.fromEntries(Object.entries(b).filter(([k])=>!['coiffure','lieu','cachette','rencontre','lieu_final','meteo','enseignes'].includes(k)))).slice(0,2600):'')+'\n\nTravail\n'+m.demande(faites)
}
globalThis.NexsMoules={MOULES,genre,messages,court,plat}
})()
