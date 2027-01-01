/* Panel de control · Fábrica de vídeos
 * Lee estado.json (publicado por el PC en la rama "estado" del repositorio)
 * y pinta el anillo 3D de agentes, el progreso, los Shorts e historial.
 */
(() => {
  "use strict";

  const CFG = Object.assign({
    repo: "", rama_estado: "estado", archivo_estado: "estado.json",
    refresco_trabajando_s: 45, refresco_reposo_s: 300, zona: "Europe/Madrid"
  }, window.PANEL_CONFIG || {});

  const qs = new URLSearchParams(location.search);
  if (qs.get("repo")) CFG.repo = qs.get("repo");
  const DEMO = qs.has("demo") || !CFG.repo;
  // Panel servido por este PC: lee el estado directamente y puede guardar cambios en el calendario.
  const local = ["127.0.0.1", "localhost"].includes(location.hostname) && (CFG.local === true || qs.has("local"));
  const EDITA = local && CFG.local === true;

  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Iconos (trazos estilo Lucide, MIT) ----------
  const P = {
    tendencias: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    editor: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>',
    investigador: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    guionista: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    revisor: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    verificador: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    locutor: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    musical: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    imagenes: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    subtitulos: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/>',
    montador: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4"/>',
    miniaturas: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M9 21V9"/>',
    seo: '<path d="M12 2H2v10l9.29 9.29a1 1 0 0 0 1.41 0l8.59-8.59a1 1 0 0 0 0-1.41Z"/><circle cx="7" cy="7" r="1.5"/>',
    clipper: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
    calidad: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    publicador: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><path d="M12 3v12"/>',
    analista: '<path d="M3 3v18h18"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    agente: '<rect width="16" height="12" x="4" y="8" rx="2"/><path d="M12 8V4H8M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><path d="M12 15V3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18M17 3v18M3 7.5h4M3 12h18M3 16.5h4M17 7.5h4M17 16.5h4"/>',
    youtube: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    tiktok: '<path d="M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'
  };
  const ico = (k, extra = "") => `<svg class="i ${extra}" viewBox="0 0 24 24" aria-hidden="true">${P[k] || P.agente}</svg>`;

  const ROLES = {
    tendencias: "Detecta temas virales", editor: "Elige el tema del día", investigador: "Reúne fuentes",
    guionista: "Escribe el guion", revisor: "Revisa el guion", verificador: "Comprueba cada cifra",
    locutor: "Pone la voz", musical: "Elige la música", imagenes: "Busca clips e imágenes",
    subtitulos: "Sincroniza subtítulos", montador: "Monta el vídeo", miniaturas: "Miniatura y título",
    seo: "Título, descripción y etiquetas", clipper: "Corta los Shorts", calidad: "Control de calidad final",
    publicador: "Sube y programa", analista: "Aprende de las estadísticas"
  };

  // ---------- Tiempo ----------
  const fmtHora = (d) => new Intl.DateTimeFormat("es-ES", { hour: "2-digit", minute: "2-digit", timeZone: CFG.zona }).format(d);
  const fmtDia = (d) => new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", timeZone: CFG.zona }).format(d);
  const diaKey = (d) => new Intl.DateTimeFormat("en-CA", { timeZone: CFG.zona }).format(d);
  const fmtDur = (s) => {
    s = Math.max(0, Math.round(s));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
    if (h) return `${h} h ${String(m).padStart(2, "0")} min`;
    if (m) return `${m} min${m < 10 && ss ? ` ${ss} s` : ""}`;
    return `${ss} s`;
  };
  const fmtMMSS = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  const fmtRel = (d) => {
    const diff = (d - Date.now()) / 1000, a = Math.abs(diff);
    const t = a < 60 ? "unos segundos" : a < 3600 ? `${Math.round(a / 60)} min` : a < 86400 ? fmtDur(a) : `${Math.round(a / 86400)} días`;
    return diff >= 0 ? `dentro de ${t}` : `hace ${t}`;
  };
  const D = (x) => (x ? new Date(x) : null);

  // ---------- Estado ----------
  let data = null, canalId = localStorage.getItem("panel.canal") || null, orden = "hora";
  let etag = null, lastOk = 0, timer = null, usarRaw = false;

  async function cargar() {
    if (DEMO) { data = demo(); lastOk = Date.now(); return true; }
    const [owner, repo] = CFG.repo.split("/");
    try {
      let res;
      if (local) {
        res = await fetch("estado.json", {cache: "no-store", headers: etag ? { "If-None-Match": etag } : {}});
        if (res.status === 304) { lastOk = Date.now(); data.actualizado = new Date().toISOString(); return true; }
        if (res.ok) etag = res.headers.get("ETag");
      } else if (!usarRaw) {
        const url = `https://api.github.com/repos/${owner}/${repo}/contents/${CFG.archivo_estado}?ref=${encodeURIComponent(CFG.rama_estado)}`;
        const h = { Accept: "application/vnd.github.raw+json" };
        if (etag) h["If-None-Match"] = etag;
        res = await fetch(url, { headers: h, cache: "no-store" });
        if (res.status === 304) { lastOk = Date.now(); return true; }
        if (res.status === 403 || res.status === 429) { usarRaw = true; setTimeout(() => (usarRaw = false), 15 * 60 * 1000); }
        else if (res.ok) etag = res.headers.get("ETag");
      }
      if (usarRaw && !local) {
        res = await fetch(`https://raw.githubusercontent.com/${owner}/${repo}/${CFG.rama_estado}/${CFG.archivo_estado}?t=${Date.now()}`, { cache: "no-store" });
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = await res.json();
      lastOk = Date.now();
      return true;
    } catch (e) {
      console.warn("No se pudo leer el estado:", e);
      return false;
    }
  }

  function canal() {
    const cs = (data && data.canales) || [];
    return cs.find((c) => c.id === canalId) || cs.find((c) => c.ejecucion && c.ejecucion.estado === "en_curso") || cs[0] || null;
  }

  // Progreso y ETA a partir de los tiempos estimados de cada agente.
  function calc(ej) {
    const ags = (ej && ej.agentes) || [];
    let total = 0, hecho = 0, restante = 0;
    const now = Date.now();
    for (const a of ags) {
      const est = Math.max(1, a.estimado_s || 60);
      total += est;
      if (a.estado === "hecho" || a.estado === "aviso" || a.estado === "saltado") { hecho += est; continue; }
      if (a.estado === "en_curso") {
        const trans = a.inicio ? (now - D(a.inicio)) / 1000 : 0;
        const p = typeof a.progreso === "number" ? a.progreso : Math.min(0.95, trans / est);
        a._p = p; a._trans = trans; a._rest = Math.max(est * (1 - p), est - trans, 0);
        hecho += est * p; restante += a._rest;
      } else if (a.estado !== "error") restante += est;
    }
    const pct = total ? Math.round((hecho / total) * 100) : 0;
    const eta = ej && ej.eta_fin ? D(ej.eta_fin) : new Date(now + restante * 1000);
    return { pct: ej && ej.estado === "hecho" ? 100 : Math.min(99, pct), eta, restante };
  }

  // ---------- Render ----------
  let vista = "agentes", fichaId = null;

  function render() {
    const c = canal();
    renderTabs();
    renderSync();
    if (!c) {
      $("#resumen").innerHTML = `<div class="empty">Aún no hay datos del PC.</div>`;
      return;
    }
    document.documentElement.style.setProperty("--accent", c.color || "#22c55e");
    renderResumen(c);
    renderAnillo(c);
    const reproduciendo = [...document.querySelectorAll(".short video")].some((v) => !v.paused);
    if (!reproduciendo && !editando()) renderShorts(c);
    renderPreparacion(c);
    renderTemas(c);
    renderHistory(c);
    if (fichaId) renderFicha(c, fichaId);
    const n = pendientes(c).length;
    $("#n-shorts").textContent = n ? n : "";
    $("#foot").textContent = DEMO
      ? "Modo ejemplo · configura el repositorio en config.js"
      : EDITA ? "Panel de este PC · en directo" : `Datos de ${CFG.repo} · rama ${CFG.rama_estado}`;
  }

  function renderTabs() {
    const cs = (data && data.canales) || [];
    const cur = canal();
    $("#canales").innerHTML = cs.map((c) => `
      <button class="tab ${cur && c.id === cur.id ? "on" : ""}" data-canal="${esc(c.id)}" role="tab">
        <span class="sw" style="background:${esc(c.color || "#22c55e")}"></span>${esc(c.nombre)}
        ${c.ejecucion && c.ejecucion.estado === "en_curso" ? '<span class="run-dot" title="Trabajando"></span>' : ""}
      </button>`).join("");
  }

  function renderSync() {
    const live = $("#live"), txt = $("#live-txt");
    const upd = data && data.actualizado ? D(data.actualizado) : null;
    const age = upd ? (Date.now() - upd) / 1000 : Infinity;
    const trabajando = ((data && data.canales) || []).some((c) => c.ejecucion && c.ejecucion.estado === "en_curso");
    live.classList.remove("stale", "off");
    if (DEMO) { txt.textContent = "Ejemplo"; live.classList.add("stale"); }
    else if (!lastOk) { txt.textContent = "Esperando al PC"; live.classList.add("off"); }
    else if (EDITA && Date.now() - lastOk > 15000) { txt.textContent = "Panel cerrado en el PC"; live.classList.add("off"); }
    else if (EDITA && !trabajando) txt.textContent = "Conectado";
    else if (trabajando && age > 600) { txt.textContent = "PC sin señal"; live.classList.add("off"); }
    else if (trabajando) txt.textContent = "En directo";
    else { txt.textContent = "En reposo"; live.classList.add("stale"); }
    $("#sync").textContent = upd ? `Actualizado ${fmtRel(new Date(Math.min(upd, Date.now() - 1)))} · ${fmtHora(upd)}` : "Esperando datos…";

    const b = $("#banner");
    const pc = data && data.pc;
    if (DEMO) { b.hidden = false; b.textContent = "Estás viendo datos de ejemplo. Cuando pongas tu repositorio en config.js, verás el estado real del PC."; }
    else if (trabajando && age > 600) { b.hidden = false; b.textContent = `El PC no envía datos desde ${fmtRel(upd)}. Puede estar apagado, suspendido o sin conexión.`; }
    else if (pc && pc.enchufado === false && typeof pc.bateria === "number" && pc.bateria < 40) { b.hidden = false; b.textContent = `El PC está con batería (${pc.bateria} %) y sin enchufar. Conéctalo para que no se corte el vídeo.`; }
    else b.hidden = true;
  }

  const ETIQ = { en_curso: "Trabajando", hecho: "Terminado", error: "Con error", inactivo: "En reposo", pendiente: "En cola", aviso: "Con avisos", saltado: "Saltado", pausa: "En pausa" };

  // Arriba, solo lo esencial: canal, tema, progreso global con ETA y estado del PC.
  function renderResumen(c) {
    const ej = c.ejecucion || { estado: "inactivo", agentes: [] };
    const k = calc(ej);
    const v = c.video || {};
    const pc = data && data.pc;
    const bat = pc && typeof pc.bateria === "number"
      ? `<span class="pcst ${pc.enchufado === false && pc.bateria < 40 ? "mal" : ""}" title="Estado del PC">${pc.enchufado === false ? "🔋" : "🔌"} ${pc.bateria} %</span>` : "";
    let pie = "";
    if (ej.estado === "en_curso") pie = `Falta <b>${fmtDur((k.eta - Date.now()) / 1000)}</b> · fin <b>${fmtHora(k.eta)}</b>`;
    else if (ej.estado === "hecho" && ej.fin) pie = `Terminado a las <b>${fmtHora(D(ej.fin))}</b>${v.publicacion ? ` · estreno <b>${fmtDia(D(v.publicacion))}, ${fmtHora(D(v.publicacion))}</b>` : ""}`;
    else if (ej.estado === "error") pie = esc(ej.mensaje || "Algo ha fallado: toca el agente en rojo");
    else pie = esc(ej.mensaje || "Esperando la próxima ejecución");
    $("#resumen").className = `resumen ${esc(ej.estado)}`;
    $("#resumen").innerHTML = `
      <div class="r-top">
        <span class="r-canal"><span class="sw" style="background:${esc(c.color || "#22c55e")}"></span>${esc(c.nombre)}</span>
        <span class="pill ${esc(ej.estado)}">${ETIQ[ej.estado] || esc(ej.estado)}</span>
        ${bat}
      </div>
      <h2 class="r-tema">${esc(v.titulo || ej.tema || (c.flujo === "shorts" ? "Esperando el siguiente Short" : "Esperando el siguiente vídeo"))}</h2>
      <div class="r-barra" role="progressbar" aria-valuenow="${k.pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${k.pct}%"></i></div>
      <div class="r-pie"><b class="r-pct">${k.pct}%</b><span>${pie}</span>
        ${v.url ? `<a class="r-link" href="${esc(v.url)}" target="_blank" rel="noopener">${ico("youtube")}Studio</a>` : ""}</div>`;
  }

  // ---------- Anillo 3D ----------
  const INCL = 58;                      // inclinación de la plataforma (grados)
  let rot = 0, autoGiro = true, pausaHasta = 0, testigoAng = null, testigoDestino = null;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)");

  function radio() {
    const e = $("#escena"), w = e.clientWidth || 360, h = e.clientHeight || 480;
    return Math.max(112, Math.min(w * 0.38, h * 0.46, 300));
  }
  const angulo = (i, n) => (i / n) * 360 - 90; // el primero arriba, sentido horario

  function lento(a) {
    if (a.estado !== "en_curso" || !a.inicio) return false;
    return (Date.now() - D(a.inicio)) / 1000 > 2 * Math.max(1, a.estimado_s || 60);
  }
  const claseEstado = (a) => (lento(a) ? "lento" : a.estado || "pendiente");

  function renderAnillo(c) {
    const ags = ((c.ejecucion && c.ejecucion.agentes) || []).filter((a) => a.id !== "analista");
    const analista = ((c.ejecucion && c.ejecucion.agentes) || []).find((a) => a.id === "analista");
    const R = radio(), n = Math.max(1, ags.length);
    const an = $("#anillo");
    an.style.setProperty("--R", `${R}px`);
    an.style.setProperty("--incl", `${innerWidth < 600 ? 48 : INCL}deg`);  // en móvil, anillo menos inclinado (más alto)
    escalaBase = Math.max(0.78, Math.min(1, R / 250));  // monigotes a escala del anillo (y >= 44 px al tocar)
    if (!ags.length) {
      $("#monigotes").innerHTML = "";
      $("#figuras").innerHTML = "";
      $("#caminos").innerHTML = "";
      $("#centro").innerHTML = `<div class="centro-txt">Sin agentes todavía</div>`;
      $("#testigo").hidden = true; $("#testigo-luz").hidden = true;
      return;
    }
    // caminos: un arco de puntos entre cada agente y el siguiente (el sentido del proceso)
    const S = 2 * R + 80, o = S / 2;
    const arc = (i) => {
      const a1 = (angulo(i, n) + 6) * Math.PI / 180, a2 = (angulo(i + 1, n) - 6) * Math.PI / 180;
      return `M ${o + R * Math.cos(a1)} ${o + R * Math.sin(a1)} A ${R} ${R} 0 0 1 ${o + R * Math.cos(a2)} ${o + R * Math.sin(a2)}`;
    };
    const svg = $("#caminos");
    svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
    svg.style.width = svg.style.height = `${S}px`;
    svg.innerHTML = ags.slice(0, -1).map((a, i) => {
      const sig = ags[i + 1];
      const cls = a.estado === "hecho" || a.estado === "aviso" || a.estado === "saltado"
        ? (sig.estado === "en_curso" ? "activo" : sig.estado === "pendiente" ? "" : "hecho") : "";
      return `<path class="camino ${cls}" d="${arc(i)}"/>`;
    }).join("");

    // anclas en el plano del anillo (el navegador calcula la perspectiva) y monigotes en plano
    // encima, colocados en el punto de su ancla: siempre de pie y con sus proporciones.
    const cont = $("#monigotes"), figs = $("#figuras");
    if (cont.children.length !== ags.length) {
      cont.innerHTML = ags.map(() => `<span class="ancla"></span>`).join("");
      figs.innerHTML = ags.map(() => `<button class="mono"></button>`).join("");
    }
    ags.forEach((a, i) => {
      const anc = cont.children[i], el = figs.children[i];
      const ang = angulo(i, n) * Math.PI / 180;
      const st = claseEstado(a);
      const p = a.estado === "en_curso" ? Math.round((a._p || 0) * 100) : null;
      anc.style.left = `${R + 40 + R * Math.cos(ang)}px`;
      anc.style.top = `${R + 40 + R * Math.sin(ang)}px`;
      anc.innerHTML = p !== null ? `<span class="suelo" style="--p:${p}"></span>` : "";
      el.className = `mono ${st}`;
      el.dataset.agente = a.id;
      el.setAttribute("aria-label", `${a.nombre || a.id}: ${ETIQ[a.estado] || a.estado}`);
      const badge = { hecho: "check", aviso: "alert", error: "x", lento: "alert" }[st];
      el.innerHTML = `
        <span class="figura">
          <svg class="cuerpo" viewBox="0 0 60 84" aria-hidden="true">
            <ellipse class="sombra" cx="30" cy="80" rx="18" ry="4"/>
            <rect class="torso" x="12" y="34" width="36" height="42" rx="14"/>
            <circle class="cabeza" cx="30" cy="20" r="15"/>
            <circle class="ojo" cx="25" cy="19" r="2.2"/><circle class="ojo" cx="35" cy="19" r="2.2"/>
            <path class="boca" d="M24 25 q6 5 12 0"/>
          </svg>
          <span class="emblema">${ico(a.id)}</span>
          ${badge ? `<span class="insignia">${ico(badge)}</span>` : ""}
          ${p !== null ? `<span class="pct">${p}%</span>` : ""}
        </span>
        <span class="nombre">${esc(a.nombre || a.id)}</span>`;
    });

    // analista (aparte, en el centro, si viene en los datos)
    $("#centro").innerHTML = analista ? `<span class="ancla centro-ancla"></span>` : "";
    let mc = figs.querySelector(".mono.centro");
    if (analista && !mc) { figs.insertAdjacentHTML("beforeend", `<button class="mono centro" data-agente="analista" aria-label="Analista"></button>`); mc = figs.querySelector(".mono.centro"); }
    if (!analista && mc) mc.remove();
    if (analista) {
      mc.className = `mono centro ${claseEstado(analista)}`;
      mc.innerHTML = `<span class="figura"><span class="emblema grande">${ico("analista")}</span></span><span class="nombre">Analista</span>`;
    }

    // el testigo: va del que terminó al que trabaja y se queda brillando en él
    const cur = ags.findIndex((a) => a.estado === "en_curso");
    const t = $("#testigo");
    if (cur < 0) { t.hidden = true; $("#testigo-luz").hidden = true; testigoAng = null; testigoDestino = null; return; }
    t.hidden = false; $("#testigo-luz").hidden = false;
    const dest = angulo(cur, n);
    if (testigoAng === null) testigoAng = cur > 0 && !reducido.matches ? angulo(cur - 1, n) : dest;
    testigoDestino = dest;
  }

  function posTestigo() {
    const t = $("#testigo");
    if (t.hidden || testigoAng === null) return;
    if (testigoDestino !== null && Math.abs(testigoDestino - testigoAng) > 0.2) {
      testigoAng += (testigoDestino - testigoAng) * (reducido.matches ? 1 : 0.035);
    } else if (testigoDestino !== null) testigoAng = testigoDestino;
    const R = radio(), a = testigoAng * Math.PI / 180;
    t.style.left = `${R + 40 + R * Math.cos(a)}px`;
    t.style.top = `${R + 40 + R * Math.sin(a)}px`;
    $("#testigo-luz").classList.toggle("llego", testigoAng === testigoDestino);
  }

  // coloca cada monigote (en plano) sobre su ancla del anillo 3D, más grande cuanto más cerca
  let escalaBase = 1;
  function colocar() {
    const esc_ = $("#escena").getBoundingClientRect();
    const anclas = [...document.querySelectorAll("#monigotes .ancla, #centro .ancla")];
    const figs = [...document.querySelectorAll("#figuras .mono")];
    if (!anclas.length) return;
    const pts = anclas.map((x) => { const r = x.getBoundingClientRect(); return [r.left + r.width / 2 - esc_.left, r.top + r.height / 2 - esc_.top]; });
    const ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    figs.forEach((f, i) => {
      const p = pts[i]; if (!p) return;
      const k = y1 > y0 ? (p[1] - y0) / (y1 - y0) : 1;
      const s = escalaBase * (0.82 + 0.3 * k);
      f.style.transform = `translate(${p[0].toFixed(1)}px, ${p[1].toFixed(1)}px) scale(${s.toFixed(3)})`;
      f.style.zIndex = String(Math.round(p[1]));
    });
    const t = $("#testigo"), luz = $("#testigo-luz");
    if (!t.hidden) {
      const r = t.getBoundingClientRect();
      luz.style.transform = `translate(${(r.left - esc_.left).toFixed(1)}px, ${(r.top - esc_.top).toFixed(1)}px)`;
      luz.style.zIndex = String(Math.round(r.top - esc_.top) + 1);
    }
  }

  // giro suave del anillo; se para al tocar y se puede girar arrastrando
  function bucle() {
    if (autoGiro && !reducido.matches && Date.now() > pausaHasta && vista === "agentes" && !fichaId) rot += 0.06;
    $("#anillo").style.setProperty("--rot", `${rot}deg`);
    posTestigo();
    colocar();
    requestAnimationFrame(bucle);
  }
  (function arrastre() {
    const esc_ = $("#escena");
    let x0 = null, r0 = 0, movido = false;
    esc_.addEventListener("pointerdown", (e) => { x0 = e.clientX; r0 = rot; movido = false; pausaHasta = Date.now() + 8000; });
    window.addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { movido = true; rot = r0 - dx * 0.35; }
    });
    window.addEventListener("pointerup", () => { x0 = null; pausaHasta = Date.now() + 8000; });
    esc_.addEventListener("click", (e) => { if (movido) { e.stopPropagation(); e.preventDefault(); movido = false; } }, true);
  })();

  // ---------- Ficha del agente ----------
  function renderFicha(c, id) {
    const a = ((c.ejecucion && c.ejecucion.agentes) || []).find((x) => x.id === id);
    if (!a) { cerrarFicha(); return; }
    const est = Math.max(1, a.estimado_s || 60);
    const filas = [];
    const st = claseEstado(a);
    if (a.inicio) filas.push(["Inicio", fmtHora(D(a.inicio))]);
    if (a.estado === "en_curso") {
      const lleva = a._trans || (a.inicio ? (Date.now() - D(a.inicio)) / 1000 : 0);
      filas.push(["Lleva", fmtDur(lleva)], ["Estimado", `~${fmtDur(est)}`],
        ["Termina", `${fmtHora(new Date(Date.now() + (a._rest || 0) * 1000))} (quedan ~${fmtDur(a._rest || 0)})`]);
    } else if (a.fin && a.inicio) filas.push(["Fin", fmtHora(D(a.fin))], ["Tardó", fmtDur((D(a.fin) - D(a.inicio)) / 1000)], ["Estimado", `~${fmtDur(est)}`]);
    else filas.push(["Estimado", `~${fmtDur(est)}`]);
    const p = a.estado === "en_curso" ? Math.round((a._p || 0) * 100) : (a.estado === "hecho" ? 100 : 0);
    $("#ficha").innerHTML = `
      <div class="f-asa" aria-hidden="true"></div>
      <button class="f-cerrar btn sm" data-cerrar aria-label="Cerrar">${ico("x")}</button>
      <div class="f-cab">
        <span class="f-ic ${esc(st)}">${ico(a.id)}</span>
        <div><h3 id="ficha-nombre">${esc(a.nombre || a.id)}</h3><p>${esc(a.rol || ROLES[a.id] || "")}</p></div>
      </div>
      <span class="pill ${esc(a.estado)}">${st === "lento" ? "Tardando más de lo normal" : ETIQ[a.estado] || esc(a.estado)}</span>
      <p class="f-det">${esc(a.detalle || (a.estado === "pendiente" ? "Esperando su turno" : "Sin detalles"))}</p>
      <div class="f-barra"><i style="width:${p}%"></i></div>
      <dl class="f-datos">${filas.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}${a.estado === "en_curso" ? `<dt>Progreso</dt><dd>${p} %</dd>` : ""}</dl>`;
  }
  function abrirFicha(id) {
    fichaId = id;
    const c = canal(); if (!c) return;
    renderFicha(c, id);
    $("#ficha").hidden = false; $("#velo").hidden = false;
    requestAnimationFrame(() => { $("#ficha").classList.add("abierta"); $("#velo").classList.add("on"); });
    pausaHasta = Date.now() + 8000;
  }
  function cerrarFicha() {
    fichaId = null;
    $("#ficha").classList.remove("abierta"); $("#velo").classList.remove("on");
    setTimeout(() => { if (!fichaId) { $("#ficha").hidden = true; $("#velo").hidden = true; } }, 250);
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && fichaId) cerrarFicha(); });

  function cambiarVista(v) {
    vista = v;
    document.querySelectorAll("[data-vista]").forEach((b) => { const on = b.dataset.vista === v; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
    document.querySelectorAll(".vista").forEach((s) => { const on = s.id === `v-${v}`; s.hidden = !on; s.classList.toggle("on", on); });
  }


  // Marcas de "ya subido" guardadas en este navegador.
  const marcaKey = (id, p) => `panel.subido.${id}.${p}`;
  const delPC = (id) => ((((canal() || {}).shorts || {}).items) || []).find((s) => s.id === id) || {};
  const marcado = (id, p) => (EDITA ? !!delPC(id)[p] : localStorage.getItem(marcaKey(id, p)) === "1" || !!delPC(id)[p]);

  // Lo subido a las dos plataformas se quita de la lista un día después de su hora.
  const pendientes = (c) => ((c.shorts && c.shorts.items) || []).filter((s) =>
    c.flujo !== "shorts" || !(marcado(s.id, "yt") && marcado(s.id, "tt")) || Date.now() - D(s.hora) < 24 * 3600e3);

  // Solo se repinta lo que cambia: así no parpadean las imágenes ni se pierde lo que se está pulsando.
  const pintar = (sel, h) => { const el = $(sel); if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  const editando = () => !!document.querySelector(".mover:not([hidden])");

  async function guardar(datos) {
    try {
      const r = await fetch("api/agenda", { method: "POST", headers: { "Content-Type": "application/json", "X-Panel": "1" }, body: JSON.stringify(datos) });
      const j = await r.json();
      if (!r.ok) { toast(j.error || "No se ha podido guardar"); return false; }
      await cargar();
      return true;
    } catch { toast("El panel del PC no responde"); return false; }
  }

  function renderShorts(c) {
    const sh = c.shorts || { items: [] };
    const now = Date.now();
    const items = pendientes(c);
    const hint = $("#shorts-hint");
    document.querySelector(".seg").hidden = c.flujo === "shorts";
    if (!items.length) {
      hint.textContent = "";
      $("#next").hidden = true;
      pintar("#shorts", `<div class="empty">Los Shorts aparecerán aquí con su hora cuando estén terminados.</div>`);
      return;
    }
    const faltan = items.filter((s) => !(marcado(s.id, "yt") && marcado(s.id, "tt"))).length;
    hint.textContent = c.flujo === "shorts"
      ? `${faltan ? `${faltan} por subir` : "Todo subido"}. Descárgalo, copia el texto y márcalo cuando lo subas.`
      : `${items.length} Shorts del vídeo del ${fmtDia(D(sh.fecha_video + "T12:00:00"))}. Descárgalo, copia el texto y márcalo cuando lo subas.`;
    items.sort(orden === "rank" ? (a, b) => a.rank - b.rank : (a, b) => D(a.hora) - D(b.hora));
    // En el canal de Shorts, primero lo que viene, agrupado por día; lo que ya pasó de hora queda al final.
    const porDia = c.flujo === "shorts";
    if (porDia) items.sort((a, b) => (D(a.hora) < now) - (D(b.hora) < now) || D(a.hora) - D(b.hora));
    let grupo = null;

    const sig = items.slice().sort((a, b) => D(a.hora) - D(b.hora))
      .find((s) => !(marcado(s.id, "yt") && marcado(s.id, "tt")) && D(s.hora) > now - 30 * 60 * 1000);
    const nx = $("#next");
    if (sig) {
      nx.hidden = false;
      const falta = (D(sig.hora) - now) / 1000;
      nx.innerHTML = `
        <span class="ic">${ico("bell")}</span>
        <div class="t"><b>Siguiente: ${esc(sig.titulo)}</b><span>${fmtDia(D(sig.hora))} a las ${fmtHora(D(sig.hora))}${c.flujo === "shorts" ? "" : ` · Short n.º ${sig.rank}`}</span></div>
        <div class="cd" data-cd="${esc(sig.hora)}">${falta > 0 ? fmtDur(falta) : "¡Ahora!"}</div>`;
    } else nx.hidden = true;

    pintar("#shorts", items.map((s) => {
      const hora = D(s.hora);
      const yt = marcado(s.id, "yt"), tt = marcado(s.id, "tt");
      const past = hora < now;
      const media = s.url
        ? `<video preload="none" playsinline ${s.miniatura ? `poster="${esc(s.miniatura)}"` : ""} src="${esc(s.url)}"></video>
           <button class="play" aria-label="Ver Short"><span><svg viewBox="0 0 24 24">${P.play}</svg></span></button>`
        : `<div class="ph">${ico("film")}</div>`;
      const texto = [s.descripcion, (s.hashtags || []).join(" ")].filter(Boolean).join("\n\n");
      const nombre = past ? "Ya ha pasado su hora" : fmtDia(hora);
      const cabecera = porDia && nombre !== grupo ? `<h3 class="dia">${esc(nombre)}</h3>` : "";
      grupo = nombre;
      return `${cabecera}
        <article class="short ${yt && tt ? "done" : ""} ${past ? "past" : ""}" data-id="${esc(s.id)}">
          <div class="media">
            ${media}
            <div class="tags">
              ${s.muestra ? `<span class="chip gold">Muestra, no subir</span>` : c.flujo === "shorts" ? `<span class="chip">${ico("film")}${yt && tt ? "Subido" : past ? "Toca subirlo" : "Programado"}</span>`
                : `<span class="chip ${s.rank === 1 ? "gold" : ""}">${ico("trophy")}${s.rank === 1 ? "El mejor" : `n.º ${s.rank}`}</span>`}
              <span class="chip time">${ico("clock")}${fmtHora(hora)} · ${fmtDia(hora)}</span>
            </div>
            ${s.duracion_s ? `<span class="chip dur">${fmtMMSS(s.duracion_s)}</span>` : ""}
          </div>
          <div class="body">
            ${s.video ? `<span class="chip" style="margin-bottom:6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(s.video)}">${esc(s.video)}</span>` : ""}
            <div class="title">${esc(s.titulo)}</div>
            ${s.caduca && diaKey(hora) > s.caduca ? `<div class="desc">⚠️ Los datos se revisaron hasta el ${fmtDia(D(s.caduca + "T12:00:00"))}. Adelántalo o pide otra revisión.</div>` : ""}
            ${typeof s.puntuacion === "number" ? `<div class="score"><span>Gancho</span><span class="meter"><i style="width:${Math.min(100, s.puntuacion * 10)}%"></i></span><b>${s.puntuacion.toFixed(1)}</b></div>` : ""}
            ${s.youtube || s.tiktok ? "" : (s.descripcion ? `<div class="desc">${esc(s.descripcion)}</div>` : "")}
            ${s.youtube || s.tiktok ? "" : ((s.hashtags || []).length ? `<div class="hash">${esc(s.hashtags.join(" "))}</div>` : "")}
            ${s.youtube || s.tiktok ? "" : (s.comentario_fijado ? `<div class="desc" title="Publícalo y fíjalo nada más subir">📌 ${esc(s.comentario_fijado)}</div>` : "")}
            <div class="row">
              ${s.url
                // enlace directo al archivo de la Release, en una pestaña nueva: en el móvil (y con el panel
                // añadido a la pantalla de inicio) un enlace a otro dominio en la misma ventana no hace nada
                ? `<a class="btn primary sm" href="${esc(encodeURI(decodeURI(s.url)))}" target="_blank" rel="noopener" download="${esc(s.archivo || s.id + ".mp4")}">${ico("download")}Descargar${s.peso_mb ? ` · ${Math.round(s.peso_mb)} MB` : ""}</a>`
                : `<span class="btn sm" aria-disabled="true" title="Se está subiendo; el panel lo reintenta solo">${ico("clock")}Preparando descarga…</span>`}
              ${s.youtube || s.tiktok ? "" : `<button class="btn sm" data-copy="${esc(s.titulo)}">${ico("copy")}Título</button>
              <button class="btn sm" data-copy="${esc(texto)}">${ico("copy")}Texto</button>
              ${s.comentario_fijado ? `<button class="btn sm" data-copy="${esc(s.comentario_fijado)}" title="${esc(s.comentario_fijado)}">${ico("copy")}Comentario fijado</button>` : ""}`}
            </div>
            ${s.youtube || s.tiktok ? `
            <div class="plataformas">
              ${s.youtube ? `<div class="pf"><div class="pf-cab">${ico("youtube")}YouTube</div>
                <div class="pf-txt" title="Título">${esc(s.youtube.titulo)}</div>
                <div class="pf-bt">
                  <button class="btn sm" data-copy="${esc(s.youtube.titulo)}">${ico("copy")}Título</button>
                  <button class="btn sm" data-copy="${esc(s.youtube.descripcion)}">${ico("copy")}Descripción</button>
                  ${s.youtube.comentario_fijado ? `<button class="btn sm" data-copy="${esc(s.youtube.comentario_fijado)}">${ico("copy")}Comentario</button>` : ""}
                </div></div>` : ""}
              ${s.tiktok ? `<div class="pf"><div class="pf-cab">${ico("tiktok")}TikTok</div>
                <div class="pf-txt" title="Texto">${esc(s.tiktok.texto)}</div>
                <div class="pf-bt">
                  <button class="btn sm" data-copy="${esc(s.tiktok.texto)}">${ico("copy")}Texto</button>
                  ${s.tiktok.comentario_fijado ? `<button class="btn sm" data-copy="${esc(s.tiktok.comentario_fijado)}">${ico("copy")}Comentario</button>` : ""}
                </div></div>` : ""}
            </div>` : ""}
            <div class="plat">
              <button class="btn sm" data-mark="yt" aria-pressed="${yt}">${ico("youtube")}${yt ? "Subido" : "YouTube"}</button>
              <button class="btn sm" data-mark="tt" aria-pressed="${tt}">${ico("tiktok")}${tt ? "Subido" : "TikTok"}</button>
            </div>
            ${EDITA && !s.muestra ? `
            <div class="row"><button class="btn sm" data-mover>${ico("clock")}Cambiar hora</button><button class="btn sm" data-descartar>${ico("x")}Descartar</button></div>
            <div class="mover" hidden><input type="datetime-local" aria-label="Nueva fecha y hora" value="${esc(diaKey(hora) + "T" + fmtHora(hora))}"><button class="btn primary sm" data-guardar-hora>Guardar</button></div>` : ""}
          </div>
        </article>`;
    }).join(""));
  }

  function renderPreparacion(c) {
    const faltan = c.preparacion || [];
    // Los ya terminados de la misma tirada siguen a la vista, para saber cuántos quedan.
    const dia = faltan.length ? diaKey(D(faltan[0].hora)) : "";
    const listos = ((c.shorts || {}).items || []).filter((x) => diaKey(D(x.hora)) === dia)
      .map((x) => ({ titulo: x.titulo, hora: x.hora, etapa: "Listo", listo: true, fases: ((faltan[0] || {}).fases || []).map((f) => ({ ...f, estado: "hecho" })) }));
    const p = faltan.length ? [...listos, ...faltan] : [];
    $("#preparacion").hidden = !p.length;
    pintar("#prep-lista", p.map((x) => `
      <div class="hrow">
        <span class="d">${fmtDia(D(x.hora))} · ${fmtHora(D(x.hora))}</span>
        <span class="tt" title="${esc(x.titulo)}">${esc(x.titulo)}</span>
        <span class="m">${x.listo ? "" : x.version > 1 ? `Versión ${esc(x.version)} del guion` : "Hora prevista"}</span>
        <span class="pill ${x.revisar ? "error" : x.listo ? "hecho" : x.trabajando ? "en_curso" : ""}">${esc(x.etapa)}</span>
        <ol class="fases">${(x.fases || []).map((f) => `<li class="${esc(f.estado)}">${esc(f.nombre)}</li>`).join("")}</ol>
      </div>`).join(""));
  }

  function renderTemas(c) {
    const t = c.temas || { items: [] };
    document.querySelector('[data-vista="temas"]').hidden = c.flujo !== "shorts";
    $("#temas-hint").textContent = t.fecha ? `Cola del ${fmtDia(D(t.fecha + "T12:00:00"))}, de mayor a menor interés. Codex comprueba cada tema en la fuente oficial antes de escribirlo.` : "";
    pintar("#temas", (t.items || []).length ? t.items.map((x) => `
      <div class="hrow tema">
        <span class="d">${esc(x.puntos)} puntos</span>
        <span class="tt">${esc(x.tema)}<small>${esc([x.fuente, ...(x.motivos || [])].join(" · "))}</small></span>
        ${/^https:\/\//.test(x.url || "") ? `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener" aria-label="Abrir la fuente">${ico("external")}</a>` : "<span></span>"}
      </div>`).join("") : `<div class="empty" style="border:0">Aún no hay temas en la cola.</div>`);
  }

  function renderHistory(c) {
    const h = c.historial || [];
    if (!h.length) { $("#history").innerHTML = `<div class="empty" style="border:0">Aún no hay vídeos anteriores.</div>`; return; }
    $("#history").innerHTML = h.map((x) => `
      <div class="hrow">
        <span class="d">${fmtDia(D(x.fecha + "T12:00:00"))}</span>
        <span class="tt" title="${esc(x.titulo)}">${esc(x.titulo)}</span>
        <span class="m">${x.duracion_s ? fmtMMSS(x.duracion_s) : ""}${x.shorts ? ` · ${x.shorts} Shorts` : ""}</span>
        ${x.url ? `<a class="btn sm" href="${esc(x.url)}" target="_blank" rel="noopener">${ico("external")}</a>` : `<span class="pill ${esc(x.estado || "hecho")}">${x.estado === "error" ? "Error" : "Hecho"}</span>`}
      </div>`).join("");
  }

  // ---------- Interacción ----------
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("on"), 1800);
  }

  document.addEventListener("click", async (e) => {
    const vb = e.target.closest("[data-vista]");
    if (vb) { cambiarVista(vb.dataset.vista); return; }
    const ag = e.target.closest("[data-agente]");
    if (ag) { abrirFicha(ag.dataset.agente); return; }
    if (e.target.closest("[data-cerrar]") || e.target.id === "velo") { cerrarFicha(); return; }

    const tab = e.target.closest("[data-canal]");
    if (tab) { canalId = tab.dataset.canal; localStorage.setItem("panel.canal", canalId); render(); return; }

    const seg = e.target.closest("[data-orden]");
    if (seg) {
      orden = seg.dataset.orden;
      document.querySelectorAll("[data-orden]").forEach((b) => b.classList.toggle("on", b === seg));
      render(); return;
    }

    const cp = e.target.closest("[data-copy]");
    if (cp) {
      try { await navigator.clipboard.writeText(cp.dataset.copy); toast("Copiado"); }
      catch { const ta = document.createElement("textarea"); ta.value = cp.dataset.copy; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); toast("Copiado"); }
      return;
    }

    const mk = e.target.closest("[data-mark]");
    if (mk) {
      const id = mk.closest(".short").dataset.id, p = mk.dataset.mark, k = marcaKey(id, p);
      if (delPC(id).muestra) { toast("Es una muestra: no se sube"); return; }
      if (EDITA) {
        if (await guardar({ id, [p]: !marcado(id, p) })) { toast(marcado(id, p) ? `Marcado como subido a ${p === "yt" ? "YouTube" : "TikTok"}` : "Marca quitada"); render(); }
        return;
      }
      if (marcado(id, p)) localStorage.removeItem(k); else localStorage.setItem(k, "1");
      toast(marcado(id, p) ? `Marcado como subido a ${p === "yt" ? "YouTube" : "TikTok"}` : "Marca quitada");
      render(); return;
    }

    const mv = e.target.closest("[data-mover]");
    if (mv) { const m = mv.closest(".short").querySelector(".mover"); m.hidden = !m.hidden; return; }
    const gh = e.target.closest("[data-guardar-hora]");
    if (gh) {
      const f = gh.closest(".mover");
      if (await guardar({ id: gh.closest(".short").dataset.id, hora: f.querySelector("input").value })) { f.hidden = true; toast("Hora cambiada"); render(); }
      return;
    }
    const ds = e.target.closest("[data-descartar]");
    if (ds) {
      if (!confirm("¿Quitar este Short del calendario? El vídeo se conserva en el PC.")) return;
      if (await guardar({ id: ds.closest(".short").dataset.id, estado: "descartado" })) { toast("Quitado del calendario"); render(); }
      return;
    }

    const play = e.target.closest(".play");
    if (play) {
      const v = play.parentElement.querySelector("video");
      play.remove(); v.controls = true; v.play().catch(() => {});
    }
  });

  // Cuenta atrás y tiempos en vivo sin volver a pedir datos.
  setInterval(() => {
    const cd = document.querySelector("[data-cd]");
    if (cd) { const f = (D(cd.dataset.cd) - Date.now()) / 1000; cd.textContent = f > 0 ? fmtDur(f) : "¡Ahora!"; }
  }, 1000);
  setInterval(() => { if (data) { const c = canal(); if (c) { renderResumen(c); renderAnillo(c); renderSync(); if (fichaId) renderFicha(c, fichaId); } } }, 15000);
  window.addEventListener("resize", () => { const c = canal(); if (c) renderAnillo(c); });
  requestAnimationFrame(bucle);

  async function ciclo() {
    const ok = await cargar();
    render();
    const trabajando = ((data && data.canales) || []).some((c) => c.ejecucion && c.ejecucion.estado === "en_curso");
    clearTimeout(timer);
    const sinUrl = ((data && data.canales) || []).some((c) => ((c.shorts && c.shorts.items) || []).some((s) => !s.url));
    timer = setTimeout(ciclo, (local ? 2 : DEMO ? 15 : !ok || sinUrl ? 30 : trabajando ? CFG.refresco_trabajando_s : CFG.refresco_reposo_s) * 1000);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ciclo(); });
  ciclo();

  // ---------- Datos de ejemplo ----------
  function demo() {
    const now = Date.now(), min = 60e3;
    const t = (m) => new Date(now + m * min).toISOString();
    const hoy = diaKey(new Date());
    const ag = (id, nombre, estado, est, ini, fin, detalle, extra = {}) => ({ id, nombre, rol: ROLES[id], estado, estimado_s: est, inicio: ini, fin, detalle, ...extra });
    const madrid = (dia, hhmm) => {
      // hora de Madrid -> ISO (aprox. invierno UTC+1)
      return new Date(`${dia}T${hhmm}:00+01:00`).toISOString();
    };
    const manana = diaKey(new Date(now + 86400e3));
    const shorts = [
      { rank: 1, hora: madrid(hoy, "19:30"), titulo: "¿Cuánto sube tu pensión en 2027?", puntuacion: 9.1, duracion_s: 27, descripcion: "¿Te llega para vivir con la subida?", hashtags: ["#pensiones", "#jubilacion", "#finanzaspersonales"] },
      { rank: 3, hora: madrid(hoy, "22:00"), titulo: "La paguilla de enero: ¿la cobrarás?", puntuacion: 8.2, duracion_s: 24, descripcion: "¿Sabías que depende del IPC de noviembre?", hashtags: ["#paguilla", "#pensiones", "#IPC"] },
      { rank: 5, hora: madrid(manana, "08:30"), titulo: "Mínimas: hasta un 14,2 % más", puntuacion: 7.6, duracion_s: 31, descripcion: "¿Conoces a alguien que cobre la mínima?", hashtags: ["#pensionminima", "#pensiones"] },
      { rank: 2, hora: madrid(manana, "11:30"), titulo: "3 errores que te bajan la pensión", puntuacion: 8.8, duracion_s: 33, descripcion: "¿Cuál de los 3 no sabías?", hashtags: ["#jubilacion", "#top3", "#pensiones"] },
      { rank: 4, hora: madrid(manana, "14:30"), titulo: "Viudedad 2027: lo que cambia", puntuacion: 7.9, duracion_s: 26, descripcion: "¿Te afecta este cambio?", hashtags: ["#viudedad", "#pensiones"] },
      { rank: 6, hora: madrid(manana, "17:00"), titulo: "Pensión no contributiva: cifra final", puntuacion: 7.2, duracion_s: 22, descripcion: "¿Cuánto crees que es?", hashtags: ["#pensiones", "#ayudas"] }
    ].map((s, i) => ({ ...s, id: `${hoy}-${String(i + 1).padStart(2, "0")}`, url: null, peso_mb: 18 + i * 1.3,
      youtube: { titulo: s.titulo, descripcion: `${s.descripcion}

#shorts ${s.hashtags.slice(0, 3).join(" ")}`, comentario_fijado: "¿Lo sabías? Responde SÍ o NO 👇" },
      tiktok: { texto: `${s.descripcion} ${s.hashtags.join(" ")}`, comentario_fijado: "¿Lo sabías? Responde SÍ o NO 👇" } }));

    return {
      version: 1,
      actualizado: new Date(now - 20e3).toISOString(),
      pc: { en_linea: true, bateria: 92, enchufado: true },
      canales: [
        {
          id: "economia-personal", nombre: "Euros Claros", color: "#22c55e", activo: true,
          ejecucion: {
            fecha_video: hoy, tema: "Pensiones 2027: cuánto suben", estado: "en_curso", inicio: t(-74),
            agentes: [
              ag("tendencias", "Tendencias", "hecho", 240, t(-74), t(-70), "Elegido: subida de pensiones 2027 (puntuación 8,7)"),
              ag("investigador", "Investigador", "hecho", 420, t(-70), t(-63), "14 fuentes: BOE, Seguridad Social, INE"),
              ag("guionista", "Guionista", "hecho", 600, t(-63), t(-52), "Guion de 1.640 palabras en 10 capítulos"),
              ag("revisor", "Revisor", "hecho", 300, t(-52), t(-47), "3 correcciones aplicadas"),
              ag("verificador", "Verificador", "hecho", 420, t(-47), t(-40), "23 de 23 cifras confirmadas en su fuente"),
              ag("locutor", "Locutor", "hecho", 240, t(-40), t(-36), "Voz de Álvaro, 11:02"),
              ag("musical", "Música", "hecho", 180, t(-36), t(-33), "2 pistas CC0, ducking aplicado"),
              ag("imagenes", "Imágenes", "hecho", 900, t(-33), t(-18), "52 clips revisados con visión"),
              ag("montador", "Montador", "en_curso", 1500, t(-18), null, "Renderizando capítulo 7 de 10"),
              ag("miniaturas", "Miniaturas", "pendiente", 240),
              ag("seo", "SEO", "pendiente", 120),
              ag("clipper", "Clipper", "pendiente", 1200),
              ag("calidad", "Calidad", "pendiente", 300),
              ag("publicador", "Publicador", "pendiente", 600)
            ]
          },
          video: { titulo: "Pensiones 2027: subida del 3,5 % y mínimas de hasta el 14,2 %", duracion_s: 662, publicacion: madrid(hoy, "19:00"), visibilidad: "privado", url: "https://studio.youtube.com/" },
          shorts: { fecha_video: hoy, items: shorts },
          historial: [
            { fecha: diaKey(new Date(now - 86400e3)), titulo: "Euríbor al 3,3 %: cuánto sube tu hipoteca variable en diciembre", duracion_s: 602, shorts: 11, estado: "hecho", url: "https://studio.youtube.com/" }
          ]
        },
        { id: "curiosidades", nombre: "Curiosidades", color: "#a855f7", activo: false, ejecucion: { estado: "inactivo", agentes: [] }, shorts: { items: [] }, historial: [] }
      ]
    };
  }
})();
