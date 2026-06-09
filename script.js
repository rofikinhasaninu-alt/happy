// ==================== Config ====================
const CONFIG = {
  countdown:        3,
  fireworkInterval: 800,
  messageInterval:  1500,
  particleCount:    60,
  particleColors: ['#ff007f','#00f0ff','#00ff66','#ffea00','#ff00aa'],
  messages: [
    "Happy Birthday, K'na🎉",
    "K'naaaaaaaaaaaaaaaaaaaaaaa! ",
    "lg game oy klang pg k'naaaa 🎮",
    "k'naaaaaaaa🐈😒",
    "happy k'na😏😏😏",
    "moh kab muy smer, k'naaa😎",
    "kakkkk k'naaa😎",
  ],
};

// ==================== DOM References ====================
const $ = id => document.getElementById(id);
const dom = {
  startBtn:  $('start-btn'),
  countdown: $('countdown'),
  welcome:   $('welcome-screen'),
  main:      $('main-content'),
  canvas:    $('fireworksCanvas'),
  messages:  $('message-container'),
};
const ctx = dom.canvas.getContext('2d');

// ==================== Canvas Resize ====================
function resizeCanvas() {
  dom.canvas.width  = window.innerWidth;
  dom.canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ==================== UI Helpers ====================
const show     = el => el.classList.remove('hidden');
const hide     = el => el.classList.add('hidden');
const rand     = (min, max) => Math.random() * (max - min) + min;
const randItem = arr => arr[Math.floor(Math.random() * arr.length)];

// ==================== Countdown ====================
function startCountdown(from, onDone) {
  dom.countdown.textContent = from;
  show(dom.countdown);

  let count = from;
  const timer = setInterval(() => {
    count--;
    if (count > 0) {
      dom.countdown.textContent = count;
    } else {
      clearInterval(timer);
      onDone();
    }
  }, 1000);
}

// ==================== App Start ====================
function startApp() {
  hide(dom.welcome);
  show(dom.main);
  startFireworks();
  startMessages();
}

dom.startBtn.addEventListener('click', () => {
  hide(dom.startBtn);
  startCountdown(CONFIG.countdown, startApp);
});

// ==================== Particle Class ====================
class Particle {
  constructor(x, y, color) {
    this.x     = x;
    this.y     = y;
    this.color = color;
    this.alpha = 1;
    this.decay = rand(0.015, 0.03);

    const angle = Math.random() * Math.PI * 2;
    const speed = rand(2, 7);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update() {
    this.vy    += 0.04;
    this.x     += this.vx;
    this.y     += this.vy;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle   = this.color;
    ctx.shadowBlur  = 8;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  isDead() { return this.alpha <= 0; }
}

// ==================== Fireworks ====================
let particles = [];

function spawnFirework(x, y) {
  const color = randItem(CONFIG.particleColors);
  for (let i = 0; i < CONFIG.particleCount; i++) {
    particles.push(new Particle(x, y, color));
  }
}

function renderLoop() {
  requestAnimationFrame(renderLoop);

  ctx.fillStyle = 'rgba(13,13,13,0.15)';
  ctx.fillRect(0, 0, dom.canvas.width, dom.canvas.height);

  particles = particles.filter(p => {
    p.update();
    p.draw();
    return !p.isDead();
  });
}

function startFireworks() {
  renderLoop();
  setInterval(() => {
    spawnFirework(
      rand(0, dom.canvas.width),
      rand(dom.canvas.height * 0.1, dom.canvas.height * 0.7)
    );
  }, CONFIG.fireworkInterval);

  dom.canvas.addEventListener('click', e => {
    spawnFirework(e.clientX, e.clientY);
  });
}

// ==================== Floating Messages ====================
function spawnMessage() {
  const el = document.createElement('div');
  const duration = rand(6, 10);

  el.className   = 'floating-msg';
  el.textContent = randItem(CONFIG.messages);
  el.style.left  = rand(5, 80) + '%';
  el.style.setProperty('--duration', duration + 's');

  dom.messages.appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}

function startMessages() {
  spawnMessage();
  setInterval(spawnMessage, CONFIG.messageInterval);
}