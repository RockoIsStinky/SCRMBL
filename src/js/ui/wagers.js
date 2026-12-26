export function loadWager(containerSelector, name, count, exp, character) {
  const container = document.querySelector(containerSelector);
  const wagerItems = container.querySelector(".wagerItems");
  const wagerEXPs = container.querySelector(".wagerEXPs");

  const nameItem = document.createElement("span");
  const seperatorItem = document.createElement("span");
  const countItem = document.createElement("span");
  const expItem = document.createElement("span");
  const amountItem = document.createElement("span");

  nameItem.textContent = name.toUpperCase();
  seperatorItem.textContent = "|";
  countItem.textContent = `${count}X`;
  expItem.textContent = " EXP";
  amountItem.textContent = character + "0";

  const payoutItem = document.createElement("p");
  payoutItem.classList.add("wagerItemExp");
  payoutItem.append(amountItem, expItem);

  wagerItems.append(countItem, seperatorItem, nameItem);
  wagerEXPs.appendChild(payoutItem);

  let currEXP = 0;

  function animateEXP(targetEXP) {
    const startEXP = currEXP;
    const duration = 3000;
    const startTime = performance.now();
    function animate(now) {
      const t = Math.min((now - startTime) / duration, 1);
      currEXP = Math.trunc(startEXP + (targetEXP - startEXP) * t);

      amountItem.textContent = character + currEXP;

      if (t < 1) requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  animateEXP(exp);

  return { nameItem, countItem, animateEXP };
}
