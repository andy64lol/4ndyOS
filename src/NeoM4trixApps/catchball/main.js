const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const pauseBtn = document.getElementById('pauseBtn');
const pausedOverlay = document.getElementById('pausedOverlay');

let score = 0;
let lives = 3;
let paused = false;

const basket = { x: 270, y: 750, width: 60, height: 20, speed: 7, vx: 0 };
const stars = [];
const starSpeed = 3;
const spawnRate = 60;
let frameCount = 0;

const keys = {};

document.addEventListener('keydown', e => { keys[e.key] = true; });
document.addEventListener('keyup', e => { keys[e.key] = false; });

pauseBtn.addEventListener('click', () => {
  paused = !paused;
  pausedOverlay.style.display = paused ? 'block' : 'none';
  pauseBtn.innerText = paused ? 'Resume' : 'Pause';
});

function spawnStar() {
  const size = Math.random() * 20 + 10;
  const x = Math.random() * (canvas.width - size);
  stars.push({ x, y: -size, size });
}

function drawBasket() {
  ctx.fillStyle = '#FFD700';
  ctx.fillRect(basket.x, basket.y, basket.width, basket.height);
}

function drawStars() {
  ctx.fillStyle = '#00FFFF';
  stars.forEach(star => {
    ctx.beginPath();
    ctx.arc(star.x + star.size/2, star.y + star.size/2, star.size/2, 0, Math.PI * 2);
    ctx.fill();
  });
}

function updateStars() {
  for(let i = stars.length - 1; i >= 0; i--) {
    stars[i].y += starSpeed;
    if(stars[i].y + stars[i].size >= basket.y &&
       stars[i].x + stars[i].size > basket.x &&
       stars[i].x < basket.x + basket.width) {
      score++;
      stars.splice(i, 1);
    } else if(stars[i].y > canvas.height) {
      lives--;
      stars.splice(i, 1);
      if(lives <= 0) {
        alert(`Game Over! Final Score: ${score}`);
        document.location.reload();
      }
    }
  }
}

function updateBasket() {
  basket.vx = 0;
  if(keys['ArrowLeft'] || keys['a']) basket.vx = -basket.speed;
  if(keys['ArrowRight'] || keys['d']) basket.vx = basket.speed;
  basket.x += basket.vx;
  basket.x = Math.max(0, Math.min(canvas.width - basket.width, basket.x));
}

function updateScoreboard() {
  document.getElementById('scoreboard').innerText = `Score: ${score} | Lives: ${lives}`;
}

function gameLoop() {
  if(!paused) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    frameCount++;
    if(frameCount % spawnRate === 0) spawnStar();
    updateBasket();
    updateStars();
    drawStars();
    drawBasket();
    updateScoreboard();
  }
  requestAnimationFrame(gameLoop);
}

gameLoop();
