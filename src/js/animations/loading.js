import pewURL from "../../../audio/pew.wav";
import insertURL from "../../../audio/insert.wav";

let percentage = 0;
let duration = 400; // yes, loading is fake but i mean come on the cube takes a while to load even with the cache shit and of course the sfx got cut out if theres no loading so
let startTime = null;
let barLength = 20;

const loadingPct = document.getElementById("loadingPercentage");
const loadingScreen = document.querySelector(".loading");

function maekBar(pct, length) {
  const filled = Math.round((pct / 100) * length);
  const empty = length - filled;
  return "=".repeat(filled) + "~".repeat(empty);
}

function fade() {
  const insert = new Audio(insertURL);
  const pew = new Audio(pewURL);
  pew.preservesPitch = false;

  insert.currentTime = 0;
  pew.currentTime = 0;
  pew.volume = 0.2;
  insert.volume = 0.67; // AHAHAHAHAHA
  pew.playbackRate = 5.7;
  pew.play().catch(() => {});
  insert.play().catch(() => {});
  loadingScreen.classList.add("fade");
  window.dispatchEvent(new CustomEvent("setupShit"));
}

export function initLoading(click = true) {
  function updatePct(currTime) {
    if (!startTime) startTime = currTime;
    const passed = currTime - startTime;
    percentage = Math.min((passed / duration) * 100, 100);
    const bar = maekBar(percentage, barLength);
    loadingPct.textContent = Math.floor(percentage) + " % " + bar; // draw the bar

    if (percentage < 100) {
      requestAnimationFrame(updatePct);
    } else {
      if (click) {
        // probably need scursor polish / animations. This will do for now
        loadingPct.textContent = "100% [ CLICK TO START ]";
        loadingScreen.style.cursor = "pointer";

        loadingScreen.addEventListener(
          "click", // the reason why we need to listen to a click is so that the sfx can play properly
          () => {
            fade();
          },
          { once: true },
        );
      } else {
        fade();
      }
    }
  }
  requestAnimationFrame(updatePct);
}

document.addEventListener("click", (e) => {
  const link = e.target.closest("a.transition");
  if (!link) return;

  e.preventDefault();
  cover(link.href);
});

function cover(targetURL) {
  // cover the screen for smooth transition, looks nice :D
  loadingScreen.classList.remove("fade");
  void loadingScreen.offsetWidth;
  loadingScreen.classList.add("cover");
  loadingPct.textContent = "0% ~~~~~~~~~~~~~~~~~~~~";

  setTimeout(() => {
    window.location.href = targetURL;
  }, 900); // delay of the animation
}
