import {moteur,moteur3d} from './moteur.mjs'
import http from 'node:http'
import {readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {localStudio} from './studio.mjs'
import {chantier} from './construction.mjs'

const C=globalThis.NexsCoeur

const model='qwen2.5-coder:7b'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const shell=read('web/index.html').replace('@@EXAMPLE@@',read('exemple/Compteur.server.luau').trimEnd()).replace('@@TEL@@',()=>read('exemple/Marche.jeu.js').trimEnd().replaceAll('&','&amp;').replaceAll('<','&lt;')).replace('@@CPP@@',read('exemple/Compteur.cpp').trimEnd().replaceAll('&','&amp;').replaceAll('<','&lt;'))
const safe=(v,n)=>typeof v==='string'?v.slice(0,n):''
export function application(backend='http://127.0.0.1:11434',ouvrir=localStudio){
  let studio, schemas
  const travaux=chantier((id,code,dm)=>{if(!studio)throw Error('Connecte d’abord Studio.');return studio.executer(id,code,dm)},Date.now,{mode:id=>studio.mode(id),jouer:(id,v)=>studio.jouer(id,v)})
  const nonce=randomBytes(24).toString('hex')
  async function ollama(route,body,signal){
    let r
    try{r=await fetch(backend+'/api/'+route,{redirect:'error',signal,method:body?'POST':'GET',headers:{'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined})}
    catch(e){throw Error(signal.aborted?'Délai dépassé. Réessaie avec un extrait plus court.':'Ollama ne répond pas. Ouvre Ollama sur ce PC puis actualise.')}
    if(!r.ok)throw Error('Erreur Ollama '+r.status+' • '+safe((await r.json().catch(()=>({}))).error,230))
    return r.json()
  }
  async function status(){
    const {models}=await ollama('tags',null,AbortSignal.timeout(3500))
    return {model,ready:models.some(m=>m.name===model&&!m.remote_model&&!m.remote_host)}
  }
  async function operation(path,data,cancel){
    if(path==='/status')return status()
    if(path==='/pull'){
      const r=await ollama('pull',{model,stream:false},AbortSignal.any([cancel,AbortSignal.timeout(3600000)]))
      if(r.error)throw Error(safe(r.error,200))
      return status()
    }
    if(path==='/studio'){
      if(data.action==='connect'){
        studio?.close();studio=ouvrir()
        schemas=await studio.init()
        return {schemas}
      }
      if(!studio||!schemas)throw Error('Connecte d’abord Studio.')
      return {text:await studio.call(data.action,data.args)}
    }
    if(path==='/construire'){
      if(!['preparer','valider','annuler','autoriser','lancer','corriger'].includes(data.etape))throw Error('Étape inconnue.')
      return travaux[data.etape](data)
    }
    if(path!=='/chat')throw Error('Route inconnue.')
    if(!(await status()).ready)throw Error('Installe le modèle local dans Réglages.')
    const messages=C.messages(data),mode=data.mode,sortie={edit:3200,repare:3200,ameliore:3200,file:5200,plan:1100}[mode]||1200
    // Un caractere vaut environ 0,36 jeton. On agrandit la fenetre seulement quand il le faut.
    const besoin=messages.reduce((n,m)=>n+m.content.length,0)*.36+sortie+200
    const num_ctx=[8192,12288,16384,24576].find(n=>n>=besoin)
    if(!num_ctx)throw Error('Trop de texte pour le modèle local. Colle seulement la partie utile.')
    const params={model,stream:false,keep_alive:mode==='file'?'2m':0,messages,options:{temperature:mode==='plan'?0.6:0.16,num_ctx,num_predict:sortie}}
    if(C.SCHEMAS[mode])params.format=C.SCHEMAS[mode]
    const r=await ollama('chat',params,AbortSignal.any([cancel,AbortSignal.timeout(900000)]))
    const out=r.message?.content
    if(!out||r.done_reason==='length')throw Error('Réponse coupée. Demande une tâche plus courte.')
    return {text:out}
  }
  const server=http.createServer(async(req,res)=>{
    const origin='http://127.0.0.1:'+server.address().port
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src data: blob:; media-src blob:; font-src 'self'; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    res.setHeader('X-Content-Type-Options','nosniff')
    const send=(status,value,type='application/json')=>{res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});res.end(type==='application/json'?JSON.stringify(value):value)}
    if(req.headers.host!==origin.slice(7))return send(403,{error:'Hôte refusé.'})
    if(req.method==='GET'){
      if(req.url==='/')return send(200,shell.replace('@@TOKEN@@',nonce),'text/html')
      if(req.url==='/app.js')return send(200,read('web/app.js'),'text/javascript')
      if(req.url==='/savoir.js')return send(200,read('web/savoir.js'),'text/javascript')
      if(req.url==='/kit.js')return send(200,'globalThis.NexsKitSource='+JSON.stringify(C.KIT)+';globalThis.NexsExempleTel='+JSON.stringify(read('exemple/Marche.jeu.js'))+';globalThis.NexsNuit='+JSON.stringify(read('exemple/Nuit.monde.js'))+';globalThis.NexsBac3D='+JSON.stringify(read('web/bac3d.html').replace('@@KIT@@',moteur3d))+';globalThis.NexsAntenne='+JSON.stringify(read('exemple/Antenne.jeu.js'))+';globalThis.NexsBac='+JSON.stringify(read('web/bac.html').replace('@@KIT@@',moteur)),'text/javascript')
      if(req.url==='/moules.js')return send(200,read('web/Moules.js'),'text/javascript')
      if(req.url==='/agir.js')return send(200,read('web/agir.js'),'text/javascript')
      if(req.url==='/maison.js')return send(200,read('web/maison.js'),'text/javascript')
      if(req.url==='/dessin.js')return send(200,read('web/NexsRecit.js').split('// Vérifie qu')[0],'text/javascript')
      if(req.url==='/titre.woff2'){res.writeHead(200,{'Content-Type':'font/woff2'});return res.end(readFileSync(new URL('web/titre.woff2',import.meta.url)))}
      if(req.url==='/coeur.js')return send(200,read('web/coeur.js'),'text/javascript')
      if(req.url==='/bac3d'){
        res.setHeader('Content-Security-Policy',"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; img-src data: blob:; frame-ancestors 'self'")
        return send(200,read('web/bac3d.html').replace('@@KIT@@',moteur3d).replace('@@SEUL@@',''),'text/html')
      }
      if(req.url==='/bac'){
        // Le jeu tourne dans une origine vide : aucun accès à Nexs, à Studio ni à Internet.
        res.setHeader('Content-Security-Policy',"sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:; style-src 'unsafe-inline'; frame-ancestors 'self'")
        return send(200,read('web/bac.html').replace('@@KIT@@',moteur).replace('@@SEUL@@',''),'text/html')
      }
      if(req.url==='/app.css')return send(200,read('web/app.css'),'text/css')
      return send(404,{})
    }
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['x-nexs']!==nonce||req.headers['content-type']!=='application/json')return send(403,{error:'Actualise la page locale.'})
    const controller=new AbortController()
    res.on('close',()=>controller.abort())
    try{
      let body=''
      req.setEncoding('utf8')
      for await(const part of req){body+=part;if(body.length>200000)return send(413,{error:'Requête trop grande.'})}
      send(200,await operation(req.url,JSON.parse(body),controller.signal))
    }catch(err){send(400,{error:err.message})}
  })
  server.on('close',()=>studio?.close())
  return server
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const server=application()
  server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port 42837 occupé. Vérifie si NEXS Code est déjà ouvert.':e.message);process.exitCode=1})
  server.listen(42837,'127.0.0.1',()=>{
    const url='http://127.0.0.1:42837/'
    console.log('\n  NEXS CODE   /   Atelier local\n\n  '+url+'\n\n  Laisse cette fenêtre ouverte. Ctrl+C pour quitter.\n')
    if(process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',url],()=>{})
  })
}
