export function loadWager(name, count, exp, character) {
  console.log("exp received:", exp);
  const wagerItems = document.querySelector("#wagerItems");
  const wagerEXPs = document.querySelector("#wagerEXPs");

  const item = document.createElement("p");
  const payoutItem = document.createElement("p");
  console.log("wager true on: ", name);

  item.textContent = name.toUpperCase() + " | " + count + "X";
  payoutItem.textContent = character + "0 EXP";

  wagerItems.appendChild(item);
  wagerEXPs.appendChild(payoutItem);

  let currEXP = 0;

  function animateEXP(targetEXP) {
    const startEXP = currEXP;
    const duration = 3000;
    const startTime = performance.now();
    function animate(now) {
      const t = Math.min((now - startTime) / duration, 1);
      currEXP = Math.trunc(startEXP + (targetEXP - startEXP) * t);

      payoutItem.textContent = character + currEXP + " EXP";

      if (t < 1) requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  animateEXP(exp);

  return { item, animateEXP };
}
