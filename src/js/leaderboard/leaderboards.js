const API_URL =
  "https://script.google.com/macros/s/AKfycbyoN7Hq9IA5nVyyL0v4ZXTsV7qKaJBlHxKyDOee0hD6x7pXVeq1zfe0vVzVL_Ic2wWI6w/exec";

export async function loadLeaderboard() {
  const leaderboardContainer = document.getElementById("leaderboardContainer");
  leaderboardContainer.innerHTML = "<tr><td colspan='4'>Loading...</td></tr>";
  try {
    const res = await fetch(API_URL);
    const all = await res.json();
    const top10 = await all.slice(0, 10);

    leaderboardContainer.innerHTML = "";

    top10.forEach((user, idx) => {
      const rank = idx + 1;
      const row = document.createElement("tr");
      if (rank <= 5) row.classList.add(`rank-${rank}`);
      const rankCell = document.createElement("td");
      rankCell.textContent =
        rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;

      const nameCell = document.createElement("td");
      nameCell.textContent = user.username;

      const seedCell = document.createElement("td");
      const seedBadge = document.createElement("span");
      seedBadge.className = "seed-badge";
      seedBadge.textContent = user.seed;
      seedCell.appendChild(seedBadge);

      const expCell = document.createElement("td");
      expCell.textContent = `${Number(user.exp).toLocaleString()} EXP`;

      row.append(rankCell, nameCell, seedCell, expCell);
      leaderboardContainer.appendChild(row);
    });
  } catch (err) {
    leaderboardContainer.innerHTML =
      "<tr><td colspan='4'>Failed to load leaderboard waaa</td></tr>";
    console.error(err);
  }
}

export async function loadAllLeaderboard() {
  const leaderboardContainer = document.getElementById("leaderboardContainer");
  leaderboardContainer.innerHTML = "<tr><td colspan='4'>Loading...</td></tr>";

  const top3 = [];
  try {
    const res = await fetch(API_URL);
    const all = await res.json();

    leaderboardContainer.innerHTML = "";

    all.forEach((user, idx) => {
      const rank = idx + 1;
      const row = document.createElement("tr");
      if (rank <= 5) row.classList.add(`rank-${rank}`);
      const rankCell = document.createElement("td");

      if (Number(rankCell.textContent) <= 3) {
        top3.push(user.username);
      }

      rankCell.textContent =
        rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`;

      const nameCell = document.createElement("td");
      nameCell.textContent = user.username;

      const seedCell = document.createElement("td");
      const seedBadge = document.createElement("span");
      seedBadge.className = "seed-badge";
      seedBadge.textContent = user.seed;
      seedCell.appendChild(seedBadge);

      const expCell = document.createElement("td");
      expCell.textContent = `${Number(user.exp).toLocaleString()} EXP`;

      row.append(rankCell, nameCell, seedCell, expCell);
      leaderboardContainer.appendChild(row);
    });
  } catch (err) {
    leaderboardContainer.innerHTML =
      "<tr><td colspan='4'>Failed to load leaderboard waaa</td></tr>";
    console.error(err);
  }
  return top3;
}

export async function addUser(username, exp, seed) {
  await fetch(API_URL, {
    method: "POST",
    body: JSON.stringify({ username, exp, seed }),
  });
  await loadLeaderboard();
}
