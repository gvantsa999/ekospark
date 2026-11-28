(function () {
  const root = document.getElementById("dr-sim");
  if (!root) return;

  const rainSlider = document.getElementById("dr-rain");
  const rainVal = document.getElementById("dr-rain-val");
  const dayEl = document.getElementById("dr-day");
  const levelBar = document.getElementById("dr-level-bar");
  const levelLabel = document.getElementById("dr-level-label");
  const iconEl = document.getElementById("dr-icon");
  const feedback = document.getElementById("dr-feedback");

  let day = 0;
  let water = 100;
  let running = false;
  let loop = null;
  const TOTAL_DAYS = 60;

  rainSlider.addEventListener("input", () => {
    rainVal.textContent = rainSlider.value;
  });

  function render() {
    dayEl.textContent = day;
    levelBar.style.width = Math.max(0, water) + "%";
    levelLabel.textContent = Math.round(Math.max(0, water)) + "%";
    if (water < 25) {
      iconEl.textContent = "🏜️";
      feedback.textContent = "🚨 მძიმე გვალვა — წყლის კრიტიკული დეფიციტი!";
      feedback.className = "game-feedback bad";
    } else if (water < 55) {
      iconEl.textContent = "🌵";
      feedback.textContent = "ზომიერი გვალვა — მოსავალი საფრთხეშია.";
      feedback.className = "game-feedback";
      feedback.style.color = "var(--sun-500)";
    } else {
      iconEl.textContent = "🌾";
      feedback.textContent = "წყლის მარაგი დამაკმაყოფილებელია.";
      feedback.className = "game-feedback good";
    }
  }

  function step() {
    day += 1;
    const rain = parseInt(rainSlider.value, 10); // 0-100, 50 = normal
    // Below-normal rain drains the reserve; above-normal slowly refills it.
    const delta = (rain - 50) / 12;
    water = Math.max(0, Math.min(100, water + delta));
    render();
    if (day >= TOTAL_DAYS) {
      running = false;
      clearInterval(loop);
    }
  }

  document.getElementById("dr-start").addEventListener("click", () => {
    if (running) return;
    running = true;
    loop = setInterval(step, 250);
  });
  document.getElementById("dr-pause").addEventListener("click", () => {
    running = false;
    clearInterval(loop);
  });
  document.getElementById("dr-reset").addEventListener("click", async () => {
    running = false;
    clearInterval(loop);
    day = 0; water = 100;
    rainSlider.value = 50; rainVal.textContent = 50;
    render();
    if (window.Eco) {
      try {
        await Eco.postJSON(`/simulations/${root.dataset.slug}/log/`, {
          parameters: { rain: rainSlider.value }, outcome_summary: "Drought simulation reset",
        });
      } catch (e) {}
    }
  });

  render();
})();
