// Chaque état est une fonction. On garde la fonction active dans une variable.
let etat = porte;

function setup() {
  createCanvas(640, 300);
  textAlign(CENTER, CENTER);
  textSize(24);
  fill(0);
}

function draw() {
  background(255);
  etat();
}

function porte() {
  text("On frappe. Cliquez sur la poignée.", 320, 50);
  push();
  fill(245);
  rect(250, 90, 140, 195);
  fill(0, 0, 255);
  circle(365, 190, 26);
  pop();
}

function attente() {
  text("Quelqu’un retient la porte.", 320, 95);
  text("Maintenez le clic pour l’ouvrir.", 320, 150);
  if (mouseIsPressed) {
    rect(200, 210, min(millis() - debut, 1200) / 5, 10);
    if (millis() - debut >= 1200) etat = surprise;
  }
}

function surprise() {
  text("C’est vous, de l’autre côté.", 320, 130);
  text("Cliquez pour recommencer.", 320, 185);
}

let debut = 0;

function mousePressed() {
  if (etat === porte && dist(mouseX, mouseY, 365, 190) < 13) {
    etat = attente;
    debut = millis();
  } else if (etat === attente) {
    debut = millis();
  } else if (etat === surprise) {
    etat = porte;
  }
}
