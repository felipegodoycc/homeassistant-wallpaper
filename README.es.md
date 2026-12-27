# HA Wallpaper

[English](README.md)

Un salvapantallas para Google TV que muestra tu casa desde Home Assistant. Es de solo lectura: nunca controla un dispositivo.

![Tema Cielo: la hora, el clima, tres ambientes y ocho dispositivos, con un aviso por la puerta principal abierta](docs/img/es/cielo.jpg)

- **Los avisos primero.** Una puerta abierta o una batería baja se destacan y quedan a la vista.
- **Se configura desde el teléfono.** Escanea un QR, elige ambientes y dispositivos, y mira cómo cambia la tele. El tema, el diseño, el clima, el brillo y el idioma también se cambian con el control remoto.
- **El plano de tu casa, iluminado por tus luces.** Hazlo en el navegador con la **[herramienta del plano](https://felipegodoycc.github.io/homeassistant-wallpaper/)**, desde medidas o un escaneo 3D.
- **Clima, calendario, historial de 24 horas y consumo eléctrico**, con las entidades que ya tienes.
- **Pensado para cuidar la pantalla.** Cada 10 minutos todo se desvanece, se corre y cambia de lado; entremedio queda quieto para que puedas leer. El brillo se ajusta y baja de noche.
- **Español e inglés**, Celsius o Fahrenheit, reloj de 24 o 12 horas.

## Temas

| | |
|---|---|
| ![Órbita](docs/img/es/orbita.jpg) **Órbita**: un anillo de 24 horas con el sol | ![Pixel](docs/img/es/pixel.jpg) **Pixel**: una casa que muestra tus luces y tu puerta |
| ![Tinta](docs/img/es/tinta.jpg) **Tinta**: fondo negro, el que menos luz emite | ![Analógico](docs/img/es/analogico.jpg) **Analógico**: agujas, medidores y luces piloto |
| ![Cordillera](docs/img/es/cordillera.jpg) **Cordillera**: cada cerro son las últimas 24 horas de un ambiente | ![Constelación](docs/img/es/constelacion.jpg) **Constelación**: lo encendido brilla |
| ![Acuario](docs/img/es/acuario.jpg) **Acuario**: cada dispositivo es un animal | ![Neón](docs/img/es/neon.jpg) **Neón**: letreros que se prenden con tus dispositivos |
| ![Cuarzo](docs/img/es/cuarzo.jpg) **Cuarzo**: un reloj digital de los 80 | ![Cuarzo de noche](docs/img/es/cuarzo-noche.jpg) **Cuarzo** de noche |
| ![Mi casa](docs/img/es/plano.jpg) **Mi casa**: el plano de tu casa, que se ilumina con tus luces ([cómo hacer el tuyo](#tu-propia-casa)) | |

### Diseños de Cielo

La primera imagen es **Cielo** con el diseño Normal. Solo Cielo permite elegir diseño; en los demás temas siempre caben 3 ambientes y 8 dispositivos.

| Ligera | Normal | Densa |
|---|---|---|
| ![Diseño Ligera](docs/img/es/cielo-ligera.jpg) | ![Diseño Normal](docs/img/es/cielo.jpg) | ![Diseño Densa](docs/img/es/cielo-densa.jpg) |
| La hora en grande, 3 ambientes y avisos. No muestra los dispositivos, pero sus avisos sí aparecen | 3 ambientes y 8 dispositivos | 6 ambientes y 15 dispositivos |

Con cualquier tema puedes elegir hasta 6 ambientes y 24 dispositivos. Lo que no cabe se alterna cada 30 segundos, y lo que tiene un aviso queda siempre a la vista.

### Tu propia casa

**Mi casa** necesita un plano de tu casa, que se hace una vez en un computador:

1. Abre la [herramienta del plano](https://felipegodoycc.github.io/homeassistant-wallpaper/) en el navegador de un computador. Describe tus piezas, luces y equipos en metros, o dibújalos sobre un escaneo 3D (GLB), por ejemplo hecho con [Scaniverse](https://nianticspatial.com/products/scaniverse).
2. Guarda el archivo para la tele.
3. Cárgalo desde la página del teléfono y elige los dispositivos de cada punto.

No necesitas saber diseño 3D, y no se sube nada. La [guía paso a paso](docs/my-home.es.md) explica cómo hacerlo a mano o con un asistente de IA.

| ![Una casa inventada vista desde arriba, con una cuadrícula en metros](docs/img/my-home-above.jpg) | ![La misma casa de noche con sus luces encendidas](docs/img/my-home-night.jpg) |
|---|---|

Todas las imágenes muestran una casa inventada.

## Requisitos

### Para usarlo

- **Una tele o un reproductor con Google TV o Android TV**, Android 11 o posterior. Solo un modelo está [probado](#campo-de-pruebas).
- **Home Assistant funcionando, con tus dispositivos ya agregados.** La app no busca ni agrega dispositivos: muestra las entidades que Home Assistant ya tiene, como sensores de temperatura, luces, puertas o una entidad de clima. Con unas pocas basta para empezar.
- **Una cuenta de administrador de Home Assistant**, solo para crear el usuario de la tele.
- **Un teléfono** para escanear el QR y elegir qué muestra la tele.
- **La misma red local** para la tele, el teléfono y el computador. La tele también debe poder llegar a Home Assistant.

### Para compilarlo y enviarlo a la tele

Todavía no hay un APK para descargar, así que se compila una vez en un computador con Windows, macOS o Linux:

| Necesitas | Para qué |
|---|---|
| [Git](https://git-scm.com/downloads) | Descargar el proyecto. También puedes bajarlo como ZIP desde GitHub |
| [JDK 21](https://adoptium.net/temurin/releases/?version=21) | Compilar la app |
| SDK de Android: Platform 36 y Build-Tools 36 | Compilar la app. Lo más fácil es instalar [Android Studio](https://developer.android.com/studio) y agregarlos en su SDK Manager. También bastan las [herramientas de línea de comandos](https://developer.android.com/studio#command-line-tools-only) |
| [ADB](https://developer.android.com/tools/releases/platform-tools) (Platform-Tools) | Enviar la app a la tele y activarla. Es parte del SDK de Android |
| Opciones para desarrolladores y Depuración inalámbrica en la tele | Permitir que el computador instale la app. El [paso 2](#2-conectarse-a-la-tele) explica cómo activarlas |
| Internet y cerca de 1 GB libre | La primera compilación descarga Gradle y las bibliotecas. No hace falta instalar Gradle |

Con las herramientas de línea de comandos, esto instala los paquetes del SDK:

```sh
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

### Opcional

- Para el tema **Mi casa**: Chrome, Edge o Firefox en el computador, y las medidas de tu casa o un escaneo 3D. Mira [Tu propia casa](#tu-propia-casa).
- Para instalarlo con ayuda: un asistente de IA que funcione en tu computador.

## Instalar

Hay dos formas de hacerlo: con un asistente de IA o a mano, con los pasos de más abajo.

### Con un asistente de IA

Clona el repositorio en un computador que esté en la misma red que la tele y abre la carpeta con Claude Code, Codex u otro asistente que lea `AGENTS.md`:

```sh
git clone https://github.com/felipegodoycc/homeassistant-wallpaper.git
cd homeassistant-wallpaper
claude   # o: codex
```

Si pregunta si confías en la carpeta, acepta: si no, no lee las instrucciones. Luego escribe: **«Ayúdame a instalar esto en mi tele»**. Revisa qué le falta a tu computador, ejecuta los comandos con tu permiso y te dice qué hacer en la tele y en el teléfono. El token de Home Assistant lo escribes en el teléfono, nunca en el chat.

También sirve después: **«Ayúdame a hacer el plano de mi casa»**, **«Ayúdame a elegir qué muestra la tele»**, **«La tele no se conecta»** o **«Desinstálalo»**. Lo que hace está escrito en [docs/ai-install.md](docs/ai-install.md) y [docs/my-home.md](docs/my-home.md#for-the-assistant) (en inglés).

### A mano

#### 1. Compilar

```sh
git clone https://github.com/felipegodoycc/homeassistant-wallpaper.git
cd homeassistant-wallpaper
export ANDROID_HOME=~/Android/Sdk   # la ruta de tu SDK
./gradlew assembleDebug             # en Windows: gradlew.bat assembleDebug
```

El APK queda en `app/build/outputs/apk/debug/app-debug.apk`.

#### 2. Conectarse a la tele

En la tele, abre Ajustes > Sistema > Información y presiona siete veces **Compilación del SO de Android TV**. Luego entra a Sistema > Opciones para desarrolladores > **Depuración inalámbrica**, actívala y elige **Vincular dispositivo con código de vinculación**. Los nombres cambian según el equipo.

```sh
adb pair IP_DE_LA_TELE:PUERTO_DE_VINCULACION   # pide el código que muestra la tele
adb connect IP_DE_LA_TELE:PUERTO               # el puerto de la pantalla principal de Depuración inalámbrica, no el de vinculación
```

#### 3. Instalar y activar

Google TV no muestra salvapantallas de terceros en sus ajustes, así que se activa por ADB.

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell settings get secure screensaver_components   # anótalo para poder volver atrás
adb shell settings get secure screensaver_enabled      # este también
adb shell settings put secure screensaver_components cc.felipegodoy.hawallpaper/.HouseDream
adb shell settings put secure screensaver_enabled 1
```

Al terminar, apaga la Depuración inalámbrica.

#### 4. Conectar Home Assistant

1. En Home Assistant, crea un usuario para la tele sin permisos de administrador. Entra con ese usuario y crea un token de acceso de larga duración en Perfil > Seguridad.
2. Abre **HA Wallpaper** en la tele y escanea el QR con el teléfono.
3. Escribe la dirección y el token. Se prueban antes de guardarse.
4. Ajusta la selección propuesta y toca **Guardar en la tele**.

| | | |
|---|---|---|
| ![Elegir un tema](docs/img/es/telefono-tema.jpg) | ![Sensores de consumo y ambientes](docs/img/es/telefono-dispositivos.jpg) | ![Buscador de dispositivos](docs/img/es/telefono-buscador.jpg) |

El salvapantallas aparece cuando la tele queda inactiva. Muchos equipos tienen además la opción Iniciar ahora en los ajustes del protector de pantalla.

## Cambiar los ajustes después

**Lo más rápido:** mientras se ve el salvapantallas, presiona OK en el control. El menú de ajustes se abre encima. Atrás lo cierra, y cualquier otro botón sale del salvapantallas como siempre. Si no tocas nada durante un minuto, el menú se cierra solo.

Para todo lo demás, abre **HA Wallpaper** desde las aplicaciones de la tele. No hay que repetir el token.

| | Desde el teléfono | Con el control remoto |
|---|---|---|
| Cómo | Abre la app y escanea el QR | Presiona OK sobre el salvapantallas, o elige **Ajustar con el control** en la app |
| Tema, diseño de Cielo, afuera, alternar, brillo de día y de noche, idioma y reloj | Sí | Sí |
| Ambientes, dispositivos, nombres, íconos, avisos y sensores de consumo | Sí | No |
| Guardar | Al tocar **Guardar en la tele** | Solo, con cada cambio |

![Menú del control remoto sobre el salvapantallas, con tema, diseño, afuera, brillo, idioma y formato de hora](docs/img/es/cielo-menu.jpg)

En el menú, arriba y abajo eligen la fila, izquierda y derecha la cambian, y Atrás lo cierra. El botón de la app aparece cuando la tele está conectada a Home Assistant.

**El QR deja de servir cuando sales de la app.** Por seguridad, la página del teléfono solo existe mientras la app está abierta, y cada vez que se abre usa una dirección nueva. Si el teléfono dice que la tele no responde, abre la app y escanea el código nuevo; un enlace o favorito antiguo no funciona. Los cambios que no hayas guardado se pierden.

## Volver atrás o desinstalar

```sh
adb shell settings put secure screensaver_components VALOR_ANTERIOR
adb shell settings put secure screensaver_enabled VALOR_ANTERIOR_DE_ENABLED
adb uninstall cc.felipegodoy.hawallpaper
```

Si un valor anterior era `null`, usa `adb shell settings delete secure` seguido del nombre del ajuste.

## De dónde salen los datos

| En pantalla | Origen en Home Assistant |
|---|---|
| Afuera | Un sensor de temperatura o una entidad `weather.*`, con su pronóstico |
| Próximos eventos | `calendar.*`, cada 5 minutos |
| Historial de Cordillera y Cuarzo | El recorder, últimas 24 horas |
| Consumo | La suma de los sensores `power` que elijas |

El clima usa la ubicación de la entidad de Home Assistant. Para otra ciudad, agrega allá otra entidad de clima.

## Campo de pruebas

| | Probado |
|---|---|
| Equipo | Chromecast con Google TV 4K, Android 14, WebView 159 |
| Pantalla | Salida 4K en una tele LG QNED |
| Home Assistant | 2026.12.3 en Home Assistant OS |
| Integraciones | Clima, sensores de temperatura, humedad y potencia, lavadora LG ThinQ, calendario de iCloud |
| Configuración regional | Español (Chile), Celsius, reloj de 24 horas. Inglés y reloj de 12 horas, solo en una vista previa breve |

**Revisado solo en un navegador de escritorio con datos inventados:** la página del teléfono en inglés y Fahrenheit.

**Sin probar:**

- La herramienta del plano con otras casas que no sean la de ejemplo y un escaneo real, o con escaneos de muchas apps.
- Cualquier otro equipo: otros Google TV y Android TV, Fire TV, tablets.
- Android 11 a 13. La app los admite, pero nadie la ha usado ahí.
- Muchas horas o días seguidos, y su efecto a largo plazo en pantallas OLED. La app reduce el contenido estático; no puede prometer que no habrá marcas.
- Un ciclo completo de lavadora, de principio a fin.
- Lugares donde el sol no sale o no se pone durante días.

### ¿La probaste en otro equipo?

[Completa el reporte de equipo](https://github.com/felipegodoycc/homeassistant-wallpaper/issues/new?template=device-report.yml), **aunque todo haya funcionado**. Pide el modelo, la versión de Android y lo que probaste, y con eso completamos esta tabla. Si prefieres, manda un pull request que agregue tu equipo a la tabla en los dos README, con los mismos datos en la descripción.

Quita tokens, direcciones y nombres de los pantallazos.

## Seguridad

- El token queda en el almacenamiento privado de la app en la tele. La app no lo cifra y nunca lo devuelve a la página del teléfono.
- La página del teléfono usa HTTP en tu red local, así que **el token viaja sin cifrar mientras la configuras**. Usa una red de confianza. La página exige el código aleatorio del QR, que cambia cada vez que se abre la app y deja de servir al salir.
- Si la dirección de tu Home Assistant empieza con `http://`, esa conexión tampoco va cifrada.
- La app solo lee, pero un token de Home Assistant puede hacer todo lo que pueda su usuario. Por eso conviene un usuario aparte sin permisos de administrador.
- Quien vea la tele verá lo que elijas, incluidos los títulos de los eventos.

## Limitaciones

- Las pantallas propias de la app en la tele y sus errores de conexión siguen el idioma del sistema, aunque elijas otro para el salvapantallas.
- La compilación de prueba se firma con la clave de tu computador. Un APK compilado en otro no se instala encima: tendrías que desinstalar y configurar de nuevo.

## Contribuir

[AGENTS.md](AGENTS.md) (en inglés) explica cómo está organizado el código, cómo probarlo y cómo agregar un idioma. Sirve para personas y para asistentes de IA.

## Licencia

[MIT](LICENSE). Las fuentes incluidas (Figtree, Fredoka, Jersey 10, Marcellus, Saira Condensed, Tilt Neon y DSEG) usan la SIL Open Font License; sus textos están en `app/src/main/assets/*-OFL.txt`. El código QR usa [ZXing](https://github.com/zxing/zxing), Apache License 2.0.

Es un proyecto independiente, sin relación con Home Assistant ni Google.
