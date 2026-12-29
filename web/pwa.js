"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const actions = document.querySelector(".home-account-actions");
  if (!actions || document.getElementById("kts-install-app")) return;

  const installButton = document.createElement("button");
  installButton.type = "button";
  installButton.id = "kts-install-app";
  installButton.className = "pwa-install-button";
  installButton.textContent = "Sakinisha App";
  installButton.hidden = true;
  actions.prepend(installButton);

  let installPrompt = null;
  const isInstalled = () =>
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;

  if (isInstalled()) {
    installButton.hidden = true;
    return;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener("click", async () => {
    if (!installPrompt) {
      installButton.textContent = "Tumia menyu ya Chrome ⋮ → Install app";
      return;
    }
    installButton.disabled = true;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        installButton.textContent = "Inasakinishwa…";
      } else {
        installButton.textContent = "Sakinisha App";
      }
    } catch (_) {
      installButton.textContent = "Tumia menyu ya Chrome ⋮ → Install app";
    } finally {
      installPrompt = null;
      installButton.disabled = false;
    }
  });

  window.addEventListener("appinstalled", () => {
    installButton.hidden = true;
    installButton.textContent = "App imesakinishwa";
  });
});