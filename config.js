// Configuración del panel. Solo hay que tocar "repo".
window.PANEL_CONFIG = {
  // Repositorio de GitHub donde el PC publica el estado, en formato "usuario/repositorio".
  // Mientras esté vacío, el panel muestra datos de ejemplo.
  repo: "marcmancilla/panel-videos",

  // Rama y archivo donde el PC escribe el estado (no hace falta cambiarlos).
  rama_estado: "estado",
  archivo_estado: "estado.json",

  // Cada cuántos segundos se consulta el estado.
  refresco_trabajando_s: 65, // mientras hay un vídeo en marcha (GitHub admite 60 consultas por hora)
  refresco_reposo_s: 120,    // cuando no hay nada en marcha

  // Zona horaria en la que se muestran las horas.
  zona: "Europe/Madrid"
};
