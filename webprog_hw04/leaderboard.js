
// The localStorage name used to save the leaderboard.
const LEADERBOARD_KEY = "assignment04MemoryLeaderboard";

// Get the saved leaderboard from localStorage.
function getLeaderboard() {
    try {
        const savedScores = localStorage.getItem(LEADERBOARD_KEY);

        // If no scores have been saved, return an empty list.
        if (savedScores === null) {
            return [];
        }

        const scores = JSON.parse(savedScores);

        // Make sure the saved information is an array.
        if (!Array.isArray(scores)) {
            return [];
        }

        // Keep only entries with valid names and scores.
        return scores.filter(function (entry) {
            return (
                entry &&
                typeof entry.name === "string" &&
                Number.isFinite(entry.score)
            );
        });
    } catch (error) {
        // Handle invalid saved data or unavailable localStorage.
        console.error("Could not load leaderboard:", error);
        return [];
    }
}

// Sort scores from highest to lowest.
// If scores are tied, the earlier saved score comes first.
function sortLeaderboard(scores) {
    return scores.sort(function (a, b) {
        if (b.score !== a.score) {
            return b.score - a.score;
        }

        return a.timestamp - b.timestamp;
    });
}

// Check whether a score qualifies for the top five.
function qualifiesForLeaderboard(score) {
    const scores = sortLeaderboard(getLeaderboard());

    // Any score qualifies if fewer than five entries exist.
    if (scores.length < 5) {
        return true;
    }

    // A new score must be higher than the current fifth-place score.
    // Older entries keep their position when scores are tied.
    return score > scores[4].score;
}

// Save a player's score.
function saveScore(name, score) {
    const playerName = name.trim();

    // Do not save blank names or invalid scores.
    if (playerName === "" || !Number.isFinite(score)) {
        return false;
    }

    try {
        const scores = getLeaderboard();

        // Add the new score and the time it was saved.
        scores.push({
            name: playerName,
            score: score,
            timestamp: Date.now()
        });

        // Sort the scores and keep only the highest five.
        const topFive = sortLeaderboard(scores).slice(0, 5);

        localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(topFive));

        // Refresh the leaderboard on the page.
        displayLeaderboard();

        return true;
    } catch (error) {
        console.error("Could not save leaderboard:", error);
        return false;
    }
}

// Display the top five scores on the page.
function displayLeaderboard() {
    const leaderboardList = document.getElementById("leaderboard-list");

    // Stop if the current page does not have a leaderboard.
    if (!leaderboardList) {
        return;
    }

    const scores = sortLeaderboard(getLeaderboard());

    // Clear the previous leaderboard.
    leaderboardList.textContent = "";

    // Display a message if there are no saved scores.
    if (scores.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = "No scores saved yet.";
        leaderboardList.appendChild(emptyMessage);
        return;
    }

    // Create one list item for each saved score.
    scores.forEach(function (entry) {
        const listItem = document.createElement("li");

        listItem.textContent = entry.name + " - " + entry.score + " points";

        leaderboardList.appendChild(listItem);
    });
}

// Display saved scores when the page first loads.
displayLeaderboard();
