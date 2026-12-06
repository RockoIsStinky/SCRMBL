export function textInteraction() {
  // took from RAIL.CO, one of my other projects, a slightly modified version of my old code
  const interactables = document.querySelectorAll(".interactable");
  const alpha = 0.2;
  let letters = [];

  interactables.forEach((interact) => {
    const tagName = interact.tagName;
    const img = interact.querySelector("img");

    const currentRad =
      tagName === "P" ? 2 : img ? 2 : tagName === "H3" ? 2 : 1.4;
    const currentStrength =
      tagName === "P" ? 0.08 : tagName === "H3" ? 0.09 : 0.03;

    if (img) {
      interact.innerHTML = `<span>${img.outerHTML}</span>`;
    } else {
      const text = interact.textContent.trim();

      interact.innerHTML = [...text]
        .map((char, i) =>
          char === " "
            ? "&nbsp;"
            : `<span style="animation-delay:${i * 0.12}s">${char}</span>`,
        )
        .join("");
    }

    const interactableLetters = interact.querySelectorAll("span"); // seperates into span so we get it
    interactableLetters.forEach((letter) => {
      const rect = letter.getBoundingClientRect();

      letter.currentY = 0;
      letter.targetY = 0;
      letter.currentX = 0;
      letter.targetX = 0;
      letter.currentRot = 0;
      letter.targetRot = 0;
      letter.currentScale = 0;
      letter.targetScale = 0;
      letter.baseRad = rect.height * currentRad;
      letter.baseMaxMove = rect.height * currentStrength;
      letter.baseMaxAngle = rect.height * currentStrength * 10;
    });
    letters.push(...interactableLetters);
  });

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

  window.addEventListener("pointermove", animateText);
  window.addEventListener("pointermove", animateText);

  window.addEventListener("pointerleave", () => {
    letters.forEach((letter) => {
      letter.targetY = 0;
      letter.targetX = 0;
      letter.targetRot = 0;
      letter.targetScale = 1;
    });
  });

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
      const currentMaxScale = 10;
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

  animateLetters();
}
