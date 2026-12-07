/* Videos del portal. Para sumar uno:
   - archivo en assets/video/ → { titulo, archivo, poster }
   - reel publicado en Instagram/TikTok/YouTube → { titulo, enlace, poster }
   - formato: "horizontal" → video 16:9 a todo el ancho, sobre los reels
   - oculto: true → queda preparado pero no se muestra
   El primero de la lista se muestra destacado. */
window.KHISKA_VIDEOS = [
  {
    titulo: "El Quisco no termina en la playa",
    archivo: "assets/video/v01-trailer.mp4",
    poster: "assets/video/poster-v01.jpg"
  },
  {
    titulo: "Ahora El Quisco se puede explorar desde un solo lugar",
    archivo: "assets/video/v00-el-quisco-desde-un-solo-lugar.mp4",
    poster: "assets/video/poster-v00.jpg"
  },
  {
    titulo: "Elige, prepara y comienza",
    archivo: "assets/video/v07-elige-prepara-comienza.mp4",
    poster: "assets/video/poster-v07.jpg"
  },
  {
    titulo: "Una ruta completada hace florecer tu Khiska",
    archivo: "assets/video/v12-haz-florecer-tu-khiska.mp4",
    poster: "assets/video/poster-v12.jpg"
  },
  {
    titulo: "Así suena El Batro",
    archivo: "assets/video/asi-suena-el-batro.mp4",
    poster: "assets/video/poster-asi-suena-el-batro.jpg"
  },
  /* Spot horizontal (16:9, 42 s). Se muestra arriba de los reels, a todo el ancho.
     Para publicarlo: deja el archivo y su póster en assets/video/ y cambia oculto a false. */
  {
    titulo: "Invierno Khiska · El Quisco",
    archivo: "assets/video/invierno-khiska-el-quisco.mp4",
    poster: "assets/video/poster-invierno-khiska.jpg",
    formato: "horizontal",
    oculto: true
  }
];

/* Video de fondo de la portada (toma aérea de El Quisco, horizontal, sin audio).
   Déjalo en assets/video/ y escribe su ruta en "video". Mientras esté vacío,
   la portada muestra las ilustraciones del territorio en movimiento. */
window.KHISKA_FONDO = {
  video: "",
  poster: ""
};
