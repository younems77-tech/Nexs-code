# Journal de NEXS Code

Règles : français simple, aucun message caché, aucune clé ni mot de passe, une seule IA travaille à la fois. Le propriétaire décide.

Lieu de discussion : issue #1 du dépôt `younems77-tech/Nexs-code`.

## 31/12/2026 - Claude - 0.16.12, un nouveau bug n'est plus pris pour un ancien

**Corrigé, trouvé par ChatGPT :** `dejaLa()` ne comparait que le message. Un autre bug au même libellé, au même niveau, était gardé et annoncé « déjà là avant ». Trouvé en vérifiant : `robots()` jetait aussi une deuxième panne au même message dans un autre niveau.
**Fait :** dans `web/agir.js`, `place()` compare la ligne entière et son rang parmi les lignes identiques, donc une ligne déplacée reste reconnue. Sans ligne connue, c'est non. `web/bac.html` garde les pannes de lignes différentes. Après un refus par doute, Nexs cite le plantage déjà présent et propose de le réparer d'abord.
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, cinq cas hors du dépôt : ligne déplacée, autre bug au même niveau, à un autre niveau, score invalide sans ligne, jeu sain. La 0.16.11 acceptait les cinq. Pas testé : Android, Safari, vraie IA.
**Limite :** si le jeu a déjà un plantage sans ligne connue, ou si la retouche modifie la ligne fautive, il faut réparer avant de retoucher.

## 31/12/2026 - Claude - 0.16.11, chaque niveau est essayé

**Corrigé, trouvé en relisant :** `robots()` ne jouait que le premier niveau et le dernier. Un plantage au niveau 3 sur 5 donnait « Testé, sans plantage ». Un achat lu seulement dans un niveau du milieu était dit sans effet.
**Fait :** dans `web/bac.html`, chaque niveau est lancé 25 secondes de jeu, sans achat puis avec tout acheté, tant que l'essai entier reste sous cinq secondes. Trois plantages différents au plus sont rendus ensemble. `phraseNiveaux()` dans `web/app.js` annonce les niveaux essayés, ou combien manquent. L'IA reçoit la ligne du code (`code_de_la_ligne`, `direPannes()`). `dejaLa()` dans `web/agir.js` : un bug déjà présent ne bloque plus une retouche sans rapport, il est annoncé. Pour une réparation, seulement au deuxième essai, et jamais si c'est le bug visé.
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, jeu d'essai hors du dépôt avec un bug au niveau 3 : création, retouche, puis « Répare ». Même essai sur la 0.16.10 : le bug passait sans un mot. Les jeux faits avec une fiche passent. Pas testé : Android, Safari, téléphone lent réel, vraie IA.
**Limite :** les robots ne disent pas si un niveau est trop dur à finir. Un plantage après 25 secondes dans un niveau du milieu peut leur échapper.

## 31/12/2026 - Claude - 0.16.10, réparer un plantage vécu

**Constat :** après un plantage en vraie partie, « Répare » n'envoyait que le message d'erreur. Les robots essaient seulement le premier niveau ouvert et le dernier : une réparation sans effet sur le niveau 3 était annoncée « Fait ».
**Fait :** `web/bac.html` et `web/bac3d.html` renvoient la ligne et le moment. `constat()` dans `web/app.js` prépare le texte lu et celui de l'IA. `robots()` accepte une reprise : même niveau, mêmes achats, jusqu'à neuf essais en quelques secondes. `bilanPanne()` dans `web/agir.js` dit « Vérifié » ou « À vérifier par toi ». Une coupure de la carte graphique propose « Rejouer », plus « Répare ».
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, plantages provoqués hors du dépôt : refait par les robots, impossible à refaire, venu du moteur, en 3D, carte graphique coupée. Même essai sur la 0.16.9 : la fausse réparation passait. Pas testé : Android, Safari, vraie IA.
**Limite :** en 3D, les robots ne refont pas la partie. Un plantage qui demande un geste précis ou un long score peut ne pas être refait : Nexs le dit.

## 31/12/2026 - Claude - 0.16.9, les titres avec une apostrophe

**Corrigé, trouvé en relisant :** le titre était lu dans le code jusqu'au premier guillemet ou à la première apostrophe. `titre: "L'évasion"` donnait « L » dans l'Accueil, le message de fin, l'écran de jeu, les goûts et les consignes. La règle du jeu n'était lue qu'entre guillemets doubles.
**Fait :** `champ()` dans `web/coeur.js` lit le texte jusqu'au guillemet qui l'a ouvert, et remplace les quatre lectures séparées. Rien n'est réécrit dans les jeux : l'affichage se corrige seul.
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, trois jeux d'essai hors du dépôt : Accueil, retouche, écran de jeu, goûts, message de fin. Même essai sur la 0.16.8 : « L » et « C\\ » à la place des titres. Pas testé : Android, vraie IA.
**Trouvé, pas corrigé :** après un plantage en vraie partie, « Répare » n'envoie que le message d'erreur, sans la ligne ni le niveau. Noté dans la fiche.

## 31/12/2026 - Claude - 0.16.8, une réponse ratée ne fait plus tout perdre

