# Formato de `estado.json`

El PC escribe este archivo en la rama `estado` del repositorio del panel. La web lo lee por la API de GitHub (con ETag, para no gastar el límite de 60 consultas por hora) y, si se agota, por raw.githubusercontent.com.

## Cuándo se publica

- Al empezar y al terminar cada agente.
- Cada 2 minutos mientras hay una ejecución en marcha y, en el canal de Shorts, en cuanto cambia un paso.
- Al terminar la ejecución y al generar los Shorts.

## Estructura

```json
{
  "version": 1,
  "actualizado": "2026-12-02T14:40:00+01:00",
  "pc": { "en_linea": true, "bateria": 92, "enchufado": true },
  "canales": [
    {
      "id": "economia-personal",
      "nombre": "Euros Claros",
      "color": "#22c55e",
      "activo": true,

      "ejecucion": {
        "fecha_video": "2026-12-02",
        "tema": "Pensiones 2027: cuánto suben",
        "estado": "en_curso",
        "inicio": "2026-12-02T13:18:00+01:00",
        "fin": null,
        "eta_fin": null,
        "mensaje": null,
        "agentes": [
          {
            "id": "montador",
            "nombre": "Montador",
            "rol": "Monta el vídeo",
            "estado": "en_curso",
            "detalle": "Renderizando capítulo 7 de 10",
            "inicio": "2026-12-02T14:14:00+01:00",
            "fin": null,
            "estimado_s": 1500,
            "progreso": 0.62
          }
        ]
      },

      "video": {
        "titulo": "Pensiones 2027: subida del 3,5 % y mínimas de hasta el 14,2 %",
        "duracion_s": 662,
        "url": "https://studio.youtube.com/video/XXXX/edit",
        "miniatura": null,
        "publicacion": "2026-12-02T19:00:00+01:00",
        "visibilidad": "privado"
      },

      "shorts": {
        "fecha_video": "2026-12-02",
        "items": [
          {
            "id": "2026-12-02-01",
            "rank": 1,
            "puntuacion": 9.1,
            "hora": "2026-12-02T19:30:00+01:00",
            "titulo": "Sigues esperando una paguilla que ya no existe",
            "descripcion": "¿Sabías que depende del IPC de noviembre?",
            "hashtags": ["#pensiones", "#paguilla", "#jubilacion"],
            "duracion_s": 27,
            "url": "https://github.com/USUARIO/REPO/releases/download/shorts-2026-12-02/01_1930_paguilla.mp4",
            "archivo": "01_1930_paguilla.mp4",
            "miniatura": "https://github.com/USUARIO/REPO/releases/download/shorts-2026-12-02/01_1930_paguilla.jpg",
            "peso_mb": 21.4
          }
        ]
      },

      "historial": [
        { "fecha": "2026-12-01", "titulo": "Euríbor al 3,3 %...", "duracion_s": 602, "shorts": 11, "estado": "hecho", "url": "https://studio.youtube.com/video/qNohT00_htQ/edit" }
      ]
    }
  ]
}
```

## Valores

- `ejecucion.estado`: `inactivo`, `en_curso`, `hecho` o `error`.
- `agentes[].estado`: `pendiente`, `en_curso`, `hecho`, `aviso` (terminó con avisos), `error` o `saltado`.
- `agentes[].id`: la web tiene iconos para `tendencias`, `editor`, `investigador`, `guionista`, `revisor`, `verificador`, `locutor`, `musical`, `imagenes`, `subtitulos`, `montador`, `miniaturas`, `seo`, `clipper`, `calidad`, `publicador` y `analista`. Cualquier otro id se pinta con un icono genérico.
- `estimado_s`: media de lo que tardó ese agente en las últimas 5 ejecuciones del canal (si no hay historial, un valor por defecto). Con esto la web calcula el porcentaje y la hora de fin.
- `progreso` (opcional, de 0 a 1): si el agente sabe cuánto lleva (por ejemplo, fotogramas renderizados), mejor que el cálculo por tiempo.
- `eta_fin` (opcional): si se rellena, la web la usa en vez de calcularla.
- `video.visibilidad`: `privado`, `programado` o `publico`.
- `shorts.items`: los 6 elegidos, con `rank` 1 = el mejor y `hora` = hora de subida del calendario.
- Todas las fechas en ISO 8601 con zona horaria.

## Shorts

Cada día el PC crea una Release `shorts-AAAA-MM-DD` y sube los 6 Shorts (y su miniatura .jpg si existe) como archivos de la Release. La `url` de cada Short es su `browser_download_url`. Se guardan las Releases de los últimos 7 días y las anteriores se borran.

## Nunca

- Nada de `secretos\`, tokens, claves ni rutas del PC dentro de `estado.json`. El repositorio es público.

## Canal de solo Shorts

Con `"flujo": "shorts"` el canal lleva además:

- `shorts.items[]`: `youtube` y `tiktok` (textos por plataforma), `caduca` (fecha hasta la que valen los datos), `yt` y `tt` (ya subido) y, solo en el panel del PC, `muestra`.
- `preparacion[]`: `titulo`, `etapa`, `trabajando`, `revisar`, `hora` prevista, `version` del guion y `fases[]` (`nombre` y `estado`: `hecho`, `en_curso`, `pendiente` o `error`), el recorrido de cada Short entre los agentes.
- `temas`: `fecha` e `items[]` con `tema`, `puntos`, `fuente`, `url` y `motivos`.
- `ejecucion.estado` puede ser `pausa`.

El panel del PC (`python -B -m shorts.panel_local`) sirve estos mismos datos en `127.0.0.1:8770`, se refresca cada 2 segundos y guarda marcas y horas en el calendario. En la web pública las marcas se guardan en el navegador.
