"use strict";

const $ = id => document.getElementById(id);
const cv = $("gameCanvas"), ctx = cv.getContext("2d");
const COLORS = ["#e5483b", "#f08a24", "#f2c230", "#4fa85a", "#3f7fd1"];
const gap = () => (window.innerWidth < 600 ? 64 : 30); // room for a thumb under the paddle on phones
const pad = (n, l = 6) => String(n).padStart(l, "0");

const G = { state: "ready", score: 0, lives: 3, level: 1, combo: 1, sound: true, w: 0, h: 0, last: 0 };
let paddle = { x: 0, y: 0, w: 100, h: 10, speed: 8 };
let ball = { x: 0, y: 0, dx: 0, dy: 0, r: 5, sp: 5, stuck: true };
let bricks = [], pups = [], parts = [];
let board = [];
try { board = JSON.parse(localStorage.getItem("orbitBoard") || "[]"); } catch (e) {}

/* ---------- audio (square wave = retro) ---------- */
let ac = null;
function beep(f, d = 0.07) {
  if (!G.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "square"; o.frequency.value = f;
    g.gain.setValueAtTime(0.04, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + d);
  } catch (e) {}
}

/* ---------- screens and HUD ---------- */
const screens = ["start", "pause", "level", "over"];
function show(name) {
  screens.forEach(s => $(s + "-screen").classList.toggle("hidden", s !== name));
}
function status(t) { $("status").textContent = t; }
function ui() {
  $("score").textContent = pad(G.score);
  $("high-score").textContent = pad(Math.max(G.score, board[0] ? board[0].s : 0));
  $("level").textContent = pad(G.level, 2);
  $("lives").textContent = pad(G.lives, 2);
}
function renderBoard() {
  let html = "";
  for (let i = 0; i < 5; i++) {
    const e = board[i];
    html += `<li><span>${i + 1}.</span><span>${e ? e.n : "---"}</span><span>${e ? pad(e.s) : "------"}</span></li>`;
  }
  document.querySelectorAll(".board").forEach(b => (b.innerHTML = html));
}

/* ---------- setup ---------- */
function paddleReset() {
  paddle.w = Math.min(100, G.w * 0.28);
  paddle.x = (G.w - paddle.w) / 2;
  paddle.y = G.h - gap();
}
function buildBricks() {
  bricks = []; pups = [];
  const rows = Math.min(5 + ((G.level - 1) >> 1), 7), cols = 10, gap = 6;
  const side = G.w * 0.05, bw = (G.w - side * 2 - gap * (cols - 1)) / cols;
  const bh = Math.max(10, Math.min(18, G.h * 0.035)), y0 = G.h * 0.12;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      bricks.push({ x: side + c * (bw + gap), y: y0 + r * (bh + gap), w: bw, h: bh,
        c: COLORS[r % COLORS.length], hp: G.level >= 3 && r < 2 ? 2 : 1 });
}
function serve() {
  ball.sp = 5 + (G.level - 1) * 0.35;
  ball.stuck = true; ball.dx = ball.dy = 0;
  ball.x = paddle.x + paddle.w / 2; ball.y = paddle.y - ball.r - 1;
  G.combo = 1; G.state = "serve";
  status("PRESS SPACE OR TAP TO LAUNCH");
}
function launch() {
  if (G.state !== "serve") return;
  ball.stuck = false;
  ball.dx = ball.sp * 0.5 * (Math.random() < 0.5 ? -1 : 1);
  ball.dy = -Math.sqrt(ball.sp * ball.sp - ball.dx * ball.dx);
  G.state = "play"; status("IN PLAY"); beep(440);
}
function resize() {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  cv.width = r.width * d; cv.height = r.height * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  G.w = r.width; G.h = r.height;
  paddle.y = G.h - gap();
  paddle.x = Math.max(0, Math.min(paddle.x, G.w - paddle.w));
  if (G.state === "ready") { paddleReset(); buildBricks(); serve(); G.state = "ready"; status("READY"); }
}
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 200));
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });

