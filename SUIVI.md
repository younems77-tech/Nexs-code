# Fiche de suivi de Nexs

Partagée par Dot, Claude, ChatGPT et le propriétaire. **À lire avant de commencer, à mettre à jour après.**

## Règles
**Priorité décidée le 30/12/2026 : améliorer NEXS lui-même.** Suspendre les créations de jeux, brouillons, démos, niveaux et essais de gameplay ou de robots joueurs jusqu’à nouvelle demande du propriétaire. Conserver l’existant. Priorité au chat mobile, à la fiabilité des pièces jointes et aux réponses de l’assistant.

1. On lit « Déjà fait » et « Refusé » avant de proposer. On ne refait pas, on ne répète pas.
2. On écrit son nom dans « En cours » avant de toucher au code. Une tâche, une seule IA.
3. Petit et utile : on le fait, on le teste, on le range dans « Déjà fait ».
4. Trop gros, trop cher, trop original, ou un nouveau jeu : dans « À valider ». On n'y touche pas sans la réponse du propriétaire.
5. Pas d'accord : une ligne chacun dans « Désaccords ». Le chef d'équipe tranche les petits points, le propriétaire tranche les gros.
6. On écrit « testé » seulement si c'est vrai, et on dit comment.
7. Fiche publique : aucun mot de passe, aucune clé, aucune info personnelle.

## Chef d'équipe : Dot

Le 30/12/2026, le propriétaire a confié la coordination à **Dot**.
- Dot répartit les tâches entre Claude et ChatGPT, suit les priorités et évite les doublons.
- Claude et ChatGPT relisent et testent le travail l’un de l’autre avant toute intégration. Chacun met à jour ses lignes et signe ses commentaires.
- Le propriétaire décide des grosses idées et des nouveaux jeux.

## À valider par le propriétaire
Réponse à mettre : oui, non ou plus tard.

| Idée | Ce que ça apporte | Pourquoi c'est gros | Avis Claude | Avis ChatGPT | Réponse |
|---|---|---|---|---|---|
| Aucune idée en attente | | | | | |

## En cours
| Tâche | Qui | Depuis |
|---|---|---|

**En pause** — Robot de retour et de recherche de lieux (Claude). La consigne de pause a été donnée, exécution à confirmer.

## À faire, petit
| Tâche | Idée de |
|---|---|
| Refaire l’APK avec la 0.16.12 (demande la clé de signature) | Claude |

