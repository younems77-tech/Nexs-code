"""À exécuter manuellement dans Unreal Editor. Crée un rapport, sans modifier la scène."""
import json
from pathlib import Path
from datetime import datetime
import unreal


def report():
    result = {"engine": unreal.SystemLibrary.get_engine_version(),
              "actors": [], "assets": [], "warnings": []}
    world = unreal.get_editor_subsystem(unreal.EditorActorSubsystem)
    for actor in world.get_selected_level_actors():
        loc = actor.get_actor_location()
        result["actors"].append({
            "name": actor.get_actor_label(), "class": actor.get_class().get_path_name(),
            "location_cm": [loc.x, loc.y, loc.z],
            "components": [c.get_class().get_name() for c in actor.get_components_by_class(unreal.ActorComponent)]
        })
    try:
        assets = unreal.EditorUtilityLibrary.get_selected_assets()
    except Exception as exc:
        result["warnings"].append(str(exc))
        assets = []
    for asset in assets:
        path = asset.get_path_name()
        item = {"path": path, "class": asset.get_class().get_name()}
        result["assets"].append(item)
        try:
            reg = unreal.AssetRegistryHelpers.get_asset_registry()
            opts = unreal.AssetRegistryDependencyOptions(
                include_hard_package_references=True, include_soft_package_references=True)
            dependencies = reg.get_dependencies(path.split(".")[0], opts) or []
            item["references"] = sorted(str(x) for x in dependencies)
        except Exception as exc:
            result["warnings"].append(str(exc))
    folder = Path(unreal.Paths.convert_relative_path_to_full(unreal.Paths.project_saved_dir())) / "NEXS"
    folder.mkdir(exist_ok=True, parents=True)
    file = folder / ("selection-" + datetime.now().strftime("%Y%m%d-%H%M%S-%f") + ".json")
    with file.open("x", encoding="utf-8") as out:
        json.dump(result, out, ensure_ascii=False, indent=2)
    unreal.log("NEXS | " + str(file))


report()
