const Fondo = (() => {
  let colorActual = '#5946D2';
  let velocidad = 0.4;

  // Velocidad según la emoción.
  const RITMO = { alegria: 1, pasion: 1.3, curiosidad: 0.9, calma: 0.3, nostalgia: 0.25, misterio: 0.5 };

  function iniciar() {
    if (typeof p5 === 'undefined') return;
    new p5(p => {
      const formas = [];
      p.setup = () => {
        const c = p.createCanvas(p.windowWidth, p.windowHeight);
        c.parent('fondo');
        p.noStroke();
        for (let i = 0; i < 7; i++) {
          formas.push({ x: p.random(p.width), y: p.random(p.height), r: p.random(160, 380), semilla: p.random(1000) });
        }
      };
      p.draw = () => {
        p.clear();
        const c = p.color(colorActual);
        formas.forEach((f, i) => {
          const t = p.frameCount * 0.002 * velocidad;
          const x = f.x + p.map(p.noise(f.semilla, t), 0, 1, -200, 200);
          const y = f.y + p.map(p.noise(f.semilla + 50, t), 0, 1, -200, 200);
          c.setAlpha(i % 2 ? 26 : 18);
          p.fill(c);
          p.circle(x, y, f.r);
        });
      };
      p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);
    });
  }

  function actualizar(hex, emocion, sobreColor) {
    // En resultados el fondo ya es el color social: las formas usan el color del texto para contrastar.
    colorActual = sobreColor || hex;
    velocidad = RITMO[emocion] ?? 0.4;
  }

  function reiniciar() { colorActual = '#5946D2'; velocidad = 0.4; }

  return { iniciar, actualizar, reiniciar };
})();