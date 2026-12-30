// Construction dans Roblox Studio. Le modele d'IA n'a aucun acces ici :
// seuls quelques programmes Luau fixes sont envoyes, apres un oui de la personne.
import {createHash,randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
globalThis.NexsKitSource??=readFileSync(new URL('web/NexsKit.luau',import.meta.url),'utf8')
globalThis.NexsExempleTel??=readFileSync(new URL('exemple/Marche.jeu.js',import.meta.url),'utf8')
await import('./web/savoir.js')
await import('./web/coeur.js')
const C=globalThis.NexsCoeur
// Chaine Luau sure quel que soit le contenu du script.
export function longue(s){
  let n=1;while(s.includes(']'+'='.repeat(n)+']')||s.endsWith(']'+'='.repeat(n)))n++
  const e='='.repeat(n);return '['+e+'[\n'+s+']'+e+']'
}
const COMMUN=`local Http = game:GetService("HttpService")
local Histo = game:GetService("ChangeHistoryService")
local Run = game:GetService("RunService")
local function lieu(id)
  if id == "config" or id == "kit" then return game:GetService("ReplicatedStorage") end
  if id == "serveur" then return game:GetService("ServerScriptService") end
  return game:GetService("StarterPlayer"):WaitForChild("StarterPlayerScripts", 5)
end
local function sauvegardes(creer)
  local s = game:GetService("ServerStorage")
  local d = s:FindFirstChild("NEXS_Sauvegardes")
  if not d and creer then d = Instance.new("Folder"); d.Name = "NEXS_Sauvegardes"; d.Parent = s end
  return d
end
-- Identité de la place ouverte : deux places vides peuvent porter le même nom.
local function marque()
  local ok, v = pcall(function() return game:GetDebugId() end)
  if ok and type(v) == "string" and v ~= "" then return v end
  if not shared.NexsMarque then shared.NexsMarque = Http:GenerateGUID(false) end
  return shared.NexsMarque
end
local function identite() return game.PlaceId .. "/" .. game.Name .. "/" .. marque() end
local function rendre(t) return "NEXS:" .. Http:JSONEncode(t) end
if Run:IsRunning() then return rendre({ erreur = "Le jeu est en train de tourner. Appuie sur Stop dans Studio." }) end
`
const NOMS=C.FICHIERS.map(f=>`{ id = "${f.id}", nom = "${f.nom.split('.')[0]}", classe = "${f.classe}" }`).join(', ')
export const lecture=()=>COMMUN+`local r = { identite = identite(), place = game.Name, placeId = game.PlaceId, objets = #workspace:GetChildren(), nouveaux = {}, remplaces = {}, bloques = {} }
for _, f in { ${NOMS} } do
  local vu = lieu(f.id):FindFirstChild(f.nom)
  local liste = if not vu then r.nouveaux elseif vu:GetAttribute("NexsCode") then r.remplaces else r.bloques
  table.insert(liste, lieu(f.id).Name .. "." .. f.nom)
end
return rendre(r)`
export const ecriture=(titre,fichiers,attendu)=>COMMUN+`if identite() ~= ${longue(attendu||'')} then return rendre({ erreur = "Ce n’est plus le même projet dans Studio. Rien n’a été changé." }) end
local FICHIERS = {
${C.FICHIERS.map(f=>`  { id = "${f.id}", nom = "${f.nom.split('.')[0]}", classe = "${f.classe}", source = ${longue(fichiers.find(x=>x.id===f.id).code)} },`).join('\n')}
}
for _, f in FICHIERS do
  local vu = lieu(f.id):FindFirstChild(f.nom)
  if vu and not vu:GetAttribute("NexsCode") then
    return rendre({ erreur = "Un script nommé " .. f.nom .. " existe déjà et ne vient pas de Nexs. Rien n'a été changé." })
  end
end
local suivi = Histo:TryBeginRecording("NEXS Code")
local garde = Instance.new("Folder")
garde.Name = os.date("!%Y-%m-%d %H-%M-%S")
garde:SetAttribute("Titre", ${longue(titre)})
garde.Parent = sauvegardes(true)
local ok, err = pcall(function()
  for _, f in FICHIERS do
    local vu = lieu(f.id):FindFirstChild(f.nom)
    if vu then vu:SetAttribute("NexsLieu", f.id); vu.Parent = garde end
    local s = Instance.new(f.classe)
    s.Name = f.nom
    s.Source = f.source
    s:SetAttribute("NexsCode", true)
    s.Parent = lieu(f.id)
  end
  for _, f in FICHIERS do
    assert(lieu(f.id):FindFirstChild(f.nom).Source == f.source, "copie incomplète de " .. f.nom)
  end
end)
if not ok then
  for _, f in FICHIERS do
    local vu = lieu(f.id):FindFirstChild(f.nom)
    if vu and vu:GetAttribute("NexsCode") then vu.Parent = nil end
  end
  for _, v in garde:GetChildren() do v.Parent = lieu(v:GetAttribute("NexsLieu")) end
  garde.Parent = nil
end
if suivi then Histo:FinishRecording(suivi, if ok then Enum.FinishRecordingOperation.Commit else Enum.FinishRecordingOperation.Cancel) end
if not ok then return rendre({ erreur = "Écriture annulée : " .. tostring(err) }) end
return rendre({ fait = #FICHIERS, sauvegarde = garde.Name })`
export const retour=()=>COMMUN+`local d = sauvegardes(false)
local derniere
for _, v in if d then d:GetChildren() else {} do
  if v:IsA("Folder") and not v:GetAttribute("Utilisee") and (not derniere or v.Name > derniere.Name) then derniere = v end
end
if not derniere then return rendre({ erreur = "Aucune sauvegarde de Nexs à restaurer." }) end
local suivi = Histo:TryBeginRecording("NEXS Code, retour")
local retires, remis = 0, 0
for _, f in { ${NOMS} } do
  local vu = lieu(f.id):FindFirstChild(f.nom)
  if vu and vu:GetAttribute("NexsCode") then vu.Name = "Retire_" .. f.nom; vu.Parent = derniere; retires += 1 end
end
for _, v in derniere:GetChildren() do
  local id = v:GetAttribute("NexsLieu")
  if id and not string.find(v.Name, "^Retire_") then v.Parent = lieu(id); remis += 1 end
end
derniere:SetAttribute("Utilisee", true)
if suivi then Histo:FinishRecording(suivi, Enum.FinishRecordingOperation.Commit) end
return rendre({ retires = retires, remis = remis })`
// Releve pendant le jeu : erreurs et etat visible. Lecture seule.
export const releve=()=>`local Http = game:GetService("HttpService")
local Run = game:GetService("RunService")
local Joueurs = game:GetService("Players")
local r = { cote = if Run:IsServer() then "serveur" else "joueur", journal = {}, textes = {}, joueurs = #Joueurs:GetPlayers() }
for _, l in game:GetService("LogService"):GetLogHistory() do
  local erreur = l.messageType == Enum.MessageType.MessageError
  if (erreur or string.find(l.message, "Infinite yield possible", 1, true)) and #r.journal < 40 then
    table.insert(r.journal, string.sub(l.message, 1, 400))
  end
end
local j = Joueurs:GetPlayers()[1]
if j then
  local perso = j.Character
  local corps = perso and perso:FindFirstChildOfClass("Humanoid")
  local racine = perso and perso:FindFirstChild("HumanoidRootPart")
  r.vivant = corps ~= nil and corps.Health > 0 and racine ~= nil
  local gui = j:FindFirstChildOfClass("PlayerGui")
  if gui and not Run:IsServer() then
    for _, v in gui:GetDescendants() do
      if (v:IsA("TextLabel") or v:IsA("TextButton")) and v.Visible and v.Text ~= "" and #r.textes < 12 then
        table.insert(r.textes, string.sub(v.Text, 1, 80))
      end
    end
  end
end
return "NEXS:" .. Http:JSONEncode(r)`
// Garde les erreurs utiles, sans doublon ni pseudo du joueur.
export function trier(releves){
  const vus=new Set(),erreurs=[];let autres=0
  for(const r of releves)for(const brut of r.journal||[]){
    const message=String(brut).replace(/Players\.[^.:\s]+\./g,'Players.Joueur.').replace(/\s+/g,' ').trim()
    if(vus.has(message))continue;vus.add(message)
    const m=message.match(/(?:^|[.\s"'])(Config|Jeu|Interface):(\d+)/),kit=/NexsKit:\d+/.test(message),attente=message.startsWith('Infinite yield possible')
    if(m)erreurs.push({fichier:{Config:'config',Jeu:'serveur',Interface:'client'}[m[1]],ligne:Number(m[2]),message})
    else if(kit)erreurs.push({fichier:null,ligne:null,message:'Le kit a reçu une mauvaise valeur, corrige l’appel dans client ou serveur : '+message})
    else if(attente)erreurs.push({fichier:null,ligne:null,message})
    else autres++
  }
  const joueur=releves.find(r=>r.cote==='joueur'),serveur=releves.find(r=>r.cote==='serveur')
  if(serveur&&serveur.joueurs>0&&!serveur.vivant)erreurs.push({fichier:null,ligne:null,message:'Le personnage est absent, mort ou tombé dans le vide quelques secondes après le départ, sans que le joueur ait bougé.'})
  if(joueur&&!joueur.textes?.length)erreurs.push({fichier:null,ligne:null,message:'Aucun texte visible à l’écran du joueur : l’interface ne s’affiche pas.'})
  return {erreurs:erreurs.slice(0,12),autres,textes:joueur?.textes||[],joueur:!!serveur?.joueurs}
}
export function lireRetour(t){
  const i=t.indexOf('NEXS:');if(i<0)throw Error('Studio a répondu autre chose que prévu : '+t.slice(0,240))
  const s=t.slice(i+5);let r
  try{r=JSON.parse(s.slice(0,s.lastIndexOf('}')+1))}catch{throw Error('Réponse de Studio illisible.')}
  if(r.erreur)throw Error(r.erreur)
  return r
}
// Le oui est impose ici, pas dans une consigne : sans jeton frais, aucune ecriture.
export function chantier(executer,maintenant=Date.now,{mode=async()=>'Edit',jouer,pause=ms=>new Promise(r=>setTimeout(r,ms))}={}){
  let attente=null,mandat=null,occupe=false
  // Pendant un Play, le projet reste modifiable à part : on demande donc l'état à Studio.
  const arrete=async s=>{if(await mode(s)!=='Edit')throw Error('Le jeu est en train de tourner. Appuie sur Stop dans Studio.')}
  const controle=fichiers=>C.FICHIERS.map(d=>{if(d.fixe)return {id:d.id,code:C.KIT};const x=(Array.isArray(fichiers)?fichiers:[]).find(x=>x?.id===d.id);if(typeof x?.code!=='string'||!x.code.trim()||x.code.length>60000)throw Error('Il manque '+d.nom+'.');const soucis=C.verifier(x.code);if(soucis.some(s=>/extérieur|refermé/.test(s)))throw Error(d.nom+' : '+soucis.join(' '));return {id:d.id,code:x.code}})
  const chezNous=async(s,place)=>{
    await arrete(s);const vu=lireRetour(await executer(s,lecture()))
    if(vu.bloques.length||vu.remplaces.length!==C.FICHIERS.length)throw Error('Mes scripts ne sont pas dans cette place. Installe-les d’abord.')
    if(!vu.identite)throw Error('Je n’arrive pas à identifier le projet ouvert dans Studio.');if(place!==undefined&&vu.identite!==place)throw Error('Ce n’est plus le même projet dans Studio. Je m’arrête.')
    return vu
  }
  const valable=j=>{if(!mandat||!j||j!==mandat.jeton)throw Error('Pas d’accord valable pour tester.');if(maintenant()>mandat.fin){mandat=null;throw Error('Ton accord pour tester a expiré. Recommence.')}return mandat}
  const id=v=>{if(typeof v!=='string'||!/^[\w-]{8,64}$/.test(v))throw Error('Choisis d’abord une fenêtre Studio.');return v}
  return {
    async preparer({studio_id,titre,fichiers}){
      attente=null
      const f=controle(fichiers);await arrete(id(studio_id))
      const vu=lireRetour(await executer(id(studio_id),lecture()))
      if(!vu.identite)throw Error('Je n’arrive pas à identifier le projet ouvert dans Studio.')
      if(vu.bloques.length)return {...vu,jeton:null}
      const jeton=randomBytes(16).toString('hex')
      attente={jeton,studio_id,place:vu.identite,titre:String(titre||'Jeu').slice(0,80),fichiers:f,fin:maintenant()+300000}
      return {...vu,jeton,empreinte:createHash('sha256').update(JSON.stringify(f)).digest('hex').slice(0,12)}
    },
    async valider({jeton}){
      const a=attente;attente=null
      if(!a||!jeton||jeton!==a.jeton)throw Error('Pas de confirmation valable. Rien n’a été changé.')
      if(maintenant()>a.fin)throw Error('Confirmation trop ancienne. Recommence. Rien n’a été changé.')
      await arrete(a.studio_id)
      const vu=lireRetour(await executer(a.studio_id,lecture()))
      if(vu.identite!==a.place)throw Error('Ce n’est plus le même projet dans Studio. Rien n’a été changé.')
      return lireRetour(await executer(a.studio_id,ecriture(a.titre,a.fichiers,a.place)))
    },
    async annuler({studio_id,oui}){if(oui!==true)throw Error('Confirmation manquante.');mandat=null;await arrete(id(studio_id));return lireRetour(await executer(id(studio_id),retour()))},
    // Un seul oui, pour un seul projet : 4 lancements et 3 corrections au maximum, pendant 45 minutes.
    async autoriser({studio_id,oui}){
      mandat=null;if(oui!==true)throw Error('Confirmation manquante.')
      const vu=await chezNous(id(studio_id))
      mandat={jeton:randomBytes(16).toString('hex'),studio_id,place:vu.identite,lancements:4,corrections:3,fin:maintenant()+2700000}
      return {mandat:mandat.jeton,place:vu.place}
    },
    async lancer({mandat:j}){
      const m=valable(j);if(occupe)throw Error('Un essai est déjà en cours.')
      if(m.lancements<1)throw Error('J’ai fait tous les essais autorisés.')
      occupe=true;let demarre=false
      try{
        await chezNous(m.studio_id,m.place);m.lancements--;demarre=true;await jouer(m.studio_id,true)
        for(let i=0;await mode(m.studio_id)!=='Play';i++){if(i>=20)throw Error('Le jeu ne démarre pas dans Studio.');await pause(1000)}
        await pause(12000)
        const releves=[]
        for(const dm of ['Server','Client'])releves.push(lireRetour(await executer(m.studio_id,releve(),dm)))
        return trier(releves)
      }finally{
        try{if(demarre)await jouer(m.studio_id,false)}catch{mandat=null;throw Error('Je n’arrive pas à arrêter le jeu. Appuie sur Stop dans Studio.')}finally{occupe=false}
      }
    },
    async corriger({mandat:j,titre,fichiers}){
      const m=valable(j);if(occupe)throw Error('Un essai est déjà en cours.')
      if(m.corrections<1)throw Error('J’ai fait toutes les corrections autorisées.')
      const f=controle(fichiers);await chezNous(m.studio_id,m.place);m.corrections--
      return lireRetour(await executer(m.studio_id,ecriture(String(titre||'Jeu').slice(0,80),f,m.place)))
    }
  }
}
