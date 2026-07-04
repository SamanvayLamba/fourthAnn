/* ============================================================
   Happy 4th Anniversary — interactive gift site
   Customize the two things below and you're done:
     1) TOGETHER_SINCE  – the date you became "us"
     2) REASONS         – your own reasons + emojis
   ============================================================ */

// 1) Change this to your real anniversary/first date (YYYY, MM-1, DD)
const TOGETHER_SINCE = new Date(2022, 6, 4); // e.g. July 4, 2022 (month is 0-indexed)

// 2) Your own reasons. front = emoji, back = the reason.
const REASONS = [
  { front: "😍", back: "Shreya, your smile still makes my whole day better." },
  { front: "🍝", back: "You share your pasta with me (most of the time)." },
  { front: "🤗", back: "Your hugs feel like coming home." },
  { front: "😂", back: "You laugh at my terrible jokes anyway." },
  { front: "🌙", back: "Late-night talks with you never get old." },
  { front: "🍨", back: "Ice-cream runs at midnight? Always yes." },
  { front: "💪", back: "You make me want to be a better Samanvay." },
  { front: "🎯", back: "You're my favorite adventure and my calm." },
];

/* ---------------- Tabs ---------------- */
const tabBtns = document.querySelectorAll(".tab-btn");
const panels = document.querySelectorAll(".tab-panel");

function showTab(name) {
  tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  panels.forEach((p) => p.classList.toggle("active", p.id === name));
  document.dispatchEvent(new CustomEvent("tabshown", { detail: name }));
}
tabBtns.forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach((el) =>
  el.addEventListener("click", () => showTab(el.dataset.goto))
);

/* ---------------- Floating hearts ---------------- */
(function makeHearts() {
  const box = document.getElementById("hearts");
  const emojis = ["💖", "💕", "💗", "💓", "🩷", "✨"];
  for (let i = 0; i < 18; i++) {
    const s = document.createElement("span");
    s.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 14 + Math.random() * 22 + "px";
    s.style.animationDuration = 8 + Math.random() * 12 + "s";
    s.style.animationDelay = Math.random() * 12 + "s";
    box.appendChild(s);
  }
})();

/* ---------------- Day counter ---------------- */
(function dayCount() {
  const ms = Date.now() - TOGETHER_SINCE.getTime();
  const days = Math.max(0, Math.floor(ms / 86400000));
  const el = document.getElementById("daysCount");
  let n = 0;
  const step = Math.max(1, Math.floor(days / 60));
  const t = setInterval(() => {
    n += step;
    if (n >= days) { n = days; clearInterval(t); }
    el.textContent = n.toLocaleString();
  }, 20);
})();



document.getElementById("year").textContent = new Date().getFullYear();

/* ============================================================
   PHOTOS (optional) — use your real pictures instead of emojis!
   1) Put square-ish photos in an "images" folder next to index.html
   2) Name them exactly as below (or change the paths here)
   If a file is missing, the game just falls back to the emoji. 💖
   ============================================================ */
// Each character can have MANY photos in its folder. The game loads every
// one it finds and picks a RANDOM one each game / each maze level.
// Naming: shreya.jpg, shreya1.jpg, shreya2.jpg ... (jpg/jpeg/png all work).
const PHOTO_SETS = {
  shreya: { dir: "images/shreya", base: "shreya", emoji: "👩‍🦰" },
  samanvay: { dir: "images/samanvay", base: "samanvay", emoji: "🧔" },
};
const MAX_PHOTOS = 12; // how many numbered photos to look for per person

const spriteSets = {};    // key -> [HTMLImageElement, ...] (all that loaded)
const currentSprite = {}; // key -> the one currently shown (random pick)
const spriteReadyCallbacks = [];
function onSpriteLoad(cb) { spriteReadyCallbacks.push(cb); }

function candidatePaths(dir, base) {
  const exts = ["jpg", "jpeg", "png", "JPG", "JPEG", "PNG"];
  const names = [base];
  for (let i = 1; i <= MAX_PHOTOS; i++) names.push(base + i);
  const paths = [];
  names.forEach((n) => exts.forEach((e) => paths.push(`${dir}/${n}.${e}`)));
  return paths;
}

