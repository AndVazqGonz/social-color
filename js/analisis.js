// Convierte "1,2 mil", "1.2k", "3 M" o "12.540" en un número.
function leerNumero(texto) {
  if (!texto) return NaN;
  let t = texto.toString().toLowerCase().trim().replace(/\s+/g, '');
  let mult = 1;
  if (/(mil|k)$/.test(t)) { mult = 1e3; t = t.replace(/(mil|k)$/, ''); }
  else if (/(mill|m)$/.test(t)) { mult = 1e6; t = t.replace(/(mill|m)$/, ''); }

  if (mult > 1) {
    t = t.replace(',', '.');                     // decimal: 1,2 mil
  } else {
    t = t.replace(/[.,](?=\d{3}(\D|$))/g, '');   // miles: 12.540 o 12,540
    t = t.replace(',', '.');
  }
  const n = parseFloat(t);
  return isNaN(n) ? NaN : Math.round(n * mult);
}

// ---------- Visual ----------
function rgbAHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}

function cargarImagen(archivo) {
  return new Promise((resolver, rechazar) => {
    const img = new Image();
    img.onload = () => resolver(img);
    img.onerror = rechazar;
    img.src = URL.createObjectURL(archivo);
  });
}

// Color promedio de una imagen, reducida a 64x64 para que sea rápido.
async function colorDeImagen(archivo) {
  const img = await cargarImagen(archivo);
  const lado = 64;
  const canvas = document.createElement('canvas');
  canvas.width = lado; canvas.height = lado;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, lado, lado);
  const px = ctx.getImageData(0, 0, lado, lado).data;

  let r = 0, g = 0, b = 0;
  const total = px.length / 4;
  for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; }
  URL.revokeObjectURL(img.src);
  const rgb = { r: r / total, g: g / total, b: b / total };
  return { rgb, ...rgbAHsl(rgb.r, rgb.g, rgb.b) };
}

async function analizarVisual(archivos) {
  if (!archivos || archivos.length === 0) return null;
  const colores = await Promise.all([...archivos].map(colorDeImagen));

  const n = colores.length;
  const promedio = {
    r: colores.reduce((a, c) => a + c.rgb.r, 0) / n,
    g: colores.reduce((a, c) => a + c.rgb.g, 0) / n,
    b: colores.reduce((a, c) => a + c.rgb.b, 0) / n
  };
  const hsl = rgbAHsl(promedio.r, promedio.g, promedio.b);

  // Variedad: qué tan distintos son los tonos entre posts (0 a 1).
  const tonos = colores.filter(c => c.s > 0.15).map(c => c.h);
  let variedad = 0;
  if (tonos.length > 1) {
    const x = tonos.reduce((a, h) => a + Math.cos(h * Math.PI / 180), 0) / tonos.length;
    const y = tonos.reduce((a, h) => a + Math.sin(h * Math.PI / 180), 0) / tonos.length;
    variedad = 1 - Math.sqrt(x * x + y * y);
  }

  return { colores, promedio, ...hsl, variedad };
}

// ---------- Palabras ----------
// Palabras y emojis que se asocian a cada emoción.
const PALABRAS = {
  alegria:    ['feliz', 'vida', 'amor', 'sonrisa', 'fiesta', 'disfrut', 'happy', 'fun', 'sol', 'bail', '😊', '😄', '😂', '☀️', '🌞', '🎉', '✨', '🌈'],
  calma:      ['paz', 'calma', 'natural', 'mar', 'yoga', 'respira', 'slow', 'hogar', 'café', 'cafe', 'lectura', 'libro', '🌿', '🌊', '🍃', '☕', '🧘'],
  pasion:     ['pasión', 'pasion', 'fuerza', 'fitness', 'gym', 'sueños', 'meta', 'lucha', 'música', 'musica', 'deporte', 'fútbol', 'futbol', '🔥', '💪', '❤️', '⚡', '🏆'],
  nostalgia:  ['recuerdo', 'siempre', 'vintage', 'retro', 'antes', 'memoria', 'familia', 'film', 'poesía', 'poesia', '🌙', '🥀', '📷', '🎞️'],
  misterio:   ['noche', 'sombra', 'secreto', 'dark', 'arte', 'silencio', 'alma', 'universo', '🖤', '🌑', '🦇', '🔮'],
  curiosidad: ['viaj', 'explor', 'aprend', 'ciencia', 'diseño', 'diseno', 'creat', 'idea', 'mundo', 'descubr', 'estudiante', '✈️', '🌍', '📚', '🎨', '🧠']
};

function analizarTexto(nombre, descripcion) {
  const texto = `${nombre || ''} ${descripcion || ''}`.toLowerCase();
  const puntos = {};
  const encontradas = [];
  for (const [emocion, lista] of Object.entries(PALABRAS)) {
    puntos[emocion] = 0;
    for (const p of lista) {
      if (texto.includes(p)) { puntos[emocion] += 1; encontradas.push(p); }
    }
  }
  return { puntos, encontradas, largo: (descripcion || '').trim().length };
}

// ---------- Números ----------
function analizarNumeros(seguidores, seguidos) {
  // Si Instagram no devuelve alguno de los contadores, conserva un perfil neutral.
  const ratio = typeof seguidores === 'number' && typeof seguidos === 'number'
    ? seguidores / Math.max(seguidos, 1)
    : 1;
  let tipo;
  if (ratio >= 3) tipo = 'inspira';
  else if (ratio >= 1.5) tipo = 'crece';
  else if (ratio >= 0.67) tipo = 'conecta';
  else tipo = 'observa';
  return { seguidores, seguidos, ratio, tipo };
}
