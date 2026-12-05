# 11 Records — Intro Studio 0.6

Generador modular de piezas audiovisuales deportivas, gratuito y local. Negro, dorado y verde.

## Uso inmediato (sin instalación)
Descarga [main.zip](https://github.com/jeffer91/intros/archive/refs/heads/main.zip), descomprime toda la carpeta y abre index.html en Edge o Chrome. Conserva assets junto al HTML. El emblema predeterminado es una versión recortada y reducida del logo original (aprox. 316 × 320); puedes importar la imagen original de mayor resolución en Identidad visual y logo. Para mantener proyectos y recursos al migrar, utiliza el respaldo JSON.

## Cuatro modos independientes
- Intro: personajes, escenarios, movimientos, cámaras, impactos y revelación de logo.
- Ending: despedida, mensajes de suscripción, like y notificaciones, texto de red social, tres composiciones y uno o dos espacios de video recomendado. Los enlaces reales se añaden en YouTube Studio.
- Transición: barrido, destello, balón, iris y partículas, dirección cuando corresponde, fondo y marca opcional.
- Cortinilla: títulos, rankings y estadísticas animados.

Los selectores cambian según el modo. Siete configuraciones rápidas, 2–30 segundos, horizontal/vertical/cuadrado, HD/FHD/4K y solicitud de 30/60 FPS. Vista previa, biblioteca y proyectos (guardar, actualizar, nuevo, duplicar, eliminar, importar/exportar JSON).

## Música propia (0.4)
Importa MP3, WAV, M4A, OGG u otro formato que pueda decodificar Chromium (hasta 50 MB y 15 minutos). La selección automática compara energía RMS y cambios de energía para elegir un fragmento del tamaño del video y aproximar un impacto a la animación; no identifica semánticamente coros ni garantiza un ajuste musical perfecto. En endings prioriza una sección sostenida. Puedes modificar el inicio en modo manual y el volumen, escuchar la vista previa y exportar con la música integrada. Si la canción es más corta que el video, se repite; se aplican fundidos breves. El archivo se mantiene en memoria durante la sesión, no se incluye en proyectos ni respaldos JSON; vuelve a importarlo al reabrir. Usa música con los derechos adecuados para YouTube.
 
## Motor visual articulado (0.5)
El personaje usa un rig 2D por nodos con pelvis, torso, cuello, cabeza, hombros, codos, muñecas, manos, caderas, rodillas, tobillos y pies. La cinemática directa mantiene longitudes de hueso fijas; las poses clave se interpolan suavemente. Los nodos son internos y los cuerpos se rellenan con geometría curva, capas de ropa, iluminación, manos y botas. Cinco roles con 21 opciones en conjunto: futbolista, defensa, portero, árbitro y entrenador. Los duelos asignan poses distintas a ambos actores; el balón sigue una trayectoria vinculada a la patada o al guante. Los cinco escenarios se rediseñaron mediante ilustración procedural, perspectiva, iluminación, gradas y texturas, con fondos almacenados en caché. También se actualizaron fondos de marca para ending y cortinilla. No es captura de movimiento ni física 3D, por lo que los contactos son aproximaciones artísticas.
 
## Fútbol y estilos (0.6)
Cuatro estilos: silueta negra sólida sin líneas internas, anime, manga y realista deportivo semirrealista 2D (sustituye al neón). Los proyectos antiguos con neón se migran a realista al cargar. Se mantienen los identificadores de chilena de proyectos anteriores; bicicleta de regate es un movimiento diferente. El balón tiene radio 13,5 frente a 11 anterior. Hay 27 opciones por rol; se añaden gambeta, drible frente al rival, bicicleta, cabezazo, entrenamiento con conos y desvío con guantes. Las escenas futbolísticas usan trayectorias deterministas, contactos aproximados del rig, rotación y sombra del balón; IK de dos segmentos para apoyos y ajustes de alcance. Los guantes se dibujan con palma y muñequera. Los remates tienen un solo futbolista por defecto. La animación es ilustrada y no una simulación biomecánica completa, no captura de movimiento ni fotorrealismo. Las trayectorias de duelos antiguos y el contacto físico pueden requerir ajuste visual.
 
## Motor espacial 2.5D (0.7)
El motor activo es assets/spatial-football.js: 65 puntos en coordenadas X,Y,Z, dos cadenas IK tridimensionales de pierna y brazo, pelvis, columna, clavículas, cuello, cabeza, manos y dedos. Se proyecta a Canvas 2D para mantener los cuatro estilos y la exportación local. No es una malla 3D, captura de movimiento ni simulador biomecánico completo. El balón utiliza trayectorias analíticas y contactos de coreografía, no un motor de colisiones general. Los nodos de dedos y torsión son referencias auxiliares; el acabado de la mano sigue siendo una forma ilustrada. Se retiran codazo y choque corporal; proyectos antiguos se migran a opciones válidas. Cada acción tiene fases, objetivos de articulación y controles de equilibrio; el contacto de la barrida está dirigido al balón, con descenso de pelvis y desplazamiento transversal del atacante. Se conservan música, formatos, estilos y exportación.
 
## Motor volumétrico y estudio de movimiento (0.8)
Motor por defecto con superficies de geometría 3D procedural, secciones continuas a lo largo de cada extremidad, manos y guantes articulados, sombreado y proyección de cámara. Se conserva el motor ilustrado 2.5D como opción. No se trata de una malla humana única importada ni de skinning de un modelo GLB; la rasterización es aproximada por orden de profundidad en Canvas. Se añaden seis variantes procedurales, cámaras adicionales, fuerza y efecto del balón, integración de gravedad, resistencia, giro, rebote y rozamiento a 120 Hz para impactos seleccionados. El inspector muestra 65 nodos en tres vistas y permite avanzar por fotograma; el ajuste IK modifica tobillos y muñecas manteniendo las longitudes. Los clips JSON 11records-joints-v1 incluyen role, action, frames con t normalizado, heading y nodes; pueden exportarse/importarse localmente. No incluye extracción automática de video, captura real, GLB, motion matching ni motor universal de colisiones. Los clips de terceros requieren conversión y permisos. El fondo sigue siendo procedural 2D y las cámaras cambian la proyección de los objetos, no reconstruyen todo el estadio en 3D. Música y exportación se conservan. La calidad y el rendimiento de la exportación 4K requieren prueba en el equipo.
 
### Ajustes 0.8.1
Se añaden pase con interior y volea; el impulso del balón se ajusta por la velocidad numérica de la extremidad en el instante del contacto. Se incorpora una respuesta simplificada de la red para remates que atraviesan el plano del arco. No es detección de colisiones generalizada; los contactos siguen guiados por la coreografía.
 
## 0.9.0 — WebGL, modelos y captura
El motor principal utiliza Three.js WebGL2 con estadio, geometría, sombras, luces, balón y cámara tridimensionales. Se conserva Canvas como respaldo. El código se empaqueta localmente con esbuild antes de iniciar, probar o compilar; ejecuta npm install tras actualizar. El render WebGL se compone sobre el canvas de exportación (hasta 1920 px de ancho en esta versión; 4K se reescala).
- Importación de GLB 2.0 autocontenidos sin recursos externos ni compresión que requiera decodificadores adicionales. Animaciones nativas o retargeting aproximado de esqueletos humanoides con nombres reconocibles. Los movimientos nativos no ajustan automáticamente el balón ni el inspector del rig de referencia.
- Importación BVH de esqueletos compatibles. Captura local de una persona desde video (máximo 20 s) mediante MediaPipe; el usuario aporta un modelo pose_landmarker_lite.task. Descarga oficial y documentación: https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker . El runtime WASM se distribuye en el instalador. La detección no reconstruye manos, balón ni oclusiones con precisión; requiere revisar el clip.
- Biblioteca de clips por sesión, selección de coincidencia por postura inicial y velocidad, edición de objetivos IK y guardado de poses clave. No es motion matching de un videojuego con transiciones en tiempo real. Exporta los clips JSON para conservarlos.
- Respuesta física contra postes y travesaño y red; los contactos con jugadores siguen coreografiados. Los modelos profesionales y capturas no se incluyen por motivos de licencias y disponibilidad. Los cuatro estilos se aplican al personaje procedural; modelos importados conservan sus materiales.
 
### Ajustes 0.9.1
Normales suavizadas en la geometría procedural, estado visible del renderer, lectura de fotogramas de video más robusta y detección de colisión del balón con cápsulas de torso, cabeza, brazos y piernas del portero durante remates. La simulación no cubre todas las colisiones entre jugadores. Pruebas de importación GLB y BVH con archivos sintéticos.
 
### Ajustes 0.9.2
Conversión de animaciones nativas de GLB compatibles a clips del rig deportivo para editar y recalcular los contactos programados. La biblioteca sigue siendo de sesión; exporta tus clips. Pruebas sintéticas GLB/BVH con formato completo.
 
## 0.10.0 — Escala real y dirección cinematográfica
Unidad común: 120 unidades por metro; campo 105 × 68 m, arco de 7,32 × 2,44 m (medidas interiores), áreas de 16,5 y 5,5 m, círculo de radio 9,15 m, punto penal a 11 m y balón de 22,5 cm de diámetro. Campo y arco 3D comparten coordenadas con la física. Se eliminan estructuras aéreas intrusivas y se dibujan marcas planas. Las jugadas de gol se colocan en la zona de portería y las demás cerca de una banda. La cámara automática gira y sigue jugador, balón y receptor; la toma mantiene continuidad y no usa historial de fotogramas. Las curvas de tiempo desaceleran la preparación y aceleran el impacto; el logo aparece después de la acción. El pase permite A→B→C, pared A→B→A o acción individual; los pases encadenados son coreografía de recepciones y no simulación táctica completa. El cierre de gambeta recupera el balón delante del futbolista sin cambiar el amague. El modelo sigue siendo procedural salvo importación de GLB/capturas.
 
### 0.10.1
Corte de cámara después del impacto para mostrar la llegada del balón, mejor encuadre vertical y protección del editor/exportador de clips frente a secuencias de varios jugadores. La variante de perfil contrario refleja los pases. Las dimensiones se verifican con tolerancia numérica.

## 0.11.0 — Edición exclusiva de chilena
Se bloquean las otras jugadas y se retiran sus controles de la interfaz; el código previo se conserva para compatibilidad. Los proyectos no se borran. Dos futbolistas, centro real desde córner y remate de espaldas a portería; rodillas por cinemática directa, rostro y cabello procedurales, movimiento secundario de camiseta e iluminación progresiva. WebGL requerido para las tomas completas. El balón sigue una trayectoria balística coreografiada, no una simulación de contacto universal. Duración 8 s, logo opcional desactivado por defecto. Se conserva música y exportación.

### 0.11.1
Ajuste de la caída con piernas recogidas, bandera y arco de esquina, focos exteriores con emisión progresiva. Las pruebas comprueban también la altura del tronco al aterrizar.

### 0.11.2
Público distribuido de forma determinista por los cuatro lados desde el primer fotograma, preparación breve de rodillas y brazo elevado, pierna guía primero y golpeo después. Portero con reacción tardía y alcance lateral; centro bombeado y disparo con distintas velocidades y tiempos de vuelo. La coreografía del gol se fija de antemano, no es un partido simulado.

## Windows
El proyecto Electron incluye el instalador NSIS, conversión MP4 H.264/AAC con FFmpeg y actualizador electron-updater. Para compilar localmente: instala Node.js 22, ejecuta npm install y npm run dist. El instalador quedará en dist si la compilación termina correctamente. El workflow de GitHub Actions valida Chromium, compila Windows y publica un release con el EXE y latest.yml. Si no se dispara por un commit, usa Actions → Validar y publicar Windows → Run workflow (main). Incrementa version en package.json para cada versión publicada. Las actualizaciones se buscan con el botón Actualizar, se descargan y solicitan reiniciar; solo funciona desde una instalación publicada. Las compilaciones sin certificado de firma pueden generar advertencias de Windows SmartScreen.

## Verificación y límites
La revisión ejecutó 4.235 fotogramas en Canvas/DOM simulados, siete presets y guardado sin duplicación accidental. Se comprobó la sintaxis del renderer, main, preload y script de prueba. El smoke test real de Chromium está incluido en tests/smoke.cjs y configurado en CI; su ejecución, el instalador, la conversión nativa y el ciclo de actualización aún necesitan confirmación. El motor actual utiliza WebGL 3D con alternativas Canvas; no genera videos por IA generativa. La captura de video es en tiempo real; FPS y calidad dependen del hardware. En navegador, MP4 depende de códecs disponibles; si no, WebM. En escritorio se ofrece conversión local a MP4. No se requiere servicio de generación de video externo. FFmpeg está sujeto a la licencia de la compilación distribuida por ffmpeg-static; revisar https://ffmpeg.org/legal.html y https://github.com/eugeneware/ffmpeg-static antes de redistribuir el instalador.

Todo el desarrollo se mantiene en main.
