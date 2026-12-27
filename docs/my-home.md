# Make the floor plan for My home

[Español](my-home.es.md)

The **My home** theme shows your own home, lit by your lights. This guide takes you from a scan, a floor plan on paper or a tape measure to the file the TV needs.

| You describe the home in meters | You get the file for the TV |
|---|---|
| ![An invented home from above, with a grid in meters, four rooms, furniture and dots for lights and devices](img/my-home-above.jpg) | ![The same home at night with every light and device on](img/my-home-night.jpg) |

- [For people](#for-people): do it yourself in the browser.
- [With an AI assistant](#with-an-ai-assistant): give it the measurements and tell it what to correct.
- [The description, field by field](#the-description-field-by-field).

## For people

You need HA Wallpaper [installed on the TV](../README.md#install), and a computer with Chrome, Edge or Firefox and an internet connection. The page downloads a drawing library, three.js, when it opens. It does not upload anything.

### 1. Choose how to start

| You have | What to do |
|---|---|
| A floor plan with measurements, on paper or PDF | Use its measurements. This gives the cleanest result |
| Nothing | Measure each room's width and depth, and the large furniture. A sketch with an error of 10 cm looks fine on the TV |
| A phone that scans rooms in 3D | Scan the home, for example with [Scaniverse](https://nianticspatial.com/products/scaniverse), and export it as **GLB**. It looks more real, but scans have holes and clutter, and show whatever was in the room |

**Which app to use:** we suggest [Scaniverse](https://nianticspatial.com/products/scaniverse), for iPhone and Android. It is the one used for the real home this theme was tested with, and it exports to GLB. Scan as a **mesh**, not as a splat, and export the model as GLB.

Other apps also work if they export a mesh with textures as GLB. Check it before you scan, because export options change and some are paid. Whichever you use, read its privacy settings first: some apps upload the scan to their own servers.

Tips for scanning: turn on all the lights, open the inner doors, pick things up from the floor, and walk slowly along the walls.

### 2. Open the tool

Open the **[floor plan tool](https://felipegodoycc.github.io/homeassistant-wallpaper/)**. Your scan and your description stay in your browser. You will see a text on the left, the **description**, and the result on the right.

To start from a complete home, choose **See an example**. It is the home in the images above.

The tool is the file `design/plano.html` of this repository. You can also download it and open it from your computer; then load `design/example-home.json` with **Open description**.

If you have a scan, choose **Add a scan (.glb)**. You see it from above, with a grid in meters.

### 3. Write the rooms

Choose **From above, with meters**. Everything is measured in meters from one corner of the home: `x` to the right, `y` down, and height from the floor.

```json
"rooms": [
  { "id": "living", "name": "Living room", "area": [0, 3.6, 4.6, 3.9] },
  { "id": "bathroom", "name": "Bathroom", "area": [4.6, 0, 3.2, 3.6], "window": false }
]
```

`area` is `[x, y, width, depth]`. An L-shaped room is a list of rectangles. `"window": false` is for rooms without a window, which stay dark until you turn on a light.

Click on the image to read the position of any place. The result changes as you type, and if something is wrong the message below the text says where.

**With a scan**, draw the rooms over it. Then:

- If it is crooked, turn it with `"scan": { "turn": 12 }`, in degrees.
- What is outside the rooms is removed by itself. For clutter inside them, add areas to `remove`: `"scan": { "remove": [{ "area": [1, 2, 0.6, 0.6], "z": [0.05, 1] }] }`. `z` is from what height to what height.
- Where the scan has a bad piece of furniture, remove it like that and draw a simple one in its place.
- If the whole scan looks bad, make a clean model from it: [clean-model.md](clean-model.md) has every step, for you or your assistant.

### 4. Add walls and furniture

```json
"walls": [{ "from": [0, 0], "to": [7.8, 0] }],
"furniture": [{ "id": "washer", "area": [7.0, 0.2, 0.62, 0.6], "height": 0.86, "color": "#d9dcdf" }]
```

Choose **On the TV** to see it as it will look. The walls nearest to you hide the rooms: leave them out, or make them very low with `"height": 0.12`. To look at the home from another corner, change `"view": { "turn": 45 }` to 135, 225 or 315.

With a scan you usually do not need either.

### 5. Add lights and devices

```json
"lights": [
  { "id": "living-light", "name": "Living room light", "room": "living", "at": [2.2, 5.5, 2.2], "color": "#ffbe73" }
],
"devices": [
  { "id": "living-temp", "name": "Living room", "room": "living", "at": [3.0, 6.9, 0] },
  { "id": "washer", "name": "Washer", "room": "bathroom", "at": [7.3, 0.8, 0.5], "item": "washer", "glow": "#7fd4ff" }
]
```

`lights` light up their room. `devices` are the sensors and devices that show a value or an alert. The names are only to recognize them: you choose the Home Assistant devices later, on the phone.

Use the buttons under the image to turn on the lights, and the devices with `glow` or `figure`, and **Night** to see them in the dark.

### 6. Save the file and load it on the TV

1. Choose **Save description**. Keep that `home.json`: you need it to change something later.
2. Choose **Save the file for the TV**. You get `floor-plan.json`.
3. Send `floor-plan.json` to your phone, in a private way.
4. Open HA Wallpaper on the TV and scan the QR code.
5. Choose the **My home** theme and tap **Floor plan file**.
6. Open **Points on the plan**, choose the devices of each point and tap **Save to the TV**.

If you make a new plan later, keep the same `id` for each point and you will not have to choose the devices again.

### If something goes wrong

| What you see | What to do |
|---|---|
| The page stays empty | It could not download three.js. Check the connection, and any blocker for `cdn.jsdelivr.net` |
| The scan could not be opened | Export it again as GLB without compression (Draco or Meshopt) |
| The scan looks tiny or huge | It is not in meters. Export it again in meters |
| The scan is lying on its side | Export it with the Y axis up |
| The floor of the scan is too high or low | Move it with `"scan": { "z": 0.1 }`, in meters. `x` and `y` also work |
| The scan disappears in **On the TV** | It is outside the rooms. Draw the rooms over it first |
| You cannot see inside the rooms | Lower `cut`, the height where the home is cut, for example to `1.2` |
| A light is too strong or reaches too far | Lower its `strength` (normal is 1) or its `reach` (meters) |
| The room values cover the plan | Set their position with `"label": [x, y]`, or make the home smaller with `"view": { "zoom": 0.9 }` |
| The file is over 8 MB | Use Chrome, Edge or Firefox: other browsers may not save WebP images |

### Privacy

The scan, `home.json` and `floor-plan.json` show the inside of your home. Do not publish them, and do not attach them to an issue. The app keeps the plan only on the TV.

## With an AI assistant

Open this repository on your computer with Claude Code, Codex or another assistant that reads `AGENTS.md`, and write: **"Help me make the floor plan of my home"**. Have the measurements ready, or the GLB file, and a list of your lights and sensors with their place.

The assistant's provider may receive what you share with it, including images of the scan. If you do not want that, follow the steps above yourself.

### For the assistant

#### Rules

1. The scan, the description and the plan are private. Work in a folder **outside the repository**, never commit them, and do not send them to any other service.
2. Before you open an image made from a scan, tell the person that you will see the inside of their home, and ask if that is fine. If not, they can look at the images and describe them to you.
3. Do not invent measurements or places. Ask, or say which ones are your guess.
4. Look at the images after each change. A file without errors can still look wrong.
5. Ask for approval before you load the plan or save the configuration on the TV. Never ask for the Home Assistant token.
6. Talk to the person in their language and about their home, not about JSON.

#### 1. Ask

- Is the app already installed? If not, that comes first: [ai-install.md](ai-install.md).
- Do they have a scan (GLB), a floor plan or measurements? If they want to scan and have no app, suggest Scaniverse, scanning as a mesh.
- Which rooms are there, where are the doors, and which rooms have no window?
- Which lights and devices do they have in Home Assistant, and where is each one? For lights: ceiling, lamp or strip, and warm, neutral, cold or variable white.

Ask in small groups. A photo of a sketch is enough to begin.

#### 2. Make a first version

Copy `design/example-home.json` to the private folder as `home.json` and replace its content. Start with rooms and walls only.

```sh
node design/plano.js PRIVATE_FOLDER/home.json [scan.glb] PRIVATE_FOLDER
```

It needs Playwright with Chromium, and an internet connection for three.js. If Playwright is missing, offer to install it outside the repository. Without it, the person can open the [floor plan tool](https://felipegodoycc.github.io/homeassistant-wallpaper/), load `home.json` there and tell you what they see.

It writes these files, or explains which field is wrong:

| File | Use it to |
|---|---|
| `above.png` | Measure. It has a grid in meters, the rooms in yellow, lights in orange and devices in blue |
| `day.png` | Check the view of the TV by day, with the space for each room's values |
| `night.png` | Check every light and glow, all on at the same time |
| `floor-plan.json` | Load on the TV |

With a scan, begin with one large room that covers everything, look at `above.png`, and place the real rooms over it. If the walls are not parallel to the grid, correct `scan.turn` before anything else, because it moves all the positions.

If they want a clean model instead of the raw scan, or a home they can turn in Home Assistant, follow [clean-model.md](clean-model.md).

#### 3. Correct it with the person

Go in this order and show them the result each time: rooms and walls, furniture, lights, devices. Check that:

- Each room has the right shape, neighbors and doors.
- No wall hides a room, and no value covers the plan.
- Each light stays in its room, and its color matches the real one.
- Each device is on its furniture or on the right wall.
- Rooms without a window are dark by day.

#### 4. Load it

Only with approval. The person can do it on the phone ([step 6](#6-save-the-file-and-load-it-on-the-tv)), or you can do it with the address of the QR code, as in step 6 of [ai-install.md](ai-install.md#6-configure):

```sh
curl -fsS "$ADDRESS/plano" -o previous-plan.json     # "null" if there was none
curl -fsS "$ADDRESS/datos" -o before.json
```

Check that both files exist and are complete. If either command fails, stop: do not load anything without a copy. Then:

```sh
curl -fsS -H 'Content-Type: application/json' --data-binary @floor-plan.json "$ADDRESS/plano"
```

Loading a plan **replaces the one on the TV at once**, so keep `previous-plan.json` until they are happy. Save all these files in the private folder.

Then, in the current `config`, set `"tema": "plano"` and `plano` with the devices of each point:

```json
"plano": { "living-light": ["light.living"], "living-temp": ["sensor.living_temperature", "sensor.living_humidity"] }
```

Send it to `/vista`, ask how it looks, and send it to `/config` when they approve. Use only entities that exist in `entidades`. [floor-plan.md](floor-plan.md#what-you-see) explains how each kind of device is shown.

#### 5. Finish

Tell them where `home.json` and `floor-plan.json` are and that they should keep both. Say what you did not check, such as lights that were off.

## The description, field by field

Only `rooms` is required. Distances are in meters, and colors are written like `"#ffbe73"`.

| Field | What it is |
|---|---|
| `view.turn`, `view.tilt` | From where you look: degrees around the home (45) and above the horizon (48) |
| `view.zoom` | Size of the home in the image (1) |
| `cut` | Height where walls and scan are cut (1.4) |
| `scan.turn` | Degrees to turn the scan. Its corner and floor are then placed at 0 automatically |
| `scan.x`, `.y`, `.z` | Moves the scan from there |
| `scan.clean` | `true` if the GLB is a model you made, not a scan: it is placed as it is, in meters, with its own shading and see-through glass, and the outer walls in front are lowered. A mesh with `part` in its glTF `extras` can glow: use that name as `item` |
| `scan.remove` | Up to 60 areas to erase from the scan: `area` and, optionally, `z: [from, to]` |

**`rooms`**, 1 to 8 rooms:

| Field | What it is |
|---|---|
| `id` | Lowercase letters from a to z without accents, numbers and hyphens, 40 at most. It cannot be repeated |
| `name` | The name on the TV |
| `area` | `[x, y, width, depth]`, or a list of them. Up to 32 rectangles in total |
| `floor` | Floor color |
| `window` | `false` if it has no natural light |
| `label` | `[x, y]` in pixels of the 1220 x 1000 image, for the corner of its values. Automatic if you leave it out |

**`walls`**: `from` and `to` are the ends, `[x, y]`. Optional: `height` (up to `cut`), `thickness` (0.1) and `color`.

**`furniture`**: `area` is `[x, y, width, depth]` and `height` is the height. Optional: `base` (height where it starts, 0), `round` (radius of the edges), `shape: "cylinder"`, `color`, and `id` to join it with a device.

**`lights`** and **`devices`**, up to 60 together. `id` cannot be repeated between them:

| Field | For | What it is |
|---|---|---|
| `id`, `name` | Both | As in the rooms. Your devices are saved under this `id` |
| `room` | Both | The `id` of its room. A light can have a list, for open spaces |
| `at` | Both | `[x, y, height]` |
| `end` | Lights | The other end of an LED strip, `[x, y, height]` |
| `color` | Lights | The color of its light |
| `tint` | Lights | `true` if it changes color: the TV uses the one Home Assistant reports |
| `strength`, `reach` | Lights | Strength (1) and reach in meters (automatic) |
| `glow` | Devices | The color it glows with while it is on or has an alert |
| `item` | Devices | The `id` of the furniture that glows, or the name of a part of a clean model. Without it, a small sphere |
| `figure` | Devices | `true` to show a figure while a presence sensor detects someone |
| `daylight` | Devices | `true` for the light sensor that measures daylight |

[floor-plan.md](floor-plan.md) describes `floor-plan.json`, the finished file, in case you want to make it with another tool.
