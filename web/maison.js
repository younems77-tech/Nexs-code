// Accueil, idées proposées et créations rangées en dossiers.
const IDEES=[
{titre:'La dernière garde',genre:'histoire',lieu:'couloir',pitch:'Un veilleur de nuit entend quelqu’un marcher à l’étage fermé depuis dix ans. Il a les clés. Il n’est pas sûr de vouloir monter.',p:{coiffure:'court',barbe:true,peau:'#c99772',cheveux:'#5a4636',habit:'#2b3a4a',humeur:'mefiant'}},
{titre:'Colis 41',genre:'monde',lieu:'rue',meteo:'pluie',pitch:'Tu livres de nuit, sans poser de questions. Le colis 41 sonne. Et au bout du fil, on connaît ton prénom.',p:{coiffure:'capuche',peau:'#8a5a40',habit:'#38404a',humeur:'peur'}},
{titre:'Voisin du dessus',genre:'histoire',lieu:'chambre',meteo:'pluie',pitch:'Il laisse des mots sous ta porte. D’abord pour s’excuser du bruit. Puis pour te dire de ne pas ouvrir au gardien.',p:{coiffure:'long',peau:'#e6bd9c',cheveux:'#3a241a',habit:'#4a2f45',humeur:'mefiant'}},
{titre:'Ferraille',genre:'action',lieu:'cave',pitch:'Récupère des pièces dans une casse avant la presse. Plus ton sac est lourd, plus tu es lent. Tu rentres quand ?',p:{coiffure:'rase',peau:'#6b4330',habit:'#5a3a22',humeur:'neutre'}},
{titre:'Escorte',genre:'monde',lieu:'route',pitch:'Tu conduis un témoin jusqu’au tribunal, à l’autre bout de la ville. Il change de version à chaque feu rouge.',p:{coiffure:'court',lunettes:true,peau:'#e2c0a4',cheveux:'#8d8781',habit:'#1c1f27',humeur:'peur'}},
{titre:'Fréquence morte',genre:'histoire',lieu:'toit',pitch:'Une antenne en panne capte des messages envoyés demain. Le dernier est de toi, et il est très court.',p:{coiffure:'boucle',casque:true,peau:'#a8714f',cheveux:'#1d1412',habit:'#33424a',humeur:'triste'}},
{titre:'Quai retardé',genre:'histoire',lieu:'gare',meteo:'brume',pitch:'Quatre voyageurs, un train qui n’arrive pas, un sac sans propriétaire. Chacun jure l’avoir vu avec un autre.',p:{coiffure:'chignon',peau:'#d9a583',cheveux:'#8a8078',habit:'#3a4a44',humeur:'mefiant'}},
{titre:'Garage de nuit',genre:'action',lieu:'studio',pitch:'Trois voitures, une seule équipe, le patron qui arrive à l’aube. Répare dans le bon ordre ou perds le client.',p:{coiffure:'rase',barbe:true,peau:'#8a5a40',cheveux:'#17110f',habit:'#2f3f3a',humeur:'sourire'}},
{titre:'Double des clés',genre:'histoire',lieu:'bureau',pitch:'Serrurier, tu ouvres un appartement pour une femme pressée. Le lendemain, une autre femme te demande qui est entré chez elle.',p:{coiffure:'long',peau:'#c98a5e',cheveux:'#1b1512',habit:'#6b2530',humeur:'colere'}},
{titre:'Dernier métro',genre:'monde',lieu:'rue',meteo:'brume',pitch:'Ta sœur ne répond plus. Tu refais son trajet du soir, arrêt après arrêt, en parlant à ceux qui l’ont croisée.',p:{coiffure:'court',peau:'#d9a583',cheveux:'#2a1f1c',habit:'#20304a',humeur:'triste'}},
{titre:'Lumières basses',genre:'action',lieu:'foret',meteo:'brume',pitch:'Traverse la forêt avec une lampe presque vide. Éteindre te cache. Allumer te montre le chemin, et ce qui te suit.',p:{coiffure:'capuche',peau:'#e6bd9c',habit:'#24352f',humeur:'peur'}},
{titre:'La doublure',genre:'histoire',lieu:'studio',pitch:'Tu remplaces une animatrice célèbre pour une nuit, avec sa voix. Un auditeur appelle : il sait qu’elle est morte.',p:{coiffure:'chignon',casque:true,peau:'#e2c0a4',cheveux:'#b0713a',habit:'#5a2430',humeur:'peur'}},
{titre:'Pourboire',genre:'monde',lieu:'route',meteo:'pluie',pitch:'Une nuit de taxi, six clients, une seule règle : ce que tu entends reste dans la voiture. Jusqu’au cinquième.',p:{coiffure:'boucle',lunettes:true,peau:'#8a5a40',habit:'#2a2f3b',humeur:'neutre'}},
{titre:'Rayon 9',genre:'action',lieu:'couloir',pitch:'Range un entrepôt pendant que les étagères bougent toutes seules. Au début c’est un bug. Au niveau 6, tu n’en es plus sûr.',p:{coiffure:'court',peau:'#6b4330',cheveux:'#0f0d0c',habit:'#5a4a1c',humeur:'mefiant'}},
{titre:'Ce que dit la mer',genre:'histoire',lieu:'chambre',pitch:'Une pension vide hors saison, un registre signé de ton écriture, daté d’il y a vingt ans. Tu n’étais jamais venu.',p:{coiffure:'long',peau:'#f0c9a6',cheveux:'#8a7d70',habit:'#2f4a44',humeur:'triste'}},
{titre:'Contre-la-montre',genre:'monde',lieu:'rue',pitch:'Ambulancier privé, une ville bloquée, un cœur dans une glacière. Rouler vite l’abîme. Rouler doucement aussi.',p:{coiffure:'court',barbe:true,peau:'#c99772',cheveux:'#3a2a1f',habit:'#8a2a2a',humeur:'colere'}}]
const GENRES={monde:'Ville en 3D',histoire:'Histoire à choix',action:'Action au doigt'},LIEUX=['chambre','studio','rue','couloir','foret','bureau','toit','gare','cave','route']
// Affiche dessinée pour une idée ou une création.
function affiche(x,l=340,h=250){const c=toile(l*2,h*2),g=c.getContext('2d');try{const d=NexsSombre(g,()=>1.7),li=LIEUX.includes(x.lieu)?x.lieu:LIEUX[[...String(x.titre||'x')].reduce((a,b)=>a+b.charCodeAt(0),0)%10];g.save();g.scale(2,2);const H=l*1.55;g.translate(0,-(H-h)*.42);d.lieu(li,l,H,{meteo:x.meteo});g.restore();if(x.p){g.save();g.scale(2,2);d.portrait(l*.72,h+6,h*1.02,x.p);g.restore()}const f=g.createLinearGradient(0,h*.7,0,h*2);f.addColorStop(0,'#0a0c1200');f.addColorStop(1,'#0a0c12f2');g.fillStyle=f;g.fillRect(0,0,l*2,h*2)}catch{}return c}
let iIdee=0,pile=null
function melange(){const vues=(()=>{try{return JSON.parse(localStorage.getItem('NEXS/vues')||'[]')}catch{return []}})();const l=IDEES.map((x,i)=>({...x,i})).filter(x=>!vues.includes(x.i));pile=(l.length?l:IDEES.map((x,i)=>({...x,i}))).sort(()=>Math.random()-.5);iIdee=0;if(!l.length)try{localStorage.removeItem('NEXS/vues')}catch{}}
function vue1(x){if(x?.i===undefined)return;try{const l=JSON.parse(localStorage.getItem('NEXS/vues')||'[]');if(!l.includes(x.i))l.push(x.i);localStorage.setItem('NEXS/vues',JSON.stringify(l))}catch{}}
const versTel=()=>{if(engine!=='tel')workspace('tel',names.tel);return engine==='tel'}
function veut(x){if(!versTel())return;plan=null;if(nuage){if(!ready){view('chat');$('question').value='Fais ce jeu : '+x.titre+'. '+x.pitch;return setup()}return creer(x.titre+'. '+x.pitch+(x.genre==='monde'?' En ville, en voiture.':x.genre==='histoire'?' Une histoire à choix.':''),'Fais-moi « '+x.titre+' »')}view('chat');$('mode').value='plan';const t='Fais-moi un plan pour cette idée : « '+x.titre+' ». '+x.pitch+' Genre : '+GENRES[x.genre]+'.';if(ready&&!busy)planifier(t);else{$('question').value=t;$('question').focus();if(!ready)setup()}}
function carteIdee(){
 if(!pile)melange();const x=pile[iIdee%pile.length],d=node('div',undefined,'affiche');d.append(affiche(x));const b=node('div',undefined,'dessus');b.append(node('small',GENRES[x.genre]),node('h2',x.titre));d.append(b)
 const z=node('div',undefined,'boutons');z.append(action('Je la veux',()=>{vue1(x);veut(x)},'primary'),action('Garder',()=>{garderIdee({...x,boucle:[],brut:true});vue1(x)}),action('Suivante',()=>{vue1(x);iIdee++;if(iIdee>=pile.length)melange();accueil()}))
 const e=node('div',undefined,'idee');e.append(d,p(x.pitch),z);return e
}
async function inventer(){
 if(busy)return toast('Termine ou arrête la demande en cours.');if(!ready)return setup();if(!versTel())return;view('accueil');const wait=node('p','Je cherche trois idées pour toi…','attente');$('home').querySelector('.idee')?.before(wait)
 await occupe(wait,async signal=>{const r=await api('/chat',{engine:'tel',mode:'idees',memory:mem()+'\nDéjà créé : '+creations().map(c=>c.titre).slice(0,12).join(', ')+'\nIdées gardées : '+lireIdees().map(i=>i.titre).slice(0,12).join(', '),ask:'Trois idées neuves.'},signal),l=(C.lireJSON(r.text).idees||[]).filter(x=>x?.titre&&x?.pitch).slice(0,3).map(x=>({titre:String(x.titre).slice(0,40),pitch:String(x.pitch).slice(0,300),genre:GENRES[x.genre]?x.genre:'histoire',lieu:x.lieu,meteo:x.meteo,p:x.personnage&&typeof x.personnage==='object'?x.personnage:null}));if(!l.length)throw Error('Je n’ai rien trouvé de bon. Réessaie.');pile=[...l,...(pile||[]).slice(iIdee)];iIdee=0;accueil();return true})
}
// Créations : lues dans tous les projets, rangées par dossier.
const lireD=()=>{try{const d=JSON.parse(localStorage.getItem('NEXS/dossiers')||'{}');return {noms:Array.isArray(d.noms)?d.noms.filter(n=>typeof n==='string'):[],ou:d.ou&&typeof d.ou==='object'?d.ou:{}}}catch{return {noms:[],ou:{}}}}
const ecrireD=d=>{try{localStorage.setItem('NEXS/dossiers',JSON.stringify(d));return true}catch{toast('Plus de place sur cet appareil.');return false}}
const titreDe=(n,s)=>(s.match(/titre:\s*['"`]([^'"`\n]{1,60})/)||[])[1]||n.replace(/\.(jeu|monde)\.js$|\.(server|client)?\.?luau$/,'')
function creations(){
 garderVite();const D=lireD(),out=[],pre='NEXS/code/1/'
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(pre)||!k.endsWith('/copies'))continue;const [moteur,...r]=k.slice(pre.length,-7).split('/'),projet=r.join('/');let l=[];try{l=JSON.parse(localStorage.getItem(k))||[]}catch{}
  const groupes=new Map();for(const f of l){if(!f||typeof f.src!=='string'||['Compteur.server.luau','Compteur.cpp','Marche.jeu.js','Nuit.monde.js','Garde l’antenne.jeu.js'].includes(f.name))continue;const g=['config','serveur','client','kit'].includes(f.jeu)?f.name.replace(/ - [^-]+\.luau$/,''):f.name;(groupes.get(g)||groupes.set(g,[]).get(g)).push(f)}
  for(const [g,fs] of groupes){const id=moteur+'/'+projet+'/'+g,o=D.ou[id]||{};out.push({id,moteur,projet,g,fichiers:fs.map(f=>f.name),titre:fs.length>1?g:titreDe(g,fs[0].src),jouable:moteur==='tel'&&/\bconst\s+(jeu|monde)\s*=/.test(fs[0].src),genre:moteur==='rb'?'Roblox':moteur==='ue'?'Unreal':estMonde(fs[0].src)?GENRES.monde:/histoire:\s*\{/.test(fs[0].src)?GENRES.histoire:GENRES.action,dossier:D.noms.includes(o.d)?o.d:'',vue:/^data:image\/jpeg;base64,/.test(o.vue||'')?o.vue:'',date:o.date||0})}}
 for(const x of lireIdees('tel').concat(lireIdees('rb'))){const id='idee/'+x.titre,o=D.ou[id]||{};out.push({id,idee:x,titre:x.titre,genre:'Idée gardée',dossier:D.noms.includes(o.d)?o.d:'',vue:'',date:o.date||0})}
 return out.sort((a,b)=>b.date-a.date)
}
function noter(id,v){const D=lireD();D.ou[id]={...(D.ou[id]||{date:Date.now()}),...v};return ecrireD(D)}
async function couverture(f,blob){try{const im=await createImageBitmap(blob),n=estMonde(f.src)?1:0,w=im.width/4,c=toile(180,240);c.getContext('2d').drawImage(im,n*w,0,w,im.height,0,0,180,320);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.62));noter(engine+'/'+project+'/'+f.name,{vue:await url64(b),date:Date.now()});if(document.body.dataset.view!=='chat')rafraichir()}catch{}}
function ouvrir(c){if(busy){toast('Termine ou arrête la demande en cours.');return null}if(engine!==c.moteur||project!==c.projet)workspace(c.moteur,c.projet);return docs.find(f=>f.name===c.fichiers[0])||null}
let dossier=null
function tuile(c){const b=node('button',undefined,'tuile'),v=node('div',undefined,'vue');if(c.vue){const i=node('img');i.src=c.vue;i.alt='';v.append(i)}else v.append(affiche(c.idee||{titre:c.titre},180,220));b.append(v,node('strong',c.titre),node('small',c.genre));b.onclick=()=>fiche(c);return b}
function fiche(c){
 const l=[];if(c.idee){l.push(p(c.idee.pitch||''),action('En faire un jeu',()=>{closePop();if(c.idee.brut||nuage)return veut(c.idee);if(!versTel())return;view('chat');plan=c.idee;cartePlan(post(c.idee.avis||'On reprend cette idée.',false,'NEXS / PLAN'),c.idee)},'primary'))}
 else{if(c.jouable)l.push(action('Jouer',()=>{const f=ouvrir(c);if(f){closePop();jouer(f)}},'primary'));l.push(action('Le modifier avec Nexs',()=>{const f=ouvrir(c);if(f){closePop();changerJeu(f);view('chat');if(nuage)post('« '+c.titre+' » est ouvert. Tu veux changer quoi ?')}}));if(c.jouable)l.push(action('Garder le fichier',()=>{const f=ouvrir(c);if(f)download(c.titre.replace(/[\\/:*?"<>|]/g,'')+'.html',seul(f))}));l.push(action('Voir le code',()=>{const f=ouvrir(c);if(f){closePop();select(f)}}))}
 const D=lireD(),s=node('select');s.setAttribute('aria-label','Dossier');s.append(new Option('Sans dossier',''));for(const n of D.noms)s.append(new Option(n,n));s.append(new Option('＋ Nouveau dossier…','+'));s.value=c.dossier;s.onchange=()=>{if(s.value==='+')return nouveauDossier(n=>{noter(c.id,{d:n});closePop();dossier=n;view('boite')});noter(c.id,{d:s.value});toast(s.value?'Rangé dans « '+s.value+' ».':'Sorti du dossier.');rafraichir()}
 const q=node('label','Dossier');q.append(s);l.push(q,action('Supprimer',async()=>{if(!await oui('Supprimer « '+c.titre+' » de cet appareil ? Impossible à récupérer ensuite.','Supprimer'))return;supprimer(c);closePop();rafraichir()},'danger'));modal(c.titre,...l)
}
function supprimer(c){const D=lireD();delete D.ou[c.id];ecrireD(D);if(c.idee){for(const e of ['tel','rb'])ecrireIdees(lireIdees(e).filter(y=>y.titre!==c.titre),e);return}if(busy)return toast('Termine ou arrête la demande en cours.');const k='NEXS/code/1/'+c.moteur+'/'+c.projet;if(engine===c.moteur&&project===c.projet){docs=docs.filter(f=>f.demo||!c.fichiers.includes(f.name));if(!docs.includes(doc)){const v=document.body.dataset.view;select(docs[0]);view(v)}files();garderVite()}else{workspaces.delete(k);try{localStorage.setItem(k+'/copies',JSON.stringify(JSON.parse(localStorage.getItem(k+'/copies')||'[]').filter(f=>!c.fichiers.includes(f.name))))}catch{}}if(c.jouable)try{localStorage.removeItem('NEXS/jeu/'+c.fichiers[0])}catch{}}
function nouveauDossier(ok){const i=node('input');i.maxLength=30;i.placeholder='Nom du dossier';modal('Nouveau dossier',i,action('Créer',()=>{const n=i.value.trim();if(!n)return;const D=lireD();if(D.noms.includes(n))return toast('Ce dossier existe déjà.');D.noms.push(n);if(ecrireD(D))ok(n)},'primary'));i.focus()}
function boite(){
 const z=$('boite'),l=creations(),D=lireD();z.replaceChildren();if(!dossier||!D.noms.includes(dossier)){dossier=null;return view('accueil')}
 const t=node('div',undefined,'entete');t.append(action('‹ Accueil',()=>{dossier=null;view('accueil')},'lien'));z.append(t)
 {
  z.append(node('h1',dossier));const c=l.filter(x=>x.dossier===dossier);if(c.length){const g=node('div',undefined,'grille');c.forEach(x=>g.append(tuile(x)));z.append(g)}else z.append(p('Dossier vide. Ouvre une création et choisis ce dossier.'))
  const b=node('div',undefined,'boutons sauve');b.append(action('Renommer',()=>{const i=node('input');i.maxLength=30;i.value=dossier;modal('Renommer le dossier',i,action('Renommer',()=>{const n=i.value.trim(),D=lireD();if(!n||n!==dossier&&D.noms.includes(n))return toast('Choisis un autre nom.');D.noms=D.noms.map(x=>x===dossier?n:x);for(const o of Object.values(D.ou))if(o.d===dossier)o.d=n;ecrireD(D);dossier=n;closePop();boite()},'primary'))}),action('Supprimer le dossier',async()=>{if(!await oui('Supprimer le dossier « '+dossier+' » ? Les créations dedans sont gardées.','Supprimer'))return;const D=lireD();D.noms=D.noms.filter(x=>x!==dossier);for(const o of Object.values(D.ou))if(o.d===dossier)delete o.d;ecrireD(D);dossier=null;boite()},'danger'));z.append(b)}
}
// Sauvegarde complète : un fichier, à remettre dans la page ou dans l'appli.
function exporter(){garderVite();const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith('NEXS/')&&!k.endsWith('/brouillon'))o[k]=localStorage.getItem(k)}download('Nexs-sauvegarde.json',JSON.stringify({nexs:1,donnees:o}))}
$('sauvegarde').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>8e6)throw 0;const d=JSON.parse(await f.text());if(d?.nexs!==1||typeof d.donnees!=='object')throw 0;const l=Object.entries(d.donnees).filter(([k,v])=>k.startsWith('NEXS/')&&typeof v==='string');if(!l.length)throw 0;if(!await oui('Ajouter cette sauvegarde ? Ce qui porte le même nom sera remplacé, le reste est gardé.','Ajouter'))return
 garderVite();for(const [k,v] of l){let n=v;try{if(k.endsWith('/copies')||k.startsWith('NEXS/idees/')){const c=k.endsWith('/copies')?'name':'titre',a=JSON.parse(localStorage.getItem(k)||'[]'),b=JSON.parse(v);n=JSON.stringify([...b,...a.filter(x=>!b.some(y=>y[c]===x[c]))])}else if(k==='NEXS/dossiers'){const a=lireD(),b=JSON.parse(v);n=JSON.stringify({noms:[...new Set([...a.noms,...b.noms])],ou:{...a.ou,...b.ou}})}}catch{continue}localStorage.setItem(k,n)}docs=[];location.reload()}catch{toast('Ce fichier n’est pas une sauvegarde de Nexs.')}}
function accueil(){
 const z=$('home'),l=creations(),D=lireD();z.replaceChildren()
 const h=node('div',undefined,'salut'),d=node('div');d.append(node('h1','On fait quoi\u00a0?'),p(ready?'Dis-le-moi, je le fabrique.':'Regarde les idées, ou installe mon cerveau.'));h.append(visage.poser(84),d);h.onclick=()=>view('chat');z.append(h)
 const b=node('div',undefined,'dires'),e=node('button','Ton idée, même en trois mots…','dire');e.onclick=()=>{if(versTel()){view('chat');$('question').focus()}};b.append(e);if(vocal.possible()){const m=action('',()=>vocal.ouvrir(),'primary rondmicro');m.setAttribute('aria-label','Parler à Nexs');m.append($('micro').firstElementChild.cloneNode(true));b.append(m)}z.append(b)
 const t=node('div',undefined,'entete');t.append(node('h2','Mes créations'));if(l.length)t.append(action('＋ Dossier',()=>nouveauDossier(()=>{closePop();accueil()}),'lien'));z.append(t)
 if(D.noms.length){const g=node('div',undefined,'dossiers');for(const n of D.noms){const c=l.filter(x=>x.dossier===n),b=node('button',undefined,'dossier'),m=node('div',undefined,'mini');for(const x of c.slice(0,3)){const i=x.vue?node('img'):affiche(x.idee||{titre:x.titre},90,110);if(x.vue){i.src=x.vue;i.alt=''}m.append(i)}b.append(m,node('strong',n),node('small',c.length+(c.length>1?' créations':' création')));b.onclick=()=>{dossier=n;view('boite')};g.append(b)}z.append(g)}
 const r=l.filter(x=>!x.dossier);if(r.length){const g=node('div',undefined,'grille');r.forEach(c=>g.append(tuile(c)));z.append(g)}else if(!l.length)z.append(p('Rien pour l’instant. Ton premier jeu arrivera ici.'))
 const u=node('div',undefined,'entete');u.append(node('h2','Une idée pour toi'),action('Inventes-en d’autres',inventer,'lien'));z.append(u,carteIdee())
}
const rafraichir=()=>{const v=document.body.dataset.view;if(v==='accueil')accueil();if(v==='boite')boite()}
$('bAccueil').onclick=()=>view('accueil');$('bNexs').onclick=()=>view('chat');$('bCode').onclick=()=>view('editor')

// Recherche Wikipédia (appli seulement) : quand on la demande, avec une fiche gardée pour la prochaine fois.
const VEUTCHERCHER=/recherch|renseigne|documente|wikip|sur (internet|le net|le web)|cherche (des infos|ce que|qui|quoi)/i
const lireFiches=()=>{try{const l=JSON.parse(localStorage.getItem('NEXS/fiches')||'[]');return Array.isArray(l)?l.filter(x=>x?.titre&&typeof x.texte==='string'):[]}catch{return []}}
const plat=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
async function recherche(q,histo,wait,signal){
 if(!appli)return null
 const dire=t=>{const d=wait.querySelector('div');if(d)d.textContent=t},fiches=lireFiches(),mots=' '+plat(q).replace(/[^a-z0-9]+/g,' ')+' '
 if(!VEUTCHERCHER.test(q)){const l=fiches.filter(f=>{const t=plat(f.titre).replace(/\(.*/,'').replace(/[^a-z0-9]+/g,' ').trim();return t.length>3&&mots.includes(' '+t+' ')}).slice(0,2);return l.length?l:null}
 dire('Je cherche…');let sujet='';try{sujet=(await sample('Donne le sujet à chercher sur Wikipédia : un à quatre mots, sans phrase, sans guillemets, rien d’autre.\n\n====\n\nDiscussion : '+String(histo||'').slice(-600)+'\n\nDemande : '+q.slice(0,500),{signal,max:30})).text.split('\n').find(x=>x.trim())||''}catch(e){if(signal.aborted)throw e}
 sujet=sujet.replace(/["«»*.:]/g,' ').trim().slice(0,70)||q.slice(0,70);dire('Je lis Wikipédia : '+sujet+'…')
 let l;try{l=await appli.chercher(sujet)}catch(e){if(signal.aborted)throw e;toast(e.message);return null}
 if(signal.aborted)throw new DOMException('','AbortError')
 if(l.length)try{localStorage.setItem('NEXS/fiches',JSON.stringify([...l.map(x=>({...x,texte:x.texte.slice(0,3000)})),...fiches.filter(f=>!l.some(x=>x.url===f.url))].slice(0,60)))}catch{}
 dire('Je réfléchis avec ce que j’ai trouvé…');return l
}
function sourcesWeb(m,web,q){
 if(web?.length){const d=node('p','Sources : ');web.forEach((x,i)=>{if(!/^https:\/\/(fr|en)\.wikipedia\.org\//.test(x.url))return;const a=node('a',x.titre);a.href=x.url;a.target='_blank';if(i)d.append(', ');d.append(a)});m.append(d)}
 else if(appli&&q&&!web)m.append(action('Chercher sur Wikipédia',()=>{if(busy)return;$('mode').value='chat';$('question').value='Fais une recherche : '+q;$('send').click()}))
}
// Appli Android : un cerveau dans le téléphone, sans clé. Un service en ligne reste possible.
const Go=n=>(n/1e9).toFixed(1).replace('.',',')+' Go'
const etatCerveau=()=>{const l=appli.local();return l.etat==='cours'?'Téléchargement '+l.pourcent+' %':'Installer le cerveau'}
function suivreCerveau(maj){
 clearInterval(suivreCerveau.t);suivreCerveau.t=setInterval(async()=>{const l=appli.local();maj?.(l);if(l.etat==='cours')return void refresh();clearInterval(suivreCerveau.t);await brancher();if(l.etat==='pret'){toast('Nexs est prêt.');if($('installe')){closePop();view('chat');if($('question').value.trim()&&!busy)ask()}}else if(l.erreur)toast(l.erreur)},1000)
}
function installerCerveau(){
 const l=appli.local(),b=node('div');b.id='installe'
 if(l.impossible){modal('Le cerveau de Nexs',b,p(l.impossible),action('Utiliser un service en ligne',reglerAppli));return}
 const info=p(''),bar=node('progress');bar.max=100;const boutons=node('div',undefined,'boutons')
 const maj=l=>{bar.hidden=l.etat!=='cours';bar.value=l.pourcent;info.textContent=l.etat==='cours'?(l.attente?'En attente du Wi-Fi…':Go(l.recu)+' sur '+Go(l.total)+'. Tu peux fermer l’appli, ça continue.'):l.erreur||'';boutons.replaceChildren(...(l.etat==='cours'?[...(l.attente?[action('Continuer en 5G',()=>{appli.telechargerCerveau(true);suivreCerveau(maj)},'primary')]:[]),action('Arrêter',()=>{appli.arreterCerveau();maj(appli.local());refresh()})]:[action('Installer en Wi-Fi',()=>{appli.telechargerCerveau(false);maj(appli.local());suivreCerveau(maj)},'primary'),action('Installer en 5G',()=>{appli.telechargerCerveau(true);maj(appli.local());suivreCerveau(maj)})]))}
 b.append(p('Nexs va réfléchir directement dans ton téléphone. Pas de clé, pas de compte. Un seul téléchargement de 1,3 Go, puis ça marche même sans Internet.'),...(l.ram<5.5e9?[p('Ton téléphone a peu de mémoire. Ça peut être lent.')]:[]),bar,info,boutons);maj(l);modal('Installer le cerveau de Nexs',b,action('Plutôt un service en ligne',reglerAppli));if(l.etat==='cours')suivreCerveau(maj)
}
if(appli)addEventListener('DOMContentLoaded',()=>{if(appli.local().etat==='cours')suivreCerveau()})
const CERVEAUX=[['Google Gemini','https://generativelanguage.googleapis.com/v1beta/openai','https://aistudio.google.com/apikey',true],['OpenRouter','https://openrouter.ai/api/v1','https://openrouter.ai/keys',false],['Mistral','https://api.mistral.ai/v1','https://console.mistral.ai/api-keys',false],['Qwen sur mon PC','http://192.168.1.10:11434/v1','',false],['Autre','','',false]]
function reglerAppli(){
 const e=appli.etat(),loc=appli.local(),s=node('select'),u=node('input'),k=node('input'),m=node('select'),im=node('input'),info=p(''),lien=node('a','Créer ma clé sur le site');CERVEAUX.forEach((c,i)=>s.append(new Option(c[0],i)))
 const i0=CERVEAUX.findIndex(c=>c[1]&&c[1]===e.url);s.value=i0>=0?i0:e.url?(/^http:/.test(e.url)?3:4):0;u.type='url';k.type='password';k.autocomplete='off';im.type='checkbox';lien.target='_blank'
 const champ=(t,x)=>{const l=node('label',t);l.append(x);return l},lu=champ('Adresse',u),lm=champ('Modèle',m)
 const modeles=(l,v)=>{m.replaceChildren(new Option(l.length?'Choisis un modèle':'Cherche d’abord les modèles',''),...l.map(x=>new Option(x,x)));m.value=l.includes(v)?v:''}
 const maj=()=>{const c=CERVEAUX[s.value];u.value=c[1];lu.hidden=+s.value<3;lien.href=c[2]||'#';lien.hidden=!c[2];im.checked=c[3];k.placeholder=e.cle&&u.value===e.url?'Déjà enregistrée':'Colle ta clé';modeles([],'')}
 maj();if(e.url){u.value=e.url;im.checked=e.images;k.placeholder=e.cle?'Déjà enregistrée':'Aucune clé';if(e.modele)modeles([e.modele],e.modele)}s.onchange=maj
 const poser=()=>{const r=appli.regler(u.value,k.value,m.value,im.checked);if(r)info.textContent=r;return !r}
 const ch=action('Chercher les modèles',async()=>{if(!poser())return;info.textContent='Je cherche…';try{const l=await appli.modeles();k.value='';k.placeholder='Enregistrée';modeles(l,m.value);info.textContent=l.length?l.length+' modèles trouvés. Choisis-en un, puis enregistre.':'Aucun modèle trouvé.'}catch(x){info.textContent=x.message}})
 const li=node('label',undefined,'coche');li.append(im,document.createTextNode('Ce modèle voit les photos'))
 const v=action('Chercher une mise à jour',async()=>{v.disabled=true;const r=await appli.majour();v.disabled=false;if(r.erreur)return toast(r.erreur);if(!r.neuf)return toast('Tu as la dernière version.');if(await oui('Nexs '+r.nom+' est sortie. Je la télécharge ? Tes créations restent en place.','Télécharger'))appli.telecharger()})
 const ligne=node('details'),fi=lireFiches().length;ligne.append(node('summary','Utiliser un service en ligne'));ligne.open=!e.local||loc.etat!=='pret'
 const mien=node('div',undefined,'sauve2');mien.append(node('b','Le cerveau de Nexs'),p(e.local?loc.etat==='pret'?'Qwen 3.5, dans ton téléphone. Gratuit, sans clé, même sans Internet. Pour un gros jeu en 3D, un cerveau en ligne plus fort fera mieux.':'Pas encore installé.':'En ce moment : '+e.modele+', en ligne.'),...(loc.etat==='pret'?[...(e.local?[]:[action('Revenir au cerveau du téléphone',async()=>{appli.oublier();await brancher();closePop();toast('Nexs réfléchit dans ton téléphone.')},'primary')]),action('Supprimer le modèle ('+Go(loc.total)+')',async()=>{if(!await oui('Supprimer le cerveau de ce téléphone ? Il faudra le retélécharger.','Supprimer'))return;appli.arreterCerveau();await brancher();closePop()},'danger')]:[action('Installer dans le téléphone',installerCerveau,e.local?'primary':'')]))
 ligne.append(champ('Service',s),lien,lu,champ('Clé',k),ch,lm,li,info,action('Enregistrer',async()=>{if(!m.value)return void(info.textContent='Choisis un modèle.');if(!poser())return;await brancher();closePop();toast('Cerveau branché.')},'primary'),p('La clé reste dans ce téléphone. Tes messages partent chez le service choisi, avec ses limites et ses prix.'),...(e.url?[action('Oublier ce service et sa clé',()=>{appli.oublier();brancher();closePop();toast('Service et clé effacés.')},'danger')]:[]))
 modal('Réglages',mien,ligne,...(fi?[node('b','Fiches apprises'),p(fi+(fi>1?' sujets gardés':' sujet gardé')+' après ses recherches.'),action('Effacer les fiches',()=>{localStorage.removeItem('NEXS/fiches');closePop();toast('Fiches effacées.')})]:[]),...outils(),node('b','Version '+e.version),v)
}
