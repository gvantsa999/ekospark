// Fills every [data-photo] slot that has no local file with a real, openly licensed
// photograph from Wikimedia Commons. No API key needed. Results are cached in the browser.
(function () {
  const QUERIES = {
    "hero-forest": "green forest mist trees", "hero-mountains": "Caucasus mountains Svaneti",
    forest: "forest sunlight trees", river: "mountain river", waterfall: "waterfall forest",
    lake: "mountain lake", wildlife: "deer in forest", flowers: "wildflowers meadow",
    "tree-planting": "planting tree seedling", recycling: "recycling bins waste sorting",
    renewable: "wind turbines solar farm", climate: "melting glacier",
    earthquake: "earthquake damage building", flood: "flood river village",
    wildfire: "forest wildfire", landslide: "landslide road mountain", drought: "drought cracked soil",
    storm: "storm clouds", preparedness: "emergency supplies backpack",
    map: "Georgia Caucasus valley landscape", about: "volunteers planting trees",
    "georgia-nature": "Caucasus Georgia landscape mountains", "georgia-forest": "Borjomi Kharagauli forest",
    "old-forest": "old growth forest", "georgia-river": "Mtkvari river", "water-drops": "water drops",
    "black-sea": "Black Sea coast", "wildlife-bear": "brown bear", butterfly: "butterfly meadow flower",
  };
  const BAD = /map|diagram|logo|flag|chart|icon|symbol|coat|poster|stamp|drawing|painting|scan|portrait/i;
  const API = "https://commons.wikimedia.org/w/api.php";
  const pending = {};

  function cached(key) {
    try { return JSON.parse(localStorage.getItem("eko.photo." + key) || "null"); } catch (e) { return null; }
  }
  function store(key, v) { try { localStorage.setItem("eko.photo." + key, JSON.stringify(v)); } catch (e) {} }

  function lookup(key) {
    if (pending[key]) return pending[key];
    const hit = cached(key);
    if (hit) return (pending[key] = Promise.resolve(hit));
    const q = QUERIES[key] || key;
    const url = API + "?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=20" +
      "&gsrsearch=" + encodeURIComponent("filetype:bitmap " + q) +
      "&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1400";
    pending[key] = fetch(url).then((r) => r.json()).then((d) => {
      const pages = Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index);
      for (const p of pages) {
        const i = p.imageinfo && p.imageinfo[0];
        if (!i || i.mime !== "image/jpeg" || BAD.test(p.title)) continue;
        if (i.width < 1200 || i.width < i.height * 1.15) continue;
        const v = { src: i.thumburl || i.url, page: i.descriptionurl, title: p.title.replace(/^File:/, "") };
        store(key, v);
        return v;
      }
      return null;
    }).catch(() => null);
    return pending[key];
  }

  function apply(el, v) {
    const img = new Image();
    img.onload = () => {
      el.classList.add("has-photo");
      if (el.matches("figure, .photo-card")) {
        const t = document.createElement("img");
        t.src = v.src; t.alt = el.querySelector("figcaption,h3") ? el.querySelector("figcaption,h3").textContent : ""; t.loading = "lazy";
        el.prepend(t);
      } else {
        el.style.setProperty("--photo", "url('" + v.src + "')");
      }
      el.setAttribute("data-photo-source", v.page);
    };
    img.src = v.src;
  }

  document.querySelectorAll("[data-photo]").forEach((el) => {
    if (el.style.getPropertyValue("--photo") || el.querySelector("img")) return; // local file already set
    lookup(el.dataset.photo).then((v) => { if (v) apply(el, v); });
  });
})();
