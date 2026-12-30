// Ce que Nexs a appris des jeux Roblox les plus joues. Releve du 29/12/2026, a refaire regulierement.
// Sources : classements publics, pages des jeux, guides de joueurs, documentation Roblox. Aucun jeu n'a ete joue, aucun code n'a ete copie.
globalThis.NexsSavoir=(()=>{
const DATE='29/12/2026'
// Joueurs en meme temps, releve livecounts.nl du 29/12/2026 a 09 h 49 UTC, en milliers.
const TOP=[['Blox Fruits',924],['Anime Pixel Legends',718],['Steal An Egg',712],['Brookhaven RP',354],['Adopt Me!',283],['Bee Swarm Simulator',215],['99 Nights in the Forest',211],['RIVALS',207],['Murder Mystery 2',195],['Chop a Tree and Grow an Egg',177],['Fisch',174],['Snipe For Animals',101]]
const FAMILLES=[
{id:'ramener',nom:'Prendre et ramener à la base',jeux:'Steal An Egg, Chop a Tree and Grow an Egg, Steal a Brainrot, Escape Tsunami for Brainrots',mots:/\bvol(er|e|eurs?)?\b|oeuf|œuf|ramen|base|brainrot|tsunami|arbre|animal|animaux|transport|gardien/i,
 boucle:'Aller chercher un objet dans une zone risquée, le porter jusqu’à sa base, il devient une source d’argent, acheter de la vitesse ou de la force, atteindre une zone plus loin.',
 pourquoi:'Le trajet retour fait monter la tension : l’objet ne compte qu’une fois rentré. Une seule statistique décide jusqu’où on peut aller, donc le prochain but est toujours clair.',
 petit:'Trois zones ouvertes dès le départ, un objet par zone, un poursuivant qui part quand on prend l’objet, une base avec quatre places, une amélioration de vitesse.',
 reglage:'Dans Steal An Egg, on peut entrer partout sans avoir la vitesse : c’est la fuite qui est dure. Vitesses utiles par zone : 0, 900, 10 000, 40 000, 170 000, 700 000. Les nids se remplissent toutes les 5 minutes. Un gros œuf paie plus mais ralentit. Mutations naturelles : argent ×1,2, or ×2,5, arc-en-ciel ×3,5, visibles sur l’œuf avant de le prendre.',
 joueur:'Avis d’un vrai joueur : les 10 premières minutes, le plaisir c’est sentir sa vitesse monter, donc ouvrir des zones, donc de meilleurs œufs. Le meilleur moment, c’est être un peu trop juste pour une zone et réussir quand même en rusant. Chercher les raretés et les mutations, c’est ce qui tient sur la durée.',
 piege:'Ne fais jamais perdre à un débutant ce qui est déjà rentré à la base.'},
{id:'geste',nom:'Un seul geste à bien réussir',jeux:'Throw An Egg Into Space, Snipe For Animals',mots:/lanc|\btir|\bvise|saut|haut|loin|espace|canon|cible|jauge|snip|catapult/i,
 boucle:'Faire un geste court au bon moment, voir jusqu’où ça va, gagner une créature selon la distance, elle rapporte de l’argent, s’entraîner, recommencer plus loin.',
 pourquoi:'On comprend en regardant un autre joueur. Chaque essai donne un résultat visible tout de suite, et le record suivant paraît proche.',
 petit:'Une jauge à arrêter dans la zone verte, une hauteur calculée par le serveur, cinq paliers visibles dans le ciel, une récompense par palier.',
 piege:'Le serveur doit calculer le résultat. Si le client envoie son propre score, le jeu sera triché.'},
{id:'plusun',nom:'Chaque pas rapporte',jeux:'+1 Speed Keyboard Escape',mots:/cour|vitesse|obby|parcours|\bmarche|échapp|echapp|fuir|grimp|escal|volcan|\blave\b|\bmont(e|er|ée|agne)\b/i,
 boucle:'Avancer augmente une statistique, elle permet de passer l’étape suivante, chaque étape paie, acheter un multiplicateur, tout remettre à zéro contre un bonus durable.',
 pourquoi:'Le joueur progresse même quand il rate. Le nombre monte dès la première seconde.',
 petit:'Un parcours en six étapes avec un point de contrôle à chacune, un compteur de vitesse, deux multiplicateurs, une remise à zéro volontaire.',
 piege:'Plafonne la vitesse : trop rapide, le personnage traverse les murs et tombe.'},
{id:'survie',nom:'Survivre ensemble',jeux:'99 Nights in the Forest, Dandy’s World',mots:/surv|nuit|monstre|horreur|peur|zombie|forêt|foret|\bfeu\b|étage|etage/i,
 boucle:'Une phase calme pour ramasser et préparer, une phase dangereuse pour tenir, puis on recommence en plus dur.',
 pourquoi:'Un but commun oblige à s’entraider, et les moments calmes laissent le temps de parler. Le feu qui baisse ou la machine à remplir dit à tous quoi faire.',
 petit:'Une petite carte, un feu à alimenter, du bois à ramasser, des nuits d’une minute, un seul monstre qui évite la lumière.',
 piege:'Le jeu doit rester jouable seul, car un nouveau jeu a souvent des serveurs vides.'},
{id:'recolte',nom:'Récolter et transformer',jeux:'Bee Swarm Simulator, Fisch, Fish It!, Grow a Garden',mots:/récolt|recolt|pêch|pech|jardin|plant|ferme|abeille|miel|poisson|min(e|er|age)|magasin|boutique|vend|usine|tycoon|agrandi/i,
 boucle:'Remplir son sac, revenir le transformer ou le vendre, acheter un meilleur outil et un plus grand sac, ouvrir un nouvel endroit.',
 pourquoi:'C’est calme, on peut jouer peu ou longtemps. Le carnet de collection donne un but quand l’argent n’en donne plus.',
 petit:'Deux zones de récolte, un sac limité, un point de vente, trois outils, un carnet de huit objets à trouver.',
 piege:'Les premiers achats doivent arriver en moins de deux minutes, puis ralentir doucement.'},
{id:'vie',nom:'Vie libre et rôle',jeux:'Brookhaven RP, Adopt Me!',mots:/ville|maison|rôle|role|famille|\bvie\b|école|ecole|métier|metier|voiture|habill/i,
 boucle:'Choisir un rôle, une maison ou un véhicule, inventer une scène avec les autres.',
 pourquoi:'Aucun échec possible et presque aucune attente. Ce sont les joueurs qui fabriquent l’histoire.',
 petit:'Une place, trois bâtiments, quatre rôles avec un objet chacun, un événement commun toutes les cinq minutes.',
 piege:'Sans autres joueurs, il n’y a rien à faire. Ajoute toujours une activité pour une personne seule.'},
{id:'manches',nom:'Manches courtes',jeux:'RIVALS, Murder Mystery 2',mots:/duel|combat|équipe|equipe|manche|arène|arene|cache|\bchat\b|tueur|tomb|bataille|dernier/i,
 boucle:'Attendre quelques secondes, jouer une manche courte avec une règle simple, voir qui gagne, recommencer aussitôt.',
 pourquoi:'Perdre ne coûte qu’une minute, donc on relance. Chaque manche raconte une petite histoire différente.',
 petit:'Une arène, des manches de 90 secondes, un rôle spécial tiré au sort, un tableau de victoires.',
 piege:'Prévois ce qui se passe avec un seul joueur et quand quelqu’un quitte en pleine manche.'},
{id:'equipe',nom:'Collectionner une équipe',jeux:'Anime Pixel Legends, Blox Fruits',mots:/anime|héros|heros|pouvoir|boss|rpg|équipe de|collection|carte|invoqu|niveau/i,
 boucle:'Battre une étape, gagner de quoi obtenir ou renforcer un héros, former une équipe équilibrée, battre l’étape suivante.',
 pourquoi:'Chaque nouveau héros change la façon de jouer, et le boss au bout de chaque chapitre sert de rendez-vous.',
 petit:'Six héros inventés, une équipe de trois, dix vagues, un boss, combat automatique avec un seul pouvoir à déclencher.',
 piege:'C’est la famille la plus longue à faire. Pour un premier jeu, garde six héros maximum et aucun tirage payant.'}]
const LECONS=[
'Le jeu tient en une phrase, et le titre dit l’action.',
'Première action utile en moins de 15 secondes, première récompense en moins d’une minute, sans long tutoriel : une flèche et trois mots suffisent.',
'Une seule boucle, où chaque achat aide à la recommencer mieux. Pas de deuxième système tant que la première n’est pas amusante.',
'Le joueur voit toujours trois buts : maintenant, cette partie, plus tard. La zone suivante est visible de loin.',
'Chaque réussite se voit et s’entend : nombre qui monte, couleur, petit effet.',
'Les autres joueurs servent à quelque chose : aider, faire la course, voler ou regarder.',
'Lisible et jouable au pouce sur téléphone, avec un décor léger.',
'Une raison honnête de revenir : une collection, un record, une nouveauté chaque semaine. Pas de pression ni de perte si on ne revient pas.',
'Rien d’aléatoire contre des Robux. Si on le demande quand même, Roblox impose d’afficher les chances exactes et de bloquer l’achat là où c’est interdit.']
const INTERFACE=[
'À l’écran pendant le jeu : un seul but, deux ou trois compteurs, un gros bouton d’action. Le reste apparaît quand on s’approche ou quand on en a besoin.',
'Sur téléphone, les coins du bas sont pris par le déplacement et le saut. Action principale en bas au centre, chiffres en haut.',
'Réaction immédiate à chaque appui : petit rebond, son, nombre qui défile. Sans réaction, le joueur croit que c’est cassé.',
'Une couleur veut dire une seule chose partout. Trop cher en rouge et bouton gris, croix en haut à droite, cadenas sur ce qui est bloqué.',
'On débloque aussi l’interface : le sac après le premier objet, la boutique après les premières pièces.',
'Une flèche ramène à la base quand on porte quelque chose, et un message dit ce qui vient d’être gagné ou perdu.',
'Les gros effets sont réservés aux gros moments. Si tout brille, plus rien n’est rare.']
const SATISFAISANT=[
'Voir sa puissance dans le monde, pas juste un chiffre : courir plus vite, lancer plus haut, passer là où on se faisait attraper.',
'Passer de justesse. La zone suivante est possible avant d’être facile, avec un bon trajet ou un bon timing.',
'La seconde avant de savoir ce qu’on a trouvé, puis la carte de découverte avec sa couleur.',
'Reconnaître un objet rare de loin, avant de le prendre.',
'Remplir une collection : une case vide qui devient pleine.',
'Un gain petit et sûr souvent, un gros gain rarement.']
const THEMES=[
'Le thème se comprend dans l’action, le bruit, les couleurs et le sol, pas seulement dans le titre.',
'Le 29/12/2026, les plus gros thèmes en joueurs étaient survie, tycoon, RPG, simulation et rôle. « Voler un… » gardait plus d’un million de joueurs, mais avec 124 jeux déjà dessus : il faut une vraie différence. Ces écarts bougent chaque jour.',
'Une saison (Halloween, Noël, été) marche mieux quand elle ajoute une petite règle, comme des bonbons à ramasser la nuit, que lorsqu’elle change juste le décor.',
'Un détail décalé retient mieux qu’un décor réaliste. Reste original : aucun personnage ou mème appartenant à quelqu’un.']
const DEBUT='Rythme des 10 premières minutes : première réussite avant 30 secondes, premier achat vers 1 minute, zone 2 vers 2 ou 3 minutes, zone 3 vers 5 ou 6, premier objet rare avant 8, et une zone 4 visible mais trop dure à 10. Ce sont des repères de départ à régler en jouant, pas des chiffres prouvés.'
const KIT=`Le ModuleScript NexsKit est déjà dans ReplicatedStorage. Ne le réécris pas et n’invente pas d’autre fonction.
Serveur : local Kit = require(game:GetService("ReplicatedStorage"):WaitForChild("NexsKit")) puis local theme = Kit.ambiance(Config.Theme) une fois. theme.sol et theme.accent sont des Color3 pour colorer la carte. Kit.Raretes.Commun, .Rare, .Epique, .Legendaire, .Mythique sont des Color3.
Client : local ui = Kit.demarrer(Config.Theme) une fois, puis :
- local met = ui.compteur("Vitesse") puis met(120) pour changer la valeur, animée.
- ui.objectif("Rapporte un œuf", 0.4) : but en cours, progression de 0 à 1.
- ui.bouton("COURS", function() ... end) : gros bouton en bas au centre.
- ui.gain("+5") : texte qui monte. ui.message("Zone 2 ouverte") ou ui.message("Raté", "mal").
- ui.decouverte("Œuf de lave", "Rare", "x2.5") : carte de découverte. Raretés : Commun, Rare, Epique, Legendaire, Mythique.
- ui.fleche(partie, "BASE") : flèche au-dessus d’une Part, ui.fleche(nil) l’enlève.
- ui.panneau("Boutique", { { nom = "Tapis", detail = "+2 vitesse", prix = 50, action = function() ... end } }, function() return argent end).
- Kit.court(1250) donne "1.25K".
N’écris aucun ScreenGui, Frame ou TextLabel à la main.`
const CODE=[
'Le serveur décide de tout ce qui compte : distance, gains, achats, victoire. Le client envoie seulement une intention.',
'Démarre les chronos et les manches quand player.Presence vaut Enum.PlayerPresence.Connected, pas dès PlayerAdded.',
'Pour adapter les boutons au téléphone, lis UserInputService.PreferredInput et suis ses changements. N’utilise pas TouchEnabled.',
'N’utilise pas ContextActionService, en voie d’abandon. Un ProximityPrompt ou un bouton d’écran marche sur tous les appareils.',
'Si tu sauvegardes, clé "User_" .. player.UserId, UpdateAsync dans un pcall, et le jeu doit rester jouable si la sauvegarde échoue.',
'Prévois un seul joueur, un joueur qui part en pleine action et un personnage qui réapparaît.']
// Savoir-faire du metier, choisi selon la demande. Releve le 30/12/2026.
// Sources : create.roblox.com/docs (lighting, surface-appearance, model-generation, VehicleSeat, ProximityPrompt, streaming, developer-products, plugins, scripting/sync, projects/rojo, modeling/specifications),
// dev.epicgames.com (how-to-set-up-vehicles), docs.github.com (hello-world). Le reste est de la methode de conception, a regler en jouant.
const METIER=[
{id:'realisme',nom:'Réalisme',mots:/réalis|realis|graphi|lumi[eè]re|éclairage|eclairage|texture|matéri|materi|\bpbr\b|ambiance|météo|meteo|brouillard|photo/i,
 tous:['Le réalisme vient d’abord de la lumière, puis des tailles justes, puis des matières. Le nombre de détails arrive en dernier.','Une source de lumière principale, une couleur chaude contre une couleur froide, des zones vraiment sombres.','Échelle : une porte est un peu plus haute que le personnage, une marche arrive au-dessus de la cheville. Une taille fausse casse tout.','Rien n’est neuf ni aligné parfaitement : traces, objets déplacés, usure là où on touche. Chaque pièce raconte qui vit là.','Le son compte autant que l’image : pas différents selon le sol, bruit de fond du lieu, silence avant un moment fort.'],
 rb:['Lighting.LightingStyle : Realistic pour un rendu naturel. Lighting.Technology est abandonné, ne l’utilise pas. PrioritizeLightingQuality garde les belles ombres quand la qualité baisse.','EnvironmentDiffuseScale et EnvironmentSpecularScale à 1 pour que les matières reflètent leur décor. Atmosphere pour la brume, ColorCorrection et Bloom légers.','Un MeshPart prend un SurfaceAppearance : couleur, relief, rugosité, métal, émission. Il se règle dans Studio, en général pas par script pendant le jeu.','Sur téléphone, peu de lumières avec ombres, et teste toujours en qualité basse.'],
 ue:['Lumen pour la lumière indirecte, Nanite pour les décors détaillés, exposition réglée à la main pour les scènes de nuit.','Peu de matériaux maîtres et beaucoup d’instances. Vérifie le coût avec stat gpu.']},
{id:'interaction',nom:'Interactions',mots:/intera[cg]|ouvrir|porte|ramass|attrap|dialogue|parler|\bpnj\b|\bnpc\b|appuyer|fouill|objet/i,
 tous:['Une interaction a quatre temps : je vois que c’est possible, j’appuie, ça réagit dans l’instant, quelque chose a changé pour de bon.','Un seul geste pour tout. Le texte dit l’action exacte : « Ouvrir », « Fouiller », jamais « Interagir ».','Ce qui ne marche pas répond aussi : porte fermée, bruit de poignée, et un indice sur ce qu’il faut.','Un personnage réagit à ce que le joueur a fait avant, sinon il paraît vide. Deux ou trois répliques selon la situation suffisent.','Maintenir l’appui seulement pour ce qui est important ou risqué.'],
 rb:['ProximityPrompt : ActionText, ObjectText, HoldDuration, MaxActivationDistance, RequiresLineOfSight. Écoute Triggered côté serveur : il reçoit le joueur.','Le serveur revérifie la distance, l’état et le délai entre deux usages. Deux joueurs peuvent appuyer en même temps.','Avec StreamingEnabled, un objet lointain peut ne pas exister chez le joueur : WaitForChild avec délai, ou ModelStreamingMode Atomic pour un ensemble. Un personnage qui marche seul passe par PathfindingService.'],
 ue:['Une interface Interagir sur les objets, une détection par trace depuis la caméra, et Enhanced Input pour la touche. L’état important est répliqué par le serveur.']},
{id:'shop',nom:'Boutiques',mots:/\bshops?\b|boutique|magasin|acheter|achat|vend|prix|monnaie|économie|economie|robux|inventaire/i,
 tous:['Une boutique répond à trois questions sans lire : qu’est-ce que ça change, combien, est-ce que je peux.','Montre l’avant et l’après : « Vitesse 12 → 15 ». L’objet se voit porté ou en action avant l’achat.','Trois à six choix à la fois. Un achat proche, un achat à viser, un rêve visible mais cher.','Premier achat en moins de deux minutes. Ensuite, chaque prix demande un peu plus que ce que l’achat d’avant fait gagner.','Trop cher : bouton gris et ce qu’il manque. Achat fait : son, objet équipé tout de suite, effet senti dans la partie.','Dans le monde, une boutique est un lieu avec quelqu’un et des objets visibles, pas seulement un menu.','Aucune fausse promotion, aucun compte à rebours qui ment, aucune pression sur des enfants.'],
 rb:['Le client envoie seulement l’identifiant de l’objet. Le serveur lit le prix chez lui, vérifie l’argent, retire puis donne, sans pause entre les deux.','Pour un produit en Robux qu’on peut racheter, donne l’objet dans MarketplaceService.ProcessReceipt, jamais dans PromptProductPurchaseFinished. Retiens les reçus déjà traités.','Dans un jeu fait par Nexs, passe par ui.panneau du kit.'],
 ue:['Prix et effets dans une DataTable, achat validé par le serveur, UMG pour l’écran, avec focus manette.']},
{id:'uiux',nom:'Interfaces',mots:/interface|\bui\b|\bux\b|\bhud\b|menu|bouton|écran|ecran|lisib|navigation/i,
 tous:['Commence par ce que le joueur doit décider à cet instant. Tout ce qui n’aide pas cette décision disparaît.','Hiérarchie : une chose grande, deux moyennes, le reste petit. Si tout est grand, rien ne l’est.','Une police pour les titres, une pour lire. Espaces réguliers, par exemple 8, 16, 24. Trois couleurs, dont une seule pour agir.','Chaque bouton a cinq états : normal, appuyé, choisi, indisponible, en attente.','L’interface parle la langue du monde : un carnet pour une enquête, un tableau de bord pour une voiture.','Texte contrasté, zone d’appui de 44 points au moins, jamais une information donnée seulement par la couleur.','Test simple : quelqu’un qui n’a jamais vu le jeu doit dire quoi faire en cinq secondes.'],
 rb:['Tailles en Scale avec UIAspectRatioConstraint et UITextSizeConstraint. Respecte les zones sûres du téléphone et la barre du haut de Roblox.'],
 ue:['UMG avec ancres et DPI Scaling, CommonUI si le jeu va aussi sur manette. Mets à jour par événements, pas à chaque Tick.']},
{id:'voiture',nom:'Conduire',mots:/voiture|condui|véhicul|vehicul|\bauto\b|moto\b|camion|course|drift|pilot|rouler|garage/i,
 tous:['Une bonne conduite se sent en trois points : elle part tout de suite, elle tourne moins quand elle va vite, elle pardonne les petits chocs.','La sensation de vitesse vient de la caméra : un peu plus loin et plus large quand on accélère, moteur qui monte, décor proche de la route.','Routes larges, virages annoncés de loin, murs qui font glisser au lieu d’arrêter net. Si la voiture se retourne, elle se remet droite.','Donne une raison de conduire : livrer, fuir, trouver, faire la course. Une ville vide ennuie en deux minutes.','Monter et descendre prennent moins d’une seconde.'],
 rb:['VehicleSeat donne ThrottleFloat et SteerFloat, de -1 à 1. Throttle et Steer sont abandonnés.','Version simple pour commencer : un châssis en Parts soudées, assez lourd en bas, quatre roues, et des forces calculées avec ThrottleFloat et SteerFloat quand la voiture touche le sol.','Version réaliste : par roue, un CylindricalConstraint pour tourner et coulisser, un SpringConstraint pour la suspension. Aligne bien les axes : sinon la voiture tire d’un côté et tremble à grande vitesse.','Limite la vitesse, baisse le centre de gravité et réduis l’angle des roues avec la vitesse. Vérifie côté serveur qui a le droit de conduire.'],
 ue:['Active ChaosVehiclesPlugin puis redémarre. Classes : WheeledVehiclePawn, ChaosVehicleWheel pour l’avant et l’arrière, VehicleAnimationInstance.','Il faut un Skeletal Mesh avec un os par roue, un Physics Asset avec des sphères aux roues, et une courbe de couple. Le rayon de roue doit correspondre au modèle, en centimètres.','Entrées : Set Throttle, Brake, Steering et Handbrake Input.']},
{id:'mesh',nom:'Personnages et objets en mesh',mots:/mesh|mod[eè]le 3d|blender|\brig|squelette|personnage|\bperso|avatar|skin|sculpt|maya|metahuman|animation/i,
 tous:['Tu écris du code et des consignes : tu ne fabriques pas toi-même un fichier de mesh. Dis-le, puis donne la méthode la plus courte.','Ordre de travail : silhouette reconnaissable en noir, proportions, volumes, puis peau, vêtements et textures. Un personnage raté l’est presque toujours dès la silhouette.','Pour un visage crédible : asymétrie légère, paupières, regard qui bouge, petites pauses. Des yeux fixes font poupée.','Commence par un seul personnage fini et animé avant d’en faire dix. Marche, attente et parole d’abord.','Vérifie toujours la licence d’un modèle trouvé. Aucun personnage appartenant à quelqu’un d’autre.'],
 rb:['Trois chemins, du plus simple au plus long : habiller un avatar R15 existant, générer un mesh dans Studio avec /generate_mesh, ou modéliser dans Blender puis Import 3D.','Un corps R15 a 15 meshes séparés, fermés, avec les noms exacts. Un mesh ne dépasse pas 10 000 triangles. Fichier .fbx ou .gltf avec son squelette.','Par script : GenerationService:GenerateModelAsync(inputs, schema) dans un pcall, côté serveur. inputs : TextPrompt, MaxTriangles, Size. schema : { PredefinedSchema = "Body1" } pour un objet, "Car5" pour une carrosserie et quatre roues, ou SchemaDefinition avec Groups. GenerateMeshAsync est abandonné.','Body1 donne un seul mesh sans squelette : bien pour un objet, pas pour un personnage qui marche. N’invente jamais un identifiant d’asset : demande-le.'],
 ue:['MetaHuman pour un humain réaliste, sinon Skeletal Mesh importé en FBX avec un squelette compatible. IK Retargeter pour réutiliser des animations, Animation Blueprint pour les enchaîner.']},
{id:'plugin',nom:'Plugins',mots:/plug-?ing?s?\b|extension|toolbox|creator store|\bfab\b|outil studio/i,
 tous:['Un plugin a accès au projet. Prends peu de plugins, d’auteurs connus, avec des avis récents, et lis les permissions demandées. Fais une copie du projet avant.','Avant d’en installer un, dis ce qu’il fait gagner. Si dix lignes de code suffisent, pas de plugin.','N’invente jamais un nom de plugin. Si tu n’es pas sûr qu’il existe encore, dis de vérifier sur la boutique officielle.'],
 rb:['Utiles : Rojo pour relier Studio et des fichiers. Beaucoup de besoins sont déjà dans Studio : Import 3D, Script Sync, Assistant.','Créer un plugin : active Plugin Debugging Enabled, écris un Script, puis menu Plugins > Save as Local Plugin. plugin:CreateToolbar("Nom"), puis toolbar:CreateButton("Nom", "Aide", ""), puis button.Click:Connect(...).','Lis la sélection avec Selection:Get(). Entoure chaque changement avec ChangeHistoryService:TryBeginRecording et FinishRecording, pour que Annuler marche.','Un modèle gratuit peut contenir un script caché : cherche require suivi d’un nombre, getfenv et loadstring avant de le garder.'],
 ue:['Edit > Plugins pour activer, puis redémarrer. Un plugin de projet va dans le dossier Plugins, avec son .uplugin et ses modules. Vérifie qu’il existe pour ta version du moteur.']},
{id:'github',nom:'GitHub',mots:/git ?hub|\bgit\b|commit|branche|dépôt|depot|\brepo|pull request|versions?\b|sauvegarde du projet|rojo/i,
 tous:['Git garde l’historique du projet, GitHub l’héberge. Dépôt : le dossier du projet. Commit : une photo avec un message. Branche : un essai à part. Pull request : la demande pour ajouter l’essai.','Pour débuter, GitHub Desktop suffit : Clone, modifier, écrire un message, Commit, Push. Pull avant de commencer.','Un commit fait une seule chose, et le message dit pourquoi. Une branche par nouveauté, main marche toujours.','Un dépôt public est lisible par tout le monde. Mets-le en privé si le projet n’est pas prêt. Jamais de mot de passe, clé ou jeton dedans : si c’est arrivé, il faut révoquer la clé, effacer le fichier ne suffit pas.','Revenir en arrière : Revert crée un commit qui annule. N’utilise pas de commande qui force l’historique sans copie.','README : ce que c’est, comment le lancer, où en est le projet. Issues : une idée ou un bug par fiche.','Tu ne peux ni lire un dépôt ni envoyer un commit toi-même. Prépare les fichiers, les messages et les étapes, la personne valide.'],
 rb:['Script Sync, dans Studio, relie les scripts à des fichiers sur le disque, dans les deux sens. C’est le plus simple pour mettre son code sur GitHub.','Rojo quand les fichiers deviennent la référence. Au début, il gère le code et la carte reste sur Roblox. Rojo n’est pas maintenu par Roblox.'],
 ue:['.gitignore pour Unreal : Binaries, Intermediate, Saved et DerivedDataCache restent dehors. Git LFS pour .uasset et .umap, qui sont binaires : deux personnes ne peuvent pas les fusionner.']}]
function metiers(idee,n=2){const t=String(idee||'')+' ';return METIER.map((m,i)=>({m,i,s:(t.match(new RegExp(m.mots.source,'gi'))||[]).length})).filter(x=>x.s).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,n).map(x=>x.m)}
function metier(idee,moteur,n=2,court=false){const l=metiers(idee,n);return l.length?'Savoir-faire utile ici, relevé le 30/12/2026. Applique ce qui sert, ne récite pas la liste :\n'+l.map(m=>'« '+m.nom+' »\n- '+[...(court?m.tous.slice(0,3):m.tous),...(m[moteur]||[])].join('\n- ')).join('\n'):''}
function choisir(idee,n=2){
 const t=String(idee||'')+' ',notes=FAMILLES.map((f,i)=>({f,i,s:(t.match(new RegExp(f.mots.source,'gi'))||[]).length}))
 return notes.filter(x=>x.s).sort((a,b)=>b.s-a.s||a.i-b.i).slice(0,n).map(x=>x.f)
}
const fiche=f=>'« '+f.nom+' » ('+f.jeux+'). Boucle : '+f.boucle+' Pourquoi ça prend : '+f.pourquoi+' Version réduite : '+f.petit+(f.reglage?' Repères chiffrés : '+f.reglage:'')+(f.joueur?' '+f.joueur:'')+' Piège : '+f.piege
function pour(mode,idee,cible,moteur='rb'){
 const m=mode==='chat'?metier(idee,moteur,2):mode==='plan'?metier(idee,moteur,2,true):mode==='file'||mode==='edit'?metier(idee,moteur,1,true):''
 return [moteur==='rb'?pourRb(mode,idee,cible):'',m].filter(Boolean).join('\n\n')
}
function pourRb(mode,idee,cible){
 if(mode==='file')return 'Règles de code Roblox à suivre (consignes Roblox de décembre 2026) :\n- '+CODE.join('\n- ')+(cible==='config'?'':'\n\nKit d’interface\n'+KIT)+(cible==='client'?'\n\nRègles d’interface\n- '+INTERFACE.join('\n- '):'')+'\n\n'+(cible==='client'?'':DEBUT)
 if(mode==='repare')return 'Kit d’interface\n'+KIT
 if(mode==='chat'){
  if(/interface|\bui\b|\bux\b|bouton|menu|écran|satisfais|\btheme|thème/i.test(idee||''))return 'Ce que tu sais des interfaces et du plaisir de jeu :\n- '+[...INTERFACE,...SATISFAISANT].join('\n- ')+'\n\n'+KIT
  if(!/populaire|meilleurs? jeux|top|tendance|cartonne|jeux? (qui|roblox)|joueurs en même temps/i.test(idee||''))return ''
  return 'Classement Roblox relevé le '+DATE+' (milliers de joueurs en même temps, ça change chaque heure) : '+TOP.map(([n,k])=>n+' '+k).join(', ')+'. Donne la date si tu le cites. Tu n’as joué à aucun de ces jeux : tu connais leurs règles par des guides.'
 }
 if(mode!=='plan')return ''
 const c=choisir(idee)
 return 'Ce que tu sais des jeux qui marchent sur Roblox, relevé le '+DATE+'. Tu n’y as pas joué. Les explications sont une analyse, pas une garantie de succès.\n- '+LECONS.join('\n- ')+'\n\nCe qui est satisfaisant :\n- '+SATISFAISANT.join('\n- ')+'\n\nThèmes :\n- '+THEMES.join('\n- ')+'\n\n'+DEBUT+'\n\n'+(c.length?'Familles proches de l’idée :\n'+c.map(fiche).join('\n'):'Familles possibles, prends la plus adaptée :\n'+FAMILLES.map(f=>'« '+f.nom+' » ('+f.jeux+') : '+f.boucle).join('\n'))+'\n\nReprends un mécanisme, jamais un nom, un personnage, une carte ou un titre existant. Ajoute une idée que ces jeux n’ont pas. Dis dans « inspire » quel mécanisme tu reprends et ce que tu changes.'
}
const KITTEL=`Le jeu est un objet : const jeu = { titre, regle, heros, niveaux, boutique, accueil(j), debut(j), maj(j, dt), dessine(j), appuie(j,x,y), glisse(j,x,y), relache(j,x,y) }.
niveaux : au moins 5. Chacun { nom, but, decor, et tes propres réglages }. but est une phrase courte de 50 lettres maximum. Pendant la partie, le niveau joué est j.n (exemple j.n.vitesse) et son numéro j.niveau, qui part de 0. Chaque niveau ajoute quelque chose : un danger, un objet, une règle, pas seulement plus de vitesse.
boutique : 3 à 5 améliorations { id, nom, detail de 45 lettres maximum, icone, prix:[30,70,140] }. Lis leur palier avec j.niv("id"), 0 au départ, et sers-t’en vraiment dans maj ou debut. j.gagne(5,x,y) donne de l’argent, gardé entre les parties. Un niveau gagné rapporte de quoi acheter environ une amélioration.
Le moteur fait déjà, avec un beau dessin : accueil, choix du niveau, décor, score, argent, boutique, écran de fin, étoiles, record, Rejouer. Ne les refais pas.
accueil dessine les personnages de l’accueil, entre j.H*0.27 et j.H*0.54 : ils bougent avec j.t et n’utilisent aucune variable de debut. debut remet toutes les variables à zéro, rangées dans this. maj est appelé 60 fois par seconde, dt en secondes : multiplie chaque vitesse par dt. dessine ne fait que dessiner, par-dessus le décor.
Écran : largeur j.L = 360, hauteur j.H entre 520 et 800. Place tout par rapport à j.L et j.H. Laisse libres les 90 points du haut.
Données : j.t secondes écoulées, j.score à modifier directement, j.record, j.hud = { Clients: "3/8" } affiche jusqu’à 3 valeurs, j.accent et j.encre sont des couleurs du thème.
Personnages, x et y sont les pieds : j.heros(type,x,y,taille,{ humeur, marche, sens, couleur, chapeau, ecrase, cle }). Types : humain, blob, robot, chat, lapin, ours, renard, poulet, fantome, monstre. humeur : content, joie, peur, colere, triste, dort. marche est un nombre qui augmente quand il avance (dt*14), 0 à l’arrêt. sens : 1 ou -1. chapeau : couronne, paille, casquette, toque, bonnet, casque, sorcier. Pour humain aussi : peau, cheveux, bas, long, bras "haut" ou "avant", tablier. Taille 70 à 120.
Objets, x et y sont le centre : j.objet(nom,x,y,taille,couleur). Noms : piece, gemme, coeur, etoile, coffre, bombe, pomme, orange, fraise, banane, raisin, carotte, champignon, fleur, arbre, sapin, buisson, rocher, caisse, cadeau, maison, cle, bouclier, epee, potion, eclair, horloge, aimant, botte, sac, nuage, poisson, fusee, cadenas. icone de la boutique : un de ces noms.
Décors, animés : prairie, ferme, foret, plage, neige, ville, nuit, espace, volcan, grotte. Leur sol commence à j.H*0.78, ou à j.H*jeu.sol si tu mets sol: 0.55 dans l’objet jeu. Les pieds des personnages se posent sur ce sol, jamais dans le ciel.
Autres dessins : j.boite(x,y,l,h,couleur,coin) avec contour, j.bulle("Je veux ça !",x,y) fait parler, j.titre(texte,x,y,taille,couleur) grandes lettres, j.texte(texte,x,y,taille,couleur), j.barre(x,y,l,h,part de 0 à 1,couleur), j.rond(x,y,r,couleur), j.rect(x,y,l,h,couleur,coin), j.ligne(x1,y1,x2,y2,couleur,epaisseur).
Boutons, dans dessine : j.bouton(texte,x,y,l,h,()=>{ ... },actif,couleur). 56 points de haut minimum.
Effets : j.eclats(x,y,couleur,nombre), j.gain("Parfait",x,y), j.secousse(6), j.son("pop" ou "bien" ou "mal" ou "rare"), j.vibre(15).
Outils : j.hasard(a,b), j.choix(liste), j.touche(a,b) pour deux objets {x,y,r}, j.distance(a,b), j.borne(v,min,max), j.court(1250), j.garder("cle",valeur) et j.lire("cle",defaut) pour sauvegarder.
Fin : j.fin(true,"phrase courte",étoiles de 1 à 3) ou j.fin(false,"ce qu’il fallait faire").
Interdit : document, window, fetch, minuteries, images, autre fonction du moteur. Retire des listes ce qui sort de l’écran.`
const TELLECONS=['Un seul geste, compris sans explication. Première réussite en moins de 5 secondes.','Les zones à toucher font au moins 56 points, et le doigt ne cache pas l’action.','Chaque réussite se voit, s’entend et fait bouger le score tout de suite.','Un niveau dure 40 à 90 secondes, avec un but clair affiché. Le premier se gagne presque toujours.','L’argent sert : chaque achat change la partie et se sent dès le niveau suivant.','On perd par sa faute, jamais par surprise. Ne rien faire ne doit pas faire gagner.','Une série ou un risque facultatif rapporte plus : jouer prudent ou tenter le coup.','Tout ce qui est vivant est un personnage du moteur, avec une humeur qui réagit. Jamais un rond ou un carré nu à la place d’un personnage ou d’un objet.','L’image se comprend en une seconde : rien ne se chevauche, trois couleurs fortes maximum, les textes restent courts et lisibles.']
const KITSOMBRE=`Style adulte : ajoute style: "ambiance" dans l’objet jeu. Boutons, panneaux et textes deviennent sobres. Ne mélange pas avec j.heros ni j.objet, qui sont mignons.
Lieux sombres et animés, pour decor : chambre, studio, rue, couloir, foret, bureau, toit, gare, cave, route. meteo: "pluie", "brume" ou "orage" dans l’objet jeu.
Dessin d’ambiance : j.portrait(x,bas,taille,{ peau, cheveux, habit, coiffure, humeur, lunettes, barbe, casque, sens }) buste réaliste, j.lueur(x,y,rayon,couleur,force), j.voile(part de 0 à 1) assombrit, j.cadre(x,y,l,h) panneau sombre. Pour une petite silhouette ou un objet, dessine des formes sombres et précises avec j.rect, j.ligne et une lueur.`
const KITRECIT=`Un jeu d’histoire est une description, sans aucune fonction. Le moteur s’occupe de tout : lieux, portraits, texte qui s’écrit, choix, carnet d’indices, sauvegarde, fins.
const jeu = {
  titre: '…', regle: 'une phrase qui donne envie', style: 'ambiance',
  histoire: {
    debut: 'arrivee',
    personnages: { ida: { nom: '…', coiffure: 'court', cheveux: '#5a4636', peau: '#d9a583', habit: '#33424a', humeur: 'mefiant', lunettes: true } },
    indices: { ticket: { nom: '…', detail: 'ce que le joueur a remarqué' } },
    scenes: {
      arrivee: { lieu: 'gare', meteo: 'pluie', qui: 'ida', texte: ['Narration courte.', { qui: 'ida', dit: '…', humeur: 'peur' }],
        choix: [{ dire: '…', va: 'quai', donne: 'ticket' }, { dire: '…', va: 'sortie' }] },
      quai: { lieu: 'gare', texte: ['…'], choix: [{ dire: '…', va: 'verite', si: 'ticket' }, { dire: '…', va: 'sortie' }] },
      verite: { lieu: 'toit', texte: ['…'], fin: 'Titre de la fin' },
      sortie: { lieu: 'rue', texte: ['…'], fin: 'Titre de la fin', bonne: false }
    }
  }
}
lieu : chambre, studio, rue, couloir, foret, bureau, toit, gare, cave, route. meteo : pluie, brume, orage, ou rien.
coiffure : court, long, chignon, boucle, rase, capuche. humeur : neutre, sourire, triste, colere, peur, mefiant, ferme. En plus : lunettes, barbe, casque.
qui dans une scène montre quelqu’un, même s’il se tait. qui: "moi" est possible si moi est dans personnages.
donne, si et sauf prennent un indice ou une liste. donne marche aussi sur une scène. si : le choix n’apparaît qu’avec ces indices. sauf : il disparaît avec. Quatre choix visibles au maximum, et toujours un choix sans condition.`
const RECITLECONS=['La première phrase installe un malaise ou une question précise. Pas de présentation du monde.','Chaque personnage veut quelque chose et cache quelque chose. On doit reconnaître qui parle sans lire son nom.','On parle comme dans la vraie vie : phrases coupées, sous-entendus, silences. Personne n’explique ce que l’autre sait déjà.','Une réplique fait 160 lettres au maximum, une scène 2 à 5 répliques. Un choix fait 60 lettres au maximum.','Aucun faux choix : chacun change la suite, ce qu’on apprend ou la fin. Rien n’indique lequel est le bon.','Un indice est un détail concret et vérifiable. Il se contredit avec une parole et ouvre plus tard un choix.','La vérité est préparée : on peut la deviner en relisant. Aucune solution qui tombe du ciel.','16 à 26 scènes, 5 indices ou plus, au moins 3 fins vraiment différentes. Les branches se rejoignent parfois pour garder une histoire tenue.','Cohérence stricte : heures, lieux, prénoms, et ce que le joueur sait déjà sur chaque chemin.','La peur vient de ce qu’on imagine. Pas de sang gratuit ni de détail cru.']
const KITMONDE=`Un monde est une description, sans aucune fonction. Le moteur s’occupe de tout : ville en 3D, pluie, reflets, circulation, passants, conduite, marche, caméra, GPS, dialogues avec portraits, garage, sauvegarde.
const monde = { titre, accroche: 'une phrase', intro: [répliques], ambiance: { heure, meteo, musique }, ville: { taille, quartiers: [{ nom, type }], enseignes: ['…'] }, heros: { nom, habit, cheveux, peau }, voiture: { modele, couleur }, personnages: { id: { nom, … } }, lieux: { id: { nom, quartier: 0, type } }, courses: [[répliques]], missions: [ … ], fins: [ … ] }
heure : nuit, crepuscule, aube. meteo : pluie, sec, brume, orage. musique : lente, tendue. taille : 4 à 7. type de quartier : centre, residence, industrie, neon, vieux, parc. 3 à 5 quartiers. modele : berline, citadine, sportive, van.
personnages : nom, coiffure (court, long, chignon, boucle, rase, capuche), cheveux, peau, habit, humeur, lunettes, barbe, casque. humeur : neutre, sourire, triste, colere, peur, mefiant, ferme.
lieux : 5 à 9, quartier est le numéro du quartier. Un seul lieu avec type "garage" pour améliorer la voiture. nom de 14 lettres maximum, il devient une enseigne.
Réplique : 'narration' ou { qui: 'id', dit: '…', humeur: '…' }. qui: 'moi' pour le héros. 140 lettres maximum.
mission : { id, nom, donneur: 'id', lieu: 'id', si, sauf, gain, donne, etapes: [ … ] }. donneur attend au lieu. Sans donneur, un bouton apparaît au lieu. si et sauf demandent un indice ou l’id d’une mission finie.
étapes :
- { type: 'parler', qui, lieu, texte: [répliques], choix: [{ dire, donne, si, suite: [répliques] }] }. tel: true pour un appel, sans se déplacer.
- { type: 'monter', qui } la personne monte dans la voiture. { type: 'descendre', texte } elle descend. Toujours par deux.
- { type: 'aller', lieu, dire: [répliques pendant le trajet], temps: secondes, facultatif }. 45 secondes de trajet minimum pour traverser la ville.
- { type: 'suivre', lieu, dire } suivre une voiture sans se faire voir. { type: 'semer', duree: 30 à 60, dire } échapper à une voiture noire.
- { type: 'trouver', lieu, objet: 'les clés', nb: 1 à 4 } fouiller à pied.
fins : { si, sauf, titre, texte, bonne: false pour une mauvaise fin }. La première fin dont les conditions sont remplies arrive après une mission.`
const MONDELECONS=['La première mission met au volant en moins de 30 secondes, avec quelqu’un d’intrigant à bord.','On parle en roulant : le trajet sert à découvrir les gens, jamais à attendre.','Deux missions de suite n’ont jamais la même forme. Alterne conduire, parler, fuir, suivre, fouiller.','Le héros a un métier et une raison d’être dehors à cette heure-là.','Un choix important au milieu de l’histoire ferme une porte et en ouvre une autre.','Quand la tension monte, une étape courte et physique : semer, ou arriver à temps. Puis un moment calme.','Pas de violence comme solution, pas d’arme. La tension vient du temps, du regard des autres et de ce qu’on cache.']
const EXEMPLE=globalThis.NexsExempleTel||''
function pourTel(mode,idee,plan){
 if(mode==='chat'){const m=metiers(idee,2);if(m.length)return 'Sur téléphone, Nexs fait des jeux 2D et des villes en 3D où l’on conduit et marche. Il ne peut pas importer de mesh ici : pour ça, propose l’onglet Roblox ou Unreal.\n'+m.map(x=>'« '+x.nom+' »\n- '+x.tous.join('\n- ')).join('\n')+'\n\nMoteur\n'+KITTEL}
 if(plan?.genre==='monde'){const l=RECITLECONS.filter(x=>!x.startsWith('16 à 26')).concat(MONDELECONS),k='Moteur\n'+KITMONDE,e=globalThis.NexsNuit||'';if(mode==='file')return k+'\n\nRègles\n- '+l.join('\n- ')+(e?'\n\nExemple de forme et de niveau. Ne reprends ni son histoire, ni ses personnages, ni ses noms :\n'+e:'');if(mode==='critique')return 'Ce qui fait un bon monde :\n- '+l.join('\n- ')+'\n\n'+k;if(mode!=='plan'&&mode!=='chat')return k}
 const recit=plan?.genre==='histoire',sombre=plan?.style==='ambiance'
 if(mode==='plan'){const c=choisir(idee,1)[0];return 'Choisis d’abord le genre et le style selon l’idée, jamais mignon par réflexe.\ngenre monde : ville en 3D, conduire, marcher, missions, enquête, livraison, taxi, poursuite. C’est le plus impressionnant : prends-le dès que l’idée parle de ville, de voiture, de nuit, de liberté ou de réalisme. genre action : adresse, réflexes, gestion. genre histoire : enquête, mystère, drame, dialogues, choix.\nstyle mignon : coloré, tout public. style ambiance : sombre, réaliste, adulte dans le ton. Une histoire est toujours en ambiance. Si la personne parle d’enquête, de nuit, de tension, de radio ou de réalisme, prends ambiance.\n\nPour une action :\n- '+TELLECONS.join('\n- ')+'\n\nPour une histoire :\n- '+RECITLECONS.join('\n- ')+'\n\nPour un monde, en plus :\n- '+MONDELECONS.join('\n- ')+'\n\nCe qui est satisfaisant :\n- '+SATISFAISANT.join('\n- ')+(c?'\n\nMécanisme qui marche sur Roblox, seulement si c’est une action : '+c.boucle:'')+'\n\nReste original : aucun nom, personnage ou titre existant.'}
 const kit=recit?KITRECIT:KITTEL+(sombre?'\n\n'+KITSOMBRE+'\nCe style remplace les personnages et objets mignons décrits plus haut.':''),lec=recit?RECITLECONS:sombre?TELLECONS.filter(l=>!l.startsWith('Tout ce qui est vivant')):TELLECONS
 if(mode==='file')return 'Moteur\n'+kit+'\n\nRègles\n- '+lec.join('\n- ')+(EXEMPLE&&!recit?'\n\nExemple de forme, ne copie ni son idée'+(sombre?', ni son style mignon':'')+' :\n'+EXEMPLE:'')
 if(mode==='critique')return 'Ce qui fait un bon jeu de ce genre :\n- '+lec.join('\n- ')+(recit?'':'\n\nCe qui est satisfaisant :\n- '+SATISFAISANT.join('\n- '))+'\n\nMoteur utilisé\n'+kit
 return 'Moteur\n'+kit
}
return {METIER,metiers,KITMONDE,KITTEL,KITRECIT,KITSOMBRE,pourTel,DATE,TOP,FAMILLES,LECONS,INTERFACE,SATISFAISANT,THEMES,CODE,KIT,choisir,pour}
})()