/* ---------- game flow ---------- */
function startGame() {
  G.score = 0; G.lives = 3; G.level = 1;
  paddleReset(); buildBricks(); serve(); ui(); show(null);
  $("pause-button").disabled = $("restart-control").disabled = false;
}
function nextLevel() {
  G.level++; paddleReset(); buildBricks(); serve(); ui(); show(null);
}
function pause() {
  if (G.state !== "play") return;
  G.state = "paused"; show("pause"); status("PAUSED");
  $("pause-button").textContent = "RESUME";
}
function resume() {
  if (G.state !== "paused") return;
  G.state = "play"; show(null); status("IN PLAY");
  $("pause-button").textContent = "PAUSE";
}
function loseLife() {
  G.lives--; ui(); beep(150, 0.25);
  if (G.lives <= 0) return endGame();
  paddleReset(); serve();
}
function endGame() {
  G.state = "over";
  $("pause-button").disabled = $("restart-control").disabled = true;
  $("final-score").textContent = pad(G.score);
  const qualifies = G.score > 0 && (board.length < 5 || G.score > board[board.length - 1].s);
  $("entry").classList.toggle("on", qualifies);
  if (qualifies) $("initials").value = "";
  renderBoard(); ui(); show("over"); status("GAME OVER");
}
function saveScore() {
  const n = ($("initials").value.toUpperCase().replace(/[^A-Z0-9]/g, "") || "AAA").padEnd(3, "-").slice(0, 3);
  board.push({ n, s: G.score });
  board.sort((a, b) => b.s - a.s);
  board = board.slice(0, 5);
  try { localStorage.setItem("orbitBoard", JSON.stringify(board)); } catch (e) {}
  $("entry").classList.remove("on");
  renderBoard(); ui();
}

/* ---------- update ---------- */
function burst(x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = Math.random() * 3 + 1;
    parts.push({ x, y, dx: Math.cos(a) * s, dy: Math.sin(a) * s, life: 1, color });
  }
}
function update(dt) {
  const k = dt / 16.667;

  if (keys.ArrowLeft || keys.a) paddle.x -= paddle.speed * k;
  if (keys.ArrowRight || keys.d) paddle.x += paddle.speed * k;
  paddle.x = Math.max(0, Math.min(paddle.x, G.w - paddle.w));

  if (ball.stuck) {
    ball.x = paddle.x + paddle.w / 2; ball.y = paddle.y - ball.r - 1;
    return;
  }

  ball.x += ball.dx * k; ball.y += ball.dy * k;
  if (ball.x - ball.r < 0) { ball.x = ball.r; ball.dx = Math.abs(ball.dx); beep(300); }
  if (ball.x + ball.r > G.w) { ball.x = G.w - ball.r; ball.dx = -Math.abs(ball.dx); beep(300); }
  if (ball.y - ball.r < 0) { ball.y = ball.r; ball.dy = Math.abs(ball.dy); beep(340); }
  if (ball.y - ball.r > G.h) return loseLife();

  // paddle
  if (ball.dy > 0 && ball.y + ball.r >= paddle.y && ball.y - ball.r <= paddle.y + paddle.h &&
      ball.x >= paddle.x && ball.x <= paddle.x + paddle.w) {
    const hit = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
    const ang = hit * (Math.PI / 3);
    ball.sp = Math.min(ball.sp + 0.04, 9);
    ball.dx = ball.sp * Math.sin(ang);
    ball.dy = -Math.abs(ball.sp * Math.cos(ang));
    ball.y = paddle.y - ball.r;
    G.combo = 1; beep(500, 0.05);
  }

  // bricks
  for (const b of bricks) {
    if (b.hp <= 0) continue;
    if (!(ball.x + ball.r > b.x && ball.x - ball.r < b.x + b.w &&
          ball.y + ball.r > b.y && ball.y - ball.r < b.y + b.h)) continue;
    const m = Math.min(ball.x + ball.r - b.x, b.x + b.w - (ball.x - ball.r),
                       ball.y + ball.r - b.y, b.y + b.h - (ball.y - ball.r));
    if (m === ball.x + ball.r - b.x || m === b.x + b.w - (ball.x - ball.r)) ball.dx *= -1;
    else ball.dy *= -1;
    b.hp--;
    if (b.hp <= 0) {
      G.score += 10 * G.combo;
      if (G.combo < 4) G.combo++;
      burst(b.x + b.w / 2, b.y + b.h / 2, b.c, 8);
      if (Math.random() < 0.12)
        pups.push({ x: b.x + b.w / 2, y: b.y, type: Math.random() < 0.8 ? "W" : "+" });
    } else G.score += 5;
    status(G.combo > 1 ? "COMBO x" + (G.combo - 1 || 1) : "IN PLAY");
    ui(); beep(600 + G.combo * 40, 0.05);
    break;
  }
  if (bricks.every(b => b.hp <= 0)) {
    G.state = "levelclear"; show("level"); status("LEVEL CLEAR");
  }

  // power-ups
  pups.forEach(p => {
    p.y += 2 * k;
    if (p.y + 8 >= paddle.y && p.y - 8 <= paddle.y + paddle.h &&
        p.x >= paddle.x && p.x <= paddle.x + paddle.w) {
      if (p.type === "W") { paddle.w = Math.min(paddle.w + 30, G.w * 0.4); paddle.x = Math.min(paddle.x, G.w - paddle.w); }
      else G.lives = Math.min(G.lives + 1, 9);
      p.done = true; ui(); beep(800, 0.1);
    }
    if (p.y > G.h) p.done = true;
  });
  pups = pups.filter(p => !p.done);
}

