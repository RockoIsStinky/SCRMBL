import { setupShit } from "../../script";

import pewURL from "../../../audio/pew.wav";
import insertURL from "../../../audio/insert.wav";

let percentage = 0;
let duration = 2500; // yes, loading is fake but i mean come on the cube takes a while to load even with the cache shit and of course the sfx got cut out if theres no loading so
let startTime = null;
let barLength = 20;

function maekBar(pct, length) {
  const filled = Math.round((pct / 100) * length);
  const empty = length - filled;
  return "=".repeat(filled) + "~".repeat(empty);
}

function updatePct(currTime) {
  const loadingPct = document.getElementById("loadingPercentage");
  const loadingScreen = document.querySelector(".loading");
  if (!startTime) startTime = currTime;
  const passed = currTime - startTime;
  percentage = Math.min((passed / duration) * 100, 100);
  const bar = maekBar(percentage, barLength);
  loadingPct.textContent = Math.floor(percentage) + " % " + bar;

  if (percentage < 100) {
    requestAnimationFrame(updatePct);
  } else {
    loadingPct.textContent = "100% [ CLICK TO START ]";
    loadingScreen.style.cursor = "pointer";

    const insert = new Audio(insertURL);
    const pew = new Audio(pewURL);
    pew.preservesPitch = false;

    loadingScreen.addEventListener(
      "click",
      () => {
        insert.currentTime = 0;
        pew.currentTime = 0;
        pew.volume = 0.5;
        insert.volume = 0.67; // AHAHAHAHAHA
        pew.playbackRate = 5.7;
        pew.play().catch(() => {});
        insert.play().catch(() => {});
        loadingScreen.classList.add("fade");
        setupShit();
      },
      { once: true },
    );
  }
}
requestAnimationFrame(updatePct);
