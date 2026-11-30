const rules = [
  { label: "mains", text: "Passez l’objet sans les mains." },
  { label: "dos", text: "Passez l’objet dos à dos." },
  { label: "soi", text: "Avant de passer l’objet, apprenez à l’autre quelque chose sur vous." },
  { label: "classe", text: "Toute la classe : donnez l’objet à quelqu’un du groupe sans objet. Jamais deux fois à la même personne." },
  { label: "1 à 100", text: "Faites deviner un nombre de 1 à 100. Répondez « plus » ou « moins »." },
  { label: "geste", text: "L’autre imite votre geste avant de recevoir l’objet." }
];
const wheelColors = ["#ff0000", "#ff8000", "#ffff00", "#00c040", "#668cff", "#8000ff"];
const spinDuration = 2600;
const roundDuration = 30;
let timerEnd = 0;
let timeLeft = roundDuration;
const notesKey = "DES7720-cours3-notes";
let wheelAngle = 0;
let spinStart = 0;
let spinFrom = 0;
let spinTo = 0;
let chosenRule = -1;
let remainingRules = [];
let currentRule = "Sans contrainte";
let publicNotes = [];
let localNotes = [];
let notesLoading;
let loadError = "";
let storageError = "";

function demarrerMinuteur() {
  timerEnd = performance.now() + roundDuration * 1000;
  actualiserMinuteur();
}

function actualiserMinuteur() {
  const output = document.getElementById("temps-restant");
  if (!output) return;
  if (timerEnd) {
    timeLeft = Math.max(0, Math.ceil((timerEnd - performance.now()) / 1000));
    if (timeLeft === 0) timerEnd = 0;
  }
  const label = timeLeft === 0 ? "Fin" : timeLeft + " s";
  if (output.textContent !== label) output.textContent = label;
  document.getElementById("lancer-minuteur").disabled = timerEnd > 0;
}

function tournerRoue() {
  if (spinStart) return;
  if (!remainingRules.length) remainingRules = rules.map((rule, index) => index);
  const availableRules = remainingRules.filter(index => index !== chosenRule);
  chosenRule = availableRules[Math.floor(Math.random() * availableRules.length)];
  remainingRules.splice(remainingRules.indexOf(chosenRule), 1);
  const turn = Math.PI * 2;
  const target = -Math.PI / 2 - (chosenRule + 0.5) * turn / rules.length;
  spinFrom = wheelAngle;
  spinTo = spinFrom + turn * 4 + ((target - spinFrom) % turn + turn) % turn;
  spinStart = performance.now();
  document.getElementById("regle-choisie").textContent = "";
  document.getElementById("tourner-roue").disabled = true;
  for (const field of document.getElementById("form-note").elements) field.disabled = true;
}

function dessinerRoue() {
  const zone = document.getElementById("zone-roue");
  if (!zone) return;
  actualiserMinuteur();
  if (spinStart) {
    const progress = Math.min(1, (performance.now() - spinStart) / spinDuration);
    wheelAngle = spinFrom + (spinTo - spinFrom) * (1 - Math.pow(1 - progress, 3));
    if (progress === 1) quitterActivite();
  }
  const box = zone.getBoundingClientRect();
  const canvasBox = cadre.getBoundingClientRect();
  const radius = Math.min(box.width, box.height) / 2 - 14;
  const step = TWO_PI / rules.length;
  push();
  translate(box.left - canvasBox.left + box.width / 2, box.top - canvasBox.top + box.height / 2);
  stroke(0);
  strokeWeight(1);
  for (let i = 0; i < rules.length; i++) {
    const start = wheelAngle + i * step;
    fill(wheelColors[i]);
    arc(0, 0, radius * 2, radius * 2, start, start + step, PIE);
    push();
    rotate(start + step / 2);
    translate(radius * 0.6, 0);
    if (cos(start + step / 2) < 0) rotate(PI);
    noStroke();
    fill(0);
    textSize(14);
    textLeading(15);
    textAlign(CENTER, CENTER);
    text(rules[i].label, 0, 0);
    pop();
  }
  fill(0);
  noStroke();
  triangle(-7, -radius - 9, 7, -radius - 9, 0, -radius + 5);
  pop();
}

