// Une las tres lecturas en una emoción, una descripción, un color social y un mensaje.

const EMOCIONES = {
  alegria:    { nombre: 'Alegría',    color: '#F2B53B' },
  calma:      { nombre: 'Calma',      color: '#4FA89A' },
  pasion:     { nombre: 'Pasión',     color: '#D7384E' },
  nostalgia:  { nombre: 'Nostalgia',  color: '#B98A7C' },
  misterio:   { nombre: 'Misterio',   color: '#3D2E6B' },
  curiosidad: { nombre: 'Curiosidad', color: '#3E8EDE' }
};

// Puntos que aporta el análisis visual según tono, saturación y luz.
function puntosVisuales(v) {
  const p = { alegria: 0, calma: 0, pasion: 0, nostalgia: 0, misterio: 0, curiosidad: 0 };
  if (!v) return p;
  const { h, s, l, variedad } = v;
  if (l < 0.3) p.misterio += 3;
  else if (s < 0.18) p.nostalgia += 3;
  else if (h < 20 || h >= 330) p.pasion += 3;
  else if (h < 65) p.alegria += 3;
  else if (h < 200) p.calma += 3;
  else if (h < 260) p.curiosidad += 2, p.calma += 1;
  else p.misterio += 2, p.pasion += 1;

  if (l > 0.65) p.alegria += 1;
  if (variedad > 0.5) p.curiosidad += 2;
  return p;
}

const PUNTOS_TIPO = {
  inspira: { pasion: 1.5 },
  crece:   { alegria: 1 },
  conecta: { calma: 1 },
  observa: { curiosidad: 1.5 }
};

const DESCRIPCIONES = {
  inspira: 'Inspiras: muchas personas te siguen y tú eliges con cuidado a quién mirar.',
  crece:   'Vas en ascenso: tu comunidad crece más rápido que tu lista de seguidos.',
  conecta: 'Conectas: das y recibes casi en la misma medida, tu perfil es un punto de encuentro.',
  observa: 'Observas: sigues a más personas de las que te siguen, te nutres de lo que otros crean.'
};

