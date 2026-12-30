// thème : Cartoon
// Le petit marché : des clients demandent des fruits, on tape la bonne caisse avant qu'ils s'impatientent.
const FRUITS = ['pomme', 'banane', 'fraise', 'orange', 'raisin']
const CLIENTS = ['chat', 'lapin', 'ours', 'renard', 'humain', 'robot', 'poulet']

const jeu = {
  titre: 'Le petit marché',
  regle: 'Donne à chaque client le fruit qu’il demande.',
  heros: 'chat',
  sol: 0.54,
  niveaux: [
    { nom: 'Le stand de la ferme', but: 'Sers 8 clients avant la fermeture.', decor: 'ferme', objectif: 8, duree: 45, fruits: 2, rythme: 3.2, patience: 9 },
    { nom: 'Vacances à la plage', but: 'Sers 12 clients. Il y a trois fruits.', decor: 'plage', objectif: 12, duree: 50, fruits: 3, rythme: 2.8, patience: 8 },
    { nom: 'Marché de Noël', but: 'Sers 16 clients. Certains en veulent deux.', decor: 'neige', objectif: 16, duree: 55, fruits: 3, rythme: 2.5, patience: 8, doubles: 0.35 },
    { nom: 'Heure de pointe', but: 'Sers 22 clients pressés.', decor: 'ville', objectif: 22, duree: 60, fruits: 4, rythme: 2.1, patience: 7, doubles: 0.35 },
    { nom: 'Marché de nuit', but: 'Sers 28 clients avec cinq fruits.', decor: 'nuit', objectif: 28, duree: 65, fruits: 5, rythme: 1.85, patience: 6.5, doubles: 0.45 },
  ],
  boutique: [
    { id: 'siege', nom: 'Banc confortable', detail: 'Les clients attendent plus longtemps.', icone: 'horloge', prix: [30, 70, 140, 260] },
    { id: 'sourire', nom: 'Grand sourire', detail: 'Plus de pourboires.', icone: 'coeur', prix: [40, 90, 180, 320] },
    { id: 'aimant', nom: 'Double service', detail: 'Sert parfois deux clients d’un coup.', icone: 'aimant', prix: [60, 140, 280] },
  ],

  accueil(j) {
    const y = j.H * 0.52
    j.heros('lapin', 78, y, 84, { humeur: 'joie' })
    j.heros('chat', 180, y, 118, { humeur: 'joie', chapeau: 'toque', tablier: true })
    j.heros('ours', 284, y, 90, {})
    j.objet('pomme', 128, y - 118 + Math.sin(j.t * 3) * 5, 30)
    j.objet('banane', 236, y - 124 + Math.sin(j.t * 3 + 2) * 5, 30)
  },

  debut(j) {
    this.clients = []
    this.prochain = 0.4
    this.servis = 0
    this.perdus = 0
    this.serie = 0
    this.vendeur = 'content'
    this.saut = 0
    this.sol = j.H * 0.6
  },

  arrive(j) {
    const libres = [0, 1, 2].filter((p) => !this.clients.some((c) => c.place === p && !c.parti))
    if (!libres.length) return
    const liste = [j.choix(FRUITS.slice(0, j.n.fruits))]
    if (j.hasard(0, 1) < (j.n.doubles || 0)) liste.push(j.choix(FRUITS.slice(0, j.n.fruits)))
    const patience = j.n.patience + j.niv('siege') * 1.2
    this.clients.push({ type: j.choix(CLIENTS), place: j.choix(libres), x: 420, veut: liste, max: patience, reste: patience, marche: 0 })
  },

  maj(j, dt) {
    this.saut = Math.max(0, this.saut - dt * 4)
    this.prochain -= dt
    if (this.prochain <= 0) {
      this.arrive(j)
      this.prochain = j.n.rythme * j.hasard(0.75, 1.2)
    }
    for (const c of this.clients) {
      const but = c.parti ? -80 : 66 + c.place * 114
      const d = but - c.x
      if (Math.abs(d) > 2) {
        c.x += Math.sign(d) * Math.min(Math.abs(d), 260 * dt)
        c.marche += dt * 14
      } else c.marche = 0
      if (c.parti || c.marche) continue
      c.reste -= dt
      if (c.reste <= 0) {
        c.parti = 'colere'
        this.perdus++
        this.serie = 0
        j.gain('Trop long !', c.x, this.sol - 150, '#ff8a7a')
        j.son('mal')
        j.secousse(6)
      }
    }
    this.clients = this.clients.filter((c) => c.x > -70)
    const reste = Math.ceil(j.n.duree - j.t)
    j.hud = { Clients: this.servis + '/' + j.n.objectif, Temps: reste }
    if (this.servis >= j.n.objectif) {
      const e = this.perdus === 0 ? 3 : this.perdus < 4 ? 2 : 1
      j.gagne(20 + j.niveau * 15 + e * 10)
      return j.fin(true, e === 3 ? 'Personne n’est parti fâché !' : 'Tous les clients sont servis.', e)
    }
    if (reste <= 0) j.fin(false, 'Encore ' + (j.n.objectif - this.servis) + ' clients. Améliore ton stand !')
  },

  servir(j, fruit) {
    const prets = this.clients.filter((c) => !c.parti && c.x < 330 && c.veut.includes(fruit)).sort((a, b) => a.reste - b.reste)
    if (!prets.length) {
      this.serie = 0
      this.vendeur = 'triste'
      j.son('mal')
      j.gain('Personne n’en veut', j.L / 2, this.sol + 90, '#ff8a7a')
      return
    }
    const tous = j.hasard(0, 1) < j.niv('aimant') * 0.25
    for (const c of tous ? prets : prets.slice(0, 1)) {
      c.veut.splice(c.veut.indexOf(fruit), 1)
      j.eclats(c.x, this.sol - 60, '#ffcf3f', 8)
      if (c.veut.length) continue
      c.parti = 'joie'
      this.servis++
      this.serie++
      const vite = c.reste / c.max
      j.score += Math.round(10 + vite * 10) * Math.min(5, this.serie)
      j.gagne(2 + Math.round(vite * 3) + j.niv('sourire') * 2, c.x, this.sol - 130)
      if (this.serie > 1) j.gain('Série x' + Math.min(5, this.serie), j.L / 2, this.sol - 190)
    }
    this.vendeur = 'joie'
    this.saut = 1
    j.son(this.serie % 5 === 0 ? 'rare' : 'bien')
    j.vibre(12)
  },

  dessine(j) {
    const s = this.sol
    for (const c of this.clients) {
      const humeur = c.parti || (c.reste / c.max < 0.35 ? 'colere' : 'content')
      j.heros(c.type, c.x, s + 4, 96, { humeur, marche: c.marche, sens: c.parti ? -1 : c.marche ? -1 : 1, cle: c.place })
      if (c.parti || c.marche) continue
      const w = 26 + c.veut.length * 30
      j.boite(c.x - w / 2, s - 150, w, 44, '#ffffff', 14)
      c.veut.forEach((f, i) => j.objet(f, c.x + (i - (c.veut.length - 1) / 2) * 30, s - 128, 30))
      j.barre(c.x - 26, s - 102, 52, 10, c.reste / c.max, c.reste / c.max < 0.35 ? '#e8434f' : '#58b04c')
    }
    // Le comptoir, le vendeur et les caisses.
    j.heros('chat', j.L / 2, s + 96 - this.saut * 14, 92, { humeur: this.vendeur, chapeau: 'toque', tablier: true, ecrase: -this.saut * 0.3 })
    j.boite(-10, s + 74, j.L + 20, 26, '#c97f43', 6)
    j.boite(-10, s + 94, j.L + 20, j.H - s - 80, '#a8622f', 0)
    const n = j.n.fruits
    const l = (j.L - 16) / n
    for (let i = 0; i < n; i++) {
      const f = FRUITS[i]
      j.bouton('', 8 + i * l + 4, s + 112, l - 8, Math.min(96, j.H - s - 128), () => this.servir(j, f), true, '#ffd9a0')
      j.objet(f, 8 + i * l + l / 2, s + 112 + Math.min(96, j.H - s - 128) / 2, Math.min(58, l - 22))
    }
  },
}
