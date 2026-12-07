const dateCours = "7 décembre";
const dateProchainCours = "14 décembre";
const mots = ["Cours 4", "—", "Tester", "une", "interaction", "—", "7", "décembre"];
const etapes = [
  "Retour sur le cours 3",
  "Test utilisateur",
  "Test en duo et partage",
  "Évaluation de l’enseignement",
  "Pause",
  "Exercice sur les changements d’état",
  "Projet et prochain cours",
  "Cliniques techniques et pauses"
].map((etape, i) => `${i + 1}. ${etape}`);
const consignesFin = [
  "Montrez-nous où vous en êtes dans votre projet.",
  "Dans quel contexte imaginez-vous cette interaction ?",
  "Partagez une réflexion ou une question que vous avez en ce moment."
];

const diapositives = [
  { dessiner: accueil, afficherSigle: true },
  { dessiner: deroulement, afficherSigle: true },
  { modele: "typo", preparer: preparerTypo, dessiner: dessinerTypo },
  { modele: "guide" },
  { modele: "markdown" },
  { modele: "calendrier" },
  { modele: "observation" },
  { modele: "origines" },
  { modele: "methode" },
  { modele: "exemple-test" },
  { modele: "duo" },
  { modele: "partage" },
  { modele: "evaluation" },
  { dessiner: pauseTissu, preparer: preparerTissu },
  { modele: "histoire" },
  { modele: "suite" },
  { modele: "cliniques" },
  { dessiner: finAtelier, preparer: preparerBye }
];

let policeTypo;
let pointsTypo = [];

function preparerTypo() {
  const taille = min(108, width / 6, height / 4);
  const mot = "hello world";
  const boite = policeTypo.textBounds(mot, 0, 0, taille);
  const x = (width - boite.w) / 2 - boite.x;
  const y = height * 0.74 - boite.h / 2 - boite.y;
  pointsTypo = policeTypo.textToPoints(mot, x, y, taille, { sampleFactor: 0.2 });
}

function dessinerTypo() {
  if (height < 420 || width < 620) return;
  push();
  noStroke();
  fill(0, 0, 255);
  for (const p of pointsTypo) {
    const d = dist(mouseX, mouseY, p.x, p.y);
    ellipse(p.x, p.y, map(d, 0, 100, 100, 3, true));
  }
  pop();
}

const sigleCours = "DES7720";
const extraTitleSpace = 10;
let diapo = 0;
let marge;
let murs = [];
let policePrete = false;
const scenesPhysiques = [Matter.Composite.create(), Matter.Composite.create()];
scenesPhysiques[diapositives.findIndex(page => page.dessiner === finAtelier)] = sceneBye;
const cadre = document.getElementById("canevas");

function preload() {
  policeTypo = loadFont("../assets/documents/cours_3/assets/fonts/JacquardaBastarda9-Regular.ttf");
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
    if (location.hash === "#markdown") {
      changerDiapo(diapositives.findIndex(page => page.modele === "markdown") - diapo);
    }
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
  const exemple = document.getElementById("exemple");
  const modele = diapositives[diapo].modele;
  exemple.replaceChildren();
  if (!modele) return;
  exemple.append(document.getElementById(modele).content.cloneNode(true));
  exemple.scrollTop = 0;
  if (modele === "markdown") preparerMarkdown(exemple);
  if (modele === "observation") preparerBouton(exemple);
}

// Le délai laisse le temps de cliquer à nouveau avant de voir la réponse.
function preparerBouton(exemple) {
  const bouton = exemple.querySelector("button");
  const resultat = exemple.querySelector("output");
  let clics = 0;
  bouton.addEventListener("click", () => {
    clics++;
    if (clics > 1) return;
    resultat.textContent = "";
    setTimeout(() => {
      resultat.textContent = clics === 1 ? "1 clic en 2 secondes" : clics + " clics en 2 secondes";
      clics = 0;
    }, 2000);
  });
}

let brouillonMarkdown;

function preparerMarkdown(exemple) {
  const source = exemple.querySelector("textarea");
  const apercu = exemple.querySelector("iframe");
  source.value = brouillonMarkdown ?? source.defaultValue;

  function actualiser() {
    brouillonMarkdown = source.value;
    const contenu = document.createElement("template");
    contenu.innerHTML = marked.parse(source.value);
    // Garder la syntaxe du journal et les liens Web, sans HTML actif.
    const balises = new Set("H1 H2 H3 H4 H5 H6 P BLOCKQUOTE UL OL LI EM STRONG BR HR CODE PRE A IMG DEL".split(" "));
    for (const element of contenu.content.querySelectorAll("*")) {
      if (!balises.has(element.tagName)) {
        element.remove();
        continue;
      }
      const lien = element.getAttribute("href");
      const image = element.getAttribute("src");
      const description = element.getAttribute("alt");
      for (const attribut of [...element.attributes]) element.removeAttribute(attribut.name);
      if (element.tagName === "IMG") element.alt = description || "";
      const adresse = element.tagName === "A" ? lien : element.tagName === "IMG" ? image : null;
      if (!adresse) continue;
      try {
        const url = new URL(adresse, document.baseURI);
        if (!["http:", "https:"].includes(url.protocol)) continue;
        if (element.tagName === "IMG") element.src = url.href;
        else {
          element.href = url.href;
          element.target = "_blank";
          element.rel = "noopener noreferrer";
        }
      } catch {
        // Une adresse peut être incomplète pendant la saisie.
      }
    }
    apercu.srcdoc = `<!doctype html><html lang="fr"><meta charset="utf-8">
      <style>
        body { font: 16px/1.4 system-ui; margin: 12px; overflow-wrap:anywhere }
        h1,h2,h3 { margin:0 0 8px; line-height:1.15 }
        h2 { font-size:21px }
        p,ul,ol { margin:8px 0 }
        img { max-width:100%; max-height:125px; display:block }
        blockquote { border-left:3px solid #bbb; margin:8px 0; padding-left:12px }
      </style><body>${contenu.innerHTML}</body></html>`;
  }
  source.addEventListener("input", actualiser);
  actualiser();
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
  if (diapositives[diapo].modele === "markdown") brouillonMarkdown = undefined;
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
