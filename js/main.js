/* El Quisco · Experiencia Khiska — interacciones
   Sin dependencias. Todo funciona abriendo index.html localmente. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  /* Almacenamiento seguro: puede fallar en modo privado o con datos bloqueados */
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* sin persistencia */ } },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) { /* nada */ } }
  };

  /* ---------- Año en el pie ---------- */
  document.querySelectorAll("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var lista = document.getElementById("menu-principal");
  if (toggle && lista) {
    var cerrar = function () { toggle.setAttribute("aria-expanded", "false"); lista.setAttribute("data-abierto", "false"); };
    toggle.addEventListener("click", function () {
      var abierto = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!abierto));
      lista.setAttribute("data-abierto", String(!abierto));
      if (!abierto) { var primero = lista.querySelector("a"); if (primero) primero.focus(); }
    });
    lista.addEventListener("click", function (e) { if (e.target.closest("a")) cerrar(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { cerrar(); toggle.focus(); }
    });
    window.matchMedia("(min-width: 941px)").addEventListener("change", function (m) { if (m.matches) cerrar(); });
  }

  /* ---------- Modo lectura fácil (P9) ---------- */
  var btnLectura = document.querySelector(".btn-lectura");
  var aplicarLectura = function (activo) {
    doc.classList.toggle("lectura-facil", activo);
    if (btnLectura) btnLectura.setAttribute("aria-pressed", String(activo));
  };
  aplicarLectura(store.get("khiska-lectura-facil") === "1");
  /* En el inicio, al activar la lectura fácil se va directo a Lugares: la ficha queda a un toque */
  var irALugares = function () {
    var lugares = document.getElementById("panoramas");
    if (!lugares) return;
    var quietoL = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(function () { lugares.scrollIntoView({ behavior: quietoL ? "auto" : "smooth", block: "start" }); }, 60);
  };
  if (btnLectura) {
    btnLectura.addEventListener("click", function () {
      var activo = !doc.classList.contains("lectura-facil");
      aplicarLectura(activo);
      store.set("khiska-lectura-facil", activo ? "1" : "0");
      if (activo) irALugares();
    });
  }

  /* Botón "Activar lectura fácil" de la sección Para ti */
  document.querySelectorAll("[data-activar-lectura]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (!doc.classList.contains("lectura-facil") && btnLectura) btnLectura.click();
      else irALugares();
    });
  });

  /* ---------- Videos (js/videos.js) ---------- */
  var listaVideos = document.getElementById("lista-videos");
  var videosVisibles = (window.KHISKA_VIDEOS || []).filter(function (v) { return !v.oculto; });
  var cajaSpot = document.getElementById("video-spot");
  var spots = videosVisibles.filter(function (v) { return v.formato === "horizontal" && v.archivo; });
  var reels = videosVisibles.filter(function (v) { return v.formato !== "horizontal"; });
  if (cajaSpot && spots.length) {
    var escS = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    cajaSpot.innerHTML = spots.map(function (v) {
      return '<figure class="video-card video-card--horizontal"><video controls playsinline preload="metadata"' + (v.poster ? ' poster="' + escS(v.poster) + '"' : "") + '><source src="' + escS(v.archivo) + '" type="video/mp4"></video><figcaption><strong>' + escS(v.titulo) + "</strong></figcaption></figure>";
    }).join("");
    cajaSpot.hidden = false;
  }
  if (listaVideos && reels.length) {
    var esc = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    listaVideos.innerHTML = reels.map(function (v, i) {
      var clase = "video-card" + (i === 0 ? " video-card--destacado" : "");
      var poster = v.poster ? ' poster="' + esc(v.poster) + '"' : "";
      var medio = v.archivo
        ? '<video controls playsinline preload="metadata"' + poster + '><source src="' + esc(v.archivo) + '" type="video/mp4"></video>'
        : '<a class="video-card__enlace" href="' + esc(v.enlace) + '" target="_blank" rel="noopener">' +
          (v.poster ? '<img src="' + esc(v.poster) + '" alt="" loading="lazy">' : "") + '<span class="video-card__play" aria-hidden="true">▶</span><span class="visually-hidden">Ver video: ' + esc(v.titulo) + ' (se abre en otra pestaña)</span></a>';
      return '<figure class="' + clase + '">' + medio + '<figcaption><strong>' + esc(v.titulo) + "</strong></figcaption></figure>";
    }).join("");
    /* El spot horizontal también pausa a los reels al reproducirse */
    if (cajaSpot) cajaSpot.querySelectorAll("video").forEach(function (sv) {
      sv.addEventListener("play", function () { listaVideos.querySelectorAll("video").forEach(function (o) { o.pause(); }); });
    });
    /* El video que se reproduce toma protagonismo y pausa a los demás */
    listaVideos.querySelectorAll("video").forEach(function (vid) {
      vid.addEventListener("play", function () {
        document.querySelectorAll("#mira video").forEach(function (o) { if (o !== vid) o.pause(); });
        listaVideos.querySelectorAll(".video-card").forEach(function (c) { c.classList.toggle("video-card--activo", c.contains(vid)); });
        listaVideos.classList.add("videos--reproduciendo");
      });
      vid.addEventListener("pause", function () {
        vid.closest(".video-card").classList.remove("video-card--activo");
        var todos = [].every.call(listaVideos.querySelectorAll("video"), function (o) { return o.paused; });
        if (todos) listaVideos.classList.remove("videos--reproduciendo");
      });
    });
  }

  /* ---------- Tarjetas: revelar descripción con clic, toque o teclado ---------- */
  document.querySelectorAll(".tarjeta__toggle").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", function () {
      var abierto = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!abierto));
      panel.hidden = abierto;
      btn.firstChild.textContent = abierto ? "Ver más " : "Ver menos ";
    });
  });

  /* ---------- Filtro por dimensión (P2 y P3) ---------- */
  document.querySelectorAll("[data-filtro]").forEach(function (grupo) {
    var objetivo = document.getElementById(grupo.getAttribute("data-filtro"));
    if (!objetivo) return;
    var chips = grupo.querySelectorAll(".chip[data-dimension]");
    var vivo = document.getElementById(grupo.getAttribute("data-resultado"));
    var enlace = document.getElementById(grupo.getAttribute("data-enlace"));

    var aplicar = function (dim, guardar) {
      var visibles = 0;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-dimension") === dim)); });
      objetivo.querySelectorAll(".tarjeta").forEach(function (t) {
        var dims = (t.getAttribute("data-dimension") || "").split(" ");
        var ver = dim === "todo" || dims.indexOf(dim) !== -1;
        t.hidden = !ver;
        if (ver) visibles++;
      });
      if (vivo) vivo.textContent = visibles === 1 ? "Se muestra 1 lugar." : "Se muestran " + visibles + " lugares.";
      if (enlace) enlace.setAttribute("href", dim === "todo" ? "rutas.html" : "rutas.html?dimension=" + encodeURIComponent(dim));
      if (guardar) store.set("khiska-interes", dim);
    };

    chips.forEach(function (c) {
      c.addEventListener("click", function () { aplicar(c.getAttribute("data-dimension"), true); });
    });

    var inicial = "todo";
    var param = new URLSearchParams(window.location.search).get("dimension");
    var validas = Array.prototype.map.call(chips, function (c) { return c.getAttribute("data-dimension"); });
    if (param && validas.indexOf(param) !== -1) inicial = param;
    else if (grupo.hasAttribute("data-recordar") && validas.indexOf(store.get("khiska-interes")) !== -1) inicial = store.get("khiska-interes");
    aplicar(inicial, false);
  });

  /* Saltar la pregunta de intereses */
  document.querySelectorAll("[data-saltar]").forEach(function (a) {
    a.addEventListener("click", function () { store.del("khiska-interes"); });
  });

  /* ---------- Imprimir ficha ---------- */
  document.querySelectorAll("[data-imprimir]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  /* ---------- Formulario "Propón un lugar" (P10) ---------- */
  var form = document.getElementById("form-propuesta");
  if (form) {
    var estado = document.getElementById("form-estado");
    var copiar = document.getElementById("copiar-propuesta");
    var reglas = {
      lugar: function (v) { return v.trim().length >= 3 ? "" : "Escribe el nombre del lugar (mínimo 3 caracteres)."; },
      motivo: function (v) { return v.trim().length >= 20 ? "" : "Cuéntanos un poco más: mínimo 20 caracteres."; },
      correo: function (v) { return !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Revisa el formato del correo (ejemplo: nombre@correo.cl)."; },
      consentimiento: function (v, el) { return el.checked ? "" : "Necesitamos tu autorización para revisar la propuesta."; }
    };
    var validar = function (el) {
      var regla = reglas[el.name];
      if (!regla) return true;
      var msg = regla(el.value, el);
      var err = document.getElementById("error-" + el.name);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg;
      return !msg;
    };
    Object.keys(reglas).forEach(function (n) {
      var el = form.elements[n];
      if (!el) return;
      el.addEventListener("blur", function () { if (el.value || el.type === "checkbox") validar(el); });
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") validar(el); });
      el.addEventListener("change", function () { if (el.type === "checkbox") validar(el); });
    });

    var textoPropuesta = function () {
      return "Propuesta de lugar para Khiska\n" +
        "Lugar: " + form.elements.lugar.value.trim() + "\n" +
        "Por qué: " + form.elements.motivo.value.trim() + "\n" +
        (form.elements.nombre.value.trim() ? "Nombre: " + form.elements.nombre.value.trim() + "\n" : "") +
        (form.elements.correo.value.trim() ? "Correo: " + form.elements.correo.value.trim() + "\n" : "");
    };
    var mostrar = function (tipo, html) {
      estado.className = "estado-form estado-form--" + tipo;
      estado.innerHTML = html;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, primero = null;
      Object.keys(reglas).forEach(function (n) {
        var el = form.elements[n];
        if (el && !validar(el)) { ok = false; if (!primero) primero = el; }
      });
      if (!ok) {
        mostrar("error", "Hay campos por revisar. Corrígelos y vuelve a intentarlo.");
        primero.focus();
        return;
      }
      var endpoint = form.getAttribute("data-endpoint");
      if (!endpoint) {
        /* Sin servicio configurado: no se simula un envío exitoso */
        mostrar("exito", "<strong>¡Gracias!</strong> Tu propuesta está lista. Copia el texto para compartirla con el equipo.");
        if (copiar) copiar.hidden = false;
        if (window.KhiskaLluvia) window.KhiskaLluvia();
        return;
      }
      var boton = form.querySelector("[type=submit]");
      boton.disabled = true;
      mostrar("info", "Enviando…");
      fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          mostrar("exito", "<strong>¡Gracias!</strong> Recibimos tu propuesta. El equipo la revisará antes de considerarla para una ruta futura.");
          if (window.KhiskaLluvia) window.KhiskaLluvia();
          form.reset();
        })
        .catch(function () {
          mostrar("error", "No pudimos enviar tu propuesta. Revisa tu conexión e inténtalo otra vez.");
          if (copiar) copiar.hidden = false;
        })
        .then(function () { boton.disabled = false; });
    });

    if (copiar) {
      copiar.addEventListener("click", function () {
        var texto = textoPropuesta();
        var listo = function () { mostrar("exito", "Texto copiado al portapapeles."); };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(texto).then(listo, function () { window.prompt("Copia el texto:", texto); });
        } else {
          window.prompt("Copia el texto de tu propuesta:", texto);
        }
      });
    }
  }

  /* ---------- Portada animada: video de fondo, paralaje y pausa ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    var fondo = hero.querySelector(".hero__fondo");
    var cactus = hero.querySelector(".hero__cactus");
    var pausa = hero.querySelector(".hero__pausa");
    var video = null;
    var cfg = window.KHISKA_FONDO || {};
    var ahorro = navigator.connection && navigator.connection.saveData;

    if (fondo && cfg.video && !quieto.matches && !ahorro) {
      video = document.createElement("video");
      video.className = "hero__video";
      video.muted = true; video.loop = true; video.playsInline = true; video.autoplay = true;
      video.setAttribute("muted", ""); video.setAttribute("playsinline", "");
      if (cfg.poster) video.poster = cfg.poster;
      video.src = cfg.video;
      video.addEventListener("canplay", function () { hero.classList.add("hero--con-video"); }, { once: true });
      video.addEventListener("error", function () { video.remove(); video = null; hero.classList.remove("hero--con-video"); });
      fondo.appendChild(video);
    }

    if (pausa) {
      pausa.addEventListener("click", function () {
        var pausado = !hero.classList.contains("hero--pausado");
        hero.classList.toggle("hero--pausado", pausado);
        pausa.setAttribute("aria-pressed", String(pausado));
        pausa.textContent = pausado ? "Reanudar movimiento" : "Pausar movimiento";
        if (video) { if (pausado) video.pause(); else video.play().catch(function () {}); }
      });
    }

    /* Paralaje suave: el fondo baja más lento que el contenido */
    var pendiente = false;
    var moverPortada = function () {
      pendiente = false;
      var y = window.scrollY;
      if (y > window.innerHeight * 1.2) return;
      if (fondo) fondo.style.transform = "translate3d(0," + (y * 0.3).toFixed(1) + "px,0)";
      if (cactus) cactus.style.translate = "0 " + (y * 0.12).toFixed(1) + "px";
    };
    window.addEventListener("scroll", function () {
      if (quieto.matches || pendiente) return;
      pendiente = true;
      window.requestAnimationFrame(moverPortada);
    }, { passive: true });
  }

  /* ---------- Lluvia de flores: premio y huevo de pascua ----------
     window.KhiskaLluvia() se puede llamar desde cualquier logro. */
  var base = (document.currentScript && document.currentScript.src || "").replace(/js\/main\.js.*$/, "");
  var lluviaDeFlores = function (cantidad) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
    cantidad = cantidad || (window.innerWidth < 600 ? 45 : 80);
    var capa = document.createElement("div");
    capa.className = "lluvia";
    capa.setAttribute("aria-hidden", "true");
    var alto = window.innerHeight, ancho = window.innerWidth, maximo = 0;
    for (var i = 0; i < cantidad; i++) {
      var img = document.createElement("img");
      img.src = base + "assets/img/" + (Math.random() < .72 ? "flor-abierta.webp" : "flor-parcial.webp");
      img.alt = "";
      var tam = 26 + Math.random() * 48;
      img.style.width = tam + "px";
      capa.appendChild(img);
      var x = Math.random() * ancho, deriva = (Math.random() - .5) * 220;
      var giro = (Math.random() < .5 ? -1 : 1) * (180 + Math.random() * 360);
      var dur = 2600 + Math.random() * 2200, espera = Math.random() * 1300;
      maximo = Math.max(maximo, dur + espera);
      img.animate([
        { transform: "translate(" + x + "px," + (-tam - 20) + "px) rotate(0deg)", opacity: 1 },
        { transform: "translate(" + (x + deriva * .6) + "px," + (alto * .5) + "px) rotate(" + giro * .5 + "deg)", opacity: 1, offset: .5 },
        { transform: "translate(" + (x + deriva) + "px," + (alto + 40) + "px) rotate(" + giro + "deg)", opacity: .85 }
      ], { duration: dur, delay: espera, easing: "cubic-bezier(.35,.1,.55,1)", fill: "both" });
    }
    document.body.appendChild(capa);
    setTimeout(function () { capa.remove(); }, maximo + 200);
    return maximo;
  };
  window.KhiskaLluvia = lluviaDeFlores;

  /* Pinchar a Khiska en la portada: llueven flores y te lleva a "Pincha tu curiosidad" */
  var cactusPortada = document.querySelector("[data-pinchar]");
  if (cactusPortada) {
    cactusPortada.addEventListener("click", function (e) {
      var destino = document.querySelector(cactusPortada.getAttribute("href"));
      var dura = lluviaDeFlores();
      if (!dura || !destino) return;
      e.preventDefault();
      if (cactusPortada.classList.contains("pinchado")) return;
      cactusPortada.classList.add("pinchado");
      setTimeout(function () {
        cactusPortada.classList.remove("pinchado");
        var titulo = destino.querySelector("h2") || destino;
        titulo.setAttribute("tabindex", "-1");
        destino.scrollIntoView({ behavior: "smooth", block: "start" });
        titulo.focus({ preventScroll: true });
      }, 1900);
    });
  }

  /* ---------- Movimiento al bajar: todo va apareciendo ---------- */
  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cabecera = document.querySelector(".cabecera");
  var barra = document.createElement("div");
  barra.className = "avance"; barra.setAttribute("aria-hidden", "true");
  document.body.appendChild(barra);
  var marcoPendiente = false;
  var alBajar = function () {
    marcoPendiente = false;
    var y = window.scrollY, total = document.documentElement.scrollHeight - window.innerHeight;
    if (cabecera) cabecera.classList.toggle("cabecera--compacta", y > 30);
    barra.style.setProperty("--avance", total > 0 ? Math.min(1, y / total).toFixed(4) : 0);
  };
  window.addEventListener("scroll", function () {
    if (!marcoPendiente) { marcoPendiente = true; window.requestAnimationFrame(alBajar); }
  }, { passive: true });
  alBajar();

  if (!sinMovimiento && "IntersectionObserver" in window) {
    /* [selector, variante]: los hijos de un mismo grupo aparecen en cascada */
    var grupos = [
      [".personas-grid > *, .grid-tarjetas > *, .videos > *, .estados > *, .agenda > *, .pie__grid > *", ""],
      [".pasos > li, .formulario > .campo, .formulario > .acciones", "izq"],
      [".acto__fila, .seccion__cabecera, .cabecera-pagina > *, .ficha-hero > *, .ficha-cuerpo > *, .curiosidad > *, .comunidad > *, .pasaporte > *, .seccion > .contenedor > .aviso", ""],
      [".khiska__ilustracion, .ficha-hero__media, .propon__img, .estado-form, .app-telefonos, .muestra-flor", "zoom"],
      [".app-promo__lista > li", "izq"],
      [".khiska > div:not(.khiska__ilustracion)", "der"]
    ];
    var marcados = [];
    grupos.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (el) {
        if (el.closest(".hero") || el.classList.contains("revelar") || el.closest(".revelar")) return;
        var hermanos = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.classList.add("revelar");
        if (g[1]) el.classList.add("revelar--" + g[1]);
        el.style.setProperty("--i", Math.min(hermanos, 5));
        marcados.push(el);
      });
    });
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add("visible");
        vigia.unobserve(el);
        /* Terminado el efecto, el elemento vuelve a su comportamiento normal */
        setTimeout(function () {
          el.classList.remove("revelar", "visible", "revelar--zoom", "revelar--izq", "revelar--der");
          el.style.removeProperty("--i");
        }, 900 + Math.min(5, +el.style.getPropertyValue("--i") || 0) * 90);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    marcados.forEach(function (el) { vigia.observe(el); });
    /* Si algo queda oculto (impresión, saltos con ancla), se muestra igual */
    window.addEventListener("beforeprint", function () { marcados.forEach(function (el) { el.classList.add("visible"); }); });
  }

  /* ---------- Muestra de la flor: capullo → parcial → abierta ---------- */
  var acorde = function () {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      var ctx = new Ctx(), t = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t + i * .08);
        g.gain.linearRampToValueAtTime(.06, t + i * .08 + .02);
        g.gain.exponentialRampToValueAtTime(.0001, t + i * .08 + .7);
        o.connect(g); g.connect(ctx.destination); o.start(t + i * .08); o.stop(t + i * .08 + .75);
      });
      if (navigator.vibrate) navigator.vibrate(40);
    } catch (e) { /* audio no disponible */ }
  };
  document.querySelectorAll("[data-muestra-flor]").forEach(function (m) {
    var PASOS = {
      capullo: { texto: "Capullo cerrado: la ruta todavía no empieza.", boton: "Comienza la ruta", sigue: "parcial" },
      parcial: { texto: "Apertura parcial: vas en camino. Termina el recorrido para abrirla.", boton: "Completa la ruta", sigue: "abierta" },
      abierta: { texto: "¡Flor abierta! Completaste la ruta y sumaste un sello a tu Pasaporte.", boton: "Ver otra vez", sigue: "capullo" }
    };
    var ORDEN = ["capullo", "parcial", "abierta"];
    var boton = m.querySelector(".muestra-flor__boton");
    var texto = m.querySelector(".muestra-flor__estado");
    var pintar = function (est) {
      m.setAttribute("data-estado", est);
      texto.textContent = PASOS[est].texto;
      boton.textContent = PASOS[est].boton;
      m.querySelectorAll(".estado").forEach(function (li) {
        var i = ORDEN.indexOf(li.getAttribute("data-etapa")), actual = ORDEN.indexOf(est);
        li.classList.toggle("estado--actual", i === actual);
        li.classList.toggle("estado--hecho", i < actual);
        if (i === actual) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
    };
    boton.addEventListener("click", function () {
      var nuevo = PASOS[m.getAttribute("data-estado")].sigue;
      pintar(nuevo);
      if (nuevo === "abierta") { acorde(); lluviaDeFlores(); }
    });
    pintar("capullo");
  });

  /* Lluvia al elegir por primera vez qué te gustaría descubrir */
  var yaElegiste = false;
  document.querySelectorAll(".chips .chip").forEach(function (c) {
    c.addEventListener("click", function () {
      if (yaElegiste || c.getAttribute("data-dimension") === "todo") return;
      yaElegiste = true;
      lluviaDeFlores(window.innerWidth < 600 ? 25 : 40);
    });
  });

  /* ---------- Compartir el portal ---------- */
  document.querySelectorAll("[data-compartir]").forEach(function (b) {
    var aviso = document.querySelector("[data-compartir-estado]");
    var decir = function (t) { if (aviso) aviso.textContent = t; };
    b.addEventListener("click", function () {
      var url = window.location.href.split("#")[0].replace(/index\.html$/, "");
      var datos = { title: "El Quisco: donde la naturaleza tiene nombre", text: "Descubre El Quisco más allá de la playa y conoce Khiska: una ruta, una flor.", url: url };
      if (navigator.share) { navigator.share(datos).catch(function () {}); return; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(function () { decir("¡Enlace copiado! Pégalo donde quieras compartirlo."); }, function () { window.prompt("Copia el enlace:", url); });
      } else { window.prompt("Copia el enlace:", url); }
    });
  });

  /* ---------- Calendario de floración (js/floracion.js) ---------- */
  var cajaFlor = document.querySelector("[data-floracion]");
  var F = window.KHISKA_FLORACION;
  if (cajaFlor && F) {
    var escF = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var cuentas = F.meses.map(function (_, i) { return F.especies.filter(function (e) { return e.m[i]; }).length; });
    var maxF = Math.max.apply(null, cuentas);
    var corto = function (m) { return m.slice(0, 3); };
    var mesF = new Date().getMonth();
    var pintarF = function (i) {
      mesF = i;
      cajaFlor.querySelectorAll(".floracion__mes button").forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === i)); });
      cajaFlor.querySelectorAll(".floracion__etiquetas li").forEach(function (l, k) { l.classList.toggle("activo", k === i); });
      var lista = F.especies.filter(function (e) { return e.m[i]; });
      var t = cajaFlor.querySelector(".floracion__titular");
      t.textContent = lista.length ? "En " + F.meses[i].toLowerCase() + ", " + lista.length + (lista.length === 1 ? " especie suele estar en flor" : " especies suelen estar en flor") : "En " + F.meses[i].toLowerCase() + " casi nada florece";
      cajaFlor.querySelector(".floracion__lista").innerHTML = lista.length ? lista.map(function (e, n) {
        var et = '<span>' + escF(e.o) + '</span>' + (e.k && e.k !== "Preocupación menor" ? '<span class="amenaza">' + escF(e.k) + '</span>' : "");
        return '<li class="especie" style="animation-delay:' + Math.min(n, 8) * 40 + 'ms"><h3>' + escF(e.n) + '</h3><p class="especie__cientifico">' + escF(e.c) + '</p>' +
          '<div class="especie__etiquetas">' + et + '</div>' +
          '<div class="especie__meses" role="img" aria-label="Florece en ' + F.meses.filter(function (_, k) { return e.m[k]; }).join(", ").toLowerCase() + '">' + e.m.map(function (v, k) { return '<i class="' + (v ? "si" : "") + (k === i ? " hoy" : "") + '"></i>'; }).join("") + '</div>' +
          (e.t ? '<p class="especie__nota">' + escF(e.t) + '</p>' : "") +
          '<p class="especie__fuente">Fuente: <a href="' + escF(e.u) + '" target="_blank" rel="noopener">' + escF(e.f) + '<span class="visually-hidden"> (se abre en otra pestaña)</span></a></p></li>';
      }).join("") : '<li class="floracion__vacio">Ninguna especie de esta lista florece en ' + F.meses[i].toLowerCase() + '. Desde junio vuelven las primeras flores, y entre septiembre y noviembre está la mayor floración.</li>';
    };
    cajaFlor.innerHTML = '<ul class="floracion__grafico" aria-label="Especies en flor por mes. Elige un mes para ver cuáles.">' +
      cuentas.map(function (c, i) { return '<li class="floracion__mes"><button type="button" aria-pressed="false" aria-label="' + F.meses[i] + ': ' + c + (c === 1 ? " especie" : " especies") + ' en flor"><span class="floracion__valor">' + c + '</span><span class="floracion__barra" style="--h:' + (maxF ? c / maxF * 100 : 0) + '%"></span></button></li>'; }).join("") +
      '</ul><ul class="floracion__etiquetas" aria-hidden="true">' + F.meses.map(function (m) { return "<li>" + corto(m) + "</li>"; }).join("") + '</ul>' +
      '<h3 class="floracion__titular" aria-live="polite"></h3><ul class="floracion__lista"></ul>';
    cajaFlor.querySelectorAll(".floracion__mes button").forEach(function (b, i) { b.addEventListener("click", function () { pintarF(i); }); });
    pintarF(mesF);
    var avisoF = document.querySelector("[data-floracion-aviso]");
    if (avisoF) avisoF.innerHTML = escF(F.aviso) + ' Presencia en El Quisco: <a href="' + escF(F.presencia.url) + '" target="_blank" rel="noopener">' + escF(F.presencia.texto) + '<span class="visually-hidden"> (se abre en otra pestaña)</span></a>. <strong>Mirar, no cortar:</strong> varias de estas especies tienen categoría de conservación; disfrútalas donde crecen.';
  }
})();