// ---------- Utilidades de color ----------
function hexARgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
}
function rgbAHex({ r, g, b }) {
  return '#' + [r, g, b].map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function hslARgb(h, s, l) {
  const k = n => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}
function mezclar(a, b, t) {
  return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
}
function luminancia({ r, g, b }) {
  const c = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

// Nombre en español a partir del tono y la luz.
function nombrarColor(rgb) {
  const { h, s, l } = rgbAHsl(rgb.r, rgb.g, rgb.b);
  let base;
  if (s < 0.12) base = l > 0.7 ? 'Perla' : l > 0.4 ? 'Gris niebla' : 'Grafito';
  else if (h < 15 || h >= 345) base = 'Carmín';
  else if (h < 35) base = 'Coral';
  else if (h < 50) base = 'Ámbar';
  else if (h < 70) base = 'Miel';
  else if (h < 100) base = 'Lima';
  else if (h < 150) base = 'Jade';
  else if (h < 190) base = 'Turquesa';
  else if (h < 225) base = 'Celeste';
  else if (h < 255) base = 'Cobalto';
  else if (h < 285) base = 'Violeta';
  else if (h < 320) base = 'Orquídea';
  else base = 'Frambuesa';

  let matiz = '';
  if (s >= 0.12) matiz = l < 0.3 ? ' profundo' : l > 0.72 ? ' suave' : s > 0.6 ? ' vibrante' : ' sereno';
  return base + matiz;
}

// ---------- Mensaje personalizado ----------
const MENSAJES = {
  alegria:    (n, extra) => `${n}, tu perfil se siente como una tarde con sol. ${extra}Contagias ganas de estar presente.`,
  calma:      (n, extra) => `${n}, en tu perfil se respira despacio. ${extra}Tu forma de compartir invita a quedarse un rato.`,
  pasion:     (n, extra) => `${n}, nada en tu perfil es tibio. ${extra}Se nota que lo que muestras lo haces con todo.`,
  nostalgia:  (n, extra) => `${n}, tu perfil guarda momentos como quien guarda fotos en una caja. ${extra}Hay belleza en lo que ya pasó.`,
  misterio:   (n, extra) => `${n}, tu perfil dice lo justo y deja el resto a la imaginación. ${extra}Eso es lo que hace que quieran saber más.`,
  curiosidad: (n, extra) => `${n}, tu perfil es un mapa de cosas por descubrir. ${extra}Cada post abre una puerta nueva.`
};

function crearMensaje(emocion, datos, texto, visual) {
  const nombre = (datos.nombre || datos.usuario).trim();
  let extra = '';
  const palabra = texto.encontradas.find(p => /\p{L}{3,}/u.test(p));
  if (palabra) extra += `Palabras como «${palabra}» marcan tu tono. `;
  if (!visual) extra += datos.privada
    ? 'Aunque tu cuenta es privada, lo poco que se ve ya cuenta mucho. '
    : 'Sin posts a la vista, tus palabras y tus números hablan por ti. ';
  else if (visual.variedad > 0.5) extra += 'Tus posts juegan con muchos colores distintos. ';
  return MENSAJES[emocion](nombre, extra);
}
// AGREGADO: versión más literaria del mensaje, construida con los datos analizados.
// Se conserva crearMensaje() original arriba; esta función se añade como alternativa.
function crearMensajeLiterario(emocion, datos, texto, visual, numeros) {
 const nombre = (datos.nombre || datos.usuario).trim();
 const bio = (datos.descripcion || '').trim();
 const bioTexto = bio
   ? `En tu biografía aparece «${bio.slice(0, 105)}${bio.length > 105 ? '…' : ''}», una pequeña pista de aquello que eliges poner en palabras.`
   : 'A falta de una biografía, tu presencia se deja leer en otros rastros: en las proporciones de tu comunidad y en los tonos que eliges compartir.';
 const palabra = texto.encontradas.find(p => /\p{L}{3,}/u.test(p));
 const frasePalabra = palabra ? ` La palabra «${palabra}» aparece como un hilo que atraviesa tu descripción.` : '';
 const fraseVisual = visual
   ? (visual.variedad > 0.5
     ? ' En tus imágenes conviven matices distintos; tu espacio no se queda quieto en un solo paisaje.'
     : ' Tus imágenes mantienen cierta unidad cromática, como si varias escenas pertenecieran a una misma atmósfera.')
   : (datos.privada
     ? ' Al ser una cuenta privada, la lectura visual es parcial: también hay una historia en lo que decides reservar.'
     : ' No se añadieron imágenes al análisis, así que el color nace sobre todo de las palabras y de la relación entre tus cifras.');
 const comunidad = {
   inspira: `Con ${datos.seguidores} seguidores frente a ${datos.seguidos} cuentas seguidas, tu perfil dibuja una presencia que alcanza a más personas de las que sigue.`,
   crece: `Tu comunidad tiene más seguidores (${datos.seguidores}) que cuentas seguidas (${datos.seguidos}); hay una sensación de impulso y expansión en esa proporción.`,
   conecta: `Tus ${datos.seguidores} seguidores y las ${datos.seguidos} cuentas que sigues mantienen una proporción cercana: una imagen de intercambio y encuentro.`,
   observa: `Sigues a ${datos.seguidos} cuentas y te siguen ${datos.seguidores}; tu recorrido parece inclinarse hacia mirar, descubrir y recoger señales de otros espacios.`
 }[numeros.tipo];
 const privacidad = datos.privada
   ? ' La privacidad funciona como un umbral: no todo está hecho para ser visto por cualquiera.'
   : ' Al ser pública, tu cuenta deja más ventanas abiertas a quienes llegan desde fuera.';
 const verificacion = datos.verificada
   ? ' También indicaste que la cuenta aparece como verificada; ese distintivo forma parte de la imagen del perfil, aunque esta herramienta no lo valida.'
   : ' Indicarse como no verificada no resta valor a lo que compartes: el carácter del perfil se construye con mucho más que una insignia.';
 const cierre = {
   alegria: 'Tu color se inclina hacia la alegría: una luz que no necesariamente hace ruido, pero que deja algo encendido después de pasar.',
   calma: 'Tu color encuentra su centro en la calma: una pausa habitable entre lo que muestras y lo que prefieres conservar.',
   pasion: 'Tu color guarda la fuerza de la pasión: una presencia intensa, hecha de elecciones que parecen tener pulso propio.',
   nostalgia: 'Tu color se acerca a la nostalgia: como una fotografía que conserva algo del instante incluso cuando el tiempo ya siguió adelante.',
   misterio: 'Tu color se mueve en el misterio: no como una puerta cerrada, sino como una invitación a imaginar lo que queda fuera del encuadre.',
   curiosidad: 'Tu color habla de curiosidad: una colección de señales, intereses y caminos que todavía pueden abrirse.'
 }[emocion];


 return `${nombre}, tu perfil no es solamente una suma de publicaciones y cifras: es una pequeña constelación de decisiones. ${bioTexto}${frasePalabra}${fraseVisual} ${comunidad}${privacidad}${verificacion} ${cierre}`;
}

// ---------- Resultado final ----------
function calcularResultado(datos, visual, texto, numeros) {
  const vis = puntosVisuales(visual);
  const total = {};
  for (const e of Object.keys(EMOCIONES)) {
    total[e] = vis[e] + texto.puntos[e] * 1.5 + (PUNTOS_TIPO[numeros.tipo][e] || 0);
  }
  if (datos.privada) total.misterio += 1.5;

  const emocion = Object.entries(total).sort((a, b) => b[1] - a[1])[0][0];
  const base = hexARgb(EMOCIONES[emocion].color);

  // Color social: emoción + color real de sus posts.
  let social;
  if (visual) {
    social = mezclar(base, visual.promedio, 0.45);
  } else {
    // Sin posts: la proporción seguidores/seguidos ajusta la intensidad.
    const hsl = rgbAHsl(base.r, base.g, base.b);
    const ajuste = Math.max(-0.2, Math.min(0.15, Math.log10(numeros.ratio) * 0.1));
    social = hslARgb(hsl.h, Math.max(0.1, Math.min(1, hsl.s + ajuste)), hsl.l);
  }

  const hex = rgbAHex(social);
  const texto_color = luminancia(social) > 0.4 ? '#1F1B2D' : '#FFFFFF';

  return {
    emocion: EMOCIONES[emocion].nombre,
    clave: emocion,
    perfil: DESCRIPCIONES[numeros.tipo],
    hex,
    colorTexto: texto_color,
    nombreColor: nombrarColor(social),
    paleta: visual ? visual.colores.slice(0, 8).map(c => rgbAHex(c.rgb)) : [],
    mensaje: crearMensaje(emocion, datos, texto, visual)
  };
}