function loadPhotoSet(key) {
  const { dir, base } = PHOTO_SETS[key];
  spriteSets[key] = [];
  currentSprite[key] = null;
  candidatePaths(dir, base).forEach((src) => {
    const img = new Image();
    img.onload = () => {
      spriteSets[key].push(img);
      if (!currentSprite[key]) currentSprite[key] = img; // show first found until a pick happens
      spriteReadyCallbacks.forEach((c) => c());
    };
    img.onerror = () => {}; // missing candidate is fine
    img.src = src;
  });
}
Object.keys(PHOTO_SETS).forEach(loadPhotoSet);

// Pick a random photo for this character (call at game start / new level).
function chooseSprite(key) {
  const set = spriteSets[key];
  if (set && set.length) currentSprite[key] = set[Math.floor(Math.random() * set.length)];
}

/* Shared loader for the "us" (couple) photos in images/us.
   Fills usPhotos (sorted by index) and notifies listeners as each loads.
   Used by the Memories gallery, the Maze win screen, and the Match game. */
const usPhotos = [];               // [{ index, src }]
const usReadyCallbacks = [];
function onUsReady(cb) { usReadyCallbacks.push(cb); }
(function loadUsPhotos() {
  const exts = ["png", "jpg", "jpeg", "PNG", "JPG", "JPEG"];
  const MAXU = 30;
  for (let i = 1; i <= MAXU; i++) {
    let e = 0;
    (function tryNext() {
      if (e >= exts.length) return;
      const src = `images/us/us${i}.${exts[e]}`;
      const img = new Image();
      img.onload = () => {
        usPhotos.push({ index: i, src });
        usPhotos.sort((a, b) => a.index - b.index);
        usReadyCallbacks.forEach((c) => c());
      };
      img.onerror = () => { e++; tryNext(); };
      img.src = src;
    })();
  }
})();
function randomUsPhoto() {
  return usPhotos.length ? usPhotos[Math.floor(Math.random() * usPhotos.length)].src : null;
}

// Draw a photo cropped into a circle (cover-fit), with a soft pink ring.
function drawCircleImg(ctx, img, cx, cy, size) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  const scale = Math.max(size / img.width, size / img.height);
  const dw = img.width * scale, dh = img.height * scale;
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(2, size * 0.05);
  ctx.strokeStyle = "#e14b7f";
  ctx.stroke();
}

// Draw either the photo (if loaded) or the fallback emoji, centered at (cx, cy).
function drawSprite(ctx, key, cx, cy, size, emoji) {
  const img = currentSprite[key];
  if (img) {
    drawCircleImg(ctx, img, cx, cy, size);
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = size + "px serif";
    ctx.fillText(emoji, cx, cy);
    ctx.textBaseline = "alphabetic";
  }
}

// HTML for an overlay face (photo if available, else emoji) used on end screens.
function faceHTML(key, emoji) {
  return currentSprite[key]
    ? `<img src="${currentSprite[key].src}" class="face-img" alt="${key}">`
    : emoji;
}

/* ============================================================
   The Game — "Keep Her Balanced & Happy"
   Chrome-dino style: world scrolls, jump over or eat items.
     🍝 / 🍦  -> +weight
     🏋️       -> -weight
   Keep weight within [55, 62]. Out of range = game over.
   Speed ramps up with score.
   ============================================================ */
