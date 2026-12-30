-- Atelier d'essai • Fichier fictif
-- Un point par seconde pour chaque joueur en ligne.
local Players = game:GetService("Players")

local function ajouterPoint(joueur)
    local score = joueur:FindFirstChild("Score")
    score.Value += 1
end

while true do
    for _, joueur in Players:GetPlayers() do
        ajouterPoint(joueur)
    end
end
