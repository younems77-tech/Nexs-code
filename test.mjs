import {application} from './nexs.mjs'
import {connect} from './studio.mjs'
import {strict as assert} from 'node:assert'
import {PassThrough} from 'node:stream'
import {EventEmitter} from 'node:events'
import http from 'node:http'
const fake=new EventEmitter()
fake.stdin=new PassThrough()
fake.stdout=new PassThrough()
fake.kill=()=>{}
fake.stdin.on('data',chunk=>{
 const req=JSON.parse(String(chunk))
 if(!req.id)return
 let result=req.method==='tools/list'?{tools:['script_read','execute_luau','multi_edit','list_roblox_studios'].map(name=>({name,inputSchema:{properties:{studio_id:{type:'string'}}}}))}:req.method==='initialize'?{protocolVersion:'2025-06-18'}:{content:[{type:'text',text:'return 42'}]}
 fake.stdout.write(JSON.stringify({jsonrpc:'2.0',id:req.id,result})+'\n')
})
const bridge=connect(fake)
assert.deepEqual(Object.keys(await bridge.init()),['script_read','list_roblox_studios'])
assert.equal(await bridge.call('script_read',{studio_id:'id'}),'return 42')
await assert.rejects(bridge.call('multi_edit',{}));await assert.rejects(bridge.call('execute_luau',{}))
bridge.close()
const listen=s=>new Promise(ok=>s.listen(0,'127.0.0.1',()=>ok('http://127.0.0.1:'+s.address().port)))
let last
const backend=http.createServer(async(req,res)=>{
 let raw='';for await(const part of req)raw+=part
 const answer=req.url==='/api/tags'?{models:[{name:'qwen2.5-coder:7b'}]}:{message:{content:JSON.stringify({summary:'test',tests:'lance',edits:[{find:'print(1)',replace:'print(2)'}]})}}
 if(raw)last=JSON.parse(raw)
 res.end(JSON.stringify(answer))
})
const url=await listen(backend),app=application(url),start=await listen(app)
try{
const html=await(await fetch(start)).text()
assert(!html.includes('@@'))
const token=html.match(/name="token" content="(.+?)"/)[1]
const post=(obj,origin=start)=>fetch(start+'/chat',{method:'POST',headers:{origin,'Content-Type':'application/json','X-Nexs':token},body:JSON.stringify(obj)})
assert.equal((await post({},'https://example.org')).status,403)
for(const engine of ['rb','ue']){
 let ans=await(await post({engine,mode:'edit',source:'print(1)',ask:'test'})).json()
 assert.equal(globalThis.NexsCoeur.appliquer('print(1)',globalThis.NexsCoeur.lireJSON(ans.text)),'print(2)')
 assert(last.messages[0].content.includes('Tu es Nexs')&&last.messages[0].content.includes('pas testé'))
 assert.equal(last.keep_alive,0);assert.equal(last.model,'qwen2.5-coder:7b')
 assert(last.messages[0].content.includes(engine==='rb'?'Roblox':'Unreal'))
}
assert.equal((await post({source:'x'.repeat(30001)})).status,400)
// La fenetre du modele doit toujours contenir la demande et la reponse
await post({engine:'rb',mode:'edit',source:'a = 1\n'.repeat(2600),ask:'test'})
assert(last.options.num_ctx>=12288,'fenetre '+last.options.num_ctx)
console.log('OK • MCP simulé, lecture seule, Ollama simulé, validation locale et modes moteurs.')
}finally{app.close();backend.close()}

const {readFileSync}=await import('node:fs')
const js=readFileSync(new URL('web/app.js',import.meta.url),'utf8')
const check=Function("return ("+js.split(String.fromCharCode(10)).find(l=>l.startsWith("function canApply"))+")")()
const f={src:'initial'}
assert(check(f,'initial',[f]))
f.src='modifié'
assert(!check(f,'initial',[f]))
assert(!check(f,'modifié',[]))
console.log('OK • protection contre les propositions périmées.')

const C=globalThis.NexsCoeur,F=(s,e)=>()=>C.appliquer(s,{edits:e})
assert.equal(C.appliquer('a\nb\nc',{edits:[{find:'c',replace:'C'},{find:'a',replace:'A'}]}),'A\nb\nC')
assert.throws(F('a a',[{find:'a',replace:'b'}]),/plusieurs/);assert.throws(F('abc',[{find:'z',replace:'b'}]),/introuvable/)
assert.throws(F('abcd',[{find:'abc',replace:'x'},{find:'bcd',replace:'y'}]),/chevauchent/);assert.throws(F('x',[]),/aucun/)
assert.equal(C.appliquer('prix = 1',{edits:[{find:'prix = 1',replace:"prix = '$&'"}]}),"prix = '$&'")
const bons=['for _, v in if d then d:GetChildren() else {} do print(v) end','local s = "a"; if s then print(s) end','if a then b() else local c = if d then 1 else if e then 2 else 3 end','local x = if a then 1 else 2\nif x then print(1) elseif y then print(2) else print(3) end','for i=1,3 do while a do task.wait() end end','repeat task.wait() until ok','local f = function(a: number): string return if a > 1 then "end" else `then {a}` end','--[[ if then ]] local t = {a = function() end, [1] = "do"}','return if a then if b then 1 else 2 else 3','if not (a and b) then return end\nlocal s = obj.end_ ~= nil','while true do task.wait(1) end','if a then x = 1 else if b then y = 2 end end','local v = if a then 1 elseif b then 2 else 3\nprint(v)']
for(const b of bons)assert.deepEqual(C.verifier(b),[],b)
for(const m of ['if a then print(1)','function f() print(1) end end','print((1)','while true do x += 1 end','wait(1)','-- TODO finir','require(1234567)'])assert(C.verifier(m).length,m)
assert.equal(C.code('```luau\nprint(1)\n```'),'print(1)\n')
assert(C.rbxmx('A & <B>',C.FICHIERS.map(f=>({id:f.id,code:'if a < b then ]]> end'}))).includes('A &amp; &lt;B&gt;'))
// L'espacement et la forme des apostrophes ne font plus rater une retouche. Un vrai doute reste un refus.
{const A=(s,f,r,x)=>C.appliquer(s,{edits:[{find:f,replace:r}]},x),src="const jeu = {\n    titre: 'L’eau noire',\n    vitesse:  3,\n\tvies: 5\n}\n"
 assert.equal(A(src,"titre: 'L'eau noire',\n  vitesse: 3,","titre: 'L'eau rouge',\n  vitesse: 4,"),"const jeu = {\n    titre: 'L’eau rouge',\n  vitesse: 4,\n\tvies: 5\n}\n")
 assert.equal(A('a  +  b.c(1)','a + b.c(1)',"'$&'"),"'$&'")
 assert.throws(F('a + bxc',[{find:'a +  b.c',replace:'z'}]),/introuvable/);assert.throws(F('// foo\nbar()',[{find:'foo bar()',replace:'z'}]),/introuvable/)
 assert.throws(F('x  = 1\nx   = 1',[{find:'x = 1',replace:'x = 2'}]),/plusieurs/)
 assert.throws(()=>A('if a:\n    b()','if a:\n  b()','if a:\n  c()',true),/introuvable/)
 assert.equal(C.appliquer('ab',{edits:[{find:'a',replace:'c'},{find:'a',replace:'c'}]}),'cb');assert.throws(F('ab',[{find:'a',replace:'a'}]),/aucun changement/)
 let e;try{A(src,'vitesse: 9, rapide','x')}catch(x){e=x}assert(e.aide.includes('vitesse:  3')&&e.aide.includes('vitesse: 9, rapide')&&!e.message.includes('rapide'))
 const gros=(src+'\n').repeat(300),t0=Date.now();assert.throws(()=>A(gros,('vies: 5\n}\n\n').repeat(200)+'zz','x'),/introuvable/);assert(Date.now()-t0<1500)
 const deux=[{id:'config',nom:'c',code:'local a = 1\n'},{id:'serveur',nom:'s',code:'local b = 1\n'}],m=(f,a,b)=>({fichier:f,find:a,replace:b})
 assert.equal(C.reparer(deux,{edits:[m('config','a = 1','a = 1'),m('serveur','b = 1','b = 2')]})[1].code,'local b = 2\n');assert.throws(()=>C.reparer(deux,{edits:[m('config','a = 1','a = 1')]}),/Aucune correction/)}
