# HA Wallpaper

[Español](README.es.md)

A screensaver for Google TV that shows your home from Home Assistant. It is read-only: it never controls a device.

![Sky theme: the time, the weather, three rooms and eight devices, with an alert for the open front door](docs/img/en/cielo.jpg)

- **Alerts first.** A door left open or a low battery stands out and stays on screen.
- **Set up from your phone.** Scan a QR code, pick rooms and devices, and watch the TV change as you choose. Theme, layout, weather, brightness and language can also be changed with the remote.
- **Weather, calendar, 24-hour history and power use**, all from entities you already have.
- **Built to look after the screen.** Content moves and swaps sides, and brightness drops at night.
- **English and Spanish**, Celsius or Fahrenheit, 24 or 12-hour clock.

## Themes

| | |
|---|---|
| ![Orbit](docs/img/en/orbita.jpg) **Orbit**: a 24-hour ring with the sun | ![Pixel](docs/img/en/pixel.jpg) **Pixel**: a house that shows your lights and door |
| ![Ink](docs/img/en/tinta.jpg) **Ink**: black background, the least light | ![Analog](docs/img/en/analogico.jpg) **Analog**: hands, gauges and pilot lights |
| ![Mountains](docs/img/en/cordillera.jpg) **Mountains**: each ridge is a room's last 24 hours | ![Constellation](docs/img/en/constelacion.jpg) **Constellation**: whatever is on shines |
| ![Aquarium](docs/img/en/acuario.jpg) **Aquarium**: each device is an animal | ![Neon](docs/img/en/neon.jpg) **Neon**: signs that light up with your devices |
| ![Quartz](docs/img/en/cuarzo.jpg) **Quartz**: an 80s digital clock | ![Quartz at night](docs/img/en/cuarzo-noche.jpg) **Quartz** at night |

The first image is **Sky**, which has three layouts: Light, Normal and Dense. All images show a made-up home.

You can choose up to 6 rooms and 24 devices. What does not fit takes turns every 30 seconds.

## Install

You need a TV or streaming device with Android 11 or later, Home Assistant, and a computer on the same network with [ADB](https://developer.android.com/tools/releases/platform-tools). There is no prebuilt APK yet, so you also need JDK 21 and the Android SDK.

**Prefer to have an AI assistant guide you?** Copy the prompt in [docs/ai-install.md](docs/ai-install.md).

### 1. Build

```sh
git clone https://github.com/felipegodoycc/homeassistant-wallpaper.git
cd homeassistant-wallpaper
export ANDROID_HOME=~/Android/Sdk   # your SDK path
./gradlew assembleDebug
```

### 2. Connect to the TV

On the TV, open Settings > System > About and press **Android TV OS build** seven times. Then open System > Developer options > **Wireless debugging**, turn it on and choose **Pair device with pairing code**. Menu names vary by device.

```sh
adb pair TV_IP:PAIRING_PORT      # asks for the code on the TV
adb connect TV_IP:PORT           # the port on the main Wireless debugging screen, not the pairing one
```

### 3. Install and activate

Google TV does not list third-party screensavers in its settings, so it is activated with ADB.

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell settings get secure screensaver_components   # write this down to go back later
adb shell settings get secure screensaver_enabled      # this one too
adb shell settings put secure screensaver_components cc.felipegodoy.hawallpaper/.HouseDream
adb shell settings put secure screensaver_enabled 1
```

Turn Wireless debugging off when you finish.

### 4. Connect Home Assistant

1. In Home Assistant, create a user for the TV without administrator rights. Sign in as that user and create a long-lived access token in Profile > Security.
2. Open **HA Wallpaper** on the TV and scan the QR code with your phone.
3. Enter the address and the token. They are tested before being saved.
4. Adjust the suggested selection and tap **Save to the TV**.

| | | |
|---|---|---|
| ![Choosing a theme](docs/img/en/telefono-tema.jpg) | ![Power sensors and rooms](docs/img/en/telefono-dispositivos.jpg) | ![Device search](docs/img/en/telefono-buscador.jpg) |

To change something later, open the app and scan the code again. You do not need the token again.

The screensaver starts when the TV is idle. Many devices also have a Start now option in the screensaver settings.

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

- Any other device: other Google TV and Android TV models, Fire TV, tablets.
- Android 11 to 13. The app allows them, but nobody has run it there.
- Many hours or days without stopping, and its long-term effect on OLED screens. The app reduces static content; it cannot promise there will be no burn-in.
- A complete washer cycle from start to finish.
- Places where the sun does not rise or set for days.

If you try it on something else, open an issue with the model, Android version and what happened. Remove tokens, addresses and names from screenshots.

## Security

- The token is stored in the app's private storage on the TV. It is not encrypted by the app and is never sent back to the phone page.
- The phone page uses plain HTTP on your local network, so **the token travels unencrypted while you set it up**. Use a network you trust. The page needs the random code in the QR and only exists while the app is open.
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
