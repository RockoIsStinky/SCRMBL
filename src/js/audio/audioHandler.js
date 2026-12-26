// future rocko reading this in disappointment
// i'm already disappointed by what shit in a kettle i have wipped up

// imports
import hoverURL from "../../../audio/zoomity.wav";
import clickURL from "../../../audio/click.wav";
import shutterURL from "../../../audio/shutter.mp3";
import seedloadUrl from "../../../audio/seedload.wav";
import cardURL from "../../../audio/cardpop.wav";
import cardHoverURL from "../../../audio/keyboardhover.wav";
import wooshURL from "../../../audio/whoosh.wav";
import shareShutterURL from "../../../audio/shareshutter.wav";

import turn1URL from "../../../audio/turn1.mp3";
import turn2URL from "../../../audio/turn2.mp3";
import turn3URL from "../../../audio/turn3.mp3";
import turn4URL from "../../../audio/turn4.mp3";
import turn5URL from "../../../audio/turn5.mp3";

const turnURLs = [turn1URL, turn2URL, turn3URL, turn4URL, turn5URL];

// theese audios are used alot so they are global variables
const hover = new Audio(hoverURL);
const shutter = new Audio(shutterURL);
hover.preservesPitch = false;

const cardHover = new Audio(cardHoverURL);
cardHover.preservesPitch = false;

// card pitch will slowly increase, i will prolly change the sfx later
let cardPitch = 3.2;

export function setupSounds() {
  // more funciton splitters hopefully, very messy function
  const genBtn = document.getElementById("generate");
  const linkBtns = document.querySelectorAll(".linkbtn");
  if (!genBtn) return;
  const click = new Audio(clickURL);
  click.preservesPitch = false;

  if (genBtn) {
    genBtn.addEventListener("mouseenter", () => {
      hover.volume = 0.2;
      hover.currentTime = 0;
      hover.playbackRate = 7.6 + Math.random() * 0.5;
      hover.play().catch(() => {});
    });
    genBtn.addEventListener("mouseleave", () => {
      hover.volume = 0.2;
      hover.currentTime = 0;
      hover.playbackRate = 6.6 + Math.random() * 0.5;
      hover.play().catch(() => {});
    });
    genBtn.addEventListener("click", () => {
      shutter.volume = 0.35;
      shutter.currentTime = 0;
      shutter.playbackRate = 1.7 + Math.random() * 0.5;
      shutter.play().catch(() => {});
    });
  }
  if (linkBtns) {
    linkBtns.forEach((linkBtn) => {
      linkBtn.addEventListener("mouseenter", () => {
        cardHover.pause();
        cardHover.currentTime = 0;
        cardHover.volume = 0.1;
        cardHover.playbackRate = 1.5 + Math.random() * 0.3;
        cardHover.play().catch(() => {});
      });
      linkBtn.addEventListener("mouseleave", () => {
        cardHover.pause();
        cardHover.currentTime = 0;
        cardHover.volume = 0.1;
        cardHover.playbackRate = 1 + Math.random() * 0.3;

        cardHover.play().catch(() => {});
      });
      linkBtn.addEventListener("click", () => {
        click.volume = 0.3;
        click.currentTime = 0;
        click.playbackRate = 1.7 + Math.random() * 0.5;
        click.play().catch(() => {});
      });
    });
  }
}

export function scrambleLoaded() {
  const seedLoad = new Audio(seedloadUrl);
  seedLoad.currentTime = 0;
  seedLoad.play().catch(() => {});
}

export function loadCard(card) {
  const cardLoad = new Audio(cardURL);

  cardLoad.preservesPitch = false;

  cardHover.preload = "auto";

  cardLoad.volume = 0.3;
  cardLoad.playbackRate = cardPitch + Math.random() * 0.2;
  cardLoad.play().catch(() => {});

  card.addEventListener("mouseenter", () => {
    cardHover.pause();
    cardHover.currentTime = 0;
    cardHover.volume = 0.1;
    cardHover.playbackRate = 1.5 + Math.random() * 0.3;
    cardHover.play().catch(() => {});
  });

  card.addEventListener("mouseleave", () => {
    cardHover.pause();
    cardHover.currentTime = 0;
    cardHover.volume = 0.1;
    cardHover.playbackRate = 1 + Math.random() * 0.3;

    cardHover.play().catch(() => {});
  });
  card.addEventListener("click", () => {
    cardHover.pause();
    cardHover.currentTime = 0;
    cardHover.volume = 0.6;
    cardHover.playbackRate = 1 + Math.random() * 0.3;

    cardHover.play().catch(() => {});
  });
  cardPitch += 0.6;
}
export function scrambleLoading(enabler) {
  // the entire point of the pool is that we can rapid fire audios
  if (!scrambleLoading.pool) {
    scrambleLoading.pool = Array.from({ length: 6 }, () => {
      const a = new Audio(cardHoverURL);
      a.preservesPitch = false;
      a.volume = 0.3;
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
    const woosh = new Audio(wooshURL);
    woosh.preservesPitch = false;
    woosh.currentTime = 0;
    woosh.volume = 0.3;
    woosh.playbackRate = 1.3;
    woosh.play().catch(() => {});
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

export function addShareAudio() {
  const shareBtn = document.querySelector(".share");
  const shareShutter = new Audio(shareShutterURL);
  shareShutter.preservesPitch = false;

  shareBtn.addEventListener("mouseenter", () => {
    shareShutter.volume = 0.25;
    shareShutter.currentTime = 0;
    shareShutter.playbackRate = 3 + Math.random() * 2;
    shareShutter.play().catch(() => {});
  });
  shareBtn.addEventListener("mouseleave", () => {
    shareShutter.volume = 0.25;
    shareShutter.currentTime = 0;
    shareShutter.playbackRate = 2 + Math.random() * 2;
    shareShutter.play().catch(() => {});
  });
  shareBtn.addEventListener("click", () => {
    shareShutter.volume = 0.5;
    shareShutter.currentTime = 0;
    shareShutter.playbackRate = 1 + Math.random() * 0.3;
    shareShutter.play().catch(() => {});
  });
}

export function shutterRot() {
  shutter.volume = 0.3;
  shutter.currentTime = 0;
  shutter.playbackRate = 2.4 + Math.random() * 0.5;
  shutter.play().catch(() => {});
}
