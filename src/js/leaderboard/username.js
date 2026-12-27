import { addUser } from "./leaderboards";
import { getUsername, setUsername } from "../auth";

const midContainer = document.getElementById("midContainer");

const usernameHTML = `
<div id="usernameContainer">
  <h3>Enter Username</h3>
  <div id="usernameInputContainer">
    <input
      type="text"
      id="username"
      name="username"
      autocomplete="off"
      autocorrect="off"
      placeholder="choose your username (1 time only)"
      minlength="4"
      maxlength="16"
    />
    <button id="leaderboardAdd">add</button>
  </div>
</div>`;

export async function addUsername(exp, seed) {
  const username = await getUsername();
  console.log("saved username: ", username);
  console.log("username exists: ", !!username);

  if (username) {
    await addUser(username, exp, seed);
    return;
  }

  midContainer.insertAdjacentHTML("beforeend", usernameHTML);

  const userInput = document.getElementById("username");
  const leaderboardAdd = document.getElementById("leaderboardAdd");

  leaderboardAdd.addEventListener("click", async () => {
    const value = userInput.value.trim();

    if (value.length < 4 || value.length > 16) return;

    try {
      await setUsername(value);
      await addUser(value, exp, seed);

      leaderboardAdd.textContent = "added!";
      leaderboardAdd.disabled = true;
    } catch (error) {
      console.error(error);
      leaderboardAdd.textContent = "try again";
    }
  });
}
