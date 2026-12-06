import { addUser } from "./leaderboards";

const midContainer = document.getElementById("midContainer");
const usernameHTML = `    
<div id="usernameContainer">
  <h3 style="color: #ffbb36;">Enter Username</h3>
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
export function addUsername(exp, seed) {
  midContainer.insertAdjacentHTML("beforeend", usernameHTML);
  const userInput = document.getElementById("username");
  const leaderboardAdd = document.getElementById("leaderboardAdd");
  leaderboardAdd.addEventListener(
    "click",
    () => addUser(userInput.value, exp, seed),
    { once: true },
  );
}
