(() => {
  const container = document.getElementById("game-container");
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    width = rect.width;
    height = rect.height;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawStealthGrid() {
    const gridSize = 40;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = 0; x <= width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  function render() {
    ctx.fillStyle = "#080d16";
    ctx.fillRect(0, 0, width, height);

    drawStealthGrid();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 28px 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("DRONE-AVOIDER", width / 2, height / 2 - 14);

    ctx.fillStyle = "rgba(56, 189, 248, 0.75)";
    ctx.font = "500 13px 'Segoe UI', Roboto, sans-serif";
    ctx.fillText("PHASE 1 // STEALTH SYSTEM INITIALIZED", width / 2, height / 2 + 18);

    requestAnimationFrame(render);
  }

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
  requestAnimationFrame(render);
})();
