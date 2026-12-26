// Get the canvas and its drawing context
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Set the size of each grid cell
const grid = 20;

// Used to control the game speed
let count = 0;

// Snake starts as an array with one segment (the head)
let snake = [{x: 160, y: 160}];

// Snake's movement direction (starts moving right)
let dx = grid;
let dy = 0;

// Food position
let food = {x: 320, y: 320};

// Game over flag
let gameOver = false;

// Add an array of obstacles (example positions)
let obstacles = [
  {x: 100, y: 100},
  {x: 200, y: 200},
  {x: 300, y: 100}
];

let score = 0;
let level = 1;
let speed = 16; // Lower is faster, initial speed

// Returns a random integer between min (inclusive) and max (exclusive)
function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min) + min);
}

// Places the food at a random position on the grid
function resetFood() {
  food.x = getRandomInt(0, canvas.width / grid) * grid;
  food.y = getRandomInt(0, canvas.height / grid) * grid;
}

// --- SAFE AUTO-DIRECTION TOWARD FOOD (avoids obstacles) ---
function isObstacle(x, y) {
  return obstacles.some(obs => obs.x === x && obs.y === y);
}

function autoDirection() {
  const head = snake[0];
  // Try horizontal move first if not blocked
  if (head.x < food.x && dx === 0 && !isObstacle(head.x + grid, head.y)) {
    dx = grid; dy = 0;
  } else if (head.x > food.x && dx === 0 && !isObstacle(head.x - grid, head.y)) {
    dx = -grid; dy = 0;
  } else if (head.y < food.y && dy === 0 && !isObstacle(head.x, head.y + grid)) {
    dx = 0; dy = grid;
  } else if (head.y > food.y && dy === 0 && !isObstacle(head.x, head.y - grid)) {
    dx = 0; dy = -grid;
  }
}
// -----------------------------------------------------------

// Add a function to add a new obstacle at a random position
function addObstacle() {
  let valid = false;
  let newObs;
  while (!valid) { b,umyhnbfdsca 
    newObs = {
      x: getRandomInt(0, canvas.width / grid) * grid,
      y: getRandomInt(0, canvas.height / grid) * grid
    };
    // Avoid placing on snake, food, or existing obstacles
    const onSnake = snake.some(seg => seg.x === newObs.x && seg.y === newObs.y);
    const onFood = (food.x === newObs.x && food.y === newObs.y);
    const onObstacle = obstacles.some(obs => obs.x === newObs.x && obs.y === newObs.y);
    valid = !onSnake && !onFood && !onObstacle;
  }
  obstacles.push(newObs);
}

// Get references to score and level elements
const scoreElem = document.getElementById('score');
const levelElem = document.getElementById('level');

const eatSound = document.getElementById('eat-sound');
const levelupSound = document.getElementById('levelup-sound');
const gameoverSound = document.getElementById('gameover-sound');

// Main game loop
function gameLoop() {
  if (gameOver) return;

  requestAnimationFrame(gameLoop);

  if (++count < speed) return; // Use speed variable
  count = 0;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw obstacles
  ctx.fillStyle = 'gray';
  obstacles.forEach(obstacle => {
    ctx.fillRect(obstacle.x, obstacle.y, grid-2, grid-2);
  });

  // Call auto-direction (comment out for manual play)
  // autoDirection();  

  // Calculate new head position
  const head = {x: snake[0].x + dx, y: snake[0].y + dy};
  snake.unshift(head);

  // Wall wrapping logic
  if (head.x < 0) {
    head.x = canvas.width - grid;
  } else if (head.x >= canvas.width) {
    head.x = 0;
  }
  if (head.y < 0) {
    head.y = canvas.height - grid;
  } else if (head.y >= canvas.height) {
    head.y = 0;
  }

  // Check collision with obstacles
  for (let obs of obstacles) {
    if (head.x === obs.x && head.y === obs.y) {
      gameOver = true;
      gameoverSound.currentTime = 0;
      gameoverSound.play();
      setTimeout(() => {
        alert('Game Over! You hit an obstacle. Your score: ' + score + '. Level: ' + level + '. Press OK to restart.');
        document.location.reload();
      }, 1000);
      return;
    }
  }

  // Check if snake eats the food
  if (head.x === food.x && head.y === food.y) {
    resetFood();
    score++;
    eatSound.currentTime = 0; // rewind to start
    eatSound.play();

    // Level up every 5 points, up to level 5
    if (score % 5 === 0 && level < 5) {
      level++;
      if (speed > 1) speed--;
      addObstacle();
      levelupSound.currentTime = 0;
      levelupSound.play();
    }

    // End game at level 5, score 25
    if (level === 5 && score === 25) {
      gameOver = true;
      gameoverSound.currentTime = 0;
      gameoverSound.play();
      setTimeout(() => {
        alert('Game Over! Your score: ' + score + '. Level: ' + level + '. Press OK to restart.');
        document.location.reload();
      }, 10000); // 2 second delay for win
      return;
    }
    // Do NOT remove the tail, so the snake grows
  } else {
    snake.pop();
  }

  // Draw the food
  ctx.fillStyle = 'red';
  ctx.fillRect(food.x, food.y, grid-2, grid-2);

  // Draw the snake and check self-collision
  ctx.fillStyle = 'lime';
  snake.forEach((segment, i) => {
    ctx.fillRect(segment.x, segment.y, grid-2, grid-2);

    // Check if the snake collides with itself
    if (i !== 0 && segment.x === head.x && segment.y === head.y) {
      gameOver = true;
      gameoverSound.currentTime = 0;
      gameoverSound.play();
      setTimeout(() => {
        alert('Game Over! Your score: ' + score + '. Level: ' + level + '. Press OK to restart.');
        document.location.reload();
      }, 1000);
      return;
    }
  });

  // Update the score and level in the headline
  scoreElem.textContent = score;
  levelElem.textContent = level;
}

function setDirection(dir) {
  if (dir === 'left' && dx === 0) {
    dx = -grid; dy = 0;
  } else if (dir === 'up' && dy === 0) {
    dx = 0; dy = -grid;
  } else if (dir === 'right' && dx === 0) {
    dx = grid; dy = 0;
  } else if (dir === 'down' && dy === 0) {
    dx = 0; dy = grid;
  }
}

// Listen for arrow key presses to change direction
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' && dx === 0) {
    dx = -grid; dy = 0;
  } else if (e.key === 'ArrowUp' && dy === 0) {
    dx = 0; dy = -grid;
  } else if (e.key === 'ArrowRight' && dx === 0) {
    dx = grid; dy = 0;
  } else if (e.key === 'ArrowDown' && dy === 0) {
    dx = 0; dy = grid;
  }
});

// Start the game loop
requestAnimationFrame(gameLoop);
