# The floor plan for My home

The **My home** theme (`plano`) shows a picture of your home. Rooms light up with your lights, and sensors show their values where they are.

The app does not draw the plan. You load one JSON file from the phone page: choose the theme, tap **Floor plan file**, then choose the devices of each point and save. The file stays on the TV only.

## The file

```json
{
  "ancho": 1220,
  "alto": 1000,
  "dia": "data:image/webp;base64,...",
  "noche": "data:image/webp;base64,...",
  "piezas": [
    { "id": "living", "nombre": "Living room", "x": 0, "y": 0 }
  ],
  "puntos": [
    { "id": "living-light", "nombre": "Living room light", "x": 400, "y": 500, "luz": ["data:image/webp;base64,..."] },
    { "id": "living-temp", "nombre": "Living room", "pieza": "living", "x": 420, "y": 620 },
    { "id": "washer", "nombre": "Washer", "pieza": "living", "x": 610, "y": 700 }
  ]
}
```

| Field | What it is |
|---|---|
| `ancho`, `alto` | Size of the images in pixels, from 100 to 4000. About 1220 x 1000 fits best |
| `dia` | The home by day. WebP or PNG with a transparent background |
| `noche` | The same view with the lights off. Optional: without it, the day image is used |
| `piezas` | Up to 8 rooms, where the values are written. Without them you only see lights and dots. `x` and `y` are the top left corner of the room's text. Use the empty corners around the home, and leave about 300 pixels of width and 250 of height |
| `puntos` | Up to 60 points. `x` and `y` are pixels from the top left corner |
| `id` | Lowercase letters, numbers and hyphens, 40 at most. Your devices are saved under this name, so keep it if you change the plan |
| `pieza` | The `id` of the room that shows this point's values |
| `luz` | Only for lights, up to 4 images: what that light adds, on a black background. It is blended over the plan when the light is on |

All images must be embedded and have the same size and view. The file can be up to 8 MB.

## What you see

Lights with `luz` light up their room and have no text or line. You can add up to 10 devices to each of these points.

Everything else is written next to its room:

- The first temperature sensor of the room is the large number. A second sensor in the same point, such as humidity, goes next to it.
- Up to 4 lines follow: alerts first, then what is on, then other values such as a battery level.
- A blue line joins each device that is on with its place on the plan. A yellow line does the same for open doors and windows, leaks and the alerts you set in **Devices**.
- Motion and presence sensors only show a dot while they detect someone.

Points without `luz` take up to 4 devices. The first one decides how the point looks and the sensors after it add their values, such as the time left next to the washer.

Devices that are not on the plan appear below the clock while they are on or have an alert.

## How to make the images

Any tool that gives you the same view several times works: a 3D model, a floor plan app or a drawing. Export it once by day, once dark, and once for each light with everything else black.

A LiDAR scan from a phone, exported as GLB, is a good start. Scans have holes and clutter, so expect to redraw some furniture. `design/capturas.js` draws a small invented home in this format, which you can use as an example.

The file shows the inside of your home. Do not publish it or attach it to an issue.
