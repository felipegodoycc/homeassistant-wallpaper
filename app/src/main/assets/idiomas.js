// Idiomas. La clave es el texto en español; {0} y {1} se reemplazan por valores.
// Para agregar uno: súmalo a IDIOMAS, LOCALES y TEXTOS, y crea res/values-xx/strings.xml. La prueba "idiomas" avisa si falta algo.
const IDIOMAS={es:'Español',en:'English'},LOCALES={es:'es-CL',en:'en-US'};
const TEXTOS={es:{'Afuera, exterior':'Afuera','Cargando contenido':'Cargando'},en:{
',':'.','{0} {1}':'{1} {0}',
// Días y meses
Dom:'Sun',Lun:'Mon',Mar:'Tue','Mié':'Wed',Jue:'Thu',Vie:'Fri','Sáb':'Sat',ene:'Jan',feb:'Feb',mar:'Mar',abr:'Apr',may:'May',jun:'Jun',jul:'Jul',ago:'Aug',sep:'Sep',oct:'Oct',nov:'Nov',dic:'Dec',
Hoy:'Today','Mañana':'Tomorrow',Ahora:'Now','Hasta {0}':'Until {0}','Sin título':'Untitled',
// Temas y diseños
Cielo:'Sky','El cielo cambia con la hora.':'The sky changes with the time of day.','Órbita':'Orbit','Un anillo de 24 horas con el sol. Con el clima, muestra la temperatura de cada hora.':'A 24-hour ring with the sun. With weather on, it shows the temperature for each hour.',
Pixel:'Pixel','Una casa de videojuego que muestra tus luces y tu puerta.':'A video game house that shows your lights and your door.',Tinta:'Ink','Fondo negro. Es el que menos luz emite.':'Black background. It gives off the least light.',
'Analógico':'Analog','Reloj de agujas, medidores y luces piloto. Sin sensores de consumo, muestra la humedad.':'A clock with hands, gauges and pilot lights. Without power sensors, it shows humidity.',
Cordillera:'Mountains','Cada cerro es la temperatura de un ambiente en las últimas 24 horas.':'Each ridge is the temperature of a room over the last 24 hours.',
'Constelación':'Constellation','Lo que está encendido brilla como una estrella.':'Whatever is on shines like a star.',Acuario:'Aquarium','Cada dispositivo es un animal: nada si está encendido y descansa si no.':'Each device is an animal: it swims when on and rests when off.',
'Neón':'Neon','Letreros que se prenden y apagan con tus dispositivos.':'Signs that light up with your devices.',Cuarzo:'Quartz','Un reloj digital de los 80. Muestra la temperatura de afuera en las últimas 24 horas y de noche se invierte.':'An 80s digital clock. It shows the outdoor temperature over the last 24 hours, and turns dark at night.',
Ligera:'Light',Normal:'Normal',Densa:'Dense',
// Íconos, tipos y condiciones
Clima:'Climate',Luz:'Light',Puerta:'Door',Ventana:'Window',Refrigerador:'Refrigerator',Agua:'Water',Aspiradora:'Vacuum',Mascota:'Pet','Batería':'Battery',Enchufe:'Plug',Cerradura:'Lock',Persona:'Person',Televisor:'TV','Lavadora o secadora':'Washer or dryer',Medidor:'Gauge',
Luces:'Lights','Puertas y ventanas':'Doors and windows',Temperatura:'Temperature',Humedad:'Humidity',Presencia:'Presence','Energía':'Energy',Interruptores:'Switches',Otros:'Other',
'está abierto o encendido':'is open or on','baja de':'goes below','sube de':'goes above','es distinto de':'is different from',contiene:'contains',
'Mi sensor':'My sensor','Clima y pronóstico':'Weather and forecast','Clima y calendario':'Weather and calendar','Mi sensor y calendario':'My sensor and calendar','Solo calendario':'Calendar only',
// Clima
despejado:'clear','parcialmente nublado':'partly cloudy',nublado:'cloudy',niebla:'fog',lluvia:'rain','lluvia fuerte':'heavy rain',nieve:'snow',aguanieve:'sleet',granizo:'hail','tormenta eléctrica':'lightning',tormenta:'thunderstorm',viento:'windy','viento y nubes':'wind and clouds','tiempo extremo':'extreme weather',
// Estados
'Sin datos':'No data',Apagado:'Off',Apagada:'Off',Encendido:'On',Encendida:'On',Enfriando:'Cooling',Calefaccionando:'Heating','Automático':'Automatic',Deshumidificando:'Drying the air',Ventilando:'Fan only','{0} a {1}°':'{0} to {1}°',
'En su base':'Docked',Limpiando:'Cleaning','Volviendo a su base':'Returning to dock','En pausa':'Paused',Detenida:'Stopped',Detenido:'Stopped','Necesita ayuda':'Needs help',
Abierto:'Open',Abierta:'Open',Cerrado:'Closed',Cerrada:'Closed',Abriendo:'Opening',Cerrando:'Closing','Con llave':'Locked','Sin llave':'Unlocked','Cerrando con llave':'Locking','Quitando llave':'Unlocking',Trabada:'Jammed',
'En casa':'Home',Afuera:'Away','En espera':'Standby',Reproduciendo:'Playing',Cargando:'Charging','Cargando contenido':'Buffering','Con movimiento':'Motion','Sin movimiento':'No motion','Batería baja':'Battery low','Batería normal':'Battery normal',Conectado:'Connected',Desconectado:'Disconnected',Detectado:'Detected','Sin problemas':'No problems',
'En marcha':'Running','Detectando la carga':'Sensing the load','Detectando suciedad':'Sensing dirt','Midiendo detergente':'Measuring detergent','Agregando detergente':'Adding detergent',Llenando:'Filling',Prelavando:'Prewashing',Remojando:'Soaking',Lavando:'Washing',Enjuagando:'Rinsing',Centrifugando:'Spinning',Secando:'Drying',Refrescando:'Refreshing','Con vapor':'Steaming',Suavizando:'Softening',Esterilizando:'Sterilizing','Cuidando arrugas':'Wrinkle care',Precalentando:'Preheating',Cocinando:'Cooking',
Listo:'Ready',Lista:'Ready','Espera para enjuagar':'Rinse hold',Programado:'Scheduled',Programada:'Scheduled','Terminó':'Finished','Con un error':'Error','Sin energía':'No power','En reposo':'Idle',Descargando:'Discharging',
'Quedan {0}':'{0} left','En {0}':'In {0}','Hace {0}':'{0} ago','{0} días':'{0} days',
'Todo apagado o cerrado':'All off or closed','{0} de {1}':'{0} of {1}',Apagadas:'Off','{0} encendida':'{0} on','{0} encendidas':'{0} on','Faltan datos de algunos sensores':'Some sensors have no data','Todo en orden en casa':'All good at home',
// Pantalla de la tele
'Conectando con Home Assistant':'Connecting to Home Assistant','Sin conexión con Home Assistant':'No connection to Home Assistant','Home Assistant rechazó el token. Abre la app HA Wallpaper':'Home Assistant rejected the token. Open the HA Wallpaper app','Abre la app HA Wallpaper para conectar Home Assistant':'Open the HA Wallpaper app to connect Home Assistant',
'Afuera, exterior':'Outside','{0}% humedad':'{0}% humidity','{0}% de humedad':'{0}% humidity','{0}% de humedad afuera':'{0}% humidity outside','{0}% de humedad en {1}':'{0}% humidity in {1}','No se pudo leer el calendario':'Could not read the calendar','Sin eventos en dos semanas':'No events in the next two weeks',
'Se pone el sol en {0}':'Sunset in {0}','Sale el sol en {0}':'Sunrise in {0}',Consumo:'Power','{0} W de consumo':'{0} W in use','Consumo, ahora {0} W':'Power, now {0} W','Afuera, últimas 24 horas':'Outside, last 24 hours','entre {0} y {1}':'{0} to {1}','Todo apagado':'Everything is off',
Tema:'Theme','Diseño':'Layout','No mostrar':'Hide','Alternar lo que no cabe':'Rotate what does not fit','Sí':'Yes',No:'No','Brillo de noche':'Night brightness',Idioma:'Language','Formato de hora':'Time format','24 horas':'24-hour','12 horas':'12-hour','Cambia con izquierda y derecha. Se guarda solo.':'Change with left and right. It saves by itself.','Atrás para salir.':'Back to exit.',
// Página del teléfono
'Configurar HA Wallpaper':'Set up HA Wallpaper','Tu casa en la tele':'Your home on the TV','Conexión con Home Assistant':'Home Assistant connection','Usa un token de un usuario de Home Assistant sin permisos de administrador.':'Use a token from a Home Assistant user without administrator rights.','Dirección de Home Assistant':'Home Assistant address','Token de acceso de larga duración':'Long-lived access token','Probar y conectar':'Test and connect',
'Los cambios se ven al instante en la tele. Solo quedan cuando los guardas.':'Changes show on the TV right away. They only stay once you save them.','Guardar en la tele':'Save to the TV',Cerrar:'Close','Buscar por nombre':'Search by name','Escribe un nombre, como cocina':'Type a name, such as kitchen',Borrar:'Clear',
'La tele no responde. Abre la app HA Wallpaper y escanea el código otra vez.':'The TV is not responding. Open the HA Wallpaper app and scan the code again.','Leyendo los dispositivos de tu casa…':'Reading the devices in your home…','Guardado. Escribe uno nuevo solo para cambiarlo':'Saved. Type a new one only to change it','Te proponemos una selección inicial. Mírala en la tele, ajústala y guárdala.':'Here is a starting selection. See it on the TV, adjust it and save it.',
ninguno:'none',Elegir:'Choose',Subir:'Move up',Bajar:'Move down',Quitar:'Remove','Hasta {0}.':'Up to {0}.','Hasta {0}; caben {1} a la vez.':'Up to {0}; {1} fit at a time.','Se van alternando.':'They take turns.','Los demás quedan guardados.':'The rest stay saved.',
'La hora en grande, temperaturas y avisos.':'A large clock, temperatures and alerts.','En pantalla caben {0} ambientes y {1} dispositivos.':'{0} rooms and {1} devices fit on screen.','Sí, cada 30 segundos':'Yes, every 30 seconds','El clima también alterna entre días y horas. Lo que tiene un aviso queda siempre a la vista.':'The forecast also switches between days and hours. Anything with an alert always stays in view.',
'Afuera y calendario':'Outside and calendar',Mostrar:'Show',Lugar:'Place','Usa la ubicación de tu casa en Home Assistant. Para otra ciudad, agrégala allá y elígela aquí.':'It uses your home location in Home Assistant. For another city, add it there and choose it here.','En este diseño se ven solo el ícono y la temperatura.':'This layout shows only the icon and the temperature.',
Calendarios:'Calendars','En este diseño se ve solo el próximo evento.':'This layout shows only the next event.','Los tres próximos eventos se van turnando.':'The next three events take turns.','Se ven los tres próximos eventos.':'The next three events are shown.','Para ver el clima, agrega en Home Assistant una integración como Met.no.':'To see the weather, add an integration such as Met.no in Home Assistant.','Para ver tus eventos, agrega un calendario en Home Assistant.':'To see your events, add a calendar in Home Assistant.',
'Consumo eléctrico':'Power use','La tele muestra la suma en los temas Analógico, Cordillera y Cuarzo. Elige un solo sensor por equipo para no contarlo dos veces.':'The TV shows the total in the Analog, Mountains and Quartz themes. Choose one sensor per appliance so it is not counted twice.',
Ambientes:'Rooms','Sin nombre':'No name',Nombre:'Name','Agregar ambiente':'Add room',Dispositivos:'Devices','En este diseño no se muestran, pero sus avisos sí aparecen.':'This layout does not show them, but their alerts do appear.','Si juntas varios, la tele muestra cuántos están encendidos.':'If you group several, the TV shows how many are on.','Agregar otro':'Add another','Dato adicional (opcional)':'Extra detail (optional)','Ícono':'Icon','Destacar cuando':'Highlight when',Nunca:'Never',Valor:'Value','Mirar otro sensor (opcional)':'Watch another sensor (optional)','Frase del aviso (opcional)':'Alert text (optional)','La puerta está abierta':'The door is open','Agregar dispositivo':'Add device',
'Al moverlo, la tele muestra por unos segundos cómo se verá de noche. De día no cambia.':'As you move it, the TV shows for a few seconds how it will look at night. Daytime does not change.','Idioma y hora':'Language and time','El de la tele':'Same as the TV',
Todos:'All','1 resultado para "{0}"':'1 result for "{0}"','{0} resultados para "{1}"':'{0} results for "{1}"','{0} disponibles':'{0} available','Ver los {0}':'See all {0}','Hay {0} más. Escribe para acotar.':'{0} more. Type to narrow it down.','Quitar la selección actual':'Remove the current selection','Nada coincide con "{0}". Prueba con menos letras.':'Nothing matches "{0}". Try fewer letters.','Nada coincide con "{0}". Prueba con menos letras o incluye los datos técnicos.':'Nothing matches "{0}". Try fewer letters or include technical data.','Incluir datos técnicos':'Include technical data',
'Elige la temperatura':'Choose the temperature','Elige el lugar':'Choose the place','Elige la humedad':'Choose the humidity','Elige un dispositivo':'Choose a device','Probando la conexión desde la tele…':'Testing the connection from the TV…','Elige un dispositivo para "{0}" o quítalo.':'Choose a device for "{0}" or remove it.','Escribe el valor del aviso de "{0}".':'Type the alert value for "{0}".','Guardado. Así se verá el salvapantallas.':'Saved. This is how the screensaver will look.',
}};
let idioma='es',doce=false;
const tr=(s,...x)=>(TEXTOS[idioma]?.[s]??String(s)).replace(/\{(\d)\}/g,(_,i)=>x[i]);
// Sin preferencia manda el idioma del equipo; si no está traducido, inglés.
function formato(cfg){
 const equipo=String(globalThis.navigator?.language??'').slice(0,2).toLowerCase();
 idioma=Object.hasOwn(IDIOMAS,cfg.idioma)?cfg.idioma:Object.hasOwn(IDIOMAS,equipo)?equipo:'en';doce=cfg.doce===true;
 if(typeof document!=='undefined')document.documentElement.lang=idioma;
}
// Lo que devuelve f en cada idioma, para comparar avisos escritos en cualquiera.
const enTodos=f=>{const antes=idioma;try{return Object.keys(IDIOMAS).map(i=>{idioma=i;return f()})}finally{idioma=antes}};
const DIAS=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const dosCifras=m=>String(m).padStart(2,'0'),h12=h=>h%12||12,sufijo=h=>h<12?' AM':' PM';
const enReloj=d=>`${doce?h12(d.getHours()):d.getHours()}:${dosCifras(d.getMinutes())}`;
const enHora=d=>enReloj(d)+(doce?sufijo(d.getHours()):'');
const soloHora=(h,largo)=>doce?h12(h)+sufijo(h):h+(largo?':00':' h');
const enFecha=d=>{const s=d.toLocaleDateString(LOCALES[idioma],{weekday:'long',day:'numeric',month:'long'});return s[0].toUpperCase()+s.slice(1)};
if(typeof module!=='undefined')module.exports={IDIOMAS,LOCALES,TEXTOS,tr,formato,enTodos,DIAS,MESES,enReloj,enHora,soloHora,enFecha,idiomaActual:()=>idioma};
