(function () {
  const root = document.getElementById("ls-sim");
  if (!root) return;

  const rain = document.getElementById("ls-rain");
  const slope = document.getElementById("ls-slope");
  const soil = document.getElementById("ls-soil");
  const riskEl = document.getElementById("ls-risk");
  const slideEl = document.getElementById("ls-slide");
  const feedback = document.getElementById("ls-feedback");

  [rain, slope, soil].forEach((s) => {
    s.addEventListener("input", () => {
      document.getElementById(s.id + "-val").textContent = s.value;
    });
  });

  function calc() {
    const r = parseInt(rain.value, 10) / 100;
    const sl = parseInt(slope.value, 10) / 60;
    const so = parseInt(soil.value, 10) / 100;
    const risk = Math.round(Math.min(100, (r * 0.4 + sl * 0.35 + so * 0.25) * 100));
    riskEl.textContent = risk;
    slideEl.style.transition = "opacity .6s ease, transform .6s ease";
    slideEl.style.opacity = Math.min(1, risk / 70);
    slideEl.style.transform = risk > 60 ? "translate(10px, 20px)" : "translate(0,0)";

    if (risk > 70) {
      feedback.textContent = "🚨 მაღალი რისკი — შესაძლო მეწყერი!";
      feedback.className = "game-feedback bad";
    } else if (risk > 40) {
      feedback.textContent = "საშუალო რისკი — ყურადღება საჭიროა.";
      feedback.className = "game-feedback";
      feedback.style.color = "var(--sun-500)";
    } else {
      feedback.textContent = "დაბალი რისკი — ფერდობი სტაბილურია.";
      feedback.className = "game-feedback good";
    }
    return risk;
  }

  document.getElementById("ls-calc").addEventListener("click", async () => {
    const risk = calc();
    if (window.Eco) {
      try {
        await Eco.postJSON(`/simulations/${root.dataset.slug}/log/`, {
          parameters: { rain: rain.value, slope: slope.value, soil: soil.value },
          outcome_summary: `Landslide risk ${risk}%`,
        });
      } catch (e) {}
    }
  });

  document.getElementById("ls-reset").addEventListener("click", () => {
    rain.value = 30; slope.value = 30; soil.value = 40;
    [rain, slope, soil].forEach((s) => (document.getElementById(s.id + "-val").textContent = s.value));
    riskEl.textContent = "0";
    slideEl.style.opacity = 0;
    slideEl.style.transform = "translate(0,0)";
    feedback.textContent = "";
  });
})();
