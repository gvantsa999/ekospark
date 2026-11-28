// Georgian / English switch. English uses the free Google Website Translator widget (machine translation).
// The official credit sentence and the brand name carry translate="no" and stay unchanged.
(function () {
  const host = location.hostname;
  const past = "Thu, 01 Jan 1970 00:00:00 GMT";
  const isEn = /(?:^|; )googtrans=\/ka\/en/.test(document.cookie);

  function setLang(l) {
    if (l === "en") {
      document.cookie = "googtrans=/ka/en; path=/";
      document.cookie = "googtrans=/ka/en; path=/; domain=" + host;
    } else {
      ["", "; domain=" + host, "; domain=." + host].forEach((d) => {
        document.cookie = "googtrans=; expires=" + past + "; path=/" + d;
      });
    }
    try { localStorage.setItem("eko.lang", l); } catch (e) {}
    location.reload();
  }

  document.querySelectorAll(".lang-switch button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.lang === (isEn ? "en" : "ka")));
    b.addEventListener("click", () => { if (b.dataset.lang !== (isEn ? "en" : "ka")) setLang(b.dataset.lang); });
  });

  if (isEn) {
    document.documentElement.lang = "en";
    const box = document.createElement("div");
    box.id = "google_translate_element";
    document.body.appendChild(box);
    window.ekoTranslateInit = function () {
      new google.translate.TranslateElement({ pageLanguage: "ka", includedLanguages: "en,ka", autoDisplay: false }, "google_translate_element");
    };
    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=ekoTranslateInit";
    document.head.appendChild(s);
  }
})();
