      // FIN NUEVO v2
      p.setup = () => {
        const c = p.createCanvas(p.windowWidth, p.windowHeight);
        c.parent('fondo');
        p.noStroke();
        for (let i = 0; i < 7; i++) {
          formas.push({ x: p.random(p.width), y: p.random(p.height), r: p.random(160, 380), semilla: p.random(1000) });
        }
        // NUEVO v2: crea las partículas (menos en pantallas pequeñas)
        const total = p.width < 700 ? 45 : 90;
        for (let i = 0; i < total; i++) {
          particulas.push({
            x: p.random(p.width), y: p.random(p.height), vx: 0, vy: 0,
            r: p.random(1.8, 5), a: p.random(70, 150), semilla: p.random(1000)
          });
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
        if (!reducido) dibujarParticulas();   // NUEVO v2
      };

      // NUEVO v2: movimiento, interacción con el cursor y dibujo de las partículas
      function dibujarParticulas() {
        const t = p.frameCount * 0.004 * (0.5 + velocidad);
        const ms = p.millis();
        const base = p.color(colorActual);
        const br = p.red(base), bg = p.green(base), bb = p.blue(base);
        particulas.forEach(q => {
          // flujo suave, más lento o rápido según la emoción
          const ang = p.noise(q.x * 0.0012, q.y * 0.0012, t + q.semilla) * p.TWO_PI * 2;
          q.vx += Math.cos(ang) * 0.025 * (0.4 + velocidad);
          q.vy += Math.sin(ang) * 0.025 * (0.4 + velocidad);

          let k = 0;
          if (cursor.activo) {
            const dx = q.x - cursor.x, dy = q.y - cursor.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 200) {                                  // se apartan con suavidad
              const f = 1 - d / 200;
              q.vx += dx / d * f * f * 0.9;
              q.vy += dy / d * f * f * 0.9;
            }
            if (d < 320) {                                  // ciclo cromático desde el cursor hacia afuera
              k = Math.pow(1 - d / 320, 1.1);
              q.h = (((d * 1.1 - ms * 0.16 * 1.1) % 360) + 360) % 360;
            }
          }
          q.vx *= 0.955; q.vy *= 0.955;
          q.x += q.vx; q.y += q.vy;
          if (q.x < -20) q.x = p.width + 20; else if (q.x > p.width + 20) q.x = -20;
          if (q.y < -20) q.y = p.height + 20; else if (q.y > p.height + 20) q.y = -20;

          let r = br, g = bg, b = bb;
          if (k > 0.02) {
            const c = hslARgb(q.h || 0, 0.85, 0.6);        // función de resultado.js
            r += (c.r - r) * k; g += (c.g - g) * k; b += (c.b - b) * k;
          }
          p.fill(r, g, b, q.a * 0.22);                      // halo suave
          p.circle(q.x, q.y, q.r * 5);
          p.fill(r, g, b, Math.min(255, q.a * (1 + k * 0.4)));
          p.circle(q.x, q.y, q.r * 2 * (1 + k * 0.8));      // núcleo
        });
      }
      // FIN NUEVO v2
      p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);

  function actualizar(hex, emocion, sobreColor) {
    // En resultados el fondo ya es el color social: las formas usan el color del texto para contrastar.
    colorActual = sobreColor || hex;
    velocidad = RITMO[emocion] ?? 0.4;
  }

  function reiniciar() { colorActual = '#5946D2'; velocidad = 0.4; }

  return { iniciar, actualizar, reiniciar };