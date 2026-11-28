(function () {
  const root = document.getElementById("ek-game");
  if (!root) return;

  const ITEMS = [
    { icon: "💧", name: "წყლის მარაგი", good: true },
    { icon: "🔦", name: "ფარანი", good: true },
    { icon: "🔋", name: "სათადარიგო ბატარეები", good: true },
    { icon: "🩹", name: "პირველადი დახმარების ნაკრები", good: true },
    { icon: "📻", name: "ბატარეიანი რადიო", good: true },
    { icon: "🥫", name: "კონსერვირებული საკვები", good: true },
    { icon: "🧯", name: "ცეცხლმაქრი", good: true },
    { icon: "📄", name: "მნიშვნელოვანი დოკუმენტების ასლები", good: true },
    { icon: "🎮", name: "ვიდეო თამაშების კონსოლი", good: false },
    { icon: "💄", name: "კოსმეტიკა", good: false },
    { icon: "📺", name: "ტელევიზორი", good: false },
    { icon: "🏋️", name: "სავარჯიშო წონები", good: false },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const startScreen = document.getElementById("ek-start-screen");
  const playScreen = document.getElementById("ek-play-screen");
  const endScreen = document.getElementById("ek-end-screen");
  const itemsEl = document.getElementById("ek-items");
  const countEl = document.getElementById("ek-count");
  const submitBtn = document.getElementById("ek-submit-btn");
  const feedback = document.getElementById("ek-feedback");
  const LIMIT = 6;
  let selected = new Set();

  function shuffled() { return [...ITEMS].sort(() => Math.random() - 0.5); }

  function renderItems() {
    itemsEl.innerHTML = "";
    shuffled().forEach((item, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "card";
      card.style.cursor = "pointer";
      card.innerHTML = `<div class="icon-badge">${item.icon}</div><h3 style="font-size:1rem;">${item.name}</h3>`;
      card.dataset.good = item.good;
      card.addEventListener("click", () => toggleItem(card));
      itemsEl.appendChild(card);
    });
  }

  function toggleItem(card) {
    if (selected.has(card)) {
      selected.delete(card);
      card.style.outline = "";
      card.style.background = "";
    } else {
      if (selected.size >= LIMIT) {
        feedback.textContent = `მაქსიმუმ ${LIMIT} ნივთის არჩევა შეგიძლია.`;
        feedback.className = "game-feedback bad";
        return;
      }
      selected.add(card);
      card.style.outline = "3px solid var(--forest-500)";
      card.style.background = "var(--forest-100)";
    }
    countEl.textContent = selected.size;
    submitBtn.disabled = selected.size === 0;
    feedback.textContent = "";
  }

  async function submitKit() {
    let correct = 0;
    selected.forEach((card) => {
      if (card.dataset.good === "true") correct += 1;
    });
    const score = Math.round((correct / LIMIT) * maxScore);
    const success = correct >= 5;
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    document.getElementById("ek-end-title").textContent = success ? "შესანიშნავად შეკრებილი ჩანთა! 🎒" : "კარგი დასაწყისი!";
    document.getElementById("ek-end-desc").textContent = `${correct}/${LIMIT} სწორი ნივთი — ${score} ქულა.`;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  submitBtn.addEventListener("click", submitKit);

  document.getElementById("ek-start-btn").addEventListener("click", () => {
    selected = new Set();
    countEl.textContent = "0";
    startScreen.style.display = "none";
    playScreen.style.display = "block";
    renderItems();
  });

  document.getElementById("ek-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
