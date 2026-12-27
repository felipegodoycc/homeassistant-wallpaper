# From a scan to a clean 3D model

A raw scan has holes, clutter and broken edges. This is the process, step by step, to turn it into a clean model: light, good from every side, and with parts that glow. It was used for a real home, with an AI assistant doing the work and the person correcting it.

![An invented room made with this process, seen from four sides](img/clean-model.jpg)

**Do you need it?** For the TV, a scan with some areas removed is often enough: start with [my-home.md](my-home.md). Make a clean model if the scan looks bad, or if you want to turn the home in Home Assistant with [3D Floor Plan](https://github.com/felipegodoycc/ha-3d-floor-plan), which does not accept raw scans.

**What you get:** `home.json` with rooms, outer walls, lights and devices, and `home.glb` with everything else. Both work here and in 3D Floor Plan.

## For the assistant

The [rules of my-home.md](my-home.md#rules) apply: work in a private folder outside the repository, ask before you look at images of the home, do not invent, and look at every result.

You need Node, Playwright with Chromium, and internet for three.js. All positions are `x, y, height` in meters, as in `home.json`: `x` to the right and `y` down, seen from above. In a GLB the height is Y, so `y` here is Z there. `design/model.js` converts it for you.

### 1. Collect the sources

| Source | Good for | Not good for |
|---|---|---|
| Scan with textures, such as Scaniverse, as GLB | What there is, its colors and real place | Straight walls, thin things, glass, mirrors, black or shiny objects |
| Apple RoomPlan (LiDAR), as JSON | Walls, doors, windows and heights, already straight | Furniture: it gives boxes, and it misses many |
| The person | What is behind a curtain, what changed, what matters | Exact measurements |

One scan is enough. With both, **combine them**: the structure from RoomPlan, the objects from the scan. Neither is right about everything. RoomPlan says how sure it is of each element; check those with low confidence in the scan.

Ask which clutter should not appear, such as bags, clothes and dishes, and which objects must be there.

### 2. Put the scan straight

Make `scan-home.json` with one large room that covers everything. Keep this file until the end: the tools need its `turn` every time they read the scan.

```json
{ "cut": 1.8, "scan": { "turn": 0 }, "rooms": [{ "id": "all", "area": [0, 0, 8, 8] }] }
```

```sh
node design/plano.js PRIVATE/scan-home.json PRIVATE/scan.glb PRIVATE
```

`cut` takes the ceiling away: lower it if you still see it. Look at `above.png` and change `scan.turn` until the walls follow the grid. Do this before you measure: it moves every position. The tool estimates the corner and the floor and moves them to 0; check with `measure` that the floor is near 0.

### 3. Look at it as if you were there

From above you cannot see what hangs on a wall or stands under a shelf. Look from eye height, from several places in each room:

```sh
node design/model.js look PRIVATE/scan-home.json PRIVATE/scan.glb PRIVATE/look.png "3,3,1.6>0,3,1" "1,4,1.6>4,1,0.8"
```

Each view goes from a point to another. Write a list of what you see in each room, and show it to the person before you model. It is the cheapest moment to find a mistake.

### 4. Measure

```sh
node design/model.js measure PRIVATE/scan-home.json PRIVATE/scan.glb top 1,3,2,4,0,2.1
node design/model.js measure PRIVATE/scan-home.json PRIVATE/scan.glb y- 0,3,2,3,0,2.1 0.1
```

It prints a table with the first surface found from that side, in centimeters. `top` gives heights: use it for furniture. `x-`, `x+`, `y-` and `y+` look at a wall from the side with smaller or larger `x` or `y`: use them for televisions, shelves and wall units. Where the numbers jump, something begins or ends. The last number is the size of each cell, 0.05 if you leave it out.

- `cut` does not change this table. Keep the last height below the ceiling, or `top` finds it.
- A dot means that nothing was found there: it can be empty, a hole in the scan, or outside your limits. Look before you decide.
- Use known sizes to check: a 55-inch television is 1.23 x 0.69 m, a counter is about 0.90 high, a washer is 0.60 wide.

### 5. Add RoomPlan, if there is one

```sh
node design/model.js roomplan PRIVATE/room.json
```

It lists walls, doors, windows, openings and objects, already straight, with the corner at 0, 0 and the floor at 0. Its corner may be another one: add a number of quarter turns, and then the `x,y` where its corner is in the scan.

```sh
node design/model.js roomplan PRIVATE/room.json 1 0.2,0.1
```

Match two walls that are far apart, one in each direction, and check a third thing, such as a door. If one wall fits and the other does not, try another number of turns. If everything is off by the same distance, correct the `x,y`. Differences of a few centimeters are normal.

RoomPlan calls every glass a window. A line of windows outside another one can be a **balcony**: ask.

### 6. Write `home.json`

This is a new file, for the clean model. [`design/example-model.json`](../design/example-model.json) is a complete one.

- **Rooms** reach the middle of the walls, so their inner side gets the light of the room.
- **Outer walls** go here and not in the model, because they are lowered when they are in front. Inner walls also go here. At a window, write the wall only up to its sill.
- **`cut`** is where the walls end, about 2.1. Keep the furniture 2 cm below it: two surfaces at the same height flicker.
- **`"scan": { "clean": true }`** says that the GLB is a clean model.
- **Open spaces:** give the ceiling lights the list of rooms they share, such as `["living", "kitchen"]`. Without it, the light ends in a straight line on the floor.

### 7. Model

Write a file like [`design/example-furniture.mjs`](../design/example-furniture.mjs) in the private folder. It is a function that receives these tools:

| Tool | What it does |
|---|---|
| `box(x0, x1, y0, y1, bottom, top, color, options)` | A box by its limits, which are the ones you measured |
| `cylinder(x, y, bottom, top, radius, color, options)` | A cylinder. `top` in the options is the upper radius, for lamps and pots |
| `picture(width, height, draw, [repeat x, repeat y])` | A color drawn on a canvas: floors, fabrics, screens, frames |
| `fromScan([x0, x1, y0, y1, bottom, top], options)` | A piece of the scan, with its photo from above. `lift` moves it up or down |
| `add(geometry, [x, y, height], color, options)` | Any three.js geometry, with `T` |

Options: `round` (radius of the edges, boxes only), `opacity`, `turn` and `lean` (degrees), and `part`.

What gave good results:

- **Draw it again instead of repairing it.** Closing holes and smoothing the mesh of the scan took longer and still looked broken.
- **Soft furniture is several rounded boxes.** A sofa is a base, a back, two arms and one cushion for each seat. A single block looks like a toy.
- **Draw the floor** as planks or tiles. The photo of the floor has shadows and marks of what you removed.
- **Take colors from the scan**, a little lighter: scans are dark.
- **Small details make it their home:** the frames, the plants, the rug, three screens instead of one.
- **`fromScan` only for what has no simple shape**, such as a pet asleep on the bed. Begin the box just above what it rests on, and leave some margin on the other sides: triangles that cross a limit are left out.
- **Give `part` to every mesh of a device**, with the same name: `washer`, `front-door`, `tv`. That name goes in `item` in `home.json`.

```sh
node design/model.js build PRIVATE/furniture.mjs PRIVATE/home.glb
node design/model.js build PRIVATE/furniture.mjs PRIVATE/home.glb PRIVATE/scan-home.json PRIVATE/scan.glb   # with fromScan
```

Meshes that share color, opacity and part are joined. Make each picture once and use it again. Aim for less than 200,000 triangles and 5 MB. If it is heavier, use fewer rounded edges and smaller pictures.

### 8. Check it from four sides

```sh
node design/model.js around PRIVATE/home.json PRIVATE/home.glb PRIVATE/around.png
```

Compare it with your list of step 3 and look for:

- Objects missing, duplicated, or inside a wall.
- Things that float. What hangs on a wall that was lowered does float: that is expected.
- Triangles or stripes that flicker: two surfaces in the same place.
- A counter, a shelf or a wall that ends before it should.
- Doors on the wrong side.

Show it to the person and **say which parts you guessed**. Expect several rounds: they know their home and you do not. Typical mistakes are a balcony drawn as a second window, a corner counter drawn straight, an object mistaken for the furniture behind it, a television of the wrong size, and a shelf invented from a hole in the scan.

### 9. Lights and devices

Add them to `home.json` as in [my-home.md](my-home.md#the-description-field-by-field), and make the file for the TV:

```sh
node design/plano.js PRIVATE/home.json PRIVATE/home.glb PRIVATE
```

It draws one image for each light and glow. Without a graphics card it can take several minutes: let it finish.

- **Look at `night.png`** with everything on. Lights with different colors must blend, and each one must stay in its rooms.
- A light under a shelf goes just below it, with `end` for a strip and a short `reach`, about 0.5.
- Lower `strength` and `reach` if two ceiling lights in the same space burn the image.
- **Keep the `id` of each point** if the TV already has a plan: the devices are saved under it.

Load it with approval and with a copy of the previous plan, as in [step 4 of my-home.md](my-home.md#4-load-it). For Home Assistant, upload `home.json` and `home.glb` together in **Settings → Devices & services → 3D Floor Plan → Configure**.

### 10. Finish

Tell the person to keep the scan, `scan-home.json`, `home.json`, `furniture.mjs` and `home.glb`: with them, moving a sofa takes minutes. Say what you did not check.

## Try it with the example

This makes the room of the image. It uses nobody's home.

```sh
mkdir -p OUTPUT
node design/model.js build design/example-furniture.mjs OUTPUT/example.glb
node design/model.js around design/example-model.json OUTPUT/example.glb OUTPUT/around.png
```

## If something fails

| What happens | What to do |
|---|---|
| The page did not start | It downloads three.js: check the connection |
| Cannot find module 'playwright' | Install it outside the repository and set `NODE_PATH` to its `node_modules` |
| `there is no furniture "washer"` | No mesh has that `part` in the GLB, or `scan.clean` is missing |
| The model is not over the rooms | A clean model is not moved to the corner: use the same meters in both files |
| An outer wall hides the inside | It is in the model: move it to `walls` in `home.json`. If it is already there, one side must be a room and the other must not: check the `area` of the rooms, and split a wall that is partly inside |
| `fromScan: there is nothing of the scan in that box` | Make the box larger, or check the place with `measure` |
| The inside of a room stays dark | `"window": false`, or its area does not cover it |
| The scan could not be opened | Export it again as GLB without Draco or Meshopt compression |