(function game() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;   // 900
  const H = canvas.height;  // 340
  const GROUND_Y = H - 60;

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");
  const startBtn = document.getElementById("startBtn");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const weightValEl = document.getElementById("weightVal");
  const weightFill = document.getElementById("weightFill");

  const MIN_W = 55, MAX_W = 62;       // happy zone
  const SCALE_LO = 52, SCALE_HI = 65; // meter scale

  // Safe localStorage access — iOS Safari can throw when cookies/storage are
  // blocked, which would otherwise break the whole game before it wires up.
  function safeGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) { /* ignore */ }
  }

  let best = Number(safeGet("anni_best") || 0);
  bestEl.textContent = best;

  const player = {
    x: 120, y: GROUND_Y, w: 46, h: 54,
    vy: 0, onGround: true, runFrame: 0,
  };
  const GRAVITY = 0.9;
  const JUMP_V = -15.5;

  let items = [];
  let clouds = [];
  let groundOffset = 0;
  let speed = 6;
  let baseSpeed = 6;
  let spawnTimer = 0;
  let score = 0;
  let weight = 58;
  let running = false;
  let popups = []; // floating +/- weight texts
  let lastTs = 0;

  const FOODS = ["🍝", "🍨"];
  const GYM = "🏋️";
  const overlayChar = document.getElementById("overlayChar");

  function reset() {
    items = [];
    popups = [];
    speed = baseSpeed = 6;
    spawnTimer = 30;
    score = 0;
    weight = 58;
    player.y = GROUND_Y;
    player.vy = 0;
    player.onGround = true;
    clouds = [];
    for (let i = 0; i < 4; i++) {
      clouds.push({ x: Math.random() * W, y: 30 + Math.random() * 90, s: 0.4 + Math.random() * 0.6 });
    }
    updateWeightUI();
  }

  function updateWeightUI() {
    weightValEl.textContent = weight.toFixed(1);
    const pct = ((weight - SCALE_LO) / (SCALE_HI - SCALE_LO)) * 100;
    weightFill.style.width = Math.max(0, Math.min(100, pct)) + "%";
    weightFill.style.background =
      weight < MIN_W || weight > MAX_W
        ? "linear-gradient(90deg,#ff8a5c,#ff5c7c)"
        : "linear-gradient(90deg,#ff6b9d,#b980f0)";
  }

  function jump() {
    if (!running) return;
    if (player.onGround) {
      player.vy = JUMP_V;
      player.onGround = false;
    }
  }

  function spawn() {
    // 60% food (gain), 40% gym (lose) — but bias toward what player needs
    let isGym;
    if (weight > MAX_W - 1) isGym = Math.random() < 0.75;
    else if (weight < MIN_W + 1) isGym = Math.random() < 0.15;
    else isGym = Math.random() < 0.42;

    const emoji = isGym ? GYM : FOODS[Math.floor(Math.random() * FOODS.length)];
    items.push({
      x: W + 30,
      y: GROUND_Y,
      size: 62,
      emoji,
      type: isGym ? "gym" : "food",
      counted: false,
    });
  }

  function endGame() {
    running = false;
    if (score > best) {
      best = score;
      safeSet("anni_best", best);
      bestEl.textContent = best;
    }
    overlay.classList.remove("hidden");
    const tooHeavy = weight > MAX_W;
    // Reveal a chubby or skinny Shreya based on final weight
    overlayChar.innerHTML = faceHTML("shreya", "👩‍🦰");
    if (tooHeavy) {
      overlayChar.style.transform = "scale(1.9, 1.15)"; // round & full
      overlayTitle.textContent = "Too many treats! 🍰 Chubby Shreya!";
    } else {
      overlayChar.style.transform = "scale(0.55, 1.1)"; // thin & tall
      overlayTitle.textContent = "Too much gym! 🏋️ Skinny Shreya!";
    }
    overlayText.innerHTML =
      `Final weight: <b>${weight.toFixed(1)} kg</b>. She's happiest between <b>55–62 kg</b>. ` +
      `You scored <b>${score}</b>.<br/>` +
      (score >= best && score > 0 ? "New best! 🏆 " : "") +
      "Keep Shreya balanced and try again 💖";
    startBtn.textContent = "Play again";
  }

  function collide(it) {
    const px = player.x, py = player.y - player.h, pw = player.w, ph = player.h;
    const ix = it.x - it.size / 2, iy = it.y - it.size, iw = it.size, ih = it.size;
    return px < ix + iw && px + pw > ix && py < iy + ih && py + ph > iy;
  }

  function update(dt) {
    // difficulty ramp
    speed = baseSpeed + score * 0.02;

    // player physics
    player.vy += GRAVITY;
    player.y += player.vy;
    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.onGround = true;
    }
    player.runFrame += dt * 0.012;

    // ground + clouds
    groundOffset = (groundOffset - speed) % 40;
    clouds.forEach((c) => {
      c.x -= c.s * (speed * 0.25);
      if (c.x < -60) { c.x = W + 40; c.y = 30 + Math.random() * 90; }
    });

    // spawn
    spawnTimer -= dt * 0.06 + speed * 0.02;
    if (spawnTimer <= 0) {
      spawn();
      spawnTimer = 60 + Math.random() * 50 - Math.min(35, score * 0.05);
    }

    // items
    for (const it of items) {
      it.x -= speed;
      if (!it.counted && collide(it)) {
        it.counted = true;
        it.eaten = true;
        const delta = it.type === "gym" ? -(1 + Math.random()) : (1 + Math.random());
        weight = Math.round((weight + delta) * 10) / 10;
        popups.push({
          x: player.x + 20, y: player.y - player.h - 10,
          text: (delta > 0 ? "+" : "") + delta.toFixed(1) + "kg",
          color: delta > 0 ? "#e14b7f" : "#3aa76d", life: 60,
        });
        // Score goes up with every food eaten (dumbbells don't score)
        if (it.type === "food") {
          score += 10;
          scoreEl.textContent = score;
          popups.push({
            x: player.x + 20, y: player.y - player.h - 30,
            text: "+10",
            color: "#b980f0", life: 60,
          });
        }
        updateWeightUI();
        if (weight < MIN_W || weight > MAX_W) { endGame(); return; }
      }
    }
    items = items.filter((it) => it.x > -50 && !it.eaten);

    // popups
    popups.forEach((p) => { p.y -= 0.7; p.life--; });
    popups = popups.filter((p) => p.life > 0);

    // score
    score += Math.round(dt * 0.02 * (speed / baseSpeed));
    scoreEl.textContent = score;
  }

  /* ---------- drawing ---------- */
  function drawBackground() {
    ctx.clearRect(0, 0, W, H);
    // clouds
    ctx.font = "40px serif";
    ctx.textAlign = "center";
    clouds.forEach((c) => {
      ctx.globalAlpha = 0.8;
      ctx.fillText("☁️", c.x, c.y);
    });
    ctx.globalAlpha = 1;

    // ground
    ctx.strokeStyle = "#f0a8c6";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y + 6);
    ctx.lineTo(W, GROUND_Y + 6);
    ctx.stroke();
    // dashes
    ctx.fillStyle = "#ffbdd6";
    for (let x = groundOffset; x < W; x += 40) {
      ctx.fillRect(x, GROUND_Y + 14, 18, 4);
    }
  }

  // Shreya: her photo if provided, otherwise the emoji. Gentle running bob.
  const PLAYER_EMOJI = "👩‍🦰";
  function drawPlayer() {
    const bob = player.onGround ? Math.sin(player.runFrame) * 2.5 : 0;
    const cx = player.x + player.w / 2;
    const cy = player.y - player.h / 2 - 4 + bob;
    drawSprite(ctx, "shreya", cx, cy, 54, PLAYER_EMOJI);
    // little shadow
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#4a2c40";
    ctx.beginPath();
    ctx.ellipse(player.x + player.w / 2, GROUND_Y + 8, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawItems() {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const it of items) {
      const cy = it.y - it.size / 2 - 2;
      // soft backdrop circle so the emoji reads clearly against the scene
      ctx.beginPath();
      ctx.fillStyle = it.type === "gym" ? "rgba(126,200,255,0.35)" : "rgba(255,255,255,0.75)";
      ctx.arc(it.x, cy, it.size / 2 + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = it.size + "px serif";
      ctx.fillText(it.emoji, it.x, cy);
    }
    ctx.textBaseline = "alphabetic";
  }

  function drawPopups() {
    ctx.textAlign = "center";
    ctx.font = "bold 18px Quicksand, sans-serif";
    popups.forEach((p) => {
      ctx.globalAlpha = Math.min(1, p.life / 30);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    });
    ctx.globalAlpha = 1;
  }

  function loop(ts) {
    if (!running) return;
    const dt = Math.min(50, ts - lastTs || 16);
    lastTs = ts;
    update(dt);
    if (!running) return; // update may have ended game
    drawBackground();
    drawItems();
    drawPlayer();
    drawPopups();
    requestAnimationFrame(loop);
  }

  function start() {
    reset();
    chooseSprite("shreya"); // random photo of Shreya for this run
    overlayChar.innerHTML = faceHTML("shreya", "👩‍🦰");
    overlayChar.style.transform = "none";
    overlay.classList.add("hidden");
    running = true;
    lastTs = 0;
    requestAnimationFrame(loop);
  }

  // draw an idle frame so the canvas isn't blank behind the overlay
  reset();
  drawBackground();
  drawPlayer();

  // when a photo finishes loading, refresh the idle frame + overlay face
  onSpriteLoad(() => {
    if (!running) { drawBackground(); drawPlayer(); }
    // only refresh the intro face (avoid overwriting the fat/thin reveal)
    if (startBtn.textContent === "Start") {
      overlayChar.innerHTML = faceHTML("shreya", "👩‍🦰");
    }
  });

  startBtn.addEventListener("click", start);

  // controls
  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.code === "ArrowUp") {
      // only when Play tab is visible
      if (document.getElementById("play").classList.contains("active")) {
        e.preventDefault();
        if (!running && overlay.classList.contains("hidden") === false) {
          // let space also start
          if (startBtn.offsetParent !== null) { start(); return; }
        }
        jump();
      }
    }
  });
  canvas.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (!running) return;
    jump();
  });
})();

