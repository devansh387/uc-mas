/* ============================================================
   UC MAS v2 – JavaScript with rich scroll effects
   ============================================================ */

// ─── NAVBAR ───────────────────────────────────────────────
const navbar = document.getElementById('navbar');
const scrollUp = document.getElementById('scrollUp');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  scrollUp.classList.toggle('show', window.scrollY > 400);
  parallaxHero();
  animateBars();
}, { passive: true });

// ─── HAMBURGER ────────────────────────────────────────────
const burger = document.getElementById('burger');
const navMenu = document.getElementById('navMenu');
burger.addEventListener('click', () => {
  burger.classList.toggle('open');
  navMenu.classList.toggle('open');
});
navMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  burger.classList.remove('open');
  navMenu.classList.remove('open');
}));

// ─── SMOOTH SCROLL ────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ─── PARALLAX ON HERO ─────────────────────────────────────
const heroBg   = document.getElementById('heroBg');
const heroPhoto = document.getElementById('heroPhoto');

function parallaxHero() {
  const sy = window.scrollY;
  if (heroBg)   heroBg.style.transform   = `translateY(${sy * 0.35}px)`;
  if (heroPhoto) heroPhoto.style.transform = `translateY(${sy * 0.12}px)`;
}

// ─── REVEAL ON SCROLL ─────────────────────────────────────
const reveals = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const delay = el.style.getPropertyValue('--delay') || '0s';
      setTimeout(() => el.classList.add('in'), parseFloat(delay) * 1000);
      revealObs.unobserve(el);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

reveals.forEach(el => revealObs.observe(el));

// ─── COUNTER ANIMATION ────────────────────────────────────
function animCount(el, target, suffix = '') {
  let val = 0;
  const step = target / 60;
  const tick = () => {
    val = Math.min(val + step, target);
    el.textContent = Math.floor(val);
    if (val < target) requestAnimationFrame(tick);
    else el.textContent = target;
  };
  requestAnimationFrame(tick);
}

const proofNums = document.querySelectorAll('.proof-num');
const counterObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      proofNums.forEach(el => animCount(el, +el.dataset.target));
      counterObs.disconnect();
    }
  });
}, { threshold: 0.5 });
const heroProof = document.querySelector('.hero-proof');
if (heroProof) counterObs.observe(heroProof);

// ─── CONFIDENCE BARS ──────────────────────────────────────
let barsAnimated = false;
function animateBars() {
  if (barsAnimated) return;
  const bars = document.querySelectorAll('.cbar-fill');
  if (!bars.length) return;
  const rect = bars[0].getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.85) {
    bars.forEach(b => b.classList.add('filled'));
    barsAnimated = true;
  }
}

// ─── MATH GAME ────────────────────────────────────────────
let gameAns = 0, gameScore = 0, gameStreak = 0, gameLevel = 1;
let gameTick = null, gameTimeLeft = 10, gameActive = false;
const OPS = ['+', '-', '×'];

function gameSt() {
  gameScore = gameStreak = 0; gameLevel = 1; gameActive = true;
  updateGameUI();
  document.getElementById('gStartBtn').style.display = 'none';
  document.getElementById('gCheckBtn').style.display = 'flex';
  document.getElementById('gInput').focus();
  gameGen();
}

function gameGen() {
  const diff = Math.min(gameLevel, 5);
  const maxN = diff <= 2 ? 20 : diff <= 3 ? 50 : diff <= 4 ? 100 : 200;
  const op = OPS[Math.floor(Math.random() * Math.min(2 + Math.floor(gameLevel / 2), 3))];
  let a = Math.floor(Math.random() * maxN) + 1;
  let b = Math.floor(Math.random() * maxN) + 1;
  if (op === '-' && b > a) [a, b] = [b, a];
  if (op === '×') {
    const m = diff <= 2 ? 5 : diff <= 3 ? 9 : 12;
    a = Math.floor(Math.random() * m) + 1;
    b = Math.floor(Math.random() * m) + 1;
  }
  document.getElementById('gNum1').textContent = a;
  document.getElementById('gOp').textContent = op;
  document.getElementById('gNum2').textContent = b;
  gameAns = op === '+' ? a + b : op === '-' ? a - b : a * b;
  document.getElementById('gInput').value = '';
  document.getElementById('gFeedback').textContent = '';
  document.getElementById('gFeedback').className = 'game-feedback';
  gameTimer();
}

