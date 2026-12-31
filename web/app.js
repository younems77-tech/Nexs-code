'use strict'
const $=id=>document.getElementById(id)
const token=document.querySelector('[name=token]').content, offline=token==='offline', nuage=token==='claude', C=globalThis.NexsCoeur,appli=window.NexsAppli
let sample=null,saver=null,plan=null
let engine='rb',project='Blob Ranch',docs=[],doc,ready=false,busy=false,controller,stamp=0,local=true
const tones=['Directe','Pédagogue','Créative']
function tone(){
 try{return tones.includes(localStorage.getItem('nexs-tone'))?localStorage.getItem('nexs-tone'):tones[0]}catch{return tones[0]}
}
const synth=window.speechSynthesis
const voices=()=>synth?.getVoices().filter(v=>v.localService&&/^fr([-_]|$)/i.test(v.lang))||[]
function speak(text){
 const available=voices()
 if(!available.length)return toast('Aucune voix française locale détectée. Vérifie les voix installées sur ton appareil.')
 if(synth.speaking||synth.pending){synth.cancel();return}
 let preferred=''
 try{preferred=localStorage.getItem('nexs-voice')}catch{}
 const speech=new SpeechSynthesisUtterance(text.slice(0,2000))
 speech.voice=available.find(v=>v.voiceURI===preferred)||available[0]
 speech.lang=speech.voice.lang
 speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))toast('Lecture indisponible sur cet appareil.')}
 synth.speak(speech)
}
$('persona').onclick=()=>{
 const style=node('select'),vo=node('select')
 for(const choice of tones)style.append(new Option(choice,choice))
 style.value=tone()
 function update(){
  vo.replaceChildren()
  for(const v of voices())vo.append(new Option(v.name,v.voiceURI))
  if(!vo.length)vo.append(new Option('Aucune voix française locale',''))
  try{const id=localStorage.getItem('nexs-voice');if(voices().some(v=>v.voiceURI===id))vo.value=id}catch{}
 }
 update()
 modal('Personnalité et voix',p(nuage?'Sa façon de répondre.':'Ton préféré pour les réponses du modèle local sur PC.'),style,p('Voix locale facultative. Lecture uniquement sur demande, dans la limite de 2 000 caractères.'),vo,action('Écouter cette voix',()=>{try{localStorage.setItem('nexs-voice',vo.value)}catch{}synth?.cancel();speak('Salam, moi c’est Nexs. Dis-moi ton idée, je m’occupe du reste.')}),action('Actualiser les voix',update),action('Enregistrer',()=>{
 try{localStorage.setItem('nexs-tone',style.value);localStorage.setItem('nexs-voice',vo.value);closePop()}catch{toast('Stockage local indisponible.')}
 },'primary'))
}
const workspaces=new Map(),names={rb:'Blob Ranch',ue:'Unreal • Atelier',tel:'Mes jeux'}
const ext=()=>engine==='tel'?/\.(js|txt)$/i:engine==='rb'?/\.(lua|luau|txt)$/i:/\.(cpp|h|hpp|inl|cs|ini|py|uproject|uplugin|json|txt|usf|ush)$/i
function toast(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,5200)}
function oui(q,ok){return new Promise(done=>{const d=$('oui');$('ouiq').textContent=q;$('ouiok').textContent=ok;let v=false;$('ouiok').onclick=()=>{v=true;d.close()};$('ouino').onclick=()=>d.close();d.onclose=()=>done(v);d.showModal()})}
function rich(txt){
 const box=node('div');txt.split(/```\w*[ \t]*\n?/).forEach((part,i)=>{
  if(i%2){const pre=node('pre',part.replace(/\s+$/,''));box.append(pre,action('Copier',()=>copier(part)));return}
  part.split(/(\*\*[^*\n]+\*\*)/).forEach(b=>{if(b)box.append(/^\*\*.+\*\*$/.test(b)?node('strong',b.slice(2,-2)):document.createTextNode(b.replace(/^#{1,4} /gm,'')))})
 });return box
}
async function copier(t){try{await navigator.clipboard.writeText(t);toast('Copié.')}catch{const f=node('textarea');f.value=t;modal('Sélectionne tout et copie',f);f.select()}}
function node(tag,text,cls=''){let e=document.createElement(tag);e.className=cls;if(text!==undefined)e.textContent=text;return e}
function action(txt,fn,cls=''){const e=node('button',txt,cls);e.onclick=fn;return e}
function key(){return 'NEXS/code/1/'+engine+'/'+project}
function mem(){try{return localStorage.getItem(key())||''}catch{local=false;return ''}}
function saveMem(x){try{localStorage.setItem(key(),x);return true}catch{local=false;return false}}
function modal(title,...items){$('topic').textContent=title;$('body').replaceChildren(...items);if(!$('pop').open)$('pop').showModal();$('pop').scrollTop=0}
const closePop=()=>$('pop').close()
$('dismiss').onclick=closePop
const p=t=>node('p',t)
function view(tab){document.body.dataset.view=tab;for(const [id,name]of Object.entries({showFiles:'files',showAssist:'chat',showEditor:'editor',bAccueil:'accueil',bNexs:'chat',bCode:'editor'}))$(id).classList.toggle('active',name===tab||id==='bCode'&&tab==='files'||id==='bAccueil'&&tab==='boite');if(typeof rafraichir==='function')rafraichir()}
$('showFiles').onclick=()=>view('files');$('showAssist').onclick=()=>view('chat');$('showEditor').onclick=()=>view('editor')
const IA=()=>appli?(appli.etat().modele||'aucun cerveau'):nuage?'Claude, sur les serveurs de Claude':offline?'Aperçu sans IA':'Qwen, sur ton PC'
const signe=m=>{m._d&&(m._d.ia=IA());m.append(node('small','Réponse de '+IA(),'ia'));retenir();return m}
// La discussion revient après une coupure ou une page fermée. Rien ne sort de cet appareil.
function retenir(){clearTimeout(retenir.t);retenir.t=setTimeout(()=>{const l=[...$('feed').children].filter(e=>e._d?.txt&&!e._d.attente).slice(-30).map(e=>({...e._d,txt:e._d.txt.slice(0,6000)}));try{l.length?localStorage.setItem(key()+'/fil',JSON.stringify(l)):localStorage.removeItem(key()+'/fil')}catch{}},300)}
function reprendreFil(){let l=[];try{l=JSON.parse(localStorage.getItem(key()+'/fil')||'[]')}catch{}if(!Array.isArray(l))return 0;for(const d of l){if(!d||typeof d.txt!=='string')continue;const m=post(d.txt,!!d.me,typeof d.title==='string'?d.title:'NEXS');if(d.plan?.titre&&Array.isArray(d.plan.boucle)){plan=d.plan;cartePlan(m,d.plan)}if(d.ia){m._d.ia=d.ia;m.append(node('small','Réponse de '+d.ia,'ia'))}}return l.length}
function post(txt,me=false,title='NEXS'){
 const e=node('div',undefined,'post'+(me?' me':''));e._d={txt,me,title};retenir();e.append(node('b',me?'TOI':title),me?node('div',txt):rich(txt));if(txt&&!me&&!txt.startsWith('Lecture de ')&&synth){const b=action(nuage?'':'Lire / Stop',()=>speak(txt),'lire');b.setAttribute('aria-label','Lire à voix haute');e.append(b)};$('feed').append(e);bottom();return e
}
// Photos et vidéos : seulement avec le cerveau Claude. Une vidéo devient deux planches de six images.
let joints=[],imagesMax=0,rates=[],perdu=false // rates : fichiers illisibles, perdu : aucune ancienne image à leur place
const nomJ=l=>l.map(x=>x.info).join(' ; ')
const versJpeg=c=>new Promise((ok,ko)=>c.toBlob(b=>b?ok(b):ko(Error('Image illisible.')),'image/jpeg',.85))
const url64=b=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(b)})
function toile(l,h){const c=node('canvas');c.width=Math.max(1,Math.round(l));c.height=Math.max(1,Math.round(h));return c}
async function lirePhoto(f){
 let im;try{im=await createImageBitmap(f)}catch{throw Error('Je n’arrive pas à lire « '+f.name+' ». Essaie en JPEG ou PNG, ou fais une capture.')}
 const k=Math.min(1,1500/Math.max(im.width,im.height)),c=toile(im.width*k,im.height*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);im.close?.()
 const b=await versJpeg(c);return {type:'photo',blobs:[b],vue:await url64(b),info:'photo'}
}
async function lireVideo(f){
 const v=node('video'),u=URL.createObjectURL(f);v.muted=true;v.playsInline=true;v.preload='auto'
 const attend=(ev,ms=9000)=>new Promise((ok,ko)=>{const t=setTimeout(()=>ko(Error('x')),ms);v.addEventListener(ev,()=>{clearTimeout(t);ok()},{once:true});v.addEventListener('error',()=>{clearTimeout(t);ko(Error('x'))},{once:true})})
 try{
  const pret=attend('loadeddata');v.src=u;v.load();await pret
  if(!Number.isFinite(v.duration)){const p=attend('seeked');v.currentTime=1e7;await p}
  const d=v.duration;if(!(d>0)||!v.videoWidth)throw Error('x')
  const k=Math.min(1,520/Math.max(v.videoWidth,v.videoHeight)),l=Math.round(v.videoWidth*k),h=Math.round(v.videoHeight*k),blobs=[]
  for(let q=0;q<2;q++){const c=toile(l*3+8,(h+24)*2+4),x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,c.width,c.height)
   for(let i=0;i<6;i++){const t=Math.min(d-.05,d*(q*6+i+.5)/12),p=attend('seeked');v.currentTime=Math.max(0,t);await p;const a=(i%3)*(l+4),b=Math.floor(i/3)*(h+28);x.drawImage(v,a,b+24,l,h);x.fillStyle='#fff';x.font='700 15px system-ui';x.fillText(t.toFixed(1)+' s',a+7,b+17)}
   blobs.push(await versJpeg(c))}
  const s=Math.round(d);return {type:'vidéo',blobs,vue:await url64(blobs[0]),info:'vidéo de '+(s>=60?Math.floor(s/60)+' min '+s%60+' s':s+' s')+', montrée par 12 images dans l’ordre sur 2 planches, l’heure écrite au-dessus de chaque image, sans le son'}
 }catch{throw Error('Je n’arrive pas à lire « '+f.name+' ». Envoie des captures de la vidéo à la place.')}
 finally{v.removeAttribute('src');v.load();URL.revokeObjectURL(u)}
}
function vignette(x,oter){const d=node('div',undefined,'joint'),i=node('img');i.src=x.vue;i.alt=x.type;d.append(i);if(x.type!=='photo')d.append(node('i','vidéo'));if(oter){const b=action('✕',oter);b.setAttribute('aria-label','Retirer');d.append(b)}return d}
function voirJoints(){$('joints').replaceChildren(...joints.map(x=>vignette(x,()=>{joints=joints.filter(y=>y!==x);voirJoints()})),...rates.map(n=>{const d=node('div',undefined,'joint rate');d.append(node('span','Illisible : '+n));const b=action('✕',()=>{rates=rates.filter(y=>y!==n);voirJoints()});b.setAttribute('aria-label','Retirer');d.append(b);return d}))}
$('joindre').onclick=()=>{
 if(!nuage)return toast('Qwen, le cerveau de la version PC, ne voit pas les images. Ouvre la version téléphone de Nexs pour ça.')
 if(!imagesMax)return toast(sample?(appli?'Ce cerveau est réglé sans images. Tu peux changer ça dans Réglages.':'Les images ne sont pas disponibles ici.'):'Le cerveau n’est pas encore connecté.');$('medias').click()
}
async function joindre(l){
 if($('joindre').disabled)return toast('Attends que la pièce en cours soit prête.')
 rates=[];perdu=false;voirJoints()
 for(const f of l){
  const vid=/^video\//.test(f.type)||/\.(mp4|mov|webm|m4v)$/i.test(f.name),prend=joints.reduce((n,x)=>n+x.blobs.length,0)
  if(prend+(vid?2:1)>Math.min(6,imagesMax)){toast('C’est le maximum pour un message.');break}
  $('joindre').disabled=true;$('joindre').textContent=vid?'Je regarde…':'…';$('plus').textContent='…'
  try{joints.push(vid?await lireVideo(f):await lirePhoto(f));voirJoints()}catch(e){toast(e.message);rates.push(f.name);perdu=true;voirJoints()}finally{$('joindre').disabled=false;$('joindre').textContent='＋ Photo / vidéo';$('plus').textContent='＋'}
 }
}
$('medias').onchange=e=>{const l=[...e.target.files];e.target.value='';joindre(l)}
// Une longue idée passe en entier. Au-delà, on le dit au lieu de couper en silence.
const longueur=()=>$('question').maxLength=nuage&&!petit()?6000:1600
$('question').addEventListener('focus',longueur)
$('question').addEventListener('paste',e=>{const q=$('question'),max=longueur(),t=(e.clipboardData?.getData('text')||'').replace(/\r\n?/g,'\n');if(q.value.length-(q.selectionEnd-q.selectionStart)+t.length>max)toast('Texte trop long : j’ai gardé le début, '+max+' caractères au total. Envoie la suite après.')})
$('question').addEventListener('paste',e=>{const l=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));if(l.length&&nuage&&imagesMax){e.preventDefault();joindre(l)}})
// Ce que la personne a joint maintenant, ou dans les derniers messages encore à l'écran.
function prendre(){const l=joints;l.perdu=perdu;joints=[];rates=[];perdu=false;voirJoints();return l}
function rendre(l){if(joints.length||perdu)return;joints=l;perdu=!!l.perdu;voirJoints()}
const recents=()=>[...$('feed').children].slice(-6).reverse().find(n=>n._joints)?._joints||[]
// N'annonce que ce qui part vraiment. manque : une pièce de ce message n'est pas partie. l.perdu : c'était dans un message d'avant.
const envoiJ=(l,manque)=>{const part=[],reste=[];let n=0;for(const x of l)if(n+x.blobs.length<=imagesMax){part.push(x);n+=x.blobs.length}else reste.push(x)
 const t=[part.length?'Images jointes : '+nomJ(part)+'.':'',reste.length?(imagesMax?'Pas transmis, trop d’images pour ce cerveau : ':'Aucune image n’est transmise : ce cerveau est réglé sans images. Montré plus tôt : ')+nomJ(reste)+'. Tu ne le vois pas maintenant. Dis-le si la demande en dépend, ne devine pas son contenu.':'',manque?'Une pièce jointe n’a pas pu être transmise : dis que tu ne l’as pas vue, ne devine pas son contenu.':l.perdu?'Une pièce jointe d’un message précédent n’est jamais partie : tu ne l’as pas vue. Dis-le seulement si la demande en dépend, ne devine pas son contenu.':''].filter(Boolean).join(' ')
 return {...(n?{images:part.flatMap(x=>x.blobs)}:{}),...(t?{jointes:t}:{})}}
function moi(q,l){const m=post(q,true);if(l.length||l.perdu)m._joints=l;if(l.length){const d=node('div',undefined,'vues');d.append(...l.map(x=>vignette(x)));m.append(d);bottom()}return m}
function bottom(){$('feed').scrollTop=$('feed').scrollHeight}
function intro(){
 $('feed').replaceChildren()
 const v=post('',false,'NEXS')
 if(nuage&&engine==='tel'){v.classList.add('debut');v.append(visage.poser(120),node('h2','Balance ton idée.'),p('Écris'+(vocal.possible()?' ou parle-moi':'')+', et je fabrique le jeu. On peut aussi juste discuter.'));return}
 if(engine==='tel'){v.append(node('h2','T’as une idée\u00a0? Balance.'),p('Même trois mots, une photo ou une vidéo. Je te donne mon avis, je te pose deux ou trois questions, et je construis seulement quand tu dis oui. Ville en 3D, enquête ou jeu rapide au doigt.'),action('Donner mon idée',()=>command('','plan'),'primary'),action('Voir mes créations',idees));const w=node('div',undefined,'idees');for(const [i,x] of ['J’ai juste une ambiance en tête, aide-moi','J’ai un personnage, trouve-lui une histoire','Propose-moi trois idées que personne n’a faites'].entries())w.append(action(x,()=>command(x,i===2?'chat':'plan')));v.append(w);if(offline)v.append(node('small','Aperçu sans IA. Seul l’exemple se joue ici.'));return}
 v.append(node('h2',engine==='rb'?'Wesh, moi c’est Nexs. On construit quoi ?':'Ok, Unreal. T’as du code à me montrer ?'),
 p(engine==='rb'?'Donne-moi une idée de jeu, même en trois mots. Je te dis cash si ça tient, je te sors un plan, et si ça te va je code.':'Colle ton C++ ou les nœuds d’un Blueprint. Pour Unreal, je relis et je corrige. Créer un jeu entier, je ne le fais que sur Roblox pour l’instant.'))
 if(engine==='rb')v.append(action('Créer un jeu',()=>command('','plan'),'primary'))
 v.append(action('Analyser ce fichier',scan,engine==='rb'?'':'primary'))
 if(engine==='rb'){const w=node('div',undefined,'idees');w.append(action('Ce qui marche sur Roblox',jeux));for(const x of ['Un volcan qui monte, il faut grimper','Un magasin de blobs à agrandir','Cache-cache dans une ville la nuit'])w.append(action(x,()=>{command(x,'plan')}));v.append(w)}
 if(offline)v.append(node('small','Aperçu sans IA. Seul le diagnostic fonctionne ici.'))
}
function lines(){
 const value=$('code').value,n=value.split('\n').length
 $('count').textContent=n+' ligne'+(n>1?'s':'')
 if($('lines').dataset.n!==String(n)){$('lines').textContent=Array.from({length:n},(_,i)=>i+1).join('\n');$('lines').dataset.n=n}
 $('lines').scrollTop=$('code').scrollTop
 $('undo').disabled=!doc.undo.length
 $('fileName').textContent=(doc.src!==doc.base?'● ':'')+(doc.demo?'Exemple / ':'')+doc.name
}
$('code').onscroll=()=>$('lines').scrollTop=$('code').scrollTop
$('code').oninput=()=>{doc.src=$('code').value;lines();garder()}
function garder(){clearTimeout(garder.t);garder.t=setTimeout(garderVite,500)}
// Les versions d'avant et le fichier ouvert survivent à un rechargement. S'il manque de la place, on garde moins de versions, jamais moins de jeux.
function copies(l,n,ouvert){return JSON.stringify(l.map(f=>{const {name,src,base,jeu,moule,theme}=f,u=n?f.undo.slice(-n):[];return {name,src,base,jeu,moule,theme,...(u.length?{undo:u}:{}),...(f===ouvert?{ouvert:true}:{})}}))}
function garderVite(){
 clearTimeout(garder.t);garder.t=0;if(!doc)return;const l=docs.filter(f=>!f.demo||f.src!==f.base)
 for(const n of [5,1,0])try{const t=copies(l,n,doc);if(t.length<(n?1000000:1500000)){localStorage.setItem(key()+'/copies',t);return}}catch{}
 local=false
}
function rendreCopie(f,v){f.undo=Array.isArray(v.undo)?v.undo.filter(x=>typeof x==='string').slice(-15):[];if(typeof v.theme==='string')f.theme=v.theme;return f}
addEventListener('pagehide',()=>{if(garder.t)garderVite()})
function reprendre(){try{return JSON.parse(localStorage.getItem(key()+'/copies')||'[]').filter(f=>f&&typeof f.name==='string'&&typeof f.src==='string')}catch{return []}}
function files(){
 let q=$('filter').value.toLowerCase();$('files').replaceChildren()
 for(const f of docs.filter(f=>(!nuage||!f.demo||f.src!==f.base)&&f.name.toLowerCase().includes(q)))$('files').append(action(f.name,()=>select(f),doc===f?'active':''))
}
$('filter').oninput=files
function select(f){doc=f;garder();$('code').value=f.src;lines();files();view('editor')}
function add(name,src='',demo=false){
 const original=name
 for(let i=2;docs.some(f=>f.name===name);i++)name=i+'-'+original
 const f={name,src:src.replace(/\r\n?/g,'\n'),demo,undo:[]};f.base=f.src;docs.push(f);garder();return f
}
function workspace(next,name){
 if(busy)return toast('Termine ou arrête la demande en cours.')
 if(garder.t)garderVite()
 if(doc)workspaces.set(key(),{docs,doc,posts:[...$('feed').children],draft:$('question').value})
 synth?.cancel();engine=next;project=name;names[next]=name;stamp++
 document.body.classList.toggle('unreal',next==='ue');document.body.classList.toggle('telephone',next==='tel');plan=null
 try{localStorage.setItem('nexs-moteur',next)}catch{}
 for(const id of ['rb','tel','ue'])$(id).classList.toggle('active',id===engine)
 $('projectName').textContent=project;$('bridge').textContent=engine==='tel'?'Jouer au jeu ouvert ▶':engine==='rb'?'Roblox Studio ↗':'Unreal Editor ↗'
 $('filter').value='';$('mode').value='chat'
 const cached=workspaces.get(key());docs=cached?.docs||[]
 if(cached){select(cached.doc);$('feed').replaceChildren(...cached.posts)}
 else{
  const rob=next==='rb'
  if(next==='tel'){add('Nuit.monde.js',globalThis.NexsNuit,true);add('Garde l’antenne.jeu.js',globalThis.NexsAntenne,true)}
  const vieux=reprendre();const d=add({rb:'Compteur.server.luau',ue:'Compteur.cpp',tel:'Marche.jeu.js'}[next],$({rb:'demoRB',ue:'demoUE',tel:'demoTEL'}[next]).content.textContent,true);let der=d,ouvert=null
  for(const f of vieux){const la=docs.find(z=>z.demo&&z.name===f.name);if(la){la.src=f.src;rendreCopie(la,f);if(f.ouvert)ouvert=la;continue}der=add(f.name,f.src);if(typeof f.base==='string')der.base=f.base;der.jeu=f.jeu;der.moule=f.moule;rendreCopie(der,f);if(f.ouvert)ouvert=der}
  select(ouvert||der);intro();if(!reprendreFil()&&vieux.length&&!nuage)post('J’ai retrouvé '+vieux.length+' fichier(s) de la dernière fois dans « Sources ».')
 }
 let br='';try{br=localStorage.getItem(key()+'/brouillon')||''}catch{}$('question').value=cached?.draft||br;view('chat');if(cached||$('feed').children.length>1)bottom();else $('feed').scrollTop=0
}
for(const id of ['rb','tel','ue'])$(id).onclick=()=>workspace(id,names[id])
$('project').onclick=()=>{
 const field=node('input');field.value=project;field.maxLength=60
 const list=node('div',undefined,'nav')
 const keys=[...workspaces.keys()].filter(k=>k.startsWith('NEXS/code/1/'+engine+'/'))
 for(const k of keys){let n=k.split('/').slice(4).join('/');list.append(action(n,()=>{closePop();workspace(engine,n)}))}
 modal('Espace de travail',p('Choisis un nom de projet. Ses notes sont séparées des autres. Les sources ouvertes restent en mémoire pendant cette session.'),field,list,action('Ouvrir',()=>{if(field.value.trim()){closePop();workspace(engine,field.value.trim())}},'primary'))
}
$('memo').onclick=()=>{
 const f=node('textarea');f.value=mem();f.maxLength=1100;f.placeholder='Version du moteur, style de réponse, conventions, décisions…'
 modal('Mémoire • '+project,p('Ces notes sont conservées dans ce navigateur et jointes aux demandes locales. N’y mets aucun secret.'),f,action('Enregistrer',()=>{if(saveMem(f.value))closePop();else toast('Stockage local indisponible.')},'primary'))
}
$('clear').onclick=async()=>{if(!busy&&await oui('Effacer la conversation de cet espace ?','Effacer')){plan=null;intro();retenir()}}
$('create').onclick=()=>{
 const f=node('input');f.value={rb:'Nouveau.server.luau',ue:'Nouveau.cpp',tel:'Nouveau.jeu.js'}[engine]
 modal('Créer un fichier',f,action('Créer dans l’atelier',()=>{const name=f.value.trim();if(!ext().test(name)||/[\\/:*?"<>|]/.test(name))return toast('Vérifie le nom et son extension.');select(add(name));closePop();$('mode').value='edit'},'primary'))
}
function paste(bp){
 const f=node('textarea');f.maxLength=250000;f.placeholder=bp?'Nœuds copiés dans le graphe Blueprint…':'Colle ton code ici…'
 modal(bp?'Lire un graphe Blueprint':'Nouvel extrait',p(bp?'Dans Unreal, sélectionne les nœuds du graphe, copie-les avec Ctrl+C puis colle-les ici.':'Une nouvelle copie sera créée dans cet atelier.'),f,action('Importer',()=>{if(!f.value.trim())return;select(add(bp?'Graphe-Blueprint.txt':{rb:'Extrait.luau',ue:'Extrait.cpp',tel:'Extrait.jeu.js'}[engine],f.value));closePop();if(bp)scan()},'primary'))
}
$('paste').onclick=()=>paste(false)
$('open').onclick=()=>{$('picker').accept=engine==='tel'?'.js,.txt':engine==='rb'?'.lua,.luau,.txt':'.cpp,.h,.hpp,.inl,.cs,.ini,.py,.uproject,.uplugin,.json,.txt,.usf,.ush';$('picker').click()}
$('folder').onclick=()=>$('directory').click()
for(const id of ['picker','directory'])$(id).onchange=async e=>{
 const rev=stamp,chosen=Array.from(e.target.files);e.target.value=''
 let first,n=0,size=0
 for(const file of chosen){
  let name=file.webkitRelativePath||file.name
  if(!ext().test(name)||file.size>250000||/(^|\/)(node_modules|Binaries|Intermediate|Saved|DerivedDataCache|\.git|\.env|Secrets)(\/|$)/i.test(name)||/(password|credential|privatekey|secret|apikey)/i.test(name))continue
  if(n>=300||size+file.size>8000000)break
  let src;try{src=await file.text()}catch{continue}
  if(rev!==stamp)return
  if(src.includes('\0'))continue
  const f=add(name,src);first??=f;size+=file.size;n++
 }
 if(first&&nuage){ouvre(first);view('chat');post('J’ai lu « '+first.name+' ». J’en fais quoi ?');raccourcis([['Explique-le','Explique-moi ce fichier'],['Corrige-le','Corrige les problèmes de ce fichier']])}
 else if(first){$('filter').value='';select(first)}
 else toast('Aucune source lisible. Vérifie le moteur et les extensions. Les formats binaires sont exclus.')
 if(chosen.length>1)post(n+' fichier(s) sur '+chosen.length+' ouverts. Les dossiers générés, les fichiers non pris en charge ou trop volumineux ont été ignorés.')
}
async function download(name,src){
 name=name.split('/').pop()
 if(nuage){if(!saver)return copier(src);try{await saver.save({filename:/\.(luau|lua|rbxmx|cpp|h)$/i.test(name)?name+'.txt':name,data:src})}catch{copier(src)}return}
 const a=node('a');a.href=URL.createObjectURL(new Blob([src],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('download').onclick=()=>download(doc.name,doc.src)
$('undo').onclick=async()=>{const f=doc;if(f.undo.length&&await oui('Revenir à la version d’avant ? Tes retouches faites depuis seront perdues.','Revenir')){f.src=f.undo.pop();select(f);garder()}}
function canApply(file,initial,current){return current.includes(file)&&file.src===initial}
function change(f,original,after,desc){
 const diff=node('div',undefined,'diff'),a=original.split('\n'),b=after.split('\n')
 let start=0,end=0
 while(start<a.length&&start<b.length&&a[start]===b[start])start++
 while(end<Math.min(a.length,b.length)-start&&a[a.length-1-end]===b[b.length-1-end])end++
 if(original===after)return toast('Aucun changement.')
 for(const [group,mark,c] of [[a.slice(Math.max(start-2,0),start),'  ',''],[a.slice(start,a.length-end),'− ','del'],[b.slice(start,b.length-end),'+ ','add'],[a.slice(a.length-end,a.length-end+2),'  ','']]){
   if(group.length)diff.append(node('div',group.map(line=>mark+line).join('\n'),c))
 }
 modal('Comparer • '+f.name,p(desc),p('Bloc modifié à partir de la ligne '+(start+1)+'. Rouge pour l’ancienne version, vert pour la proposition. Code non exécuté.'),diff,
 action('Appliquer à la copie',()=>{
  if(!canApply(f,original,docs))return toast('Le fichier a changé. Relance la proposition.')
  f.undo.push(original);if(f.undo.length>15)f.undo.shift();f.src=after;select(f);garder();closePop();if(engine==='tel'){testerDoc(f);return}const v=engine==='rb'?C.verifier(after):[];post('Changement appliqué à ta copie. '+(v.length?'Attention : '+v.join(' '):engine==='rb'?'Ma relecture automatique ne voit pas d’erreur de blocs.':'')+'\n\n**Pas testé :** colle-le dans ton éditeur et lance le jeu avant de dire que c’est bon.')
 },'primary'),action('Annuler',closePop))
}
function scan(){
 view('chat')
 if(engine==='tel')return testerDoc(doc)
 const f=doc,s=f.src,out=[],arr=s.split('\n'),rb=engine==='rb'
 function report(i,v){out.push('Ligne '+(i+1)+' · '+v)}
 if(!rb&&s.includes('Begin Object')){
  const nodes=[...s.matchAll(/Begin Object Class=[^\n]*?(K2Node_\w+|EdGraphNode_\w+)/g)].map(x=>x[1])
  const calls=[...s.matchAll(/MemberName="([^"]+)"/g)].map(x=>x[1])
  out.push(nodes.length+' nœuds reconnus dans la sélection. '+[...new Set(calls)].slice(0,20).join(' → '))
  if(calls.includes('ReceiveTick'))out.push('Événement Tick détecté. Vérifie le coût des opérations déclenchées à chaque image.')
  if(!s.includes('LinkedTo='))out.push('Aucune liaison visible dans cet extrait.')
 }else if(!rb&&/\.json$/i.test(f.name)){
  try{const j=JSON.parse(s);if(Array.isArray(j.actors)&&Array.isArray(j.assets))out.push(j.actors.length+' acteur(s), '+j.assets.length+' ressource(s). '+(j.warnings?.length||0)+' avertissement(s) à consulter dans le rapport.')}catch{out.push('Format JSON invalide.')}
 }
 for(let i=0;i<arr.length&&out.length<15;i++){
  const l=arr[i].trim();if(l.startsWith('--')||l.startsWith('//'))continue
  if(rb){
   const match=l.match(/local\s+(\w+)\s*=.*:FindFirstChild\(/)
   if(match&&arr[i+1]?.trim().startsWith(match[1]+'.'))report(i,'FindFirstChild peut renvoyer nil. Vérifie '+match[1]+' avant de lire sa propriété.')
   if(/while\s+true\s+do/.test(l)&&!/(?:wait|Wait|yield)\s*\(/.test(arr.slice(i).join('\n')))report(i,'Boucle sans pause visible. Vérifie qu’elle rend régulièrement la main au moteur.')
   if(/\.OnServerEvent:Connect/.test(l))report(i,'Vérifie côté serveur les valeurs reçues et la fréquence des demandes.')
   if(/:(GetAsync|SetAsync|UpdateAsync)\(/.test(l)&&!arr.slice(Math.max(i-8,0),i+1).join('\n').includes('pcall'))report(i,'Vérifie la gestion des échecs de cet appel réseau.')
  }else{
   if(l.includes('GetAllActorsOfClass('))report(i,'Recherche globale. Si elle est exécutée à chaque Tick, envisage un registre de cibles tenu à jour.')
   if(l.includes('LoadSynchronous('))report(i,'Chargement synchrone. Vérifie qu’il ne bloque pas une image pendant le jeu.')
   if(l.includes('check('))report(i,'Vérifie que la logique du jeu ne dépend pas d’un effet de bord dans check().')
   if(l.includes('->GetWorld()->'))report(i,'Vérifie la validité du monde, notamment pendant la destruction.')
   if(l.includes('.generated.h"')&&arr.slice(i+1).some(x=>/^\s*#include/.test(x)))report(i,'Place le .generated.h en dernier parmi les inclusions de cet en-tête.')
  }
 }
 const e=post((out.join('\n\n')||'Aucune alerte avec ces règles. Ce résultat ne garantit pas que le fichier fonctionne.')+'\n\nLecture statique, sans exécution ni IA.',false,'DIAGNOSTIC  /  '+f.name)
 if(f.demo&&s===f.base){
  const fix=rb?s.replace('score.Value += 1','if score and score:IsA("IntValue") then\n        score.Value += 1\n    end').replace('while true do','while true do\n    task.wait(1)'):s.replace('    TArray<AActor*> Cibles;','    // Réduire la fréquence de recherche. Tester la cadence en jeu.\n    if (!CibleClasse || !GetWorld()) return;\n    TArray<AActor*> Cibles;').replace('    Super::Tick(DeltaSeconds);','    Super::Tick(DeltaSeconds);\n    // Exemple uniquement. Déclarer aussi BeginPlay dans Compteur.h.').replace('void ACompteur::Tick', 'void ACompteur::BeginPlay()\n{\n    Super::BeginPlay();\n    SetActorTickInterval(0.25f);\n}\n\nvoid ACompteur::Tick')
  e.append(action('Comparer l’exemple corrigé',()=>change(f,s,fix,rb?'Exemple préparé. Le compteur suppose un IntValue nommé Score.':'Extrait préparé. Déclare BeginPlay() dans le .h. La cadence change pour tout cet acteur. Vérifie que le jeu le permet.')))
 }
 bottom()
}
$('scan').onclick=scan
function setup(){
 if(appli)return appli.etat().pret?reglerAppli():installerCerveau()
 const panel=node('div',undefined,'inline')
 for(const [id,title,value] of [['watts','Watts',250],['hours','h / jour',2],['price','€/kWh',0.20]]){
  const label=node('label',title),i=node('input');i.id=id;i.type='number';i.value=value;i.step='any';i.min=0;if(id==='hours')i.max=24;label.append(i);panel.append(label)
 }
 const cost=node('div');cost.id='cost'
 function estimate(){
  const [w,h,t]=['watts','hours','price'].map(id=>$(id).valueAsNumber)
  const kWh=w*h*30/1000;cost.textContent=[w,h,t].every(n=>Number.isFinite(n)&&n>=0)&&h<=24?(kWh*t).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})+' / 30 jours · '+kWh.toFixed(1)+' kWh':'Vérifie les valeurs.'
 }
 const parts=[p(nuage?'Version à essayer partout : Nexs utilise ici Claude comme cerveau, sur ton propre compte. Chaque réponse compte dans ton utilisation. La version Windows utilise Qwen, gratuit, sur ton PC.':offline?'Cette démo fonctionne sans IA. Pour discuter, lance la version Windows avec Ollama.':'Qwen2.5 Coder 7B • Ollama sur ce PC. Le modèle est déchargé après chaque réponse.')]
 if(!offline&&!nuage){
  const msg=p('');msg.id='info'
  parts.push(msg,action('Vérifier Ollama',refresh))
  const link=node('a','Obtenir Ollama pour Windows');link.href='https://ollama.com/download/windows';link.target='_blank';link.rel='noreferrer';parts.push(link)
  const pull=action('Télécharger Qwen • 4,7 Go',async()=>{
   if(!await oui('Télécharger le modèle local avec Ollama, environ 4,7 Go ?','Télécharger'))return
   pull.disabled=true;msg.textContent='Téléchargement en cours. Laisse la fenêtre ouverte.'
   try{await api('/pull');await refresh()}catch(e){msg.textContent=e.message}finally{pull.disabled=false}
  });pull.id='pull';parts.push(pull)
 }
 if(nuage){modal('Réglages',...parts,...outils());return}
 modal('Réglages',...parts,node('b','Estimation électrique'),p('Exemple modifiable. Utilise la puissance moyenne mesurée à la prise et ton tarif. Pour le surcoût seul, saisis la différence de watts avec et sans IA.'),panel,cost)
 panel.oninput=estimate;estimate();refresh()
}
$('config').onclick=setup
async function api(url,data={},signal){
 if(nuage){
  if(url==='/status')return {ready:!!sample}
  if(url!=='/chat')throw Error('Disponible seulement dans la version Windows.')
  if(!sample)throw Error(appli?'Installe d’abord le cerveau de Nexs.':'Le cerveau n’est pas disponible ici. Ouvre la page connecté à ton compte Claude.')
  const {images,...reste}=data;if(appli?.etat().local)reste.leger=true;const [sys,usr]=C.messages(reste)
  try{
   const r=await sample(sys.content+'\n\n====\n\n'+usr.content,{signal,cache:false,...(appli?{schema:C.SCHEMAS[data.mode],...(reste.leger&&data.mode==='chat'?{max:320,temp:data.redite?.95:undefined}:{})}:{}),...(images?.length&&imagesMax?{images:images.slice(0,imagesMax)}:{}),modelTier:data.mode==='chat'?'default':'complex',onText:data.onText?x=>data.onText(x.text):undefined})
   if(r.truncated&&!(reste.leger&&data.mode==='chat'))throw Object.assign(Error('Réponse coupée. Demande quelque chose de plus court.'),{coupe:true})
   return {text:r.text}
  }catch(e){if(signal?.aborted)throw new DOMException('','AbortError');throw Object.assign(Error({not_granted:'Tu n’as pas autorisé Nexs à utiliser Claude. Recharge la page pour qu’il te redemande.',rate_limited:'Limite atteinte pour le moment. Attends un peu et réessaie.'}[e?.code]||e?.message||'Le cerveau n’a pas répondu.'),{coupe:!!e?.coupe})}
 }
 const {onText,images,jointes,...envoi}=data;data=envoi
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-Nexs':token},body:JSON.stringify(data),signal})
 const obj=await r.json();if(!r.ok)throw Error(obj.error||'Erreur locale.');return obj
}
async function refresh(){
 let state='Démo locale',msg=''
 if(!offline){
  try{const st=await api('/status');ready=st.ready;state=ready?'IA prête':appli?etatCerveau():nuage?'Connexion…':'Modèle absent';msg=ready?'Modèle local disponible.':'Ollama est disponible. Télécharge le modèle pour commencer.'}
  catch(e){state='IA hors ligne';ready=false;msg=e.message}
 }
 $('state').textContent=state;$('led').classList.toggle('on',ready)
 $('foot').textContent=ready?'Rien ne change sans ton accord':'Diagnostic disponible sans IA'
 if($('info'))$('info').textContent=msg
 if($('pull'))$('pull').hidden=state!=='Modèle absent'
}
function command(question,mode='chat'){view('chat');$('question').value=question;$('mode').value=mode;$('mode').onchange();$('question').focus()}
$('mode').onchange=()=>{$('question').placeholder={chat:'Demande-moi un truc…',edit:'Qu’est-ce que je corrige dans ce fichier ?',plan:'Ton idée de jeu, même en trois mots…'}[$('mode').value]}
$('jeu').onclick=()=>engine!=='ue'?command('','plan'):toast('Je crée des jeux Roblox ou téléphone. Pour Unreal, je relis et je corrige.')
$('correct').onclick=()=>command('Corrige les problèmes concrets de ce fichier en préservant ses fonctionnalités. Indique les tests à réaliser.','edit')
$('tests').onclick=()=>command('Propose des tests reproductibles pour ce fichier dans mon moteur, avec résultat attendu et limites.')
$('weekly').onclick=()=>command('À partir de mes notes de projet, propose quatre mises à jour hebdomadaires réalistes. Pour chacune, donne un objectif, une tâche, un test et une métrique. Ne prétends pas avoir étudié le marché sans données.')
// Qwen a une mémoire plus courte, on lui en donne moins.
const hist=()=>C.fil([...$('feed').children].map(n=>n._d).filter(Boolean),nuage?6000:2000,petit())
async function occupe(wait,fn){
 if(wait._d)wait._d.attente=true
 busy=true;controller=new AbortController();$('send').textContent=nuage?'■':'Arrêter';$('send').setAttribute('aria-label','Arrêter')
 try{return await fn(controller.signal)}
 catch(e){wait.remove();post(e.name==='AbortError'?'Ok, j’arrête.':e.message);return null}
 finally{busy=false;$('send').textContent=nuage?'↑':'Envoyer ↑';$('send').setAttribute('aria-label','Envoyer');bottom();retenir()}
}
async function ask(){
 if(busy){controller.abort();return}
 if(!ready){setup();return}
 if($('joindre').disabled)return toast('Je prépare ta photo ou ta vidéo. Renvoie dans une seconde.')
 const q=$('question').value.trim()||(joints.length?'Regarde ça et dis-moi ce que t’en penses.':'');if(!q)return
 if(rates.length&&!await oui((rates.length>1?'Je n’ai pas pu lire '+rates.length+' fichiers':'Je n’ai pas pu lire « '+rates[0]+' »')+'. J’envoie ton message quand même ?','Envoyer sans'))return
 // Le brouillon et les pièces restent en place tant que la personne n'a pas choisi.
 if(joints.length&&!imagesMax){
  if(!$('question').value.trim())return toast('Ce cerveau est réglé sans images. Réactive-les dans Réglages, ou écris un message.')
  if(!await oui((joints.length>1?'Ces '+joints.length+' pièces ne partiront pas':'Ta '+joints[0].type+' ne partira pas')+' : ce cerveau est réglé sans images. Pour l’envoyer, annule et réactive les images dans Réglages. Sinon, j’envoie juste ton texte.','Envoyer sans'))return
  joints=[];perdu=true;voirJoints()
 }
 if(joints.reduce((n,x)=>n+x.blobs.length,0)>imagesMax)return toast('Ce cerveau accepte '+imagesMax+' image'+(imagesMax>1?'s':'')+' par message, une vidéo compte pour deux. Retire une pièce.')
 if(busy)return
 const f=doc,src=f.src,mode=$('mode').value
 if(nuage&&engine==='tel'){$('mode').value='chat';$('question').placeholder='Parle à Nexs…';const dit=intention(q),i=dit==='revenir'?dit:mode==='edit'&&jeuOuvert()?'change':mode==='plan'?'cree':dit,mis=prendre();$('question').value='';raccourcis();if(i==='revenir'){view('chat');moi(q,mis);return revenir(jeuOuvert())}if(i==='oui')return accepter(q);if(i==='cree')return creer(q,q,mis,mode==='plan'?plan:null);if(i==='change')return changer(q,mis);return discuter(q,mis,mis.length||mis.perdu?mis:recents())}
 if(mode==='plan')return planifier(q)
 if(mode==='edit'&&/\.(txt|json|uproject|uplugin)$/i.test(f.name))return toast('Ce fichier est une référence, je ne le modifie pas. Ouvre un fichier de code.')
 const history=hist(),pair=f.name.replace(/\.(cpp|h|hpp)$/i,'')
 const refs=docs.filter(d=>d!==f&&!d.demo).map(d=>d.name+(engine==='ue'&&d.name.replace(/\.(cpp|h|hpp)$/i,'')===pair?'\n'+d.src.slice(0,2000):'')).join('\n').slice(0,3000)
 const mis=prendre(),vus=mis.length||mis.perdu?mis:recents();$('question').value='';view('chat');moi(q,mis);const wait=post(mode==='edit'?'Je lis '+f.name+'…':'…')
 const ok=await occupe(wait,async signal=>{
  const web=mode==='chat'?await recherche(q,history,wait,signal):null
  const r=await api('/chat',{...(web?{web}:{}),engine,tone:tone(),project,name:f.name,source:f.demo&&mode==='chat'?'':src,history,memory:mem(),refs,ask:q,mode,...(engine==='tel'?{plan:{genre:estMonde(src)?'monde':/histoire:\s*\{/.test(src)?'histoire':'action',style:/style:\s*['"]ambiance/.test(src)?'ambiance':'mignon'}}:{}),...envoiJ(vus,mis.perdu),onText:mode==='chat'?t=>{wait.querySelector('div').textContent=t;bottom()}:undefined},signal)
  if(mode!=='edit'){wait.remove();const m=signe(post(r.text));sourcesWeb(m,web,q);return true}
  const rep=C.lireJSON(r.text),apres=C.appliquer(src,rep,/\.py$/i.test(f.name))
  wait.remove();const m=signe(post((rep.summary||'Voilà ma proposition.')+(rep.tests?'\n\n**À tester par toi :** '+rep.tests:'')))
  m.append(action('Voir les changements',()=>change(f,src,apres,rep.summary||''),'primary'));return true
 })
 if(!ok&&!$('question').value){$('question').value=q;rendre(mis)}
}
// Chaque plan garde ses propres photos : celles d'une autre idée ne le suivent pas.
const photosPlan=new WeakMap()
// « base » est la carte dont on part, même si une autre est plus récente.
async function planifier(q,dit,base=plan){
 if(busy)return toast('Je termine ce que je fais, puis tu me redis.')
 if($('joindre').disabled)return toast('Je prépare ta photo ou ta vidéo. Renvoie dans une seconde.')
 let fait=null
 const history=hist(),mis=prendre(),avant=recents(),garde=mis.length?mis:base?photosPlan.get(base)||[]:mis.perdu?mis:avant,vus=mis.length||mis.perdu?mis:avant.perdu&&base===plan?avant:garde;$('question').value='';view('chat');moi(dit||q,mis);const wait=post('Je réfléchis à ton idée…')
 const ok=await occupe(wait,async signal=>{
  const web=await recherche(q,history,wait,signal)
  // Une réponse mal formée ne fait pas perdre l'idée : Nexs redemande une fois.
  let x=null;for(let k=0,note='';!x;k++){const r=await api('/chat',{...(web?{web}:{}),engine,tone:tone(),project,memory:mem(),ask:q+note,mode:'plan',plan:base,history,...envoiJ(vus,mis.perdu)},signal)
   try{x=C.lireJSON(r.text);if(!x.titre||!Array.isArray(x.boucle)){x=null;throw Object.assign(Error('Plan incomplet. Réessaie.'),{aide:'Il manquait le titre ou la boucle.'})}}catch(e){if(k)throw e;note='\n\n(Ton essai précédent a échoué. '+e.aide+' Refais le plan entier.)'}}
  x.demande=C.demande(base,q,nuage?8000:1600);plan=x;photosPlan.set(x,[...garde]);wait.remove();const m=post(x.avis||'Voilà mon plan.',false,'NEXS / PLAN');if(dit)carteSimple(m,x);else cartePlan(m,x);fait=x;signe(m);sourcesWeb(m,web);setTimeout(()=>{$('feed').scrollTop=m.offsetTop-$('feed').offsetTop-12},30);return true
 })
 if(!ok&&!$('question').value){$('question').value=q;rendre(mis)}
 return fait
}
// Le plan reste lisible, mais Nexs construit sans attendre.
function carteSimple(m,x){m._d.plan=x;const d=node('details');d.append(node('summary',x.titre),p(x.pitch||''),node('p',(x.boucle||[]).join(' → ')));m.append(d)}
function cartePlan(m,x){
  m._d.plan=x;const c=node('div',undefined,'plan')
  c.append(node('h2',x.titre),p(x.pitch||''))
  const l=node('ol');x.boucle.forEach(b=>l.append(node('li',b)));c.append(l)
  for(const [a,b] of [['Gagner ou perdre',x.fin],['Genre',x.genre?({histoire:'Histoire à choix',monde:'Ville en 3D'}[x.genre]||'Action')+', style '+(x.style==='ambiance'?'sombre et réaliste':'mignon'):''],['Personnages',x.personnages],['Fins',(x.fins||[]).length?x.fins.length+' fins différentes':''],['Niveaux',engine==='tel'?(x.niveaux||[]).join(' · '):''],['Boutique',engine==='tel'?(x.boutique||[]).join(' · '):''],[engine==='tel'?'Ta première minute':'Tes 10 premières minutes',(x.debut||[]).join(' → ')],['Le truc satisfaisant',x.satisfaisant],['Thème',x.theme],['Pourquoi rejouer',x.revenir],['Inspiré de',x.inspire],['Pour plus tard',(x.exclu||[]).join(' · ')]])if(b){const d=node('p');d.append(node('strong',a+' : '),document.createTextNode(b));c.append(d)}
  // Questions de Nexs : on touche les réponses, il refait le plan avec.
  const qs=(Array.isArray(x.questions)?x.questions:[]).filter(q=>q?.q&&Array.isArray(q.choix)&&q.choix.length>1).slice(0,3),rep=new Map(),bq=node('div',undefined,'questions')
  if(qs.length){bq.append(node('strong','Pour coller à ce que t’as en tête'));const ok=action('Refaire le plan avec mes réponses',()=>planifier('Mes réponses : '+[...rep].map(([q,r])=>q+' '+r).join(' / '),undefined,x),'primary');ok.hidden=true;for(const q of qs){const l=node('div',undefined,'reps');for(const t of q.choix.slice(0,4).map(v=>String(v).slice(0,80))){const b=action(t,()=>{const deja=b.classList.contains('active');for(const o of l.children)o.classList.remove('active');if(deja)rep.delete(q.q);else{b.classList.add('active');rep.set(String(q.q).slice(0,160),t)}ok.hidden=!rep.size});l.append(b)}bq.append(p(q.q),l)}bq.append(ok)}
  m.append(c,...(qs.length?[bq]:[]),action('Construire ce jeu',()=>construire(x),qs.length?'':'primary'),action('Changer un truc',()=>{plan=x;command('','plan');$('question').placeholder='Dis-moi ce que tu veux changer…'}),action('Garder l’idée',()=>garderIdee(x)),action('Nouvelle idée',()=>{plan=null;command('','plan')}))
}
// Carnet d'idées : des plans gardés pour plus tard, sur cet appareil.
const lireIdees=(e=engine)=>{try{const l=JSON.parse(localStorage.getItem('NEXS/idees/'+e)||'[]');return Array.isArray(l)?l.filter(x=>x?.titre&&Array.isArray(x.boucle)):[]}catch{return []}}
function ecrireIdees(l,e=engine){try{localStorage.setItem('NEXS/idees/'+e,JSON.stringify(l.slice(0,40)));return true}catch{return false}}
function garderIdee(x){toast(ecrireIdees([x,...lireIdees().filter(y=>y.titre!==x.titre)])?'Idée gardée. Tu la retrouves dans l’Accueil.':'Je n’ai pas pu la garder ici.')}
const idees=()=>{dossier=null;view('accueil')}
// Bac à jeux : origine vide, sans accès à Nexs, aux comptes ni à Internet.
const estMonde=c=>/\bconst\s+monde\s*=/.test(c)
function bac(parent,recu,trois=false){
 const f=node('iframe');f.setAttribute('sandbox','allow-scripts');f.title='Jeu'
 const h=e=>{if(e.source===f.contentWindow&&e.data?.nexs===1)recu(e.data,m=>f.contentWindow?.postMessage({nexs:1,...m},'*'))}
 addEventListener('message',h);if(nuage||offline)f.srcdoc=(trois?globalThis.NexsBac3D:globalThis.NexsBac).replace('@@SEUL@@','');else f.src=trois?'/bac3d':'/bac'
 parent.append(f);return {f,fin(){removeEventListener('message',h);f.remove()}}
}
const themeDe=f=>f.theme||(f.src.match(/^\/\/ thème : (\w+)/m)||[])[1]||'Cartoon'
const cleJeu=f=>'NEXS/jeu/'+f.name
function robots(code,theme,signal,reprise){return new Promise((ok,ko)=>{
 const b=bac(document.body,(m,dit)=>{if(m.type==='pret')dit({type:'tester',code,theme,reprise});if(m.type==='resultat')fini(()=>ok({impossible:!!m.impossible,passes:Number(m.passes)||0,erreurs:Array.isArray(m.erreurs)?m.erreurs.slice(0,5).map(e=>({fichier:'jeu',ligne:Number(e.ligne)||null,extrait:(code.split('\n')[Number(e.ligne)-1]||'').trim().slice(0,200),brut:String(e.brut||'').slice(0,300),message:String(e.message).slice(0,400)})):[],essais:Array.isArray(m.essais)?m.essais.slice(0,3).map(e=>({nom:String(e.nom),temps:Number(e.temps)||0,fini:!!e.fini,score:Number(e.score)||0})):[],meta:m.meta&&typeof m.meta==='object'?{niveaux:Number(m.meta.niveaux)||0,essayes:Number(m.meta.essayes)||0,boutique:Number(m.meta.boutique)||0,inutiles:(Array.isArray(m.meta.inutiles)?m.meta.inutiles:[]).slice(0,6).map(v=>String(v).slice(0,40)),persos:(Array.isArray(m.meta.persos)?m.meta.persos:[]).length,monde:m.meta.monde&&typeof m.meta.monde==='object'?Object.fromEntries(['lieux','persos','missions','fins','etapes','choix'].map(k=>[k,Number(m.meta.monde[k])||0])):null,recit:m.meta.recit&&typeof m.meta.recit==='object'?Object.fromEntries(['scenes','fins','indices','persos','choix'].map(k=>[k,Number(m.meta.recit[k])||0])):null}:null}))},estMonde(code))
 b.f.className='bac';const t=setTimeout(()=>fini(()=>ok({impossible:true,erreurs:[],essais:[]})),15000),stop=()=>fini(()=>ko(new DOMException('','AbortError')))
 function fini(f){clearTimeout(t);signal?.removeEventListener('abort',stop);b.fin();f()}
 signal?.addEventListener('abort',stop)
})}
// Une planche de quatre vraies images, pour que le critique voie le jeu.
function photographier(code,theme,signal){return new Promise(ok=>{
 const b=bac(document.body,(m,dit)=>{if(m.type==='pret')dit({type:'photos',code,theme});if(m.type==='photos')fini(typeof m.image==='string'&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(m.image)&&m.image.length<4e6?new Blob([Uint8Array.from(atob(m.image.slice(23)),c=>c.charCodeAt(0))],{type:'image/jpeg'}):null)},estMonde(code))
 b.f.className='bac';const t=setTimeout(()=>fini(null),estMonde(code)?30000:12000),stop=()=>fini(null);let fait=false
 function fini(v){if(fait)return;fait=true;clearTimeout(t);signal?.removeEventListener('abort',stop);b.fin();ok(v)}
 signal?.addEventListener('abort',stop)
})}
// Un jeu neuf doit être complet : niveaux, argent utile, personnages.
function manques(r,code){
 const m=r.meta,out=[];if(!m||r.impossible)return out
 if(m.monde){const q=m.monde;if(q.missions<5)out.push('Il n’y a que '+q.missions+' mission(s). Il en faut au moins 5.');if(q.fins<3)out.push('Il n’y a que '+q.fins+' fin(s). Il en faut au moins 3.');if(q.persos<3)out.push('Il faut au moins 3 personnages.');if(q.lieux<5)out.push('Il faut au moins 5 lieux.');if(q.choix<3)out.push('Il faut au moins 3 vrais choix.');return out}
 if(m.recit){const q=m.recit;if(q.scenes<14)out.push('L’histoire n’a que '+q.scenes+' scènes. Il en faut au moins 14.');if(q.fins<3)out.push('Il n’y a que '+q.fins+' fin(s). Il en faut au moins 3, vraiment différentes.');if(q.indices<4)out.push('Il n’y a que '+q.indices+' indice(s). Il en faut au moins 4.');if(q.persos<2)out.push('Il faut au moins 2 personnages.');if(q.choix<6)out.push('Trop peu de scènes avec un vrai choix : '+q.choix+'.');return out}
 if(m.niveaux<5)out.push('Il n’y a que '+m.niveaux+' niveau(x). Il en faut au moins 5, chacun avec du neuf.')
 if(m.boutique<3)out.push('La boutique n’a que '+m.boutique+' achat(s). Il en faut au moins 3 qui changent la partie.')
 if(m.inutiles.length)out.push('Achats sans aucun effet : '+m.inutiles.join(', ')+'. Lis leur palier avec j.niv et utilise-le.')
 if(!/\.gagne\s*\(/.test(code))out.push('On ne gagne jamais d’argent : utilise j.gagne.')
 if(!m.persos&&!/style:\s*['"]ambiance/.test(code))out.push('Aucun personnage à l’écran : utilise j.heros.')
 return out
}
// Ce que les robots disent de l'équilibre du jeu.
function avisRobots(r){
 if(r.meta?.recit||r.meta?.monde)return []
 const e=n=>r.essais.find(x=>x.nom===n),out=[],i=e('immobile'),h=e('hasard'),b=e('boutons');if(!i||!h||!b)return out
 if(Math.max(h.score,b.score)===0)out.push('Aucun robot n’a marqué de point en une minute : la première réussite est trop dure ou ne marche pas.')
 if(i.score>0&&i.score>=Math.max(h.score,b.score))out.push('Ne rien faire rapporte autant que jouer.')
 if(h.fini&&b.fini&&Math.max(h.temps,b.temps)<4)out.push('La partie se termine en moins de 4 secondes.')
 return out
}
// Un niveau pas essayé se dit, il ne se cache pas derrière « sans plantage ».
const phraseNiveaux=m=>!m?.essayes||m.niveaux<2?'':m.essayes>=m.niveaux?' Les '+m.niveaux+' niveaux ont été essayés un par un.':' Niveaux essayés : '+m.essayes+' sur '+m.niveaux+', je n’ai pas eu le temps pour les autres.'
const phraseRobots=r=>r.impossible?'**Pas testé :** les robots n’ont pas pu démarrer sur cet appareil.':r.meta?.monde?'**Vérifié :** '+r.meta.monde.missions+' missions, '+r.meta.monde.lieux+' lieux, '+r.meta.monde.fins+' fins. Toutes les missions et toutes les fins sont atteignables. Je n’ai pas conduit à ta place : dis-moi si c’est bien.':r.meta?.recit?'**Vérifié par mes robots :** '+r.meta.recit.scenes+' scènes, '+r.meta.recit.fins+' fins, '+r.meta.recit.indices+' indices. Chaque chemin mène quelque part, aucune scène perdue. Ils ne jugent pas si l’histoire est bonne.':'**Testé par mes 3 robots :** une minute chacun maximum, sans plantage. '+r.essais.map(e=>({immobile:'Sans toucher',hasard:'Au hasard',boutons:'En visant'}[e.nom]||e.nom)+' : '+e.score+' point'+(e.score>1?'s':'')+(e.fini?', fini en '+e.temps+' s':'')).join(' · ')+'.'+phraseNiveaux(r.meta)
const juge=(r,code)=>avisRobots(r).concat(manques(r,code))
async function testerDoc(f){
 if(busy)return toast('Termine ou arrête la demande en cours.');view('chat');const wait=post('Mes robots essaient '+f.name+'…')
 await occupe(wait,async signal=>{const lu=C.verifierTel(f.src),r=lu.length?null:await robots(f.src,themeDe(f),signal);wait.remove()
  const pb=lu.length?lu:r.erreurs.map(e=>(e.ligne?'Ligne '+e.ligne+' : ':'')+e.message),m=post(pb.length?'**Ça coince :**\n'+pb.map(x=>'- '+x).join('\n'):phraseRobots(r)+avisRobots(r).map(a=>'\n**À revoir :** '+a).join(''))
  if(pb.length&&!lu.length)m.append(action('Répare',e=>nuage&&!f.demo?retoucher(f,'Corrige ce problème : '+pb.join(' '),'Répare',[e.currentTarget]):command('Corrige ce problème : '+pb.join(' '),'edit'),'primary'));if(!lu.length)m.append(action('Jouer',()=>jouer(f),pb.length?'':'primary'));return true})
}
// Un plantage en vraie partie : ce que la personne lit, et tout ce qu'il faut pour le réparer.
function constat(m,src,sauve){
 const t=(v,n=60)=>typeof v==='string'?v.slice(0,n):'',n=v=>Number.isFinite(v)?v:0,o=m.ou&&typeof m.ou==='object'?m.ou:null,l=src.split('\n'),ligne=Number.isInteger(m.ligne)&&m.ligne>0&&m.ligne<=l.length?m.ligne:0,message=t(m.message,300)||'erreur inconnue'
 let moment='';if(!o)moment='au démarrage';else if(t(o.mission))moment='mission « '+t(o.mission)+' »'+(t(o.etape)?', étape « '+t(o.etape)+' »':'');else if(o.etat==='jeu'&&Number.isFinite(o.niveau))moment=(t(o.nom)?'niveau '+(o.niveau+1)+' « '+t(o.nom)+' », ':'')+'après '+Math.round(n(o.temps))+' s de jeu';else moment={accueil:'sur l’accueil',boutique:'dans la boutique',fin:'sur l’écran de fin'}[o.etat]||''
 const geste={appuie:'en touchant l’écran',glisse:'en glissant le doigt',relache:'en levant le doigt'}[o?.quand]||''
 const detail=[moment&&'Moment : '+moment+(geste?', '+geste:'')+(n(o?.score)?', score '+Math.round(o.score):'')+'.',ligne&&'Ligne '+ligne+' du jeu, avec ses voisines :\n'+l.slice(Math.max(0,ligne-3),ligne+2).join('\n').slice(0,900),'C’est arrivé à un vrai joueur alors que les robots n’avaient rien vu. Corrige la cause, qui peut être ailleurs que sur cette ligne. Ne cache pas l’erreur avec try.'].filter(Boolean).join('\n')
 let copie={};try{copie=JSON.parse(JSON.stringify(sauve))}catch{}
 return {message,moment,detail,appareil:m.appareil===true,reprise:o&&!estMonde(src)?{niveau:n(o.niveau),temps:n(o.temps),H:n(o.H)||640,sauve:copie}:null}
}
let partie=null
function jouer(f){
 const lu=C.verifierTel(f.src);if(lu.length)return toast(lu[0]);partie?.fin()
 // Le jeu auquel on joue devient le jeu ouvert : « c’est trop dur » parle de lui, pas d’un autre.
 if(nuage&&!busy&&doc!==f&&docs.includes(f))ouvre(f)
 const joue=f.src;let sauve={};try{sauve=JSON.parse(localStorage.getItem(cleJeu(f))||'{}')||{}}catch{}
 let rate=null,scoreFin=null,finLue='';$('partieNom').textContent=C.champ(f.src,'titre').slice(0,40)||f.name
 partie=bac($('ecran'),(m,dit)=>{
  if(m.type==='pret')dit({type:'jouer',code:f.src,theme:themeDe(f),sauve})
  if(m.type==='garde'&&typeof m.k==='string'&&m.k.length<80){sauve[m.k]=m.v;try{const t=JSON.stringify(sauve);if(t.length<50000)localStorage.setItem(cleJeu(f),t)}catch{}}
  if(m.type==='fin'){scoreFin=Number(m.score)||0;finLue=typeof m.texte==='string'?m.texte.slice(0,80):''}
  if(m.type==='erreur'&&!rate)rate=constat(m,joue,sauve)
 },estMonde(f.src))
 $('partie').onclose=()=>{partie?.fin();partie=null;if(nuage&&(rate||scoreFin!==null))view('chat');if(rate?.appareil)post('**La 3D s’est arrêtée sur ton appareil :** '+rate.message+' Ce n’est pas forcément un bug du jeu. Ferme les autres applis et relance.').append(action('Rejouer',()=>jouer(f),'primary'));else if(rate){const q='Corrige ce plantage : '+rate.message,m=post('**Le jeu a planté pendant ta partie :** '+rate.message+(rate.moment?'\n**Quand :** '+rate.moment+'.':''));m.append(action('Répare',e=>nuage&&!f.demo?retoucher(f,q,'Répare',[e.currentTarget],rate):(select(f),command(q+'\n'+rate.detail,'edit')),'primary'))}else if(scoreFin!==null){const avis=[],m=post((finLue?'Ta fin : **'+finLue.replaceAll('*','')+'**':'Dernier score : **'+Math.round(scoreFin)+'**')+'. Alors, c’était comment ? Je le retiens pour les prochains.');let note=false;for(const [t,q] of finLue?[['J’ai kiffé',''],['Pas crédible','Rends les dialogues plus naturels et l’histoire plus crédible, sans changer la vérité.'],['Trop facile à deviner','Rends la vérité moins évidente et les personnages plus ambigus.'],['Je n’ai rien compris','Rends l’histoire plus claire : qui est qui, ce qu’on cherche et pourquoi.']]:[['J’ai kiffé',''],['Trop dur','Rends le jeu un peu plus facile'+(f.moule?.g==='action'?'':', surtout au début.')],['Trop facile','Rends le jeu plus dur'+(f.moule?.g==='action'?'':' au fil de la partie.')],['Je me suis ennuyé','Rends le jeu plus varié et plus nerveux, sans changer son idée.']]){const b=action(t,()=>{const agit=q&&nuage&&!f.demo;if(agit&&busy)return toast('Attends que j’aie fini.');if(!note||!nuage)gout(f,t);note=true;if(agit)return retoucher(f,q,t,avis);if(nuage&&!q)avis.forEach(x=>x.disabled=true);if(q){changerJeu(f);$('question').value=q}});avis.push(b);m.append(b)}m.append(action('Changer un truc',()=>changerJeu(f)),action('Rejouer',()=>jouer(f)))}}
 $('partie').showModal()
}
const changerJeu=f=>{select(f);raccourcis?.();command('','edit');$('question').placeholder='Plus rapide, plus gros, autre couleur…'}
$('partieFin').onclick=()=>$('partie').close()
const seul=f=>(estMonde(f.src)?globalThis.NexsBac3D:globalThis.NexsBac).replace('<title>Jeu</title>',()=>'<title>'+f.name.replace(/\.jeu\.js$/,'').replace(/[<>&]/g,'')+'</title><meta name="apple-mobile-web-app-capable" content="yes">').replace('@@SEUL@@',()=>'<script>{const K='+JSON.stringify('NEXS/'+f.name).replaceAll('<','\\u003c')+';let s={};try{s=JSON.parse(localStorage.getItem(K)||"{}")||{}}catch{}jouer('+JSON.stringify(f.src).replaceAll('<','\\u003c')+','+JSON.stringify(themeDe(f))+',s,()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}})}</'+'script>')
// Goûts : rangés dans la mémoire du projet, que la personne peut lire et effacer.
function gout(f,t){
 const nom=C.champ(f.src,'titre').slice(0,40)||f.name,l=mem().split('\n').filter(Boolean);l.push('Goût • '+nom+' : '+t)
 while(l.join('\n').length>1000){const i=l.findIndex(v=>v.startsWith('Goût •'));if(i<0||i===l.length-1)break;l.splice(i,1)}
 const ok=l.join('\n').length<=1100&&saveMem(l.join('\n'));toast(ok?'C’est noté pour les prochains jeux.':'Je n’ai pas pu le noter ici.')
}
async function construireTel(x){
 if(busy)return
 const wait=post('Je code le jeu…'),dire=t=>{wait.querySelector('div').textContent=t;bottom()},theme=['Cartoon','Nature','Volcan','Glace','Neon','Sombre'].includes(x.theme)?x.theme:'Cartoon'
 return occupe(wait,async signal=>{
  let fic=[{id:'jeu',nom:'jeu.js',code:''}],r,notes=[],pb=[],panne=''
  for(let k=0,probleme='';k<2;k++){let lu,coupe=false;try{const a=await api('/chat',{engine:'tel',mode:'file',target:'jeu',plan:x,memory:mem(),done:[],probleme,...envoiJ(photosPlan.get(x)||[]),ask:'Écris le jeu.',onText:t=>dire('Je code le jeu… '+t.length+' caractères')},signal);fic[0].code='// thème : '+theme+'\n'+C.code(a.text);lu=C.verifierTel(fic[0].code)}catch(e){if(!e.coupe&&e.message!=='Code illisible.')throw e;lu=[e.message];coupe=!!e.coupe;probleme=coupe?'Ta réponse était trop longue, elle a été coupée avant la fin. Écris une version complète et nettement plus courte, sans perdre l’idée ni ses règles.':'Réponds avec un seul bloc de code complet.';if(!k){dire('Trop long ou illisible. Je le réécris plus court…');continue}}if(!lu.length)break;if(k)throw Error(coupe?'Le jeu est trop gros pour tenir en une réponse, même en deux essais. Relance, ou enlève un morceau de l’idée.':'Le code n’est pas utilisable : '+lu.join(' ')+' Relance, je ferai autrement.');probleme=lu.join(' ')}
  for(let tour=0;;tour++){
   dire(tour?'Je répare, puis mes robots rejouent. Essai '+(tour+1)+'…':'Mes robots jouent au jeu…')
   r=await robots(fic[0].code,theme,signal);pb=r.erreurs.concat(r.erreurs.length?[]:avisRobots(r).concat(manques(r,fic[0].code)).map(message=>({fichier:'jeu',ligne:null,message})))
   if(!pb.length||tour===3)break
   dire('Problème trouvé : '+pb[0].message+'\nJe cherche la cause…');let neuf=null,probleme=notes.length?'Déjà tenté : '+notes.join(' / '):''
   for(let k=0;k<2&&!neuf;k++){let a;try{a=await api('/chat',{engine:'tel',mode:'repare',plan:x,done:fic,erreurs:pb,probleme,ask:'Corrige ces problèmes.'},signal)}catch(e){if(e.name==='AbortError')throw e;if(e.coupe){probleme+=' Ta réponse était trop longue et coupée : change moins de choses.';continue}panne=e.message;break}try{const rep=C.lireJSON(a.text);neuf=C.reparer(fic,rep,C.verifierTel);notes.push(String(rep.summary||'correction').slice(0,200))}catch(e){probleme+=' Réponse inutilisable : '+(e.aide||e.message)}}
   if(!neuf)break;fic=neuf
  }
  const f=add(x.titre.replace(/[\\/:*?"<>|]/g,'').slice(0,40)+'.jeu.js',fic[0].code);f.jeu='tel';files();garder();noter(engine+'/'+project+'/'+f.name,{date:Date.now()})
  // Deuxième regard : un critique juge, le créateur répond. La nouvelle version doit passer les robots, sinon on garde l'ancienne.
  let debat=''
  if(!r.erreurs.length)try{
   dire('Le jeu tourne. Mon critique regarde et le juge…');const planche=await photographier(fic[0].code,theme,signal);if(planche)couverture(f,planche);if(signal.aborted)throw new DOMException('','AbortError')
   const cri=C.lireJSON((await api('/chat',{engine:'tel',mode:'critique',plan:x,memory:mem(),done:fic,essais:r.essais,...(planche&&imagesMax?{images:[planche],jointes:'Une planche de 4 captures du jeu, de gauche à droite : accueil, 3 secondes, 14 secondes, dernier niveau avec tout acheté. Un robot jouait.'}:{}),ask:'Juge ce jeu.'},signal)).text),pbs=(Array.isArray(cri.problemes)?cri.problemes:[]).filter(p=>p?.quoi&&p?.correction).slice(0,3).map(p=>({quoi:String(p.quoi).slice(0,300),correction:String(p.correction).slice(0,300)}))
   debat='\n**Le critique :** '+String(cri.verdict||'').slice(0,300)+pbs.map(p=>'\n- '+p.quoi).join('')
   if(!pbs.length)debat+='\nIl n’a rien trouvé à changer.'
   let mieux=null,rep=null,probleme=''
   for(let k=0;pbs.length&&k<2&&!mieux;k++){
    dire(k?'Sa correction a cassé un truc. Il reprend…':'Le créateur répond au critique…')
    rep=null;const a=await api('/chat',{engine:'tel',mode:'ameliore',plan:x,memory:mem(),done:fic,essais:r.essais,critique:{garder:String(cri.garder||'').slice(0,300),problemes:pbs},probleme,ask:'Réponds au critique et améliore le jeu.'},signal)
    try{rep=C.lireJSON(a.text);if(!rep.edits?.length)break;const essai=C.reparer(fic,rep,C.verifierTel);dire('Mes robots essaient la nouvelle version…');const r2=await robots(essai[0].code,theme,signal);if(r2.impossible||r2.erreurs.length||juge(r2,essai[0].code).length>juge(r,fic[0].code).length)throw Error(r2.erreurs[0]?.message||juge(r2,essai[0].code)[0]||'essai impossible');mieux=essai;r=r2}catch(e){if(e.name==='AbortError')throw e;probleme='Ta version précédente a échoué : '+(e.aide||e.message)}
   }
   if(pbs.length)debat+=mieux?'\n**Le créateur a changé :** '+String(rep.summary||'').slice(0,400):rep&&!rep.edits?.length?'\n**Le créateur n’a rien changé.**':rep?'\n**Pas gardé :** ses changements cassaient le jeu, je laisse la première version.':'\n**Pas gardé :** sa réponse était illisible, je laisse la première version.'
   if(rep?.refuse)debat+='\n**Il a refusé :** '+String(rep.refuse).slice(0,300)
   if(mieux){f.undo.push(f.src);f.src=mieux[0].code;fic=mieux;if(f===doc){$('code').value=f.src;lines()}garder()}
  }catch(e){debat+=e.name==='AbortError'?'\n**Critique arrêtée à ta demande.** Le jeu reste jouable.':'\n**Critique interrompue :** '+e.message+' Le jeu reste jouable.'}
  if(panne)debat+='\n**Réparation interrompue :** '+panne
  wait.remove();const bilan=r.erreurs.length?'bug':'pret'
  if(nuage){ouvre(f);const m=fini(f,r,r.erreurs.length?'Presque prêt, il reste un bug':'C’est prêt'),d=node('details');d.append(node('summary','Ce que mes robots et mon critique ont vu'),rich((r.erreurs.length?'Bug : '+r.erreurs[0].message+'\n':'')+phraseRobots(r)+juge(r,fic[0].code).map(a=>'\n**À revoir :** '+a).join('')+(notes.length?'\n**Réparé en route :** '+notes.join(' / '):'')+debat));if(r.erreurs.length)m.querySelector('.boutons').append(action('Répare',e=>retoucher(f,'Corrige ce plantage : '+r.erreurs[0].message,'Répare',[e.currentTarget])));m.append(d);return bilan}
  const plante=r.erreurs.length,m=post((plante?'**Il reste un bug :** '+r.erreurs[0].message:'**Le jeu est prêt.** '+phraseRobots(r)+(r.meta?.niveaux&&!r.meta.recit?' '+r.meta.niveaux+' niveaux, '+r.meta.boutique+' achats.':'')+juge(r,fic[0].code).map(a=>'\n**À revoir :** '+a).join(''))+(notes.length?'\n**Réparé en route :** '+notes.join(' / '):'')+debat+'\n**À toi :** mes robots voient les bugs, pas si c’est amusant. Joue et dis-moi ce qui t’ennuie.',false,'NEXS / '+x.titre.toUpperCase())
  m.append(action('Jouer',()=>jouer(f),'primary'),action('Changer un truc',()=>changerJeu(f)),action('Garder le jeu',()=>download(f.name.replace(/\.jeu\.js$/,'')+'.html',seul(f))),action('Voir le code',()=>select(f)));return bilan
 })
}
async function construire(x){
 if(busy)return
 if(engine==='tel')return construireTel(x)
 const wait=post('J’écris les scripts…'),faits=[],zone=wait.querySelector('div')
 const etat=(i,n)=>{zone.replaceChildren(...C.AECRIRE.map((f,k)=>node('div',(k<i?'✓ ':k===i?'› ':'  ')+f.nom+(k===i&&n?' · '+n+' caractères':''),k<=i?'':'attente')));bottom()}
 await occupe(wait,async signal=>{
  for(const [i,f] of C.AECRIRE.entries()){
   etat(i,0);let c='',soucis=[],probleme=''
   for(let essai=0;essai<2;essai++){
    const r=await api('/chat',{engine:'rb',mode:'file',target:f.id,plan:x,done:faits,probleme,ask:'Écris '+f.nom+'.',onText:t=>etat(i,t.length)},signal)
    c=C.code(r.text);soucis=C.verifier(c);if(!soucis.length)break;probleme='Ta version précédente avait ces problèmes : '+soucis.join(' ')
   }
   faits.push({id:f.id,nom:f.nom,code:c,soucis})
  }
  faits.push({id:'kit',nom:'NexsKit.luau',code:C.KIT,soucis:[]})
  const dossier=x.titre.replace(/[\\/:*?"<>|]/g,'').slice(0,40)
  const added=faits.map(f=>{const d=add(dossier+' - '+f.nom,f.code);d.jeu=f.id;return d});files();garder();noter(engine+'/'+project+'/'+dossier,{date:Date.now()})
  const soucis=faits.flatMap(f=>f.soucis.map(z=>f.nom+' : '+z)).concat(C.liaisons(faits)),lignes=faits.reduce((n,f)=>n+f.code.split('\n').length,0)
  wait.remove();const m=post('**Fait :** '+(faits.length-1)+' scripts écrits, plus mon kit d’interface, '+lignes+' lignes en tout, rangés dans Créations.\n**Relu automatiquement :** '+(soucis.length?soucis.join(' '):'blocs fermés et noms cohérents entre les scripts.')+'\n**Pas testé :** je ne peux pas lancer Roblox Studio d’ici. Il y aura peut-être des bugs.',false,'NEXS / '+x.titre.toUpperCase())
  const o=node('ol');for(const f of C.FICHIERS)o.append(node('li',f.nom.split('.')[0]+' ('+f.classe+') dans '+f.lieu));m.append(node('strong','À faire par toi, dans un projet vide'),o,p('Lance avec Play. Si une ligne rouge apparaît dans Output, colle-la-moi.'))
  m.append(action('Voir le code',()=>select(added[1]),'primary'),...(nuage||offline?[]:[action('Mettre dans Studio',()=>{plan=x;versStudio(x.titre,faits)},'primary')]),action(nuage?'Télécharger pour Studio':'Exporter pour Studio',()=>{download(dossier+'.rbxmx',C.rbxmx(x.titre,faits));if(nuage)toast('Sur ton PC, enlève « .txt » à la fin du nom avant de le glisser dans Studio.')}),...faits.map(f=>action('Copier '+f.nom.split('.')[0],()=>copier(f.code))))
  return true
 })
}
$('send').onclick=ask
const brouillon=()=>{try{const v=$('question').value;v?localStorage.setItem(key()+'/brouillon',v):localStorage.removeItem(key()+'/brouillon')}catch{}}
$('question').addEventListener('input',brouillon);$('send').addEventListener('click',()=>setTimeout(brouillon,50));addEventListener('pagehide',brouillon)
$('idees').onclick=idees
$('question').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!busy)ask()}
function bridge(){
 if(engine==='tel')return jouer(doc)
 if(engine==='ue'){
  modal('Unreal Editor',p('Ouvre les fichiers .cpp et .h de ton dossier Source. Pour un Blueprint, colle les nœuds copiés dans l’éditeur. Les fichiers .uasset ne sont pas modifiés.'),
  action('Coller des nœuds Blueprint',()=>paste(true),'primary'),
  p('Sélection de scène • Sur PC, exécute Selection_Unreal.py depuis Unreal Editor. Ouvre ensuite le rapport JSON dans Saved/NEXS. Cette opération lit ta sélection et ses références.'),
  action('Ouvrir un rapport',() =>{closePop();$('open').click()}));return
 }
 const info=p('Dans Roblox Studio, ouvre Assistant, puis … et Manage MCP Servers. Active Enable Studio as MCP server. Le connecteur Windows appelle uniquement les outils de lecture.')
 if(offline||nuage){modal('Roblox Studio',info,p('La connexion est disponible dans la version Windows. Ici, tu peux coller un extrait Luau.'),action('Coller un extrait',()=>paste(false)));return}
 const btn=action('Interroger Studio sur ce PC',async()=>{
  btn.disabled=true;info.textContent='Recherche du serveur Studio…'
  try{
   const {schemas}=await api('/studio',{action:'connect'})
   if(!$('pop').open||!btn.isConnected)return
   const menu=node('select'),fields=node('div'),result=node('textarea'),storeId={}
   result.placeholder='Résultat de Studio';result.readOnly=true
   const names={list_roblox_studios:'Lister les sessions',get_studio_state:'Vérifier la session',script_read:'Lire un script',script_search:'Rechercher un script'}
   for(const name of Object.keys(names))if(schemas[name])menu.append(new Option(names[name],name))
   const inputs=[]
   menu.onchange=()=>{
    fields.replaceChildren();inputs.length=0
    const schema=schemas[menu.value]
    for(const [k,d] of Object.entries(schema.properties||{})){
     const label=node('label',k+(schema.required?.includes(k)?' *':'')),input=d.enum?node('select'):node('input')
     if(d.enum)d.enum.forEach(v=>input.append(new Option(v,v)))
     else input.placeholder=d.description||k
     if(d.default!=null)input.value=d.default
     if(k==='studio_id')input.value=storeId.id||''
     if(k==='datamodel_type')input.value='Edit'
     label.append(input);fields.append(label);inputs.push({k,input,d})
    }
   };menu.onchange()
   const call=action('Lire',async()=>{
    call.disabled=true;copy.disabled=true;result.value=''
    const args={}
    for(const {k,input,d} of inputs){const v=input.value.trim();if(k==='studio_id')storeId.id=v;if(v!=='')args[k]=['number','integer'].includes(d.type)?Number(v):d.type==='boolean'?v==='true':v}
    const name=menu.value
    try{const r=await api('/studio',{action:name,args});result.value=r.text;copy.disabled=name!=='script_read'||!r.text}
    catch(e){result.value=e.message}finally{call.disabled=false}
   },'primary')
   const copy=action('Importer comme référence texte',()=>{select(add('Lecture-Studio.txt',result.value));closePop()});copy.disabled=true
   modal('Studio • outils de lecture',p('Liste les sessions et recopie le studio_id de ton projet. Pour la lecture, saisis le chemin complet du script. Le résultat brut peut contenir des numéros de ligne.'),menu,fields,call,result,copy)
  }catch(e){info.textContent=e.message}finally{btn.disabled=false}
 },'primary')
 modal('Roblox Studio',info,btn,action('Coller du Luau',()=>paste(false)))
}
async function versStudio(titre,faits){
 const zone=p('Connexion à Studio…'),liste=node('div',undefined,'idees');modal('Mettre dans Studio',zone,liste)
 try{
  await api('/studio',{action:'connect'})
  const r=await api('/studio',{action:'list_roblox_studios',args:{}}),l=C.lireJSON(r.text).studios||[]
  if(!l.length)throw Error('Aucune fenêtre Studio ouverte. Ouvre une place vide, puis recommence.')
  zone.textContent='Choisis la fenêtre. Prends une place vide, pas ton vrai jeu.'
  for(const f of l)liste.append(action((f.name||f.id)+(f.mode==='Play'?' (en train de tourner)':''),()=>confirmerStudio(f,titre,faits)))
 }catch(e){zone.textContent=e.message}
}
async function confirmerStudio(f,titre,faits){
 const zone=p('Je regarde ce qu’il y a dedans…');modal('Vérification',zone)
 try{
  const v=await api('/construire',{etape:'preparer',studio_id:f.id,titre,fichiers:faits.map(({id,code})=>({id,code}))})
  if(!v.jeton){zone.textContent='Je m’arrête là. Dans « '+v.place+' », ces scripts existent déjà et ne viennent pas de moi : '+v.bloques.join(', ')+'. Ouvre une place vide.';return}
  zone.textContent='Projet : '+v.place+'\n\nJ’ajoute : '+(v.nouveaux.join(', ')||'rien')+(v.remplaces.length?'\nJe remplace mes anciens scripts : '+v.remplaces.join(', ')+' (copie gardée)':'')+'\n\nJe ne supprime rien et je ne publie rien.'+(v.objets>6?'\n\nAttention : cette place contient déjà '+v.objets+' éléments. C’est peut-être un vrai projet.':'')
  $('body').append(action('Oui, mets-le dans « '+v.place+' »',async()=>{
   closePop()
   try{const r=await api('/construire',{etape:'valider',jeton:v.jeton});const m=post('**Fait :** '+r.fait+' scripts installés dans « '+v.place+' » et relus.\n**Pas testé :** je peux lancer le jeu moi-même et corriger mes erreurs.')
    m.append(action('Tester et réparer',()=>essayer(f,v.place,titre,faits,plan),'primary'))
    m.append(action('Revenir en arrière',async()=>{if(!await oui('Retirer mes scripts de « '+v.place+' » et remettre la version d’avant ?','Revenir'))return;try{const b=await api('/construire',{etape:'annuler',studio_id:f.id,oui:true});post('C’est fait : '+b.retires+' scripts retirés, '+b.remis+' remis. Les versions retirées sont dans ServerStorage > NEXS_Sauvegardes.')}catch(e){post(e.message)}}))
   }catch(e){post(e.message)}
  },'primary'),action('Non',closePop))
 }catch(e){zone.textContent=e.message}
}
async function essayer(f,place,titre,faits,leplan){
 if(busy)return toast('Termine ou arrête la demande en cours.')
 if(!await oui('Je lance le jeu dans « '+place+' », je lis les erreurs et je corrige mes trois scripts. Trois corrections maximum, avec une copie gardée à chaque fois. D’accord ?','Vas-y'))return
 const wait=post('Je prépare l’essai…'),dire=t=>{wait.querySelector('div').textContent=t;bottom()},notes=[]
 const erreur=e=>'- '+(e.fichier?C.FICHIERS.find(d=>d.id===e.fichier).nom+', ligne '+e.ligne+' : ':'')+e.message
 let corrections=0
 await occupe(wait,async signal=>{
  const {mandat}=await api('/construire',{etape:'autoriser',studio_id:f.id,oui:true},signal)
  for(;;){
   dire('Essai '+(corrections+1)+' : je lance le jeu et je regarde pendant quelques secondes…')
   const r=await api('/construire',{etape:'lancer',mandat},signal)
   if(!r.erreurs.length||corrections===3){
    wait.remove()
    const fait=corrections?'\n**'+(r.erreurs.length?'Tenté':'Corrigé')+' :** '+corrections+' fois.\n'+notes.map(n=>'- '+n).join('\n'):'',vu=r.textes.length?'\n**Vu à l’écran :** '+r.textes.slice(0,5).join(' · '):''
    const reste=r.autres?'\n**À part :** '+r.autres+' autre(s) message(s) rouge(s) dans Output, qui ne viennent pas de mes scripts.':''
    if(r.erreurs.length)post('**Pas fini :** après trois corrections, il reste ceci :\n'+r.erreurs.map(erreur).join('\n')+fait+reste+'\n\nJe m’arrête là plutôt que de tourner en rond.',false,'NEXS / ESSAI')
    else post('**Essayé :** le jeu démarre et tourne une dizaine de secondes sans erreur de mes scripts.'+fait+vu+reste+'\n**Pas testé :** je n’ai pas joué. Fais une partie pour voir si les règles marchent et si c’est amusant.',false,'NEXS / ESSAI')
    return true
   }
   dire('J’ai trouvé '+r.erreurs.length+' problème(s). Je cherche la cause…\n'+r.erreurs.map(erreur).join('\n'))
   let probleme=notes.length?'Déjà tenté : '+notes.join(' / '):'',neuf=null,rep
   for(let k=0;k<2&&!neuf;k++){
    const a=await api('/chat',{engine:'rb',mode:'repare',plan:leplan,done:faits.map(({id,nom,code})=>({id,nom,code})),erreurs:r.erreurs,probleme,ask:'Corrige ces erreurs.'},signal)
    try{rep=C.lireJSON(a.text);neuf=C.reparer(faits,rep)}catch(e){if(k)throw Error('Je n’ai pas réussi à écrire une correction valable : '+e.message+' Le jeu garde la dernière version installée.');probleme+=' Ta réponse précédente était inutilisable : '+(e.aide||e.message)}
   }
   signal.throwIfAborted()
   await api('/construire',{etape:'corriger',mandat,titre,fichiers:neuf.map(({id,code})=>({id,code}))},signal)
   for(const [i,n] of neuf.entries()){
    const d=docs.find(d=>d.jeu===n.id&&d.src===faits[i].code);if(d&&n.code!==d.src){d.undo.push(d.src);d.src=n.code;if(d===doc){$('code').value=d.src;lines()}}
    faits[i].code=n.code
   }
   garder();corrections++;notes.push(String(rep.summary||'correction').slice(0,240))
  }
 })
}
function jeux(){
 const S=globalThis.NexsSavoir,l=node('ol');for(const [n,k] of S.TOP)l.append(node('li',n+' : environ '+k+' 000 joueurs en même temps'))
 modal('Ce qui marche sur Roblox',p('Relevé du '+S.DATE+'. Ça bouge d’heure en heure. Je connais ces jeux par leurs pages et des guides, je n’y ai pas joué.'),l,...[['Une bonne interface',S.INTERFACE],['Ce qui est satisfaisant',S.SATISFAISANT],['Les thèmes',S.THEMES]].flatMap(([t,l])=>{const u=node('ul');l.forEach(v=>u.append(node('li',v)));return [node('b',t),u]}),node('b','Les familles de jeux'),...S.FAMILLES.map(f=>{const d=node('div',undefined,'plan');d.append(node('strong',f.nom),p(f.jeux),p(f.boucle),p('Pourquoi ça prend, à mon avis : '+f.pourquoi),...(f.joueur?[p(f.joueur)]:[]),action('Créer un jeu de ce genre',()=>{closePop();command('Un jeu du genre « '+f.nom+' » : ','plan')}));return d}))
}
$('bridge').onclick=bridge
window.addEventListener('beforeunload',event=>{
 if(local)return // les copies sont gardees automatiquement
 if([doc,...docs].some(f=>f.src!==f.base)||[...workspaces.values()].some(item=>item.docs.some(f=>f.src!==f.base))){event.preventDefault();event.returnValue=true}
})
let premier='tel';try{const m=localStorage.getItem('nexs-moteur');if(names[m]&&!nuage)premier=m}catch{}
addEventListener('DOMContentLoaded',()=>{workspace(premier,names[premier]);refresh();view('accueil')})
async function brancher(){const x=await claude.use('sample');sample=x;refresh();try{imagesMax=Number((await x?.limits?.())?.images?.maxCount)||0}catch{imagesMax=0}}
if(nuage&&window.claude?.use){brancher();claude.use('downloads').then(x=>saver=x)}
