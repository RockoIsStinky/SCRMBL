import { supabase } from "../supabase";

async function getLeaderboard() {
  const { data, error } = await supabase
    .from("leaderboard")
    .select("username, exp, seed")
    .order("exp", { ascending: false });

  if (error) throw error;

  return data;
}

export async function loadLeaderboard() {
  const leaderboardContainer = document.getElementById("leaderboardContainer");

  leaderboardContainer.innerHTML = "<tr><td colspan='4'>Loading...</td></tr>";

  try {
    const all = await getLeaderboard();
    const top5 = all.slice(0, 5);

    leaderboardContainer.innerHTML = "";

    top5.forEach((user, idx) => {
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
    const all = await getLeaderboard();

    leaderboardContainer.innerHTML = "";

    all.forEach((user, idx) => {
      const rank = idx + 1;
      const row = document.createElement("tr");

      if (rank <= 5) row.classList.add(`rank-${rank}`);

      const rankCell = document.createElement("td");

      if (rank <= 3) top3.push(user.username);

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
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) throw authError;
  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase.from("leaderboard").insert({
    user_id: user.id,
    username,
    exp,
    seed,
  });

  if (error) throw error;

  await loadLeaderboard();
}
