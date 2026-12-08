// Controla las escenas y pasa los datos entre ellas.

const escenas = {
  bienvenida: document.getElementById('escena-bienvenida'),
  datos: document.getElementById('escena-datos'),
  carga: document.getElementById('escena-carga'),
  resultados: document.getElementById('escena-resultados')
};

function mostrar(nombre) {
  const actual = document.querySelector('.escena.activa');
  const cambiar = () => {
    Object.values(escenas).forEach(e => e.classList.remove('activa', 'saliendo'));
    escenas[nombre].classList.add('activa');
    window.scrollTo(0, 0);
  };
  // Transición suave: la escena actual se desvanece antes de mostrar la siguiente.
  if (!actual || actual === escenas[nombre] || matchMedia('(prefers-reduced-motion: reduce)').matches) return cambiar();
  actual.classList.add('saliendo');
  setTimeout(cambiar, 400);
}

// ---------- Escena 1 ----------
document.getElementById('btn-iniciar').addEventListener('click', () => mostrar('datos'));

// ---------- Escena 2 ----------
const form = document.getElementById('form-datos');
const campoPosts = document.getElementById('campo-posts');
const inputPosts = document.getElementById('posts');
const miniaturas = document.getElementById('miniaturas');
const error = document.getElementById('error');

// Si la cuenta es privada, se oculta el campo de posts.
form.querySelectorAll('input[name="privacidad"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const privada = form.privacidad.value === 'privada';
    campoPosts.hidden = privada;
    if (privada) { inputPosts.value = ''; miniaturas.innerHTML = ''; }
  });
});

inputPosts.addEventListener('change', () => {
  miniaturas.innerHTML = '';
  [...inputPosts.files].slice(0, 12).forEach(archivo => {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(archivo);
    img.alt = 'Post seleccionado';
    miniaturas.appendChild(img);
  });
});

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  error.textContent = '';

  const datos = {
    usuario: form.usuario.value.trim().replace(/^@?/, '@'),
    nombre: form.nombre.value.trim(),
    descripcion: form.descripcion.value.trim(),
    seguidores: leerNumero(form.seguidores.value),
    seguidos: leerNumero(form.seguidos.value),
    privada: form.privacidad.value === 'privada'
  };

  if (datos.usuario === '@') return (error.textContent = 'Escribe el usuario de la cuenta.');
  if (isNaN(datos.seguidores) || isNaN(datos.seguidos)) {
    return (error.textContent = 'Escribe seguidores y seguidos como aparecen, por ejemplo 1,2 mil o 350.');
  }

  const archivos = datos.privada ? [] : [...inputPosts.files].slice(0, 12);
  mostrar('carga');
  const resultado = await analizar(datos, archivos);
  pintarResultado(datos, resultado);
  mostrar('resultados');
});

// ---------- Escena 3 ----------
const textoCarga = document.getElementById('texto-carga');
const pasosCarga = [
  'Leyendo tu perfil…',
  'Mirando los colores de tus posts…',
  'Escuchando tus palabras…',
  'Midiendo tu círculo…',
  'Encontrando tu color…'
];

const esperar = ms => new Promise(r => setTimeout(r, ms));

async function analizar(datos, archivos) {
  const pasos = archivos.length ? pasosCarga : pasosCarga.filter((_, i) => i !== 1);
  const animacion = (async () => {
    for (const paso of pasos) {
      textoCarga.style.opacity = 0;
      await esperar(250);
      textoCarga.textContent = paso;
      textoCarga.style.opacity = 1;
      await esperar(650);
    }
  })();

  const visual = await analizarVisual(archivos).catch(() => null);
  const texto = analizarTexto(datos.nombre, datos.descripcion);
  const numeros = analizarNumeros(datos.seguidores, datos.seguidos);
  const resultado = calcularResultado(datos, visual, texto, numeros);

  await animacion; // la espera deja que la historia se cuente completa
  return resultado;
}

