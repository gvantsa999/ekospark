(function () {
  const root = document.getElementById("quiz-game");
  if (!root) return;

  const QUESTIONS = [
    { q: "რომელი მდინარეა საქართველოს ყველაზე გრძელი?", opts: ["მტკვარი", "რიონი", "ალაზანი", "ენგური"], a: 0 },
    { q: "რომელი აირი ყველაზე მეტად უწყობს ხელს გლობალურ დათბობას?", opts: ["ჟანგბადი", "ნახშირორჟანგი", "აზოტი", "წყალბადი"], a: 1 },
    { q: "რომელი მასალა იშლება ყველაზე დიდხანს ბუნებაში?", opts: ["ქაღალდი", "ბანანის ქერქი", "პლასტიკი", "მუყაო"], a: 2 },
    { q: "რომელია საქართველოში ცნობილი ეროვნული პარკი?", opts: ["ბორჯომ-ხარაგაულის", "სოჭის", "ალპების", "სერენგეტის"], a: 0 },
    { q: "წყლის დაზოგვის საუკეთესო გზაა:", opts: ["შხაპის დროის შემცირება", "ონკანის მუდმივად ჩართვა", "აუზის ყოველდღე შევსება", "მილების უგულებელყოფა"], a: 0 },
    { q: "მიწისძვრის დროს საუკეთესო ქმედებაა:", opts: ["ლიფტით სირბილი", "მაგიდის ქვეშ დაცვა", "ფანჯარასთან დგომა", "აივანზე გასვლა"], a: 1 },
    { q: "ტყის განადგურება ძირითადად იწვევს:", opts: ["ნიადაგის გაუმჯობესებას", "ბიომრავალფეროვნების კლებას", "ჰაერის გაწმენდას", "წყლის სიმრავლეს"], a: 1 },
    { q: "წყალდიდობის ერთ-ერთი მთავარი მიზეზია:", opts: ["ხანგრძლივი გვალვა", "ძლიერი და ხანგრძლივი წვიმები", "დაბალი ტემპერატურა", "ქარის არარსებობა"], a: 1 },
    { q: "რომელი ქმედება ამცირებს ენერგიის მოხმარებას სახლში?", opts: ["განათების მუდმივად ჩართვა", "LED ნათურების გამოყენება", "კარის გაღება ზამთარში", "კონდიციონერის მუდმივი მუშაობა"], a: 1 },
    { q: "ხანძრის საშიშროება იზრდება როცა:", opts: ["ჰაერი ნესტიანია", "მცენარეები მშრალია და ცხელა", "წვიმს ხშირად", "ქარი არ ქრის"], a: 1 },
  ];

  const slug = root.dataset.slug;
  const maxScore = parseInt(root.dataset.maxScore, 10) || 100;
  const startScreen = document.getElementById("qz-start-screen");
  const playScreen = document.getElementById("qz-play-screen");
  const endScreen = document.getElementById("qz-end-screen");
  const qEl = document.getElementById("qz-question");
  const optsEl = document.getElementById("qz-options");
  const feedback = document.getElementById("qz-feedback");
  const indexEl = document.getElementById("qz-index");
  const totalEl = document.getElementById("qz-total");
  const scoreEl = document.getElementById("qz-score");

  let order = [];
  let idx = 0;
  let correctCount = 0;
  const TOTAL = 10;

  function shuffledQuestions() {
    return [...QUESTIONS].sort(() => Math.random() - 0.5).slice(0, TOTAL);
  }

  function renderQuestion() {
    if (idx >= order.length) return endGame();
    const item = order[idx];
    indexEl.textContent = idx + 1;
    qEl.textContent = item.q;
    optsEl.innerHTML = "";
    feedback.textContent = "";
    item.opts.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "btn btn-secondary";
      btn.style.textAlign = "left";
      btn.textContent = opt;
      btn.addEventListener("click", () => answer(i, item.a, btn));
      optsEl.appendChild(btn);
    });
  }

  function answer(chosen, correctIdx, btn) {
    optsEl.querySelectorAll("button").forEach((b) => (b.disabled = true));
    if (chosen === correctIdx) {
      correctCount += 1;
      feedback.textContent = "სწორია! ✅";
      feedback.className = "game-feedback good pop";
      btn.style.background = "var(--forest-300)";
    } else {
      feedback.textContent = "არასწორია ❌";
      feedback.className = "game-feedback bad shake";
      btn.style.background = "#ffc3c1";
    }
    scoreEl.textContent = Math.round((correctCount / TOTAL) * maxScore);
    idx += 1;
    setTimeout(renderQuestion, 700);
  }

  async function endGame() {
    playScreen.style.display = "none";
    endScreen.style.display = "block";
    const score = Math.round((correctCount / TOTAL) * maxScore);
    document.getElementById("qz-end-desc").textContent =
      `${correctCount} სწორი პასუხი ${TOTAL}-დან — ${score} ქულა.`;
    const success = correctCount >= TOTAL * 0.6;
    if (window.Eco) {
      try {
        const result = await Eco.postJSON(`/games/${slug}/complete/`, { score, success });
        Eco.toast(`+${result.xp_awarded} XP!`);
      } catch (e) {}
    }
  }

  document.getElementById("qz-start-btn").addEventListener("click", () => {
    order = shuffledQuestions();
    totalEl.textContent = order.length;
    idx = 0; correctCount = 0;
    scoreEl.textContent = "0";
    startScreen.style.display = "none";
    playScreen.style.display = "flex";
    playScreen.style.flexDirection = "column";
    playScreen.style.gap = "1rem";
    renderQuestion();
  });

  document.getElementById("qz-replay-btn").addEventListener("click", () => {
    endScreen.style.display = "none";
    startScreen.style.display = "block";
  });
})();