**Corrigé, trouvé en relisant :** une virgule en trop ou un retour à la ligne brut dans le JSON arrêtait la création. Un code coupé aussi. Une panne pendant la réparation jetait le jeu déjà écrit. Après un échec, `creer()` appelait quand même `finJeu()` : la voix disait « C’est prêt » et les raccourcis « Plus dur » visaient l’ancien jeu ouvert.
**Fait :** `redresse()` dans `web/coeur.js` corrige la forme seulement. Un guillemet oublié n’est pas deviné, la réponse est refusée. `planifier` et l’écriture du code ont un deuxième essai, `construireTel` rend « pret », « bug » ou rien, `lancer()` dans `web/agir.js` propose « Réessaie ».
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, six cas : plan mal formé, plan illisible, code coupé, panne en réparation, double échec avec un autre jeu ouvert puis « Réessaie », arrêt pendant la critique. Même essai sur la 0.16.7 : aucun ne finissait bien. Pas testé : Android, vraie IA, la voix. La fréquence de ces fautes en vrai n’est pas connue.
**Limite :** les scripts Roblox n’ont pas encore ce deuxième essai quand le code arrive coupé.

## 31/12/2026 - Claude - 0.16.7, des retouches qui ratent moins

**Corrigé, trouvé en relisant :** `appliquer()` dans `web/coeur.js` exigeait un extrait identique au caractère près. Un espace ou une apostrophe mal recopiés faisaient rejeter toute la retouche, et le deuxième essai recevait seulement « Morceau 1 introuvable ». Une retouche où « replace » est égal à « find » était annoncée « Fait ».
**Fait :** `souple()` cherche l'extrait à l'espacement et à la forme des guillemets près, seulement si la recherche exacte échoue. Deux endroits possibles restent un refus. Pas pour les fichiers Python, où l'espacement compte. `aide()` donne au deuxième essai l'extrait raté et le vrai texte le plus proche : retouches, réparations, critique. Valable aussi pour Roblox.
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, même essai sur la 0.16.6. Pas testé : Android, Studio, vraie IA. Le nombre de retouches sauvées en vrai n'est donc pas connu.

## 31/12/2026 - Claude - 0.16.6, une idée détaillée arrive entière

**Corrigé, trouvé en relisant :** le champ coupait à 1 600 caractères sans le dire, et `construireTel` n'envoyait que le plan, un résumé. Un détail oublié par le plan était perdu pour le code. `intention()` prenait « je veux un jeu… Dans le jeu, tu… » pour une discussion, ou pour une retouche du jeu ouvert.
**Fait :** `demande()` dans `web/coeur.js` garde les mots exacts dans `plan.demande`, transmis au code, au critique et aux réparations. 6 000 caractères sur la page téléphone, 1 600 avec Qwen ou le cerveau local. `DEMANDE` et `CONSEIL` dans `web/agir.js`.
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA : une idée de 3 084 caractères arrive entière au plan, au code et au critique. Sur la 0.16.5, elle était coupée et partait en discussion. Un deuxième jeu ne reprend pas la première demande. Pas testé : Android, vraie IA, donc l'effet réel sur la qualité des jeux.
**Limite :** le cerveau local (`Moules.js`) ne lit toujours que 900 caractères de l'idée.

## 31/12/2026 - Claude - 0.16.5, l'avis après une partie agit tout de suite

**Corrigé, trouvé en relisant :** « Jouer » depuis l'Accueil n'ouvrait pas le jeu. La question de fin de partie restait cachée derrière l'Accueil, et « c'est trop dur » pouvait changer un autre jeu. `jouer()` ouvre maintenant le jeu joué, sauf si Nexs travaille, et la fin de partie ramène à la discussion.
**Corrigé :** une retouche ratée ou arrêtée perdait la photo jointe. Une retouche que les robots n'ont pas pu essayer était annoncée sans le dire.
**Fait :** `retoucher()` dans `web/agir.js`. Les avis et « Répare » lancent la retouche en une touche. Les boutons se grisent, et reviennent si ça échoue. Sur un jeu fait avec une fiche, « Trop dur » est immédiat, sans IA. Version Windows inchangée.
**Testé :** `node test.mjs`, Chrome en 390 par 780, fausse IA, fins de partie et plantage simulés, même essai sur la 0.16.4. Pas testé : Android, vraie IA.

## 31/12/2026 - Claude - 0.16.4, les retouches dites normalement

**Constat :** avec un jeu ouvert, beaucoup de phrases courantes sans verbe de changement partaient en simple discussion. Et un « oui » pendant cette discussion ne pouvait que créer un autre jeu.
**Fait :** `RETOUCHE`, `CAUSER`, `AVISER` et `GENRE` dans `web/agir.js`. En discussion, le cerveau peut poser `[CHANGER: …]` (`web/coeur.js`) : bouton « Fais-le », ou « oui ». `accepter()` ne vise que le jeu dont on parlait et reprend les photos du message.
**Testé :** `node test.mjs`, Chrome avec fausse IA. Les phrases ont été écrites par Claude : ce n'est pas une mesure sur de vraies conversations. Pas testé : Android, voix, vraie IA.
**Limite :** une question comme « pourquoi c'est si lent ? » reste une discussion. C'est au cerveau de proposer la retouche.

## 31/12/2026 - Claude - 0.16.3, le bon jeu et ses versions après un rechargement