function gameTimer() {
  clearInterval(gameTick);
  gameTimeLeft = Math.max(4, 10 - gameLevel);
  let elapsed = 0;
  const fill = document.getElementById('gTimerFill');
  const txt = document.getElementById('gTimerTxt');
  fill.style.width = '100%';

  setTimeout(() => {
    gameTick = setInterval(() => {
      elapsed += 0.1;
      fill.style.width = Math.max(0, 100 - (elapsed / gameTimeLeft) * 100) + '%';
      txt.textContent = `${Math.ceil(gameTimeLeft - elapsed)}s left`;
      if (elapsed >= gameTimeLeft) {
        clearInterval(gameTick);
        txt.textContent = "⏰ Time's up!";
        setFeedback(false, true);
        gameStreak = 0;
        updateGameUI();
        setTimeout(gameGen, 1400);
      }
    }, 100);
  }, 50);
}

function gameCheck() {
  if (!gameActive) return;
  clearInterval(gameTick);
  const ans = parseInt(document.getElementById('gInput').value);
  const ok = ans === gameAns;
  setFeedback(ok);
  if (ok) { gameScore += gameLevel * 10; gameStreak++; if (gameStreak % 3 === 0) gameLevel = Math.min(gameLevel + 1, 8); }
  else { gameStreak = 0; }
  updateGameUI();
  setTimeout(gameGen, 1200);
}

function setFeedback(ok, timeout = false) {
  const el = document.getElementById('gFeedback');
  if (timeout) { el.textContent = `⏰ Answer was ${gameAns}`; el.className = 'game-feedback wrong'; }
  else if (ok) {
    const msgs = ['🎉 Brilliant!', '⚡ Fast!', '🔥 On fire!', '✨ Perfect!', '🚀 Amazing!'];
    el.textContent = msgs[Math.floor(Math.random() * msgs.length)];
    el.className = 'game-feedback correct';
  } else {
    el.textContent = `❌ Answer was ${gameAns}`;
    el.className = 'game-feedback wrong';
  }
}

function updateGameUI() {
  document.getElementById('gScore').textContent  = gameScore;
  document.getElementById('gLevel').textContent  = gameLevel;
  document.getElementById('gStreak').textContent = gameStreak;
}

document.getElementById('gInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter' && gameActive) gameCheck();
});

// ─── VIDEO MODAL ──────────────────────────────────────────
function openModal() {
  document.getElementById('vModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('vModal').classList.remove('open');
  document.body.style.overflow = '';
}
document.getElementById('vModal')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ─── METHOD STEP HOVER SKEW ───────────────────────────────
document.querySelectorAll('.method-step').forEach(step => {
  step.addEventListener('mousemove', e => {
    const r = step.getBoundingClientRect();
    const y = e.clientY - r.top;
    const pct = (y / r.height - 0.5) * 2;
    step.style.transform = `translateX(${step.classList.contains('reverse') ? -8 : 8}px) rotateX(${pct * -2}deg)`;
    step.style.transformOrigin = 'center center';
  });
  step.addEventListener('mouseleave', () => {
    step.style.transform = '';
  });
});

// ─── COURSE CARD 3D ───────────────────────────────────────
document.querySelectorAll('.course-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const isFeatured = card.classList.contains('course-featured');
    card.style.transform =
      `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 6}deg) translateY(${isFeatured ? -18 : -10}px)`;
  });
  card.addEventListener('mouseleave', () => {
    const isFeatured = card.classList.contains('course-featured');
    card.style.transform = isFeatured ? 'translateY(-8px)' : '';
    card.style.transition = 'transform 0.5s var(--ease-spring)';
    setTimeout(() => card.style.transition = '', 500);
  });
});

// ─── BENTO TILT ───────────────────────────────────────────
document.querySelectorAll('.bento-card:not(.bento-dark)').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const x  = (e.clientX - r.left) / r.width  - 0.5;
    const y  = (e.clientY - r.top)  / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// ─── STORY CARD LIFT ──────────────────────────────────────
document.querySelectorAll('.story-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.transform = 'translateY(-8px) scale(1.01)';
    card.style.zIndex = '10';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.zIndex = '';
  });
});

// ─── SCROLL-DRIVEN SECTION TINT ───────────────────────────
const sections = [...document.querySelectorAll('section')];
const bgColors = {
  'home':     'rgba(255,250,250,1)',
  'features': 'rgba(250,250,250,1)',
  'method':   'rgba(30,0,0,1)',
  'demo':     'rgba(244,244,245,1)',
  'courses':  'rgba(255,255,255,1)',
  'stories':  'rgba(244,244,245,1)',
  'join':     'rgba(255,253,230,1)',
};

// ─── MARQUEE PAUSE ON HOVER ───────────────────────────────
// Already handled by CSS :hover

console.log('🧠 UC MAS v2 loaded — human-feel edition');