/* ============================================================
   The Maze — "Help Shreya Find Samanvay"
   Random maze (recursive backtracker). Move Shreya 👩‍🦰 to
   Samanvay 🧔. Grab the 💖 for bonus. Levels get bigger.
   Controls: arrow keys, on-screen D-pad, or swipe.
   ============================================================ */
(function maze() {
  const canvas = document.getElementById("maze-canvas");
  const ctx = canvas.getContext("2d");
  const SIZE = canvas.width; // 600

  const levelEl = document.getElementById("mazeLevel");
  const movesEl = document.getElementById("mazeMoves");
  const heartsEl = document.getElementById("mazeHearts");
  const overlay = document.getElementById("mazeOverlay");
  const overlayTitle = document.getElementById("mazeOverlayTitle");
  const overlayText = document.getElementById("mazeOverlayText");
  const nextBtn = document.getElementById("mazeNextBtn");
  const newBtn = document.getElementById("mazeNew");

  let level = 1;
  let hearts = 0;
  let moves = 0;
  let cols, rows, cell, grid, player, goal, heart, solved;

  // each cell: walls [top,right,bottom,left], visited
  function makeGrid(n) {
    const g = [];
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++)
        g.push({ x, y, walls: [true, true, true, true], visited: false });
    return g;
  }
  const idx = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows ? -1 : y * cols + x);

  function carve() {
    const stack = [];
    let current = grid[0];
    current.visited = true;
    let visitedCount = 1;
    const total = cols * rows;
    while (visitedCount < total) {
      const { x, y } = current;
      const neighbors = [];
      const dirs = [
        [0, -1, 0], [1, 0, 1], [0, 1, 2], [-1, 0, 3],
      ];
      for (const [dx, dy, dir] of dirs) {
        const ni = idx(x + dx, y + dy);
        if (ni !== -1 && !grid[ni].visited) neighbors.push([grid[ni], dir]);
      }
      if (neighbors.length) {
        const [next, dir] = neighbors[Math.floor(Math.random() * neighbors.length)];
        current.walls[dir] = false;
        next.walls[(dir + 2) % 4] = false;
        stack.push(current);
        next.visited = true;
        visitedCount++;
        current = next;
      } else {
        current = stack.pop();
      }
    }
  }

  function newLevel() {
    chooseSprite("shreya");   // random photo each level
    chooseSprite("samanvay");
    cols = rows = Math.min(6 + (level - 1) * 2, 16);
    cell = SIZE / cols;
    grid = makeGrid(cols);
    carve();
    player = { x: 0, y: 0 };
    goal = { x: cols - 1, y: rows - 1 };
    // heart somewhere in the middle-ish, not on start/goal
    do {
      heart = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
    } while ((heart.x === 0 && heart.y === 0) || (heart.x === goal.x && heart.y === goal.y));
    heart.taken = false;
    moves = 0;
    solved = false;
    levelEl.textContent = level;
    movesEl.textContent = moves;
    overlay.classList.add("hidden");
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    // background
    ctx.fillStyle = "#fff6fb";
    ctx.fillRect(0, 0, SIZE, SIZE);

    // walls
    ctx.strokeStyle = "#e14b7f";
    ctx.lineWidth = Math.max(2, cell * 0.09);
    ctx.lineCap = "round";
    for (const c of grid) {
      const x = c.x * cell, y = c.y * cell;
      if (c.walls[0]) line(x, y, x + cell, y);
      if (c.walls[1]) line(x + cell, y, x + cell, y + cell);
      if (c.walls[2]) line(x, y + cell, x + cell, y + cell);
      if (c.walls[3]) line(x, y, x, y + cell);
    }

    const fs = cell * 0.62;
    // heart bonus (always emoji)
    if (!heart.taken) {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = fs + "px serif";
      ctx.fillText("💖", heart.x * cell + cell / 2, heart.y * cell + cell / 2);
      ctx.textBaseline = "alphabetic";
    }
    // goal (Samanvay) and player (Shreya) — photos if available
    drawSprite(ctx, "samanvay", goal.x * cell + cell / 2, goal.y * cell + cell / 2, fs, "🧔");
    drawSprite(ctx, "shreya", player.x * cell + cell / 2, player.y * cell + cell / 2, fs, "👩‍🦰");
  }
  function line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function move(dir) {
    if (solved) return;
    const c = grid[idx(player.x, player.y)];
    // dir: up,right,down,left -> wall index 0,1,2,3
    const map = { up: [0, 0, -1], right: [1, 1, 0], down: [2, 0, 1], left: [3, -1, 0] };
    const [wall, dx, dy] = map[dir];
    if (c.walls[wall]) return; // blocked
    player.x += dx;
    player.y += dy;
    moves++;
    movesEl.textContent = moves;

    if (!heart.taken && player.x === heart.x && player.y === heart.y) {
      heart.taken = true;
      hearts++;
      heartsEl.textContent = hearts;
    }
    if (player.x === goal.x && player.y === goal.y) win();
    draw();
  }

  function win() {
    solved = true;
    const mazeChar = overlay.querySelector(".overlay-char");
    if (mazeChar) {
      const us = randomUsPhoto();
      if (us) {
        mazeChar.innerHTML = `<img src="${us}" class="win-photo" alt="Us together">`;
      } else if (currentSprite.shreya || currentSprite.samanvay) {
        mazeChar.innerHTML = faceHTML("shreya", "👩‍🦰") + " 💖 " + faceHTML("samanvay", "🧔");
      } else {
        mazeChar.innerHTML = "💑";
      }
    }
    overlayTitle.textContent = "You found each other! 💖";
    overlayText.innerHTML =
      `Shreya reached Samanvay in <b>${moves}</b> moves` +
      (heart.taken ? " and grabbed the love bonus 💖" : "") + "!";
    overlay.classList.remove("hidden");
  }

  nextBtn.addEventListener("click", () => { level++; newLevel(); });
  newBtn.addEventListener("click", () => { newLevel(); });

  // keyboard (only when maze tab is visible)
  window.addEventListener("keydown", (e) => {
    if (!document.getElementById("maze").classList.contains("active")) return;
    const key = { ArrowUp: "up", ArrowRight: "right", ArrowDown: "down", ArrowLeft: "left" }[e.code];
    if (key) { e.preventDefault(); move(key); }
  });

  // on-screen d-pad
  document.getElementById("dpad").querySelectorAll(".dpad-btn").forEach((b) => {
    b.addEventListener("click", () => move(b.dataset.dir));
  });

  // swipe on the maze
  let sx = 0, sy = 0;
  canvas.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  canvas.addEventListener("pointerup", (e) => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
    else move(dy > 0 ? "down" : "up");
  });

  onSpriteLoad(() => { if (grid) draw(); });

  newLevel();
})();


