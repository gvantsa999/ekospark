// Educational region explorer. All text is inserted with textContent (no HTML injection).
(function () {
  const el = document.getElementById("regions-data");
  if (!el) return;
  const data = JSON.parse(el.textContent);
  const tiles = Array.from(document.querySelectorAll(".region-tile"));
  const title = document.getElementById("pTitle");
  const about = document.getElementById("pAbout");
  const events = document.getElementById("pEvents");

  function show(slug) {
    const r = data[slug];
    if (!r) return;
    tiles.forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.slug === slug)));
    title.textContent = r.name;
    about.textContent = r.about;
    events.textContent = "";
    const h = document.createElement("h4");
    h.textContent = "დოკუმენტირებული ისტორიული მაგალითები";
    events.appendChild(h);
    if (!r.events.length) {
      const p = document.createElement("p");
      p.textContent = "ამ რეგიონისთვის მაგალითი ჯერ არ დამატებულა. გაეცანი ოფიციალურ წყაროებს.";
      events.appendChild(p);
      return;
    }
    const ul = document.createElement("ul");
    r.events.forEach((ev) => {
      const li = document.createElement("li");
      li.textContent = ev.year + ": " + ev.text;
      ul.appendChild(li);
    });
    events.appendChild(ul);
  }
  tiles.forEach((t) => t.addEventListener("click", () => show(t.dataset.slug)));
})();