console.log('OK • morceaux exacts ou à un espace près, relecture Luau, fichier Studio.')

import {chantier,longue,lecture,ecriture,retour} from './construction.mjs'
const bons3=C.FICHIERS.map(f=>({id:f.id,code:'print("'+f.id+'")\n'}))
{ let horloge=0,envois=[],place={identite:'0/Vide/1',place:'Vide',placeId:0,objets:3,nouveaux:['a'],remplaces:[],bloques:[]}
  const t=chantier(async(id,code)=>{envois.push(code);return 'NEXS:'+JSON.stringify(code.includes('local FICHIERS')?{fait:3,sauvegarde:'x'}:place)},()=>horloge)
  const id='12345678-abcd',ecrits=()=>envois.filter(c=>c.includes('local FICHIERS')).length
  await assert.rejects(t.valider({jeton:'x'}),/Pas de confirmation/);await assert.rejects(t.valider({}),/Pas de confirmation/)
  let a=await t.preparer({studio_id:id,titre:'T',fichiers:bons3});assert.equal(ecrits(),0)
  assert.equal((await t.valider(a)).fait,3);assert.equal(ecrits(),1);await assert.rejects(t.valider(a),/Pas de confirmation/)
  a=await t.preparer({studio_id:id,fichiers:bons3});horloge+=300001;await assert.rejects(t.valider(a),/trop ancienne/)
  a=await t.preparer({studio_id:id,fichiers:bons3});place={...place,identite:'0/Vide/2'};await assert.rejects(t.valider(a),/plus le même projet/)
  place={...place,bloques:['ReplicatedStorage.Config']};assert.equal((await t.preparer({studio_id:id,fichiers:bons3})).jeton,null)
  await assert.rejects(t.preparer({studio_id:id,fichiers:[{id:'config',code:'require(123456789)'},...bons3.slice(1)]}),/extérieur/)
  await assert.rejects(t.preparer({studio_id:'"]] evil',fichiers:bons3}),/fenêtre/);await assert.rejects(t.annuler({studio_id:id}),/Confirmation/);assert.equal(ecrits(),1)
}
for(const s of ['a]=]b',']=',']==]x]=]'])assert(!s.includes(longue(s).match(/\]=+\]$/)[0]))
for(const l of [lecture(),ecriture('T',bons3),retour()])assert.deepEqual(C.verifier(l),[])
console.log('OK • construction : aucun changement sans oui frais, projet vérifié, scripts étrangers protégés.')

import {releve,trier} from './construction.mjs'
{ let etat='Edit',journal=[],ecrits=0,arrets=0,place='Vide',remplaces=['a','b','c','d'],horloge=0,plante=false
  const t=chantier(async(id,code,dm)=>{
    if(code===releve()){assert.equal(etat,'Play');if(plante)throw Error('coupure');return 'NEXS:'+JSON.stringify(dm==='Server'?{cote:'serveur',joueurs:1,vivant:true,journal}:{cote:'joueur',joueurs:1,vivant:true,journal,textes:['Score : 0']})}
    assert.equal(etat,'Edit');if(code.includes('local FICHIERS')){ecrits++;return 'NEXS:{"fait":3}'}
    return 'NEXS:'+JSON.stringify({identite:'0/'+place+'/1',place,placeId:0,objets:3,nouveaux:[],remplaces,bloques:[]})
  },()=>horloge,{mode:async()=>etat,jouer:async(id,v)=>{etat=v?'Play':'Edit';if(!v)arrets++},pause:async()=>{}})
  const id='12345678-abcd'
  await assert.rejects(t.lancer({}),/accord/);await assert.rejects(t.corriger({mandat:'x',fichiers:bons3}),/accord/);await assert.rejects(t.autoriser({studio_id:id}),/Confirmation/)
  etat='Play';await assert.rejects(t.preparer({studio_id:id,fichiers:bons3}),/tourner/);await assert.rejects(t.annuler({studio_id:id,oui:true}),/tourner/);etat='Edit'
  remplaces=['a'];await assert.rejects(t.autoriser({studio_id:id,oui:true}),/pas dans cette place/);remplaces=['a','b','c','d']
  let {mandat}=await t.autoriser({studio_id:id,oui:true})
  journal=['ServerScriptService.Jeu:12: attempt to index nil','Players.pseudo_prive.PlayerScripts.Interface:3: boum','cloud_123.Plugin:4: rien a voir']
  let r=await t.lancer({mandat});assert.equal(etat,'Edit');assert.equal(arrets,1)
  assert.deepEqual(r.erreurs.map(e=>[e.fichier,e.ligne]),[['serveur',12],['client',3]]);assert.equal(r.autres,1);assert(!JSON.stringify(r).includes('pseudo_prive'))
  plante=true;await assert.rejects(t.lancer({mandat}),/coupure/);assert.equal(etat,'Edit');plante=false
  for(let i=0;i<3;i++)await t.corriger({mandat,fichiers:bons3});await assert.rejects(t.corriger({mandat,fichiers:bons3}),/toutes les corrections/);assert.equal(ecrits,3)
  await t.lancer({mandat});await t.lancer({mandat});await assert.rejects(t.lancer({mandat}),/tous les essais/)
  mandat=(await t.autoriser({studio_id:id,oui:true})).mandat;place='Autre';await assert.rejects(t.corriger({mandat,fichiers:bons3}),/plus le même/);await assert.rejects(t.lancer({mandat}),/plus le même/)
  horloge+=2700001;await assert.rejects(t.lancer({mandat}),/expiré/);assert.equal(ecrits,3)
}
assert.equal(trier([{cote:'serveur',joueurs:1,vivant:false,journal:[]},{cote:'joueur',textes:[]}]).erreurs.length,2)
const trois=C.FICHIERS.map(f=>({id:f.id,nom:f.nom,code:'local a = 1\n'}))
assert.equal(C.reparer(trois,{edits:[{fichier:'serveur',find:'a = 1',replace:'a = 2'}]})[1].code,'local a = 2\n')
assert.throws(()=>C.reparer(trois,{edits:[{fichier:'autre',find:'a',replace:'b'}]}),/inconnu/);assert.throws(()=>C.reparer(trois,{edits:[{fichier:'client',find:'local a = 1',replace:'if a then'}]}),/refermés/)
assert.deepEqual(C.verifier(releve()),[])
console.log('OK • essai automatique : accord obligatoire, jeu toujours arrêté, limites respectées, pseudo retiré.')

