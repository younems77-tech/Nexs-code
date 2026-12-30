// thème : Neon
// Garde l'antenne : suivre la fréquence, finir les phrases, empêcher les coupures.
const PHRASES = [
  'Bonsoir, vous écoutez Rive FM.',
  'Il pleut sur le port, restez avec nous.',
  'Cette nuit, quelqu’un essaie de nous faire taire.',
  'On ne coupera pas le micro.',
  'Toute la ville a le droit de savoir.',
  'Si vous m’entendez, montez le son.',
  'Encore une heure à tenir.',
]
const DUREE = 100

const jeu = {
  titre: 'Garde l’antenne',
  regle: 'Garde le doigt posé et suis la fréquence. Tape la cabine qui clignote avant la coupure.',

  accueil(j) {
    const cy = j.H * 0.42
    const allume = Math.sin(j.t * 5) > -0.75
    for (let x = 0; x <= j.L; x += 9) j.ligne(x, cy + Math.sin(x * 0.05 + j.t * 4) * 34, x + 9, cy + Math.sin((x + 9) * 0.05 + j.t * 4) * 34, '#ffffff2e', 3)
    j.rect(50, cy - 48, 260, 96, '#120a26', 18)
    j.rect(58, cy - 40, 244, 80, allume ? '#ff3b5c' : '#4a1a2c', 12)
    j.texte('À L’ANTENNE', 180, cy, 30, allume ? '#fff' : '#a06a78')
  },

  debut(j) {
    this.signal = 1
    this.aiguille = 180
    this.cible = 180
    this.tenu = false
    this.zone = { x: 180, but: 270, large: 62 }
    this.lettres = 0
    this.etat = 0
    this.phrase = 0
    this.cabines = [0, 0, 0]
    this.prochaine = 14
    this.pub = 0
    this.vagues = 0
    this.finies = 0
  },

  appuie(j, x, y) {
    const i = this.cabineSous(j, x, y)
    if (i >= 0) {
      if (this.cabines[i] > 0) {
        this.cabines[i] = 0
        j.score += 50
        j.gain('+50', x, y - 40, '#ffd23f')
        j.eclats(x, y, '#ff4d6d', 16)
        j.son('bien')
        j.vibre(20)
      }
      return
    }
    this.cible = x
    this.tenu = true
  },

  glisse(j, x, y) {
    if (this.cabineSous(j, x, y) >= 0) return
    this.cible = x
    this.tenu = true
  },

  relache() {
    this.tenu = false
  },

  cabineSous(j, x, y) {
    if (y < j.H - 120) return -1
    return j.borne(Math.floor(x / (j.L / 3)), 0, 2)
  },

  maj(j, dt) {
    const dur = j.borne(j.t / DUREE, 0, 1)
    const z = this.zone
    this.vagues += dt
    this.pub = Math.max(0, this.pub - dt)
    // Doigt levé, l'aiguille glisse vers la gauche.
    if (!this.tenu) this.cible = Math.max(16, this.cible - 110 * dt)
    this.aiguille += (j.borne(this.cible, 16, j.L - 16) - this.aiguille) * Math.min(1, dt * 14)

    // La fréquence se promène, de plus en plus vite.
    if (Math.abs(z.x - z.but) < 4) z.but = j.hasard(50, j.L - 50)
    const pas = (55 + dur * 95) * dt
    z.x += j.borne(z.but - z.x, -pas, pas)
    z.large = 62 - dur * 20

    const ecart = Math.abs(this.aiguille - z.x)
    const dedans = ecart < z.large && this.pub <= 0
    const centre = ecart < z.large * 0.35 && dedans
    this.etat = centre ? 2 : dedans ? 1 : 0
    if (dedans) {
      this.signal = Math.min(1, this.signal + 0.1 * dt)
      j.score += (centre ? 30 : 10) * dt
      this.lettres += (centre ? 14 : 8) * dt
    } else {
      this.signal -= (0.13 + dur * 0.07) * dt
    }

    const texte = PHRASES[this.phrase % PHRASES.length]
    if (this.lettres >= texte.length) {
      this.phrase++
      this.finies++
      this.lettres = 0
      const bonus = 100 * this.finies
      j.score += bonus
      j.gain('+' + bonus + ' auditeurs', j.L / 2, 200, '#ffd23f')
      j.eclats(j.L / 2, 170, '#ffd23f', 34)
      j.son('rare')
      j.vibre(35)
    }

    // Quelqu'un tourne une clé de secours.
    if (j.t > this.prochaine) {
      const libres = [0, 1, 2].filter((i) => this.cabines[i] <= 0)
      if (libres.length) this.cabines[j.choix(libres)] = 3.4 - dur * 1.2
      this.prochaine = j.t + j.hasard(6.5, 9) - dur * 3
      j.son('mal')
    }
    this.cabines = this.cabines.map((c) => {
      if (c <= 0) return 0
      if (c - dt > 0) return c - dt
      this.pub = 1.6
      this.signal -= 0.2
      this.lettres = 0
      j.secousse(12)
      j.son('mal')
      j.vibre(60)
      return 0
    })

    j.hud = { Phrases: this.finies }
    if (this.signal <= 0) return j.fin(false, 'Coupé à ' + this.heure(j) + '. La ville n’entend plus rien.')
    if (j.t >= DUREE) j.fin(true, 'Six heures. La ville a tout entendu.')
  },

  heure(j) {
    const minutes = 20 + Math.floor((Math.min(j.t, DUREE) / DUREE) * 340)
    return Math.floor(minutes / 60) + ' h ' + String(minutes % 60).padStart(2, '0')
  },

  dessine(j) {
    const cy = j.H * 0.52
    j.texte(this.heure(j), j.L - 48, 70, 17)
    j.barre(20, 100, j.L - 40, 12, this.signal, this.signal < 0.3 ? '#ff4d6d' : null)

    // La voix.
    j.rect(20, 128, j.L - 40, 96, '#0006', 16)
    if (this.pub > 0) {
      j.texte('PUB : des glaces !', j.L / 2, 176, 26, '#ff9ecb')
    } else {
      if (this.lettres < 1) j.texte(this.etat ? '…' : 'Pas de signal', j.L / 2, 176, 17, '#ffffff88')
      const mots = PHRASES[this.phrase % PHRASES.length].slice(0, Math.floor(this.lettres)).split(' ')
      const lignes = ['']
      for (const m of mots) {
        if ((lignes[lignes.length - 1] + ' ' + m).length > 25) lignes.push(m)
        else lignes[lignes.length - 1] = (lignes[lignes.length - 1] + ' ' + m).trim()
      }
      lignes.forEach((l, i) => j.texte(l, j.L / 2, 176 + (i - (lignes.length - 1) / 2) * 26, 19, '#fff'))
    }

    // L'onde : propre quand on est dessus, brouillée sinon.
    let avant = null
    for (let x = 0; x <= j.L; x += 9) {
      const propre = Math.sin(x * 0.05 + this.vagues * 7) * 20
      const bruit = this.etat ? 0 : j.hasard(-24, 24)
      const y = cy - 62 + propre * (this.etat === 2 ? 1.3 : 0.9) + bruit
      if (avant !== null) j.ligne(x - 9, avant, x, y, this.etat === 2 ? '#ffd23f' : this.etat ? j.accent : '#ff4d6d', 3)
      avant = y
    }

    // Le cadran.
    const z = this.zone
    j.rect(10, cy, j.L - 20, 74, '#0007', 18)
    j.rect(z.x - z.large, cy + 8, z.large * 2, 58, this.etat ? '#19f5c155' : '#ffffff22', 12)
    j.rect(z.x - z.large * 0.35, cy + 8, z.large * 0.7, 58, '#ffd23f66', 8)
    for (let x = 24; x < j.L - 14; x += 24) j.ligne(x, cy + 58, x, cy + 66, '#fff6', 2)
    j.ligne(this.aiguille, cy - 4, this.aiguille, cy + 78, '#fff', 5)
    j.rond(this.aiguille, cy + 82, 9, '#fff')

    // Les trois cabines.
    const l = j.L / 3
    for (let i = 0; i < 3; i++) {
      const c = this.cabines[i]
      const rouge = c > 0 && Math.sin(j.t * 18) > -0.3
      j.rect(i * l + 8, j.H - 108, l - 16, 88, rouge ? '#ff4d6d' : '#0007', 16)
      j.texte(c > 0 ? 'STOP !' : 'Cabine ' + 'ABC'[i], i * l + l / 2, j.H - 72, c > 0 ? 22 : 15, '#fff')
      if (c > 0) j.barre(i * l + 20, j.H - 46, l - 40, 8, c / 3.4, '#fff')
    }
  },
}
