const dateCours = "30 novembre";
const dateProchainCours = "7 décembre";
const mots = ["Cours 3", ":", "Friction", "en", "contexte", "—", "30", "novembre"];
const etapes = [
  "Retour et friction en contexte",
  "Activité en duo",
  "Conception et partage",
  "Pause",
  "Code, journal et processus",
  "Pause",
  "Projet et rencontres",
  "Journal, commit et push"
].map((etape, i) => `${i + 1}. ${etape}`);
const consignesFin = [
  "Arrivez avec une première expérimentation de votre projet pour faire un test d’observation en classe.",
  "Documentez vos essais et vos réflexions dans le journal.",
  "Si ce n’est pas déjà fait, envoyez vos liens GitHub et GitHub Pages par courriel."
];

const diapositives = [
  { dessiner: accueil, afficherSigle: true },
  { dessiner: deroulement, afficherSigle: true },
  { modele: "retour-cours-2" },
  { modele: "principes-friction" },
  { modele: "retour-projet" },
  { modele: "friction-contexte" },
  { modele: "evaluer-friction" },
  { modele: "activite-duo" },
  { modele: "activite-roue", dessiner: dessinerRoue },
  { modele: "activite-conception" },
  { modele: "activite-rappel", dessiner: dessinerAtelier, preparer: preparerPrincipes },
  { modele: "partage-concepts" },
  { dessiner: pauseTissu, preparer: preparerTissu },
  { modele: "atelier-code" },
  { modele: "journal-images" },
  { dessiner: pauseTissu, preparer: preparerTissu },
  { modele: "exploration-rencontres" },
  { dessiner: finAtelier, preparer: preparerBye }
];
const sigleCours = "DES7720";
const extraTitleSpace = 10;
let diapo = 0;
let marge;
let murs = [];
let policePrete = false;
const scenesPhysiques = [Matter.Composite.create(), Matter.Composite.create()];
scenesPhysiques[diapositives.findIndex(page => page.dessiner === finAtelier)] = sceneBye;
scenesPhysiques[diapositives.findIndex(page => page.dessiner === dessinerAtelier)] = scenePrincipes;
const cadre = document.getElementById("canevas");

function preload() {
  policeBilles = loadFont("../fonts/Habitus-Regular.otf");
  perle = loadImage("../assets/images/perle.png");
}

function setup() {
  createCanvas(cadre.clientWidth, cadre.clientHeight).parent(cadre);
  textAlign(LEFT, TOP);
  textFont("Habitus");
  fill(0);
  noStroke();
  marge = parseFloat(getComputedStyle(cadre).getPropertyValue("--marge"));
  Matter.Runner.run(simulation, moteur);
  document.fonts.load("20px Habitus").then(() => {
    policePrete = true;
    preparerScenes();
  });
}

function draw() {
  background(255);
  if (prise) {
    prise.pointA = { x: constrain(mouseX, 0, width), y: constrain(mouseY, 0, height) };
  }
  const page = diapositives[diapo];
  if (page.dessiner) page.dessiner();
  if (page.afficherSigle !== false) {
    push();
    fill(0);
    noStroke();
    textSize(20);
    textStyle(NORMAL);
    textAlign(RIGHT, TOP);
    text(sigleCours, width - marge, marge + 2);
    pop();
  }
  push();
  fill(0);
  noStroke();
  textSize(14);
  textStyle(NORMAL);
  textAlign(RIGHT, BOTTOM);
  text(diapo + 1, width - marge, height - marge);
  pop();
}

function windowResized() {
  mouseReleased();
  resizeCanvas(cadre.clientWidth, cadre.clientHeight, true);
  marge = parseFloat(getComputedStyle(cadre).getPropertyValue("--marge"));
  preparerScenes();
  diapositives[diapo].preparer?.();
  activerScene();
}

function preparerScenes() {
  if (!policePrete) return;
  mouseReleased();
  creerChaine();
  creerPile();
  const fixe = { isStatic: true };
  murs = [
    Matter.Bodies.rectangle(width / 2, -50, width + 200, 100, fixe),
    Matter.Bodies.rectangle(width / 2, height + 50, width + 200, 100, fixe),
    Matter.Bodies.rectangle(-50, height / 2, 100, height, fixe),
    Matter.Bodies.rectangle(width + 50, height / 2, 100, height, fixe)
  ];
  activerScene();
}

function activerScene() {
  const scene = scenesPhysiques[diapo];
  moteur.gravity.y = scene === sceneBye ? 0 : 1;
  Matter.Composite.clear(moteur.world, false);
  Matter.Engine.clear(moteur);
  simulation.enabled = Boolean(scene);
  if (scene) {
    Matter.Composite.add(moteur.world, murs);
    Matter.Composite.add(moteur.world, scene);
  }
}

function afficherExemple() {
  quitterActivite();
  const exemple = document.getElementById("exemple");
  const modele = diapositives[diapo].modele;
  exemple.style.pointerEvents = modele === "activite-rappel" ? "none" : "";
  exemple.replaceChildren();
  if (modele) exemple.append(document.getElementById(modele).content.cloneNode(true));
  exemple.scrollTop = 0;
  if (modele === "activite-roue") preparerActivite();
  if (modele === "activite-rappel") document.getElementById("lancer-atelier").onclick = demarrerAtelier;
}

function changerDiapo(pas) {
  mouseReleased();
  diapo = constrain(diapo + pas, 0, diapositives.length - 1);
  diapositives[diapo].preparer?.();
  activerScene();
  afficherExemple();
  document.getElementById("precedente").disabled = diapo === 0;
  document.getElementById("suivante").disabled = diapo === diapositives.length - 1;
}

function reinitialiserDiapo() {
  mouseReleased();
  const page = diapositives[diapo];
  if (page.modele) {
    if (page.preparer) {
      page.preparer();
      activerScene();
    }
    afficherExemple();
    return;
  }
  if (page.preparer) page.preparer();
  if (page.dessiner === accueil) creerChaine();
  if (page.dessiner === deroulement) creerPile();
  activerScene();
}

function titreDiapo(titre) {
  textSize(20);
  textStyle(BOLD);
  let y = marge + 2;
  if (diapositives[diapo].afficherSigle !== false &&
      textWidth(titre) + textWidth(sigleCours) + 10 > width - 2 * marge) {
    y += 25;
  }
  textLeading(25);
  text(titre, marge, y, width - 2 * marge);
  textStyle(NORMAL);
  return y;
}

function accueil() {
  textSize(20);
  textStyle(NORMAL);
  textLeading(25);
  dessinerChaine();
  text("Junior Vigneault", marge, height - marge - 25);
}

