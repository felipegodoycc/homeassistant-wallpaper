# Guide for AI assistants and contributors

## Start here: what does the person need?

Most people who open this folder want the app on their TV, not to change the code.

- **Install, connect, configure, fix or uninstall it:** read [docs/ai-install.md](docs/ai-install.md) completely and follow "For the assistant". Guide them step by step, in their language, starting with its step 1. Do not change the code or commit anything.
- **Make the floor plan of their home** (a scan, a plan or measurements, for the My home theme): follow "For the assistant" in [docs/my-home.md](docs/my-home.md#for-the-assistant). Keep their files outside the repository. To turn a raw scan into a clean 3D model, follow [docs/clean-model.md](docs/clean-model.md).
- **Change the code:** use the rest of this file.
- **Not clear, or they only greet you:** say in one or two sentences what this is and ask whether they want to install it, configure one already installed, make the floor plan of their home, or work on the code.

Never ask for the Home Assistant token, in any of these cases.

## What it is

An Android `DreamService` that shows a local web page in a `WebView`. The page talks to Home Assistant over WebSocket. Plain Java and JavaScript: no Kotlin, AndroidX, bundler or npm packages.

| Path (`app/src/main/`) | Role |
|---|---|
| `java/.../HouseDream.java`, `HouseView.java` | The screensaver, its WebView and the OK button's menu |
| `java/.../SetupActivity.java` | The app's screen on the TV: QR, preview, remote control menu |
| `java/.../SetupServer.java` | The local HTTP server for the phone page |
| `assets/index.html` | The wallpaper: layout, WebSocket, movement and brightness |
| `assets/casa.js` | Pure logic: configuration, states, alerts, forecast. Tested in Node |
| `assets/temas.js`, `lienzos.js`, `lienzos.css` | Orbit and Pixel; the illustrated themes and My home |
| `assets/setup.html`, `setup.js` | The phone page |
| `assets/idiomas.js` | Translations, dates and times |

`design/plano.html` makes the floor plan file from a description in meters and an optional scan; `design/plano.js` runs the same page without a window. A push to `main` publishes it at https://felipegodoycc.github.io/homeassistant-wallpaper/ `design/model.js` uses that page to turn a scan into a clean model.

Code, comments and JSON keys are in Spanish. Keep it that way so the code stays consistent. The exception is the home description for `design/plano.html`, which people write by hand: its fields are in English (`CAMPOS`).

## Commands

```sh
node --test
ANDROID_HOME=~/Android/Sdk ./gradlew assembleDebug lintDebug   # JDK 21
node design/capturas.js                                         # images in docs/img, needs Playwright
node design/plano.js design/example-home.json OUTPUT_FOLDER     # after changing plano.html, needs Playwright
```

Run the first two before proposing a change. If you change how something looks, regenerate the images and look at them in both languages.

## Rules

- **Read-only.** Never call a Home Assistant service that changes something. `calendar.get_events` is the only service used.
- **Look after the screen.** Nothing bright may stay in the same place. Keep the shift and change of side every 10 minutes and the night brightness limit. Do not move content while it is visible: people are reading it.
- **Never expose the token**: not in `/datos`, logs, errors or images.
- **Escape every text that comes from Home Assistant** (`esc`) before putting it in HTML or SVG.
- **Clean every configuration with `limpiar`** and keep old configurations working.
- Do not change `applicationId`: people would lose their configuration.
- No real names, addresses, tokens or calendars in tests, images, commits or issues.

## Add a tested device

Update "Tested on" in `README.md` and `README.es.md` with what the person really tried. Do not turn "it should work" into "tested".

## Add a language

1. In `idiomas.js`, add the language to `IDIOMAS`, `LOCALES` and `TEXTOS`. The key is the Spanish text; `{0}` and `{1}` are values.
2. Copy `res/values/strings.xml` to `res/values-xx/strings.xml` and translate it.
3. Add an invented home for it in `design/capturas.js`, generate the images and check that no text is cut off.

The "idiomas" test reports missing texts. New interface text goes through `tr('...')`.

## Add a theme

Add it to `TEMAS` in `casa.js` and its style to `lienzos.css`. If it draws a scene, add it to `LIENZOS` in `lienzos.js`. Check it with no devices, 8 devices, long names, an alert, both sides (`flip`) and at night.
