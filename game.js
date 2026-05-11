const board = document.getElementById('board');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const scoreXEl = document.getElementById('score-x');
const scoreOEl = document.getElementById('score-o');
const scoreDrawEl = document.getElementById('score-draw');
const confettiCanvas = document.getElementById('confetti');
const ctx = confettiCanvas.getContext('2d');

let cells = Array(9).fill(null);
let currentPlayer = 'X';
let gameOver = false;
let scores = { X: 0, O: 0, draw: 0 };

const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function updateStatus() {
  statusEl.className = 'status';
  if (!gameOver) {
    statusEl.textContent = `${currentPlayer}'s turn`;
    statusEl.classList.add(currentPlayer === 'X' ? 'x-turn' : 'o-turn');
  }
}

function checkWin() {
  for (const combo of WINS) {
    const [a, b, c] = combo;
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a], combo };
    }
  }
  return cells.includes(null) ? null : { winner: 'draw', combo: null };
}

function placeMark(index) {
  if (cells[index] || gameOver) return;

  cells[index] = currentPlayer;
  const cellEl = document.querySelectorAll('.cell')[index];
  cellEl.classList.add('taken');

  const mark = document.createElement('div');
  mark.className = `mark ${currentPlayer === 'X' ? 'x-mark' : 'o-mark'}`;
  cellEl.appendChild(mark);

  addRipple(cellEl);

  const result = checkWin();
  if (result) {
    gameOver = true;
    if (result.winner === 'draw') {
      statusEl.textContent = "It's a draw!";
      statusEl.className = 'status draw';
      board.classList.add('shake');
      setTimeout(() => board.classList.remove('shake'), 500);
      scores.draw++;
      bumpScore(scoreDrawEl);
    } else {
      statusEl.textContent = `${result.winner} wins!`;
      statusEl.className = `status winner-${result.winner.toLowerCase()}`;
      highlightWin(result.combo, result.winner);
      scores[result.winner]++;
      bumpScore(result.winner === 'X' ? scoreXEl : scoreOEl);
      launchConfetti(result.winner);
    }
    updateScoreboard();
    return;
  }

  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  updateStatus();
}

function addRipple(cellEl) {
  const ripple = document.createElement('div');
  ripple.className = 'ripple';
  const size = cellEl.offsetWidth;
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = '0';
  ripple.style.top = '0';
  cellEl.appendChild(ripple);
  setTimeout(() => ripple.remove(), 500);
}

function highlightWin(combo, winner) {
  const cellClass = winner === 'X' ? 'x-cell' : 'o-cell';
  for (const i of combo) {
    const cellEl = document.querySelectorAll('.cell')[i];
    cellEl.classList.add('winning-cell', cellClass);
  }
}

function bumpScore(el) {
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function updateScoreboard() {
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
  scoreDrawEl.textContent = scores.draw;
}

function resetGame() {
  cells = Array(9).fill(null);
  currentPlayer = 'X';
  gameOver = false;

  document.querySelectorAll('.cell').forEach((cell, i) => {
    cell.innerHTML = '';
    cell.className = 'cell';
    cell.style.animationDelay = `${i * 0.04}s`;
    cell.classList.add('cell-reset');
    setTimeout(() => cell.classList.remove('cell-reset'), 300);
  });

  updateStatus();
}

document.querySelectorAll('.cell').forEach(cell => {
  cell.addEventListener('click', () => {
    placeMark(parseInt(cell.dataset.index));
  });
});

resetBtn.addEventListener('click', resetGame);

updateStatus();

// --- Confetti system ---
confettiCanvas.width = window.innerWidth;
confettiCanvas.height = window.innerHeight;
window.addEventListener('resize', () => {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
});

let particles = [];
let animating = false;

function launchConfetti(winner) {
  const colors = winner === 'X'
    ? ['#ff6b6b', '#ff8e8e', '#ffb3b3', '#ff4757', '#ff6348']
    : ['#4ecdc4', '#72e2db', '#a8ede8', '#00b894', '#55efc4'];

  particles = [];
  for (let i = 0; i < 120; i++) {
    particles.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 200,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      opacity: 1,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
    });
  }

  if (!animating) {
    animating = true;
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  particles = particles.filter(p => p.opacity > 0.01);

  for (const p of particles) {
    p.x += p.vx;
    p.vy += 0.12;
    p.y += p.vy;
    p.rotation += p.rotSpeed;

    if (p.y > confettiCanvas.height - 50) {
      p.vy *= -0.4;
      p.opacity -= 0.02;
    }
    if (p.y > confettiCanvas.height) {
      p.opacity -= 0.05;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = p.color;

    if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  if (particles.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    animating = false;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}
