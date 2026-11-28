(function () {
  const root = document.getElementById("recycling-game");
  if (!root) return;

  const ITEMS = [
    { icon: "🍌", bin: "organic", name: "ბანანის ქერქი" },
    { icon: "🍾", bin: "glass", name: "შუშის ბოთლი" },
    { icon: "📦", bin: "paper", name: "კარტონი" },
    { icon: "🧴", bin: "plastic", name: "პლასტიკის ბოთლი" },
    { icon: "📰", bin: "paper", name: "გაზეთი" },
    { icon: "🥫", bin: "plastic", name: "ქილა" },
    { icon: "🍎", bin: "organic", name: "ვაშლის ნატეხი" },
    { icon: "🍷", bin: "glass", name: "ღვინის ბოთლი" },
    { icon: "🛍️", bin: "plastic", name: "პაკეტი" },
    { icon: "🥬", bin: "organic", name: "ბოსტნეულის ნარჩენი" },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const startScreen = document.getElementById("rc-start-screen");
  const playScreen = document.getElementById("rc-play-screen");
  const endScreen = document.getElementById("rc-end-screen");
  const tray = document.getElementById("rc-tray");
  const bins = document.querySelectorAll(".bin");
  const feedback = document.getElementById("rc-feedback");
  const scoreEl = document.getElementById("rc-score");
  const timeEl = document.getElementById("rc-time");

  let score = 0;
  let round = 0;
  let selectedItem = null;
  let timer = null;
  let timeLeft = 30;
  const TOTAL_ROUNDS = 8;

  function shuffled() {
    return [...ITEMS].sort(() => Math.random() - 0.5);
  }
  let queue = [];

  function spawnItem() {
    if (round >= TOTAL_ROUNDS || timeLeft <= 0) return endGame();
    if (queue.length === 0) queue = shuffled();
    const item = queue.pop();
    round += 1;
    tray.innerHTML = "";
    const el = document.createElement("div");
    el.className = "drag-item";
    el.draggable = true;
    el.dataset.bin = item.bin;
    el.textContent = item.icon;
    el.title = item.name;
    el.setAttribute("aria-label", item.name);
    el.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", item.bin);
    });
    el.addEventListener("click", () => {
      document.querySelectorAll(".drag-item").forEach((i) => i.style.outline = "");
      selectedItem = el;
      el.style.outline = "3px solid var(--sun-500)";
    });
    tray.appendChild(el);
  }

  function judge(binName, itemEl) {
    const correct = itemEl.dataset.bin === binName;
    if (correct) {
      score += Math.round(maxScore / TOTAL_ROUNDS);
      feedback.textContent = "სწორია! 🎉";
      feedback.className = "game-feedback good pop";
    } else {
      feedback.textContent = "არასწორი ურნა — სცადე კიდევ ერთხელ 🌱";
      feedback.className = "game-feedback bad shake";
    }
    scoreEl.textContent = score;
    selectedItem = null;
    setTimeout(spawnItem, 450);
  }

  bins.forEach((bin) => {
    bin.addEventListener("dragover", (e) => {
      e.preventDefault();
      bin.classList.add("drag-over");
    });
    bin.addEventListener("dragleave", () => bin.classList.remove("drag-over"));
    bin.addEventListener("drop", (e) => {
      e.preventDefault();
      bin.classList.remove("drag-over");
      const binBinFor = e.dataTransfer.getData("text/plain");
      const itemEl = tray.querySelector(".drag-item");
      if (itemEl) judge(bin.dataset.bin, itemEl);
    });
    // Mobile / accessible fallback: tap item, then tap bin.
    bin.addEventListener("click", () => {
      if (selectedItem) judge(bin.dataset.bin, selectedItem);
    });
  });

  function startTimer() {
    timeLeft = 30;
    timeEl.textContent = timeLeft;
    timer = setInterval(() => {
      timeLeft -= 1;
      timeEl.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(timer);
        endGame();
      }
    }, 1000);
  }

  async function endGame() {
    clearInterval(timer);
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const success = score >= maxScore * 0.5;
    document.getElementById("rc-end-title").textContent = success ? "საოცარია! 🌟" : "კარგი მცდელობა!";
    document.getElementById("rc-end-desc").textContent = `შენ დააგროვე ${score} ქულა ${maxScore}-დან.`;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) { /* not logged in or network issue — score already shown locally */ }
    }
  }

  document.getElementById("rc-start-btn").addEventListener("click", () => {
    startScreen.style.display = "none";
    playScreen.style.display = "block";
    score = 0; round = 0; queue = [];
    scoreEl.textContent = "0";
    startTimer();
    spawnItem();
  });

  document.getElementById("rc-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
