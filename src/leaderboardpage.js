import { textInteraction } from "./js/animations/textInteraction.js";
import { loadAllLeaderboard } from "./js/leaderboard/leaderboards.js";
import { setupSounds } from "./js/audio/audioHandler.js";

import { initLoading } from "./js/animations/loading.js";

const top3 = await loadAllLeaderboard();

initLoading(false);

// so we can have the usernames :D
top3.forEach((podium, index) => {
  const idName = `#${index + 1}`;
  const name = document.getElementById(idName);

  if (name) {
    name.textContent = "- " + podium + " -";
  }
});

window.addEventListener("setupShit", () => {
  textInteraction();
  setupSounds();
});