const S=globalThis.NexsSavoir
for(const [idee,id] of [['Un volcan qui monte, il faut grimper','plusun'],['Un magasin de blobs à agrandir','recolte'],['Cache-cache dans une ville la nuit','manches'],['voler des oeufs à un gardien','ramener'],['lancer un canon très haut','geste']])assert(S.choisir(idee).some(f=>f.id===id),idee+' : '+S.choisir(idee).map(f=>f.id))
const sys=(mode,ask,engine='rb')=>C.messages({mode,ask,engine,target:'serveur',plan:mode==='file'?{titre:'x'}:undefined})[0].content
assert(sys('plan','volcan').includes('Chaque pas rapporte')&&sys('plan','volcan').includes('jamais un nom'));assert(sys('plan','zzz').includes('Familles possibles'))
assert(sys('file','').includes('PlayerPresence'));assert(sys('chat','quels sont les meilleurs jeux ?').includes(S.DATE));assert(!sys('chat','corrige ma porte').includes(S.DATE));assert(!sys('plan','volcan','ue').includes(S.DATE))
for(const m of ['plan','file'])assert(sys(m,'volcan').length*.36+1500+(m==='file'?5200:1100)<12288,m)
for(const [q,id] of [['rends ma ville plus réaliste','realisme'],['ouvrir une porte','interaction'],['un shop avec des prix','shop'],['améliore mon ui ux','uiux'],['conduire une voiture','voiture'],['faire un perso en mesh','mesh'],['quel pluging installer','plugin'],['mettre mon projet sur git hub','github']])assert(S.metiers(q).some(m=>m.id===id),q+' : '+S.metiers(q).map(m=>m.id))
assert.deepEqual(S.metiers('salut ça va'),[]);assert(sys('chat','conduire une voiture').includes('ThrottleFloat')&&!sys('chat','conduire une voiture').includes('ChaosVehicleWheel'));assert(sys('chat','conduire une voiture','ue').includes('ChaosVehicleWheel'));assert(C.messages({mode:'chat',engine:'tel',ask:'faire un perso en mesh'})[0].content.includes('importer de mesh'))
for(const m of ['plan','file','chat'])for(const q of ['une ville réaliste avec voiture et shop','un perso en mesh et une boutique avec interface'])assert(sys(m,q).length*.36+1500+(m==='file'?5200:1100)<12288,m+' trop long : '+sys(m,q).length)
console.log('OK • connaissances : bonne famille selon l’idée, date citée, taille raisonnable.')

