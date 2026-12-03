# 11 Records — Intro Studio v0.2

Generador modular de intros deportivas sin servicios externos de pago. Interfaz negra, dorada y verde.

## Abrir en Windows

1. [Descarga el ZIP de main](https://github.com/jeffer91/intros/archive/refs/heads/main.zip).
2. Descomprime el ZIP en una carpeta permanente.
3. Abre index.html en Edge o Chrome de escritorio.
4. Selecciona una configuración rápida o combina los selectores. Pulsa Generar vista previa.
5. En Identidad visual y logo, importa el emblema original (PNG, JPEG o WebP). Se recuerda localmente si hay espacio disponible.
6. Elige un formato de grabación disponible y pulsa Generar y descargar video. Mantén la pestaña visible.

## Funciones

- Crear, Proyectos y Biblioteca.
- Cuatro configuraciones rápidas: codazo, disparo, atajada y logo.
- Tipo de pieza, cuatro estilos vectoriales 2D, cinco escenarios, personajes, acciones dependientes, interacciones compatibles, cámara, velocidad, efectos, aparición de marca y sonido.
- Duración 2–15 s; formatos 16:9, 9:16 y 1:1; 720p, 1080p y 4K; 30/60 FPS solicitados.
- Vista previa, pausa, reinicio y desplazamiento temporal.
- Logo personalizado, identidad visual, audio sintetizado y exportación local.
- Proyectos con guardado local, carga, duplicación, eliminación y respaldo JSON. El respaldo incluye el logo personalizado.
- MP4 o WebM según disponibilidad de MediaRecorder en el navegador. El rendimiento real puede reducir la fluidez, especialmente en 4K.

## Alcance y verificación

El motor actual es Canvas 2D procedural, no 3D ni IA generativa. Los personajes son vectoriales estilizados. La marca de reserva es tipográfica; importa el logo original para conservar su diseño exacto. El almacenamiento local depende del navegador y de la ubicación del archivo; usa la copia JSON para migrar.

Se comprobó la sintaxis JavaScript, los identificadores de la interfaz y la ejecución lógica con DOM y Canvas simulados: 260 evaluaciones de fotogramas, cuatro configuraciones rápidas y guardado de proyecto. No equivale a una prueba visual, de audio o exportación real en Windows. No incluye instalador EXE, actualización automática ni renderizado offline por fotogramas. El enlace superior descarga la versión de main manualmente.

Todo el código se mantiene en main.
