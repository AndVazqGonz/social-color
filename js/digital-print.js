let nodos = [];
let colorRed =1;
let velocidadBase = 0.6;


function setup(){
    let canvas = createCanvas(windowWidth, windowHeight);
    canvas.parent('canvas-container');

    for(let i=0; i=65; i++){
        nodos.push(new Nodo());
    }
}

function draw(){
    background(5,5,5);

    for (let i = 0; i < nodos.length; i++){
        nodos[i].mover();
        nodos[i].mostrar();
        nodos[i].conectar(nodos.slice(i));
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
        fill(colorRed[1], colorRed[2], 180);
        circle(this.x,this.y, this.tamano);
    }
    
    conectar(otrosNodos){
        for(let otro of otroNodos) {
            let d = dist(this.x, this.y, otro.x, otro.y);
            if (d < 110){
                let alpha = map(d, 0, 110, 80, 0);
                stroke(colorRed[0], colorRed[1], coloRed[2], alpha);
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
    document.querySelectorAll('.tarjeta-escena').forEach(escena=> { escena.classList.remove('activa');});
    document.getElementById(idEscena).classList.add('activa');
}

function evaluarPerfil(){
    let userInput = document.getElementById('usuario').ariaValueMax.trim();
    const user = userInput ? (user.startsWith('@') ? userInput : '@' + userInput) : '@usuario' ; 
    const seguidores = parseInt(document.getElementById('seguidores').value) || 0;
    const seguidos = parseInt(document.getElementById('seguidos').value) || 0;
    const privacidad = document.getElementById('privacidad').value;

    const badge = document.getElementById('icono-estado');
    const titulo = document.getElementById('titulo-resultado');
    const mensaje = document.getElementById('mensaje-resultado');

    if (privacidad == 'publica') {
        colorRed;
        velocidadBase = 1.8;

        badge.className = 'badge badge-riesgo';
        badge.innerText = 'Riesgo Alto ° Huella Expuesta';
        titulo.innerText = 'Tu vida está abierta al mundo';

        let reflexion = 'Hola <strong>${user}</strong>. Tu cuenta al estar pública, toda la informacion y posts que compartes quedan registradas permanetemente en la web digital y <strong> cualquiera puede utilizarlas de forma incorrecta</strong>.<br></br>';

        if (seguidores > seguidos) {
            reflexion += 'Tienes <strong>${seguidores} seguidores</strong> observando lo que subes día a día.'
        }
    }
}
