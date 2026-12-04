import { addUser } from "./leaderboards";

const midContainer = document.getElementById("midContainer");
const usernameHTML = `    
<div id="usernameContainer">
   <input
    type="text"
    id="username"
    name="username"
    autocomplete="off"
    autocorrect="off"
    placeholder="rockothechud67"
    minlength="4"
    maxlength="16"
  />
  <button id="leaderboardAdd">add to leaderboards</button>
</div>`;
export function addUsername() {
  midContainer.insertAdjacentHTML("beforeend", usernameHTML);
  const userInput = document.getElementById("username");
  const leaderboardAdd = document.getElementById("leaderboardAdd");
  leaderboardAdd.addEventListener(
    "click",
    () => addUser(userInput.value, totalEXP, finalSeed),
    { once: true },
  );
}
