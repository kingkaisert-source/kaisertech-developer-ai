"use strict";
(() => {
  const finish = () => {
    const splash = document.getElementById("kts-splash");
    if (!splash || splash.dataset.finished) return;
    splash.dataset.finished = "true";
    splash.classList.add("is-leaving");
    window.setTimeout(() => splash.remove(), 420);
  };
  if (document.readyState === "complete") {
    window.requestAnimationFrame(() => window.setTimeout(finish, 220));
  } else {
    window.addEventListener("load", () => window.setTimeout(finish, 220), { once: true });
  }
  // External scripts or a slow connection must never trap the user on the splash.
  window.setTimeout(finish, 6500);
})();