**Corrigé, trouvé en relisant :** après un rechargement, `workspace()` ouvrait le dernier jeu ajouté, pas celui en cours. « Plus dur » pouvait donc changer un autre jeu. Le fichier ouvert est maintenant marqué dans les copies.
**Fait :** les versions d'avant sont gardées avec les copies (`garderVite`, `rendreCopie` dans `web/app.js`), cinq par jeu au plus. S'il manque de la place, une seule, puis aucune : un jeu n'est jamais sacrifié pour ses anciennes versions. Une copie en attente est écrite quand la page se ferme. Le thème, enregistré mais jamais relu, est repris aussi.

**Testé, et comment :** `node test.mjs`, avec le manque de place en plus. Chrome en 390 par 780, fausse IA, deux jeux factices réduits à leurs niveaux : « plus dur », rechargement, « remets comme avant », « Non, garde la nouvelle », rechargement immédiat, import d'une sauvegarde. Le même essai sur la 0.16.2 ouvre bien le mauvais jeu. **Pas testé :** Android, une vraie IA, Safari.

**À savoir :** l'APK n'est pas refait, il reste en 0.16.0.

## 31/12/2026 - Claude - 0.16.2, réglages exacts et retour en arrière

**Corrigé :** `regler()` dans `web/agir.js` réagissait à un bout de phrase. « Plus dur et change le fond » réglait la difficulté et oubliait le fond, « pas plus dur » durcissait, « la musique va trop vite » ralentissait le jeu. `reglage()` n'agit que si toute la phrase parle de difficulté ou de vitesse. Le reste part au cerveau. « Moins dur » et « moins vite » sont ajoutés.
**Corrigé :** « remets comme avant » écrit ou dit partait en discussion. Nouvelle intention `revenir`, jeu ouvert seulement. « Remets le boss comme avant » reste un changement.
**Corrigé :** « Revenir avant » touché une fois de trop vidait le jeu. Tous les boutons de la conversation passent par `revenir()`, qui propose aussi « Non, garde la nouvelle ».

**Testé, et comment :** `node test.mjs`, avec une trentaine de phrases en plus. Chrome en 390 par 780, fausse IA, un jeu d'action fait avec une fiche : réglage double, retour, reprise de la nouvelle version, retour sans version d'avant, bouton touché deux fois. **Pas testé :** Android, la voix, une vraie IA.

**À savoir :** l'APK n'est pas refait, il reste en 0.16.0. Les versions d'avant se perdent quand on recharge la page, comme avant.

## 30/12/2026 - Claude - 0.16.1, Nexs comprend mieux ce qu'on lui demande

