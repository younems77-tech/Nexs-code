// Client stdio. Les outils exposés à l'atelier sont en lecture seule.
// execute_luau et start_stop_play sont réservés à construction.mjs, avec des programmes fixes. Le modèle ne reçoit aucun outil.
import {spawn} from 'node:child_process'
import {join} from 'node:path'
import {existsSync} from 'node:fs'
import {createInterface} from 'node:readline'

const allowed = new Set(['list_roblox_studios','script_read','script_search','get_studio_state'])
export function connect(child) {
  let seq=0, closed=false
  const queue=new Map(), schemas=new Map()
  let peutConstruire=false,peutJouer=false
  function stop(){
    closed=true
    for(const job of queue.values())job.reject(new Error('Connexion Studio interrompue.'))
    queue.clear()
  }
  child.once('error',stop); child.once('exit',stop)
  child.stdin.on('error',stop)
  const write=packet=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',...packet})+'\n')
  createInterface({input:child.stdout}).on('line',line=>{
    let msg;try{msg=JSON.parse(line)}catch{return}
    if(msg.method==='ping'){write({id:msg.id,result:{}});return}
    if(msg.method||!queue.has(msg.id))return
    const job=queue.get(msg.id);queue.delete(msg.id)
    if(msg.error)job.reject(new Error(msg.error.message||'Erreur du serveur Studio.'))
    else job.resolve(msg.result)
  })
  function rpc(method,params,delai=20000){
    if(closed)throw new Error('Studio est fermé.')
    const id=++seq
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{queue.delete(id);reject(new Error('Studio ne répond pas. Vérifie le serveur MCP dans Assistant.'))},delai)
      queue.set(id,{resolve:r=>{clearTimeout(timer);resolve(r)},reject:e=>{clearTimeout(timer);reject(e)}})
      write({id,method,params})
    })
  }
  return {
    close(){child.stdin.end();child.kill();stop()},
    async init(){
      await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'NEXS Code',version:'0.16.12'}})
      write({method:'notifications/initialized'})
      let cursor
      do{
        const res=await rpc('tools/list',cursor?{cursor}:{})
        for(const t of res.tools){if(allowed.has(t.name))schemas.set(t.name,t.inputSchema);if(t.name==='execute_luau')peutConstruire=true;if(t.name==='start_stop_play')peutJouer=true}
        cursor=res.nextCursor
      }while(cursor)
      if(!schemas.size)throw new Error('Aucun outil de lecture compatible.')
      return Object.fromEntries(schemas)
    },
    async mode(studio_id){
      const r=await rpc('tools/call',{name:'get_studio_state',arguments:{studio_id}})
      const t=(r.content||[]).map(v=>v.text||'').join('\n'),m=t.match(/Studio Mode:\s*(\w+)/)
      if(r.isError||!m)throw new Error('Je n’arrive pas à savoir si le jeu tourne dans Studio.')
      return m[1]
    },
    async jouer(studio_id,is_start){
      if(!peutJouer)throw new Error('Cette version de Studio ne permet pas de lancer le jeu. Mets Studio à jour.')
      const r=await rpc('tools/call',{name:'start_stop_play',arguments:{studio_id,is_start}},90000)
      if(r.isError)throw new Error('Studio : '+(r.content||[]).map(v=>v.text||'').join(' ').slice(0,400))
    },
    async executer(studio_id,code,datamodel_type='Edit'){
      if(!peutConstruire)throw new Error('Cette version de Studio ne permet pas de construire. Mets Studio à jour.')
      const r=await rpc('tools/call',{name:'execute_luau',arguments:{studio_id,code,datamodel_type}})
      const t=(r.content||[]).filter(v=>v.type==='text').map(v=>v.text).join('\n')
      if(r.isError)throw new Error('Studio : '+t.slice(0,400))
      return t
    },
    async call(name,args){
      if(!allowed.has(name)||!schemas.has(name))throw new Error('Outil non autorisé.')
      let schema=schemas.get(name), data={}
      for(const [k,v] of Object.entries(args||{})){
        if(!Object.hasOwn(schema.properties||{},k)||['__proto__','constructor','prototype'].includes(k))throw new Error('Paramètre non reconnu.')
        if(!['number','string','boolean'].includes(typeof v)||String(v).length>600)throw new Error('Valeur invalide.')
        data[k]=v
      }
      const result=await rpc('tools/call',{name,arguments:data})
      const content=(result.content||[]).filter(v=>v.type==='text').map(v=>v.text).join('\n')||JSON.stringify(result.structuredContent||{})
      if(result.isError)throw new Error(content.slice(0,600))
      return content.slice(0,250000)
    }
  }
}
export function localStudio(){
  const dir=join(process.env.LOCALAPPDATA||'','Roblox')
  if(process.platform!=='win32'||!existsSync(join(dir,'mcp.bat')))throw new Error('Serveur Studio introuvable. Active MCP dans Studio sous Windows, ou ouvre un fichier Luau.')
  return connect(spawn(join(process.env.SystemRoot,'System32','cmd.exe'),['/d','/c','mcp.bat'],{cwd:dir,windowsHide:true,stdio:['pipe','pipe','ignore']}))
}
