const button = document.querySelector("[data-update-check]");
const status = document.querySelector("[data-update-status]");

if ("serviceWorker" in navigator && isSecureContext) {
  let hadController = Boolean(navigator.serviceWorker.controller);
  let registration;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController) location.reload();
    hadController = true;
  });

  try {
    registration = await navigator.serviceWorker.register("./sw.js");
    button.addEventListener("click", async () => {
      button.disabled = true;
      status.textContent = "Checking…";
      try {
        await registration.update();
        if (!registration.installing && !registration.waiting) {
          status.textContent = "App is up to date.";
        }
      } catch {
        status.textContent = "Update check failed. Try again online.";
      } finally {
        button.disabled = false;
      }
    });
  } catch {
    status.textContent = "Updates unavailable.";
  }
} else {
  button.hidden = true;
}
