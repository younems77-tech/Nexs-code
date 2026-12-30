// Fabrique les pages autonomes : la demo hors ligne et la version telephone (cerveau Claude).
import {moteur,moteur3d} from './moteur.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const r=f=>readFileSync(new URL(f,import.meta.url),'utf8'),h=s=>s.trimEnd().replaceAll('&','&amp;').replaceAll('<','&lt;')
const sur=t=>JSON.stringify(t).replaceAll('<','\\u003c')
export function page(token,tete=''){
 return r('web/index.html').replace('@@TOKEN@@',token).replace('</title>',()=>'</title>'+tete).replace('<link rel="stylesheet" href="/app.css">',()=>'<style>'+r('web/app.css').replace('/titre.woff2','data:font/woff2;base64,'+readFileSync(new URL('web/titre.woff2',import.meta.url),'base64'))+'</style>')
 .replace('@@EXAMPLE@@',()=>h(r('exemple/Compteur.server.luau'))).replace('@@TEL@@',()=>h(r('exemple/Marche.jeu.js'))).replace('@@CPP@@',()=>h(r('exemple/Compteur.cpp')))
 .replace('<script src="/savoir.js"></script>',()=>'<script>'+r('web/savoir.js').replaceAll('</script','<\\/script')+'</script>').replace('<script src="/kit.js"></script>',()=>'<script>globalThis.NexsKitSource='+sur(r('web/NexsKit.luau'))+';globalThis.NexsExempleTel='+sur(r('exemple/Marche.jeu.js'))+';globalThis.NexsNuit='+sur(r('exemple/Nuit.monde.js'))+';globalThis.NexsBac3D='+sur(r('web/bac3d.html').replace('@@KIT@@',moteur3d))+';globalThis.NexsAntenne='+sur(r('exemple/Antenne.jeu.js'))+';globalThis.NexsBac='+sur(r('web/bac.html').replace('@@KIT@@',moteur))+'</script>').replace('<script src="/coeur.js"></script>',()=>'<script>'+r('web/coeur.js').replaceAll('</script','<\\/script')+'</script>').replace('<script src="/dessin.js"></script>',()=>'<script>'+r('web/NexsRecit.js').split('// Vérifie qu')[0]+'</script>').replace('<script src="/moules.js"></script>',()=>'<script>'+r('web/Moules.js')+'</script>').replace('<script src="/agir.js"></script>',()=>'<script>'+r('web/agir.js').replaceAll('</script','<\\/script')+'</script>').replace('<script src="/maison.js"></script>',()=>'<script>'+r('web/maison.js').replaceAll('</script','<\\/script')+'</script>').replace('<script src="/app.js"></script>',()=>'<script>'+r('web/app.js').replaceAll('</script','<\\/script')+'</script>')
}
writeFileSync(new URL('NEXS-Code-Demo.html',import.meta.url),page('offline'))
mkdirSync(new URL('telephone',import.meta.url),{recursive:true})
writeFileSync(new URL('telephone/index.html',import.meta.url),page('claude','<meta name="claude:search" content="NEXS Code, assistant français pour créer des jeux Roblox. On donne une idée, une photo ou une vidéo, Nexs donne son avis, fait un plan puis écrit les scripts Luau ou un petit jeu de téléphone jouable sur place, avec niveaux et boutique. Il relit et corrige aussi du code Roblox et Unreal. Interface sombre avec accent vert, éditeur de code et discussion.">'))
// Page de l'appli Android : la même interface, avec le pont vers le téléphone.
mkdirSync(new URL('appli/assets',import.meta.url),{recursive:true})
writeFileSync(new URL('appli/assets/index.html',import.meta.url),page('claude','<script>'+r('appli/pont.js')+'</script>'))
