(() => {
  "use strict";

  const CANVAS_WIDTH = 640;
  const CANVAS_HEIGHT = 480;
  const GRAVITY = 0.145;
  const BASE_BAR_WIDTH = 92;
  const BASE_BAR_HEIGHT = 18;
  const BASE_BAR_BASE_Y = 428;
  const BASE_BAR_DROP_DISTANCE = 20;
  const BASE_BAR_DROP_SPEED = 4.8;
  const BASE_BAR_RETURN_SPEED = 5.8;
  const BASE_HIT_POWER = 7.4;
  const SPACE_HIT_BONUS = 0.82;
  const EDGE_SPEED_BONUS = 2.6;
  const BALL_RADIUS = 5;
  const BALL_MAX_SPEED = 11.8;
  const BALL_MIN_SPEED = 3.2;
  const BALL_MAX_FALL_SPEED = 9.6;
  const WALL_BOUNCE = 1.018;
  const BLOCK_BOUNCE = 1.035;
  const MAX_BALLS = 5;

  const SETS_TO_CLEAR = 3;
  const MISS_LIMIT = 5;
  const FIELD_LEFT = 22;
  const FIELD_RIGHT = CANVAS_WIDTH - 22;
  const FIELD_TOP = 48;
  const FIELD_BOTTOM = CANVAS_HEIGHT - 22;

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const keys = new Set();
  const pointer = { active: false, x: CANVAS_WIDTH / 2 };
  const message = {
    title: "RETRO BLOCK PON",
    body: "SPACE KEY START",
    timer: -1,
  };

  const blockStages = [
    { hp: 4, color: "#c9d1c8", light: "#eef2e6", dark: "#6f7771", score: 80 },
    { hp: 3, color: "#2e9a3b", light: "#73c75e", dark: "#13551e", score: 60 },
    { hp: 2, color: "#b83b2d", light: "#ee7b5b", dark: "#651b17", score: 40 },
    { hp: 1, color: "#d98228", light: "#ffc45a", dark: "#70400f", score: 20 },
  ];

  const state = {
    score: 0,
    set: 1,
    clear: 0,
    miss: 0,
    running: false,
    waitingServe: true,
    gameOver: false,
    gameClear: false,
    balls: [],
    blocks: [],
    background: null,
    baseBar: {
      x: CANVAS_WIDTH / 2,
      y: BASE_BAR_BASE_Y,
      lastY: BASE_BAR_BASE_Y,
      vy: 0,
      baseY: BASE_BAR_BASE_Y,
      width: BASE_BAR_WIDTH,
      height: BASE_BAR_HEIGHT,
      actionState: "idle",
      power: 0,
    },
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function seededNoise(seed) {
    let value = seed >>> 0;
    return () => {
      value = (value * 1664525 + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function buildBackground() {
    const bg = document.createElement("canvas");
    bg.width = CANVAS_WIDTH;
    bg.height = CANVAS_HEIGHT;
    const b = bg.getContext("2d");
    const rnd = seededNoise(9801);

    b.fillStyle = "#654025";
    b.fillRect(0, 0, bg.width, bg.height);

    for (let y = 0; y < bg.height; y += 2) {
      for (let x = 0; x < bg.width; x += 2) {
        const n = rnd();
        if (n < 0.34) b.fillStyle = "#4d311e";
        else if (n < 0.66) b.fillStyle = "#744b2b";
        else if (n < 0.86) b.fillStyle = "#835a34";
        else b.fillStyle = "#382518";
        b.fillRect(x, y, 2, 2);
      }
    }

    const shadows = [
      [90, 116, 130, 58],
      [412, 104, 168, 70],
      [250, 292, 180, 84],
      [72, 346, 112, 54],
      [470, 366, 98, 44],
    ];
    shadows.forEach(([x, y, w, h], index) => {
      b.save();
      b.globalAlpha = 0.2 + index * 0.018;
      b.fillStyle = "#1c160f";
      b.beginPath();
      b.ellipse(x, y, w / 2, h / 2, (index % 2 ? -1 : 1) * 0.18, 0, Math.PI * 2);
      b.fill();
      b.restore();
    });

    b.fillStyle = "rgba(0,0,0,0.18)";
    for (let y = FIELD_TOP; y < FIELD_BOTTOM; y += 6) {
      b.fillRect(FIELD_LEFT, y, FIELD_RIGHT - FIELD_LEFT, 1);
    }

    return bg;
  }

  function createBlocks() {
    const blocks = [];
    const cols = 12;
    const rows = 7;
    const gap = 5;
    const w = 43;
    const h = 17;
    const startX = 56;
    const startY = 78;

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const stageIndex = Math.min(3, Math.floor(row / 2));
        const specialBall = row >= 2 && (col + row + state.set) % 13 === 0;
        blocks.push({
          x: startX + col * (w + gap),
          y: startY + row * (h + gap),
          w,
          h,
          maxHp: blockStages[stageIndex].hp,
          hp: blockStages[stageIndex].hp,
          specialBall,
        });
      }
    }
    return blocks;
  }

  function resetGame() {
    state.score = 0;
    state.set = 1;
    state.clear = 0;
    state.miss = 0;
    state.running = false;
    state.waitingServe = true;
    state.gameOver = false;
    state.gameClear = false;
    state.blocks = createBlocks();
    resetBaseBar();
    placeServeBall();
    setMessage("RETRO BLOCK PON", "SPACE KEY START", 0);
  }

  function resetBaseBar() {
    state.baseBar.x = CANVAS_WIDTH / 2;
    state.baseBar.y = BASE_BAR_BASE_Y;
    state.baseBar.lastY = BASE_BAR_BASE_Y;
    state.baseBar.vy = 0;
    state.baseBar.actionState = "idle";
    state.baseBar.power = 0;
  }

  function placeServeBall() {
    state.balls = [createBall(state.baseBar.x, state.baseBar.y - BALL_RADIUS - 4, 0, 0, true)];
  }

  function createBall(x, y, vx, vy, attached = false) {
    return { x, y, vx, vy, r: BALL_RADIUS, attached, alive: true };
  }

  function serve() {
    if (state.gameOver || state.gameClear) return;
    state.running = true;
    state.waitingServe = false;
    state.balls.forEach((ball) => {
      ball.attached = false;
      ball.x = state.baseBar.x;
      ball.y = state.baseBar.y - BALL_RADIUS - 5;
      ball.vx = 0.9 * (Math.random() > 0.5 ? 1 : -1);
      ball.vy = -BASE_HIT_POWER;
    });
    setMessage("", "", 0);
  }

  function setMessage(title, body, timer = -1) {
    message.title = title;
    message.body = body;
    message.timer = timer;
  }

  function triggerBaseAction() {
    const bar = state.baseBar;
    if (bar.actionState === "idle" || bar.actionState === "return") {
      bar.actionState = "drop";
    }
  }

  function updateBaseBar() {
    const bar = state.baseBar;
    bar.lastY = bar.y;

    let move = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) move -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) move += 1;
    if (pointer.active) {
      bar.x += (pointer.x - bar.x) * 0.24;
    }
    bar.x += move * 6;
    bar.x = clamp(bar.x, FIELD_LEFT + bar.width / 2, FIELD_RIGHT - bar.width / 2);

    if (bar.actionState === "drop") {
      bar.y += BASE_BAR_DROP_SPEED;
      if (bar.y >= bar.baseY + BASE_BAR_DROP_DISTANCE) {
        bar.y = bar.baseY + BASE_BAR_DROP_DISTANCE;
        bar.actionState = keys.has("Space") ? "hold" : "return";
      }
    } else if (bar.actionState === "hold") {
      if (!keys.has("Space")) bar.actionState = "return";
    } else if (bar.actionState === "return") {
      bar.y -= BASE_BAR_RETURN_SPEED;
      if (bar.y <= bar.baseY) {
        bar.y = bar.baseY;
        bar.actionState = "idle";
      }
    }

    bar.vy = bar.y - bar.lastY;
    bar.power = clamp(-bar.vy / BASE_BAR_RETURN_SPEED, 0, 1);
  }

  function updateBalls() {
    if (state.waitingServe) {
      state.balls.forEach((ball) => {
        ball.x = state.baseBar.x;
        ball.y = state.baseBar.y - BALL_RADIUS - 5;
      });
      return;
    }

    for (const ball of state.balls) {
      if (!ball.alive) continue;
      ball.vy = Math.min(ball.vy + GRAVITY, BALL_MAX_FALL_SPEED);
      ball.x += ball.vx;
      ball.y += ball.vy;

      collideWalls(ball);
      collideBlocks(ball);
      collideBaseBar(ball);
      limitBallSpeed(ball);

      if (ball.y - ball.r > FIELD_BOTTOM + 22) {
        ball.alive = false;
      }
    }

    state.balls = state.balls.filter((ball) => ball.alive);
    if (state.balls.length === 0) {
      loseBallSet();
    }
  }

  function collideWalls(ball) {
    if (ball.x - ball.r <= FIELD_LEFT) {
      ball.x = FIELD_LEFT + ball.r;
      ball.vx = Math.abs(ball.vx) * WALL_BOUNCE;
      ball.vy *= WALL_BOUNCE;
    } else if (ball.x + ball.r >= FIELD_RIGHT) {
      ball.x = FIELD_RIGHT - ball.r;
      ball.vx = -Math.abs(ball.vx) * WALL_BOUNCE;
      ball.vy *= WALL_BOUNCE;
    }

    if (ball.y - ball.r <= FIELD_TOP) {
      ball.y = FIELD_TOP + ball.r;
      ball.vy = Math.abs(ball.vy) * WALL_BOUNCE;
      ball.vx *= WALL_BOUNCE;
    }
  }

  function collideBlocks(ball) {
    for (const block of state.blocks) {
      if (block.hp <= 0) continue;
      const nearestX = clamp(ball.x, block.x, block.x + block.w);
      const nearestY = clamp(ball.y, block.y, block.y + block.h);
      const dx = ball.x - nearestX;
      const dy = ball.y - nearestY;
      if (dx * dx + dy * dy > ball.r * ball.r) continue;

      const overlapX = Math.min(Math.abs(ball.x + ball.r - block.x), Math.abs(block.x + block.w - (ball.x - ball.r)));
      const overlapY = Math.min(Math.abs(ball.y + ball.r - block.y), Math.abs(block.y + block.h - (ball.y - ball.r)));
      if (overlapX < overlapY) {
        ball.vx = (ball.x < block.x + block.w / 2 ? -Math.abs(ball.vx) : Math.abs(ball.vx)) * BLOCK_BOUNCE;
      } else {
        ball.vy = (ball.y < block.y + block.h / 2 ? -Math.abs(ball.vy) : Math.abs(ball.vy)) * BLOCK_BOUNCE;
      }

      const previousHp = block.hp;
      block.hp -= 1;
      const scoreStage = blockStages.find((stage) => stage.hp === previousHp) || blockStages[3];
      state.score += scoreStage.score;
      if (block.hp <= 0 && block.specialBall) addBall(ball.x, ball.y);
      break;
    }

    state.blocks = state.blocks.filter((block) => block.hp > 0);
    if (state.blocks.length === 0) clearSet();
  }

  function collideBaseBar(ball) {
    const bar = state.baseBar;
    if (ball.vy < -0.4) return;
    const top = bar.y - bar.height / 2;
    const bottom = bar.y + bar.height / 2;
    const left = bar.x - bar.width / 2 - 6;
    const right = bar.x + bar.width / 2 + 6;
    if (ball.x + ball.r < left || ball.x - ball.r > right || ball.y + ball.r < top || ball.y - ball.r > bottom) return;

    const offset = clamp((ball.x - bar.x) / (bar.width / 2), -1, 1);
    const edge = Math.abs(offset);
    const movingUpBonus = bar.vy < 0 ? -bar.vy * SPACE_HIT_BONUS : 0;
    const weakPenalty = bar.actionState === "hold" ? 0.88 : 1;
    const horizontalSpeed = offset * (3.0 + edge * EDGE_SPEED_BONUS);
    const verticalPower = (BASE_HIT_POWER + movingUpBonus + (1 - edge) * 1.1) * weakPenalty;

    ball.x = clamp(ball.x, FIELD_LEFT + ball.r, FIELD_RIGHT - ball.r);
    ball.y = top - ball.r - 1;
    ball.vx = horizontalSpeed;
    ball.vy = -verticalPower;
    limitBallSpeed(ball);
  }

  function limitBallSpeed(ball) {
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > BALL_MAX_SPEED) {
      const scale = BALL_MAX_SPEED / speed;
      ball.vx *= scale;
      ball.vy *= scale;
    } else if (speed > 0 && speed < BALL_MIN_SPEED) {
      const scale = BALL_MIN_SPEED / speed;
      ball.vx *= scale;
      ball.vy *= scale;
    }
  }

  function addBall(x, y) {
    if (state.balls.length >= MAX_BALLS) return;
    const dir = state.balls.length % 2 === 0 ? 1 : -1;
    state.balls.push(createBall(x, y, 2.4 * dir, -6.4));
    setMessage("BALL +1", "MAX 5 BALLS", 90);
  }

  function loseBallSet() {
    state.miss += 1;
    state.running = false;
    if (state.miss >= MISS_LIMIT) {
      state.gameOver = true;
      state.waitingServe = true;
      placeServeBall();
      setMessage("GAME OVER", "R KEY RETRY", 0);
      return;
    }
    state.waitingServe = true;
    placeServeBall();
    setMessage("MISS", "SPACE KEY RESERVE", 0);
  }

  function clearSet() {
    state.clear += 1;
    state.score += 500 * state.clear;
    if (state.clear >= SETS_TO_CLEAR) {
      state.gameClear = true;
      state.running = false;
      state.waitingServe = true;
      setMessage("GAME CLEAR", "YOU CLEARED 3 SETS", 0);
      return;
    }
    state.set += 1;
    state.running = false;
    state.waitingServe = true;
    state.blocks = createBlocks();
    placeServeBall();
    setMessage(`SET ${state.set}`, "SPACE KEY NEXT SET", 0);
  }

  function update() {
    updateBaseBar();
    if (!state.gameOver && !state.gameClear) updateBalls();
    if (message.timer > 0) message.timer -= 1;
  }

  function draw() {
    ctx.drawImage(state.background, 0, 0);
    drawFieldFrame();
    drawHud();
    drawBlocks();
    drawBaseBar();
    drawBalls();
    drawMessage();
  }

  function drawFieldFrame() {
    ctx.strokeStyle = "#0b0a06";
    ctx.lineWidth = 4;
    ctx.strokeRect(FIELD_LEFT - 4, FIELD_TOP - 4, FIELD_RIGHT - FIELD_LEFT + 8, FIELD_BOTTOM - FIELD_TOP + 8);
    ctx.strokeStyle = "#8c6b33";
    ctx.lineWidth = 1;
    ctx.strokeRect(FIELD_LEFT - 1, FIELD_TOP - 1, FIELD_RIGHT - FIELD_LEFT + 2, FIELD_BOTTOM - FIELD_TOP + 2);
  }

  function drawHud() {
    ctx.save();
    ctx.fillStyle = "#050503";
    ctx.fillRect(0, 0, CANVAS_WIDTH, 40);
    ctx.fillStyle = "#e9e2bb";
    ctx.font = "16px 'Courier New', monospace";
    ctx.textBaseline = "middle";
    ctx.fillText(`SCORE ${String(state.score).padStart(6, "0")}`, 24, 20);
    ctx.fillText(`SET ${state.set}`, 190, 20);
    ctx.fillText(`CLEAR ${state.clear}/${SETS_TO_CLEAR}`, 268, 20);
    ctx.fillText(`MISS ${state.miss}/${MISS_LIMIT}`, 388, 20);
    ctx.fillText(`BALLS ${state.balls.length}`, 520, 20);
    ctx.restore();
  }

  function drawBlocks() {
    for (const block of state.blocks) {
      const palette = blockStages.find((stage) => stage.hp === block.hp) || blockStages[3];
      ctx.fillStyle = "#060503";
      ctx.fillRect(block.x + 3, block.y + 3, block.w, block.h);
      ctx.fillStyle = palette.color;
      ctx.fillRect(block.x, block.y, block.w, block.h);
      ctx.fillStyle = palette.light;
      ctx.fillRect(block.x + 2, block.y + 2, block.w - 4, 3);
      ctx.fillStyle = palette.dark;
      ctx.fillRect(block.x + 1, block.y + block.h - 4, block.w - 2, 3);
      for (let x = block.x + 8; x < block.x + block.w - 4; x += 9) {
        ctx.fillStyle = "rgba(0,0,0,0.32)";
        ctx.fillRect(x, block.y + 3, 2, block.h - 6);
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        ctx.fillRect(x + 2, block.y + 3, 1, block.h - 6);
      }
      if (block.specialBall) {
        ctx.fillStyle = "#fff8d8";
        ctx.fillRect(block.x + block.w - 8, block.y + 4, 3, 3);
      }
    }
  }

  function drawBaseBar() {
    const bar = state.baseBar;
    const topW = bar.width * 0.78;
    const bottomW = bar.width;
    const y = bar.y;
    const h = bar.height;
    const x = bar.x;
    ctx.save();
    ctx.fillStyle = "#050503";
    ctx.beginPath();
    ctx.moveTo(x - topW / 2 + 3, y - h / 2 + 3);
    ctx.lineTo(x + topW / 2 + 3, y - h / 2 + 3);
    ctx.lineTo(x + bottomW / 2 + 3, y + h / 2 + 3);
    ctx.lineTo(x - bottomW / 2 + 3, y + h / 2 + 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#efe7c6";
    ctx.beginPath();
    ctx.moveTo(x - topW / 2, y - h / 2);
    ctx.lineTo(x + topW / 2, y - h / 2);
    ctx.lineTo(x + bottomW / 2, y + h / 2);
    ctx.lineTo(x - bottomW / 2, y + h / 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff9df";
    ctx.fillRect(x - topW / 2 + 4, y - h / 2 + 3, topW - 8, 3);
    ctx.strokeStyle = "#4f4938";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 7, y - h / 2 + 4);
      ctx.lineTo(x + i * 9, y + h / 2 - 2);
      ctx.stroke();
    }

    if (bar.power > 0) {
      ctx.fillStyle = `rgba(255, 246, 199, ${0.15 + bar.power * 0.25})`;
      ctx.fillRect(x - bottomW / 2, y - h / 2 - 4, bottomW, 2);
    }
    ctx.restore();
  }

  function drawBalls() {
    for (const ball of state.balls) {
      ctx.fillStyle = "#050503";
      ctx.beginPath();
      ctx.arc(ball.x + 2, ball.y + 2, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8f3dc";
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ball.x - 1.6, ball.y - 1.6, Math.max(1.2, ball.r * 0.34), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMessage() {
    if (!message.title && !message.body) return;
    if (message.timer !== 0) {
      ctx.save();
      ctx.fillStyle = "rgba(5,5,3,0.78)";
      ctx.fillRect(154, 216, 332, 70);
      ctx.strokeStyle = "#d7ef62";
      ctx.lineWidth = 2;
      ctx.strokeRect(158, 220, 324, 62);
      ctx.textAlign = "center";
      ctx.fillStyle = "#f5eed0";
      ctx.font = "22px 'Courier New', monospace";
      ctx.fillText(message.title, CANVAS_WIDTH / 2, 244);
      ctx.font = "15px 'Courier New', monospace";
      ctx.fillText(message.body, CANVAS_WIDTH / 2, 268);
      ctx.restore();
    }
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  window.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
    if (!keys.has(event.code) && event.code === "Space") {
      if (state.waitingServe && !state.gameOver && !state.gameClear) serve();
      triggerBaseAction();
    }
    if (event.code === "KeyR") resetGame();
    keys.add(event.code);
  });

  window.addEventListener("keyup", (event) => {
    keys.delete(event.code);
    if (event.code === "Space" && state.baseBar.actionState === "hold") {
      state.baseBar.actionState = "return";
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.active = true;
    pointer.x = ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  });

  canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  state.background = buildBackground();
  resetGame();
  loop();
})();