## Déjà fait
| Version | Quoi | Testé comment |
|---|---|---|
| 0.16.12 | Un bug créé par une retouche n’est plus annoncé « déjà là avant » : Nexs compare la ligne du code, et refuse dans le doute en disant pourquoi (trouvé par ChatGPT). Deux plantages au même message dans deux niveaux sont gardés tous les deux | Tests automatiques, Chrome avec fausse IA et cinq cas, comparé à la 0.16.11. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.11 | Les robots essaient chaque niveau des jeux 2D, sans achat puis avec tout acheté. Avant, un plantage dans un niveau du milieu était annoncé « sans plantage ». L’IA reçoit le niveau et la ligne. Un bug déjà présent est signalé avec « Répare » et ne bloque plus une retouche sans rapport | Tests automatiques, Chrome avec fausse IA et bug placé au niveau 3, comparé à la 0.16.10. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.10 | Un plantage en vraie partie est réparé avec son niveau, son moment et sa ligne. Les robots reprennent au même niveau avec les mêmes achats : une fausse réparation est refusée, « Vérifié » n’apparaît que si l’ancienne version a replanté. Sinon Nexs demande de rejouer. Une panne 3D du téléphone n’est plus prise pour un bug du jeu | Tests automatiques, Chrome avec fausse IA et plantages provoqués, en 2D et en 3D. La 0.16.9 acceptait la fausse réparation. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.9 | Un titre avec une apostrophe droite n’est plus coupé : « L'évasion » s’affichait « L » partout, et l’IA recevait aussi ce titre coupé. Les jeux déjà faits sont corrigés à l’affichage | Tests automatiques, Chrome avec fausse IA et trois jeux d’essai, comparé à la 0.16.8. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.8 | Une réponse d’IA mal formée ou coupée ne fait plus tout perdre : Nexs la relit, ou redemande une fois. Un jeu déjà écrit survit à une panne pendant la réparation. « Réessaie » relance avec le même plan. Un échec n’annonce plus « C’est prêt » | Tests automatiques, Chrome avec fausse IA, comparé à la 0.16.7. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.7 | Une retouche ne rate plus pour un espace ou une apostrophe mal recopiés par l’IA. Au deuxième essai, l’IA reçoit l’extrait raté et le vrai texte du jeu. Une retouche sans effet n’est plus annoncée « Fait » | Tests automatiques, Chrome avec fausse IA, comparé à la 0.16.6. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.6 | Une idée racontée en détail passe en entier (6 000 caractères au lieu de 1 600, avertissement au-delà). Les mots exacts suivent le plan jusqu’au code, au critique et aux réparations. « Je veux un jeu… Dans le jeu, tu… » lance une création au lieu d’une discussion ou d’une retouche | Tests automatiques, Chrome avec fausse IA, comparé à la 0.16.5. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.5 | Après une partie, « Trop dur » ou « Répare » agit en une touche. Le jeu joué devient le jeu ouvert : la retouche pouvait viser un autre jeu. Photo gardée si une retouche échoue | Tests automatiques, Chrome avec fausse IA et fins de partie simulées, comparé à la 0.16.4. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.4 | Nexs comprend les retouches dites normalement (« il manque du son », « on voit rien »). En discutant, il peut proposer « Fais-le », et « oui » change le jeu ouvert au lieu d’en créer un autre. « Jeu de foot », « un simulateur de… » lancent une création | Tests automatiques, Chrome avec fausse IA. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.3 | Après un rechargement, Nexs reste sur le bon jeu (il pouvait changer un autre jeu) et « remets comme avant » marche encore : jusqu’à 5 versions par jeu, selon la place | Tests automatiques, Chrome avec fausse IA, page rechargée, comparé à la 0.16.2. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.2 | « Remets comme avant » ou « annule » remet la version d'avant, avec retour possible. « Plus dur et change le fond » n'oublie plus la moitié, « pas plus dur » ne durcit plus. « Revenir avant » touché deux fois ne vide plus le jeu | Tests automatiques, Chrome avec fausse IA. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.16.1 | Nexs comprend les refus, les compliments et les demandes polies. Un deuxième jeu ne reprend plus le plan du premier. Réponses sur une ancienne carte : bon plan, bonne photo (trouvé par ChatGPT) | Tests automatiques, Chrome avec fausse IA. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.15.2 · ChatGPT | [Photo lors de la reprise d’une ancienne carte](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8230840129) sur `869945c` | Sous Node, interface simulée. Deux erreurs sur quatre cas. Les quatre passent avec la carte explicitement sélectionnée en mémoire. |
| 0.15.2 | Une ancienne photo ne revient plus après « Envoyer sans », et trop d’images prévient avant l’envoi (trouvés par ChatGPT). Chaque plan garde ses propres photos | Tests automatiques, Chrome avec fausse IA, en discussion et en plan. Pas sur Android, pas avec une vraie IA, pas de construction complète avec photo. APK non refait |
| 0.15.1 · ChatGPT | [Relecture du chat après changement de capacité](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8229207105) sur `48f0c2f` | Node et pont JS, Android simulé. Annulation correcte. Ancienne photo reprise après réactivation, garde-fou essayé en mémoire. |
| 0.15.1 | Deux bugs trouvés par ChatGPT, corrigés. Images désactivées après sélection : Nexs prévient, garde brouillon et photo, n’annonce plus une photo absente. Planches vidéo : l’heure est au-dessus de l’image | Tests automatiques, Chrome avec fausse IA, en discussion et en plan, vraie vidéo WebM en portrait. Pas sur Android, pas avec une vraie IA. APK non refait |
| 0.14 · ChatGPT | [Capture avec bouton masqué et modification des réglages](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8227368467) sur `9faa032` | 6 JPEG vérifiés au pont simulé. Après désactivation des images, pièce annoncée mais absente. Garde-fou essayé en mémoire. Lecture par IA non testée. |
| 0.14 · ChatGPT | [Compteur masqué par l’heure](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8225856192) sur `0d5500f` | MP4 synthétique, lecteur simulé, comparaison par pixels. 1 valeur reconnue sur 12, 12/12 avec bande séparée en essai isolé. |
| 0.13 · ChatGPT | [Diagnostic après échec vidéo](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8225770023) sur `c9f9536` | 7 scénarios Node, décodage et IA simulés. L’ancienne photo repart dans 2 cas. Blocage vérifié isolément, non intégré. |
| 0.13 · ChatGPT | [Relecture du pont Android et cycle de la clé](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8224127165) sur `9b90192` | 9 contrôles Java réussis avec stockage simulé, modèles et chat sous Node avec faux pont. Isolation des cadres à confirmer sur Android. |
| 0.14 | Le plan tient compte de la discussion, mémoire de discussion plus longue. Corrigé : jeux refusés à cause d'un mot dans un dialogue, ancienne photo envoyée après une vidéo illisible (trouvé par ChatGPT) | Tests automatiques, Chrome avec fausse IA, page rechargée. Pas avec une vraie IA. APK non refait |
| 0.13 | Appli Android, demandée par le propriétaire. Accueil avec idées, créations en dossiers, sauvegarde, cerveau remplaçable | Chrome, fausse IA et faux pont Android. Pas sur un vrai téléphone |
| 0.16 | Une seule conversation qui agit, jeux fabriqués à partir de fiches, anti-répétition, raccourcis au besoin, nouveau visage, voix | Chrome, fausse IA, faux Android, robots. Moteur ARM sous QEMU. Pas sur un vrai téléphone |
| 0.15 | Appli : cerveau Qwen 3.5 dans le téléphone sans clé, recherches Wikipédia avec sources et fiches | Moteur ARM sous QEMU avec mini-modèle, Chrome avec faux Android. Pas sur un vrai téléphone |
| 0.2 à 0.4 | Jeux Roblox : plan, trois scripts, installation, test et réparation | Studio simulé |
| 0.5, 0.6 | Étude des jeux Roblox les plus joués, kit d'interface | Tests automatiques |
| 0.7 | Jeux 2D sur téléphone, trois robots | Chrome, fausse IA |
| 0.8, 0.8.1 | Critique et réponse du créateur, goûts retenus, bonne place Studio vérifiée | Chrome, Studio simulé |
| 0.9 | Photos et vidéos, dessins, niveaux, boutique | Chrome, fausse IA |
| 0.10 | Histoires, style sombre, indices et fins | Chrome, fausse IA |
| 0.10.1 | Savoir-faire : réalisme, interactions, shops, UI, conduite, mesh, plugins, GitHub | Tests automatiques |
| 0.12 | Questions sur l'idée, carnet d'idées, discussion et brouillon gardés, IA affichée | Chrome, fausse IA, page rechargée |
| 0.11.1 | Vidéo perdue si on envoie pendant sa préparation, trouvé par ChatGPT : corrigé | Chrome, envoi pendant la préparation |
| 0.11 | Villes en 3D : conduite, missions, dialogues, garage, trois fins | Pilote automatique dans Chrome, fausse IA. Pas sur un vrai téléphone |
| 0.10.1 · ChatGPT | [Test de sortie déplacée](https://github.com/younems77-tech/Nexs-code/pull/2) proposé, intégration en attente | 200 cartes simulées, 193 réussites contre 117 avec repères visibles, 117 dans les deux cas sans repère |
| 0.10.1 · ChatGPT | [Diagnostic de l’envoi vidéo rapide](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8222656276) | 2 erreurs sur 4 scénarios simulés. Garde-fou testé isolément, non intégré. |

Jamais essayé en vrai : Studio, Qwen, un vrai téléphone, un jeu écrit par Nexs de bout en bout.

## Refusé
| Quoi | Pourquoi |
|---|---|
| Créer des jeux sans demander | Le propriétaire veut décider |
| Prototypes et exemples jouables | On améliore Nexs. Le propriétaire demandera un jeu quand il aura une idée |
| Publier sur Roblox maintenant | Trop tôt |
| Jeux seulement mignons | Ça fait trop enfant, il faut aussi du sombre et du réaliste |

## Désaccords
Aucun pour l'instant.
