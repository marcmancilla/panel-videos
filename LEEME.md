# Panel de control en GitHub Pages

Web estática (HTML, CSS y JS, sin servidor) que muestra en tiempo real qué agente trabaja, qué hace y cuánto falta, y deja los Shorts del día listos para descargar, ordenados por horario o por calidad.

## Archivos

- `index.html`, `assets/styles.css`, `assets/app.js`: la web.
- `config.js`: el único archivo que hay que tocar (el nombre del repositorio).
- `ESQUEMA.md`: formato de `estado.json`, que escribe el PC.

Sin repositorio configurado, o abriendo la web con `?demo`, se ven datos de ejemplo.

## Puesta en marcha (unos 10 minutos)

1. **Crear el repositorio.** En github.com, pulsa New repository, ponle de nombre `panel-videos`, márcalo como **Public** y crea el repositorio. GitHub Pages gratis necesita que sea público. En el panel no hay nada privado: solo el estado de los agentes y los Shorts, que se van a publicar igualmente.
2. **Activar Pages.** En el repositorio, entra en Settings, luego en Pages, y en Source elige Deploy from a branch, con la rama `main` y la carpeta `/ (root)`. La web quedará en `https://USUARIO.github.io/panel-videos/`.
3. **Crear el token para el PC.** En github.com, entra en Settings, luego en Developer settings, Personal access tokens, Fine-grained tokens, y pulsa Generate new token. Configúralo así:
   - Repository access: Only select repositories, con `panel-videos`.
   - Permissions: Contents en Read and write.
   - Caducidad: 1 año.
4. **Guardar el token en el PC, sin pegarlo en ningún chat.** Abre PowerShell y escribe:
   ```powershell
   [Environment]::SetEnvironmentVariable("PANEL_GITHUB_TOKEN", "PEGA_AQUI_EL_TOKEN", "User")
   ```
   Cierra y vuelve a abrir la app de Claude para que lo lea.
5. **Subir la web y el publicador.** El PC sube estos archivos a la rama `main`, pone tu repositorio en `config.js` y empieza a publicar `estado.json` en la rama `estado`.

## Cómo se usa desde el móvil

- Arriba ves el canal y el vídeo en curso, con el porcentaje, la hora de fin y el agente que está trabajando.
- En Shorts para publicar, la tarjeta verde indica cuál toca ahora y cuánto falta. Cada Short tiene botones para descargarlo, copiar el título, copiar el texto (descripción y hashtags) y marcarlo como subido en YouTube y en TikTok. Las marcas se guardan en ese navegador.
- Si el PC deja de enviar datos durante una ejecución, aparece un aviso.

Consejo: abre la web en el móvil y, desde el menú del navegador, usa "Añadir a pantalla de inicio" para tenerla como una app.
