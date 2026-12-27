# HA Wallpaper

[Español](README.es.md)

A screensaver for Google TV that shows your home from Home Assistant. It is read-only: it never controls a device.

![Sky theme: the time, the weather, three rooms and eight devices, with an alert for the open front door](docs/img/en/cielo.jpg)

- **Alerts first.** A door left open or a low battery stands out and stays on screen.
- **Set up from your phone.** Scan a QR code, pick rooms and devices, and watch the TV change as you choose. Theme, layout, weather, brightness and language can also be changed with the remote.
- **Your own floor plan, lit by your lights.** Make it in the browser with the **[floor plan tool](https://felipegodoycc.github.io/homeassistant-wallpaper/)**, from measurements or a 3D scan.
- **Weather, calendar, 24-hour history and power use**, all from entities you already have.
- **Built to look after the screen.** Every 10 minutes everything fades, shifts and swaps sides; in between it stays still so you can read it. The brightness is adjustable and drops at night.
- **English and Spanish**, Celsius or Fahrenheit, 24 or 12-hour clock.

## Themes

| | |
|---|---|
| ![Orbit](docs/img/en/orbita.jpg) **Orbit**: a 24-hour ring with the sun | ![Pixel](docs/img/en/pixel.jpg) **Pixel**: a house that shows your lights and door |
| ![Ink](docs/img/en/tinta.jpg) **Ink**: black background, the least light | ![Analog](docs/img/en/analogico.jpg) **Analog**: hands, gauges and pilot lights |
| ![Mountains](docs/img/en/cordillera.jpg) **Mountains**: each ridge is a room's last 24 hours | ![Constellation](docs/img/en/constelacion.jpg) **Constellation**: whatever is on shines |
| ![Aquarium](docs/img/en/acuario.jpg) **Aquarium**: each device is an animal | ![Neon](docs/img/en/neon.jpg) **Neon**: signs that light up with your devices |
| ![Quartz](docs/img/en/cuarzo.jpg) **Quartz**: an 80s digital clock | ![Quartz at night](docs/img/en/cuarzo-noche.jpg) **Quartz** at night |
| ![My home](docs/img/en/plano.jpg) **My home**: your own floor plan, lit by your lights ([how to make yours](#your-own-home)) | |

### Sky layouts

The first image is **Sky** in its Normal layout. Sky is the only theme with a choice of layout; the others always fit 3 rooms and 8 devices.

| Light | Normal | Dense |
|---|---|---|
| ![Light layout](docs/img/en/cielo-ligera.jpg) | ![Normal layout](docs/img/en/cielo.jpg) | ![Dense layout](docs/img/en/cielo-densa.jpg) |
| A large clock, 3 rooms and alerts. Devices are not listed, but their alerts still appear | 3 rooms and 8 devices | 6 rooms and 15 devices |

You can choose up to 6 rooms and 24 devices with any theme. What does not fit takes turns every 30 seconds, and anything with an alert stays on screen.

### Your own home

**My home** needs a plan of your home, made once on a computer:

1. Open the [floor plan tool](https://felipegodoycc.github.io/homeassistant-wallpaper/) in a computer's browser. Describe your rooms, lights and devices in meters, or draw them over a 3D scan (GLB), such as one made with [Scaniverse](https://nianticspatial.com/products/scaniverse).
2. Save the file for the TV.
3. Load it from the phone page and choose the devices of each point.

You do not need to know 3D design, and nothing is uploaded. The [step-by-step guide](docs/my-home.md) covers doing it yourself or with an AI assistant.

| ![An invented home from above, with a grid in meters](docs/img/my-home-above.jpg) | ![The same home at night with its lights on](docs/img/my-home-night.jpg) |
|---|---|

All images show a made-up home.

## Requirements

### To use it

- **A TV or streaming device with Google TV or Android TV**, Android 11 or later. Only one model has been [tested](#tested-on).
- **Home Assistant already running, with your devices added to it.** The app does not find or add devices: it shows the entities Home Assistant already has, such as temperature sensors, lights, doors or a weather entity. A few are enough to start.
- **A Home Assistant administrator account**, only to create the TV's user.
- **A phone** to scan the QR code and choose what the TV shows.
- **The same local network** for the TV, the phone and the computer. The TV must also be able to reach Home Assistant.

### To build it and send it to the TV

There is no APK to download yet, so you build it once on a computer with Windows, macOS or Linux:

| You need | What for |
|---|---|
| [Git](https://git-scm.com/downloads) | Download the project. You can also download it as a ZIP from GitHub |
| [JDK 21](https://adoptium.net/temurin/releases/?version=21) | Build the app |
| Android SDK: Platform 36 and Build-Tools 36 | Build the app. The easiest way is to install [Android Studio](https://developer.android.com/studio) and add them in its SDK Manager. The [command-line tools](https://developer.android.com/studio#command-line-tools-only) are enough too |
| [ADB](https://developer.android.com/tools/releases/platform-tools) (Platform-Tools) | Send the app to the TV and activate it. It is part of the Android SDK |
| Developer options and Wireless debugging on the TV | Let the computer install the app. [Step 2](#2-connect-to-the-tv) shows how to turn them on |
| Internet and about 1 GB free | The first build downloads Gradle and the libraries. You do not need to install Gradle |

With the command-line tools, this installs the SDK packages:

```sh
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

### Optional

- For the **My home** theme: Chrome, Edge or Firefox on the computer, and the measurements of your home or a 3D scan. See [Your own home](#your-own-home).
- To install it with help: an AI assistant that runs on your computer.

## Install

There are two ways to do it: with an AI assistant, or by hand with the steps below.

### With an AI assistant

Clone the repository on a computer on the same network as the TV, and open the folder with Claude Code, Codex or another assistant that reads `AGENTS.md`:

```sh
git clone https://github.com/felipegodoycc/homeassistant-wallpaper.git
cd homeassistant-wallpaper
claude   # or: codex
```

If it asks whether you trust the folder, accept: otherwise it does not read the instructions. Then write, in your language: **"Help me install this on my TV"**. It checks what your computer is missing, runs the commands with your permission and tells you what to do on the TV and the phone. You type the Home Assistant token on your phone, never in the chat.

It can also help later: **"Help me make the floor plan of my home"**, **"Help me choose what the TV shows"**, **"The TV does not connect"** or **"Uninstall it"**. What it does is written in [docs/ai-install.md](docs/ai-install.md) and [docs/my-home.md](docs/my-home.md#for-the-assistant).

### By hand

#### 1. Build

```sh
git clone https://github.com/felipegodoycc/homeassistant-wallpaper.git
cd homeassistant-wallpaper
export ANDROID_HOME=~/Android/Sdk   # your SDK path
./gradlew assembleDebug             # on Windows: gradlew.bat assembleDebug
```

The APK is created in `app/build/outputs/apk/debug/app-debug.apk`.

#### 2. Connect to the TV

On the TV, open Settings > System > About and press **Android TV OS build** seven times. Then open System > Developer options > **Wireless debugging**, turn it on and choose **Pair device with pairing code**. Menu names vary by device.

```sh
adb pair TV_IP:PAIRING_PORT      # asks for the code on the TV
adb connect TV_IP:PORT           # the port on the main Wireless debugging screen, not the pairing one
```

#### 3. Install and activate

Google TV does not list third-party screensavers in its settings, so it is activated with ADB.

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell settings get secure screensaver_components   # write this down to go back later
adb shell settings get secure screensaver_enabled      # this one too
adb shell settings put secure screensaver_components cc.felipegodoy.hawallpaper/.HouseDream
adb shell settings put secure screensaver_enabled 1
```

Turn Wireless debugging off when you finish.

#### 4. Connect Home Assistant

1. In Home Assistant, create a user for the TV without administrator rights. Sign in as that user and create a long-lived access token in Profile > Security.
2. Open **HA Wallpaper** on the TV and scan the QR code with your phone.
3. Enter the address and the token. They are tested before being saved.
4. Adjust the suggested selection and tap **Save to the TV**.

| | | |
|---|---|---|
| ![Choosing a theme](docs/img/en/telefono-tema.jpg) | ![Power sensors and rooms](docs/img/en/telefono-dispositivos.jpg) | ![Device search](docs/img/en/telefono-buscador.jpg) |

The screensaver starts when the TV is idle. Many devices also have a Start now option in the screensaver settings.

## Change the settings later

**The quick way:** while the wallpaper is showing, press OK on the remote. The settings menu opens over it. Back closes the menu, and any other button leaves the wallpaper as usual. If you do not touch anything for a minute, the menu closes by itself.

For everything else, open **HA Wallpaper** from the TV's apps. You do not need the token again.

| | From the phone | With the remote |
|---|---|---|
| How | Open the app and scan the QR code | Press OK on the wallpaper, or choose **Adjust with the remote** in the app |
| Theme, Sky layout, outside, taking turns, day and night brightness, language and clock | Yes | Yes |
| Rooms, devices, names, icons, alerts and power sensors | Yes | No |
| Saving | When you tap **Save to the TV** | Automatic, with each change |

![Remote control menu over the wallpaper, with theme, layout, outside, brightness, language and time format](docs/img/en/cielo-menu.jpg)

In the menu, up and down choose a row, left and right change it, and Back closes it. The app's button appears once the TV is connected to Home Assistant.

**The QR code stops working when you leave the app.** For security, the phone page only exists while the app is open, and each time it opens it uses a new address. If the phone says the TV is not responding, open the app and scan the new code; an old link or bookmark will not work. Changes you had not saved are lost.

## Go back or uninstall

```sh
adb shell settings put secure screensaver_components PREVIOUS_VALUE
adb shell settings put secure screensaver_enabled PREVIOUS_ENABLED_VALUE
adb uninstall cc.felipegodoy.hawallpaper
```

If a previous value was `null`, use `adb shell settings delete secure` followed by the setting name.

## Where the data comes from

| On screen | Home Assistant source |
|---|---|
| Outside | A temperature sensor or a `weather.*` entity, with its forecast |
| Upcoming events | `calendar.*`, read every 5 minutes |
| Mountains and Quartz history | The recorder, last 24 hours |
| Power use | The `power` sensors you choose, added together |

Weather uses the location of the Home Assistant entity. For another city, add another weather entity there.

## Tested on

| | Tested |
|---|---|
| Device | Chromecast with Google TV 4K, Android 14, WebView 159 |
| Screen | 4K output on an LG QNED TV |
| Home Assistant | 2026.12.3 on Home Assistant OS |
| Integrations | Weather, temperature, humidity and power sensors, LG ThinQ washer, iCloud calendar |
| Regional settings | Spanish (Chile), Celsius, 24-hour clock. English and the 12-hour clock, only in a short preview |

**Only checked in a desktop browser with made-up data:** the phone page in English, and Fahrenheit.

**Not tested:**

- The floor plan tool with homes other than the example and one real scan, or with scans from many apps.
- Any other device: other Google TV and Android TV models, Fire TV, tablets.
- Android 11 to 13. The app allows them, but nobody has run it there.
- Many hours or days without stopping, and its long-term effect on OLED screens. The app reduces static content; it cannot promise there will be no burn-in.
- A complete washer cycle from start to finish.
- Places where the sun does not rise or set for days.

### Did you try it on another device?

Please [fill in the device report](https://github.com/felipegodoycc/homeassistant-wallpaper/issues/new?template=device-report.yml), **even if everything worked**. It asks for the model, Android version and what you tried, and we use it to complete this table. If you prefer, send a pull request that adds your device to the table in both READMEs, with the same details in its description.

Remove tokens, addresses and names from screenshots.

## Security

- The token is stored in the app's private storage on the TV. It is not encrypted by the app and is never sent back to the phone page.
- The phone page uses plain HTTP on your local network, so **the token travels unencrypted while you set it up**. Use a network you trust. The page needs the random code in the QR, which changes each time the app opens and stops working when you leave it.
- If your Home Assistant address starts with `http://`, that connection is not encrypted either.
- The app only reads, but a Home Assistant token can do whatever its user can. That is why a separate user without administrator rights is recommended.
- Anyone who can see the TV can see what you choose, including calendar event titles.

## Limitations

- The app's own screens on the TV, and its connection errors, follow the system language, even if you choose another for the wallpaper.
- Debug builds are signed with your computer's key. An APK built on another computer will not install over it: you would have to uninstall and set it up again.

## Contributing

See [AGENTS.md](AGENTS.md) for how the code is organized, how to test it and how to add a language. It is written for people and for AI assistants.

## License

[MIT](LICENSE). The bundled fonts (Figtree, Fredoka, Jersey 10, Marcellus, Saira Condensed, Tilt Neon and DSEG) use the SIL Open Font License; their texts are in `app/src/main/assets/*-OFL.txt`. The QR code uses [ZXing](https://github.com/zxing/zxing), Apache License 2.0.

This is an independent project, not affiliated with Home Assistant or Google.
