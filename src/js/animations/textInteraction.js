import slideURL from "../../../audio/rustle.wav";
import turn1URL from "../../../audio/turn1.mp3";
import turn2URL from "../../../audio/turn2.mp3";
import turn3URL from "../../../audio/turn3.mp3";
import turn4URL from "../../../audio/turn4.mp3";
import turn5URL from "../../../audio/turn5.mp3";

const turnURLs = [turn1URL, turn2URL, turn3URL, turn4URL, turn5URL];
const alpha = 0.2;
let letters = [];
let loopStarted = false;

const slideBase = new Audio(slideURL);

function animateLetters() {
  letters.forEach((letter) => {
    letter.currentY += (letter.targetY - letter.currentY) * alpha;
    letter.currentX += (letter.targetX - letter.currentX) * alpha;
    letter.currentRot += (letter.targetRot - letter.currentRot) * alpha;
    letter.currentScale += (letter.targetScale - letter.currentScale) * alpha;

    letter.style.transform = `translateY(${letter.currentY}px) translateX(${letter.currentX}px) rotate(${letter.currentRot}deg) scale(${1 + letter.currentScale * 1.2}, ${1 - letter.currentScale * 0.5})`;
  });
  requestAnimationFrame(animateLetters);
}

export function textInteraction() {
  // took from RAIL.CO, one of my other projects, a slightly modified version of my old code
  const interactables = document.querySelectorAll(".interactable");
  let rustleIndex = 0;
  interactables.forEach((interact) => {
    if (interact.dataset.split && interact.id !== "genNum") return;
    interact.dataset.split = "true"; // so intro
    const tagName = interact.tagName;
    const img = interact.querySelector("img");

    const currentRad =
      tagName === "P" ? 2 : img ? 2 : tagName === "H3" ? 2 : 1.4;
    const currentStrength =
      tagName === "P" ? 0.08 : tagName === "H3" ? 0.09 : 0.03;

    const delayStep = interact.id === "genNum" ? 0.04 : 0.15;
    const hasIntro = interact.classList.contains("intro");
    const soundDelay = 155;

    if (img) {
      interact.innerHTML = `<span>${img.outerHTML}</span>`;
    } else {
      const text = interact.textContent.trim();

      interact.innerHTML = [...text]
        .map((char, i) => {
          if (char === " ") return "&nbsp;";

          if (hasIntro) {
            setTimeout(
              () => {
                const slide = slideBase.cloneNode();
                slide.preservePitch = false;
                slide.volume = 0.38;
                slide.currentTime = 0;
                slide.playbackRate = 3 + Math.random() * 1;
                slide.play().catch(() => {});
              },
              i * delayStep * 1000 + soundDelay,
            );
          }

          return `<span style="animation-delay:${i * delayStep}s">${char}</span>`;
        })
        .join("");

      // attach hover for rsutles, i saw it on ruffle
      if (hasIntro) {
        interact.querySelectorAll("span").forEach((span) => {
          span.addEventListener("mouseenter", () => {
            const turnNum = Math.ceil(Math.random() * 5);
            const audio = new Audio(turnURLs[turnNum - 1]);

            audio.preservesPitch = false;
            audio.volume = 0.2;
            audio.playbackRate = 1 + Math.random() * 0.6;
            audio.play().catch(() => {});
          });
        });
      }
    }

    const interactableLetters = interact.querySelectorAll("span");
    const fontSize = parseFloat(getComputedStyle(interact).fontSize) || 32;

    interactableLetters.forEach((letter) => {
      letter.currentY = 0;
      letter.targetY = 0;
      letter.currentX = 0;
      letter.targetX = 0;
      letter.currentRot = 0;
      letter.targetRot = 0;
      letter.currentScale = 0;
      letter.targetScale = 0;
      letter.baseRad = fontSize * currentRad;
      letter.baseMaxMove = fontSize * currentStrength;
      letter.baseMaxAngle = fontSize * currentStrength * 10;
    });

    // Reassign letters so detached spans actually get removed
    letters = letters.filter((l) => document.body.contains(l));
    letters.push(...interactableLetters);
  });

  if (!loopStarted) {
    loopStarted = true;
    window.addEventListener("pointermove", animateText);
    window.addEventListener("pointerleave", () => {
      letters.forEach((letter) => {
        letter.targetY = 0;
        letter.targetX = 0;
        letter.targetRot = 0;
        letter.targetScale = 0;
      });
    });
    animateLetters();
  }
}

function animateText(e) {
  // animating the repelling of the text
  // detect moevment so we can move the text accordingly
  const mouseX = e.clientX;
  const mouseY = e.clientY;

  letters.forEach((letter) => {
    const rect = letter.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2 - letter.currentX;
    const centerY = rect.top + rect.height / 2 - letter.currentY;

    const dx = centerX - mouseX;
    const dy = centerY - mouseY;
    const dist = Math.hypot(dx, dy);

    const currentRadius = letter.baseRad;
    const currentMaxMove = letter.baseMaxMove;
    const currentMaxAngle = letter.baseMaxAngle;
    // ah yes
    if (dist < currentRadius) {
      const force = (currentRadius - dist) / currentRadius;
      letter.targetY = Math.sign(dy || 1) * force * currentMaxMove;
      letter.targetX = Math.sign(dx || 1) * force * currentMaxMove;

      letter.targetRot =
        -((dx * dy) / (currentRadius * currentRadius)) *
        force *
        currentMaxAngle;

      const normX = Math.abs(dx) / (dist || 1);
      const normY = Math.abs(dy) / (dist || 1);
      letter.targetScale = (normY - normX) * force * 0.26;
    } else {
      letter.targetY = 0;
      letter.targetX = 0;
      letter.targetRot = 0;
      letter.targetScale = 0;
    }
  });
}
