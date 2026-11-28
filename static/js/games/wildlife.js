(function () {
  const root = document.getElementById("wl-game");
  if (!root) return;

  const ANIMALS = [
    { icon: "🐻", name: "ყავისფერი დათვი", fact: "ცხოვრობს კავკასიონის ტყეებში და ზამთარში სძინავს." },
    { icon: "🐺", name: "მგელი", fact: "სოციალური ცხოველია, ცხოვრობს ჯოგებში." },
    { icon: "🦅", name: "ბეგობის არწივი", fact: "დაცული მტაცებელი ფრინველია საქართველოში." },
    { icon: "🦌", name: "შველი", fact: "სწრაფი ბალახისმჭამელი ცხოველია ტყის ზონაში." },
    { icon: "🐗", name: "გარეული ღორი", fact: "ხშირად გვხვდება ფოთლოვან ტყეებში." },
    { icon: "🦎", name: "კავკასიური გველგესლა", fact: "ენდემური სახეობაა კავკასიის მთებში." },
    { icon: "🐟", name: "კალმახი", fact: "ცხოვრობს საქართველოს სუფთა მთის მდინარეებში." },
    { icon: "🦋", name: "აპოლონის პეპელა", fact: "იშვიათი და დაცული სახეობაა მაღალმთიან მდელოებზე." },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const startScreen = document.getElementById("wl-start-screen");
  const playScreen = document.getElementById("wl-play-screen");
  const endScreen = document.getElementById("wl-end-screen");
  const iconEl = document.getElementById("wl-icon");
  const factEl = document.getElementById("wl-fact");
  const optsEl = document.getElementById("wl-options");
  const feedback = document.getElementById("wl-feedback");
  const indexEl = document.getElementById("wl-index");
  const totalEl = document.getElementById("wl-total");
  const scoreEl = document.getElementById("wl-score");

  let order = [];
  let idx = 0;
  let correctCount = 0;

  function shuffledAnimals() { return [...ANIMALS].sort(() => Math.random() - 0.5); }

  function optionsFor(correctAnimal) {
    const others = ANIMALS.filter((a) => a.name !== correctAnimal.name).sort(() => Math.random() - 0.5).slice(0, 3);
    return [...others, correctAnimal].sort(() => Math.random() - 0.5);
  }

  function renderQuestion() {
    if (idx >= order.length) return endGame();
    const animal = order[idx];
    indexEl.textContent = idx + 1;
    iconEl.textContent = animal.icon;
    factEl.textContent = "";
    feedback.textContent = "";
    optsEl.innerHTML = "";
    optionsFor(animal).forEach((opt) => {
      const btn = document.createElement("button");
      btn.className = "btn btn-secondary";
      btn.textContent = opt.name;
      btn.addEventListener("click", () => answer(opt.name === animal.name, animal, btn));
      optsEl.appendChild(btn);
    });
  }

  function answer(isCorrect, animal, btn) {
    optsEl.querySelectorAll("button").forEach((b) => (b.disabled = true));
    factEl.textContent = animal.fact;
    if (isCorrect) {
      correctCount += 1;
      feedback.textContent = "სწორია! 🎉";
      feedback.className = "game-feedback good pop";
      btn.style.background = "var(--forest-300)";
    } else {
      feedback.textContent = `სწორი პასუხია: ${animal.name}`;
      feedback.className = "game-feedback bad shake";
    }
    scoreEl.textContent = Math.round((correctCount / order.length) * maxScore);
    idx += 1;
    setTimeout(renderQuestion, 1100);
  }

  async function endGame() {
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const score = Math.round((correctCount / order.length) * maxScore);
    document.getElementById("wl-end-desc").textContent = `${correctCount}/${order.length} სწორი ამოცნობა — ${score} ქულა.`;
    const success = correctCount >= order.length * 0.6;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  document.getElementById("wl-start-btn").addEventListener("click", () => {
    order = shuffledAnimals();
    totalEl.textContent = order.length;
    idx = 0; correctCount = 0;
    scoreEl.textContent = "0";
    startScreen.style.display = "none";
    playScreen.style.display = "flex";
    playScreen.style.flexDirection = "column";
    playScreen.style.gap = "1rem";
    renderQuestion();
  });

  document.getElementById("wl-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