/* ============================================================
   Memory Match — "Match Our Memories"
   Uses every photo across images/shreya, images/samanvay and
   images/us. Each photo becomes a pair; flip 2 cards to match.
   ============================================================ */
(function matchGame() {
  const board = document.getElementById("matchBoard");
  const movesEl = document.getElementById("matchMoves");
  const pairsEl = document.getElementById("matchPairs");
  const emptyEl = document.getElementById("matchEmpty");
  const newBtn = document.getElementById("matchNew");
  const overlay = document.getElementById("matchOverlay");
  const winText = document.getElementById("matchWinText");
  const againBtn = document.getElementById("matchAgain");

  let deck = [];
  let flipped = [];
  let moves = 0;
  let matchedPairs = 0;
  let lock = false;
  let built = false;
  let usedPhotos = false;

  function photoCount() {
    return new Set([
      ...(spriteSets.shreya || []).map((i) => i.src),
      ...(spriteSets.samanvay || []).map((i) => i.src),
      ...usPhotos.map((p) => p.src),
    ]).size;
  }

  // Cute emoji used when there are no photos, so anyone can still play.
  const EMOJI_CARDS = ["🍝", "🍨", "🏋️", "💖", "🌙", "🎯", "😍", "🤗", "🌸", "⭐"];

  // Build the list of card "faces". Uses photos if available, otherwise
  // falls back to emoji so the game works with or without photos.
  function cardFaces() {
    const photos = [];
    (spriteSets.shreya || []).forEach((img) => photos.push(img.src));
    (spriteSets.samanvay || []).forEach((img) => photos.push(img.src));
    usPhotos.forEach((p) => photos.push(p.src));
    const uniquePhotos = [...new Set(photos)];

    if (uniquePhotos.length >= 3) {
      return uniquePhotos.map((src) => ({ key: src, kind: "img", val: src }));
    }
    // No/too few photos -> emoji pairs
    return EMOJI_CARDS.map((e) => ({ key: "e:" + e, kind: "emoji", val: e }));
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function build() {
    const faces = cardFaces();
    if (!faces.length) { emptyEl.style.display = ""; return; }
    emptyEl.style.display = "none";
    built = true;
    usedPhotos = faces[0].kind === "img";
    moves = 0; matchedPairs = 0; flipped = []; lock = false;
    movesEl.textContent = 0;
    pairsEl.textContent = "0 / " + faces.length;

    deck = shuffle(faces.concat(faces)); // two of each
    board.innerHTML = "";
    deck.forEach((face) => {
      const card = document.createElement("div");
      card.className = "mcard";
      card.dataset.key = face.key;
      const front =
        face.kind === "img"
          ? '<div class="mcard-face mcard-front"><img alt="" loading="lazy"></div>'
          : `<div class="mcard-face mcard-front"><span class="mcard-emoji">${face.val}</span></div>`;
      card.innerHTML =
        '<div class="mcard-inner">' +
        '<div class="mcard-face mcard-back">💖</div>' +
        front +
        "</div>";
      if (face.kind === "img") card.querySelector("img").src = face.val;
      card.addEventListener("click", () => flip(card));
      board.appendChild(card);
    });
  }

  function flip(card) {
    if (lock) return;
    if (card.classList.contains("flipped") || card.classList.contains("matched")) return;
    card.classList.add("flipped");
    flipped.push(card);
    if (flipped.length < 2) return;

    moves++;
    movesEl.textContent = moves;
    lock = true;
    const [a, b] = flipped;
    if (a.dataset.key === b.dataset.key) {
      setTimeout(() => {
        a.classList.add("matched");
        b.classList.add("matched");
        flipped = [];
        lock = false;
        matchedPairs++;
        pairsEl.textContent = matchedPairs + " / " + (deck.length / 2);
        if (matchedPairs === deck.length / 2) win();
      }, 450);
    } else {
      setTimeout(() => {
        a.classList.remove("flipped");
        b.classList.remove("flipped");
        flipped = [];
        lock = false;
      }, 850);
    }
  }

  function win() {
    winText.innerHTML =
      `You matched all <b>${deck.length / 2}</b> pairs in <b>${moves}</b> moves! ` +
      "Just like you always find me 💖";
    overlay.classList.remove("hidden");
  }

  newBtn.addEventListener("click", build);
  againBtn.addEventListener("click", () => { overlay.classList.add("hidden"); build(); });

  // Build lazily whenever the Match tab is shown (via tab bar OR a Home button).
  document.addEventListener("tabshown", (e) => {
    if (e.detail === "match" && !built) build();
  });

  // If photos are still loading, (re)build once ready:
  //  - build if not built yet
  //  - upgrade an emoji board to photos, but only before the player has moved
  const rebuildIfActive = () => {
    if (!document.getElementById("match").classList.contains("active")) return;
    if (!built) { build(); return; }
    if (!usedPhotos && moves === 0 && photoCount() >= 3) build();
  };
  onSpriteLoad(rebuildIfActive);
  onUsReady(rebuildIfActive);
})();
