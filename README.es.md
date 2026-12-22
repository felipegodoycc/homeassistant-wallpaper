# HA Wallpaper

[English](README.md)

Un salvapantallas para Google TV que muestra tu casa desde Home Assistant. Es de solo lectura: nunca controla un dispositivo.

![Tema Cielo: la hora, el clima, tres ambientes y ocho dispositivos, con un aviso por la puerta principal abierta](docs/img/es/cielo.jpg)

- **Los avisos primero.** Una puerta abierta o una batería baja se destacan y quedan a la vista.
- **Se configura desde el teléfono.** Escanea un QR, elige ambientes y dispositivos, y mira cómo cambia la tele. El tema, el diseño, el clima, el brillo y el idioma también se cambian con el control remoto.
- **Clima, calendario, historial de 24 horas y consumo eléctrico**, con las entidades que ya tienes.
- **Pensado para cuidar la pantalla.** El contenido se mueve y cambia de lado, y el brillo baja de noche.
- **Español e inglés**, Celsius o Fahrenheit, reloj de 24 o 12 horas.

## Temas

| | |
|---|---|
| ![Órbita](docs/img/es/orbita.jpg) **Órbita**: un anillo de 24 horas con el sol | ![Pixel](docs/img/es/pixel.jpg) **Pixel**: una casa que muestra tus luces y tu puerta |
| ![Tinta](docs/img/es/tinta.jpg) **Tinta**: fondo negro, el que menos luz emite | ![Analógico](docs/img/es/analogico.jpg) **Analógico**: agujas, medidores y luces piloto |
| ![Cordillera](docs/img/es/cordillera.jpg) **Cordillera**: cada cerro son las últimas 24 horas de un ambiente | ![Constelación](docs/img/es/constelacion.jpg) **Constelación**: lo encendido brilla |
| ![Acuario](docs/img/es/acuario.jpg) **Acuario**: cada dispositivo es un animal | ![Neón](docs/img/es/neon.jpg) **Neón**: letreros que se prenden con tus dispositivos |
| ![Cuarzo](docs/img/es/cuarzo.jpg) **Cuarzo**: un reloj digital de los 80 | ![Cuarzo de noche](docs/img/es/cuarzo-noche.jpg) **Cuarzo** de noche |

La primera imagen es **Cielo**, que tiene tres diseños: Ligera, Normal y Densa. Todas las imágenes muestran una casa inventada.

Puedes elegir hasta 6 ambientes y 24 dispositivos. Lo que no cabe se alterna cada 30 segundos.

## Instalar

Necesitas una tele o un reproductor con Android 11 o posterior, Home Assistant y un computador en la misma red con [ADB](https://developer.android.com/tools/releases/platform-tools). Todavía no hay un APK listo para descargar, así que también necesitas JDK 21 y el SDK de Android.

**¿Prefieres que te guíe una IA?** Copia el texto de [docs/ai-install.md](docs/ai-install.md); responde en tu idioma.

### 1. Compilar

```sh
git clone https://github.com/felipegodoycc/homeassistant-wallpaper.git
cd homeassistant-wallpaper
export ANDROID_HOME=~/Android/Sdk   # la ruta de tu SDK
./gradlew assembleDebug
```

### 2. Conectarse a la tele

En la tele, abre Ajustes > Sistema > Información y presiona siete veces **Compilación del SO de Android TV**. Luego entra a Sistema > Opciones para desarrolladores > **Depuración inalámbrica**, actívala y elige **Vincular dispositivo con código de vinculación**. Los nombres cambian según el equipo.

```sh
adb pair IP_DE_LA_TELE:PUERTO_DE_VINCULACION   # pide el código que muestra la tele
adb connect IP_DE_LA_TELE:PUERTO               # el puerto de la pantalla principal de Depuración inalámbrica, no el de vinculación
```

### 3. Instalar y activar

Google TV no muestra salvapantallas de terceros en sus ajustes, así que se activa por ADB.

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell settings get secure screensaver_components   # anótalo para poder volver atrás
adb shell settings get secure screensaver_enabled      # este también
adb shell settings put secure screensaver_components cc.felipegodoy.hawallpaper/.HouseDream
adb shell settings put secure screensaver_enabled 1
```

Al terminar, apaga la Depuración inalámbrica.

### 4. Conectar Home Assistant

1. En Home Assistant, crea un usuario para la tele sin permisos de administrador. Entra con ese usuario y crea un token de acceso de larga duración en Perfil > Seguridad.
2. Abre **HA Wallpaper** en la tele y escanea el QR con el teléfono.
3. Escribe la dirección y el token. Se prueban antes de guardarse.
4. Ajusta la selección propuesta y toca **Guardar en la tele**.

| | | |
|---|---|---|
| ![Elegir un tema](docs/img/es/telefono-tema.jpg) | ![Sensores de consumo y ambientes](docs/img/es/telefono-dispositivos.jpg) | ![Buscador de dispositivos](docs/img/es/telefono-buscador.jpg) |

Para cambiar algo después, abre la app y escanea el código otra vez. No hay que repetir el token.

El salvapantallas aparece cuando la tele queda inactiva. Muchos equipos tienen además la opción Iniciar ahora en los ajustes del protector de pantalla.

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

- Cualquier otro equipo: otros Google TV y Android TV, Fire TV, tablets.
- Android 11 a 13. La app los admite, pero nadie la ha usado ahí.
- Muchas horas o días seguidos, y su efecto a largo plazo en pantallas OLED. La app reduce el contenido estático; no puede prometer que no habrá marcas.
- Un ciclo completo de lavadora, de principio a fin.
- Lugares donde el sol no sale o no se pone durante días.

Si la pruebas en otro equipo, abre un issue con el modelo, la versión de Android y lo que pasó. Quita tokens, direcciones y nombres de los pantallazos.

## Seguridad

- El token queda en el almacenamiento privado de la app en la tele. La app no lo cifra y nunca lo devuelve a la página del teléfono.
- La página del teléfono usa HTTP en tu red local, así que **el token viaja sin cifrar mientras la configuras**. Usa una red de confianza. La página exige el código aleatorio del QR y solo existe mientras la app está abierta.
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
