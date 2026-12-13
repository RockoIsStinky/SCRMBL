import { textInteraction } from "./js/animations/textInteraction.js";
import { loadAllLeaderboard } from "./js/leaderboard/leaderboards.js";
import { setupSounds } from "./js/audio/audioHandler.js";

import {} from "./js/animations/loading.js";

const top3 = await loadAllLeaderboard();

window.addEventListener("setupShit", () => {
  textInteraction();
  setupSounds();
});

// so we can have the usernames :D
top3.forEach((podium, index) => {
  const idName = `#${index + 1}`;
  const name = document.getElementById(idName);

  if (name) {
    name.textContent = "- " + podium + " -";
  }
});
