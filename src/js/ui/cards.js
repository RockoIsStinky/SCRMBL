export function maekCard(parent, cardItem, expCount, extra) {
  const newCard = document.createElement("button");
  const newTitleContainer = document.createElement("div");
  const newTitle = document.createElement("h3");
  const newLine = document.createElement("div");
  const newEXP = document.createElement("p");
  const newRarity = document.createElement("p");
  const newInform = document.createElement("div");
  const newBottom = document.createElement("div");

  const patternGrid = document.createElement("div");
  patternGrid.className = "patternGrid";

  let newFace;
  let cardCount;
  newTitleContainer.className = "titleContainer";
  newLine.className = "line";
  newEXP.textContent = "EXP: " + expCount;
  newRarity.textContent = cardItem.rarity.toUpperCase();
  newTitle.textContent = cardItem.name.toUpperCase();
  newCard.className = "card";
  newInform.className = "cardInformation";
  newBottom.className = "cardBottom";

  newTitleContainer.appendChild(newTitle);
  newTitleContainer.appendChild(newRarity);
  newInform.appendChild(newEXP);
  newBottom.appendChild(newInform);

  const cellClasses = {
    "+": "positiveCell",
    R: "redCell",
    G: "greenCell",
    B: "blueCell",
    O: "orangeCell",
    W: "whiteCell",
    Y: "yellowCell",
  };

  if (cardItem.type !== "entire" && cardItem.type !== "piece") {
    for (let row = 0; row < cardItem.grid.length; row++) {
      for (let col = 0; col < cardItem.grid[row].length; col++) {
        const symbol = cardItem.grid[row][col];
        const cellClass = cellClasses[symbol] || "negativeCell";

        patternGrid.insertAdjacentHTML(
          "beforeend",
          `<div class="${cellClass}"></div>`,
        );
      }
    }
    newTitle.appendChild(patternGrid);
  }

  if (extra) {
    newFace = document.createElement("p");
    cardCount = document.createElement("p");

    cardCount.textContent = "x1";
    cardCount.className = "cardCount";
    newFace.textContent = "Face: " + cardItem.face;

    newInform.appendChild(newFace);
    newBottom.appendChild(cardCount);
  }
  newCard.appendChild(newTitleContainer);
  newCard.appendChild(newLine);
  newCard.appendChild(newBottom);
  Object.assign(newCard.dataset, cardItem);
  parent.prepend(newCard);
  return [cardCount, newFace, newCard];
}
