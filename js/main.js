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
  if (!actual || actual === escenas[nombre] || matchMedia('(prefers-reduced-motion: reduce)').matches) return cambiar();
  actual.classList.add('saliendo');
  setTimeout(cambiar, 400);
}

document.getElementById('btn-iniciar').addEventListener('click', () => mostrar('datos'));

const form = document.getElementById('form-datos');
const campoPosts = document.getElementById('campo-posts');
const inputPosts = document.getElementById('posts');
const miniaturas = document.getElementById('miniaturas');
const error = document.getElementById('error');
const botonAnalizar = form.querySelector('button[type="submit"]');

inputPosts.addEventListener('change', () => {
  miniaturas.innerHTML = '';
  [...inputPosts.files].slice(0, 12).forEach(archivo => {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(archivo);
    img.alt = 'Post seleccionado';
    miniaturas.appendChild(img);
  });
});

const mensajesErrorAPI = {
  invalid_username: 'Ese username no es válido. Usa letras, números, puntos o guiones bajos.',
  user_not_found: 'No existe ninguna cuenta con ese username.',
  instagram_unavailable: 'Instagram no responde ahora mismo. Inténtalo en unos minutos.',
  timeout: 'La consulta ha tardado demasiado. Inténtalo de nuevo.',
  network_error: 'No se pudo conectar con el servidor.',
  unexpected_error: 'No se pudieron obtener los datos del perfil. Inténtalo de nuevo.'
};

form.addEventListener('submit', async evento => {
  evento.preventDefault();
  error.textContent = '';
  const username = SocialColorAPI.normalize(form.usuario.value);
  if (!username) {
    error.textContent = 'Escribe el username de la cuenta.';
    return;
  }

  botonAnalizar.disabled = true;
  botonAnalizar.textContent = 'Consultando…';
  mostrar('carga');
  try {
    const perfil = await SocialColorAPI.getProfile(username);
    const datos = {
      usuario: '@' + perfil.username,
      nombre: perfil.username,
      descripcion: '',
      seguidores: perfil.followers,
      seguidos: perfil.following,
      publicaciones: perfil.posts,
      privada: perfil.is_private,
      foto: perfil.profile_pic_url
    };
    const archivos = datos.privada ? [] : [...inputPosts.files].slice(0, 12);
    const resultado = await analizar(datos, archivos);
    pintarResultado(datos, resultado);
    mostrar('resultados');
  } catch (e) {
    error.textContent = mensajesErrorAPI[e && e.code] || mensajesErrorAPI.unexpected_error;
    mostrar('datos');
  } finally {
    botonAnalizar.disabled = false;
    botonAnalizar.textContent = 'Analizar perfil';
  }
});

const textoCarga = document.getElementById('texto-carga');
const pasosCarga = [
  'Consultando tu perfil…',
  'Mirando los colores de tus posts…',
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
  await animacion;
  return resultado;
}

function pintarResultado(datos, r) {
  const raiz = document.documentElement.style;
  raiz.setProperty('--color-social', r.hex);
  raiz.setProperty('--color-texto', r.colorTexto);
  document.body.classList.add('modo-resultado');
  document.getElementById('r-usuario').textContent = datos.usuario;
  document.getElementById('r-privacidad').textContent = datos.privada ? 'Cuenta privada' : 'Cuenta pública';
  document.getElementById('r-posts').textContent = formatoContador(datos.publicaciones);
  document.getElementById('r-seguidores').textContent = formatoContador(datos.seguidores);
  document.getElementById('r-seguidos').textContent = formatoContador(datos.seguidos);
  const foto = document.getElementById('r-foto');
  foto.onerror = function () { this.onerror = null; this.src = './img/icon-page.svg'; };
  foto.src = datos.foto || './img/icon-page.svg';
  document.getElementById('r-color-nombre').textContent = r.nombreColor;
  document.getElementById('r-hex').textContent = r.hex;
  document.getElementById('r-emocion').textContent = r.emocion;
  document.getElementById('r-perfil').textContent = r.perfil;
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
  [...escenas.resultados.children].forEach((el, i) => el.style.setProperty('--i', i));
  Fondo.actualizar(r.hex, r.clave, r.colorTexto);
}

function formatoContador(numero) {
  return typeof numero === 'number' && isFinite(numero) ? numero.toLocaleString('es-MX') : '—';
}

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
