let font;
let number = 0;

function preload() {
  font = loadFont("https://raw.githubusercontent.com/google/fonts/main/ofl/spacemono/SpaceMono-Regular.ttf");
}

function setup() {
  createCanvas(600, 400);
  textFont(font);
  textSize(200);
  textAlign(CENTER, CENTER);
  noStroke();

  showNumber();
  setTimeout(startCount, 2000);
}

function startCount() {
  showNumber();
  setInterval(showNumber, 1000);
}

function showNumber() {
  background(random(180, 255), random(180, 255), random(180, 255));

  fill(0);
  text(number, 300, 160);

  let points = font.textToPoints(str(number), 300, 160, 200);

  fill(0, 255, 0);
  for (let point of points) {
    ellipse(point.x, point.y, 6, 6);
  }

  number = number + 1;
}
