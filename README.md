# Lente · Centro Oftalmológico

Demo interactiva de un centro de oftalmología en Bogotá. Incluye una galería de la sede, un catálogo de monturas y lentes, una agenda de citas y una conversación simulada de WhatsApp.

## Abrir la demo

Descarga [index.html](https://raw.githubusercontent.com/pipecode66/oftalmologolanding/main/index.html) y ábrelo en un navegador. El archivo contiene las imágenes, las fuentes, los estilos y el código necesario para usarlo sin conexión.

Para probar el agendamiento, elige una consulta, selecciona el día y la hora y pulsa **Continuar**. Usa **Usar datos de ejemplo** y confirma. En **Mi cita** puedes reprogramar o cancelar la cita de prueba.

La sede, las tarifas y los horarios son ilustrativos. La demo no envía datos ni mensajes. Al recargar la página se borra la cita simulada.

## Editar

La [plantilla](src/plantilla.html) se puede abrir directamente en el navegador. Los estilos están en [src/demo.css](src/demo.css) y la interacción en [src/demo.js](src/demo.js). Los recursos y las licencias de las fuentes están en [assets](assets/).

Después de editar, ejecuta `python generar.py` desde la raíz del proyecto para reconstruir `index.html`. El script usa la biblioteca estándar de Python 3.
