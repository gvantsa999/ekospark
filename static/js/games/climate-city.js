(function () {
  const root = document.getElementById("cc-game");
  if (!root) return;

  const SCENARIOS = [
    { text: "ტრანსპორტის პოლიტიკა", good: { label: "საზოგადოებრივი ტრანსპორტის განვითარება", delta: 12 }, bad: { label: "მეტი ავტომაგისტრალი მანქანებისთვის", delta: -8 } },
    { text: "ენერგიის წყარო", good: { label: "მზისა და ქარის ენერგია", delta: 15 }, bad: { label: "ქვანახშირის ელექტროსადგური", delta: -12 } },
    { text: "მწვანე სივრცეები", good: { label: "პარკებისა და ხეების დარგვა", delta: 10 }, bad: { label: "პარკების ასფალტირება პარკინგებად", delta: -10 } },
    { text: "წყალდიდობის მართვა", good: { label: "მდინარის სანაპიროების აღდგენა", delta: 12 }, bad: { label: "სანაპიროების ბეტონირება", delta: -9 } },
    { text: "შენობების სტანდარტები", good: { label: "ენერგოეფექტური შენობების მოთხოვნა", delta: 10 }, bad: { label: "სტანდარტების უგულებელყოფა", delta: -7 } },
    { text: "ნარჩენების მართვა", good: { label: "გადამუშავების პროგრამების გაფართოება", delta: 9 }, bad: { label: "ყველაფრის ნაგავსაყრელზე გატანა", delta: -8 } },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const startScreen = document.getElementById("cc-start-screen");
  const playScreen = document.getElementById("cc-play-screen");
  const endScreen = document.getElementById("cc-end-screen");
  const scenarioEl = document.getElementById("cc-scenario");
  const optsEl = document.getElementById("cc-options");
  const feedback = document.getElementById("cc-feedback");
  const roundEl = document.getElementById("cc-round");
  const totalEl = document.getElementById("cc-total");
  const resilienceEl = document.getElementById("cc-resilience");
  const levelBar = document.getElementById("cc-level-bar");
  const levelLabel = document.getElementById("cc-level-label");

  let order = [];
  let idx = 0;
  let resilience = 50;
  let goodChoices = 0;

  function shuffledScenarios() { return [...SCENARIOS].sort(() => Math.random() - 0.5); }

  function updateMeter() {
    resilience = Math.max(0, Math.min(100, resilience));
    levelBar.style.width = resilience + "%";
    levelLabel.textContent = resilience + "%";
    resilienceEl.textContent = resilience;
    levelBar.style.background = resilience < 40 ? "var(--coral-500)" : "linear-gradient(90deg, var(--forest-500), var(--sun-500))";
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
      btn.textContent = choice.label;
      btn.addEventListener("click", () => choose(choice === s.good, choice.delta, btn));
      optsEl.appendChild(btn);
    });
  }

  function choose(isGood, delta, btn) {
    optsEl.querySelectorAll("button").forEach((b) => (b.disabled = true));
    resilience += delta;
    updateMeter();
    if (isGood) {
      goodChoices += 1;
      feedback.textContent = "სწორი პოლიტიკური გადაწყვეტილება! 🏙️";
      feedback.className = "game-feedback good pop";
      btn.style.background = "var(--forest-300)";
    } else {
      feedback.textContent = "ეს ამცირებს ქალაქის მედეგობას.";
      feedback.className = "game-feedback bad shake";
      btn.style.background = "#ffc3c1";
    }
    idx += 1;
    setTimeout(renderRound, 700);
  }

  async function endGame() {
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const score = Math.round((resilience / 100) * maxScore);
    const success = resilience >= 65;
    document.getElementById("cc-end-title").textContent = success ? "მედეგი ქალაქი აშენდა! 🏙️" : "ქალაქს კიდევ სჭირდება მუშაობა.";
    document.getElementById("cc-end-desc").textContent = `საბოლოო მედეგობა: ${resilience}%, ${goodChoices}/${order.length} სწორი გადაწყვეტილება — ${score} ქულა.`;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  document.getElementById("cc-start-btn").addEventListener("click", () => {
    order = shuffledScenarios();
    totalEl.textContent = order.length;
    idx = 0; resilience = 50; goodChoices = 0;
    updateMeter();
    startScreen.style.display = "none";
    playScreen.style.display = "flex";
    playScreen.style.flexDirection = "column";
    playScreen.style.gap = "1rem";
    renderRound();
  });

  document.getElementById("cc-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
