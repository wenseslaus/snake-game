const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const TICK_MS = 100;

const scoreEl = document.getElementById("score");
const messageEl = document.getElementById("message");

let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = null;
let tickTimer = null;
let score = 0;
let isGameOver = false;

function randomCell() {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  };
}

function cellsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

function placeFood() {
  let candidate;
  do {
    candidate = randomCell();
  } while (snake.some((segment) => cellsEqual(segment, candidate)));

  food = candidate;
}

function resetGame() {
  isGameOver = false;
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  scoreEl.textContent = `Score: ${score}`;
  messageEl.classList.add("hidden");
  placeFood();

  if (tickTimer) {
    clearInterval(tickTimer);
  }

  tickTimer = setInterval(tick, TICK_MS);
  draw();
}

function setGameOver() {
  isGameOver = true;
  messageEl.textContent = "Game Over! Press Enter to restart.";
  messageEl.classList.remove("hidden");
  clearInterval(tickTimer);
}

function tick() {
  if (isGameOver) return;

  // Apply queued direction (prevents reversing into yourself)
  if (Math.abs(direction.x + nextDirection.x) !== 0 || Math.abs(direction.y + nextDirection.y) !== 0) {
    direction = nextDirection;
  }

  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

  // Check collision with walls
  if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
    setGameOver();
    return;
  }

  // Check collision with self
  if (snake.some((segment) => cellsEqual(segment, head))) {
    setGameOver();
    return;
  }

  snake.unshift(head);

  const ateFood = cellsEqual(head, food);
  if (ateFood) {
    score += 1;
    scoreEl.textContent = `Score: ${score}`;
    placeFood();
  } else {
    snake.pop();
  }

  draw();
}

function drawCell(cell, color) {
  ctx.fillStyle = color;
  ctx.fillRect(cell.x * CELL_SIZE, cell.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background grid
  ctx.fillStyle = "#0b0b0b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Food
  drawCell(food, "#f59e0b");

  // Snake
  snake.forEach((segment, index) => {
    const isHead = index === 0;
    drawCell(segment, isHead ? "#22c55e" : "#4ade80");
  });
}

function handleKey(event) {
  if (isGameOver && event.key === "Enter") {
    resetGame();
    return;
  }

  const key = event.key;

  if (key === "ArrowUp" || key === "w" || key === "W") {
    nextDirection = { x: 0, y: -1 };
  } else if (key === "ArrowDown" || key === "s" || key === "S") {
    nextDirection = { x: 0, y: 1 };
  } else if (key === "ArrowLeft" || key === "a" || key === "A") {
    nextDirection = { x: -1, y: 0 };
  } else if (key === "ArrowRight" || key === "d" || key === "D") {
    nextDirection = { x: 1, y: 0 };
  }
}

document.addEventListener("keydown", handleKey);

resetGame();
