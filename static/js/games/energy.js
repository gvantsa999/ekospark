(function () {
  const root = document.getElementById("energy-game");
  if (!root) return;

  const SCENARIOS = [
    { text: "სახლის განათება", good: { label: "LED ნათურები", kwh: 2 }, bad: { label: "ვარვარა ნათურები", kwh: 8 } },
    { text: "ტელევიზორის გამოყენება", good: { label: "გამორთვა როცა არავინ უყურებს", kwh: 1 }, bad: { label: "მუდმივად ჩართული ლოდინის რეჟიმში", kwh: 5 } },
    { text: "გათბობა", good: { label: "თერმოსტატის ზომიერი დაყენება", kwh: 6 }, bad: { label: "მაქსიმალურ სიმძლავრეზე მთელი დღე", kwh: 15 } },
    { text: "სარეცხი მანქანა", good: { label: "სავსე ტვირთით ცივ წყალზე", kwh: 3 }, bad: { label: "ნახევარტვირთით ცხელ წყალზე", kwh: 9 } },
    { text: "კომპიუტერი", good: { label: "ძილის რეჟიმი უქმეობისას", kwh: 1 }, bad: { label: "ეკრანმზოგი მთელი ღამით", kwh: 4 } },
    { text: "კონდიციონერი", good: { label: "24°C-ზე დაყენება", kwh: 5 }, bad: { label: "18°C-ზე მთელი დღით", kwh: 14 } },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const BUDGET = 25;
  const startScreen = document.getElementById("e-start-screen");
  const playScreen = document.getElementById("e-play-screen");
  const endScreen = document.getElementById("e-end-screen");
  const scenarioEl = document.getElementById("e-scenario");
  const optsEl = document.getElementById("e-options");
  const feedback = document.getElementById("e-feedback");
  const roundEl = document.getElementById("e-round");
  const totalEl = document.getElementById("e-total");
  const usedEl = document.getElementById("e-used");
  const budgetEl = document.getElementById("e-budget");
  const levelBar = document.getElementById("e-level-bar");
  const levelLabel = document.getElementById("e-level-label");

  let order = [];
  let idx = 0;
  let used = 0;
  let goodChoices = 0;

  function shuffledScenarios() { return [...SCENARIOS].sort(() => Math.random() - 0.5); }

  function updateMeter() {
    const pct = Math.min(100, Math.round((used / BUDGET) * 100));
    levelBar.style.width = pct + "%";
    levelLabel.textContent = pct + "%";
    levelBar.style.background = pct > 90 ? "var(--coral-500)" : "linear-gradient(90deg, var(--sun-500), var(--forest-500))";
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
      btn.textContent = `${choice.label} (~${choice.kwh}kWh)`;
      btn.addEventListener("click", () => choose(choice === s.good, choice.kwh, btn));
      optsEl.appendChild(btn);
    });
  }

  function choose(isGood, kwh, btn) {
    optsEl.querySelectorAll("button").forEach((b) => (b.disabled = true));
    used += kwh;
    updateMeter();
    if (isGood) {
      goodChoices += 1;
      feedback.textContent = "ენერგოეფექტური არჩევანი! ⚡";
      feedback.className = "game-feedback good pop";
      btn.style.background = "var(--forest-300)";
    } else {
      feedback.textContent = "ეს ხარჯავს ბევრ ენერგიას.";
      feedback.className = "game-feedback bad shake";
      btn.style.background = "#ffc3c1";
    }
    idx += 1;
    setTimeout(renderRound, 700);
  }

  async function endGame() {
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const efficiency = Math.max(0, 1 - used / (BUDGET * 1.6));
    const score = Math.round(Math.min(1, efficiency + goodChoices / order.length * 0.3) * maxScore);
    const success = goodChoices >= order.length * 0.6;
    document.getElementById("e-end-title").textContent = success ? "ენერგოეფექტური ქალაქი! ⚡" : "შეგიძლია უკეთესადაც!";
    document.getElementById("e-end-desc").textContent =
      `გამოიყენე ${used}kWh ${BUDGET}kWh ბიუჯეტიდან, ${goodChoices}/${order.length} სწორი არჩევანით — ${score} ქულა.`;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  document.getElementById("e-start-btn").addEventListener("click", () => {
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

  document.getElementById("e-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
