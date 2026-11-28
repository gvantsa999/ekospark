// Shared gamification helpers: CSRF-safe POST, XP toast, challenge buttons.
window.Eco = window.Eco || {};

Eco.getCookie = function (name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
};

Eco.postJSON = async function (url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": Eco.getCookie("csrftoken"),
    },
    body: JSON.stringify(data || {}),
  });
  if (!res.ok) throw new Error("Request failed: " + res.status);
  return res.json();
};

Eco.toast = function (message) {
  let el = document.getElementById("eco-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "eco-toast";
    el.style.cssText =
      "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);" +
      "background:#0b3d2e;color:#fff;padding:.85rem 1.4rem;border-radius:999px;" +
      "font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.25);z-index:999;transition:opacity .3s ease;";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.style.opacity = "1";
  clearTimeout(Eco._toastTimer);
  Eco._toastTimer = setTimeout(() => {
    el.style.opacity = "0";
  }, 2200);
};

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-challenge-complete]");
  if (!btn) return;
  e.preventDefault();
  const slug = btn.getAttribute("data-challenge-complete");
  btn.disabled = true;
  try {
    const result = await Eco.postJSON(`/challenges/${slug}/complete/`, {});
    if (result.xp_awarded > 0) {
      Eco.toast(`+${result.xp_awarded} XP! გამოწვევა შესრულებულია 🎉`);
      btn.textContent = "შესრულებულია ✔";
    } else {
      Eco.toast("გამოწვევა უკვე შესრულებულია დღეს");
      btn.textContent = "შესრულებულია ✔";
    }
  } catch (err) {
    Eco.toast(String(err.message).includes("409")
      ? "ჯერ შეასრულე შესაბამისი აქტივობა, შემდეგ დაბრუნდი 🙂"
      : "დაფიქსირდა შეცდომა, სცადეთ თავიდან");
    btn.disabled = false;
  }
});
