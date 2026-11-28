// Global entry point — small page-wide behaviors that don't need their own module.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".progress-fill[data-target]").forEach((el) => {
    const target = el.getAttribute("data-target");
    requestAnimationFrame(() => {
      el.style.width = target + "%";
    });
  });
});
