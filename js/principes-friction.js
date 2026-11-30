const principleLabels = ["Inconfort", "Délai", "Engagement\ndu corps", "Non-positif", "Imprévisibilité"];
const ballRadius = 64;
const ballTextSize = 16;
const ballBounce = 0.9;
const scenePrincipes = Matter.Composite.create();
const workshopDuration = 20 * 60;
let workshopEnd = 0;
let workshopLeft = workshopDuration;

function preparerPrincipes() {
  Matter.Composite.clear(scenePrincipes, false);
  for (let i = 0; i < principleLabels.length; i++) {
    const ball = Matter.Bodies.circle(width * (i + 0.5) / principleLabels.length, height - ballRadius - 12, ballRadius, {
      label: principleLabels[i],
      restitution: ballBounce,
      friction: 0,
      frictionAir: 0
    });
    Matter.Body.setVelocity(ball, { x: random(-1, 1), y: random(-4, -2) });
    Matter.Composite.add(scenePrincipes, ball);
  }
}

function dessinerPrincipes() {
  for (const ball of scenePrincipes.bodies) {
    push();
    translate(ball.position.x, ball.position.y);
    noStroke();
    fill(255);
    const shade = drawingContext.createRadialGradient(0, -6, ballRadius * 0.65, 0, 0, ballRadius);
    shade.addColorStop(0, "white");
    shade.addColorStop(1, "#aaa");
    drawingContext.fillStyle = shade;
    circle(0, 0, ballRadius * 2);
    fill(0);
    textSize(ballTextSize);
    textStyle(NORMAL);
    textAlign(CENTER, CENTER);
    textLeading(ballTextSize + 2);
    text(ball.label, 0, 0);
    pop();
  }
}

function demarrerAtelier() {
  workshopEnd = performance.now() + workshopDuration * 1000;
}

function dessinerAtelier() {
  dessinerPrincipes();
  const output = document.getElementById("temps-atelier");
  if (!output) return;
  if (workshopEnd) {
    workshopLeft = Math.max(0, Math.ceil((workshopEnd - performance.now()) / 1000));
    if (workshopLeft === 0) workshopEnd = 0;
  }
  const minutes = Math.floor(workshopLeft / 60);
  const seconds = String(workshopLeft % 60).padStart(2, "0");
  const label = minutes + ":" + seconds;
  if (output.textContent !== label) output.textContent = label;
  document.getElementById("lancer-atelier").disabled = workshopEnd > 0;
}
