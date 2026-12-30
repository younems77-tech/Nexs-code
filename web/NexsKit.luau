-- NexsKit : interface et effets prêts à l'emploi. Écrit à la main, jamais par l'IA.
local Kit = {}

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local GuiService = game:GetService("GuiService")
local Lighting = game:GetService("Lighting")

local rgb = Color3.fromRGB
local BLANC = rgb(255, 255, 255)
local GRIS = rgb(120, 124, 134)
local ROUGE = rgb(255, 92, 92)

-- Les mêmes couleurs partout pour la même rareté.
Kit.Raretes = {
  Commun = rgb(190, 196, 206),
  Rare = rgb(74, 163, 255),
  Epique = rgb(178, 102, 255),
  Legendaire = rgb(255, 184, 46),
  Mythique = rgb(255, 82, 120),
}

Kit.Themes = {
  Cartoon = { fond = rgb(38, 52, 92), accent = rgb(88, 214, 92), texte = BLANC, police = Enum.Font.FredokaOne, rond = 16, heure = 14, brume = rgb(190, 225, 255), loin = 900, sol = rgb(112, 200, 92) },
  Nature = { fond = rgb(36, 62, 44), accent = rgb(255, 196, 64), texte = BLANC, police = Enum.Font.FredokaOne, rond = 14, heure = 9, brume = rgb(214, 236, 200), loin = 700, sol = rgb(96, 158, 78) },
  Volcan = { fond = rgb(58, 26, 28), accent = rgb(255, 122, 48), texte = BLANC, police = Enum.Font.GothamBold, rond = 10, heure = 18, brume = rgb(120, 54, 40), loin = 520, sol = rgb(70, 58, 60) },
  Glace = { fond = rgb(32, 58, 88), accent = rgb(122, 222, 255), texte = BLANC, police = Enum.Font.FredokaOne, rond = 14, heure = 11, brume = rgb(222, 240, 255), loin = 600, sol = rgb(226, 240, 250) },
  Neon = { fond = rgb(22, 18, 44), accent = rgb(255, 72, 196), texte = BLANC, police = Enum.Font.GothamBold, rond = 8, heure = 0, brume = rgb(40, 24, 84), loin = 650, sol = rgb(40, 38, 70) },
  Sombre = { fond = rgb(18, 20, 24), accent = rgb(216, 206, 164), texte = rgb(236, 236, 228), police = Enum.Font.GothamMedium, rond = 4, heure = 1, brume = rgb(16, 18, 24), loin = 160, sol = rgb(54, 58, 52) },
}

function Kit.theme(nom)
  return Kit.Themes[nom] or Kit.Themes.Cartoon
end

-- 1250 devient 1.25K, 3400000 devient 3.4M.
function Kit.court(n)
  n = tonumber(n) or 0
  local signe = if n < 0 then "-" else ""
  n = math.abs(n)
  local unites = { "", "K", "M", "B", "T", "Qa", "Qi" }
  local i = 1
  while n >= 1000 and i < #unites do
    n /= 1000
    i += 1
  end
  if i == 1 then
    return signe .. tostring(math.floor(n))
  end
  local t = string.format("%.2f", math.floor(n * 100) / 100)
  t = string.gsub(t, "0+$", "")
  t = string.gsub(t, "%.$", "")
  return signe .. t .. unites[i]
end

-- À appeler une fois côté serveur : ciel, lumière et brume du thème.
function Kit.ambiance(nom)
  local t = Kit.theme(nom)
  Lighting.ClockTime = t.heure
  Lighting.FogColor = t.brume
  Lighting.FogStart = t.loin * 0.35
  Lighting.FogEnd = t.loin
  Lighting.OutdoorAmbient = t.brume:Lerp(rgb(110, 110, 110), 0.5)
  return t
end

local function creer(classe, proprietes, parent)
  local o = Instance.new(classe)
  for k, v in proprietes do
    o[k] = v
  end
  o.Parent = parent
  return o
end

local function calme()
  return GuiService.ReducedMotionEnabled
end

local function animer(objet, duree, but, style, sens)
  local info = TweenInfo.new(if calme() then 0.01 else duree, style or Enum.EasingStyle.Quad, sens or Enum.EasingDirection.Out)
  local tw = TweenService:Create(objet, info, but)
  tw:Play()
  return tw
end

local function rebond(echelle, force)
  if calme() then return end
  echelle.Scale = force or 1.15
  animer(echelle, 0.28, { Scale = 1 }, Enum.EasingStyle.Back)
end

