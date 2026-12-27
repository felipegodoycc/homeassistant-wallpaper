# Hacer el plano para Mi casa

[English](my-home.md)

El tema **Mi casa** muestra tu propia casa, iluminada por tus luces. Esta guía te lleva desde un escaneo, un plano en papel o una huincha de medir hasta el archivo que necesita la tele.

| Describes la casa en metros | Obtienes el archivo para la tele |
|---|---|
| ![Una casa inventada vista desde arriba, con una cuadrícula en metros, cuatro piezas, muebles y puntos para luces y equipos](img/my-home-above.jpg) | ![La misma casa de noche con todas las luces y los equipos encendidos](img/my-home-night.jpg) |

- [Hacerlo a mano](#hacerlo-a-mano), en el navegador.
- [Con un asistente de IA](#con-un-asistente-de-ia): le das las medidas y le dices qué corregir.
- [La descripción, campo por campo](#la-descripción-campo-por-campo).

## Hacerlo a mano

Necesitas HA Wallpaper [instalado en la tele](../README.es.md#instalar) y un computador con Chrome, Edge o Firefox y conexión a internet. Al abrirse, la página descarga three.js, una biblioteca de dibujo. No sube nada.

### 1. Elige cómo empezar

| Tienes | Qué hacer |
|---|---|
| Un plano con medidas, en papel o PDF | Usa sus medidas. Es lo que da el resultado más limpio |
| Nada | Mide el ancho y el fondo de cada pieza, y los muebles grandes. Un error de 10 cm no se nota en la tele |
| Un teléfono que escanea piezas en 3D | Escanea la casa, por ejemplo con [Scaniverse](https://nianticspatial.com/products/scaniverse), y expórtala como **GLB**. Se ve más real, pero los escaneos tienen agujeros y desorden, y muestran todo lo que había en la pieza |

**Qué app usar:** sugerimos [Scaniverse](https://nianticspatial.com/products/scaniverse), para iPhone y Android. Es la que se usó en la casa real con la que se probó este tema, y exporta a GLB. Escanea como **malla** (mesh), no como splat, y exporta el modelo como GLB.

Otras apps también sirven si exportan una malla con textura como GLB. Compruébalo antes de escanear, porque las opciones cambian y algunas se pagan. Uses la que uses, lee antes sus ajustes de privacidad: algunas suben el escaneo a sus servidores.

Para escanear: enciende todas las luces, abre las puertas interiores, recoge lo que haya en el piso y camina lento a lo largo de los muros.

### 2. Abre la herramienta

Abre la **[herramienta del plano](https://felipegodoycc.github.io/homeassistant-wallpaper/)**. Tu escaneo y tu descripción quedan en tu navegador. A la izquierda verás un texto, la **descripción**, y a la derecha el resultado.

Para partir de una casa completa, elige **Ver un ejemplo**. Es la casa de las imágenes de arriba.

La herramienta es el archivo `design/plano.html` de este repositorio. También puedes descargarlo y abrirlo desde tu computador; en ese caso, carga `design/example-home.json` con **Abrir descripción**.

Si tienes un escaneo, elige **Agregar un escaneo (.glb)**. Lo verás desde arriba, con una cuadrícula en metros.

### 3. Escribe las piezas

Elige **Desde arriba, con metros**. Todo se mide en metros desde una esquina de la casa: `x` hacia la derecha, `y` hacia abajo, y la altura desde el piso.

```json
"rooms": [
  { "id": "living", "name": "Living", "area": [0, 3.6, 4.6, 3.9] },
  { "id": "bano", "name": "Baño", "area": [4.6, 0, 3.2, 3.6], "window": false }
]
```

`area` es `[x, y, ancho, fondo]`. Una pieza en L es una lista de rectángulos. `"window": false` es para las piezas sin ventana, que quedan oscuras hasta que enciendes una luz.

Haz clic en la imagen para leer la posición de cualquier lugar. El resultado cambia mientras escribes y, si algo está mal, el mensaje bajo el texto dice dónde.

**Con un escaneo**, dibuja las piezas encima. Después:

- Si está torcido, gíralo con `"scan": { "turn": 12 }`, en grados.
- Lo que queda fuera de las piezas se quita solo. Para el desorden de adentro, agrega zonas a `remove`: `"scan": { "remove": [{ "area": [1, 2, 0.6, 0.6], "z": [0.05, 1] }] }`. `z` indica desde qué altura hasta cuál.
- Si un mueble quedó mal escaneado, quítalo así y dibuja uno simple en su lugar.
- Si todo el escaneo se ve mal, haz un modelo limpio a partir de él: [clean-model.md](clean-model.md) (en inglés) explica cada paso, para ti o para tu asistente.

### 4. Agrega muros y muebles

```json
"walls": [{ "from": [0, 0], "to": [7.8, 0] }],
"furniture": [{ "id": "lavadora", "area": [7.0, 0.2, 0.62, 0.6], "height": 0.86, "color": "#d9dcdf" }]
```

Elige **En la tele** para ver cómo quedará. Los muros más cercanos a ti tapan las piezas: no los pongas, o hazlos muy bajos con `"height": 0.12`. Para mirar la casa desde otra esquina, cambia `"view": { "turn": 45 }` por 135, 225 o 315.

Con un escaneo normalmente no necesitas ninguno de los dos.

### 5. Agrega luces y equipos

```json
"lights": [
  { "id": "luz-living", "name": "Luz del living", "room": "living", "at": [2.2, 5.5, 2.2], "color": "#ffbe73" }
],
"devices": [
  { "id": "t-living", "name": "Living", "room": "living", "at": [3.0, 6.9, 0] },
  { "id": "lavadora", "name": "Lavadora", "room": "bano", "at": [7.3, 0.8, 0.5], "item": "lavadora", "glow": "#7fd4ff" }
]
```

Las `lights` iluminan su pieza. Los `devices` son los sensores y dispositivos que muestran un valor o un aviso. Los nombres solo sirven para reconocerlos: los dispositivos de Home Assistant los eliges después, en el teléfono.

Con los botones bajo la imagen enciendes las luces, y los equipos con `glow` o `figure`, y con **Noche** los ves a oscuras.

### 6. Guarda el archivo y cárgalo en la tele

1. Elige **Guardar descripción**. Conserva ese `home.json`: lo necesitas para cambiar algo después.
2. Elige **Guardar el archivo para la tele**. Obtienes `floor-plan.json`.
3. Envía `floor-plan.json` a tu teléfono por un medio privado.
4. Abre HA Wallpaper en la tele y escanea el QR.
5. Elige el tema **Mi casa** y toca **Archivo del plano**.
6. Abre **Puntos del plano**, elige los dispositivos de cada punto y toca **Guardar en la tele**.

Si después haces otro plano, conserva el `id` de cada punto y no tendrás que elegir los dispositivos de nuevo.

### Si algo sale mal

| Lo que ves | Qué hacer |
|---|---|
| La página queda vacía | No pudo descargar three.js. Revisa la conexión y si algo bloquea `cdn.jsdelivr.net` |
| No se pudo abrir el escaneo | Expórtalo de nuevo como GLB sin compresión (Draco o Meshopt) |
| El escaneo se ve diminuto o enorme | No está en metros. Expórtalo de nuevo en metros |
| El escaneo está acostado | Expórtalo con el eje Y hacia arriba |
| El piso del escaneo quedó muy arriba o muy abajo | Muévelo con `"scan": { "z": 0.1 }`, en metros. También sirven `x` e `y` |
| El escaneo desaparece en **En la tele** | Está fuera de las piezas. Primero dibuja las piezas encima |
| No se ve el interior de las piezas | Baja `cut`, la altura a la que se corta la casa, por ejemplo a `1.2` |
| Una luz es muy fuerte o llega muy lejos | Baja su `strength` (lo normal es 1) o su `reach` (en metros) |
| Los valores de una pieza tapan el plano | Fija su posición con `"label": [x, y]`, o achica la casa con `"view": { "zoom": 0.9 }` |
| El archivo pasa de 8 MB | Usa Chrome, Edge o Firefox: otros navegadores pueden no guardar imágenes WebP |

### Privacidad

El escaneo, `home.json` y `floor-plan.json` muestran el interior de tu casa. No los publiques ni los adjuntes a un reporte. La app guarda el plano solo en la tele.

## Con un asistente de IA

Abre este repositorio en tu computador con Claude Code, Codex u otro asistente que lea `AGENTS.md` y escribe: **«Ayúdame a hacer el plano de mi casa»**. Ten a mano las medidas o el archivo GLB, y una lista de tus luces y sensores con su lugar.

El proveedor del asistente puede recibir lo que compartas con él, incluidas las imágenes del escaneo. Si no quieres eso, sigue tú los pasos de arriba.

Las instrucciones que sigue el asistente están en la [versión en inglés](my-home.md#for-the-assistant).

## La descripción, campo por campo

Los nombres de los campos van en inglés. Solo `rooms` es obligatorio. Las distancias van en metros y los colores se escriben `"#ffbe73"`.

| Campo | Qué es |
|---|---|
| `view.turn`, `view.tilt` | Desde dónde se mira: grados alrededor de la casa (45) y sobre el horizonte (48) |
| `view.zoom` | Tamaño de la casa en la imagen (1) |
| `cut` | Altura a la que se cortan los muros y el escaneo (1.4) |
| `scan.turn` | Grados para girar el escaneo. Después, su esquina y su piso se ubican solos en 0 |
| `scan.x`, `.y`, `.z` | Mueve el escaneo desde ahí |
| `scan.clean` | `true` si el GLB es un modelo hecho por ti y no un escaneo: se ubica tal cual, en metros, con su propio sombreado y vidrios transparentes, y los muros exteriores de adelante se bajan. Una malla con `part` en sus `extras` de glTF puede brillar: usa ese nombre en `item` |
| `scan.remove` | Hasta 60 zonas para borrar del escaneo: `area` y, si quieres, `z: [desde, hasta]` |

**`rooms`**, de 1 a 8:

| Campo | Qué es |
|---|---|
| `id` | Letras minúsculas sin tilde ni ñ, números y guiones, 40 como máximo. No se puede repetir |
| `name` | El nombre en la tele |
| `area` | `[x, y, ancho, fondo]`, o una lista de ellos. Hasta 32 rectángulos en total |
| `floor` | Color del piso |
| `window` | `false` si no tiene luz natural |
| `label` | `[x, y]` en píxeles de la imagen de 1220 x 1000, para la esquina de sus valores. Sin esto, es automático |

**`walls`**: `from` y `to` son los extremos, `[x, y]`. Opcionales: `height` (hasta `cut`), `thickness` (0.1) y `color`.

**`furniture`**: `area` es `[x, y, ancho, fondo]` y `height` es la altura. Opcionales: `base` (altura donde empieza, 0), `round` (radio de los bordes), `shape: "cylinder"`, `color`, e `id` para unirlo con un equipo.

**`lights`** y **`devices`**, hasta 60 en total. El `id` no se puede repetir entre ellos:

| Campo | Para | Qué es |
|---|---|---|
| `id`, `name` | Ambos | Como en las piezas. Tus dispositivos se guardan con este `id` |
| `room` | Ambos | El `id` de su pieza. Una luz puede tener una lista, para espacios abiertos |
| `at` | Ambos | `[x, y, altura]` |
| `end` | Luces | El otro extremo de una tira LED, `[x, y, altura]` |
| `color` | Luces | El color de su luz |
| `tint` | Luces | `true` si cambia de color: la tele usa el que informa Home Assistant |
| `strength`, `reach` | Luces | Intensidad (1) y alcance en metros (automático) |
| `glow` | Equipos | El color con que brilla mientras está encendido o tiene un aviso |
| `item` | Equipos | El `id` del mueble que brilla, o el nombre de una parte de un modelo limpio. Sin esto, una esfera pequeña |
| `figure` | Equipos | `true` para mostrar una figura mientras un sensor de presencia detecta a alguien |
| `daylight` | Equipos | `true` para el sensor de luz que mide la luz del día |

[floor-plan.md](floor-plan.md) (en inglés) describe `floor-plan.json`, el archivo final, por si quieres hacerlo con otra herramienta.