assert.equal(C.AECRIRE.length,3);assert(C.KIT.includes('Kit.demarrer'));assert.deepEqual(C.verifier(C.KIT),[])
for(const [,f] of S.KIT.matchAll(/\bui\.(\w+)\(/g))assert(C.KIT.includes('function ui.'+f+'('),'kit sans '+f)
{ let vu='';const t=chantier(async(id,c)=>{if(c.includes('local FICHIERS'))vu=c;return 'NEXS:'+JSON.stringify(c.includes('local FICHIERS')?{fait:4}:{identite:'0/V/1',place:'V',placeId:0,nouveaux:[],remplaces:[],bloques:[]})})
  const a=await t.preparer({studio_id:'12345678-abcd',fichiers:[...bons3.filter(f=>f.id!=='kit'),{id:'kit',code:'print("faux kit")'}]});await t.valider(a);assert(vu.includes('function Kit.demarrer')&&!vu.includes('faux kit')) }
assert(sys('plan','voler un oeuf').includes('trop juste'));assert(!sys('file','').includes('trop juste'))
assert.throws(()=>C.reparer(trois,{edits:[{fichier:'kit',find:'local a = 1',replace:'x'}]}),/inconnu/)
console.log('OK • kit : fonctions annoncées présentes, source imposée.')
for(const [,f] of S.KITTEL.matchAll(/\bj\.(\w+)\(/g))assert(new RegExp('\\bj\\.'+f+'=').test(readFileSync(new URL('web/NexsTel.js',import.meta.url),'utf8')),'moteur sans '+f)
assert.deepEqual(C.verifierTel(readFileSync(new URL('exemple/Marche.jeu.js',import.meta.url),'utf8')),[]);assert.deepEqual(C.verifierTel(readFileSync(new URL('exemple/Antenne.jeu.js',import.meta.url),'utf8')),[])
for(const m of ['const jeu={maj(){fetch("x")}}','const jeu={maj(){window.x=1}}','const jeu={maj(){this.constructor}}','let a=1'])assert(C.verifierTel(m).length,m)
assert.deepEqual(C.verifierTel('const jeu={regle:"touche la window",maj(j){j.top=1}}'),[])
for(const t of ["`Le document n'est plus là`","`l'aide des parents ${n} et « window »`"])assert.deepEqual(C.verifierTel('const jeu={t:'+t+'}'),[],t)
for(const t of ["`${window.x}`","`l'eau`,f(){fetch('x')},u:`d'or`","`a ${`b ${{a:1}.a+fetch('x')}`}`","`fin`,/* ` */f(){fetch('x')}"])assert(C.verifierTel('const jeu={t:'+t+'}').length,t)
{const l=[{txt:'Trois idées',me:true},{txt:'1. Un phare. 2. Un ascenseur. 3. Un cirque.'},{txt:'…',attente:true},{txt:'Mon avis',plan:{titre:'Le phare',pitch:'Garder la lumière.',boucle:['a','b']}}],h=C.fil(l,6000)
 assert.equal(h,'Joueur : Trois idées\nNexs : 1. Un phare. 2. Un ascenseur. 3. Un cirque.\nNexs : Mon avis\n[Plan proposé : « Le phare ». Garder la lumière. a → b]');assert(C.fil(Array(50).fill({txt:'x'.repeat(5000)}),6000).length<=6000);assert.equal(C.fil([],10),'')
 const u=C.messages({mode:'plan',engine:'tel',ask:'la deuxième',history:h})[1].content;assert(u.includes('Un ascenseur')&&u.includes('regle_discussion'));assert(!C.messages({mode:'plan',engine:'tel',ask:'x'})[1].content.includes('discussion'))}
const st=(mode)=>C.messages({mode,ask:'un blob',engine:'tel',target:'jeu',plan:{titre:'x'}})[0].content
assert(st('plan').includes('60 premières secondes')&&st('file').includes('j.heros(')&&!st('file').includes('NexsKit')&&!st('plan').includes('Luau'));assert(st('file').length*.36+5400<24576)
{const {moteur}=await import('./moteur.mjs'),N=Function(moteur()+';return NexsTel')(),faux=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>faux,set:(o,k,v)=>(o[k]=v,true)}),s={},opt={H:640,alea:Math.random,calme:true,lire:(k,d)=>k in s?s[k]:d,garder:(k,v)=>s[k]=v,son(){},vibre(){},fin(){}}
 const A=S.KITTEL.match(/Types : ([^.]+)/)[1].split(', '),O=S.KITTEL.match(/Noms : ([^.]+)/)[1].split(', '),D=S.KITTEL.match(/Décors, animés : ([^.]+)/)[1].split(', ')
 const essai=n=>({titre:'t',niveaux:[{nom:'a'},{nom:'b'}],boutique:[{id:'v',nom:'v',prix:[10,20]}],maj(j){this.v=j.niv('v')},dessine:n})
 const m=N(faux,opt);m.charger(essai(j=>{A.forEach(t=>j.heros(t,1,1,50,{humeur:'joie'}));O.forEach(o=>j.objet(o,1,1,20));D.forEach(d=>j.decor(d))}));m.image();m.lancer();m.pas(1/60);m.image()
 m.j.gagne(15);m.j.fin(true,'ok',3);assert.equal(s.ouvert,1);assert.equal(s.e_0,3);m.montre('boutique');m.image();const z=m.zones();m.appel('appuie',z[0].x+5,z[0].y+5);assert.equal(s.a_v,1);assert.equal(s.argent,5);m.image();m.appel('appuie',m.zones()[0].x+5,m.zones()[0].y+5);assert.equal(s.a_v,1,'achat sans argent');assert.deepEqual(m.meta().inutiles,[])
 const R=Function(moteur()+';return controleRecit')(),L2=Function(moteur()+';return NexsSombre({},()=>0).LIEUX')();assert.deepEqual(S.KITRECIT.match(/\nlieu : ([^.]+)/)[1].split(', '),L2)
 const sc=(x)=>({debut:'a',personnages:{p:{nom:'P'}},indices:{i:{nom:'I'}},scenes:{a:{texte:['x'],choix:[{dire:'1',va:'b',donne:'i'},{dire:'2',va:'c'}]},b:{texte:[{qui:'p',dit:'y'}],choix:[{dire:'3',va:'c',si:'i'},{dire:'4',va:'c'}]},c:{texte:['z'],fin:'F'},...x}})
 assert.deepEqual(R(sc()),[]);for(const [x,m] of [[{b:{texte:['y']}},/impasse/],[{b:{texte:['y'],choix:[{dire:'3',va:'zz'}]}},/n’existe pas/],[{d:{texte:['q'],fin:'G'}},/jamais atteignables/],[{b:{texte:['y'],choix:[{dire:'3',va:'c',sauf:'i'}]}},/bloqué/],[{b:{texte:[{qui:'zed',dit:'y'}],choix:[{dire:'3',va:'c',si:'i'},{dire:'4',va:'c'}]}},/sans être dans/]])assert(m.test(R(sc(x)).join()),String(m)+R(sc(x)))
 {const s2={},g=N(faux,{...opt,lire:(k,d)=>k in s2?s2[k]:d,garder:(k,v)=>s2[k]=JSON.parse(JSON.stringify(v))});g.charger({titre:'t',histoire:sc()});g.lancer();const va=()=>{for(let i=0;i<3;i++){g.appel('appuie',1,1);g.pas(1)}g.image()};va();assert.equal(g.etat(),'jeu');g.zones()[0].action();assert.deepEqual(s2.p_pos,{id:'b',a:['i']});g.montre('accueil');g.lancer();va();g.zones()[0].action();va();assert.equal(g.etat(),'fin');assert.deepEqual(s2.p_fins,['c']);assert.equal(s2.p_pos,null);g.pas(1);g.image()}
 const k=N(faux,opt);k.charger(essai(j=>j.heros('dragon',1,1,50)));k.lancer();assert.throws(()=>k.image(),/Personnage inconnu/);assert.throws(()=>N(faux,opt).charger({...essai(()=>{}),boutique:[{nom:'x'}]}),/Boutique/)}
{const q=C.messages({mode:'chat',engine:'tel',ask:'x',jointes:'Images jointes : photo.'})[1].content;assert(q.includes('pièces')||q.includes('pieces_jointes'))}
{const f=(plan,mode='file')=>C.messages({mode,engine:'tel',target:'jeu',plan,ask:''})[0].content;assert(f({genre:'histoire'}).includes('histoire: {')&&!f({genre:'histoire'}).includes('j.heros('));assert(f({style:'ambiance'}).includes('j.portrait('));assert(f({genre:'histoire'},'critique').includes('Aucun faux choix'))}
{const {moteur3d}=await import('./moteur.mjs'),{readFileSync:rf}=await import('node:fs'),K=Function(rf(new URL('web/Monde.js',import.meta.url),'utf8')+';return controleMonde')(),W=Function(rf(new URL('exemple/Nuit.monde.js',import.meta.url),'utf8')+';return monde'),m=W();assert.deepEqual(K(m),[]);assert(moteur3d().includes('function NexsVille'))
 const cas=[[x=>x.missions[0].etapes[2].lieu='nulle',/lieu inconnu/],[x=>x.missions[1].si='jamais',/jamais donné/],[x=>x.missions[0].etapes.pop(),/reste dans la voiture/],[x=>x.fins=[x.fins[0]],/sans tomber sur aucune fin/],[x=>x.missions[0].etapes[0].texte=[{qui:'zz',dit:'a'}],/sans être dans personnages/],[x=>x.missions[2].etapes[0].type='voler',/type inconnu/],[x=>x.missions[4].si='refus',null]];for(const [f,q] of cas){const x=W();f(x);const p=K(x).join(' ');q?assert(q.test(p),q+' / '+p):assert.equal(p,'')}
 assert.deepEqual(C.verifierTel(rf(new URL('exemple/Nuit.monde.js',import.meta.url),'utf8')),[]);const z=C.messages({mode:'file',engine:'tel',target:'jeu',plan:{genre:'monde'},ask:''})[0].content;assert(z.includes('const monde =')&&!z.includes('j.heros('))}
