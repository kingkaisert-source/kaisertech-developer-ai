(() => {
  "use strict";
  const splash = document.getElementById("kts-splash");
  if (!splash) return;
  let hidden = false;
  const hide = () => {
    if (hidden) return;
    hidden = true;
    splash.classList.add("is-hidden");
    window.setTimeout(() => splash.remove(), 360);
  };
  if (document.readyState === "complete") {
    window.setTimeout(hide, 280);
  } else {
    window.addEventListener("load", () => window.setTimeout(hide, 280), { once: true });
  }
  // Never leave the interface covered if a third-party script or asset stalls.
  window.setTimeout(hide, 6500);
})();