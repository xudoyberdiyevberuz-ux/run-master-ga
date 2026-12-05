const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let player, enemies, coins, score, coinCount;
let speed, frame, running;
let roadLines;

const scoreEl = document.getElementById("score");
const coinsEl = document.getElementById("coins");
const gameOver = document.getElementById("gameOver");

function reset() {
  player = { x: 175, y: 490, w: 50, h: 85 };
  enemies = [];
  coins = [];
  score = 0;
  coinCount = 0;
  speed = 222;
  frame = 0;
  roadLines = [];
  running = true;

  for (let i = 0; i < 8; i++) {
    roadLines.push(i * 90);
  }

  scoreEl.textContent = 0;
  coinsEl.textContent = 0;
  gameOver.style.display = "none";
  requestAnimationFrame(loop);
}

function drawCar(x, y, color) {
  // Car body
  ctx.fillStyle = color;
  ctx.fillRect(x + 5, y + 15, 40, 60);

  // Windows
  ctx.fillStyle = "#a9e9ff";
  ctx.fillRect(x + 11, y + 23, 28, 18);
  ctx.fillRect(x + 11, y + 50, 28, 12);

  // Wheels
  ctx.fillStyle = "#111";
  ctx.fillRect(x, y + 22, 8, 20);
  ctx.fillRect(x + 42, y + 22, 8, 20);
  ctx.fillRect(x, y + 55, 8, 20);
  ctx.fillRect(x + 42, y + 55, 8, 20);

  // Lights
  ctx.fillStyle = "#ffff88";
  ctx.fillRect(x + 8, y + 13, 10, 5);
  ctx.fillRect(x + 32, y + 13, 10, 5);
}

function drawRoad() {
  ctx.fillStyle = "#267c38";
  ctx.fillRect(0, 0, 400, 600);

  ctx.fillStyle = "#333";
  ctx.fillRect(50, 0, 300, 600);

  ctx.fillStyle = "white";

  for (let x of [150, 250]) {
    for (let y of roadLines) {
      ctx.fillRect(x - 3, y, 6, 45);
    }
  }

  ctx.fillStyle = "#ffd43b";
  ctx.fillRect(48, 0, 4, 600);
  ctx.fillRect(348, 0, 4, 600);
}

function moveLeft() {
  if (running) {
    player.x = Math.max(55, player.x - 100);
  }
}

function moveRight() {
  if (running) {
    player.x = Math.min(295, player.x + 100);
  }
}

document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" || e.key === "a") moveLeft();
  if (e.key === "ArrowRight" || e.key === "d") moveRight();
});

document.getElementById("left").addEventListener("click", moveLeft);
document.getElementById("right").addEventListener("click", moveRight);

function collision(a, b) {
  return (
    a.x + 8 < b.x + b.w - 8 &&
    a.x + a.w - 8 > b.x + 8 &&
    a.y + 10 < b.y + b.h - 10 &&
    a.y + a.h - 10 > b.y + 10
  );
}

function endGame() {
  running = false;
  document.getElementById("finalScore").textContent = score;
  gameOver.style.display = "flex";
}

function loop() {
  if (!running) return;

  frame++;

  drawRoad();

  // Moving road
  roadLines = roadLines.map(y => (y + speed) % 650);

  // Player
  drawCar(player.x, player.y, "#ff2525");

  // Enemy generation
  if (frame % 75 === 0) {
    const lanes = [75, 175, 275];
    const x = lanes[Math.floor(Math.random() * 3)];

    enemies.push({
      x, y: -100, w: 50, h: 85,
      color: ["#247bff", "#ff9900", "#bb44dd"][
        Math.floor(Math.random() * 3)
      ]
    });
  }

  // Coins generation
  if (frame % 90 === 0) {
    const lanes = [90, 190, 290];
    coins.push({
      x: lanes[Math.floor(Math.random() * 3)],
      y: -30
    });
  }

  // Enemies
  enemies.forEach(enemy => {
    enemy.y += speed;
    drawCar(enemy.x, enemy.y, enemy.color);

    if (collision(player, enemy)) {
      endGame();
    }
  });

  enemies = enemies.filter(e => e.y < 700);

  // Coins
  coins.forEach(coin => {
    coin.y += speed;

    ctx.fillStyle = "#ffd700";
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff2a0";
    ctx.lineWidth = 3;
    ctx.stroke();

    if (
      Math.abs(player.x + 25 - coin.x) < 30 &&
      Math.abs(player.y + 40 - coin.y) < 35
    ) {
      coin.collected = true;
      coinCount++;
      coinsEl.textContent = coinCount;
    }
  });

  coins = coins.filter(c => !c.collected && c.y < 650);

  score++;
  scoreEl.textContent = score;

  speed = 5 + Math.floor(score / 500);

  if (running) requestAnimationFrame(loop);
}

function restartGame() {
  reset();
}

reset();