function quitterActivite() {
  if (spinStart) {
    wheelAngle = spinTo % (Math.PI * 2);
    currentRule = rules[chosenRule].text;
    spinStart = 0;
  }
  const instruction = document.getElementById("regle-choisie");
  if (instruction) instruction.textContent = currentRule;
  const button = document.getElementById("tourner-roue");
  if (button) button.disabled = false;
  const form = document.getElementById("form-note");
  if (form) for (const field of form.elements) field.disabled = false;
}

function verifierNotes(notes) {
  if (!Array.isArray(notes) || !notes.every(note => note &&
      typeof note.id === "string" && typeof note.rule === "string" && typeof note.text === "string")) {
    throw new Error("Format de notes invalide");
  }
  return notes;
}

async function chargerNotes() {
  try {
    localNotes = verifierNotes(JSON.parse(localStorage.getItem(notesKey) || "[]"));
  } catch {
    storageError = "Brouillon local indisponible. Exportez les notes avant de fermer.";
  }
  try {
    const response = await fetch("../assets/documents/notes-cours-3.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Chargement impossible");
    publicNotes = verifierNotes(await response.json());
  } catch {
    loadError = "Notes du fichier JSON indisponibles. L’export contiendra seulement le brouillon local.";
  }
}

function toutesLesNotes() {
  return [...publicNotes, ...localNotes.filter(note => !publicNotes.some(item => item.id === note.id))];
}

function afficherNotes(message = "") {
  const list = document.getElementById("notes-classe");
  if (!list) return;
  list.replaceChildren();
  for (const note of toutesLesNotes()) {
    const row = document.createElement("tr");
    for (const value of [note.rule, note.team || "—", note.passes ?? "—", note.text]) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    list.append(row);
  }
  document.getElementById("etat-notes").textContent = [loadError, storageError, message].filter(Boolean).join(" ");
}

function ajouterNote(event) {
  event.preventDefault();
  const input = document.getElementById("phrase-note");
  const text = input.value.trim();
  const team = document.getElementById("equipe-note").value;
  const passesInput = document.getElementById("passes-note");
  const passes = Number(passesInput.value);
  if (!text || !team || passesInput.value === "" || !Number.isInteger(passes) || passes < 0) return;
  localNotes.push({ id: crypto.randomUUID(), rule: currentRule, text, team, passes });
  try {
    localStorage.setItem(notesKey, JSON.stringify(localNotes));
    storageError = "";
  } catch {
    storageError = "Sauvegarde locale impossible. Exportez les notes avant de fermer.";
  }
  input.value = "";
  passesInput.value = "";
  afficherNotes();
  const table = document.getElementById("tableau-notes");
  table.scrollTop = table.scrollHeight;
  input.focus();
}

function effacerNotesLocales() {
  try {
    localStorage.removeItem(notesKey);
    localNotes = [];
    storageError = "";
    afficherNotes("Notes locales effacées.");
  } catch {
    afficherNotes("Impossible d’effacer les notes locales.");
  }
}

function exporterNotes() {
  const file = new Blob([JSON.stringify(toutesLesNotes(), null, 2) + "\n"], { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = loadError ? "notes-cours-3-locales.json" : "notes-cours-3.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  afficherNotes("JSON téléchargé.");
}

async function preparerActivite() {
  document.getElementById("lancer-minuteur").onclick = demarrerMinuteur;
  actualiserMinuteur();
  document.getElementById("tourner-roue").onclick = tournerRoue;
  document.getElementById("zone-roue").onclick = tournerRoue;
  document.getElementById("form-note").onsubmit = ajouterNote;
  const button = document.getElementById("exporter-notes");
  button.disabled = true;
  button.onclick = exporterNotes;
  const clearButton = document.getElementById("effacer-notes");
  clearButton.disabled = true;
  clearButton.onclick = effacerNotesLocales;
  quitterActivite();
  if (!notesLoading) notesLoading = chargerNotes();
  await notesLoading;
  afficherNotes();
  if (button.isConnected) button.disabled = false;
  if (clearButton.isConnected) clearButton.disabled = false;
}
