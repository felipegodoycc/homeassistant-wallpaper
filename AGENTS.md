# Guide for contributors and AI assistants

Helping someone **install or configure** the app? Follow [docs/ai-install.md](docs/ai-install.md) instead. This file is about changing the code.

## What it is

An Android `DreamService` that shows a local web page in a `WebView`. The page talks to Home Assistant over WebSocket. Plain Java and JavaScript: no Kotlin, AndroidX, bundler or npm packages.

| Path (`app/src/main/`) | Role |
|---|---|
| `java/.../HouseDream.java`, `HouseView.java` | The screensaver and its WebView |
| `java/.../SetupActivity.java` | The app's screen on the TV: QR, preview, remote control menu |
| `java/.../SetupServer.java` | The local HTTP server for the phone page |
| `assets/index.html` | The wallpaper: layout, WebSocket, movement and brightness |
| `assets/casa.js` | Pure logic: configuration, states, alerts, forecast. Tested in Node |
| `assets/temas.js`, `lienzos.js`, `lienzos.css` | Orbit and Pixel; the six illustrated themes |
| `assets/setup.html`, `setup.js` | The phone page |
| `assets/idiomas.js` | Translations, dates and times |

Code, comments and JSON keys are in Spanish. Keep it that way so the code stays consistent.

## Commands

```sh
node --test test/casa.test.js
ANDROID_HOME=~/Android/Sdk ./gradlew assembleDebug lintDebug   # JDK 21
node design/capturas.js                                         # images in docs/img, needs Playwright
```

Run the first two before proposing a change. If you change how something looks, regenerate the images and look at them in both languages.

## Rules

- **Read-only.** Never call a Home Assistant service that changes something. `calendar.get_events` is the only service used.
- **Look after the screen.** Nothing bright may stay in the same place. Keep the movement, the change of side and the night brightness limit.
- **Never expose the token**: not in `/datos`, logs, errors or images.
- **Escape every text that comes from Home Assistant** (`esc`) before putting it in HTML or SVG.
- **Clean every configuration with `limpiar`** and keep old configurations working.
- Do not change `applicationId`: people would lose their configuration.
- No real names, addresses, tokens or calendars in tests, images, commits or issues.

## Add a language

1. In `idiomas.js`, add the language to `IDIOMAS`, `LOCALES` and `TEXTOS`. The key is the Spanish text; `{0}` and `{1}` are values.
2. Copy `res/values/strings.xml` to `res/values-xx/strings.xml` and translate it.
3. Add an invented home for it in `design/capturas.js`, generate the images and check that no text is cut off.

The "idiomas" test reports missing texts. New interface text goes through `tr('...')`.

## Add a theme

Add it to `TEMAS` in `casa.js` and its style to `lienzos.css`. If it draws a scene, add it to `LIENZOS` in `lienzos.js`. Check it with no devices, 8 devices, long names, an alert, both sides (`flip`) and at night.
