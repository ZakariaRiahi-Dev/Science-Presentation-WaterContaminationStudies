// ── Custom cursor ──
const cursor = document.getElementById('cursor');
if (cursor) {
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
  });
}

// ── Ripple on click ──
document.addEventListener('click', e => {
  const r = document.createElement('div');
  r.className = 'ripple';
  const size = 120;
  r.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - size/2}px;top:${e.clientY - size/2}px`;
  document.body.appendChild(r);
  setTimeout(() => r.remove(), 800);
});

// ── Falling drops ──
const dc = document.getElementById('dropsContainer');
function makeDrop() {
  if (!dc) return;
  const d = document.createElement('div');
  d.className = 'drop';
  const x = Math.random() * 100;
  const dur = 2.5 + Math.random() * 4;
  const delay = Math.random() * 6;
  const size = 3 + Math.random() * 4;
  d.style.cssText = `left:${x}%;width:${size}px;height:${size * 3}px;animation-duration:${dur}s;animation-delay:${delay}s`;
  dc.appendChild(d);
  setTimeout(() => d.remove(), (dur + delay) * 1000);
}
setInterval(makeDrop, 280);
for (let i = 0; i < 20; i++) makeDrop();

// ── Nav toggle ──
function toggleNav() {
  document.getElementById('navLinks').classList.toggle('open');
}
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => {
  document.getElementById('navLinks').classList.remove('open');
}));

// ── Scroll reveal ──
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// ── Fact popup ──
function showFact(title, text) {
  document.getElementById('factTitle').textContent = '💧 ' + title;
  document.getElementById('factText').textContent = text;
  document.getElementById('factPopup').classList.add('active');
  document.getElementById('factOverlay').classList.add('active');
}
function closeFact() {
  document.getElementById('factPopup').classList.remove('active');
  document.getElementById('factOverlay').classList.remove('active');
}

// ── Water usage counter ──
function updateCounter(val) {
  const num = document.getElementById('counterNum');
  if (!num) return;
  const wasted = Math.max(0, parseInt(val) - 50);
  num.textContent = wasted;
  num.style.color = wasted > 100 ? '#ff7755' : wasted > 0 ? '#ffcc44' : '#00d4ff';
}
const slider = document.getElementById('usageSlider');
if (slider) updateCounter(slider.value);

// ── Animate counter on scroll ──
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      let count = 0, target = 100;
      const n = document.getElementById('counterNum');
      const t = setInterval(() => {
        count += 5; n.textContent = Math.min(count, target);
        if (count >= target) clearInterval(t);
      }, 30);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });
const cb = document.querySelector('.counter-box');
if (cb) counterObs.observe(cb);

// ── QUIZ ──
const questions = [
  {
    q: "How much water was each Cape Town resident limited to per day during the 2018 crisis?",
    opts: ["100 litres", "50 litres", "25 litres", "200 litres"],
    answer: 1,
    exp: "Correct! 50 litres per day per person was the strict limit. That's about 2 short showers, so every drop had to count."
  },
  {
    q: "What percentage of Cape Town's treated water is lost through leaking pipes?",
    opts: ["5%", "15%", "30%", "50%"],
    answer: 2,
    exp: "Exactly! About 30% — that's billions of litres every year wasted before it even reaches homes."
  },
  {
    q: "Which technology removes salt from seawater to make it drinkable?",
    opts: ["Filtration", "Desalination", "Pasteurisation", "Chlorination"],
    answer: 1,
    exp: "Desalination is correct! It's expensive but Israel uses it for 70% of their drinking water."
  },
  {
    q: "What do alien invasive plants like pine trees do to Cape Town's water supply?",
    opts: ["They clean it", "They have no effect", "They drink huge amounts from rivers", "They make rivers flow faster"],
    answer: 2,
    exp: "Right! Invasive plants are water thieves — removing them can return millions of litres to the water supply naturally."
  },
  {
    q: "Which indigenous philosophy teaches that our wellbeing is connected to nature's health?",
    opts: ["Ubuntu", "Umoja", "Harambee", "Sawubona"],
    answer: 0,
    exp: "Ubuntu — 'I am because we are' — teaches interconnectedness between people and the environment. Wise words!"
  }
];

let qIndex = 0, score = 0, answered = false;

function startQuizSection() {
  const qs = document.getElementById('quizSection');
  qs.scrollIntoView({ behavior: 'smooth', block: 'center' });
  renderQuestion();
}

function renderQuestion() {
  const area = document.getElementById('quizArea');
  if (!area) return;
  if (qIndex >= questions.length) {
    area.innerHTML = `
      <div class="quiz-score">${score} / ${questions.length}</div>
      <div class="quiz-q">${score === questions.length ? '🏆 Perfect Score! You\'re a water expert!' : score >= 3 ? '💧 Great job! You know your water facts.' : '🌊 Keep learning — every fact helps save water!'}</div>
      <button class="quiz-next" style="display:inline-block" onclick="qIndex=0;score=0;renderQuestion()">Play Again ↺</button>
    `;
    return;
  }
  const q = questions[qIndex];
  answered = false;
  area.innerHTML = `
    <div style="font-size:0.78rem;color:var(--muted);margin-bottom:0.8rem;letter-spacing:0.08em">Question ${qIndex+1} of ${questions.length}</div>
    <div class="quiz-q">${q.q}</div>
    <div class="quiz-opts">${q.opts.map((o,i) => `<button class="quiz-btn" onclick="answerQ(${i})">${o}</button>`).join('')}</div>
    <div class="quiz-result" id="qResult"></div>
    <button class="quiz-next" id="qNext" onclick="qIndex++;renderQuestion()">Next question →</button>
  `;
}

function answerQ(i) {
  if (answered) return;
  answered = true;
  const q = questions[qIndex];
  const btns = document.querySelectorAll('.quiz-btn');
  const res = document.getElementById('qResult');
  const next = document.getElementById('qNext');
  btns.forEach((b, idx) => {
    b.disabled = true;
    if (idx === q.answer) b.classList.add('correct');
    else if (idx === i && i !== q.answer) b.classList.add('wrong');
  });
  if (i === q.answer) { score++; res.textContent = '✅ ' + q.exp; res.style.color = '#7affc4'; }
  else { res.textContent = '❌ ' + q.exp; res.style.color = '#ff9999'; }
  if (next) next.style.display = 'inline-block';
}

// init quiz
renderQuestion();