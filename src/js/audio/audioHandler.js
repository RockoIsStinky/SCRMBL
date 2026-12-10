import hoverURL from "../../../audio/hover.wav";
import clickURL from "../../../audio/click.wav";
import downURL from "../../../audio/down.wav";
import seedloadUrl from "../../../audio/seedload.wav";
import cardURL from "../../../audio/drop_002.ogg";
import cardHoverURL from "../../../audio/drop_002.ogg";

import rustleURL from "../../../audio/rustle.wav";

import turn1URL from "../../../audio/turn1.mp3";
import turn2URL from "../../../audio/turn2.mp3";
import turn3URL from "../../../audio/turn3.mp3";
import turn4URL from "../../../audio/turn4.mp3";
import turn5URL from "../../../audio/turn5.mp3";

const turnURLs = [turn1URL, turn2URL, turn3URL, turn4URL, turn5URL];

export function setupSounds() {
  const genBtn = document.getElementById("generate");
  if (!genBtn) return;

  const hover = new Audio(hoverURL);
  const down = new Audio(downURL);

  hover.preservesPitch = false;

  genBtn.addEventListener("mouseenter", () => {
    hover.volume = 0.1;
    hover.currentTime = 0;
    hover.playbackRate = 4.6 + Math.random() * 0.5;
    hover.play().catch(() => {});
  });
  genBtn.addEventListener("mouseleave", () => {
    hover.volume = 0.1;
    hover.currentTime = 0;
    hover.playbackRate = 3.7 + Math.random() * 0.5;
    hover.play().catch(() => {});
  });
  genBtn.addEventListener("click", () => {
    down.volume = 0.2;
    down.currentTime = 0;
    down.playbackRate = 2 + Math.random() * 0.5;
    down.play().catch(() => {});
  });
}

const rustlePool = Array.from(
  { length: 5 },
  () => new Audio("path/to/sfx.mp3"),
);
let index = 0;

export function rustleText() {
  document.querySelectorAll(".intro span").forEach((span) => {
    span.addEventListener("mouseenter", () => {
      const rustle = rustlePool[index++ % rustlePool.length];
      rustle.currentTime = 0;
      rustle.volume = 0.42;
      rustle.playbackRate = 1.5 + Math.random() * 2;
      rustle.play().catch(() => {});
    });
  });
}

export function scrambleLoaded() {
  const seedLoad = new Audio(seedloadUrl);
  seedLoad.currentTime = 0;
  seedLoad.play().catch(() => {});
}

export function loadCard(card) {
  const cardLoad = new Audio(cardURL);
  const hover = new Audio(hoverURL);

  cardLoad.preservesPitch = false;
  hover.preservesPitch = false;

  hover.preload = "auto";

  cardLoad.volume = 0.1;
  cardLoad.playbackRate = 3 + Math.random();
  cardLoad.play().catch(() => {});

  card.addEventListener("mouseenter", () => {
    hover.pause();
    hover.currentTime = 0;
    hover.volume = 0.1;
    hover.playbackRate = 4.6 + Math.random() * 0.5;
    hover.play().catch(() => {});
  });

  card.addEventListener("mouseleave", () => {
    hover.pause();
    hover.currentTime = 0;
    hover.volume = 0.1;
    hover.playbackRate = 3.7 + Math.random() * 0.5;
    hover.play().catch(() => {});
  });
}
export function scrambleLoading(enabler) {
  // the entire point of the pool is that we can rapid fire audios
  if (!scrambleLoading.pool) {
    scrambleLoading.pool = Array.from({ length: 6 }, () => {
      const a = new Audio(clickURL);
      a.preservesPitch = false;
      a.volume = 0.2;
      return a;
    });
    scrambleLoading.index = 0;
  }
  if (enabler) {
    if (scrambleLoading.interval) return;
    scrambleLoading.interval = setInterval(() => {
      const click = scrambleLoading.pool[scrambleLoading.index];
      scrambleLoading.txt =
        (scrambleLoading.index + 1) % scrambleLoading.pool.length;
      click.currentTime = 0;
      click.playbackRate = 4 + Math.random() * 0.5;
      click.play().catch(() => {});
    }, 50);
  } else {
    clearInterval(scrambleLoading.interval);
    scrambleLoading.interval = null;
  }
}

export function turn() {
  const turnNum = Math.ceil(Math.random() * 5);
  const audio = new Audio(turnURLs[turnNum - 1]);

  audio.preservesPitch = false;
  audio.volume = 0.8;
  audio.playbackRate = 1 + Math.random() * 0.6;
  audio.play().catch(() => {});
}
