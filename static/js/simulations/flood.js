(function () {
  const root = document.getElementById("flood-sim");
  if (!root) return;

  const rainSlider = document.getElementById("fl-rain");
  const rainVal = document.getElementById("fl-rain-val");
  const levelLabel = document.getElementById("fl-level");
  const water = document.getElementById("fl-water");
  const feedback = document.getElementById("fl-feedback");

  let riverLevel = 0; // 0-100
  let running = false;
  let loop = null;

  function step() {
    const rain = parseInt(rainSlider.value, 10);
    // river level rises toward an equilibrium proportional to rainfall, with slow natural drainage
    const target = rain; // 0-100
    riverLevel += (target - riverLevel) * 0.04;
    riverLevel = Math.max(0, Math.min(100, riverLevel));
    render();
  }

  function render() {
    levelLabel.textContent = Math.round(riverLevel);
    // water rect grows from y=200 upward as level rises (max height 140 covering the houses)
    const height = 20 + (riverLevel / 100) * 140;
    water.setAttribute("y", 220 - height);
    water.setAttribute("height", height);

    if (riverLevel > 75) {
      feedback.textContent = "⚠️ კრიტიკული დატბორვა — ზონები საშიშროებაშია!";
      feedback.className = "game-feedback bad";
    } else if (riverLevel > 45) {
      feedback.textContent = "მდინარის დონე მაღლდება — გააკონტროლე ვითარება.";
      feedback.className = "game-feedback";
      feedback.style.color = "var(--sun-500)";
    } else {
      feedback.textContent = "მდინარის დონე უსაფრთხოა.";
      feedback.className = "game-feedback good";
    }
  }

  rainSlider.addEventListener("input", () => {
    rainVal.textContent = rainSlider.value;
  });

  document.getElementById("fl-start").addEventListener("click", () => {
    if (running) return;
    running = true;
    loop = setInterval(step, 200);
  });
  document.getElementById("fl-pause").addEventListener("click", () => {
    running = false;
    clearInterval(loop);
  });
  document.getElementById("fl-reset").addEventListener("click", async () => {
    running = false;
    clearInterval(loop);
    riverLevel = 0;
    rainSlider.value = 30;
    rainVal.textContent = 30;
    render();
    if (window.Eco) {
      try {
        await Eco.postJSON(`/simulations/${root.dataset.slug || "flood"}/log/`, {
          parameters: { rain: rainSlider.value }, outcome_summary: "Flood simulation reset",
        });
      } catch (e) {}
    }
  });

  render();
})();
