(() => {
  const container = document.getElementById("game-container");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // Logical coordinate space (16:9) for consistent layout across screen sizes
  const WORLD_WIDTH = 960;
  const WORLD_HEIGHT = 540;
  const WALL_THICKNESS = 18;

  // Environment layout definitions
  const pathways = [
    // Main horizontal concrete walkway connecting start to finish
    { x: 40, y: 235, w: 880, h: 70 },
    // Upper tactical bypass
    { x: 240, y: 95, w: 480, h: 52 },
    // Lower tactical bypass
    { x: 240, y: 393, w: 480, h: 52 },
    // Vertical connectors
    { x: 240, y: 95, w: 56, h: 350 },
    { x: 664, y: 95, w: 56, h: 350 }
  ];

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

  const obstacles = [
    // Small crates & concrete barriers
    { x: 170, y: 155, w: 42, h: 42, type: "crate" },
    { x: 170, y: 345, w: 42, h: 42, type: "crate" },
    { x: 375, y: 195, w: 64, h: 28, type: "barrier" },
    { x: 520, y: 317, w: 64, h: 28, type: "barrier" },
    { x: 455, y: 248, w: 50, h: 44, type: "crate" },
    { x: 755, y: 155, w: 42, h: 42, type: "crate" },
    { x: 755, y: 345, w: 42, h: 42, type: "crate" }
  ];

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

  function resizeCanvas() {
    const rect = container.getBoundingClientRect();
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
      } else {
        // Concrete tactical barrier
        ctx.fillStyle = "#334155";
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

        // Hazard stripe accent
        ctx.fillStyle = "rgba(245, 158, 11, 0.55)";
        ctx.fillRect(obs.x + 6, obs.y + obs.h / 2 - 2, obs.w - 12, 4);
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

  function render() {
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
    drawObstacles();
    drawBoundaryWalls();
    drawStealthVignette();

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  requestAnimationFrame(render);
})();
