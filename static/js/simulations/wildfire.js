(function () {
  const root = document.getElementById("wf-sim");
  if (!root) return;

  const SIZE = 20;
  const gridEl = document.getElementById("wf-grid");
  const tempSlider = document.getElementById("wf-temp");
  const windSlider = document.getElementById("wf-wind");
  const drySlider = document.getElementById("wf-dry");
  const burnedEl = document.getElementById("wf-burned");
  const feedback = document.getElementById("wf-feedback");

  // cell states: 0 = tree, 1 = burning, 2 = burned
  let grid = [];
  let cells = [];
  let running = false;
  let loop = null;

  function buildGrid() {
    gridEl.innerHTML = "";
    grid = [];
    cells = [];
    for (let y = 0; y < SIZE; y++) {
      const row = [];
      const cellRow = [];
      for (let x = 0; x < SIZE; x++) {
        row.push(0);
        const div = document.createElement("div");
        div.style.cssText = "aspect-ratio:1;background:#2fa96b;border-radius:2px;";
        gridEl.appendChild(div);
        cellRow.push(div);
      }
      grid.push(row);
      cells.push(cellRow);
    }
  }

  function paint() {
    let burning = 0, burned = 0, total = SIZE * SIZE;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const v = grid[y][x];
        const el = cells[y][x];
        if (v === 0) el.style.background = "#2fa96b";
        else if (v === 1) { el.style.background = "#ef6461"; burning++; }
        else { el.style.background = "#3a2c22"; burned++; }
      }
    }
    burnedEl.textContent = Math.round((burned / total) * 100);
    return { burning, burned, total };
  }

  [tempSlider, windSlider, drySlider].forEach((s) => {
    s.addEventListener("input", () => {
      document.getElementById(s.id + "-val").textContent = s.value;
    });
  });

  function spreadProbability() {
    const temp = parseInt(tempSlider.value, 10);
    const wind = parseInt(windSlider.value, 10);
    const dry = parseInt(drySlider.value, 10);
    // Normalize into a 0-0.9 probability that a burning neighbor ignites a tree this tick.
    return Math.min(0.9, 0.05 + (temp - 15) / 100 + wind / 250 + dry / 200);
  }

  function step() {
    const p = spreadProbability();
    const wind = parseInt(windSlider.value, 10);
    const next = grid.map((row) => row.slice());
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        if (grid[y][x] === 1) {
          next[y][x] = 2; // burns out after one tick
          const neighbors = [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]];
          // wind pushes fire eastward more strongly
          neighbors.forEach(([ny, nx]) => {
            if (ny < 0 || ny >= SIZE || nx < 0 || nx >= SIZE) return;
            if (grid[ny][nx] !== 0) return;
            const windBoost = nx > x ? wind / 120 : 0;
            if (Math.random() < p + windBoost) next[ny][nx] = 1;
          });
        }
      }
    }
    grid = next;
    const stats = paint();
    if (stats.burning === 0) {
      running = false;
      clearInterval(loop);
      const pctBurned = Math.round((stats.burned / stats.total) * 100);
      feedback.textContent = pctBurned > 50
        ? `🚨 ხანძარი ჩაქრა — ${pctBurned}% ტყე დაიწვა.`
        : `ხანძარი ჩაქრა — მხოლოდ ${pctBurned}% დაიწვა. კარგი კონტროლი!`;
      feedback.className = pctBurned > 50 ? "game-feedback bad" : "game-feedback good";
    }
  }

  document.getElementById("wf-start").addEventListener("click", () => {
    if (running) return;
    // ignite a random tree near the center-left if nothing is burning yet
    const alreadyBurning = grid.some((row) => row.includes(1));
    if (!alreadyBurning) {
      grid[Math.floor(SIZE / 2)][2] = 1;
    }
    running = true;
    feedback.textContent = "ხანძარი ვრცელდება...";
    feedback.className = "game-feedback";
    loop = setInterval(step, 300);
  });

  document.getElementById("wf-pause").addEventListener("click", () => {
    running = false;
    clearInterval(loop);
  });

  document.getElementById("wf-reset").addEventListener("click", async () => {
    running = false;
    clearInterval(loop);
    buildGrid();
    paint();
    feedback.textContent = "";
    if (window.Eco) {
      try {
        await Eco.postJSON(`/simulations/${root.dataset.slug}/log/`, {
          parameters: {
            temp: tempSlider.value, wind: windSlider.value, dryness: drySlider.value,
          }, outcome_summary: "Wildfire simulation reset",
        });
      } catch (e) {}
    }
  });

  buildGrid();
  paint();
})();
