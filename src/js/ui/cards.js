export function maekCard(parent, cardItem, expCount) {
  const newCard = document.createElement("button");
  const newTitleContainer = document.createElement("div");
  const newTitle = document.createElement("h3");
  const newLine = document.createElement("div");
  const newEXP = document.createElement("p");
  const newRarity = document.createElement("p");
  const newFace = document.createElement("p");
  const newInform = document.createElement("div");
  const newBottom = document.createElement("div");
  const cardCount = document.createElement("p");

  newTitleContainer.className = "titleContainer";
  newLine.className = "line";
  newEXP.textContent = "EXP: " + expCount;
  newRarity.textContent = cardItem.rarity.toUpperCase();
  newTitle.textContent = cardItem.name.toUpperCase();
  newFace.textContent = "Face: " + cardItem.face;
  newCard.className = "card";
  newInform.className = "cardInformation";
  newBottom.className = "cardBottom";
  cardCount.className = "cardCount";
  cardCount.textContent = "x1";

  newTitleContainer.appendChild(newTitle);
  newTitleContainer.appendChild(newRarity);
  newInform.appendChild(newEXP);
  newInform.appendChild(newFace);
  newBottom.appendChild(newInform);
  newBottom.appendChild(cardCount);
  newCard.appendChild(newTitleContainer);
  newCard.appendChild(newLine);
  newCard.appendChild(newBottom);
  Object.assign(newCard.dataset, cardItem);
  parent.prepend(newCard);

  return [cardCount, newFace, newCard];
}
