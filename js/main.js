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