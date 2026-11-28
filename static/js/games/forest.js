(function () {
  const root = document.getElementById("forest-game");
  if (!root) return;

  const THREATS = ["🔥", "🪓", "🗑️", "☠️"];
  const GOOD = ["🌱", "💧"];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const startScreen = document.getElementById("fg-start-screen");
  const playScreen = document.getElementById("fg-play-screen");
  const endScreen = document.getElementById("fg-end-screen");
  const arena = document.getElementById("fg-arena");
  const healthEl = document.getElementById("fg-health");
  const scoreEl = document.getElementById("fg-score");

  let health = 100;
  let score = 0;
  let spawnTimer = null;
  let gameTimer = null;
  let timeLeft = 25;
  let running = false;

  function spawnEntity() {
    if (!running) return;
    const isThreat = Math.random() < 0.7;
    const icon = isThreat
      ? THREATS[Math.floor(Math.random() * THREATS.length)]
      : GOOD[Math.floor(Math.random() * GOOD.length)];
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = icon;
    el.setAttribute("aria-label", isThreat ? "საფრთხე" : "დამხმარე");
    el.style.cssText = `position:absolute;font-size:2.2rem;background:none;border:none;cursor:pointer;
      left:${5 + Math.random() * 85}%;top:${5 + Math.random() * 80}%;transition:transform .15s ease;`;
    el.addEventListener("click", () => {
      if (isThreat) {
        score += Math.round(maxScore / 14);
        el.remove();
      } else {
        health = Math.min(100, health + 5);
        healthEl.textContent = health;
        el.remove();
      }
      scoreEl.textContent = score;
    });
    arena.appendChild(el);
    const life = isThreat ? 1800 : 2400;
    setTimeout(() => {
      if (el.isConnected) {
        if (isThreat) {
          health = Math.max(0, health - 8);
          healthEl.textContent = health;
          if (health <= 0) endGame();
        }
        el.remove();
      }
    }, life);
  }

  function tick() {
    timeLeft -= 1;
    if (timeLeft <= 0 || health <= 0) return endGame();
  }

  async function endGame() {
    running = false;
    clearInterval(spawnTimer);
    clearInterval(gameTimer);
    arena.innerHTML = "";
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const finalScore = Math.min(maxScore, score + Math.round(health / 2));
    const success = health > 40;
    document.getElementById("fg-end-title").textContent = success ? "ტყე გადარჩა! 🌲" : "ტყე დაზარალდა 😢";
    document.getElementById("fg-end-desc").textContent = `ტყის ჯანმრთელობა: ${health}% — ${finalScore} ქულა.`;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score: finalScore, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  document.getElementById("fg-start-btn").addEventListener("click", () => {
    health = 100; score = 0; timeLeft = 25; running = true;
    healthEl.textContent = health; scoreEl.textContent = score;
    startScreen.style.display = "none";
    playScreen.style.display = "block";
    arena.innerHTML = "";
    spawnTimer = setInterval(spawnEntity, 750);
    gameTimer = setInterval(tick, 1000);
  });

  document.getElementById("fg-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
