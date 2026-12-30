// Atelier d'essai • extrait fictif Unreal Engine 5
#include "Compteur.h"
#include "Kismet/GameplayStatics.h"

void ACompteur::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    TArray<AActor*> Cibles;
    UGameplayStatics::GetAllActorsOfClass(GetWorld(), CibleClasse, Cibles);
    for (AActor* Cible : Cibles)
    {
        if (IsValid(Cible))
        {
            MettreAJour(Cible, DeltaSeconds);
        }
    }
}
