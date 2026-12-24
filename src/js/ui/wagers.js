export function loadSucessfulWagers(name, count, exp) {
  const wagerItems = document.querySelector("#wagerItems");
  const wagerEXPs = document.querySelector("#wagerEXPs");
  const item = document.createElement("p");
  const payoutItem = document.createElement("p");
  item.textContent = name.toUpperCase() + " | " + count + "X";
  payoutItem.textContent = "+" + Math.trunc(exp) + " EXP";
  wagerItems.appendChild(item);
  wagerEXPs.appendChild(payoutItem);
}
