"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const actions = document.querySelector(".home-account-actions");
  if (actions && !document.getElementById("kts-install-app")) {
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

    if (!isInstalled()) {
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
          installButton.textContent = choice && choice.outcome === "accepted"
            ? "Inasakinishwa…" : "Sakinisha App";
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
    }
  }

  if (!("serviceWorker" in navigator)) return;

  const hadController = Boolean(navigator.serviceWorker.controller);
  let updateBanner = document.getElementById("kts-update-banner");
  if (!updateBanner) {
    updateBanner = document.createElement("div");
    updateBanner.id = "kts-update-banner";
    updateBanner.className = "pwa-update-banner";
    updateBanner.setAttribute("role", "status");
    updateBanner.setAttribute("aria-live", "polite");
    updateBanner.innerHTML = '<span>Toleo jipya la KTS limepatikana.</span><button type="button" id="kts-update-now">Sasisha sasa</button><button type="button" id="kts-update-later" aria-label="Funga taarifa">×</button>';
    document.body.appendChild(updateBanner);
  }

  const showUpdate = () => { updateBanner.hidden = false; };
  const hideUpdate = () => { updateBanner.hidden = true; };
  updateBanner.hidden = true;

  updateBanner.querySelector("#kts-update-now").addEventListener("click", () => {
    window.location.reload();
  });
  updateBanner.querySelector("#kts-update-later").addEventListener("click", hideUpdate);

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) showUpdate();
  });

  const checkForUpdates = async () => {
    try {
      const registration = await navigator.serviceWorker.getRegistration("./");
      if (registration) await registration.update();
    } catch (_) {
      // Offline or browser policy: the installed version remains usable.
    }
  };

  window.addEventListener("online", checkForUpdates);
  window.addEventListener("focus", checkForUpdates);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkForUpdates();
  });
  checkForUpdates();
});
