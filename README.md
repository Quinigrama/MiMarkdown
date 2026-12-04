# Mi Markdown

👉 **Abrir la app:** https://quinigrama.github.io/MiMarkdown/

Convierte **PDF** y **transcripciones de YouTube** a **Markdown** directamente en tu navegador, para subirlos a Claude gastando muchos menos tokens.

- 100 % local: el PDF nunca sale de tu dispositivo (salvo en la pestaña opcional ✍️ A mano, ver abajo)
- Detecta títulos, listas, negritas y une las palabras partidas con guion
- Quita encabezados, pies y números de página repetidos
- Convierte las tablas sencillas en tablas Markdown
- **OCR** (Tesseract.js) para páginas escaneadas, también en local
- Detecta páginas con **imágenes, gráficos o tablas** y te deja elegir cuáles adjuntar como imagen (ZIP con `.md` + `pagina-N.jpg`, o compartir todo junto)
- **Pestaña Unir**: junta varios PDF y/o imágenes en un solo PDF (ordenar, girar, quitar; páginas A4 o tamaño de la imagen) y, si quieres, lo pasa a Markdown
- **Pestaña Anonimizar**: tu lista de datos a ocultar (guardada solo en el dispositivo, editable, con copia de seguridad) + detección automática de DNI/NIE, teléfonos, emails e IBAN. En el Markdown los cambia por etiquetas (`[NOMBRE 1]`); en PDF e imágenes los tapa con recuadros negros (con OCR en escaneos) y genera un PDF sin texto oculto
- **Pestaña ✍️ A mano** (opcional, *no* local): transcribe la letra a mano de fotos o PDF escaneados con **Gemini** usando tu propia API Key (gratis en aistudio.google.com, se guarda solo en tu dispositivo). Elige sola el modelo Flash más nuevo, usa tu glosario personal para las palabras difíciles, ignora los sellos de la libreta, marca `[ilegible]` lo que no se lee y puede pasar los esquemas a tablas o añadir una síntesis. Las fotos se envían a Google: en el plan gratuito pueden usarse para mejorar sus productos
- Calcula los tokens estimados y el ahorro
- Descargar `.md`, copiar o compartir directamente con la app de Claude
- Instalable (PWA) y funciona sin conexión

## Publicar en GitHub Pages
1. Sube todos los archivos a la raíz del repositorio `MiMarkdown`.
2. *Settings → Pages → Deploy from a branch → `main` / `(root)`*.
3. Abre `https://<usuario>.github.io/MiMarkdown/` y pulsa «Instalar» / «Añadir a pantalla de inicio».

## Limitaciones
- La pestaña ✍️ A mano necesita conexión y una API Key de Gemini; revisa siempre el texto, sobre todo nombres propios y números.
- El OCR descarga unos 6 MB la primera vez y tarda unos segundos por página; revisa el texto, puede tener fallos.
- Las tablas complejas (celdas en varias líneas) pueden salir desordenadas: adjunta esa página como imagen.