/* ---------- draw (flat, no glow) ---------- */
function draw() {
  if (!G.w) return;
  ctx.fillStyle = "#0e0e12";
  ctx.fillRect(0, 0, G.w, G.h);

  bricks.forEach(b => {
    if (b.hp <= 0) return;
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fillRect(b.x, b.y + b.h - 3, b.w, 3);
    if (b.hp === 2) {
      ctx.strokeStyle = "#f1ece2"; ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
    }
  });

  pups.forEach(p => {
    ctx.fillStyle = p.type === "W" ? "#f2c230" : "#4fa85a";
    ctx.fillRect(p.x - 9, p.y - 8, 18, 16);
    ctx.fillStyle = "#000"; ctx.font = "bold 12px monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(p.type, p.x, p.y + 1);
  });

  parts.forEach(p => {
    ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
  });
  ctx.globalAlpha = 1;

  ctx.fillStyle = "#f1ece2";
  ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
  ctx.fillStyle = "#f2c230";
  ctx.fillRect(ball.x - ball.r, ball.y - ball.r, ball.r * 2, ball.r * 2);
}

function loop(t) {
  const dt = Math.min(t - G.last, 50); G.last = t;
  if (G.state === "play" || G.state === "serve") update(dt);
  parts.forEach(p => { p.x += p.dx * dt / 16.667; p.y += p.dy * dt / 16.667; p.life -= 0.03 * dt / 16.667; });
  parts = parts.filter(p => p.life > 0);
  draw();
  requestAnimationFrame(loop);
}

/* ---------- input ---------- */
const keys = {};
window.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") { if (e.key === "Enter") saveScore(); return; }
  if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  keys[e.key] = true;
  if (e.code === "Space") {
    if (G.state === "serve") launch();
    else if (G.state === "play") pause();
    else if (G.state === "paused") resume();
  }
  if (e.key === "Escape" || e.key === "p") {
    if (G.state === "play") pause(); else if (G.state === "paused") resume();
  }
});
window.addEventListener("keyup", e => (keys[e.key] = false));

function pointerMove(e) {
  if (G.state !== "play" && G.state !== "serve") return;
  const r = cv.getBoundingClientRect();
  paddle.x = Math.max(0, Math.min(e.clientX - r.left - paddle.w / 2, G.w - paddle.w));
}
cv.addEventListener("pointermove", pointerMove);
cv.addEventListener("pointerdown", e => { pointerMove(e); launch(); });

$("start-button").onclick = startGame;
$("restart-button").onclick = startGame;
$("restart-control").onclick = startGame;
$("next-button").onclick = nextLevel;
$("resume-button").onclick = resume;
$("save-button").onclick = saveScore;
$("pause-button").onclick = () => (G.state === "play" ? pause() : resume());
$("sound-button").onclick = () => {
  G.sound = !G.sound;
  $("sound-button").textContent = "SOUND: " + (G.sound ? "ON" : "OFF");
};

/* ---------- boot ---------- */
resize(); renderBoard(); ui();
requestAnimationFrame(loop);