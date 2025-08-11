from json import load
from PIL import Image
from os import mkdir
from multiprocessing import Pool

def generate_zoom(tile_data: dict, zoom_level: int = None):
    if zoom_level is None:
        zoom_level = tile_data["zoom"]
    
    if zoom_level == 11:
        return

    output = Image.new("RGBA", (1000, 1000))

    for subtile in tile_data["subtiles"]:
        generate_zoom(subtile, zoom_level + 1)

    path_prefix = "maps/colorized" if zoom_level == 10 else f"maps/zoom/{zoom_level+1}"

    upper_left = Image.open(f"{path_prefix}/{tile_data["subtiles"][0]["x"]}-{tile_data["subtiles"][0]["y"]}.png").resize((500, 500), Image.Resampling.BOX)
    output.paste(upper_left, (0, 0, upper_left.size[0], upper_left.size[1]))

    upper_right = Image.open(f"{path_prefix}/{tile_data["subtiles"][1]["x"]}-{tile_data["subtiles"][1]["y"]}.png").resize((500, 500), Image.Resampling.BOX)
    output.paste(upper_right, (500, 0, 500 + upper_right.size[0], upper_right.size[1]))
    
    lower_left = Image.open(f"{path_prefix}/{tile_data["subtiles"][2]["x"]}-{tile_data["subtiles"][2]["y"]}.png").resize((500, 500), Image.Resampling.BOX)
    output.paste(lower_left, (0, 500, lower_left.size[0], 500 + lower_left.size[1]))
    
    lower_right = Image.open(f"{path_prefix}/{tile_data["subtiles"][3]["x"]}-{tile_data["subtiles"][3]["y"]}.png").resize((500, 500), Image.Resampling.BOX)
    output.paste(lower_right, (500, 500, 500 + lower_right.size[0], 500 + lower_right.size[1]))

    output_path = f"maps/zoom/{zoom_level}/{tile_data["x"]}-{tile_data["y"]}.png"
    
    try:
        mkdir(f"maps/zoom/{zoom_level}")
    except Exception:
        pass

    print(f"[Write] Saving {output_path}")
    output.save(output_path)

if __name__ == "__main__":
    with open("./struct.json", "r") as file:
        map_data = load(file)

        with Pool(len(map_data)) as pool:
            pool.map(generate_zoom, map_data)

        # Build final render