console.log('OK • monde en 3D : histoire vérifiée, erreurs trouvées.')
for(const e of ['tel','rb'])assert(C.messages({mode:'plan',engine:e,ask:'x'})[0].content.includes('"questions"'))
console.log('OK • histoires : liens, impasses, reprise et fins.')
{const c=(s,k='titre')=>C.champ(s,k);assert.equal(c(`const jeu={titre:"L'évasion"}`),"L'évasion");assert.equal(c("{titre: 'L\\'heure d\\u00e9t\\u00e9'}"),"L'heure dété");assert.equal(c('{"titre":"Dit \\"non\\""}'),'Dit "non"')
 assert.equal(c('{titre:`Le \n phare`}'),'Le phare');assert.equal(c('{soustitre:"a",titre:"b"}'),'b');assert.equal(c('{titre:""}'),'');assert.equal(c('{x:1}'),'');assert.equal(c("{accroche:'Il court, l\\'ami'}",'regle|accroche'),"Il court, l'ami")}
console.log('OK • téléphone : moteur, exemple et interdits.')
{const {readFileSync:rf}=await import('node:fs'),lu=f=>rf(new URL(f,import.meta.url),'utf8'),src=lu('web/agir.js').split('const VIDE=')[0],I=ouvert=>Function('appli','engine','doc',lu('web/Moules.js')+'\n'+src+';return intention')(null,'tel',ouvert?{src:'const jeu = {}'}:null)
 const ag=lu('web/agir.js'),Rg=local=>Function('appli','ouvre',lu('web/Moules.js')+'\n'+src+ag.slice(ag.indexOf('// Régler la difficulté'),ag.indexOf('async function changer('))+';return {reglage,regler}')(local?{etat:()=>({local:true})}:null,()=>{}),G=Rg(false)
 for(const [q,v] of [['Rends le jeu un peu plus facile','mou'],['Rends le jeu plus dur','dur'],['Rends-le plus dur','dur'],['c’est trop dur','mou'],['un peu moins dur stp','mou'],['pas assez difficile','dur'],['moins vite','lent'],['les ennemis vont trop vite','lent'],['le jeu est trop lent','vite'],['plus facile mais plus rapide','mou,vite']])assert.equal(Object.keys(G.reglage(q)||{}).join(),v,q)
 for(const q of ['pas plus dur','plus dur et change le fond en bleu','la musique va trop vite','le boss est trop dur','le niveau 3 est trop dur','plus de niveaux','le perso est trop lent','plus dur mais plus facile'])assert.equal(G.reglage(q),null,q)
 assert(Rg(true).reglage('le perso va trop vite').lent)
 {const f={src:'const jeu = {\n  niveaux: [{"pieges":0.2,"vitesse":1,"rythme":1,"duree":50}],\n}',undo:[],moule:{g:'action'}},s=f.src;assert.equal(G.regler(f,'pas plus dur'),'');assert.equal(f.src,s);assert(/facile.*rapide/.test(G.regler(f,'plus facile mais plus rapide')));assert.equal(f.undo[0],s)}
 for(const q of ['remets comme avant','Reviens en arrière stp','annule','annule ça','c’était mieux avant','non, remets la version d’avant','je préférais l’ancienne version','tu peux remettre comme avant ?']){assert.equal(I(true)(q),'revenir',q);assert.equal(I(false)(q),'parle',q)}
 for(const q of ['remets le boss comme avant','annule la gravité et ajoute un boss','remets la musique'])assert.equal(I(true)(q),'change',q)
 const cas={cree:['fais-moi un jeu de course','je veux pas de jeu mignon, fais un jeu d’horreur','Est-ce que tu peux me faire un jeu de zombies ?','un autre jeu avec des pirates','fait un truc avec des dragons','je voudrais un jeu dans l’espace','J’ai fait un rêve, fais-en un jeu','un jeu où on conduit un taxi la nuit','fais un jeu où je veux pas mourir'],parle:['je veux pas de jeu','fais pas de jeu','ne fais pas de jeu maintenant, on discute','j’ai fait un jeu hier','tu fais quoi comme jeux','tu sais faire des jeux ?','mon jeu préféré c’est un jeu de foot','pas envie d’un jeu','ça fait longtemps que je joue à des jeux','comment faire un jeu ?','quel jeu tu me conseilles']}
 for(const k in cas)for(const q of cas[k])for(const o of [false,true])if(!(o&&/truc/.test(q)))assert.equal(I(o)(q),k,(o?'jeu ouvert : ':'')+q)
 for(const q of ['le perso va trop vite','c’est trop dur','est-ce que tu peux ajouter un boss ?','supprime la boutique','rends-le plus sombre','ça bug','change pas la musique mais ajoute un boss','c’est trop bien mais trop lent','rends le ciel plus clair','le boss est trop fort','mets un boss en plus'])assert.equal(I(true)(q),'change',q)
 for(const q of ['c’est trop bien','trop bien merci','plus tard','au moins ça marche','j’ai plus envie','merci, c’est plus clair','je suis trop fatigué','change rien','j’ai changé d’avis','pourquoi ça marche pas ?'])assert.equal(I(true)(q),'parle',q)}
{const {readFileSync:rf}=await import('node:fs'),lu=f=>rf(new URL(f,import.meta.url),'utf8'),ag=lu('web/agir.js'),src=ag.split('const VIDE=')[0],J={src:'const jeu = {}'},F=(o,fin)=>Function('appli','engine','doc',lu('web/Moules.js')+'\n'+src+';'+fin)(null,'tel',o),O=F(J,'return intention'),N=F(null,'return intention')
 for(const q of ['il manque du son','on voit rien','le menu est vide','je voudrais un fond bleu','le joystick répond pas','donne lui une épée','la fin est nulle','ça rame','tu peux agrandir la map ?','je veux que l’histoire soit plus sombre'])assert.equal(O(q),'change',q)
 for(const q of ['le boss est stylé','la musique est pas mal','il manque rien','j’en peux plus','il fait trop chaud','j’ai plus de batterie','je suis bloqué au niveau 2','fais moi un résumé de l’histoire','je veux savoir la fin','tu ferais quoi de plus ?','ma voiture est bloquée'])assert.equal(O(q),'parle',q)
 for(const q of ['je veux un jeu où la ville est noire','fais un simulateur de ferme'])assert.equal(O(q),'cree',q)
 for(const q of ['jeu de foot avec des zombies','un simulateur de pêche la nuit','je veux un platformer','et si on faisait un jeu de pirates','fais moi une course de motos'])assert.equal(N(q),'cree',q)
 for(const q of ['mario est trop fort','je fais un puzzle avec ma soeur','c’est quoi un tycoon','jeu de mots','je veux pas de simulateur','il manque du son'])assert.equal(N(q),'parle',q)
 // Une idée racontée en détail parle de « le jeu » ou de missions proposées : c'est bien une création.
 for(const q of ['Je veux un jeu de course. Dans le jeu tu conduis un taxi la nuit et plus tu vas vite plus tu gagnes','Fais-moi un jeu de pirates. Le but du jeu c’est de trouver un trésor','Je veux un jeu où un vieux te propose des missions dans une gare','crée une histoire où un père recherche sa fille, et au début du jeu tu te réveilles dans une cave','imagine un jeu où on est un chat','fais un jeu où t’es la dernière gardienne d’un phare','j’aimerais un jeu où tu penses être seul dans un phare','je voudrais une ville avec des gangs, et dans le jeu on peut voler des voitures'])for(const f of [O,N])assert.equal(f(q),'cree',q)
 for(const q of ['je veux un jeu, t’as des idées ?','fais un jeu d’horreur, t’en penses quoi','je veux faire un jeu mais j’ai pas d’idées','je veux un jeu mais propose-moi des trucs','tu me proposes quoi comme jeu','je voudrais faire un jeu, tu me conseilles quoi','je veux pas un jeu'])for(const f of [O,N])assert.equal(f(q),'parle',q)
 for(const q of ['ajoute un boss et fais un monde de glace dans le jeu','change le jeu en un jeu d’horreur','fais du jeu un jeu de nuit','je veux pas un jeu, change juste le fond du jeu','rends le jeu plus beau, je veux un jeu qui fait peur'])assert.equal(O(q),'change',q)
 // « Oui » après une retouche proposée : seulement si c'est encore le jeu dont on parlait.
 assert.equal(F(J,'propose={t:"x",f:doc};return intention')('oui'),'oui');assert.equal(F(J,'propose={t:"x",f:{}};return intention')('oui'),'parle');assert.equal(F(null,'propose={t:"x"};return intention')('vas-y'),'oui')
 const m=ag.slice(ag.indexOf('const sansMarques='),ag.indexOf('// Répétitions')),M=Function(m+';return {sansMarques,marques}')(),t='Bien vu, je le fais ?\n[CHANGER: ajouter un bouton pause]';assert.equal(M.sansMarques(t),'Bien vu, je le fais ?');assert.equal(M.marques(t).changer,'ajouter un bouton pause');assert.equal(M.marques(t).creer,'')
 const s=o=>C.messages({mode:'chat',engine:'tel',unique:true,ask:'x',...o})[0].content;assert(s({jeu:'Nuit'}).includes('[CHANGER:'));assert(!s({}).includes('[CHANGER:'))}
