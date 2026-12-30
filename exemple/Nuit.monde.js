// thème : Sombre
// Le dernier client : un chauffeur de nuit, une passagère qui oublie quelque chose, une voiture noire.
const monde = {
  titre: 'Le dernier client',
  accroche: 'Tu conduis la nuit. Ce soir, quelqu’un a laissé quelque chose sur ta banquette.',
  intro: ['1 h 40. Il pleut depuis que t’as pris ton service.', { qui: 'nadia', dit: 'Central à toutes les voitures. Il me reste une course, et après je vous laisse tranquilles.' }, { qui: 'moi', dit: 'Vas-y, je prends.' }],
  ambiance: { heure: 'nuit', meteo: 'pluie', musique: 'lente' },
  ville: {
    taille: 6,
    quartiers: [{ nom: 'Le Centre', type: 'centre' }, { nom: 'Saint-Elme', type: 'vieux' }, { nom: 'Les Docks', type: 'industrie' }, { nom: 'Rue des Forges', type: 'neon' }, { nom: 'Les Peupliers', type: 'residence' }],
    enseignes: ['Hôtel Méridien 9', 'Le Comptoir', 'Pharmacie', 'Laverie 24h', 'Tabac', 'Billard', 'Chez Farid', 'Ciné Lux'],
  },
  heros: { nom: 'Toi', habit: '#20242e', cheveux: '#1b1512' },
  voiture: { modele: 'berline', couleur: '#161d29' },
  personnages: {
    nadia: { nom: 'Nadia, au central', coiffure: 'boucle', peau: '#a8714f', cheveux: '#1d1412', habit: '#33424a', casque: true },
    salome: { nom: 'Salomé', coiffure: 'long', peau: '#e6bd9c', cheveux: '#3a241a', habit: '#6b2530', humeur: 'mefiant' },
    idriss: { nom: 'Idriss', coiffure: 'rase', peau: '#6b4330', habit: '#2f3f3a', barbe: true, cheveux: '#17110f' },
    vauclair: { nom: 'Vauclair', coiffure: 'court', peau: '#e2c0a4', cheveux: '#8d8781', habit: '#15171d', lunettes: true },
  },
  lieux: {
    depot: { nom: 'Taxis Forges', quartier: 3 },
    clinique: { nom: 'Clinique Elme', quartier: 1 },
    hotel: { nom: 'Méridien 9', quartier: 0 },
    garage: { nom: 'Garage Idriss', quartier: 3, type: 'garage' },
    quai: { nom: 'Quai 12', quartier: 2 },
    immeuble: { nom: 'Les Peupliers', quartier: 4 },
  },
  courses: [
    [{ dit: 'Un client fatigué te donne une adresse et ferme les yeux.' }],
    [{ dit: '« Vous travaillez toutes les nuits, vous ? » Il n’attend pas vraiment la réponse.' }],
    [{ dit: 'Elle regarde la pluie sur la vitre. « Prenez votre temps, je suis en avance pour une fois. »' }],
  ],
  missions: [
    { id: 'course', nom: 'La dernière course', donneur: 'salome', lieu: 'clinique', gain: 45, etapes: [
      { type: 'parler', qui: 'salome', texte: [{ qui: 'salome', dit: 'Taxi ? Dites-moi que vous êtes libre.' }, { qui: 'moi', dit: 'Montez. Vous allez où ?' }, { qui: 'salome', dit: 'Au Méridien 9. Et si une voiture noire vous colle, vous ne vous arrêtez pas.', humeur: 'peur' }] },
      { type: 'monter', qui: 'salome' },
      { type: 'aller', lieu: 'hotel', dire: [{ qui: 'salome', dit: 'Vous faites ça depuis longtemps ?' }, { qui: 'moi', dit: 'Assez pour savoir quand quelqu’un regarde trop le rétro.' }, { qui: 'salome', dit: 'J’ai travaillé onze ans dans cette clinique. Onze ans, et je sors par la porte des livraisons.' }] },
      { type: 'descendre', texte: [{ qui: 'salome', dit: 'Gardez la monnaie. Et si on vous demande, j’étais seule.' }, 'Elle entre dans l’hôtel sans se retourner. Sur la banquette, il y a une enveloppe.'] },
    ] },
    { id: 'filature', nom: 'La voiture noire', si: 'course', lieu: 'hotel', gain: 0, etapes: [
      { type: 'parler', qui: 'nadia', tel: true, texte: [{ qui: 'nadia', dit: 'Quelqu’un vient d’appeler le central. Il voulait ton numéro de plaque.' }, { qui: 'moi', dit: 'Et t’as dit quoi ?' }, { qui: 'nadia', dit: 'Que j’avais quarante voitures et une mauvaise mémoire. Fais attention.', humeur: 'mefiant' }] },
      { type: 'semer', duree: 40, dire: [{ qui: 'moi', dit: 'Des phares. Les mêmes depuis trois rues.' }] },
      { type: 'aller', lieu: 'garage' },
      { type: 'parler', qui: 'idriss', lieu: 'garage', texte: [{ qui: 'idriss', dit: 'T’as conduit comme un sauvage. J’entends le moteur d’ici.' }, { qui: 'moi', dit: 'On m’a suivi. À cause de ça.' }, { qui: 'idriss', dit: 'Une enveloppe fermée. Et toi tu l’apportes chez moi. Merci, vraiment.', humeur: 'colere' }], choix: [
        { dire: 'L’ouvrir', donne: 'ouverte', suite: ['Des analyses, des noms, et le même tampon : « résultat normal ». Les dates ne collent pas avec les décès.', { qui: 'idriss', dit: 'Ma tante est passée par cette clinique.', humeur: 'triste' }] },
        { dire: 'La laisser fermée', donne: 'fermee', suite: [{ qui: 'idriss', dit: 'Bon. Au moins, si on te demande, t’auras pas à mentir.' }] },
      ] },
    ] },
    { id: 'inverse', nom: 'À ton tour', si: 'filature', lieu: 'clinique', gain: 0, etapes: [
      { type: 'parler', qui: 'nadia', tel: true, texte: [{ qui: 'nadia', dit: 'Ta voiture noire sort du parking de la clinique. Je dis ça, je dis rien.' }, { qui: 'moi', dit: 'Je la suis de loin. Pas un mot à la radio.' }] },
      { type: 'suivre', lieu: 'quai', dire: [{ qui: 'moi', dit: 'Garde tes distances. Un taxi, personne ne le regarde.' }] },
      { type: 'parler', qui: 'nadia', tel: true, texte: [{ qui: 'moi', dit: 'Quai 12. Il coupe le moteur et il attend.' }, { qui: 'nadia', dit: 'Alors c’est toi qu’il attend.', humeur: 'peur' }] },
    ] },
    { id: 'offre', nom: 'L’offre', si: 'inverse', donneur: 'vauclair', lieu: 'quai', gain: 0, etapes: [
      { type: 'parler', qui: 'vauclair', texte: [{ qui: 'vauclair', dit: 'Vous conduisez bien. Mon chauffeur est vexé.', humeur: 'sourire' }, { qui: 'moi', dit: 'Vous voulez quoi ?' }, { qui: 'vauclair', dit: 'Une enveloppe qui appartient à ma clinique. Neuf cents euros, et vous finissez votre nuit.' }], choix: [
        { dire: 'Lui donner', donne: 'vendu', suite: [{ qui: 'vauclair', dit: 'Vous voyez, c’était simple.' }, 'Il compte les billets devant toi, comme on paie une course.'] },
        { dire: 'Lui parler des dates', si: 'ouverte', donne: 'refus', suite: [{ qui: 'moi', dit: 'Le 4 mars, vous signez « normal ». Le 6, le patient est mort.' }, { qui: 'vauclair', dit: 'Vous devriez rouler doucement, ce soir. La route glisse.', humeur: 'colere' }] },
        { dire: 'Dire que tu n’as rien trouvé', donne: 'refus', suite: [{ qui: 'vauclair', dit: 'Alors vous ne verrez pas d’inconvénient à ce qu’on vous raccompagne.', humeur: 'mefiant' }] },
      ] },
    ] },
    { id: 'salome2', nom: 'Peupliers, bâtiment C', si: ['offre', 'refus'], donneur: 'salome', lieu: 'immeuble', gain: 60, etapes: [
      { type: 'parler', qui: 'salome', texte: [{ qui: 'salome', dit: 'Je l’ai oubliée exprès. Fouillée à l’hôtel, je perdais tout. Dans un taxi, personne ne cherche.' }, { qui: 'moi', dit: 'Vous auriez pu me prévenir.' }, { qui: 'salome', dit: 'Vous auriez refusé.', humeur: 'triste' }] },
      { type: 'trouver', lieu: 'immeuble', objet: 'les pages cachées', nb: 3 },
      { type: 'monter', qui: 'salome' },
      { type: 'aller', lieu: 'depot', temps: 150, dire: [{ qui: 'salome', dit: 'Une journaliste prend le premier train. Il faut que ça parte avec elle.' }, { qui: 'nadia', dit: 'Central. Ta voiture noire vient de passer rue des Forges. Dépêche-toi.' }] },
      { type: 'parler', qui: 'salome', texte: [{ qui: 'salome', dit: 'C’est ici. Vous pouvez encore dire que vous ne saviez rien.' }], choix: [
        { dire: 'Témoigner avec elle', donne: 'temoin', suite: [{ qui: 'moi', dit: 'J’ai l’heure, le trajet, la plaque. Autant que ça serve.' }] },
        { dire: 'La laisser y aller seule', donne: 'seule', suite: [{ qui: 'salome', dit: 'Je comprends. Merci pour la route.' }] },
      ] },
      { type: 'descendre' },
    ] },
  ],
  fins: [
    { si: 'temoin', titre: 'Course sans compteur', texte: 'L’article sort un jeudi. Ton nom est dedans, en petit. Le central reçoit des appels pour toi, et pour une fois ce sont de vrais clients.' },
    { si: 'seule', titre: 'Elle avait raison', texte: 'Tu lis l’affaire dans un journal oublié sur la banquette. Il manque un témoin, écrivent-ils. Tu replies la page.' },
    { si: 'vendu', bonne: false, titre: 'Neuf cents euros', texte: 'Tu paies ton loyer en avance. Deux semaines plus tard, un avis de recherche avec le visage de Salomé est collé au dépôt.' },
  ],
}
