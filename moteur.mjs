// Assemble le moteur téléphone : police, dessins et règles, dans un seul script.
import {readFileSync} from 'node:fs'
const r=(f,e='utf8')=>readFileSync(new URL('web/'+f,import.meta.url),e)
export const moteur=()=>'const POLICE_NEXS="'+r('police.woff2','base64')+'";\n'+r('NexsArt.js')+r('NexsRecit.js')+r('NexsTel.js')
// Moteur des mondes en 3D : bibliothèque Three.js, ville, règles du jeu.
export const moteur3d=()=>r('three.min.js').replace('console.warn(','void(')+'\n'+r('NexsRecit.js').split('// Vérifie qu')[0]+r('Ville.js')+r('Monde.js')
