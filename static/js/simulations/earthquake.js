(function () {
  const root = document.getElementById("eq-sim");
  if (!root) return;

  const magSlider = document.getElementById("eq-mag");
  const magVal = document.getElementById("eq-mag-val");
  const damageEl = document.getElementById("eq-damage");
  const buildings = document.getElementById("eq-buildings");
  const feedback = document.getElementById("eq-feedback");

  let shaking = false;
  let shakeTimer = null;
  let damage = 0;

  function magnitude() {
    return (parseInt(magSlider.value, 10) / 10).toFixed(1);
  }

  magSlider.addEventListener("input", () => {
    magVal.textContent = magnitude();
  });

  function shakeStep() {
    const mag = parseFloat(magnitude());
    const intensity = Math.max(0, (mag - 3) * 3); // px amplitude
    const dx = (Math.random() - 0.5) * intensity;
    const dy = (Math.random() - 0.5) * intensity * 0.4;
    buildings.setAttribute("transform", `translate(${dx},${dy})`);

    // Damage accumulates faster with higher magnitude
    damage = Math.min(100, damage + Math.max(0, (mag - 4)) * 1.2);
    damageEl.textContent = Math.round(damage);

    if (damage > 70) {
      feedback.textContent = "🚨 მძიმე დაზიანება — შენობები კრიტიკულ მდგომარეობაშია!";
      feedback.className = "game-feedback bad";
    } else if (damage > 30) {
      feedback.textContent = "საშუალო დაზიანება შენიშნულია.";
      feedback.className = "game-feedback";
      feedback.style.color = "var(--sun-500)";
    } else {
      feedback.textContent = mag < 4 ? "მსუბუქი რხევა, დაზიანება მინიმალურია." : "რხევა გრძელდება...";
      feedback.className = "game-feedback good";
    }
  }

  document.getElementById("eq-start").addEventListener("click", () => {
    if (shaking) return;
    shaking = true;
    let ticks = 0;
    shakeTimer = setInterval(() => {
      shakeStep();
      ticks += 1;
      if (ticks > 40) {
        clearInterval(shakeTimer);
        shaking = false;
        buildings.setAttribute("transform", "translate(0,0)");
      }
    }, 80);
  });

  document.getElementById("eq-reset").addEventListener("click", async () => {
    clearInterval(shakeTimer);
    shaking = false;
    damage = 0;
    damageEl.textContent = "0";
    buildings.setAttribute("transform", "translate(0,0)");
    feedback.textContent = "";
    magSlider.value = 40;
    magVal.textContent = "4.0";
    if (window.Eco) {
      try {
        await Eco.postJSON(`/simulations/${root.dataset.slug}/log/`, {
          parameters: { magnitude: magnitude() }, outcome_summary: "Earthquake simulation reset",
        });
      } catch (e) {}
    }
  });
})();
