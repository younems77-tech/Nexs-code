// Une seule conversation : Nexs comprend s'il faut parler, créer ou changer. Raccourcis au besoin, visage, voix.
const NM=globalThis.NexsMoules,petit=()=>!!appli?.etat().local,plat2=t=>NM.plat(t).replace(/[’']/g,' ').replace(/[^a-z0-9? ]+/g,' ').replace(/\s+/g,' ').trim()
function raccourcis(l=[]){$('raccourcis').replaceChildren(...l.filter(Boolean).slice(0,4).map(([t,f])=>action(t,()=>{raccourcis();typeof f==='function'?f():envoyer(f||t)})));$('raccourcis').hidden=!l.length;bottom()}
function envoyer(t){$('mode').value='chat';$('question').value=t;ask()}
const jeuOuvert=()=>engine==='tel'&&doc&&!doc.demo&&/\bconst\s+(jeu|monde)\s*=/.test(doc.src)?doc:null
// Ce que Nexs vient de proposer et qu'un « oui » lance : {t} pour créer, {t,f,l} pour changer le jeu f, avec les photos l.
let propose=null
const R={faire:/\b(fai[st]?|faire|fabrique\w*|cree\w*|construi\w*|codes?|coder|developpe\w*|genere\w*|invente|j?veux?|veut|voudrais|voulais|aimerais?|envie)\b/,chose:/\b(jeux?|histoires?|enquetes?|villes?|mondes?|runner|visual novel)\b/,avis:/\b(idees?|propose\w*|conseils?|avis|penses?|recherche\w*)\b/,question:/^(comment|pourquoi|c est quoi|qu est|quel|quels|quelle|quelles|qui|combien|est ce|a quoi|ca veut)\b/,changer:/\b(change\w*|r?ajoute\w*|supprime\w*|vire|rends|rendre|mettre|diminue\w*|ralenti\w*|accelere\w*|enleve\w*|retire\w*|remplace\w*|corrige\w*|repare\w*|modifie\w*|ameliore\w*|mets?|augmente\w*|baisse\w*|trop|plus|moins|bugs?|bugue|plante|marche pas|refais|remets?|remettre|renomme\w*)\b/,oui:/^(oui|ouais|ouai|yes|vas y|go|ok|okay|d accord|carrement|fais le|fait le|lance|c est bon|parfait|allez|chaud|grave)( (vas y|go|fais le|fait le|lance|oui|stp|la|ca|construis|cree))*$/}
// Règles simples plutôt que l'IA : c'est immédiat, et pareil avec tous les cerveaux.
// Tournures qui contiennent un mot de changement sans rien demander : « trop bien », « plus tard », « change rien ».
const CREUX=/\btrop (bien|cool|bon|content\w*|hate|fatigue\w*|creve\w*|marrant\w*|drole|beau|belle|style\w*|genial\w*)\b|\b(aime|adore|kiffe) trop\b|\b(en peux|en peut|es|est) plus( la)?$|\bfait trop (chaud|froid|nuit|tard)\b|\b(ai|a) plus (de |d )?(batterie|temps|reseau|forfait|argent|faim)\b|\bplus fort que moi\b|\bmanque (rien|pas)\b|\bpas (si |trop )?(nul|moche|mal|pourri)\w*|^(c est |t es )?trop forte?( merci)?$|\bc est (bien |beaucoup |deja )?(plus clair|mieux)\b|\bplus (tard|envie|besoin|rien|ou moins)\b|\b(au moins|en plus|non plus|moins envie|change\w* d avis)\b|\b(change\w*|touche|modifie\w*) (surtout )?(rien|pas)\b/g
// Morceaux de phrase qui parlent d'un jeu sans en demander un : un refus, un jeu déjà fait, une question sur ce que Nexs sait faire.
const CHOSE=R.chose.source.slice(2,-2)
const SANSJEU=[RegExp('\\b(veux|voudrais|fai[st]|faire|faut|cree\\w*|construi\\w*|fabrique\\w*|genere\\w*|invente|envie|besoin) (surtout |vraiment |meme )?(pas|plus|jamais|aucun)\\b.{0,20}\\b'+CHOSE+'\\b'),RegExp('\\b(pas|plus|jamais) (envie|besoin)\\b|^(pas|plus) (de |d |un |une )'+CHOSE+'\\b|\\b(arrete|evite)\\b.{0,20}\\b'+CHOSE+'\\b'),/\b(j|tu|t|on|il|elle|ils|elles) (ai|as|a|ont) (deja |jamais |pas )?(fait|cree|construit|code|invente|genere|fabrique|developpe)\b|\bca (me |te )?fait\b/,RegExp('\\btu sais\\b|\\bquoi comme\\b|\\bfa(is|ire) quoi\\b|\\bc est quoi\\b|\\btu (fais|peux|pourrais)( me)?( faire| creer)? des '+CHOSE+'\\b')]
// Beaucoup de retouches se disent sans verbe de changement : « il manque du son », « on voit rien », « je voudrais un fond bleu ».
const OBJET='(boss|ennemis?|monstres?|perso|persos|personnages?|heros|heroine|niveaux?|fond|decors?|musiques?|sons?|bruits?|menu|boutons?|scores?|vies?|pieces?|boutiques?|voitures?|armes?|epees?|chapeaux?|dialogues?|textes?|fins?|maps?|cartes?|couleurs?|vitesse|missions?|ecran|camera|intro|debut|titre|nuit|ciel|pluie|neige|pieges?|obstacles?|bonus|sauts?|gravite|animations?|commandes|controles|joystick|chrono|temps|meteo|coffres?|quiz|histoire|ville|jeu)'
const VOULOIR='(j?veux|voudrais|voulais|aimerais?|faut|faudrait|manque|pourrait avoir|peut avoir|fais|fait|faire|donne|ecris|traduis|colorie)',DETAIL=OBJET.replace('|histoire|ville|jeu',''),GATE='(nule?s?|nulles?|moches?|pourrie?s?|caches?|cachee?s?|invisibles?|illisibles?|bloquee?s?|coupee?s?|floue?s?|vides?|noire?s?|buguee?s?|bizarres?|injouables?|repetiti\\w*|ennuyeu\\w*|chiante?s?)'
const RETOUCHE=[RegExp('\\b'+VOULOIR+'\\b.{0,30}\\b'+DETAIL+'\\b'),/\b(agrandi\w*|allonge[rz]?|rallonge\w*|raccourci\w*|double[rz]? (la|le|les)|continue (l |la |le )(histoire|jeu|ville)|lague?|lag|rame|injouable|donne lui|donne leur)\b/,
 RegExp('\\b'+OBJET+'\\b.{0,25}\\b(est|sont|fait|reste|restent|devient)( \\w+)? '+GATE+'\\b'),RegExp('\\b'+OBJET+'\\b.{0,25}\\bpas (assez|d |de |du tout)'),/\bon (voit|entend|comprend) (rien|pas|que dalle)\b/,/\b(se lance|demarre|s ouvre|repond|s affiche) (pas|plus)\b/,/\b(peux|peut|arrive) (pas|plus) (a )?(tourner|sauter|bouger|jouer|avancer|reculer|tirer|sortir|entrer|conduire|toucher)\b/,/\b(il )?se passe rien\b/]
// Ici on parle du jeu, on ne demande pas d'y toucher.
const CAUSER=/\b(savoir|comprendre|parler|discuter|explique\w*|raconte\w*|resume\w*|decri[st]?|montre\w*|liste\w*|je suis (bloque|perdu)\w*|j ai (fini|gagne|perdu|adore|aime)|je (fais|joue)|voir (la|le|les)|chez moi|achet\w*|ma (vie|voiture)|me faut du temps|demain|plus tard|tout a l heure)\b/
const AVISER=/\b(a ton avis|t en penses?|tu en penses?|tu (ferais|mettrais|changerais|ajouterais|ameliorerais|vois|proposes?) quoi|quoi (changer|ajouter|ameliorer|de plus)|t es (plus |toujours |encore )?la|fai[st](re)?( moi)? un resume)\b/
// Genres qu'on demande sans dire « jeu ».
const GENRE='(simulateur|simulator|tycoon|platformer|rpg|obby|gta|mario|puzzle|quiz|tower defense|battle royale|course de \\w+|enquete|visual novel)'
// « Fais-moi un jeu… Dans le jeu, on… » : une idée racontée en détail parle aussi « du jeu », ça reste une création.
const DEMANDE=RegExp('\\b(fai[st]|faire|cree|creer|construi[st]|construire|fabrique|genere|invente|imagine|code|developpe|j?veux|voudrais|aimerais|envie d)( moi| nous| bien| faire| creer)* une?( petite?| mini| autre| nouveau| nouvel| nouvelle| vraie?| gros| grosse| grande?)* '+CHOSE+'\\b')
// Dans une idée racontée, « on te propose des missions » ou « il recherche sa fille » ne demande pas un avis.
const CONSEIL=/\b(((t|tu) )?en (penses?|dis)|tu penses? quoi|ton avis|conseille\w*|(des|une|d|plein d) idees?( de jeux?)?( pour moi| stp| a me (donner|proposer))?$|pas (d|trop d) idees?|(as|aurais)( tu)? (des|une) idees?|(tu|vas y|et|alors) (me )?propose\w*|propose moi|^propose\w*|aide moi a (trouver|choisir))\b/
// « Remets comme avant » : toute la phrase doit le dire. « Remets le boss comme avant » reste un changement.
const AVANT='(comme (avant|c etait|il etait)( avant)?|(a |sur )?(la |l )?(ancienne version|version (d avant|precedente)))'
const REVENIR=RegExp('^((non|nan|bon|en fait|finalement|nexs|allez) )*((tu peux|tu pourrais|peux tu|je veux|je voudrais) )?((remets?|remettre)( (le|la|tout|ca|moi))*( jeu)? '+AVANT+'|(reviens|revenir|retourne|retour) (en arriere|avant|'+AVANT+')|(c etait|je preferais|j aimais)( bien)? mieux avant|je prefer(e|ais) (avant|'+AVANT+'))( (stp|svp|merci|s il te plait))*$')
const ANNULE=/^((non|nan|bon|en fait|finalement|nexs|allez) )*((tu peux|tu pourrais|peux tu) )?annuler?( (ca|tout ca|la derniere modif\w*|le dernier changement|ce changement|cette modif\w*))?( (stp|svp|merci|s il te plait))*$/
function intention(q){
 // « Est-ce que tu peux… » est une demande polie, pas une question.
 const poli=t=>t.replace(/^((nexs|dis|stp|salut|yo|et|bon|alors) )*est ce que (?=(tu|on) (peux|peut|pourrais|pourrait)\b)/,'')
 const t=poli(plat2(q)),nu=t.replaceAll('?','').trim(),j=jeuOuvert(),ce=/\b(le|ce|mon|ton|notre|du|au) jeu\b/.test(t)
 if(propose&&(!propose.f||propose.f===j)&&R.oui.test(nu))return 'oui'
 if(j&&(REVENIR.test(nu)||!propose&&ANNULE.test(nu)))return 'revenir'
 const bouts=String(q).split(/[,.;:!\n]+|\s(?:mais|plutôt|plutot)\s/i).map(x=>poli(plat2(x))).filter(x=>x&&!SANSJEU.some(r=>r.test(x))),reste=bouts.join(' ')
 // La demande doit venir avant tout « le jeu », sinon c'est du jeu ouvert qu'on parle.
 const k=bouts.findIndex(x=>DEMANDE.test(x)),neuf=k<0?null:bouts[k].match(DEMANDE),explicite=!!neuf&&!/\b(le|ce|mon|ton|notre|du|au) jeu\b/.test([...bouts.slice(0,k),/jeux?$/.test(neuf[0])?bouts[k].slice(0,neuf.index):bouts[k]].join(' ')),veut=explicite||R.faire.test(reste)&&R.chose.test(reste)
 // « T'es la dernière gardienne » raconte, « t'es là ? » appelle.
 if(AVISER.test(explicite?t.replace(/\bt es (\w+ )?la\b/g,' '):t))return 'parle'
 // « Je veux que l'histoire soit plus sombre » parle du jeu ouvert, « une histoire plus sombre » en demande une autre.
 const dedans=ce&&!explicite||/\b(l (histoire|enquete)|(la|cette) ville|(le|ce) monde)\b/.test(t)&&!RegExp('\\b(un|une|autre|nouveau|nouvelle) (\\w+ )?'+CHOSE+'\\b').test(t)
 if(j&&R.changer.test(nu.replace(CREUX,' '))&&!R.question.test(t)&&(dedans||!veut))return 'change'
 if(j&&!R.question.test(t)&&!CAUSER.test(t)&&(dedans||!veut)){const x=nu.replace(CREUX,' ');if(RETOUCHE.some(r=>r.test(x)))return 'change'}
 if(R.question.test(t))return 'parle'
 if(/^(un|une) (mini |petite? |autre |nouveau |nouvelle )*(jeu|histoire|enquete|ville|monde)\b/.test(reste)&&reste.split(' ').length>3)return 'cree'
 if(/^(jeu|histoire|enquete) (de|d|du|avec|sur|ou) \w/.test(reste)&&!/\b(c est|quoi|quel\w*|prefere\w*|mots?)\b/.test(t))return 'cree'
 if(!CAUSER.test(t)&&RegExp('^(un |une )?'+GENRE+' (de|d|du|des|sur|avec|dans|ou|pour) |\\b(fais|faire|cree\\w*|construi\\w*|code|invente|genere|fabrique|j?veux|voudrais|aimerais|envie d)( moi| nous)?( un| une)( petite?| mini| vrai)? '+GENRE+'\\b').test(reste))return 'cree'
 if(!j&&/\b(veux|voudrais|aimerais|envie de) jouer a un (truc|machin)\b/.test(reste))return 'cree'
 if(/\bsi (on|tu) (faisai[st]|creai[st]) (un|une) /.test(reste)&&R.chose.test(reste))return 'cree'
 if(/\b(j ai une idee|mon idee)\b/.test(t))return t.split(' ').length>8?'cree':'parle'
 if(!j&&/^(tu peux |tu pourrais |peux tu )?(me )?(fai[st]|faire|cree|creer|invente)( moi)? (un truc|quelque chose)\b/.test(reste))return 'cree'
 if(explicite)return CONSEIL.test(nu)?'parle':'cree'
 if(veut&&!ce&&!R.avis.test(t.replace(/\b(tes|ta) (propres? )?recherches?\b/g,'')))return 'cree'
 return 'parle'
}
const VIDE=new Set('un une des le la les de du d l a au en et ou que qui moi me m te t tu je j ca ce se s stp svp plait vraiment bien truc nouveau autre petit super bon cool jeu jeux nexs pour avec dans sur est peux pourrais mobile telephone wsh wesh yo salut'.split(' '))
const matiere=q=>plat2(q).split(' ').filter(m=>m&&m!=='?'&&!VIDE.has(m)&&!R.faire.test(m))
// Marques cachées que le cerveau pose en fin de réponse.
const sansMarques=t=>String(t).replace(/\n?\s*\[?\b(SUITE|CREER|CHANGER)\s*:[\s\S]*$/,'').replace(/\[\s*$/,'').trim()
function marques(t){const s=(t.match(/\[?SUITE\s*:\s*([^\]\n]+)/)||[])[1],c=(t.match(/\[?CREER\s*:\s*([^\]\n]+)/)||[])[1],g=(t.match(/\[?CHANGER\s*:\s*([^\]\n]+)/)||[])[1],net=x=>x&&x.trim().length>8?x.trim().slice(0,400):'';return {suite:(s||'').split('|').map(x=>x.trim().replace(/^["«]\s*|\s*["»]$/g,'')).filter(x=>x&&x.length<=42&&x!=='a'&&x!=='b').slice(0,3),creer:net(c),changer:net(g)}}
// Répétitions : une phrase déjà dite ne repasse pas.
const phrases=t=>(String(t).match(/[^.!?…\n]+[.!?…]*\n*/g)||[]),cle=t=>NM.plat(t).replace(/[^a-z0-9]+/g,' ').trim()
const dejaDit=()=>new Set([...$('feed').children].filter(e=>e._d&&!e._d.me&&!e._d.attente).slice(-5).flatMap(e=>phrases(e._d.txt).map(cle)).filter(x=>x.length>14))
function sansBoucle(t){const vu=new Set();return phrases(t).filter(p=>{const k=cle(p);if(k.length<10)return true;if(vu.has(k))return false;vu.add(k);return true}).join('').trim()}
function radote(t,deja){const l=phrases(t).map(cle).filter(x=>x.length>14);return l.length>0&&l.filter(x=>deja.has(x)).length/l.length>=.5}
async function discuter(q,mis,vus){
 const history=hist(),deja=dejaDit();view('chat');moi(q,mis);const wait=post('…');wait.classList.add('pense');visage.etat='pense'
 const ok=await occupe(wait,async signal=>{
  const web=await recherche(q,history,wait,signal),j=jeuOuvert(),d={...(web?{web}:{}),engine,tone:tone(),project,name:j?j.name:'',source:j&&!petit()?j.src:'',history,memory:mem(),refs:'',ask:q,mode:'chat',unique:true,vocal:vocal.ouvert,jeu:j?titreDe(j.name,j.src):'',...(j?{plan:{genre:estMonde(j.src)?'monde':/histoire:\s*\{/.test(j.src)?'histoire':'action',style:'ambiance'}}:{}),...envoiJ(vus,mis.perdu)}
  const vu=t=>{const n=sansMarques(t);if(!n)return;wait.classList.remove('pense');wait.querySelector('div').textContent=n;bottom();vocal.dit(n,false,deja)}
  let r=await api('/chat',{...d,onText:vu},signal),t=sansBoucle(sansMarques(r.text)),m=marques(r.text)
  if(!t||radote(t,deja)){r=await api('/chat',{...d,history:'',redite:true},signal);t=sansBoucle(sansMarques(r.text));m=marques(r.text)
   if(!t||radote(t,deja)){t='Je crois que je n’ai pas bien compris. J’ai lu : « '+q.slice(0,120)+' ». Tu veux quoi ?';const x=matiere(q).length>1?q:'';m={suite:[],creer:j?'':x,changer:j?x:''}}}
  wait.remove();const e=signe(post(t));if(web)sourcesWeb(e,web);const f=m.changer&&j&&jeuOuvert()===j?j:null;propose=f?{t:m.changer,f,l:vus}:m.creer?{t:m.creer}:null
  raccourcis([...(f?[['Fais-le',()=>accepter('Fais-le')]]:m.creer?[['Crée-le',()=>accepter('Crée-le')]]:[]),...m.suite.map(x=>[x,x]),...(appli&&!web&&/\?|c’est quoi|c'est quoi|qui est/i.test(q)?[['Cherche sur Wikipédia','Fais une recherche : '+q.slice(0,200)]]:[])]);vocal.dit(t,true,deja);return true
 })
 visage.etat='repos';if(!ok&&!$('question').value){$('question').value=q;rendre(mis)}
}
// Un « oui » ou le bouton lance ce que Nexs vient de proposer. Une retouche ne vise que le jeu dont on parlait.
function accepter(dit){
 const x=propose;if(busy||!x)return;if(!x.f)return creer(x.t,dit)
 if(jeuOuvert()!==x.f){propose=null;return toast('Tu as changé de jeu depuis. Redis-moi ce que tu veux.')}
 return changer(x.t,[],dit,x.l)
}
// Créer : une question seulement s'il n'y a rien à se mettre sous la dent.
// Un jeu demandé repart de zéro : l'ancien plan et ses photos ne le suivent que si on a touché « Changer un truc ».
async function creer(q,dit=q,mis=[],base=null){
 if(!versTel()||busy)return;propose=null;raccourcis();view('chat')
 if(!matiere(q).length&&!mis.length){moi(dit,mis);const t='Je m’y mets direct. Juste, tu veux quoi ?';post(t);vocal.dit(t,true);raccourcis([['Une ville en 3D',()=>creer(auHasard('monde'),'Une ville en 3D')],['Une histoire',()=>creer(auHasard('histoire'),'Une histoire')],['Un jeu rapide',()=>creer(auHasard('action'),'Un jeu rapide')],['Surprends-moi',()=>creer(auHasard(),'Surprends-moi')]]);return}
 if(petit()){moi(dit,mis);return fabriquer(q,NM.genre(q))}
 $('question').value='';if(mis.length)joints=mis;const x=await planifier(q,dit,base);if(x)await lancer(x)
}
// Un échec n'annonce rien de prêt. Le plan reste là : on relance sans raconter l'idée une deuxième fois.
async function lancer(x){
 vocal.dit('Je le construis.',true);const r=await construire(x)
 if(r==='pret')finJeu();else if(r==='bug')vocal.dit('Le jeu est écrit, mais il reste un bug. Tu peux me dire de le réparer.',true);else{vocal.dit('Le jeu n’est pas fait. Ton idée est gardée, tu peux relancer.',true);raccourcis([['Réessaie',()=>lancer(x)]])}
}
function auHasard(g){const l=IDEES.filter(x=>!g||x.genre===g),x=l[Math.floor(Math.random()*l.length)];return x.titre+'. '+x.pitch+(x.genre==='monde'?' En ville, en voiture.':x.genre==='histoire'?' Une histoire à choix.':'')}
function finJeu(){const f=jeuOuvert();if(!f)return;const a=!estMonde(f.src)&&!/histoire:\s*\{/.test(f.src);raccourcis([...(a?[['Plus dur','Rends-le plus dur'],['Plus facile','Rends-le plus facile']]:[['Refais les dialogues','Change les dialogues, plus naturels']])]);vocal.dit('C’est prêt. Tu peux jouer.',true)}
// Une réponse JSON coupée se referme au dernier morceau complet.
function lireFiche(t){
 const a=t.indexOf('{');if(a<0)throw Error('vide');t=t.slice(a);try{return JSON.parse(t.slice(0,t.lastIndexOf('}')+1))}catch{}
 for(let i=t.length,n=0;i>20&&n<400;i--){if(!'"}]'.includes(t[i-1]))continue;n++;const s=t.slice(0,i),p=[];let q=false;for(let k=0;k<s.length;k++){const c=s[k];if(q){if(c==='\\')k++;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')p.push(c);else if(c==='}'||c===']')p.pop()}if(q)continue;try{return JSON.parse(s+p.reverse().map(c=>c==='{'?'}':']').join(''))}catch{}}
 throw Error('illisible')
}
const themeIdee=t=>{t=NM.plat(t);return /volcan|lave|feu/.test(t)?'Volcan':/neige|glace|noel|froid/.test(t)?'Glace':/foret|nature|ferme|peche|jardin|plage|animal|animaux/.test(t)?'Nature':/neon|espace|robot|futur|nuit/.test(t)?'Neon':'Cartoon'}
async function fabriquer(idee,g,o={}){
 const M=NM.MOULES[g],wait=post(''),zone=wait.querySelector('div'),n=M.etapes.length+1,faites=[];wait.classList.add('fabrique');visage.etat='pense'
 const barre=node('progress');barre.max=n;const etat=(t,k)=>{zone.replaceChildren(node('strong',t),barre);barre.value=k;bottom()}
 if(!o.f)vocal.dit('Ok, je le fabrique. Ça prend quelques minutes, garde l’appli ouverte.',true)
 const ok=await occupe(wait,async signal=>{
  const web=await recherche(idee,'',{querySelector:()=>null},signal),plus=[o.plus,web?.length?'Faits vérifiés à utiliser : '+web[0].texte.slice(0,900):'',mem().split('\n').filter(l=>l.startsWith('Goût')).slice(-3).join(' ')].filter(Boolean).join('\n')
  for(const [k,e] of M.etapes.entries()){etat(e.dire,k+.3);let rep=null
   for(let x=0;x<2&&!rep;x++)try{const r=await sample(NM.messages(g,k,idee,faites,plus),{signal,cache:false,schema:e.schema,max:e.max,onText:t=>{barre.value=k+Math.min(.95,.3+t.text.length/(e.max*2.6))}});rep=lireFiche(r.text)}catch(err){if(signal.aborted)throw new DOMException('','AbortError');if(!['vide','illisible'].includes(err.message))throw err}
   if(!rep&&!k)throw Error('Je n’ai pas réussi à inventer ce jeu. Redis-le-moi avec une phrase simple.');faites.push(rep||{})}
  if(g==='action')faites[0].theme=themeIdee(idee);const code=M.fabriquer(faites),theme=g==='action'?faites[0].theme:'Sombre'
  etat('Mes robots l’essaient…',n-.4);const lu=C.verifierTel(code);if(lu.length)throw Error('Le jeu ne tient pas : '+lu[0]);const r=await robots(code,theme,signal);if(r.erreurs.length)throw Error('Le jeu plante : '+r.erreurs[0].message)
  let f=o.f;if(f){f.undo.push(f.src);if(f.undo.length>15)f.undo.shift();f.src=code}else f=add(titreDe('',code).replace(/[\\/:*?"<>|]/g,'').slice(0,40)+(g==='monde'?'.monde.js':'.jeu.js'),code)
  f.jeu='tel';f.moule={g,idee:String(idee).slice(0,900)};ouvre(f);noter(engine+'/'+project+'/'+f.name,{date:Date.now()})
  etat('Je prends la photo…',n-.1);const ph=await photographier(code,theme,signal);if(ph)couverture(f,ph)
  wait.remove();fini(f,r,o.f?'Refait':'C’est prêt',o.note);return f
 })
 visage.etat=ok?'content':'repos';setTimeout(()=>visage.etat==='content'&&(visage.etat='repos'),2500);if(ok)finJeu();return !!ok
}
function ouvre(f){doc=f;$('code').value=f.src;lines();files();garder()}
function fini(f,r,t,note){
 const m=post('**'+t+' : '+titreDe(f.name,f.src)+'.** '+C.champ(f.src,'regle|accroche')+(note?'\nJ’ai refait avec : '+note:'')+(r.impossible?'\nMes robots n’ont pas pu l’essayer ici.':''))
 const b=node('div',undefined,'boutons');b.append(action('Jouer',()=>jouer(f),'primary'),...(f.undo.length?[action('Revenir avant',()=>revenir(f))]:[]));m.append(b);return m
}
// Une seule façon de revenir en arrière, pour les boutons et pour la phrase. La version quittée reste à portée de main.
function revenir(f){
 if(busy)return toast('Attends que j’aie fini.')
 if(!f.undo.length){const t='Je n’ai pas de version d’avant pour ce jeu.';post(t);vocal.dit(t,true);return}
 const quitte=f.src,avant=f.undo.pop();f.src=avant;ouvre(f);const t='C’est remis comme avant.';post(t).append(action('Jouer',()=>jouer(f),'primary'));vocal.dit(t,true)
 raccourcis([['Non, garde la nouvelle',()=>{if(busy)return;if(f.src!==avant)return toast('Le jeu a changé depuis.');f.undo.push(f.src);f.src=quitte;ouvre(f);post('Ok, je garde la nouvelle version.')}]])
}
// Régler la difficulté d'un moule d'action ne demande aucune IA, mais seulement si la phrase ne dit rien d'autre.
const NEUTRE=new Set('le la les l jeu niveaux ennemis objets rends rend mets met fais fait faire moi ca c est il elle va vont sont soit un peu encore bien beaucoup vraiment et mais aussi stp svp s te plait merci tu peux pourrais me nexs je veux voudrais trouve que'.split(' '))
const DUR='(dure?s?|difficiles?|corsee?s?)',MOU='(faciles?|simples?)',VITE='(vite|rapides?)',LENT='(lente?s?|lentement)',sens=(a,b)=>RegExp('\\b(pas assez '+a+'|plus '+a+'|moins '+b+'|trop '+b+')\\b','g')
const SENS={dur:sens(DUR,MOU),mou:sens(MOU,DUR),vite:sens(VITE,LENT),lent:sens(LENT,VITE)}
function reglage(q){
 let t=plat2(q);const s={};for(const k in SENS)t=t.replace(SENS[k],()=>{s[k]=true;return ' '})
 const reste=t.split(' ').filter(m=>m&&m!=='?'&&!NEUTRE.has(m)&&!(petit()&&/^(perso|personnage)$/.test(m)))
 return reste.length||s.dur&&s.mou||s.vite&&s.lent||!Object.keys(s).length?null:s
}
function regler(f,q){
 if(f.moule?.g!=='action')return '';const s=reglage(q);if(!s)return '';const {dur,mou,vite,lent}=s
 const m=f.src.match(/\n  niveaux: (\[.*\]),\n/);if(!m)return '';let l;try{l=JSON.parse(m[1])}catch{return ''}
 for(const v of l){if(dur){v.pieges=Math.min(.6,v.pieges*1.35);v.vitesse*=1.08;v.duree=Math.max(25,v.duree-5)}if(mou){v.pieges*=.65;v.vitesse*=.92;v.duree+=8}if(vite){v.vitesse*=1.2;v.rythme*=.88}if(lent){v.vitesse*=.82;v.rythme*=1.1}for(const k of ['pieges','vitesse','rythme'])v[k]=+v[k].toFixed(3)}
 f.undo.push(f.src);if(f.undo.length>15)f.undo.shift();f.src=f.src.replace(m[0],()=>'\n  niveaux: '+JSON.stringify(l)+',\n');ouvre(f);return [dur?'Plus dur : plus de pièges, moins de temps.':mou?'Plus facile : moins de pièges, plus de temps.':'',vite?'C’est plus rapide.':lent?'C’est plus lent.':''].filter(Boolean).join(' ')
}
// « Vérifié » seulement si l'ancien jeu a replanté pareil, et que le nouveau passe ce même essai.
const refait=(p,r)=>!!r&&r.erreurs.some(e=>e.brut&&e.brut.slice(0,200)===p.message.replace(/^Uncaught (\w*Error: )?/,'').slice(0,200))
const bilanPanne=(p,avant,apres)=>refait(p,avant)&&apres&&!apres.impossible&&!apres.erreurs.length&&apres.passes>avant.passes?'\n**Vérifié :** mes robots ont refait planter l’ancienne version pareil. La nouvelle passe le même essai.':'\n**À vérifier par toi :** je n’ai pas réussi à refaire ce plantage avec mes robots. Rejoue ce passage pour être sûr.'
// Un avis touché après une partie, ou « Répare », agit tout de suite sur ce jeu-là. Les boutons reviennent si ça échoue.
async function retoucher(f,q,dit,boutons=[],panne=null){
 if(busy)return toast('Attends que j’aie fini.')
 if(!docs.includes(f))return toast('Ce jeu n’est plus ici.')
 if(!versTel())return
 boutons.forEach(b=>b.disabled=true);if(doc!==f)ouvre(f);if(!await changer(q,[],dit,[],panne))boutons.forEach(b=>b.disabled=false)
}
// Ce que les robots ont vu, avec la ligne du code, pour réussir au deuxième essai.
const direPannes=l=>l.slice(0,3).map(e=>e.message+(e.ligne?' (ligne '+e.ligne+(e.extrait?' : « '+e.extrait+' »':'')+')':'')).join(' / ')
// Un bug qui était déjà là n'empêche pas une retouche qui n'a rien à voir. Il est annoncé, avec « Répare ». Pour une réparation, seulement au deuxième essai, et jamais si c'est le bug visé.
const REPARER=/\b(corrige\w*|repare\w*|bug\w*|plant\w*|crash\w*|erreurs?)\b/
const rateRobots=l=>Object.assign(Error(l[0].message),{aide:'Mes robots ont essayé ta version et elle plante. '+direPannes(l)})
const sansTemps=e=>e.message.replace(/, après \d+ s/,'')
// Où la panne arrive : le texte entier de la ligne, et sa place parmi les lignes identiques. Un numéro de ligne seul bouge à chaque retouche.
const place=(e,src)=>{const l=src.split('\n').map(v=>v.trim()),t=e.ligne&&l[e.ligne-1];return t?JSON.stringify([t,l.filter(v=>v===t).length,l.slice(0,e.ligne).filter(v=>v===t).length]):''}
const memeTexte=(avant,e)=>!avant.impossible&&e.brut?avant.erreurs.filter(a=>sansTemps(a)===sansTemps(e)):[]
// Même message, même niveau et même ligne de code. Sans ligne connue, on ne peut pas être sûr : c'est non.
const dejaLa=(avant,apres,src,neuf)=>apres.erreurs.every(e=>{const p=place(e,neuf);return !!p&&memeTexte(avant,e).some(a=>place(a,src)===p)})
async function changer(q,mis=[],dit=q,vus=mis,panne=null){
 const f=jeuOuvert();propose=null;view('chat');raccourcis();const vite=regler(f,q)
 if(vite){moi(dit,mis);const m=post(vite);m.append(action('Jouer',()=>jouer(f),'primary'));vocal.dit(vite,true);raccourcis([['Encore un peu',q],['Remets comme avant',()=>revenir(f)]]);return true}
 if(petit()&&f.moule){moi(dit,mis);vocal.dit('Je le refais avec ça.',true);return fabriquer(f.moule.idee,f.moule.g,{f,note:q,plus:'Voici la version d’avant : « '+titreDe(f.name,f.src)+' ». Changement demandé, à respecter absolument : '+q})}
 // Un cerveau plus fort retouche le code. Les robots valident avant de garder.
 const history=hist();moi(dit,mis);const wait=post('Je m’en occupe…'),dire=t=>{wait.querySelector('div').textContent=t;bottom()};wait.classList.add('pense');visage.etat='pense';vocal.dit('Je m’en occupe.',true)
 const ok=await occupe(wait,async signal=>{
  // Un plantage vécu : on essaie d'abord de le refaire, sinon on ne pourra pas dire qu'il est réglé.
  let avant=null;if(panne?.reprise){dire('Je cherche à refaire planter le jeu…');avant=await robots(f.src,themeDe(f),signal,panne.reprise)}
  let pb='',doute='';for(let k=0;k<2;k++){doute=''
   const src=f.src,r=await api('/chat',{engine,tone:tone(),project,name:f.name,source:src,history,memory:mem(),refs:'',ask:q+(panne?'\n'+panne.detail:'')+(pb?'\nTon essai précédent a échoué : '+pb:''),mode:'edit',plan:{genre:estMonde(src)?'monde':/histoire:\s*\{/.test(src)?'histoire':'action',style:/style:\s*['"]ambiance/.test(src)?'ambiance':'mignon'},...envoiJ(vus,mis.perdu)},signal)
   try{const rep=C.lireJSON(r.text),apres=C.appliquer(src,rep),lu=C.verifierTel(apres);if(lu.length)throw Error(lu[0]);dire('Mes robots vérifient…');const z=await robots(apres,themeDe(f),signal);let vieux=null;if(z.erreurs.length){if(REPARER.test(plat2(q))&&(!k||z.erreurs.some(e=>q.includes(e.brut.slice(0,200)))))throw rateRobots(z.erreurs);const y=await robots(src,themeDe(f),signal);if(!dejaLa(y,z,src,apres)){if(z.erreurs.every(e=>memeTexte(y,e).length))doute=y.erreurs[0].message;throw rateRobots(z.erreurs)}vieux=z.erreurs[0]}
    let apresPanne=null;if(panne?.reprise){apresPanne=await robots(apres,themeDe(f),signal,panne.reprise);if(apresPanne.erreurs.length)throw Error(apresPanne.erreurs[0].message)}
    f.undo.push(src);if(f.undo.length>15)f.undo.shift();f.src=apres;ouvre(f);wait.remove();const m=post('**Fait :** '+(rep.summary||q)+(z.impossible?'\nMes robots n’ont pas pu l’essayer ici.':'')+(vieux?'\n**Un bug était déjà là avant :** '+vieux.message:'')+(panne?bilanPanne(panne,avant,apresPanne):'')),b=node('div',undefined,'boutons');b.append(action('Jouer',()=>jouer(f),'primary'),action('Revenir avant',()=>revenir(f)),...(vieux?[action('Répare',e=>retoucher(f,'Corrige ce plantage : '+direPannes([vieux]),'Répare',[e.currentTarget]))]:[]));m.append(b);vocal.dit('C’est fait. '+String(rep.summary||'').slice(0,160),true);return true}
   catch(e){if(signal.aborted||e.name==='AbortError')throw e;pb=e.aide||e.message}}
  if(doute)throw Error('Je n’ai rien changé. Ton jeu plantait déjà avant : '+doute+'\nAvec ta demande, il plante encore, et je ne suis pas sûr que ce soit le même bug. Écris « répare le plantage », puis redemande-moi ton changement.')
  throw Error('Je n’y suis pas arrivé sans casser le jeu, donc je n’ai rien changé. Dis-le-moi autrement, une chose à la fois.')
 });visage.etat='repos';if(!ok&&!$('question').value){$('question').value=q;rendre(mis)}
 return !!ok
}
// ---- Le visage de Nexs
const visage={etat:'repos',son:0,liste:new Set(),t0:performance.now(),
 poser(l){const c=node('canvas',undefined,'visage');c.width=c.height=l*2;c.style.width=c.style.height=l+'px';c.setAttribute('aria-hidden','true');this.liste.add(c);this.tourne();return c},
 tourne(){if(this.r)return;const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,f=()=>{this.r=0;const v=[...this.liste];for(const c of v)if(!c.isConnected&&c._vu)this.liste.delete(c);else if(c.isConnected){c._vu=true;if(c.offsetParent!==null||c.closest('dialog[open]'))this.dessine(c,calme?0:(performance.now()-this.t0)/1000)}if(this.liste.size&&!document.hidden)this.r=calme?setTimeout(f,400):requestAnimationFrame(f)};this.r=requestAnimationFrame(f)},
 dessine(c,t){
  const x=c.getContext('2d'),L=c.width,e=this.etat,k=L/200;x.clearRect(0,0,L,L);x.save();x.scale(k,k);x.translate(100,100)
  const parle=e==='parle',ecoute=e==='ecoute',pense=e==='pense',s=ecoute?this.son:0,b=1+Math.sin(t*2)*.012+(parle?Math.sin(t*13)*.012:0)+s*.05
  const h=ecoute?'90,205,225':parle?'255,150,90':'240,166,60';for(let i=3;i>0;i--){x.globalAlpha=(ecoute?.10+s*.14:.08)*(1.1-i*.2);x.fillStyle='rgb('+h+')';x.beginPath();x.roundRect(-66-i*8-s*10,-66-i*8-s*10,132+i*16+s*20,132+i*16+s*20,46+i*7+s*8);x.fill()}x.globalAlpha=1
  if(pense){x.strokeStyle='rgba('+h+',.9)';x.lineWidth=4;x.lineCap='round';x.beginPath();x.arc(0,0,92,t*3,t*3+1.5);x.stroke()}
  x.translate(0,pense?Math.sin(t*3)*2:Math.sin(t*1.6)*1.5);x.scale(b,2-b);const g=x.createLinearGradient(-60,-66,50,66);g.addColorStop(0,'#ffcf7a');g.addColorStop(.5,'#f0a63c');g.addColorStop(1,'#e8674a');x.fillStyle=g;x.beginPath();x.roundRect(-64,-64,128,128,42);x.fill()
  x.fillStyle='#ffffff38';x.beginPath();x.ellipse(-22,-46,26,8,-.25,0,7);x.fill()
  const cl=(t%4.3)<.13||(t%7.7)<.12?.1:1,rx=pense?Math.sin(t*1.4)*7:Math.sin(t*.6)*3,ry=pense?-8:ecoute?-2:0;x.fillStyle='#1b1209'
  for(const q of [-1,1]){if(e==='content'){x.strokeStyle='#1b1209';x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(q*23,-2,9,Math.PI*1.12,Math.PI*1.88);x.stroke();continue}x.beginPath();x.ellipse(q*23+rx,-8+ry,ecoute?9.5:8.5,(ecoute?14:12)*cl,0,0,7);x.fill();if(cl===1){x.fillStyle='#fff';x.beginPath();x.arc(q*23+rx+3,-13+ry,3,0,7);x.fill();x.fillStyle='#1b1209'}}
  if(parle){const m=4+Math.abs(Math.sin(t*11)*Math.sin(t*4.3+1))*13;x.beginPath();x.ellipse(0,27,13,m,0,0,7);x.fill()}else{x.strokeStyle='#1b1209';x.lineWidth=6;x.lineCap='round';x.beginPath();if(pense){x.moveTo(-7,28);x.lineTo(9,26)}else x.arc(0,e==='content'?14:18,e==='content'?18:13,.35,Math.PI-.35);x.stroke()}
  x.restore()}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)visage.tourne()})
// ---- Parler avec Nexs : il écoute, il répond à voix haute, puis il écoute encore.
const vocal={ouvert:false,dits:new Set(),reste:false,tour:0,
 possible:()=>!!appli?.micro?.(),
 texte(a,b){$('vEtat').textContent=a;if(b!==undefined)$('vTexte').textContent=b},
 ouvrir(){if(!ready)return setup();if(!this.possible())return toast('La reconnaissance vocale n’est pas disponible sur ce téléphone.');this.ouvert=true;view('chat');$('vVisage').replaceChildren(visage.poser(230));$('vocal').showModal();let vu=false;try{vu=localStorage.getItem('NEXS/voixvue');localStorage.setItem('NEXS/voixvue','1')}catch{}$('vNote').hidden=!!vu;this.ecoute()},
 fermer(){this.ouvert=false;this.tour++;appli?.taireMicro();synth?.cancel();visage.etat=busy?'pense':'repos';if($('vocal').open)$('vocal').close();bottom()},
 async ecoute(){
  if(!this.ouvert||busy)return;const n=++this.tour;synth?.cancel();this.dits.clear();visage.etat='ecoute';this.texte('Je t’écoute','')
  let t='';try{t=await appli.ecouter(x=>{if(n===this.tour)$('vTexte').textContent=x},v=>{visage.son=visage.son*.6+Math.max(0,Math.min(1,v))*.4})}catch(e){if(n!==this.tour)return;visage.etat='repos';return this.texte('Touche-moi pour reparler',e.message)}
  visage.son=0;if(n!==this.tour||!this.ouvert)return;if(!t.trim()){visage.etat='repos';return this.texte('Touche-moi pour parler','')}
  if(/^(stop|arr[êe]te|ferme|au revoir|salut a plus|c'est bon merci)\W*$/i.test(t.trim()))return this.fermer()
  visage.etat='pense';this.texte('Je réfléchis',t);await envoi(t);if(n!==this.tour||!this.ouvert)return
  while(synth?.speaking&&n===this.tour)await new Promise(r=>setTimeout(r,200));if(n===this.tour&&this.ouvert)setTimeout(()=>n===this.tour&&this.ecoute(),250)},
 // Dit chaque phrase dès qu'elle est complète, une seule fois.
 dit(t,fin,deja){if(!this.ouvert||!synth)return;const l=phrases(String(t).replace(/\*\*|[#`]/g,'').replace(/https?:\S+/g,''));if(!fin)l.pop();for(const p of l){const k=cle(p);if(!k||this.dits.has(k)||deja?.has(k)&&!fin)continue;this.dits.add(k);visage.etat='parle';this.texte('',$('vTexte').textContent=p.trim());appli.dire?appli.dire(p.trim()):speak(p)}},
 toucher(){if(!this.ouvert)return;if(busy)return this.texte('Je travaille encore','Touche « Arrêter » si tu veux que je laisse tomber.');this.ecoute()}}
setInterval(()=>{if(vocal.ouvert&&visage.etat==='parle'&&!synth?.speaking)visage.etat=busy?'pense':'repos'},300)
async function envoi(t){$('mode').value='chat';$('question').value=t;await ask()}
// ---- Écran
if(nuage){
 document.body.classList.add('nuage');$('question').rows=1;$('question').placeholder='Parle à Nexs…';$('send').textContent='↑';$('send').setAttribute('aria-label','Envoyer')
 $('plus').onclick=()=>modal('Ajouter',action('Photo ou vidéo',()=>{closePop();$('joindre').click()},'primary'),action('Fichier de code',()=>{closePop();$('open').click()}))
 $('micro').hidden=!vocal.possible();$('micro').onclick=()=>vocal.ouvrir();$('vVisage').onclick=()=>vocal.toucher();$('vFin').onclick=()=>vocal.fermer();$('vocal').addEventListener('cancel',()=>vocal.fermer())
 const taille=()=>{const q=$('question');q.style.height='auto';q.style.height=Math.min(150,q.scrollHeight)+'px'};$('question').addEventListener('input',taille);$('send').addEventListener('click',()=>setTimeout(taille,0))
}
const outils=()=>[node('b','Nexs'),action('Sa personnalité et sa voix',()=>$('persona').click()),action('Ce qu’il retient de toi',()=>$('memo').click()),action('Voir le code',()=>{closePop();if(jeuOuvert()||docs.some(f=>!f.demo)){if(doc.demo)ouvre(docs.find(f=>!f.demo));view('editor')}else toast('Pas encore de code. Crée d’abord un jeu.')}),action('Effacer la conversation',()=>{closePop();$('clear').click()}),action('Sauvegarder toutes mes créations',exporter),action('Importer une sauvegarde',()=>$('sauvegarde').click())]
