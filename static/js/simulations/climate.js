(function () {
  const root = document.getElementById("cl-sim");
  if (!root) return;

  const emitSlider = document.getElementById("cl-emit");
  const emitVal = document.getElementById("cl-emit-val");
  const tempEl = document.getElementById("cl-temp");
  const yearEl = document.getElementById("cl-year");
  const yearBar = document.getElementById("cl-year-bar");
  const ice = document.getElementById("cl-ice");
  const sun = document.getElementById("cl-sun");
  const feedback = document.getElementById("cl-feedback");

  const START_YEAR = 2026;
  const END_YEAR = 2076;
  let year = START_YEAR;
  let temp = 0;
  let running = false;
  let loop = null;

  emitSlider.addEventListener("input", () => {
    emitVal.textContent = emitSlider.value;
  });

  function render() {
    yearEl.textContent = year;
    const pct = ((year - START_YEAR) / (END_YEAR - START_YEAR)) * 100;
    yearBar.style.width = pct + "%";
    tempEl.textContent = temp.toFixed(1);
    // ice cap shrinks as temperature rises
    const scale = Math.max(0.15, 1 - temp / 6);
    ice.setAttribute("transform", `translate(55,170) scale(${scale}) translate(-55,-170)`);
    sun.setAttribute("r", 24 + temp * 2);

    if (temp > 3) {
      feedback.textContent = "🚨 მკვეთრი დათბობა — ეკოსისტემები სერიოზულ სტრესს განიცდის.";
      feedback.className = "game-feedback bad";
    } else if (temp > 1.5) {
      feedback.textContent = "შესამჩნევი დათბობა — მყინვარები დნება უფრო სწრაფად.";
      feedback.className = "game-feedback";
      feedback.style.color = "var(--sun-500)";
    } else {
      feedback.textContent = "ტემპერატურის ზრდა კონტროლირებადია.";
      feedback.className = "game-feedback good";
    }
  }

  function step() {
    year += 1;
    const emissions = parseInt(emitSlider.value, 10) / 100; // 0-1
    temp += emissions * 0.09;
    render();
    if (year >= END_YEAR) {
      running = false;
      clearInterval(loop);
    }
  }

  document.getElementById("cl-start").addEventListener("click", () => {
    if (running) return;
    running = true;
    loop = setInterval(step, 200);
  });
  document.getElementById("cl-pause").addEventListener("click", () => {
    running = false;
    clearInterval(loop);
  });
  document.getElementById("cl-reset").addEventListener("click", async () => {
    running = false;
    clearInterval(loop);
    year = START_YEAR; temp = 0;
    emitSlider.value = 50; emitVal.textContent = 50;
    render();
    if (window.Eco) {
      try {
        await Eco.postJSON(`/simulations/${root.dataset.slug}/log/`, {
          parameters: { emissions: emitSlider.value }, outcome_summary: "Climate simulation reset",
        });
      } catch (e) {}
    }
  });

  render();
})();
