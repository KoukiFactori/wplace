import { writeFileSync } from "node:fs"

const transform = (arr, toZoom = 11) => arr.flatMap(coord => {
    const [zoom, x, y] = coord.split("/").map(x => parseInt(x))

    if (zoom >= 11) return coord;
    const newZoom = zoom + 1;

    const zoomed = [
        `${newZoom}/${x*2}/${y*2}`,   `${newZoom}/${x*2+1}/${y*2}`,
        `${newZoom}/${x*2}/${y*2+1}`, `${newZoom}/${x*2+1}/${y*2+1}`
    ]

    if (newZoom != toZoom)
        return transform(zoomed, toZoom);

    return zoomed;
})

function transformObj(arr, toZoom = 11) {
    return arr.map(coord => {
        const [zoom, x, y] = coord.split("/").map(x => parseInt(x));
        if (zoom >= 11) {
            return { x, y, zoom };
        }

        const newZoom = zoom + 1;

        const zoomed = [
            `${newZoom}/${x*2}/${y*2}`,   `${newZoom}/${x*2+1}/${y*2}`,
            `${newZoom}/${x*2}/${y*2+1}`, `${newZoom}/${x*2+1}/${y*2+1}`
        ]

        return {
            zoom, x, y,
            subtiles: transformObj(zoomed)
        }
    })
}

// La flemme de prendre un truc plus précis
let base = [
    "6/31/21", "6/32/21", "6/33/21",
    "6/31/22", "6/32/22", "6/33/22",
    "6/31/23", "6/32/23", "6/33/23"
];

writeFileSync(
    'map.json',
    JSON.stringify(transform(base, 11).map(tileset => {
        const [_, x, y] = tileset.split("/");
        return `https://backend.wplace.live/files/s0/tiles/${x}/${y}.png`
    }))
)

writeFileSync(
    'struct.json',
    JSON.stringify(transformObj(base, 11))
)