console.log('OK • intention : refus, compliments et demandes polies bien compris, réglages et retours en arrière.')
{const {readFileSync:rf}=await import('node:fs'),a=rf(new URL('web/app.js',import.meta.url),'utf8'),bloc=a.slice(a.indexOf('function copies('),a.indexOf("addEventListener('pagehide',()=>{if(garder.t)")),essai=(docs,doc,max)=>{let ecrit=null;const o=Function('docs','doc','key','localStorage','let local=true;function garder(){}\n'+bloc+'\n;garderVite();return {local,rendreCopie}')(docs,doc,()=>'k',{setItem(k,v){if(v.length>max)throw Error('plein');ecrit=v}});return {...o,l:ecrit&&JSON.parse(ecrit)}}
 const g=(name,n,taille=10)=>({name,src:name+'x'.repeat(taille),base:'',undo:Array.from({length:n},(_,i)=>i+'y'.repeat(taille))}),A=g('A',8),B=g('B',0),demo={name:'D',src:'d',base:'d',demo:true,undo:[]}
 let r=essai([demo,A,B],A,1e9);assert.deepEqual(r.l.map(f=>f.name),['A','B']);assert(r.l[0].ouvert&&!r.l[1].ouvert);assert.deepEqual(r.l[0].undo,A.undo.slice(-5));assert(!('undo' in r.l[1]))
 assert.deepEqual(r.rendreCopie({},r.l[0]).undo,A.undo.slice(-5));assert.deepEqual(r.rendreCopie({},{undo:'faux'}).undo,[]);assert.deepEqual(r.rendreCopie({},{undo:[1,'a',null]}).undo,['a'])
 r=essai([A,B],B,JSON.stringify(essai([A,B],B,1e9).l).length-1);assert.deepEqual(r.l[0].undo,A.undo.slice(-1));assert(r.local)
 const gros=g('G',5,600000);r=essai([gros],gros,1e9);assert(r.l[0].src===gros.src&&!r.l[0].undo&&r.local);r=essai([A],A,5);assert.equal(r.l,null);assert.equal(r.local,false)}
console.log('OK • copies : versions d’avant et jeu ouvert gardés, jeux jamais sacrifiés.')
{const {readFileSync:rf}=await import('node:fs'),l=rf(new URL('web/app.js',import.meta.url),'utf8').split('\n'),f=n=>l.find(x=>x.startsWith('const '+n+'=')),bloc=l.slice(l.findIndex(x=>x.startsWith('const envoiJ=')),l.findIndex(x=>x.startsWith('function moi('))).join('\n'),E=max=>Function('imagesMax',f('nomJ')+'\n'+bloc+';return envoiJ')(max),ph=[{blobs:['b'],info:'photo'}]
 assert.deepEqual(E(6)(ph,false),{images:['b'],jointes:'Images jointes : photo.'});assert.deepEqual(E(6)([],false),{});const z=E(0)(ph,false);assert(!z.images&&z.jointes.includes('Aucune image n’est transmise')&&!z.jointes.includes('Images jointes'));assert(E(0)([],true).jointes.includes('pas pu être transmise'))
 const film=[{blobs:['1','2'],info:'vidéo'}],un=E(1)(film,false);assert(!un.images&&!un.jointes.includes('Images jointes')&&un.jointes.includes('Pas transmis'));const deux=E(2)([...ph,...film],false);assert.deepEqual(deux.images,['b']);assert(deux.jointes.includes('Images jointes : photo.'))
 // Un message envoyé sans sa photo masque les plus anciennes, même une fois les images réactivées.
 const R=n=>Function('$',f('recents')+';return recents()')(()=>({children:n})),A=[{blobs:['a'],info:'photo'}],vide=Object.assign([],{perdu:true}),rec=R([{_joints:A},{},{_joints:vide},{}]);assert.equal(rec,vide);const apres=E(6)(rec,false);assert(!apres.images&&apres.jointes.includes('message précédent'));assert.equal(R([{_joints:A},{}]),A)}