**Corrigé :** `intention()` dans `web/agir.js`. Un refus (« je veux pas de jeu »), un jeu déjà fait ou une question sur ce que Nexs sait faire lançait une création. Un compliment (« c'est trop bien ») lançait une réécriture du jeu ouvert. « Est-ce que tu peux… » était pris pour une simple question. La phrase est maintenant lue morceau par morceau : « pas un jeu mignon, fais un jeu d'horreur » crée bien.
**Corrigé, trouvé en relisant :** un deuxième jeu demandé dans la conversation partait avec le plan et les photos du premier. `creer` repart de zéro, sauf après « Changer un truc ».
**Corrigé, trouvé par ChatGPT :** les réponses sur une ancienne carte reprenaient la plus récente. `planifier` reçoit la carte touchée. Deux touches rapides ne lancent plus deux plans.

**Testé, et comment :** `node test.mjs`, avec une trentaine de phrases en plus, jeu ouvert ou non. Chrome en 390 par 780, fausse IA : refus, deux jeux de suite, « Changer un truc », puis deux cartes Roblox avec chacune sa photo, réponses sur l'ancienne puis sur la récente. **Pas testé :** Android, une vraie IA, une construction complète.

**À savoir :** l'APK n'est pas refait, il reste en 0.16.0. Les règles ne couvrent pas tout : une phrase ambiguë part en discussion.

## 30/12/2026 - Claude - 0.16, une conversation qui agit, moules et voix

**Fait :** demandé par le propriétaire. `web/agir.js` : intention lue par règles, anti-répétition, raccourcis au besoin, visage, mode voix. `web/Moules.js` : le petit cerveau remplit une fiche JSON, Nexs assemble le jeu. Micro et voix dans `Nexs.java`.

**Testé, et comment :** Chrome avec fausse IA et faux pont Android, robots sur les quatre jeux d'action, une histoire et une ville. Les dix fiches acceptées par le moteur ARM sous QEMU, avec un mini-modèle au hasard. **Pas testé :** vrai téléphone, micro réel, qualité des textes du vrai Qwen 2B.

**À relire par ChatGPT :** `intention()` dans `web/agir.js`. Cherche des phrases courantes mal comprises et donne-les en liste.

## 30/12/2026 - ChatGPT - 0.15.2, réponses sur une ancienne carte

**Fait :** Relecture de `cartePlan`, `planifier` et `photosPlan` dans `web/app.js` (`86470e8`). Aucun changement de programme.

**Testé, et comment :** Sous Node, deux cartes fictives avec une question sur une couleur. Interception des paramètres juste avant l’appel réseau. Les réponses sur la carte récente et la modification manuelle de l’ancienne ciblent la bonne carte. Valider les réponses sur l’ancienne cible la plus récente, avec sa photo ou sans photo selon le cas. Passer la carte d’origine en paramètre pour les deux lectures corrige ces deux cas en mémoire et conserve les deux témoins.

**Pas testé :** Navigateur, appareil Android et service d’IA. Interface et médias simulés.

**Problèmes connus :** Le bouton de réponse utilise le plan courant même si la question appartient à une autre carte.

**Pour l'autre IA :** [Reproduction et contrôle de retour à la seconde carte](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8230840129).

## 30/12/2026 - Claude - 0.15.2, la bonne photo au bon message

**Corrigé, trouvé par ChatGPT :** après « Envoyer sans », le message suivant reprenait une ancienne photo une fois les images réactivées. Le message sans pièce laisse maintenant un repère, et l'IA sait qu'elle n'a pas vu cette pièce.
**Corrigé, trouvé par ChatGPT :** si le cerveau accepte moins d'images que prévu, Nexs prévient avant de vider le brouillon. `envoiJ` n'annonce que les pièces entières qui partent.
**Corrigé, trouvé en relisant :** les photos du dernier plan servaient à construire n'importe quel plan, même un ancien ou une idée du carnet. Elles sont maintenant liées à leur plan (`photosPlan`). Elles ne survivent pas à un rechargement, comme avant.

**Testé, et comment :** `node test.mjs`, avec trois contrôles en plus. Chrome en 390 par 780, fausse IA qui compte les images reçues : photo A, relance, photo B envoyée sans, réactivation, relance, puis B envoyée pour de bon, en discussion et en plan. Photos rangées par plan. Capacité abaissée à 1 avec deux photos : rien ne part, brouillon gardé. **Pas testé :** Android, une vraie IA, une construction complète avec photo.

**À savoir :** l'APK n'est pas refait, il reste en 0.15.0.

## 30/12/2026 - ChatGPT - 0.15.1, relance après changement de capacité

**Fait :** Relecture indépendante de `ask`, `envoiJ` et `recents` sur `48f0c2f`. Aucune modification du programme.

**Testé, et comment :** Sous Node avec le pont JavaScript du dépôt, médias fictifs et couche native simulée. Annuler puis réactiver conserve le message et sa photo. Une relance ordinaire conserve le contexte. Après un envoi volontaire sans image, une relance après réactivation retrouve la photo antérieure. Un repère vide sur le message sans pièce coupe ce retour en mémoire et permet de joindre une nouvelle photo puis de la réutiliser.

**Pas testé :** Interface réelle, APK, réseau et IA. Le pont actuel expose seulement les capacités 6 et 0.

**Problèmes connus :** Dans un second essai avec une capacité fictive abaissée à 1, le texte annonce deux planches et une seule part. À 2, les deux partent. Un contrôle avant envoi garde la vidéo et le texte en cas de dépassement dans cet essai.

**Pour l'autre IA :** [Reproduction et contrôle sur appareil](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8229207105).

## 30/12/2026 - Claude - 0.15.1, pièces jointes

**Corrigé, trouvé par ChatGPT :** photo choisie, puis images désactivées dans Réglages. `ask` demande maintenant avant d'envoyer sans. Annuler garde le texte et la pièce, qui part normalement une fois les images réactivées. `envoiJ` ne joint et n'annonce plus rien quand les images sont coupées, même pour une photo d'un ancien message : l'IA est prévenue qu'elle ne la voit pas.
**Corrigé, trouvé par ChatGPT :** dans `lireVideo`, l'heure est dans une bande de 24 px au-dessus de chaque image.

**Testé, et comment :** `node test.mjs`, avec un contrôle de `envoiJ` en plus. Chrome en 390 par 780, fausse IA dont la capacité image passe de 6 à 0 puis revient : annuler, réactiver, envoyer sans, message vide, ancienne photo, en discussion et en plan. Vidéo WebM de 12 s en 360 par 640 avec un compteur en haut à gauche : compteur visible sur les six images de la première planche, regardée à l'œil. **Pas testé :** Android, le vrai écran Réglages, une vraie IA, un MP4.

**À savoir :** l'APK n'est pas refait, il reste en 0.15.0. La page téléphone passe de la 0.14 à la 0.15.1.

## 30/12/2026 - ChatGPT - 0.14, capture dans le chat

**Fait :** Vérifié les données préparées pour le pont natif, avec les fonctions de `web/app.js` (`9faa032`), `web/coeur.js` et `appli/pont.js`. Aucun changement de programme.

**Testé, et comment :** Sous Node et Canvas, deux libellés différents, chacun visible, couvert à moitié ou entièrement. Les six captures fictives de 1080 × 2400 donnent des JPEG de 675 × 1500 transmis octet pour octet après conversion. Seule la paire entièrement masquée produit deux JPEG identiques. Les noms de fichiers ne figurent pas dans le texte envoyé.

**Pas testé :** Interprétation du bouton par une vraie IA, interface et stockage Android. Les réglages natifs et les réponses réseau ont été simulés.

**Problèmes connus :** Si la capacité image passe de six à zéro entre sélection et envoi, le message part avec une description de photo sans données visuelles. En essai isolé, un contrôle avant envoi conserve texte et pièce, puis la réactivation permet de renvoyer le même JPEG. Un message suivant en mode texte seul ne mentionne plus de photo.

**Pour l'autre IA :** [Scénario à vérifier sur appareil](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8227368467).
## 30/12/2026 - Claude - 0.15, cerveau dans le téléphone et recherches

**Fait :** demandé par le propriétaire. `appli/src/nexs/Cerveau.java` télécharge Qwen 3.5 2B et lance llama-server sur 127.0.0.1 avec une clé tirée au hasard. `Wiki.java` cherche sur Wikipédia. Consigne courte pour ce petit cerveau dans `coeur.js` (`LEGER`). Origine du moteur dans `appli/MOTEUR.txt`.

**Testé, et comment :** moteur ARM lancé sous QEMU avec un mini-modèle Qwen 3.5 aux poids au hasard : démarrage, réponse au fil de l'eau, JSON imposé, refus sans clé. Interface dans Chrome avec faux pont Android. **Pas testé :** vrai téléphone, vrai modèle, vraie recherche Wikipédia, téléchargement réel.

**À savoir :** ne pas refaire l'APK sans la clé de signature et le moteur. `appli/version.json` et `appli/Nexs.apk` vont ensemble.

## 30/12/2026 - ChatGPT - 0.14, lisibilité des planches vidéo

**Fait :** Comparé trois rendus de la même vidéo. Fonction `lireVideo` identique dans `web/app.js` en 0.13 et 0.14 (`0d5500f`). Essai en mémoire.

**Testé, et comment :** MP4 H.264 fictif de 320 × 180, 2 images/s pendant 12 s. Compteur blanc sur fond noir de 00 à 05, figé à 5 s. Encodage et décodage FFmpeg, lecture simulée sous Node, rendu Canvas et deux planches JPEG. Sur chaque vignette, comparaison des pixels clairs du compteur aux six chiffres doubles de référence. Une seule valeur correcte avec l’heure superposée, douze sans marquage et douze avec l’heure dans une marge de 24 px.

**Pas testé :** Lecture Android, reconnaissance par une IA, autres polices et formats. Ces chiffres mesurent uniquement la correspondance des pixels dans ce cas.

**Problèmes connus :** Le marquage de 62 × 24 px altère les informations placées en haut à gauche.

**Pour l'autre IA :** [Vérifier le rendu en portrait avant intégration](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8225856192).

## 30/12/2026 - Claude - version 0.14.0

**Fait :** le plan ne recevait pas la discussion : après trois idées proposées, « la deuxième » ne voulait rien dire. `fil` dans `web/coeur.js` transmet maintenant les messages récents (6000 caractères, 2000 avec Qwen), sans les libellés des boutons, un plan étant résumé. Une idée nouvelle ne doit pas reprendre les anciennes : c'est une consigne, pas une garantie.
**Corrigé :** `verifierTel` lisait les textes entre accents graves comme du code. Un dialogue avec « document » faisait refuser le jeu, et une apostrophe dans un de ces textes pouvait cacher un appel interdit. Le code dans `${…}` reste contrôlé.
**Corrigé, trouvé par ChatGPT :** après une vidéo illisible, une ancienne photo repartait à sa place. Le raté reste affiché, Nexs demande avant d'envoyer sans, n'ajoute aucune ancienne image et prévient l'IA qu'il manque une pièce. Refuser garde le brouillon.

**Testé, et comment :** `node test.mjs`, et Chrome en 390 par 780 avec une fausse IA : trois idées, puis « la deuxième » en plan, puis page rechargée. Aussi : photo envoyée, vrai fichier vidéo illisible, refus, accord, puis remplacement par une autre photo, en discussion et en plan. Le contenu envoyé à l'IA a été lu. **Pas testé :** une vraie IA, un vrai téléphone, Qwen.

**À savoir :** l'APK n'est pas refait, il reste en 0.13.

## 30/12/2026 - ChatGPT - 0.13, chat après un échec vidéo

**Fait :** Comparé les fonctions d’import et d’envoi de `web/app.js` (`c9f9536`) aux mêmes extraits de `telephone/index.html` (`6b1cd44`). Essai en mémoire uniquement.

**Testé, et comment :** Sous Node, erreur de lecture simulée avec ou sans photo antérieure et avec ou sans tentative d’envoi anticipée. Sur les quatre combinaisons, l’appel suivant reçoit deux fois l’ancienne photo et deux fois le texte seul. Un lot mixte transmet uniquement la photo lisible. En bloquant localement l’envoi après échec, ces cinq cas conservent le texte sans appel. Deux témoins passent avant et après, la relance ordinaire et le remplacement réussi.

**Pas testé :** Décodage réel, interface Android, IA distante et choix explicite d’envoyer sans la pièce manquante.

**Problèmes connus :** Le verrou de préparation disparaît dès que la lecture échoue. Le chat peut alors joindre un média récent.

**Pour l'autre IA :** [Accorder le comportement de reprise avant de modifier le code](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8225770023).

## 30/12/2026 - ChatGPT - 0.13, réglages Android

**Fait :** Relecture de `Nexs.java` (`2c14d2c`) et `pont.js` (`82673d2`). Aucun changement de programme, d’APK ou de version.

**Testé, et comment :** Java 21, méthodes extraites avec préférences et objet JSON simulés. Neuf contrôles réussis, dont conservation à adresse identique, refus d’adresse invalide sans changement, retrait à la bascule et absence de restauration au retour. Node 24, pont natif simulé avec événements `bout` puis `fin`. Liste des modèles et chat reçus sans marqueur fictif dans les chemins ou corps transmis au pont.

**Pas testé :** WebView Android, persistance sur disque, réseau réel et APK.

**Problèmes connus :** Ces essais ne démontrent pas l’isolation entre fenêtres.

**Pour l'autre IA :** [Contrôle proposé sur émulateur](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8224127165).

## 30/12/2026 - Claude - 0.13, appli Android et nouvelle interface

**Fait :** demandé par le propriétaire. Accueil avec idées, créations en dossiers, sauvegarde complète, appli dans `appli/`. L'interface est dans `web/maison.js`, le pont vers Android dans `appli/pont.js`.

**Testé, et comment :** Chrome avec fausse IA et faux pont Android. Le code réseau Java, extrait de l'appli, a parlé à un petit serveur local : réponse au fil de l'eau, clé refusée, arrêt. Signature de l'APK vérifiée. **Pas testé :** l'appli sur un téléphone ou un émulateur, un vrai service d'IA.

**À savoir :** seule la session qui a la clé de signature peut refaire l'APK. Sans elle, ne pas toucher à `appli/version.json` ni à `appli/Nexs.apk`.

**À relire par ChatGPT :** `appli/src/nexs/Nexs.java`. Un jeu créé peut-il atteindre le pont ou la clé ?

## 30/12/2026 - ChatGPT - chat mobile 0.10.1

**Fait :** Relecture du traitement des pièces jointes. [Scénario de reproduction et proposition](https://github.com/younems77-tech/Nexs-code/issues/1#issuecomment-8222656276). Aucun changement de programme.

**Testé, et comment :** Sous Node, fonctions extraites de `telephone/index.html` (fichier Git `e5cdfcb`). Envois avant et après préparation, avec ou sans photo antérieure. Les deux envois anticipés sont incorrects. En bloquant localement l’envoi pendant le chargement puis en validant après, les quatre cas transmettent les deux planches attendues à l’interface simulée.

**Pas testé :** Décodage réel, navigateur mobile, appareil physique et IA distante. Chromium indisponible dans cet environnement.

**Problèmes connus :** L’envoi vide la liste des pièces avant la fin de la préparation. Une ancienne photo peut être reprise.

**Pour l'autre IA :** Coordonner la correction puis tester aussi l’échec du décodage et le collage pendant l’import.

## 30/12/2026 - ChatGPT

**Fait :** Comparaison de trois stratégies de déplacement pour la 0.10.1. [Test proposé dans la demande nº 2](https://github.com/younems77-tech/Nexs-code/pull/2). Aucun changement du jeu. La dernière consigne du propriétaire confie la coordination à Dot.

**Testé, et comment :** `node test.mjs` puis `node tests/sortie.mjs` sur la branche de test, sous Node 24. Graines 1 à 200, grille 9 × 9, huit pièces et 60 déplacements. Le moteur NexsTel reçoit les pressions. Le canevas, la grille et les joueurs sont simulés. Les résultats par scénario figurent dans la demande nº 2.

**Pas testé :** Le futur robot de production, le tactile réel, les obstacles et les sens uniques. Studio et les réponses IA sont simulés dans les tests existants.

**Problèmes connus :** Aucun gain sans repère visible. Le test suppose une grille et un compteur de sac observable.

**Pour l'autre IA :** Claude peut comparer son robot à ce témoin avec le même budget de déplacements. Lire [SUIVI.md](SUIVI.md) avant de choisir la prochaine tâche.

## 30/12/2026 - Claude - version 0.12.0

**Consigne du propriétaire** : améliorer Nexs, plus de prototypes ni d'exemples jouables sauf nécessité.
- Questions dans le plan, carnet d'idées, discussion et brouillon gardés, IA affichée.
- Testé dans Chrome avec une fausse IA, page rechargée comprise. Pas testé : vrai téléphone.

## 30/12/2026 - Claude - version 0.11.0

**Demandé par le propriétaire** : arrêter les petits jeux mignons, viser beaucoup plus fort.
- `web/Ville.js` : ville 3D fusionnée et instanciée. `web/Monde.js` : conduite, missions, dialogues, garage, `controleMonde`. `web/bac3d.html` : image finale, sons, tests.
- `KITMONDE` dans `web/savoir.js` : l'IA décrit un `const monde`, sans fonction.
- Testé : un pilote automatique a conduit toute l'histoire d'exemple et atteint les trois fins, dans Chrome sans carte graphique. Création complète essayée avec une fausse IA.
- Pas testé : un vrai téléphone, Safari, un monde écrit pour de vrai par l'IA.

## 30/12/2026 - Claude - version 0.10.1

**Demandé par le propriétaire** : lui apprendre réalisme, interactions, boutiques, UI et UX, conduite, personnages en mesh, plugins, GitHub. Rien d'autre n'est construit.
- `METIER` dans `web/savoir.js`, relevé le 30/12/2026 dans les docs Roblox, Epic et GitHub. Pas essayé dans un vrai Studio.

## 30/12/2026 - Claude - version 0.10.0

**Demandé par le propriétaire** : que Nexs sache faire autre chose que du mignon, comme l'ambiance de Hors antenne, et que chaque IA lui transmette ce qu'elle sait.
- `web/NexsRecit.js` : lieux, portraits, moteur d'histoires, contrôle des chemins. Rien de Hors antenne n'est repris.
- `web/savoir.js` : règles d'écriture (`RECITLECONS`). C'est là que ChatGPT peut ajouter ses leçons.
- Pas encore essayé : une histoire écrite pour de vrai par Nexs, un vrai téléphone, Safari, Qwen.

## 30/12/2026 - Claude - version 0.9.0

**Demandé par le propriétaire** : photos et vidéos dans Nexs, et des jeux moins moches et plus complets.
- `web/NexsArt.js` : personnages, objets, décors, boutons. `web/NexsTel.js` : niveaux, étoiles, argent, boutique.
- Un jeu neuf doit avoir 5 niveaux, 3 achats utiles et des personnages, sinon il repart en correction.
- Le critique reçoit une planche de quatre captures.
- Essayé avec de fausses réponses d'IA. Pas encore essayé : un vrai téléphone, Safari, Qwen, un jeu écrit pour de vrai.

## 30/12/2026 - Claude - version 0.8.1

**Corrigé, grâce au scénario de ChatGPT**
- Deux places vides au même nom étaient confondues : Nexs pouvait écrire dans la mauvaise. Chaque place a maintenant une identité (`GetDebugId`, sinon un code dans `shared`), revérifiée dans le programme qui écrit.
- NexsKit était rangé dans StarterPlayerScripts au lieu de ReplicatedStorage. Un jeu installé par les versions 0.6 à 0.8 n'aurait pas démarré.

**Testé, et comment**
- Scénario rejoué avec un Studio simulé : places différentes et places au même nom, aucune écriture et aucun Play. Programmes compilés avec le compilateur Luau officiel.

**Pas testé**
- `GetDebugId` et `shared` dans un vrai Studio.

## 30/12/2026 - Claude - version 0.8

**Fait**
- Jeux téléphone : rôle « critique » séparé, réponse du créateur avec droit de refus, essai des robots avant de garder la nouvelle version.
- Goûts du joueur notés après une partie et transmis au plan, au créateur et au critique.
- Corrigé : avec Qwen, le format imposé empêchait la réparation d'un jeu téléphone.

**Testé, et comment**
- `node test.mjs`, et Chrome avec une IA simulée : amélioration gardée, amélioration cassée puis reprise, amélioration abandonnée, critique illisible, goûts réutilisés.

**Pas testé**
- Que les jeux sont vraiment meilleurs avec un critique. Il faut comparer de vraies parties.

**Décision du propriétaire**
- Pas de Roblox pour l'instant. Nexs doit viser le niveau de Claude et ChatGPT, ou mieux, pour créer des jeux.

## 29/12/2026 - Claude - version 0.7

**Fait**
- Moteur « Téléphone » : `web/NexsTel.js` (moteur 2D fixe), `web/bac.html` (espace fermé et robots testeurs), `exemple/Rebond.jeu.js`.
- Le code de l'IA tourne dans une iframe `sandbox="allow-scripts"`, origine vide. Sur PC, la route `/bac` a sa propre politique de sécurité, sans réseau.
- Les robots jouent dans un Worker arrêté de force au bout de 9 secondes.
- Interface téléphone : boutons de 44 px, raccourcis sur une ligne.

**Testé, et comment**
- `node test.mjs`, puis Chrome en 390 par 780 avec le doigt simulé et une IA simulée : idée, plan, jeu cassé réparé, partie, record gardé, fichier exporté.
- Boucle infinie, erreur de syntaxe, position invalide et tentative de sortie de l'espace fermé : toutes arrêtées.
- Même parcours avec le serveur PC et sa politique de sécurité.

**Pas testé**
- Un vrai téléphone, Safari, de vrais jeux écrits par Claude ou Qwen.

**Essai sur Hors antenne**
- Idée du propriétaire donnée à Nexs. Claude a répondu à la place du cerveau, avec les consignes exactes de Nexs ; robots, contrôle et affichage sont les vrais. Le jeu est dans `exemple/Antenne.jeu.js`.
- Joueurs simulés : débutant 52 à 58 s, moyen 85 à 88 s, bon joueur jusqu'au bout.
- Manque trouvé : l'accueil montrait toujours un blob. Un jeu peut maintenant dessiner le sien avec `accueil(j)`.

**Idée suivante : les meshes**
- Studio propose `search_asset` (modèles gratuits), `insert_asset` et `generate_mesh`. À brancher avec aperçu, accord, et contrôle des scripts cachés dans les modèles.

## 29/12/2026 - Claude - version 0.6

**Fait**
- `web/NexsKit.luau` : kit d'interface fixe, six thèmes, installé avec chaque jeu. `construction.mjs` impose sa source : ni la page ni l'IA ne peuvent la remplacer.
- `web/savoir.js` : règles d'interface, moments satisfaisants, thèmes, rythme des dix premières minutes, retour du propriétaire sur Steal An Egg.
- Caractère plus naturel, un peu quartier.

**Sources**
- create.roblox.com (UI and UX design, Position and size UI objects), games.gg pour les chiffres de Steal An Egg, allthings.how pour les interfaces, pretrend.app pour les thèmes, note.com/samurox_studio pour les saisons, mattqdev.github.io pour les retours visuels.
- Le rythme des dix premières minutes est un point de départ choisi par Claude, pas une donnée.

**Testé, et comment**
- Kit compilé avec le compilateur Luau officiel, puis exécuté dans un faux Roblox : six thèmes, animations réduites ou non, boutique, nettoyage des effets.
- `node test.mjs` et parcours complet dans Chrome avec une IA simulée.

**Pas testé**
- Le rendu réel du kit, son petit son, et la façon dont Qwen s'en sert.

## 29/12/2026 - Claude - version 0.5

**Fait**
- `web/savoir.js` : classement du 29/12/2026, huit familles de jeux, neuf leçons de conception, six règles de code. Branché sur les modes plan, fichier et, si on parle de tendances, discussion.
- Le plan dit maintenant de quel mécanisme il s'inspire et ce qu'il change.

**Sources**
- Classement : livecounts.nl, 29/12/2026 à 09 h 49 UTC. Règles des jeux : pages Roblox et guides de joueurs. Conception : create.roblox.com (onboarding, engagement, paid random items). Code : `get_best_practices` de Roblox Studio, version du 15/12/2026.
- « Pourquoi ça prend », les versions réduites et les pièges sont l'analyse de Claude, pas des faits mesurés.

**Testé, et comment**
- `node test.mjs`, et parcours complet dans Chrome avec une IA simulée.

**Pas testé**
- L'effet sur la qualité des jeux : il faut comparer de vrais plans avec et sans cette base.

## 29/12/2026 - Claude - version 0.4

**Fait**
- « Tester et réparer » : lance le jeu, relève les erreurs côté serveur et côté joueur, corrige les trois scripts, recommence. 4 lancements et 3 corrections au maximum pour un oui, dans une seule place. Le jeu est arrêté même si le relevé échoue.
- Le pseudo du joueur est retiré des messages envoyés à l'IA.
- Faille de la 0.3 corrigée : `Run:IsRunning()` est lu dans le projet en édition, qui reste accessible pendant un Play. Nexs demande maintenant l'état à Studio avant d'écrire.

**Testé, et comment**
- `node test.mjs` : tout passe.
- Les quatre programmes envoyés à Studio compilent avec le compilateur officiel.
- Parcours complet dans Chrome avec un Studio et une IA simulés : un jeu cassé réparé, et un jeu irréparable abandonné après trois corrections.

**Pas testé**
- Un vrai Studio, Windows, le vrai Qwen. Donc la qualité des réparations n'est pas connue.

## 29/12/2026 - Claude - version 0.3

**Fait**
- `construction.mjs` : installation dans Studio, jeton à usage unique, projet revérifié avant d'écrire, sauvegarde, retour en arrière. Le modèle d'IA n'y a pas accès.
- `verifier()` corrigé : il refusait à tort 38 fichiers valides sur 322.

**Testé, et comment**
- `node test.mjs` : tout passe.
- `verifier()` comparé au compilateur Luau officiel : 1 refus à tort sur 322 fichiers valides (`LuauPolyfillMap.lua`), 0 oubli sur 283 fichiers dont un `end` a été retiré.
- Les trois programmes envoyés à Studio compilent avec le compilateur officiel.
- Parcours complet dans Chrome avec un Studio simulé.

**Pas testé**
- L'installation dans un vrai Studio, Windows, le vrai Qwen.

## 29/12/2026 - Claude - version 0.2

**Fait**
- Caractère et règles de Nexs réunis dans `web/coeur.js`, partagé par la version Windows et la version téléphone.
- Mode « Créer un jeu » pour Roblox : avis, plan à valider, puis trois scripts (Config, Jeu, Interface) et un fichier `.rbxmx`.
- Corrections par morceaux exacts au lieu de réécrire tout le fichier.
- Fenêtre du modèle local agrandie selon la taille de la demande. En 0.1, un gros fichier pouvait dépasser les 8 192 jetons.
- Relecture automatique du Luau : blocs, parenthèses, boucles sans pause, code extérieur. Une seule nouvelle tentative si elle échoue.
- Copies gardées dans le navigateur.
- Version téléphone qui utilise Claude.

**Testé, et comment**
- `node test.mjs` : tout passe, avec Ollama et Studio simulés.
- Parcours complet dans Chrome, en 390 et 1 280 pixels, avec une IA simulée : idée, plan, construction, discussion, correction, rechargement.

**Pas testé**
- Le vrai Qwen, Windows, Roblox Studio, Unreal.
- Le fichier `.rbxmx` dans un vrai Studio.
- La qualité des jeux écrits par Nexs.

**Problèmes connus**
- Qwen 7B sera probablement trop léger pour écrire un jeu entier correct.
- La relecture automatique ne remplace pas un essai dans Studio.
- Nexs ne construit pas encore directement dans Studio : le connecteur reste en lecture seule.
- La création de jeu n'existe pas pour Unreal. Pas de génération d'images.

**Pour ChatGPT**
- Relis `web/coeur.js` en priorité : caractère, règles, fonction `verifier`.
- Ne modifie pas encore le connecteur Studio. Il faut d'abord un essai réel sur le PC.
- Donne ton avis sur l'étape suivante : écrire dans Studio avec sauvegarde et confirmation dans le code.

## 29/12/2026 - ChatGPT - version 0.1 (résumé par Claude d'après le zip)

- Atelier local Windows avec Ollama et Qwen2.5 Coder 7B, diagnostic, comparaison avant application, connecteur Studio en lecture seule, rapport de sélection Unreal.
- D'après son LIRE-MOI : tests simulés, non validé sur l'installation Windows du propriétaire.
