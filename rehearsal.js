const level = document.querySelector("#demo-level");
const status = document.querySelector("#demo-status");
const announcement = document.querySelector("#demo-announcement");
const progress = document.querySelector("#demo-progress");
const save = document.querySelector('[data-demo="save"]');
const reset = document.querySelector('[data-demo="reset"]');
let current = 7;
let deadline = 0;
let timer;

function render(message) {
  level.textContent = String(current).padStart(2, "0");
  progress.style.width = `${current / 12 * 100}%`;
  if (message) {
    status.textContent = message;
    announcement.textContent = message;
  }
  save.disabled = deadline === 0;
  reset.disabled = deadline !== 0;
}

function finish(message) {
  const returnFocus = document.activeElement === save;
  deadline = 0;
  clearInterval(timer);
  render(message);
  if (returnFocus) reset.focus();
}

function tick() {
  if (!deadline) return;
  const left = Math.ceil((deadline - Date.now()) / 1000);
  if (left > 0) {
    status.textContent = `Run resets in ${left} seconds. Send a save!`;
    return;
  }
  current = 1;
  finish("Run reset. Back to level 1.");
}

for (const button of document.querySelectorAll("[data-demo]")) {
  button.addEventListener("click", event => {
    switch (button.dataset.demo) {
      case "up":
        current = Math.min(12, current + 2);
        render(current === 12 ? "Final level reached." : `Chat boosted the run to level ${current}.`);
        break;
      case "down":
        current = Math.max(1, current - 1);
        render(`Chat sent the run back to level ${current}.`);
        break;
      case "reset": {
        const moveFocus = event.detail === 0 || document.activeElement === reset;
        deadline = Date.now() + 10_000;
        timer = setInterval(tick, 1000);
        render();
        if (moveFocus) save.focus();
        announcement.textContent = "10-second reset started. Save the run to cancel.";
        tick();
        break;
      }
      case "save":
        if (Date.now() >= deadline) tick();
        else finish(`Chat saved the run at level ${current}.`);
        break;
    }
  });
}
render();
