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
 
## Windows
El proyecto Electron incluye el instalador NSIS, conversión MP4 H.264/AAC con FFmpeg y actualizador electron-updater. Para compilar localmente: instala Node.js 22, ejecuta npm install y npm run dist. El instalador quedará en dist si la compilación termina correctamente. El workflow de GitHub Actions valida Chromium, compila Windows y publica un release con el EXE y latest.yml. Si no se dispara por un commit, usa Actions → Validar y publicar Windows → Run workflow (main). Incrementa version en package.json para cada versión publicada. Las actualizaciones se buscan con el botón Actualizar, se descargan y solicitan reiniciar; solo funciona desde una instalación publicada. Las compilaciones sin certificado de firma pueden generar advertencias de Windows SmartScreen.

## Verificación y límites
La revisión ejecutó 4.235 fotogramas en Canvas/DOM simulados, siete presets y guardado sin duplicación accidental. Se comprobó la sintaxis del renderer, main, preload y script de prueba. El smoke test real de Chromium está incluido en tests/smoke.cjs y configurado en CI; su ejecución, el instalador, la conversión nativa y el ciclo de actualización aún necesitan confirmación. El motor es Canvas 2D vectorial, no IA generativa ni 3D. La captura de video es en tiempo real; FPS y calidad dependen del hardware. En navegador, MP4 depende de códecs disponibles; si no, WebM. En escritorio se ofrece conversión local a MP4. No se requiere servicio de generación de video externo. FFmpeg está sujeto a la licencia de la compilación distribuida por ffmpeg-static; revisar https://ffmpeg.org/legal.html y https://github.com/eugeneware/ffmpeg-static antes de redistribuir el instalador.

Todo el desarrollo se mantiene en main.
