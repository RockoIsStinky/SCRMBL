export function loadSucessfulWagers(name, count, exp) {
  const wagerItems = document.querySelector("#wagerItems");
  const wagerEXPs = document.querySelector("#wagerEXPs");

  const item = document.createElement("p");
  const payoutItem = document.createElement("p");
  console.log("wager true on: ", name);

  item.textContent = name.toUpperCase() + " | " + count + "X";
  payoutItem.textContent = "+0 EXP";

  wagerItems.appendChild(item);
  wagerEXPs.appendChild(payoutItem);

  const duration = 3000;
  const startTime = performance.now();

  function animate(now) {
    const t = Math.min((now - startTime) / duration, 1);
    const currentEXP = Math.trunc(exp * t);

    payoutItem.textContent = "+" + currentEXP + " EXP";

    if (t < 1) requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}