console.log('OK • pièces jointes : rien d’annoncé qui ne parte pas.')
// Les mots exacts de la personne vont jusqu'au code, au critique et à la réparation.
{const D=C.demande;assert.equal(D(null,'un phare',100),'un phare');assert.equal(D({demande:'un phare'},'en rouge',100),'un phare\nEnsuite : en rouge');const l=D({demande:'a'.repeat(7000)},'b'.repeat(6000),8000);assert.equal(l.length,8000);assert(l.endsWith('b'.repeat(6000)));assert.equal(D({demande:'x'},'b'.repeat(99),100),'b'.repeat(99));assert.equal(D({demande:5},'b',9),'b')
 for(const engine of ['tel','rb'])for(const mode of ['file','repare','critique','ameliore']){const o={mode,engine,target:engine==='tel'?'jeu':'serveur',ask:'x',done:[{id:'jeu',code:'a'}]},m=C.messages({...o,plan:{titre:'T',demande:'le phare de Malo'}});assert(m[1].content.includes('le phare de Malo')&&m[0].content.includes('mots exacts de la personne'),mode);assert(!C.messages({...o,plan:{titre:'T'}})[0].content.includes('mots exacts de la personne'))}
 const fin='z'.repeat(5990)+' FIN';assert(C.messages({mode:'plan',engine:'tel',ask:fin})[1].content.endsWith(' FIN'));assert(C.messages({mode:'edit',engine:'tel',source:'a',ask:fin+'\nTon essai précédent a échoué : PB'})[1].content.endsWith('PB'))
 assert(C.fil([{txt:'y'.repeat(4000)+'!',me:true}],6000).endsWith('!'))}
// Une réponse mal formée se relit, une réponse douteuse se refuse et se redemande.
{const L=C.lireJSON,B=String.fromCharCode(92),N=String.fromCharCode(10);assert.deepEqual(L('{"a":1}'),{a:1});assert.equal(L('Voilà {le plan} : {"a":"x'+N+'y","b":[1,2,],} et {voilà}').a,'x'+N+'y')
 assert.deepEqual(L('{"a":"l'+B+"'eau, }"+B+'d","b":"'+B+'u00e9'+B+'n'+B+'"ok'+B+'"",}'),{a:"l'eau, }"+B+'d',b:'é'+N+'"ok"'});assert.equal(L('```json'+N+'{"code":"if(a){b[0,1]}",}'+N+'```').code,'if(a){b[0,1]}')
 for(const t of ['désolé','','{"a":"dit "ok" fort"}','{"a":"coupé','{"a":[1,2}'])assert.throws(()=>L(t),e=>e.message.includes('illisible')&&e.aide.includes('JSON'),t)
 const {readFileSync:rf}=await import('node:fs'),g=rf(new URL('web/agir.js',import.meta.url),'utf8'),bloc=g.slice(g.indexOf('async function lancer('),g.indexOf('function auHasard('))
 for(const [r,pret,choix] of [['pret',1,0],['bug',0,0],[null,0,1],[undefined,0,1]]){let p=0,c=0;await Function('vocal','construire','finJeu','raccourcis',bloc+';return lancer')({dit(){}},async()=>r,()=>p++,()=>c++)({});assert.deepEqual([p,c],[pret,choix],String(r))}}
console.log('OK • réponses mal formées : relues ou redemandées, un échec n’annonce rien de prêt.')
// Un plantage vécu : bon niveau, bonne ligne, et « Vérifié » seulement si l'ancien jeu replante et que le nouveau passe.
{const {readFileSync:rf}=await import('node:fs'),{moteur}=await import('./moteur.mjs'),lis=f=>rf(new URL(f,import.meta.url),'utf8'),h=lis('web/bac.html'),bloc=h.slice(h.indexOf('// Le doigt'),h.indexOf('// Quatre vraies images'))
 const rob=(code,rep)=>Function(moteur()+'\n'+bloc+'\nconst LIGNE=0,LONG=0,__jeu=(()=>{\n'+code+'\n;return jeu})();return robots("Cartoon",'+JSON.stringify(rep)+')')()
 const J=x=>'const jeu={titre:"t",niveaux:[{nom:"a"},{nom:"b"},{nom:"c"},{nom:"d"}],debut(j){this.b=null},maj(j,dt){if(j.niveau===1&&j.t>3){'+x+'}},dessine(j){}}',rep={niveau:1,temps:3,H:640,sauve:{}}
 assert.deepEqual(rob(J('this.b.vie=1'),null).erreurs.map(e=>e.message.slice(0,14)),['Niveau 2 « b »']);const avant=rob(J('this.b.vie=1'),rep),apres=rob(J('if(this.b)this.b.vie=1'),rep);assert.equal(avant.erreurs.length,1);assert(avant.erreurs[0].message.startsWith('Au niveau 2'));assert.deepEqual(apres.erreurs,[]);assert(apres.passes>avant.passes)
 for(const f of ['Marche','Antenne']){const r=rob(lis('exemple/'+f+'.jeu.js'),rep);assert.deepEqual(r.erreurs,[],f);assert(r.passes>0,f)}
 const a=lis('web/app.js'),K=Function('estMonde',a.slice(a.indexOf('function constat('),a.indexOf('let partie=null'))+';return constat')(c=>/const monde/.test(c)),p=K({message:avant.erreurs[0].brut,ligne:2,ou:{etat:'jeu',niveau:1,nom:'b',temps:3.4,score:7,quand:'appuie'}},'un\ndeux\ntrois',{v:1})
 assert.equal(p.moment,'niveau 2 « b », après 3 s de jeu');assert(p.detail.includes('un\ndeux\ntrois')&&p.detail.includes('en touchant l’écran, score 7'));assert.deepEqual(p.reprise.sauve,{v:1})
 assert.equal(K({message:'x',ligne:99,ou:null},'a',{}).reprise,null);assert.equal(K({message:'x',ou:{etat:'jeu',mission:'Nuit',etape:'aller'}},'const monde={}',{}).reprise,null);assert(K({appareil:true},'a',{}).appareil)
 const g=lis('web/agir.js'),B=Function(g.slice(g.indexOf('const refait='),g.indexOf('// Un avis touché'))+';return bilanPanne')();assert(B(p,avant,apres).includes('Vérifié'));for(const [x,y] of [[null,apres],[{...avant,erreurs:[]},apres],[avant,{...apres,passes:0}],[avant,{...apres,impossible:true}],[{...avant,erreurs:[{brut:'autre'}]},apres]])assert(B(p,x,y).includes('À vérifier par toi'))}