-- À appeler une fois côté joueur. Renvoie toutes les fonctions d'interface.
function Kit.demarrer(nomTheme)
  local t = Kit.theme(nomTheme)
  local joueur = Players.LocalPlayer
  assert(joueur, "Kit.demarrer s'utilise dans un LocalScript")
  local ui = {}

  local ecran = creer("ScreenGui", { Name = "NexsInterface", ResetOnSpawn = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling }, joueur:WaitForChild("PlayerGui"))

  local function habiller(objet, couleur)
    creer("UICorner", { CornerRadius = UDim.new(0, t.rond) }, objet)
    creer("UIStroke", { Color = couleur or t.accent, Thickness = 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, objet)
  end

  local function texte(parent, contenu, taille, proprietes)
    local l = creer("TextLabel", { BackgroundTransparency = 1, Size = UDim2.fromScale(1, 1), Font = t.police, Text = contenu, TextColor3 = t.texte, TextSize = taille, TextWrapped = true }, parent)
    creer("UIStroke", { Color = rgb(0, 0, 0), Thickness = 1.5, Transparency = 0.35 }, l)
    for k, v in proprietes or {} do
      l[k] = v
    end
    return l
  end

  local function son(hauteur, volume)
    local s = creer("Sound", { SoundId = "rbxasset://sounds/electronicpingshort.wav", Volume = volume or 0.25, PlaybackSpeed = hauteur or 1 }, ecran)
    s.Ended:Once(function() s:Destroy() end)
    s:Play()
    task.delay(3, function() s:Destroy() end)
  end

  -- Compteurs en haut à gauche, loin des pouces.
  local pile = creer("Frame", { Name = "Compteurs", BackgroundTransparency = 1, Position = UDim2.new(0, 12, 0, 60), Size = UDim2.fromOffset(170, 200) }, ecran)
  creer("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, pile)

  -- Renvoie une fonction : met(valeur). Le nombre défile jusqu'à la nouvelle valeur.
  function ui.compteur(nom, couleur)
    local cadre = creer("Frame", { Name = nom, BackgroundColor3 = t.fond, BackgroundTransparency = 0.15, Size = UDim2.fromOffset(164, 38) }, pile)
    habiller(cadre, couleur)
    local echelle = creer("UIScale", {}, cadre)
    texte(cadre, nom, 14, { Position = UDim2.fromOffset(10, 0), Size = UDim2.new(0.5, -10, 1, 0), TextXAlignment = Enum.TextXAlignment.Left })
    local valeur = texte(cadre, "0", 20, { Position = UDim2.fromScale(0.5, 0), Size = UDim2.new(0.5, -10, 1, 0), TextXAlignment = Enum.TextXAlignment.Right, TextColor3 = couleur or t.accent })
    local actuel, passage = 0, 0
    return function(cible)
      cible = tonumber(cible) or 0
      if cible == actuel then return end
      passage += 1
      local moi, depart = passage, actuel
      actuel = cible
      if cible > depart then rebond(echelle, 1.12) end
      task.spawn(function()
        for i = 1, 12 do
          if moi ~= passage then return end
          valeur.Text = Kit.court(depart + (cible - depart) * i / 12)
          task.wait(0.02)
        end
        if moi == passage then valeur.Text = Kit.court(cible) end
      end)
    end
  end

  -- Un seul but affiché, en haut au centre. progression entre 0 et 1, facultative.
  local but = creer("Frame", { Name = "Objectif", AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = t.fond, BackgroundTransparency = 0.15, Position = UDim2.new(0.5, 0, 0, 8), Size = UDim2.new(0.36, 0, 0, 44), Visible = false }, ecran)
  creer("UISizeConstraint", { MinSize = Vector2.new(190, 44), MaxSize = Vector2.new(420, 44) }, but)
  habiller(but)
  local barre = creer("Frame", { BackgroundColor3 = t.accent, BorderSizePixel = 0, AnchorPoint = Vector2.new(0, 1), Position = UDim2.new(0, 8, 1, -5), Size = UDim2.new(0, 0, 0, 6) }, but)
  creer("UICorner", { CornerRadius = UDim.new(1, 0) }, barre)
  local butTexte = texte(but, "", 16, { Position = UDim2.fromOffset(8, 0), Size = UDim2.new(1, -16, 1, -10) })
  local butEchelle = creer("UIScale", {}, but)
  function ui.objectif(contenu, progression)
    but.Visible = contenu ~= nil and contenu ~= ""
    if butTexte.Text ~= contenu then
      butTexte.Text = contenu or ""
      rebond(butEchelle, 1.08)
    end
    local p = math.clamp(tonumber(progression) or 0, 0, 1)
    animer(barre, 0.25, { Size = UDim2.new(p, -16 * p, 0, 6) })
  end

  -- Bouton principal, en bas au centre. Renvoie le bouton.
  local actions = creer("Frame", { Name = "Actions", AnchorPoint = Vector2.new(0.5, 1), BackgroundTransparency = 1, Position = UDim2.new(0.5, 0, 1, -16), Size = UDim2.new(0.5, 0, 0, 58) }, ecran)
  creer("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 10), SortOrder = Enum.SortOrder.LayoutOrder }, actions)
  local function appui(b, action)
    local echelle = creer("UIScale", {}, b)
    b.Activated:Connect(function()
      if not calme() then
        echelle.Scale = 0.9
        animer(echelle, 0.18, { Scale = 1 }, Enum.EasingStyle.Back)
      end
      son(1.1, 0.18)
      if action then action(b) end
    end)
  end
  function ui.bouton(contenu, action, couleur)
    local b = creer("TextButton", { AutoButtonColor = true, BackgroundColor3 = couleur or t.accent, Font = t.police, Size = UDim2.fromOffset(150, 54), Text = contenu, TextColor3 = rgb(20, 22, 28), TextSize = 20, TextWrapped = true }, actions)
    habiller(b, BLANC)
    appui(b, action)
    return b
  end

  -- Petit texte qui monte et disparaît : ui.gain("+5").
  function ui.gain(contenu, couleur)
    local x = 0.5 + (math.random() - 0.5) * 0.16
    local l = texte(ecran, contenu, 30, { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(x, 0.56), Size = UDim2.fromOffset(220, 40), TextColor3 = couleur or t.accent })
    local trait = l:FindFirstChildOfClass("UIStroke")
    animer(l, 0.8, { Position = UDim2.fromScale(x, 0.42), TextTransparency = 1 })
    if trait then animer(trait, 0.8, { Transparency = 1 }) end
    son(1 + math.random() * 0.25)
    task.delay(0.9, function() l:Destroy() end)
  end

  -- Message court. genre : "bien", "mal" ou rien.
  local dernier
  function ui.message(contenu, genre)
    if dernier then dernier:Destroy() end
    local couleur = if genre == "mal" then ROUGE else t.accent
    local cadre = creer("Frame", { Name = "Message", AnchorPoint = Vector2.new(0.5, 0), BackgroundColor3 = t.fond, BackgroundTransparency = 0.1, Position = UDim2.fromScale(0.5, 0.24), Size = UDim2.new(0.5, 0, 0, 40) }, ecran)
    creer("UISizeConstraint", { MinSize = Vector2.new(200, 40), MaxSize = Vector2.new(460, 60) }, cadre)
    habiller(cadre, couleur)
    rebond(creer("UIScale", {}, cadre), 0.8)
    texte(cadre, contenu, 17, { Position = UDim2.fromOffset(8, 0), Size = UDim2.new(1, -16, 1, 0) })
    dernier = cadre
    if genre == "mal" then son(0.6) end
    task.delay(2.6, function()
      if dernier == cadre then dernier = nil end
      cadre:Destroy()
    end)
  end

  -- Carte de découverte. rarete : une clé de Kit.Raretes. detail : bonus, record ou chance réelle.
  function ui.decouverte(nom, rarete, detail)
    local couleur = Kit.Raretes[rarete] or Kit.Raretes.Commun
    local carte = creer("Frame", { Name = "Decouverte", AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = t.fond, Position = UDim2.fromScale(0.5, 0.4), Size = UDim2.fromOffset(250, 130) }, ecran)
    habiller(carte, couleur)
    local echelle = creer("UIScale", { Scale = 0.2 }, carte)
    texte(carte, string.upper(tostring(rarete)), 16, { Position = UDim2.fromOffset(0, 10), Size = UDim2.new(1, 0, 0, 20), TextColor3 = couleur })
    texte(carte, nom, 26, { Position = UDim2.fromOffset(8, 34), Size = UDim2.new(1, -16, 0, 50) })
    texte(carte, detail or "", 15, { Position = UDim2.fromOffset(8, 92), Size = UDim2.new(1, -16, 0, 26) })
    animer(echelle, 0.4, { Scale = 1 }, Enum.EasingStyle.Back)
    for i = 1, if rarete == "Commun" then 1 else 3 do
      task.delay((i - 1) * 0.12, son, 0.9 + i * 0.2)
    end
    task.delay(2.4, function()
      animer(echelle, 0.2, { Scale = 0 }, Enum.EasingStyle.Quad, Enum.EasingDirection.In)
      task.wait(0.25)
      carte:Destroy()
    end)
  end

  -- Flèche au-dessus d'un objet du monde. ui.fleche(nil) l'enlève.
  local fleche
  function ui.fleche(cible, contenu)
    if fleche then
      fleche:Destroy()
      fleche = nil
    end
    if not cible then return end
    fleche = creer("BillboardGui", { Adornee = cible, AlwaysOnTop = true, Size = UDim2.fromOffset(160, 60), StudsOffsetWorldSpace = Vector3.new(0, 6, 0) }, ecran)
    local l = texte(fleche, (contenu or "ICI") .. "\n▼", 20, { TextColor3 = t.accent, AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5) })
    if not calme() then
      TweenService:Create(l, TweenInfo.new(0.5, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), { Position = UDim2.fromScale(0.5, 0.35) }):Play()
    end
  end

  -- Panneau avec une croix. lignes : { { nom, detail, prix, action } }. argent() renvoie l'argent du joueur.
  function ui.panneau(titre, lignes, argent)
    local ancien = ecran:FindFirstChild("Panneau")
    if ancien then ancien:Destroy() end
    local fond = creer("Frame", { Name = "Panneau", AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = t.fond, Position = UDim2.fromScale(0.5, 0.48), Size = UDim2.fromScale(0.62, 0.66), ZIndex = 5 }, ecran)
    creer("UISizeConstraint", { MinSize = Vector2.new(270, 190), MaxSize = Vector2.new(520, 430) }, fond)
    habiller(fond)
    rebond(creer("UIScale", {}, fond), 0.85)
    texte(fond, titre, 24, { Position = UDim2.fromOffset(14, 6), Size = UDim2.new(1, -74, 0, 40), TextXAlignment = Enum.TextXAlignment.Left })
    local croix = creer("TextButton", { AnchorPoint = Vector2.new(1, 0), BackgroundColor3 = ROUGE, Font = t.police, Position = UDim2.new(1, -6, 0, 6), Size = UDim2.fromOffset(44, 44), Text = "X", TextColor3 = BLANC, TextSize = 22 }, fond)
    habiller(croix, BLANC)
    croix.Activated:Connect(function() fond:Destroy() end)
    local liste = creer("ScrollingFrame", { AutomaticCanvasSize = Enum.AutomaticSize.Y, BackgroundTransparency = 1, BorderSizePixel = 0, CanvasSize = UDim2.new(), Position = UDim2.fromOffset(12, 56), ScrollBarThickness = 6, Size = UDim2.new(1, -24, 1, -66) }, fond)
    creer("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, liste)
    for i, ligne in lignes do
      local rang = creer("Frame", { BackgroundColor3 = t.fond:Lerp(BLANC, 0.1), LayoutOrder = i, Size = UDim2.new(1, -10, 0, 58) }, liste)
      creer("UICorner", { CornerRadius = UDim.new(0, t.rond) }, rang)
      texte(rang, ligne.nom or "", 18, { Position = UDim2.fromOffset(12, 6), Size = UDim2.new(1, -136, 0, 24), TextXAlignment = Enum.TextXAlignment.Left })
      texte(rang, ligne.detail or "", 13, { Position = UDim2.fromOffset(12, 30), Size = UDim2.new(1, -136, 0, 22), TextXAlignment = Enum.TextXAlignment.Left })
      local prix = tonumber(ligne.prix)
      local assez = not prix or not argent or (tonumber(argent()) or 0) >= prix
      local b = creer("TextButton", { AnchorPoint = Vector2.new(1, 0.5), BackgroundColor3 = if assez then t.accent else GRIS, Font = t.police, Position = UDim2.new(1, -8, 0.5, 0), Size = UDim2.fromOffset(106, 44), Text = if prix then Kit.court(prix) else "OK", TextColor3 = if assez then rgb(20, 22, 28) else ROUGE, TextSize = 18 }, rang)
      creer("UICorner", { CornerRadius = UDim.new(0, t.rond) }, b)
      appui(b, function()
        if prix and argent and (tonumber(argent()) or 0) < prix then
          ui.message("Il te manque " .. Kit.court(prix - (tonumber(argent()) or 0)), "mal")
        elseif ligne.action then
          ligne.action()
        end
      end)
    end
    return fond
  end

  return ui
end

return Kit
