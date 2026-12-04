// AGREGADO: cambio entre modo claro y modo oscuro.
// Pone data-tema="oscuro" en <html>; los colores cambian desde styles.css.

const btnTema = document.getElementById('btn-tema');

btnTema.addEventListener('click', () => {
  const oscuro = document.documentElement.dataset.tema !== 'oscuro';
  if (oscuro) document.documentElement.dataset.tema = 'oscuro';
  else delete document.documentElement.dataset.tema;
  btnTema.textContent = oscuro ? 'Modo claro' : 'Modo oscuro';
  btnTema.setAttribute('aria-pressed', oscuro);
});
// FIN AGREGADO