// ---------- Escena 4 ----------
function pintarResultado(datos, r) {
  const raiz = document.documentElement.style;
  raiz.setProperty('--color-social', r.hex);
  raiz.setProperty('--color-texto', r.colorTexto);
  document.body.classList.add('modo-resultado');

  document.getElementById('r-usuario').textContent = datos.usuario;
  document.getElementById('r-color-nombre').textContent = r.nombreColor;
  document.getElementById('r-hex').textContent = r.hex;
  document.getElementById('r-emocion').textContent = r.emocion;
  document.getElementById('r-perfil').textContent = r.perfil;
   document.getElementById('r-verificacion').textContent = datos.verificada
   ? 'Cuenta marcada como verificada: Sí · dato declarado, no comprobado por esta herramienta.'
   : 'Cuenta marcada como verificada: No · dato declarado por quien realiza el análisis.';
  document.getElementById('r-mensaje').textContent = r.mensaje;

  const paleta = document.getElementById('r-paleta');
  paleta.innerHTML = '';
  r.paleta.forEach(hex => {
    const s = document.createElement('span');
    s.style.background = hex;
    s.title = hex;
    paleta.appendChild(s);
  });
  paleta.hidden = r.paleta.length === 0;

  // Orden de la revelación escalonada.
  [...escenas.resultados.children].forEach((el, i) => el.style.setProperty('--i', i));

  Fondo.actualizar(r.hex, r.clave, r.colorTexto);
  
}

let ultimoResultado = null;


// Conserva una copia de los datos y del resultado que ya se muestran en pantalla.
const pintarResultadoOriginal = pintarResultado;
pintarResultado = function(datos, r) {
 ultimoResultado = { datos: { ...datos }, resultado: { ...r } };
 pintarResultadoOriginal(datos, r);
};

  if (typeof ColorLetras !== 'undefined') {
    ColorLetras.refrescar(r.colorTexto);
};

const TARJETA_TEXTO = '"dreamteam", "Helvetica Neue", Arial, sans-serif';
const TARJETA_TITULO = '"p22-akebono", "dreamteam", Georgia, serif';

