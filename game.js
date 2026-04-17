const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

const world = {
  gravity: 0.7,
  friction: 0.82,
  floorY: 500
};

const player = {
  x: 40,
  y: 430,
  w: 56,
  h: 56,
  vx: 0,
  vy: 0,
  speed: 0.9,
  maxSpeed: 8,
  jumpPower: 15.5,
  grounded: false,
  crouching: false
};

const keys = {
  ArrowLeft: false,
  ArrowRight: false,
  ArrowUp: false,
  ArrowDown: false
};

const platforms = [
  { x: 0, y: 500, w: 960, h: 40 },
  { x: 170, y: 430, w: 130, h: 18 },
  { x: 350, y: 370, w: 140, h: 18 },
  { x: 560, y: 320, w: 150, h: 18 },
  { x: 780, y: 260, w: 120, h: 18 },
  { x: 640, y: 200, w: 90, h: 18 }
];

const goal = {
  x: 850,
  y: 220,
  w: 44,
  h: 40
};

let won = false;

function intersects(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function resetGame() {
  player.x = 40;
  player.y = 430;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  won = false;
  statusEl.textContent = "Reach the golden nest!";
}

function updatePlayer() {
  const wasGrounded = player.grounded;
  player.grounded = false;

  if (keys.ArrowLeft) {
    player.vx -= player.speed;
  }
  if (keys.ArrowRight) {
    player.vx += player.speed;
  }

  if (!keys.ArrowLeft && !keys.ArrowRight) {
    player.vx *= world.friction;
  }

  player.vx = Math.max(-player.maxSpeed, Math.min(player.maxSpeed, player.vx));

  if (keys.ArrowUp && wasGrounded) {
    player.vy = -player.jumpPower;
  }

  player.crouching = keys.ArrowDown && wasGrounded;

  player.vy += world.gravity;
  player.x += player.vx;
  player.y += player.vy;

  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  }
  if (player.x + player.w > canvas.width) {
    player.x = canvas.width - player.w;
    player.vx = 0;
  }

  for (const p of platforms) {
    if (
      player.x + player.w > p.x &&
      player.x < p.x + p.w &&
      player.y + player.h >= p.y &&
      player.y + player.h - player.vy <= p.y &&
      player.vy >= 0
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.grounded = true;
    }
  }

  if (player.y > canvas.height + 200) {
    resetGame();
  }

  if (intersects(player, goal)) {
    won = true;
    statusEl.textContent = "You win! Press R to play again.";
  }
}

function drawBackground() {
  ctx.fillStyle = "#bfefff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#89c5f2";
  ctx.beginPath();
  ctx.arc(120, 90, 50, 0, Math.PI * 2);
  ctx.arc(170, 90, 40, 0, Math.PI * 2);
  ctx.arc(80, 90, 40, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlatforms() {
  for (const p of platforms) {
    ctx.fillStyle = p.y >= world.floorY ? "#4f8f3f" : "#6cb85b";
    ctx.fillRect(p.x, p.y, p.w, p.h);
  }
}

function drawGoal() {
  ctx.fillStyle = "#d89d00";
  ctx.fillRect(goal.x, goal.y, goal.w, goal.h);
  ctx.fillStyle = "#fff2b2";
  ctx.fillRect(goal.x + 8, goal.y + 8, goal.w - 16, goal.h - 16);
}

function drawDuck() {
  const bodyHeight = player.crouching ? 36 : 46;
  const bodyY = player.y + (player.h - bodyHeight);

  ctx.fillStyle = "#ffde59";
  ctx.beginPath();
  ctx.ellipse(player.x + 28, bodyY + 25, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(player.x + 18, bodyY + 10, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff9f1c";
  ctx.beginPath();
  ctx.moveTo(player.x + 7, bodyY + 12);
  ctx.lineTo(player.x - 8, bodyY + 17);
  ctx.lineTo(player.x + 7, bodyY + 22);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#182026";
  ctx.beginPath();
  ctx.arc(player.x + 21, bodyY + 8, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ff9f1c";
  const footY = player.y + player.h - 2;
  ctx.fillRect(player.x + 16, footY, 12, 4);
  ctx.fillRect(player.x + 32, footY, 12, 4);
}

function draw() {
  drawBackground();
  drawPlatforms();
  drawGoal();
  drawDuck();
}

function tick() {
  if (!won) {
    updatePlayer();
  }
  draw();
  requestAnimationFrame(tick);
}

window.addEventListener("keydown", (event) => {
  if (event.key in keys) {
    keys[event.key] = true;
    event.preventDefault();
  }
  if (event.key.toLowerCase() === "r") {
    resetGame();
  }
});

window.addEventListener("keyup", (event) => {
  if (event.key in keys) {
    keys[event.key] = false;
    event.preventDefault();
  }
});

tick();
