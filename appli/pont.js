// Pont entre l'interface de Nexs et l'appli Android. Le secret empêche un jeu créé d'utiliser ce pont.
(()=>{
const N=window.NexsNatif,S='@@SECRET@@',att={};let n=0
if(!N)return
window.NexsRecu=(id,type,v)=>att[id]?.(type,v)
const http=(chemin,corps,signal,morceau)=>new Promise((ok,ko)=>{const id=++n;let tout='';const fin=()=>{delete att[id];signal?.removeEventListener('abort',stop)},stop=()=>{N.arreter(S,id);fin();ko(new DOMException('','AbortError'))}
 att[id]=(t,v)=>{if(t==='bout'){tout+=v;morceau?.(tout)}else{fin();t==='fin'?ok(tout):ko(Error(v))}}
 if(signal?.aborted){fin();return ko(new DOMException('','AbortError'))}signal?.addEventListener('abort',stop);N.http(S,id,chemin,corps||'')})
const img=b=>new Promise((ok,ko)=>{const r=new FileReader;r.onload=()=>ok(r.result);r.onerror=()=>ko(Error('Image illisible.'));r.readAsDataURL(b)})
// Réponse au fil de l'eau (SSE) : ne lit que les lignes complètes.
function lire(t,complet){let texte='',raison='',erreur='';const l=t.split('\n');if(!complet)l.pop();for(const x of l){if(!x.startsWith('data:'))continue;const d=x.slice(5).trim();if(!d||d==='[DONE]')continue;try{const o=JSON.parse(d);if(o.error)erreur=o.error.message||'Le cerveau a renvoyé une erreur.';const c=o.choices?.[0];texte+=c?.delta?.content||'';if(c?.finish_reason)raison=c.finish_reason}catch{}}return {texte,raison,erreur}}
async function sample(q,o={}){
 const k0=q.indexOf('\n\n====\n\n'),sys=k0>0?q.slice(0,k0):'',usr=k0>0?q.slice(k0+8):q
 const c=etat(),im=await Promise.all((o.images||[]).map(img)),t=await http('/chat/completions',JSON.stringify({model:c.modele,stream:true,messages:[...(sys?[{role:'system',content:sys}]:[]),{role:'user',content:im.length?[{type:'text',text:usr},...im.map(url=>({type:'image_url',image_url:{url}}))]:usr}],...(o.max?{max_tokens:o.max}:{}),...(c.local?{temperature:o.temp||.7,top_p:.8,top_k:20,presence_penalty:.5,max_tokens:o.max||9000,...(o.schema?{}:{repeat_penalty:1.12,repeat_last_n:256}),chat_template_kwargs:{enable_thinking:false},...(o.schema?{response_format:{type:'json_schema',json_schema:{name:'reponse',schema:o.schema}}}:{})}:{})}),o.signal,o.onText?x=>o.onText({text:lire(x).texte}):null)
 let r=lire(t,true);if(!r.texte&&!r.erreur)try{const j=JSON.parse(t),k=j.choices?.[0];r={texte:k?.message?.content||'',raison:k?.finish_reason,erreur:j.error?.message}}catch{}
 if(r.erreur)throw Error(r.erreur);if(!r.texte)throw Error('Le cerveau a répondu vide. Réessaie ou change de modèle.');return {text:r.texte,truncated:r.raison==='length'}
}
const etat=()=>JSON.parse(N.etat(S))
sample.limits=async()=>({images:{maxCount:etat().images?6:0}})
const unJson=f=>new Promise((ok,ko)=>{const id=++n;att[id]=(t,v)=>{delete att[id];t==='fin'?ok(JSON.parse(v)):ko(Error(v))};f(id)})
window.NexsAppli={etat,micro:()=>!!N.micro(S),dire:t=>N.direSuite(S,t),taireMicro:()=>N.taireMicro(S),ecouter:(morceau,son)=>new Promise((ok,ko)=>{const id=++n;att[id]=(t,v)=>{if(t==='bout')return morceau?.(v);if(t==='son')return son?.(+v);delete att[id];t==='fin'?ok(v):ko(Error(v))};N.ecouter(S,id)}),local:()=>JSON.parse(N.local(S)),telechargerCerveau:mobile=>N.telechargerCerveau(S,!!mobile),arreterCerveau:()=>N.arreterCerveau(S),chercher:q=>unJson(id=>N.chercher(S,id,q)),regler:(url,cle,modele,images)=>N.regler(S,url,cle,modele,images),oublier:()=>N.oublier(S),modeles:async()=>{const j=JSON.parse(await http('/models'));return (j.data||j.models||[]).map(x=>String(x.id||x.name||'').replace(/^models\//,'')).filter(Boolean).sort()},majour:()=>new Promise(ok=>{const id=++n;att[id]=(t,v)=>{delete att[id];ok(t==='fin'?JSON.parse(v):{erreur:v})};N.majour(S,id)}),telecharger:()=>N.telecharger(S)}
window.claude={use:async x=>x==='sample'?(etat().pret?sample:null):x==='downloads'?{save:({filename,data})=>new Promise((ok,ko)=>{const id=++n;att[id]=(t,v)=>{delete att[id];t==='fin'?ok():ko(Error(v))};N.garder(S,id,filename,data)})}:null}
// Voix du téléphone.
let voix=[];window.SpeechSynthesisUtterance=function(t){this.text=t}
Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{get speaking(){return !!N.parle(S)},pending:false,getVoices(){if(!voix.length)try{voix=JSON.parse(N.voix(S)).map(v=>({name:v,voiceURI:v,lang:'fr-FR',localService:true}))}catch{}return voix},cancel(){N.taire(S)},speak(u){N.dire(S,u.text,u.voice?.name||'')},addEventListener(){}}})
// Bouton retour : ferme ce qui est ouvert, puis revient à l'accueil, puis quitte.
window.NexsRetour=()=>{const g=i=>document.getElementById(i),d=[...document.querySelectorAll('dialog[open]')].pop();if(g('partieFin')?.offsetParent&&!(g('oui')?.open)){g('partieFin').click();return true}if(g('vocal')?.open){g('vFin').click();return true}if(d){d.close();return true}if(document.body.dataset.view!=='accueil'){g('bAccueil').click();return true}return false}
})()
