// node tests/sortie.mjs — essai indépendant, sans modifier doigt() ni robots().
// Même grille et mêmes tirages que l'essai initial. Un pas = une pression.
// Le moteur NexsTel reçoit les entrées. Le canevas et le jeu sont simulés.
// Le pilote n'a accès qu'aux dessins, au compteur affiché et à la grille.
import assert from 'node:assert/strict'
import { moteur } from '../moteur.mjs'

const NexsTel = Function(moteur() + ';return NexsTel')()
const depart = 40, limite = 60, n = 200
const x = p => p % 9, y = p => Math.floor(p / 9)
const px = p => 20 + 40*x(p), py = p => 160 + 40*y(p)
const caseDe = (u,v) => Math.round((u-20)/40) + 9*Math.round((v-160)/40)
const distance = (a,b) => Math.abs(x(a)-x(b)) + Math.abs(y(a)-y(b))
const voisins = p => [p+1,p+9,p-1,p-9].filter(q => q>=0 && q<81 && distance(p,q)===1)
function hasard(g) {
  return () => (g = (Math.imul(g,1664525) + 1013904223) >>> 0) / 4294967296
}

function carte(graine, cas) {
  const alea = hasard(graine), pieces = new Set()
  while (pieces.size < 8) {
    const p = Math.floor(alea()*81)
    if (p !== depart) pieces.add(p)
  }
  // Ne pas consommer les tirages du robot pour placer les balises.
  const poser = hasard(graine + 100000), balises = new Set()
  while (balises.size < 6) {
    const p = Math.floor(poser()*81)
    if (p !== depart && !pieces.has(p)) balises.add(p)
  }
  const autre = [...balises][Math.floor(poser()*balises.size)]
  const sortie = cas === 'origine' ? depart : autre
  if (cas === 'invisible') balises.clear()
  return { pieces, balises, sortie, alea }
}

function pilote(mode, alea) {
  const visites = new Map(), chemin = [], essayes = new Set()
  const compte = p => visites.get(p) || 0
  let collecte = false, retour = []
  return ({position:p, sac, reperes}) => {
    if (!collecte && sac > 0) {
      collecte = true
      if (mode !== 'exploration') retour = chemin.slice()
    }
    let cible = retour.pop()
    if (cible === undefined && collecte && mode === 'reperes') {
      essayes.add(p)
      const reste = reperes.filter(q => !essayes.has(q))
      reste.sort((a,b) => distance(p,a)-distance(p,b) || a-b)
      if (reste.length) {
        const but = reste[0]
        cible = voisins(p).find(q => distance(q,but) < distance(p,but))
      }
    }
    if (cible === undefined) {
      const v = voisins(p), min = Math.min(...v.map(compte))
      const rares = v.filter(q => compte(q) === min)
      cible = rares[Math.floor(alea()*rares.length)]
    }
    if (!collecte) chemin.push(p)
    visites.set(cible,compte(cible)+1)
    return cible
  }
}

function partie(graine,cas,mode) {
  const {pieces,balises,sortie,alea} = carte(graine,cas)
  let position = depart, sac = 0, gagne = false
  const jeu = {
    titre:'Sortie', maj(){},
    appuie(j,u,v) {
      const q = caseDe(u,v)
      assert.ok(voisins(position).includes(q))
      position = q
      if (pieces.delete(q)) sac++
      if (sac && q === sortie) { j.score = sac; j.fin(true) }
    },
    dessine(j) {
      j.hud = {Sac:sac}
      for (const q of balises) j.objet('coffre',px(q),py(q),24)
      for (const q of pieces) j.piece(px(q),py(q),8)
      j.perso(px(position),py(position),10)
    }
  }
  const ctx = new Proxy({}, {get:()=>()=>ctx})
  const m = NexsTel(ctx, {H:640, calme:true, rapide:true, alea:hasard(101),
    lire:(_,d)=>d, garder(){}, son(){}, vibre(){}, fin:(_,ok)=>{gagne=ok}})
  let observe, reperes
  // Observer les mêmes appels de dessin que le doigt du bac. Aucun accès
  // à la coordonnée cachée de sortie ni à l'ordre de création des coffres.
  const perso = m.j.perso, objet = m.j.objet
  m.j.perso = (u,v,...a) => { observe=caseDe(u,v); perso(u,v,...a) }
  m.j.objet = (nom,u,v,...a) => { reperes.push(caseDe(u,v)); objet(nom,u,v,...a) }
  const choisir = pilote(mode,alea)
  m.charger(jeu)
  m.lancer()
  for (let i=1; i<=limite; i++) {
    observe=undefined
    reperes=[]
    m.pas(1/60)
    m.image()
    assert.ok(Number.isInteger(observe))
    const q = choisir({position:observe,sac:m.j.hud.Sac,reperes:reperes.sort((a,b)=>a-b)})
    m.appel('appuie',px(q),py(q))
    m.appel('relache',px(q),py(q))
    if (gagne) return i
  }
  return 0
}

const mesures = {}
for (const cas of ['origine','deplacee','invisible']) {
  mesures[cas] = {}
  for (const mode of ['exploration','retour','reperes']) {
    const resultats = Array.from({length:n},(_,i)=>partie(i+1,cas,mode))
    mesures[cas][mode] = resultats.filter(Boolean).length
  }
}
console.table(mesures)
assert.equal(mesures.origine.exploration,92)
assert.equal(mesures.origine.retour,196)
assert.equal(mesures.invisible.reperes,mesures.invisible.retour)
assert.ok(mesures.deplacee.reperes>mesures.deplacee.retour)
