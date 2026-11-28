(function () {
  const root = document.getElementById("water-game");
  if (!root) return;

  const SCENARIOS = [
    { text: "დილის შხაპი", good: { label: "5 წუთიანი შხაპი", liters: 45 }, bad: { label: "20 წუთიანი აბაზანა", liters: 150 } },
    { text: "კბილების გახეხვა", good: { label: "ონკანი დახურული ხეხვის დროს", liters: 2 }, bad: { label: "ონკანი ღიაა მთელი დროის განმავლობაში", liters: 20 } },
    { text: "ჭურჭლის დაბანა", good: { label: "ჭურჭლის სარეცხი მანქანა სავსე ტვირთით", liters: 20 }, bad: { label: "ონკანის ქვეშ ცალ-ცალკე დაბანა", liters: 60 } },
    { text: "ბაღის მორწყვა", good: { label: "ადრე დილით/გვიან საღამოს რწყვა", liters: 30 }, bad: { label: "შუადღეს რწყვა ცხელ მზეზე", liters: 80 } },
    { text: "მანქანის რეცხვა", good: { label: "ვედროთი რეცხვა", liters: 40 }, bad: { label: "შლანგით მუდმივი დინებით რეცხვა", liters: 200 } },
    { text: "წყლის დაჟონვა", good: { label: "მილის სწრაფად შეკეთება", liters: 5 }, bad: { label: "დაჟონვის იგნორირება ერთი დღით", liters: 100 } },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const BUDGET = 300;
  const startScreen = document.getElementById("w-start-screen");
  const playScreen = document.getElementById("w-play-screen");
  const endScreen = document.getElementById("w-end-screen");
  const scenarioEl = document.getElementById("w-scenario");
  const optsEl = document.getElementById("w-options");
  const feedback = document.getElementById("w-feedback");
  const roundEl = document.getElementById("w-round");
  const totalEl = document.getElementById("w-total");
  const usedEl = document.getElementById("w-used");
  const budgetEl = document.getElementById("w-budget");
  const levelBar = document.getElementById("w-level-bar");
  const levelLabel = document.getElementById("w-level-label");

  let order = [];
  let idx = 0;
  let used = 0;
  let goodChoices = 0;

  function shuffledScenarios() { return [...SCENARIOS].sort(() => Math.random() - 0.5); }

  function updateMeter() {
    const pct = Math.min(100, Math.round((used / BUDGET) * 100));
    levelBar.style.width = pct + "%";
    levelLabel.textContent = pct + "%";
    levelBar.style.background = pct > 90 ? "var(--coral-500)" : "linear-gradient(90deg, var(--river-500), var(--forest-500))";
    usedEl.textContent = used;
  }

  function renderRound() {
    if (idx >= order.length) return endGame();
    const s = order[idx];
    roundEl.textContent = idx + 1;
    scenarioEl.textContent = s.text;
    feedback.textContent = "";
    optsEl.innerHTML = "";
    [s.good, s.bad].sort(() => Math.random() - 0.5).forEach((choice) => {
      const btn = document.createElement("button");
      btn.className = "btn btn-secondary";
      btn.textContent = `${choice.label} (~${choice.liters}ლ)`;
      btn.addEventListener("click", () => choose(choice === s.good, choice.liters, btn));
      optsEl.appendChild(btn);
    });
  }

  function choose(isGood, liters, btn) {
    optsEl.querySelectorAll("button").forEach((b) => (b.disabled = true));
    used += liters;
    updateMeter();
    if (isGood) {
      goodChoices += 1;
      feedback.textContent = "წყალდამზოგი არჩევანი! 💧";
      feedback.className = "game-feedback good pop";
      btn.style.background = "var(--forest-300)";
    } else {
      feedback.textContent = "ეს არჩევანი ბევრ წყალს ხარჯავს.";
      feedback.className = "game-feedback bad shake";
      btn.style.background = "#ffc3c1";
    }
    idx += 1;
    setTimeout(renderRound, 700);
  }

  async function endGame() {
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const withinBudget = used <= BUDGET;
    const efficiency = Math.max(0, 1 - used / (BUDGET * 1.6));
    const score = Math.round(Math.min(1, efficiency + goodChoices / order.length * 0.3) * maxScore);
    const success = goodChoices >= order.length * 0.6 && withinBudget;
    document.getElementById("w-end-title").textContent = success ? "შესანიშნავი წყალდამზოგველი! 💧" : "შეგიძლია უკეთესადაც!";
    document.getElementById("w-end-desc").textContent =
      `გამოიყენე ${used}ლ ${BUDGET}ლ ბიუჯეტიდან, ${goodChoices}/${order.length} სწორი არჩევანით — ${score} ქულა.`;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  document.getElementById("w-start-btn").addEventListener("click", () => {
    order = shuffledScenarios();
    totalEl.textContent = order.length;
    budgetEl.textContent = BUDGET;
    idx = 0; used = 0; goodChoices = 0;
    updateMeter();
    startScreen.style.display = "none";
    playScreen.style.display = "flex";
    playScreen.style.flexDirection = "column";
    playScreen.style.gap = "1rem";
    renderRound();
  });

  document.getElementById("w-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