async function descargarRecuerdoPNG(datos, r) {

  try {
    await Promise.all([
      document.fonts.load(`400 35px ${TARJETA_TEXTO}`),
      document.fonts.load(`600 28px ${TARJETA_TEXTO}`),
      document.fonts.load(`700 64px ${TARJETA_TITULO}`)
    ]);
  } catch (e) { /* se usan las fuentes de respaldo */ }

  const lienzo = document.createElement('canvas');
  const ctx = lienzo.getContext('2d');
  const ancho = 1080;
  const margen = 80;          // margen exterior del panel
  const relleno = 48;         // espacio interno del panel
  const tamanoTexto = 35;
  const interlineado = 54;
  const anchoTexto = ancho - (margen + relleno) * 2;
  const mensaje = String(r.mensaje || '');
  const colorTexto = r.colorTexto || '#FFFFFF';
  const textoClaro = colorTexto.toUpperCase() === '#FFFFFF';


// El mensaje se toma literalmente de r.mensaje, el mismo texto mostrado en pantalla.
function descargarRecuerdoPNG(datos, r) {
 const lienzo = document.createElement('canvas');
 const ctx = lienzo.getContext('2d');
 const ancho = 1080;
 const margen = 112;
 const mensaje = String(r.mensaje || '');
 const anchoTexto = ancho - margen * 2;
 const interlineado = 48;


 // Ajusta el texto a líneas sin alterar sus palabras ni su puntuación.
 ctx.font = '400 34px Georgia, serif';
 const lineas = [];
 mensaje.split(/\n/).forEach(parrafo => {
   if (!parrafo.trim()) { lineas.push(''); return; }
   let linea = '';
   parrafo.split(/\s+/).forEach(palabra => {
     const prueba = linea ? `${linea} ${palabra}` : palabra;
     if (ctx.measureText(prueba).width > anchoTexto && linea) {
       lineas.push(linea);
       linea = palabra;
     } else linea = prueba;
   });
   if (linea) lineas.push(linea);
 });


 const inicioMensaje = 890;
 lienzo.width = ancho;
 lienzo.height = Math.max(1450, inicioMensaje + lineas.length * interlineado + 190);
}

 // Reasignar el tamaño del canvas reinicia el contexto y sus estilos.
 ctx.fillStyle = r.hex;
 ctx.fillRect(0, 0, lienzo.width, lienzo.height);


 // Marco editorial discreto para que la tarjeta se sienta como un recuerdo.
 ctx.strokeStyle = 'rgba(255,255,255,0.58)';
 ctx.lineWidth = 2;
 ctx.strokeRect(42, 42, ancho - 84, lienzo.height - 84);


 ctx.textAlign = 'center';
 ctx.fillStyle = r.colorTexto || '#FFFFFF';
 ctx.font = '600 27px Arial, sans-serif';
 ctx.fillText('COLOR SOCIAL', ancho / 2, 125);


 ctx.font = '400 31px Arial, sans-serif';
 ctx.fillText(datos.usuario || '@tu-perfil', ancho / 2, 190);


 // Medallón central: el círculo conserva exactamente el color social calculado.
 const cx = ancho / 2;
 const cy = 475;
 ctx.save();
 ctx.shadowColor = 'rgba(0,0,0,0.18)';
 ctx.shadowBlur = 34;
 ctx.beginPath();
 ctx.arc(cx, cy, 205, 0, Math.PI * 2);
 ctx.fillStyle = 'rgba(255,255,255,0.16)';
 ctx.fill();
 ctx.restore();
 ctx.beginPath();
 ctx.arc(cx, cy, 178, 0, Math.PI * 2);
 ctx.fillStyle = r.hex;
 ctx.fill();
 ctx.lineWidth = 12;
 ctx.strokeStyle = 'rgba(255,255,255,0.9)';
 ctx.stroke();


 ctx.fillStyle = r.colorTexto || '#FFFFFF';
 ctx.font = '600 28px Arial, sans-serif';
 ctx.fillText(r.nombreColor || 'Mi color social', cx, 735);
 ctx.font = '400 24px Arial, sans-serif';
 ctx.fillText(r.hex || '', cx, 778);


 ctx.font = '600 48px Georgia, serif';
 ctx.fillText(r.emocion || '', cx, 868);

 ctx.fillStyle = textoClaro ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.34)';
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(margen, panelY, ancho - margen * 2, panelAlto, 28);
  else ctx.rect(margen, panelY, ancho - margen * 2, panelAlto);
  ctx.fill();

 // El texto de este bloque es exactamente r.mensaje; solo se distribuye en líneas.
 ctx.textAlign = 'center';
 ctx.font = '400 34px Georgia, serif';
 let y = inicioMensaje;
 lineas.forEach(linea => {
   if (linea) ctx.fillText(linea, ancho / 2, y, anchoTexto);
   y += interlineado;
 });


 ctx.font = '400 20px Arial, sans-serif';
 ctx.globalAlpha = 0.82;
 ctx.fillText('Una pequeña memoria de tu universo digital', ancho / 2, lienzo.height - 112);
 ctx.globalAlpha = 1;


 lienzo.toBlob(blob => {
   if (!blob) {
     alert('No se pudo crear la imagen. Inténtalo de nuevo.');
     return;
   }
   const url = URL.createObjectURL(blob);
   const enlace = document.createElement('a');
   const usuarioArchivo = (datos.usuario || 'resultado').replace(/^@/, '').replace(/[^a-z0-9_-]/gi, '-');
   enlace.href = url;
   enlace.download = `mi-color-social-${usuarioArchivo || 'resultado'}.png`;
   document.body.appendChild(enlace);
   enlace.click();
   enlace.remove();
   setTimeout(() => URL.revokeObjectURL(url), 1000);
 }, 'image/png');
}


document.getElementById('btn-descargar').addEventListener('click', () => {
 if (!ultimoResultado) return;
 descargarRecuerdoPNG(ultimoResultado.datos, ultimoResultado.resultado);
});
// FIN AGREGADO: tarjeta-recuerdo PNG



function textoParaDescargar(datos, r) {
 return [
   'COLOR SOCIAL — MI RESULTADO',
   '---------------------------',
   `Cuenta: ${datos.usuario}`,
   `Nombre: ${datos.nombre || 'No indicado'}`,
   `Cuenta verificada (dato declarado): ${datos.verificada ? 'Sí' : 'No'}`,
   `Privacidad: ${datos.privada ? 'Privada' : 'Pública'}`,
   `Seguidores: ${datos.seguidores}`,
   `Seguidos: ${datos.seguidos}`,
   '',
   `Mi color: ${r.nombreColor} (${r.hex})`,
   `Emoción: ${r.emocion}`,
   `Lectura del perfil: ${r.perfil}`,
   '',
   r.mensaje,
   '',
   'Interpretación creativa basada en los datos introducidos; no es una evaluación oficial de Instagram.'
 ].join('\\n');
}