console.log('OK • plantage vécu : moment et ligne transmis, réparation vérifiée au même niveau ou dite non vérifiée.')
// Chaque niveau est essayé, sans achat puis avec tout. Un niveau pas essayé se dit. Un vieux bug ne bloque pas une retouche sans rapport.
{const {readFileSync:rf}=await import('node:fs'),{moteur}=await import('./moteur.mjs'),lis=f=>rf(new URL(f,import.meta.url),'utf8'),h=lis('web/bac.html'),bloc=h.slice(h.indexOf('// Le doigt'),h.indexOf('// Quatre vraies images'))
 const rob=(maj,horloge='Date')=>Function('Date',moteur()+'\n'+bloc+'\nconst LIGNE=0,LONG=0,__jeu={titre:"t",niveaux:["a","b","c","d","e"].map(nom=>({nom})),boutique:[{id:"v",nom:"Vite",prix:5}],maj(j,dt){'+maj+'},dessine(j){}};return robots("Cartoon")')(horloge)
 let r=rob('if(j.niveau===2)j.niv("v")',Date);assert.deepEqual([r.erreurs,r.meta.essayes,r.meta.niveaux,r.meta.inutiles],[[],5,5,[]]);assert.deepEqual(rob('',Date).meta.inutiles,['Vite'])
 r=rob('if(j.niveau===2&&j.niv("v")&&j.t>1)null.x',Date);assert.equal(r.erreurs.length,1);assert(r.erreurs[0].message.startsWith('Niveau 3 « c », tout acheté'))
 r=rob('if(j.niveau===1)null.x;if(j.niveau===3)j.score=NaN',Date);assert.deepEqual(r.erreurs.map(e=>e.message.slice(0,8)),['Niveau 2','Niveau 4'])
 // Téléphone lent : les niveaux non essayés ne comptent pas.
 let t=0;r=rob('',{now:()=>t+=1500});assert.deepEqual(r.erreurs,[]);assert(r.meta.essayes>=2&&r.meta.essayes<5,String(r.meta.essayes))
 const a=lis('web/app.js'),P=Function(a.split('\n').find(l=>l.startsWith('const phraseNiveaux='))+';return phraseNiveaux')();assert.equal(P({niveaux:5,essayes:5}),' Les 5 niveaux ont été essayés un par un.');assert(P({niveaux:5,essayes:3}).includes('3 sur 5'));assert.equal(P({niveaux:0}),'');assert.equal(P(null),'')
 const g=lis('web/agir.js'),D=Function(g.slice(g.indexOf('const direPannes='),g.indexOf('async function changer('))+';return {dejaLa,rateRobots,REPARER}')(),x={erreurs:[{brut:'x',message:'Niveau 2 : x',ligne:4,extrait:'a.b=1'}]},y={erreurs:[{brut:'y',message:'y'}]}
 const S='u\nv\nw\na.b=1\nz',pan=(ligne,message='Niveau 2, après 3 s : x')=>({erreurs:[{brut:'x',message,ligne}]}),dl=(a,b,s=S,n=S)=>D.dejaLa(a,b,s,n)
 assert(dl(x,x));assert(!dl(x,pan(4,'Niveau 4 : x')));assert(!dl(y,x));assert(!dl({erreurs:[]},x));assert(!dl({...x,impossible:true},x))
 // Même libellé : c'est le même bug seulement si c'est la même ligne de code, même déplacée. Dans le doute, non.
 assert(dl(pan(4),pan(6,'Niveau 2, après 8 s : x'),S,'n1\nn2\n'+S));assert(!dl(pan(4),pan(5)));assert(!dl(pan(null),pan(null)));assert(!dl(pan(4),pan(null)));assert(!dl(pan(4),pan(99)))
 assert(!dl(pan(4),pan(4),S,S+'\na.b=1'));assert(!dl(pan(1),pan(2),'d()\nd()','d()\nd()'));{const g='g('.padEnd(250,'1');assert(!dl(pan(1),pan(1),g+'2)',g+'3)'))}
 assert(!dl(pan(4),{erreurs:[...pan(4).erreurs,...pan(5).erreurs]}))
 assert(D.rateRobots(x.erreurs).aide.includes('ligne 4 : « a.b=1 »'))
 for(const q of ['corrige ce plantage','ca bugue','le jeu plante','repare ca'])assert(D.REPARER.test(q),q);assert(!D.REPARER.test('change le fond'))
 assert(C.messages({mode:'repare',engine:'tel',erreurs:[{fichier:'jeu',ligne:4,extrait:'a.b=1',message:'x'}],done:[]})[1].content.includes('"code_de_la_ligne":"a.b=1"'))}
console.log('OK • niveaux : chacun est essayé, un plantage au milieu est trouvé, un vieux bug est annoncé.')
console.log('OK • demande : une longue idée arrive entière, ses mots exacts suivent le plan.')
const cr=C.messages({mode:'critique',engine:'tel',plan:{titre:'x'},memory:'Goût • Rebond : Trop dur',done:[{code:'const jeu={}'}],essais:[{nom:'hasard',score:3}]})
assert(cr[0].content.includes('tu es le critique')&&cr[1].content.includes('Trop dur')&&cr[1].content.includes('hasard'))
assert(C.messages({mode:'ameliore',engine:'tel',done:[{code:'a'}],critique:{problemes:[{quoi:'lent',correction:'x2'}]}})[1].content.includes('lent'))
assert(C.messages({mode:'file',engine:'tel',target:'jeu',memory:'Trop dur'})[1].content.includes('Trop dur'))
console.log('OK • critique, réponse du créateur et goûts transmis.')

import {lecture as lec,ecriture as ecr} from './construction.mjs'
assert(lec().includes('id == "config" or id == "kit" then return game:GetService("ReplicatedStorage")'))
{const e=ecr('x',bons3,'0/Vide/1');assert(e.indexOf('identite() ~=')>0&&e.indexOf('identite() ~=')<e.indexOf('TryBeginRecording'));assert(e.includes('[=[\n0/Vide/1]=]'))}
console.log('OK • identité de la place vérifiée avant et pendant l’écriture, kit au bon endroit.')
