# The floor plan for My home

The **My home** theme (`plano`) shows a picture of your home. Rooms light up with your lights, and sensors show their values where they are.

The app does not draw the plan. You load one JSON file from the phone page: choose the theme, tap **Floor plan file**, then choose the devices of each point and save. The file stays on the TV only.

## The file

```json
{
  "ancho": 960,
  "alto": 1000,
  "dia": "data:image/webp;base64,...",
  "noche": "data:image/webp;base64,...",
  "puntos": [
    { "id": "living-light", "nombre": "Living room light", "x": 400, "y": 500, "luz": ["data:image/webp;base64,..."] },
    { "id": "living", "nombre": "Living room", "x": 420, "y": 620 }
  ]
}
```

| Field | What it is |
|---|---|
| `ancho`, `alto` | Size of the images in pixels, from 100 to 4000. About 960 x 1000 fits best |
| `dia` | The home by day. WebP or PNG with a transparent background |
| `noche` | The same view with the lights off. Optional: without it, the day image is used |
| `puntos` | Up to 60 points. `x` and `y` are pixels from the top left corner |
| `id` | Lowercase letters, numbers and hyphens, 40 at most. Your devices are saved under this name, so keep it if you change the plan |
| `luz` | Only for lights, up to 4 images: what that light adds, on a black background. It is blended over the plan when the light is on |

All images must be embedded and have the same size and view. The file can be up to 8 MB.

## What each point shows

The first device decides how the point looks:

| First device | What you see |
|---|---|
| A light, in a point with `luz` | The room lights up. You can add up to 10 |
| A temperature sensor | The temperature and the name of the point |
| Another sensor with a unit | Its value |
| Anything else | An icon while it is on, a small dot while it is off. An open door or a leak is yellow |

Points without `luz` take up to 4 devices. The sensors after the first add their values: humidity under the temperature, or watts next to the washer's icon.

## How to make the images

Any tool that gives you the same view several times works: a 3D model, a floor plan app or a drawing. Export it once by day, once dark, and once for each light with everything else black.

A LiDAR scan from a phone, exported as GLB, is a good start. Scans have holes and clutter, so expect to redraw some furniture. `design/capturas.js` draws a small invented home in this format, which you can use as an example.

The file shows the inside of your home. Do not publish it or attach it to an issue.