document.getElementById('btn-descargar').addEventListener('click', () => {
 if (!ultimoResultado) return;
 const { datos, resultado } = ultimoResultado;
 const archivo = new Blob([textoParaDescargar(datos, resultado)], { type: 'text/plain;charset=utf-8' });
 const url = URL.createObjectURL(archivo);
 const enlace = document.createElement('a');
 enlace.href = url;
 enlace.download = `color-social-${datos.usuario.replace(/^@/, '').replace(/[^a-z0-9_-]/gi, '-') || 'resultado'}.txt`;
 document.body.appendChild(enlace);
 enlace.click();
 enlace.remove();
 URL.revokeObjectURL(url);
});


document.getElementById('btn-compartir').addEventListener('click', async () => {
 const panel = document.getElementById('qr-compartir');
 const ayuda = document.getElementById('qr-ayuda');
 const destino = window.location.href.split('#')[0];
 panel.hidden = false;
 document.getElementById('codigo-qr').innerHTML = '';


 if (navigator.share) {
   try {
     await navigator.share({ title: 'Color Social', text: 'Descubre tu color social.', url: destino });
   } catch (error) {
     // Si se cancela el diálogo, el QR queda como alternativa.
   }
 } else if (navigator.clipboard && window.isSecureContext) {
   try {
     await navigator.clipboard.writeText(destino);
     ayuda.textContent = 'Enlace copiado. Puedes compartirlo con quien quieras.';
   } catch (error) {
     ayuda.textContent = `Copia este enlace: ${destino}`;
   }
 } else {
   ayuda.textContent = `Comparte este enlace: ${destino}`;
 }


 if (/^https?:$/.test(window.location.protocol) &&
     !['localhost', '127.0.0.1'].includes(window.location.hostname) &&
     typeof QRCode !== 'undefined') {
   new QRCode(document.getElementById('codigo-qr'), {
     text: destino, width: 160, height: 160,
     colorDark: '#1F1B2D', colorLight: '#FFFFFF',
     correctLevel: QRCode.CorrectLevel.M
   });
 } else {
   ayuda.textContent += ' El QR estará disponible cuando publiques el proyecto en una dirección web http(s).';
 }
});

// ---------- Reiniciar ----------
function reiniciar() {
  document.body.classList.remove('modo-resultado');
  document.documentElement.style.removeProperty('--color-social');
  document.documentElement.style.removeProperty('--color-texto');
  form.reset();
  miniaturas.innerHTML = '';
  campoPosts.hidden = false;
  error.textContent = '';
  Fondo.reiniciar();
  mostrar('bienvenida');
}

document.getElementById('btn-reiniciar').addEventListener('click', reiniciar);
document.getElementById('logo').addEventListener('click', e => { e.preventDefault(); reiniciar(); });

Fondo.iniciar();

(() => {
 if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;


 const textosInteractivos = document.querySelectorAll(
   '#escena-bienvenida h1, #escena-bienvenida .tagline, ' +
   '#escena-resultados .emocion, #escena-resultados .perfil, #escena-resultados .mensaje'
 );


 textosInteractivos.forEach(texto => {
   texto.addEventListener('pointermove', evento => {
     if (evento.pointerType === 'touch') return;


     const rect = texto.getBoundingClientRect();
     if (!rect.width || !rect.height) return;


     const x = ((evento.clientX - rect.left) / rect.width - 0.5) * 5;
     const y = ((evento.clientY - rect.top) / rect.height - 0.5) * 5;
     // El desplazamiento máximo es de aproximadamente 2.5 px en cada eje.
     texto.style.setProperty('--micro-x', `${x.toFixed(2)}px`);
     texto.style.setProperty('--micro-y', `${y.toFixed(2)}px`);
   });


   const centrar = () => {
     texto.style.setProperty('--micro-x', '0px');
     texto.style.setProperty('--micro-y', '0px');
   };
   texto.addEventListener('pointerleave', centrar);
   texto.addEventListener('pointercancel', centrar);
 });
})();
