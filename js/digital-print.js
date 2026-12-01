const nodos = [];
const cantidadNodos = 65;
const colorRed = [220, 39, 67];
let velocidadBase = 0.6;
let escenaActual = 0;
let analisisIniciado = false;


function setup(){
    const canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');

    for(let i = 0; i < cantidadNodos; i++){
        nodos.push(new Nodo());
    }
}

function draw(){
    background(5,5,5);

    for (let i = 0; i < nodos.length; i++){
        nodos[i].mover();
        nodos[i].mostrar();
        nodos[i].conectar(nodos, i + 1);
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

class Nodo {
    constructor(){
        this.x = random(width);
        this.y = random(height);
        this.vx = random(-1, 1);
        this.vy = random(-1, 1);
        this.tamano = random(2, 4);
    }

    mover(){
        this.x += this.vx * velocidadBase;
        this.y += this.vy * velocidadBase;

        if (this.x < 0 || this.x > width) this.vx *=-1;
        if (this.y < 0 || this.y > height) this.vy *=-1;
    }

    mostrar (){
        noStroke();
        fill(colorRed[0], colorRed[1], colorRed[2]);
        circle(this.x,this.y, this.tamano);
    }
    
    conectar(otrosNodos, indiceInicial){
        for(let i = indiceInicial; i < otrosNodos.length; i++) {
            const otro = otrosNodos[i];
            let d = dist(this.x, this.y, otro.x, otro.y);
            if (d < 110){
                let alpha = map(d, 0, 110, 80, 0);
                stroke(colorRed[0], colorRed[1], colorRed[2], alpha);
                strokeWeight(1);
                line(this.x, this.y, otro.x, otro.y);
            }
        }
        let distMouse = dist(this.x, this.y, mouseX, mouseY);
        if (distMouse < 160) {
            let alphaMouse = map (distMouse, 0, 160, 180, 0);
            stroke(220, 39, 67, alphaMouse);
            strokeWeight(1.2);
            line(this.x, this.y, mouseX, mouseY);
        }
    }
}

function cambiarEscena(idEscena) {
    const escenas = Array.from(document.querySelectorAll('.tarjeta-escena'));
    const siguienteIndice = escenas.findIndex((escena) => escena.id === idEscena);

    // Acepta únicamente avanzar una escena; el flag hace idempotente el inicio.
    if (siguienteIndice !== escenaActual + 1) return;
    if (escenaActual === 0 && analisisIniciado) return;

    if (escenaActual === 0) analisisIniciado = true;

    escenas[escenaActual].hidden = true;
    escenas[siguienteIndice].hidden = false;
    escenaActual = siguienteIndice;
}

function evaluarPerfil() {
    const userInput = document.getElementById('usuario').value.trim();
    const user = userInput ? (userInput.startsWith('@') ? userInput : `@${userInput}`) : '@usuario';
    const seguidores = Number.parseInt(document.getElementById('seguidores').value, 10) || 0;
    const seguidos = Number.parseInt(document.getElementById('seguidos').value, 10) || 0;
    const privacidad = document.getElementById('privacidad').value;

    const badge = document.getElementById('icono-estado');
    const titulo = document.getElementById('titulo-resultado');
    const mensaje = document.getElementById('mensaje-resultado');

    if (privacidad === 'publico') {
        velocidadBase = 1.8;
        badge.className = 'badge badge-riesgo';
        badge.innerText = 'Riesgo alto · Huella expuesta';
        titulo.innerText = 'Tu vida está abierta al mundo';
        const alcance = seguidores > seguidos
            ? ` Además, tienes ${seguidores} seguidores observando lo que compartes.`
            : '';
        mensaje.innerText = `Hola ${user}. Tu cuenta pública deja tus publicaciones visibles para cualquiera.${alcance}`;
    } else {
        velocidadBase = 0.6;
        badge.className = 'badge badge-seguro';
        badge.innerText = 'Riesgo bajo · Huella protegida';
        titulo.innerText = 'Tu cuenta está protegida';
        mensaje.innerText = `Hola ${user}. Tu cuenta privada limita quién puede ver tus publicaciones. Revisa periódicamente a tus seguidores y la información que compartes.`;
    }

    cambiarEscena('escena3');
}
