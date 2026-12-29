(() => {
  const container = document.getElementById("game-container");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // HUD DOM elements
  const hudLevelEl = document.getElementById("hud-level");
  const hudScoreEl = document.getElementById("hud-score");
  const hudTimeEl = document.getElementById("hud-time");
  const hudStatusEl = document.getElementById("hud-status");
  const hudProgressTextEl = document.getElementById("hud-progress-text");
  const hudProgressBarEl = document.getElementById("hud-progress-bar");
  const muteBtn = document.getElementById("muteBtn");
  const restartBtn = document.getElementById("restartBtn");

  // End-state & menu overlay DOM elements
  const gameOverlay = document.getElementById("gameOverlay");
  const overlayCard = document.getElementById("overlayCard");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayMessage = document.getElementById("overlayMessage");
  const overlayStats = document.getElementById("overlayStats");
  const finalScoreEl = document.getElementById("finalScore");
  const finalTimeEl = document.getElementById("finalTime");
  const playBtn = document.getElementById("playBtn");
  const levelSelectBtn = document.getElementById("levelSelectBtn");
  const level1Btn = document.getElementById("level1Btn");
  const level2Btn = document.getElementById("level2Btn");
  const resumeBtn = document.getElementById("resumeBtn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const retryBtn = document.getElementById("retryBtn");
  const menuBtn = document.getElementById("menuBtn");

  // Logical coordinate space (16:9) for consistent layout across screen sizes
  const WORLD_WIDTH = 960;
  const WORLD_HEIGHT = 540;
  const WALL_THICKNESS = 18;

  // Active level data (populated by loadLevel)
  let currentLevel = 1;
  let pathways = [];
  let safeZones = [];
  let obstacles = [];
  let movingBlocks = [];
  let aerialCameras = [];

  function loadLevel(levelNum) {
    currentLevel = levelNum;

    if (levelNum === 1) {
      pathways = [
        { x: 40, y: 235, w: 880, h: 70 },
        { x: 240, y: 95, w: 480, h: 52 },
        { x: 240, y: 393, w: 480, h: 52 },
        { x: 240, y: 95, w: 56, h: 350 },
        { x: 664, y: 95, w: 56, h: 350 }
      ];

      safeZones = [
        { x: 310, y: 82, w: 68, h: 68, label: "SAFE" },
        { x: 455, y: 390, w: 72, h: 68, label: "SAFE" },
        { x: 615, y: 236, w: 68, h: 68, label: "SAFE" }
      ];

      obstacles = [
        { x: 200, y: 170, w: 42, h: 42, type: "crate" },
        { x: 200, y: 330, w: 42, h: 42, type: "crate" },
        { x: 455, y: 248, w: 50, h: 44, type: "crate" },
        { x: 730, y: 170, w: 42, h: 42, type: "crate" },
        { x: 730, y: 330, w: 42, h: 42, type: "crate" }
      ];

      movingBlocks = [];

      aerialCameras = [
        {
          x: 340,
          y: 160,
          radius: 15,
          detectionRadius: 85,
          vx: 85,
          vy: 55,
          patrolBounds: { minX: 250, maxX: 710, minY: 110, maxY: 430 },
          rotorAngle: 0,
          scanAngle: 0
        }
      ];
    } else {
      // Level 2: Narrower pathways, additional obstacles, moving blocks, 2 aerial cameras
      pathways = [
        { x: 40, y: 248, w: 180, h: 44 },
        { x: 220, y: 85, w: 42, h: 370 },
        { x: 220, y: 85, w: 520, h: 42 },
        { x: 220, y: 413, w: 520, h: 42 },
        { x: 460, y: 127, w: 42, h: 286 },
        { x: 700, y: 85, w: 42, h: 370 },
        { x: 742, y: 248, w: 178, h: 44 }
      ];

      safeZones = [
        { x: 228, y: 92, w: 54, h: 54, label: "SAFE" },
        { x: 454, y: 243, w: 54, h: 54, label: "SAFE" },
        { x: 682, y: 394, w: 54, h: 54, label: "SAFE" }
      ];

      obstacles = [
        { x: 150, y: 165, w: 38, h: 38, type: "crate" },
        { x: 150, y: 335, w: 38, h: 38, type: "crate" },
        { x: 310, y: 160, w: 22, h: 95, type: "wall" },
        { x: 310, y: 310, w: 22, h: 75, type: "wall" },
        { x: 375, y: 215, w: 58, h: 24, type: "barrier" },
        { x: 530, y: 300, w: 58, h: 24, type: "barrier" },
        { x: 615, y: 155, w: 22, h: 95, type: "wall" },
        { x: 615, y: 310, w: 22, h: 75, type: "wall" },
        { x: 775, y: 165, w: 38, h: 38, type: "crate" },
        { x: 775, y: 335, w: 38, h: 38, type: "crate" },
        { x: 365, y: 105, w: 28, h: 28, type: "pillar" },
        { x: 565, y: 405, w: 28, h: 28, type: "pillar" }
      ];

      movingBlocks = [
        { x: 340, y: 135, w: 36, h: 36, vx: 0, vy: 80, minX: 340, maxX: 340, minY: 135, maxY: 365 },
        { x: 545, y: 365, w: 36, h: 36, vx: 0, vy: -85, minX: 545, maxX: 545, minY: 135, maxY: 365 },
        { x: 280, y: 255, w: 40, h: 30, vx: 90, vy: 0, minX: 270, maxX: 415, minY: 255, maxY: 255 },
        { x: 650, y: 145, w: 36, h: 36, vx: 0, vy: 95, minX: 650, maxX: 650, minY: 135, maxY: 365 },
        { x: 400, y: 90, w: 36, h: 32, vx: 110, vy: 0, minX: 290, maxX: 580, minY: 90, maxY: 90 },
        { x: 560, y: 418, w: 36, h: 32, vx: -115, vy: 0, minX: 290, maxX: 640, minY: 418, maxY: 418 }
      ];

      aerialCameras = [
        {
          x: 320,
          y: 160,
          radius: 15,
          detectionRadius: 90,
          vx: 110,
          vy: 75,
          patrolBounds: { minX: 230, maxX: 470, minY: 95, maxY: 445 },
          rotorAngle: 0,
          scanAngle: 0,
          rotorSpeed: 18,
          scanSpeed: 2.2
        },
        {
          x: 640,
          y: 380,
          radius: 15,
          detectionRadius: 95,
          vx: -115,
          vy: -80,
          patrolBounds: { minX: 490, maxX: 730, minY: 95, maxY: 445 },
          rotorAngle: 1.2,
          scanAngle: 2.0,
          rotorSpeed: 22,
          scanSpeed: -2.6
        },
        {
          x: 360,
          y: 270,
          radius: 14,
          detectionRadius: 78,
          vx: 135,
          vy: 0,
          patrolBounds: { minX: 260, maxX: 700, minY: 270, maxY: 270 },
          rotorAngle: 0.6,
          scanAngle: 1.0,
          rotorSpeed: 25,
          scanSpeed: 3.1
        }
      ];
    }
  }

  const startZone = {
    x: 42,
    y: 220,
    w: 76,
    h: 100,
    label: "START"
  };

  const finishZone = {
    x: 842,
    y: 220,
    w: 76,
    h: 100,
    label: "EXTRACT"
  };

  // Subtle deterministic grass patches for night-ops ground texture
  const grassPatches = [
    { x: 120, y: 80, r: 28 },
    { x: 340, y: 60, r: 22 },
    { x: 580, y: 58, r: 26 },
    { x: 820, y: 90, r: 30 },
    { x: 130, y: 460, r: 26 },
    { x: 410, y: 485, r: 24 },
    { x: 600, y: 480, r: 28 },
    { x: 830, y: 455, r: 25 }
  ];

  // Player character state (positioned at startZone center)
  const player = {
    x: startZone.x + startZone.w / 2,
    y: startZone.y + startZone.h / 2,
    vx: 0,
    vy: 0,
    radius: 13,
    speed: 200, // Adjustable max movement speed (px/sec)
    accel: 14,  // Smooth acceleration/deceleration responsiveness
    angle: 0,
    isMoving: false,
    animTime: 0
  };

  function setPlayerSpeed(newSpeed) {
    if (typeof newSpeed === "number" && newSpeed > 0) {
      player.speed = newSpeed;
    }
  }

  // Level 1 initialized on startup
  loadLevel(1);

  let gameState = "menu"; // "menu" | "levelSelect" | "playing" | "paused" | "won" | "lost"
  let score = 0;
  let elapsedTime = 0;
  let missionProgress = 0;
  let isDetected = false;
  let inSafeZone = false;
  let alertAnimTime = 0;

  function hideAllOverlayButtons() {
    [playBtn, levelSelectBtn, level1Btn, level2Btn, resumeBtn, nextLevelBtn, retryBtn, menuBtn].forEach(
      (btn) => {
        btn.style.display = "none";
      }
    );
  }

  function setGameState(newState) {
    gameState = newState;
    hideAllOverlayButtons();
    overlayStats.style.display = "none";
    overlayCard.className = "overlay-card";

    if (newState === "playing") {
      gameOverlay.classList.add("hidden");
      return;
    }

    gameOverlay.classList.remove("hidden");

    if (newState === "menu") {
      overlayTitle.textContent = "DRONE-AVOIDER";
      overlayMessage.textContent = "Infiltrate the stealth zone. Avoid aerial cameras and reach EXTRACT.";
      playBtn.style.display = "inline-block";
      levelSelectBtn.style.display = "inline-block";
    } else if (newState === "levelSelect") {
      overlayTitle.textContent = "SELECT LEVEL";
      overlayMessage.textContent = "Choose your infiltration mission.";
      level1Btn.style.display = "inline-block";
      level2Btn.style.display = "inline-block";
      menuBtn.style.display = "inline-block";
    } else if (newState === "paused") {
      overlayTitle.textContent = "PAUSED";
      overlayMessage.textContent = "Press P or Esc to resume.";
      resumeBtn.style.display = "inline-block";
      retryBtn.textContent = "Restart";
      retryBtn.style.display = "inline-block";
      menuBtn.style.display = "inline-block";
    } else if (newState === "won") {
      updateHUD();
      const mins = String(Math.floor(elapsedTime / 60)).padStart(2, "0");
      const secs = String(Math.floor(elapsedTime % 60)).padStart(2, "0");
      overlayCard.classList.add("win");
      overlayTitle.textContent = `LEVEL ${currentLevel} COMPLETE`;
      overlayMessage.textContent = "Extracted undetected through the stealth zone.";
      finalScoreEl.textContent = score;
      finalTimeEl.textContent = `${mins}:${secs}`;
      overlayStats.style.display = "flex";
      if (currentLevel === 1) {
        nextLevelBtn.style.display = "inline-block";
      }
      retryBtn.textContent = "Replay Level";
      retryBtn.style.display = "inline-block";
      menuBtn.style.display = "inline-block";
    } else if (newState === "lost") {
      overlayCard.classList.add("loss");
      overlayTitle.textContent = "GAME OVER";
      overlayMessage.textContent = "You were spotted by the aerial camera.";
      retryBtn.textContent = "Retry Level";
      retryBtn.style.display = "inline-block";
      menuBtn.style.display = "inline-block";
    }
  }

  // Web Audio API synthesizer for stealth BGM & SFX (no external assets required)
  let audioCtx = null;
  let isMuted = false;
  let bgmInterval = null;
  let stepSoundCooldown = 0;

  function initAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (audioCtx && !bgmInterval) {
      let beat = 0;
      const bassNotes = [55, 55, 65.41, 61.74]; // A1, A1, C2, B1 stealth pulse
      bgmInterval = setInterval(() => {
        if (isMuted || gameState !== "playing" || !audioCtx) return;
        playTone(bassNotes[beat % bassNotes.length], 0.35, "triangle", 0.04);
        beat++;
      }, 600);
    }
  }

  function playTone(freq, duration, type = "sine", volume = 0.08) {
    if (isMuted || !audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  }

  function playAlertSound() {
    playTone(680, 0.14, "sawtooth", 0.1);
    setTimeout(() => playTone(520, 0.18, "sawtooth", 0.1), 120);
  }

  function playWinSound() {
    playTone(523.25, 0.14, "sine", 0.1);
    setTimeout(() => playTone(659.25, 0.14, "sine", 0.1), 110);
    setTimeout(() => playTone(783.99, 0.25, "sine", 0.12), 220);
  }

  muteBtn.addEventListener("click", () => {
    isMuted = !isMuted;
    muteBtn.textContent = isMuted ? "SOUND: OFF" : "SOUND: ON";
    muteBtn.classList.toggle("muted", isMuted);
    muteBtn.blur();
  });

  // Subtle movement dust particles
  const particles = [];

  function spawnStepParticle(x, y) {
    particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 6,
      alpha: 0.45,
      radius: 2 + Math.random() * 1.5
    });
  }

  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].alpha -= dt * 1.4;
      if (particles[i].alpha <= 0) {
        particles.splice(i, 1);
      }
    }
  }

  function drawParticles() {
    for (const p of particles) {
      ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  restartBtn.addEventListener("click", () => {
    initAudio();
    resetGame();
    restartBtn.blur();
  });

  playBtn.addEventListener("click", () => {
    initAudio();
    currentLevel = 1;
    resetGame();
    playBtn.blur();
  });

  levelSelectBtn.addEventListener("click", () => {
    setGameState("levelSelect");
  });

  level1Btn.addEventListener("click", () => {
    initAudio();
    currentLevel = 1;
    resetGame();
  });

  level2Btn.addEventListener("click", () => {
    initAudio();
    currentLevel = 2;
    resetGame();
  });

  resumeBtn.addEventListener("click", () => {
    setGameState("playing");
  });

  nextLevelBtn.addEventListener("click", () => {
    currentLevel = 2;
    resetGame();
    nextLevelBtn.blur();
  });

  retryBtn.addEventListener("click", () => {
    resetGame();
    retryBtn.blur();
  });

  menuBtn.addEventListener("click", () => {
    setGameState("menu");
  });

  function updateMovingBlocks(dt) {
    for (const mb of movingBlocks) {
      mb.x += mb.vx * dt;
      mb.y += mb.vy * dt;

      if (mb.x <= mb.minX) {
        mb.x = mb.minX;
        mb.vx = Math.abs(mb.vx);
      } else if (mb.x >= mb.maxX) {
        mb.x = mb.maxX;
        mb.vx = -Math.abs(mb.vx);
      }

      if (mb.y <= mb.minY) {
        mb.y = mb.minY;
        mb.vy = Math.abs(mb.vy);
      } else if (mb.y >= mb.maxY) {
        mb.y = mb.maxY;
        mb.vy = -Math.abs(mb.vy);
      }
    }
  }

  function drawMovingBlocks() {
    for (const mb of movingBlocks) {
      // Predefined patrol track indicator
      ctx.save();
      ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(mb.minX + mb.w / 2, mb.minY + mb.h / 2);
      ctx.lineTo(mb.maxX + mb.w / 2, mb.maxY + mb.h / 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(mb.x + 4, mb.y + 5, mb.w, mb.h);

      ctx.fillStyle = "#334155";
      ctx.fillRect(mb.x, mb.y, mb.w, mb.h);

      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mb.x, mb.y, mb.w, mb.h);

      ctx.fillStyle = "rgba(245, 158, 11, 0.65)";
      ctx.fillRect(mb.x + 5, mb.y + mb.h / 2 - 2, mb.w - 10, 4);
    }
  }

  function resetGame() {
    loadLevel(currentLevel);
    player.x = startZone.x + startZone.w / 2;
    player.y = startZone.y + startZone.h / 2;
    player.vx = 0;
    player.vy = 0;
    player.angle = 0;
    player.isMoving = false;
    player.animTime = 0;

    elapsedTime = 0;
    score = 0;
    missionProgress = 0;
    isDetected = false;
    inSafeZone = false;
    alertAnimTime = 0;
    particles.length = 0;

    for (const cam of aerialCameras) {
      cam.alertActive = false;
    }
    setGameState("playing");
    updateHUD();
  }

  function calculateFinalScore() {
    const completionBonus = 1000;
    const stealthObjectiveBonus = 500;
    const timeBonus =
      currentLevel === 1
        ? 0 // Level 1 remains free from time pressure
        : Math.max(0, Math.round(800 - elapsedTime * 12));

    return completionBonus + stealthObjectiveBonus + timeBonus;
  }

  function updateHUD() {
    const startX = startZone.x + startZone.w / 2;
    const endX = finishZone.x + finishZone.w / 2;
    const rawProgress = ((player.x - startX) / (endX - startX)) * 100;
    missionProgress = Math.max(0, Math.min(100, Math.round(rawProgress)));

    if (gameState === "playing") {
      score =
        currentLevel === 1
          ? missionProgress * 10
          : Math.max(0, missionProgress * 10 - Math.floor(elapsedTime * 4));
    } else if (gameState === "won") {
      missionProgress = 100;
      score = calculateFinalScore();
    }

    const mins = String(Math.floor(elapsedTime / 60)).padStart(2, "0");
    const secs = String(Math.floor(elapsedTime % 60)).padStart(2, "0");

    hudLevelEl.textContent = currentLevel;
    hudScoreEl.textContent = score;
    hudTimeEl.textContent = `${mins}:${secs}`;
    hudProgressTextEl.textContent = `${missionProgress}%`;
    hudProgressBarEl.style.width = `${missionProgress}%`;

    hudStatusEl.className = "hud-badge";
    if (isDetected) {
      hudStatusEl.textContent = "DETECTED";
      hudStatusEl.classList.add("status-detected");
    } else if (inSafeZone) {
      hudStatusEl.textContent = "SAFE ZONE";
      hudStatusEl.classList.add("status-safe");
    } else {
      hudStatusEl.textContent = "STEALTH";
      hudStatusEl.classList.add("status-stealth");
    }
  }

  function checkWinCondition() {
    if (
      player.x >= finishZone.x &&
      player.x <= finishZone.x + finishZone.w &&
      player.y >= finishZone.y &&
      player.y <= finishZone.y + finishZone.h
    ) {
      playWinSound();
      setGameState("won");
    }
  }

  function isPlayerInSafeZone() {
    for (const sz of safeZones) {
      if (
        player.x >= sz.x &&
        player.x <= sz.x + sz.w &&
        player.y >= sz.y &&
        player.y <= sz.y + sz.h
      ) {
        return true;
      }
    }
    return false;
  }

  function checkCameraDetection(dt) {
    inSafeZone = isPlayerInSafeZone();
    isDetected = false;

    for (const cam of aerialCameras) {
      const dist = Math.hypot(player.x - cam.x, player.y - cam.y);
      if (!inSafeZone && dist <= cam.detectionRadius + player.radius * 0.6) {
        isDetected = true;
        cam.alertActive = true;
      } else {
        cam.alertActive = false;
      }
    }

    if (isDetected) {
      alertAnimTime += dt * 8;
      playAlertSound();
      setGameState("lost");
      updateHUD();
    } else {
      alertAnimTime = 0;
    }
  }

  function updateAerialCameras(dt) {
    for (const cam of aerialCameras) {
      cam.x += cam.vx * dt;
      cam.y += cam.vy * dt;

      // Change horizontal direction at assigned patrol boundaries
      if (cam.x <= cam.patrolBounds.minX) {
        cam.x = cam.patrolBounds.minX;
        cam.vx = Math.abs(cam.vx);
      } else if (cam.x >= cam.patrolBounds.maxX) {
        cam.x = cam.patrolBounds.maxX;
        cam.vx = -Math.abs(cam.vx);
      }

      // Change vertical direction at assigned patrol boundaries
      if (cam.y <= cam.patrolBounds.minY) {
        cam.y = cam.patrolBounds.minY;
        cam.vy = Math.abs(cam.vy);
      } else if (cam.y >= cam.patrolBounds.maxY) {
        cam.y = cam.patrolBounds.maxY;
        cam.vy = -Math.abs(cam.vy);
      }

      cam.rotorAngle += dt * (cam.rotorSpeed || 18);
      cam.scanAngle += dt * (cam.scanSpeed || 2.2);
    }
  }

  function drawAerialCameras() {
    for (const cam of aerialCameras) {
      // Visible fictional detection radius
      ctx.save();
      ctx.translate(cam.x, cam.y);

      const scanGrad = ctx.createRadialGradient(0, 0, 8, 0, 0, cam.detectionRadius);
      if (cam.alertActive) {
        scanGrad.addColorStop(0, "rgba(239, 68, 68, 0.42)");
        scanGrad.addColorStop(0.75, "rgba(239, 68, 68, 0.22)");
        scanGrad.addColorStop(1, "rgba(239, 68, 68, 0.06)");
      } else {
        scanGrad.addColorStop(0, "rgba(239, 68, 68, 0.22)");
        scanGrad.addColorStop(0.75, "rgba(239, 68, 68, 0.09)");
        scanGrad.addColorStop(1, "rgba(239, 68, 68, 0.02)");
      }

      ctx.fillStyle = scanGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cam.detectionRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = cam.alertActive
        ? "rgba(248, 113, 113, 0.9)"
        : "rgba(239, 68, 68, 0.45)";
      ctx.lineWidth = cam.alertActive ? 2.2 : 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, cam.detectionRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Rotating radar sweep indicator
      ctx.save();
      ctx.rotate(cam.scanAngle);
      ctx.fillStyle = "rgba(239, 68, 68, 0.16)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, cam.detectionRadius, -0.35, 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Drone drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(5, 8, cam.radius, cam.radius * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Quad-rotor arms
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 3;
      const armOffset = 12;
      ctx.beginPath();
      ctx.moveTo(-armOffset, -armOffset);
      ctx.lineTo(armOffset, armOffset);
      ctx.moveTo(armOffset, -armOffset);
      ctx.lineTo(-armOffset, armOffset);
      ctx.stroke();

      // Spinning rotors at each arm tip
      const rotorPositions = [
        [-armOffset, -armOffset],
        [armOffset, -armOffset],
        [armOffset, armOffset],
        [-armOffset, armOffset]
      ];
      for (const [rx, ry] of rotorPositions) {
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(cam.rotorAngle);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.7)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Central camera body
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Camera lens + rotating status indicator
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  // Keyboard input state (Arrow keys + WASD)
  const keys = new Set();

  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", "w", "a", "s", "d"].includes(key)) {
      e.preventDefault();
      keys.add(key);
    }
    if (key === "escape" || key === "p") {
      if (gameState === "playing") {
        setGameState("paused");
      } else if (gameState === "paused") {
        setGameState("playing");
      }
    }
    if ((key === "r" || key === " ") && (gameState === "won" || gameState === "lost")) {
      e.preventDefault();
      resetGame();
    }
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  // Accurate AABB rectangle-based collision resolution for player vs solid obstacles
  function resolveRectRectCollision(entity, rect) {
    const half = entity.radius;
    const pLeft = entity.x - half;
    const pRight = entity.x + half;
    const pTop = entity.y - half;
    const pBottom = entity.y + half;

    const rLeft = rect.x;
    const rRight = rect.x + rect.w;
    const rTop = rect.y;
    const rBottom = rect.y + rect.h;

    if (pRight <= rLeft || pLeft >= rRight || pBottom <= rTop || pTop >= rBottom) {
      return;
    }

    const overlapLeft = pRight - rLeft;
    const overlapRight = rRight - pLeft;
    const overlapTop = pBottom - rTop;
    const overlapBottom = rBottom - pTop;

    const minOverlapX = Math.min(overlapLeft, overlapRight);
    const minOverlapY = Math.min(overlapTop, overlapBottom);

    if (minOverlapX < minOverlapY) {
      entity.x += overlapLeft < overlapRight ? -overlapLeft : overlapRight;
      entity.vx = 0;
    } else {
      entity.y += overlapTop < overlapBottom ? -overlapTop : overlapBottom;
      entity.vy = 0;
    }
  }

  function updatePlayer(dt) {
    let moveX = 0;
    let moveY = 0;

    if (keys.has("arrowup") || keys.has("w")) moveY -= 1;
    if (keys.has("arrowdown") || keys.has("s")) moveY += 1;
    if (keys.has("arrowleft") || keys.has("a")) moveX -= 1;
    if (keys.has("arrowright") || keys.has("d")) moveX += 1;

    const hasInput = moveX !== 0 || moveY !== 0;

    // Normalize diagonal input so diagonal movement has no speed advantage
    if (hasInput) {
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;
    }

    const targetVx = moveX * player.speed;
    const targetVy = moveY * player.speed;
    const blend = 1 - Math.exp(-player.accel * dt);

    player.vx += (targetVx - player.vx) * blend;
    player.vy += (targetVy - player.vy) * blend;

    // Snap tiny residual velocity to zero
    if (Math.hypot(player.vx, player.vy) < 1 && !hasInput) {
      player.vx = 0;
      player.vy = 0;
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;

    const currentSpeed = Math.hypot(player.vx, player.vy);
    player.isMoving = currentSpeed > 5;

    if (player.isMoving) {
      player.angle = Math.atan2(player.vy, player.vx);
      player.animTime += dt * (currentSpeed / 18);
      stepSoundCooldown -= dt;
      if (stepSoundCooldown <= 0) {
        playTone(130, 0.04, "sine", 0.025);
        spawnStepParticle(player.x, player.y);
        stepSoundCooldown = 0.24;
      }
    } else {
      player.animTime = 0;
      stepSoundCooldown = 0;
    }

    // Keep player within boundary walls
    const minX = WALL_THICKNESS + player.radius;
    const maxX = WORLD_WIDTH - WALL_THICKNESS - player.radius;
    const minY = WALL_THICKNESS + player.radius;
    const maxY = WORLD_HEIGHT - WALL_THICKNESS - player.radius;

    player.x = Math.max(minX, Math.min(maxX, player.x));
    player.y = Math.max(minY, Math.min(maxY, player.y));

    // Resolve AABB rectangle collisions with solid obstacles & moving blocks
    for (const obs of obstacles) {
      resolveRectRectCollision(player, obs);
    }
    for (const mb of movingBlocks) {
      resolveRectRectCollision(player, mb);
    }
  }

  function drawPlayer() {
    const stride = player.isMoving ? Math.sin(player.animTime) * 4 : 0;
    const bob = player.isMoving ? Math.abs(Math.cos(player.animTime)) * 1.2 : 0;

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Drop shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(2, 3, player.radius, player.radius * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pulsing alert indicator around player when detected
    if (isDetected) {
      const pulse = 0.5 + 0.5 * Math.sin(alertAnimTime);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + pulse * 0.5})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, player.radius + 6 + pulse * 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Animated feet/legs
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.ellipse(stride, -7, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(-stride, 7, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stealth suit torso/shoulders
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9 + bob * 0.3, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Helmet / head
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(2, 0, 7, 0, Math.PI * 2);
    ctx.fill();

    // Night-vision visor accent
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(5, -4, 3.5, 8);

    ctx.restore();
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);

    // Scale logical 960x540 world to fit the physical canvas
    const scaleX = (rect.width * dpr) / WORLD_WIDTH;
    const scaleY = (rect.height * dpr) / WORLD_HEIGHT;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  }

  function drawGrassyGround() {
    // Deep night-stealth grass base
    ctx.fillStyle = "#0e1c16";
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Subtle organic grass patches
    ctx.fillStyle = "rgba(28, 56, 40, 0.35)";
    for (const patch of grassPatches) {
      ctx.beginPath();
      ctx.arc(patch.x, patch.y, patch.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Faint tactical grid overlay
    ctx.strokeStyle = "rgba(56, 189, 248, 0.04)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_WIDTH; x += 40) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, WORLD_HEIGHT);
    }
    for (let y = 0; y <= WORLD_HEIGHT; y += 40) {
      ctx.moveTo(0, y);
      ctx.lineTo(WORLD_WIDTH, y);
    }
    ctx.stroke();
  }

  function drawConcretePathways() {
    for (const p of pathways) {
      // Outer curb shadow
      ctx.fillStyle = "#141a22";
      ctx.fillRect(p.x - 2, p.y - 2, p.w + 4, p.h + 4);

      // Concrete surface
      ctx.fillStyle = "#222b36";
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Subtle inner edge highlight
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x + 1, p.y + 1, p.w - 2, p.h - 2);
    }

    // Tactical dashed center line on main horizontal path
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(125, 270);
    ctx.lineTo(835, 270);
    ctx.stroke();
    ctx.restore();
  }

  function drawZone(zone, fillColor, borderColor, textColor) {
    ctx.fillStyle = fillColor;
    ctx.fillRect(zone.x, zone.y, zone.w, zone.h);

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(zone.x, zone.y, zone.w, zone.h);

    // Corner brackets for stealth HUD feel
    const c = 10;
    ctx.strokeStyle = textColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(zone.x, zone.y + c);
    ctx.lineTo(zone.x, zone.y);
    ctx.lineTo(zone.x + c, zone.y);
    // Top-right
    ctx.moveTo(zone.x + zone.w - c, zone.y);
    ctx.lineTo(zone.x + zone.w, zone.y);
    ctx.lineTo(zone.x + zone.w, zone.y + c);
    // Bottom-left
    ctx.moveTo(zone.x, zone.y + zone.h - c);
    ctx.lineTo(zone.x, zone.y + zone.h);
    ctx.lineTo(zone.x + c, zone.y + zone.h);
    // Bottom-right
    ctx.moveTo(zone.x + zone.w - c, zone.y + zone.h);
    ctx.lineTo(zone.x + zone.w, zone.y + zone.h);
    ctx.lineTo(zone.x + zone.w, zone.y + zone.h - c);
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = "700 12px 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(zone.label, zone.x + zone.w / 2, zone.y + zone.h / 2);
  }

  function drawSafeZones(now) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.003);
    for (const sz of safeZones) {
      const playerInside =
        player.x >= sz.x &&
        player.x <= sz.x + sz.w &&
        player.y >= sz.y &&
        player.y <= sz.y + sz.h;

      ctx.save();
      ctx.fillStyle = playerInside
        ? `rgba(45, 212, 191, ${0.18 + pulse * 0.08})`
        : `rgba(45, 212, 191, ${0.07 + pulse * 0.04})`;
      ctx.fillRect(sz.x, sz.y, sz.w, sz.h);

      ctx.strokeStyle = playerInside
        ? "rgba(94, 234, 212, 0.85)"
        : "rgba(45, 212, 191, 0.42)";
      ctx.lineWidth = playerInside ? 2 : 1.2;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(sz.x, sz.y, sz.w, sz.h);
      ctx.setLineDash([]);

      ctx.fillStyle = playerInside ? "#99f6e4" : "rgba(94, 234, 212, 0.65)";
      ctx.font = "700 10px 'Segoe UI', Roboto, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sz.label, sz.x + sz.w / 2, sz.y + 12);
      ctx.restore();
    }
  }

  function drawObstacles() {
    for (const obs of obstacles) {
      // Top-down drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(obs.x + 4, obs.y + 5, obs.w, obs.h);

      if (obs.type === "crate") {
        ctx.fillStyle = "#2b3544";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

        // Crate cross-brace detail
        ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
        ctx.beginPath();
        ctx.moveTo(obs.x + 4, obs.y + 4);
        ctx.lineTo(obs.x + obs.w - 4, obs.y + obs.h - 4);
        ctx.moveTo(obs.x + obs.w - 4, obs.y + 4);
        ctx.lineTo(obs.x + 4, obs.y + obs.h - 4);
        ctx.stroke();
      } else if (obs.type === "barrier") {
        // Concrete tactical barrier
        ctx.fillStyle = "#334155";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

        // Hazard stripe accent
        ctx.fillStyle = "rgba(245, 158, 11, 0.55)";
        ctx.fillRect(obs.x + 6, obs.y + obs.h / 2 - 2, obs.w - 12, 4);
      } else if (obs.type === "wall") {
        // Solid interior wall
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

        ctx.fillStyle = "rgba(148, 163, 184, 0.12)";
        ctx.fillRect(obs.x + 4, obs.y + 4, obs.w - 8, obs.h - 8);
      } else if (obs.type === "pillar") {
        // Decorative stealth comms/sensor structure
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.2;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        ctx.beginPath();
        ctx.arc(obs.x + obs.w / 2, obs.y + obs.h / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawBoundaryWalls() {
    ctx.fillStyle = "#111827";
    // Top, Bottom, Left, Right
    ctx.fillRect(0, 0, WORLD_WIDTH, WALL_THICKNESS);
    ctx.fillRect(0, WORLD_HEIGHT - WALL_THICKNESS, WORLD_WIDTH, WALL_THICKNESS);
    ctx.fillRect(0, 0, WALL_THICKNESS, WORLD_HEIGHT);
    ctx.fillRect(WORLD_WIDTH - WALL_THICKNESS, 0, WALL_THICKNESS, WORLD_HEIGHT);

    // Inner perimeter trim
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      WALL_THICKNESS,
      WALL_THICKNESS,
      WORLD_WIDTH - WALL_THICKNESS * 2,
      WORLD_HEIGHT - WALL_THICKNESS * 2
    );
  }

  function drawStealthVignette() {
    const gradient = ctx.createRadialGradient(
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2,
      WORLD_HEIGHT * 0.35,
      WORLD_WIDTH / 2,
      WORLD_HEIGHT / 2,
      WORLD_WIDTH * 0.65
    );
    gradient.addColorStop(0, "rgba(0, 0, 0, 0)");
    gradient.addColorStop(1, "rgba(3, 7, 14, 0.55)");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  function drawDetectionHUD() {
    ctx.save();

    // Temporary pulsing alert border around the playable area
    if (isDetected) {
      const pulse = 0.5 + 0.5 * Math.sin(alertAnimTime);
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.25 + pulse * 0.45})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(
        WALL_THICKNESS + 3,
        WALL_THICKNESS + 3,
        WORLD_WIDTH - (WALL_THICKNESS + 3) * 2,
        WORLD_HEIGHT - (WALL_THICKNESS + 3) * 2
      );
    }

    ctx.fillStyle = isDetected
      ? "rgba(127, 29, 29, 0.88)"
      : inSafeZone
        ? "rgba(19, 78, 74, 0.85)"
        : "rgba(15, 23, 42, 0.78)";
    ctx.strokeStyle = isDetected ? "#ef4444" : inSafeZone ? "#2dd4bf" : "#334155";
    ctx.lineWidth = 1.5;
    ctx.fillRect(WORLD_WIDTH / 2 - 115, 26, 230, 28);
    ctx.strokeRect(WORLD_WIDTH / 2 - 115, 26, 230, 28);

    ctx.fillStyle = isDetected ? "#fca5a5" : inSafeZone ? "#99f6e4" : "#38bdf8";
    ctx.font = "700 12px 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      isDetected
        ? "ALERT // PLAYER DETECTED"
        : inSafeZone
          ? "STATUS // SAFE ZONE"
          : "STATUS // STEALTH",
      WORLD_WIDTH / 2,
      40
    );

    if (isDetected) {
      ctx.fillStyle = "#fecaca";
      ctx.font = "600 12px 'Segoe UI', Roboto, sans-serif";
      ctx.fillText(
        "WARNING: AERIAL CAMERA DETECTED YOU — EVADE!",
        WORLD_WIDTH / 2,
        68
      );
    }

    ctx.restore();
  }

  function drawTrainingInstructions() {
    if (currentLevel !== 1 || gameState !== "playing") return;

    ctx.save();
    ctx.fillStyle = "rgba(10, 15, 24, 0.72)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
    ctx.lineWidth = 1;
    ctx.fillRect(28, WORLD_HEIGHT - 54, WORLD_WIDTH - 56, 28);
    ctx.strokeRect(28, WORLD_HEIGHT - 54, WORLD_WIDTH - 56, 28);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 12px 'Segoe UI', Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      "TRAINING: Move with WASD / Arrows  |  Avoid the red drone scan  |  Use teal SAFE zones for cover  |  Reach EXTRACT",
      WORLD_WIDTH / 2,
      WORLD_HEIGHT - 40
    );
    ctx.restore();
  }

  function drawGameOverlay() {
    // Handled by #gameOverlay DOM modal for interactive buttons
  }

  let lastTime = performance.now();

  function render(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (gameState === "playing") {
      elapsedTime += dt;
      updateMovingBlocks(dt);
      updatePlayer(dt);
      updateParticles(dt);
      updateAerialCameras(dt);
      checkCameraDetection(dt);
      checkWinCondition();
    } else if (gameState === "lost") {
      alertAnimTime += dt * 8;
    }
    updateHUD();

    drawGrassyGround();
    drawConcretePathways();
    drawZone(
      startZone,
      "rgba(56, 189, 248, 0.14)",
      "rgba(56, 189, 248, 0.6)",
      "#38bdf8"
    );
    drawZone(
      finishZone,
      "rgba(34, 197, 94, 0.14)",
      "rgba(34, 197, 94, 0.65)",
      "#4ade80"
    );
    drawSafeZones(now);
    drawObstacles();
    drawMovingBlocks();
    drawParticles();
    drawPlayer();
    drawAerialCameras();
    drawBoundaryWalls();
    drawStealthVignette();
    drawDetectionHUD();
    drawTrainingInstructions();
    drawGameOverlay();

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  setGameState("menu");
  requestAnimationFrame(render);
})();
