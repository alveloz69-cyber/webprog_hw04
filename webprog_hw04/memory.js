
/*
    Assignment 04 - Part B
    Memory Matching Game

    Features:
    - 8, 10, or 12 pairs
    - Easy, Medium, and Hard memorization periods
    - Countdown timer
    - Overtime scoring
    - Match and incorrect-attempt scoring
    - Top-five leaderboard
*/

// ------------------------------
// GAME SETTINGS
// ------------------------------

// Starting score is 100 points.
// This is a design choice because the assignment
// does not specify a starting score.
const STARTING_SCORE = 100;

// Memorization time for each difficulty.
const memorizationTimes = {
    easy: 3,
    medium: 5,
    hard: 8
};

// Time limit based on the number of pairs.
const gameTimeLimits = {
    8: 120,
    10: 150,
    12: 180
};

// Picture files used for the matching game.
const pictureFiles = [
    "images/picture1.jpg",
    "images/picture2.jpg",
    "images/picture3.jpg",
    "images/picture4.jpg",
    "images/picture5.jpg",
    "images/picture6.jpg",
    "images/picture7.jpg",
    "images/picture8.jpg",
    "images/picture9.jpg",
    "images/picture10.jpg",
    "images/picture11.jpg",
    "images/picture12.jpg"
];

// ------------------------------
// HTML ELEMENTS
// ------------------------------

const difficultySelect = document.getElementById("difficulty");
const pairCountSelect = document.getElementById("pair-count");
const startButton = document.getElementById("start-game");

const gameMessage = document.getElementById("game-message");
const memoryBoard = document.getElementById("memory-board");

const timeDisplay = document.getElementById("time-left");
const scoreDisplay = document.getElementById("current-score");
const matchedDisplay = document.getElementById("matched-pairs");
const attemptsDisplay = document.getElementById("attempts");
const overtimeDisplay = document.getElementById("overtime");

// ------------------------------
// GAME VARIABLES
// ------------------------------

let cards = [];

let firstCard = null;
let secondCard = null;

let lockBoard = false;
let gameFinished = false;

let matchedPairs = 0;
let attempts = 0;
let currentScore = STARTING_SCORE;

let timeLeft = 120;
let overtimeSeconds = 0;

let memoryTimer = null;
let gameTimer = null;
let mismatchTimeout = null;

// ------------------------------
// SHUFFLE THE CARDS
// ------------------------------

// Randomize the order of the cards.
function shuffleCards(cardArray) {
    for (let i = cardArray.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));

        const temporaryCard = cardArray[i];

        cardArray[i] = cardArray[randomIndex];
        cardArray[randomIndex] = temporaryCard;
    }

    return cardArray;
}

// ------------------------------
// CREATE THE CARDS
// ------------------------------

function createCards(numberOfPairs) {
    cards = [];

    // Use the selected number of pictures.
    const selectedPictures = pictureFiles.slice(0, numberOfPairs);

    // Create two cards for every picture.
    selectedPictures.forEach(function (picture, index) {
        const pairId = index + 1;

        cards.push({
            pairId: pairId,
            picture: picture
        });

        cards.push({
            pairId: pairId,
            picture: picture
        });
    });

    // Shuffle all cards before displaying them.
    shuffleCards(cards);

    // Remove cards from the previous game.
    memoryBoard.textContent = "";

    // Create the HTML button for each card.
    cards.forEach(function (card, index) {
        const cardButton = document.createElement("button");

        cardButton.type = "button";
        cardButton.className = "memory-card";
        cardButton.dataset.pairId = card.pairId;

        // Create the picture shown on the card.
        const picture = document.createElement("img");

        picture.src = card.picture;
        picture.alt = "Memory matching picture " + card.pairId;

        // Create the numbered card back.
        const cardNumber = document.createElement("span");

        cardNumber.className = "card-number";
        cardNumber.textContent = index + 1;

        cardButton.appendChild(picture);
        cardButton.appendChild(cardNumber);

        // Cards begin face-up during memorization.
        cardButton.addEventListener("click", function () {
            selectCard(cardButton);
        });

        memoryBoard.appendChild(cardButton);
    });
}

// ------------------------------
// UPDATE GAME STATISTICS
// ------------------------------

function updateStatistics() {
    timeDisplay.textContent = timeLeft;
    scoreDisplay.textContent = currentScore;
    matchedDisplay.textContent =
        matchedPairs + " / " + pairCountSelect.value;
    attemptsDisplay.textContent = attempts;
    overtimeDisplay.textContent = overtimeSeconds;
}

// ------------------------------
// START A NEW GAME
// ------------------------------

function startGame() {
    // Stop timers from any previous game.
    clearInterval(memoryTimer);
    clearInterval(gameTimer);
    clearTimeout(mismatchTimeout);

    // Reset game variables.
    firstCard = null;
    secondCard = null;

    lockBoard = true;
    gameFinished = false;

    matchedPairs = 0;
    attempts = 0;
    currentScore = STARTING_SCORE;

    overtimeSeconds = 0;

    // Read the player's selected settings.
    const difficulty = difficultySelect.value;
    const numberOfPairs = Number(pairCountSelect.value);

    // Set the memorization period.
    let memorizeSeconds = memorizationTimes[difficulty];

    // Set the game time limit.
    timeLeft = gameTimeLimits[numberOfPairs];

    // Update the page before the game begins.
    updateStatistics();

    // Disable changing settings during the game.
    difficultySelect.disabled = true;
    pairCountSelect.disabled = true;

    // Create and display the shuffled cards.
    createCards(numberOfPairs);

    gameMessage.textContent =
        "Memorize the pictures! " + memorizeSeconds + " seconds remaining.";

    // Start the memorization countdown.
    memoryTimer = setInterval(function () {
        memorizeSeconds--;

        if (memorizeSeconds > 0) {
            gameMessage.textContent =
                "Memorize the pictures! " +
                memorizeSeconds +
                " seconds remaining.";
        } else {
            // End memorization and hide unmatched cards.
            clearInterval(memoryTimer);

            hideUnmatchedCards();

            lockBoard = false;

            gameMessage.textContent =
                "Find all " + numberOfPairs + " matching pairs!";

            // Start the actual game timer.
            startGameTimer();
        }
    }, 1000);
}

// ------------------------------
// HIDE THE UNMATCHED CARDS
// ------------------------------

function hideUnmatchedCards() {
    const allCards = memoryBoard.querySelectorAll(".memory-card");

    allCards.forEach(function (card) {
        // Keep already matched cards visible.
        if (!card.classList.contains("matched")) {
            card.classList.add("card-hidden");
        }
    });
}

// ------------------------------
// SELECT A CARD
// ------------------------------

function selectCard(card) {
    // Do not allow selections before the game starts
    // or after the game finishes.
    if (lockBoard || gameFinished) {
        return;
    }

    // Do not allow selecting an already matched card.
    if (card.classList.contains("matched")) {
        return;
    }

    // Do not allow selecting the same card twice.
    if (card === firstCard) {
        return;
    }

    // Reveal the selected card.
    card.classList.remove("card-hidden");

    // Store the first selected card.
    if (firstCard === null) {
        firstCard = card;
        return;
    }

    // Store the second selected card.
    secondCard = card;

    // One attempt consists of selecting two cards.
    attempts++;

    updateStatistics();

    // Compare the two selected cards.
    checkForMatch();
}

// ------------------------------
// CHECK IF CARDS MATCH
// ------------------------------

function checkForMatch() {
    const firstPair = firstCard.dataset.pairId;
    const secondPair = secondCard.dataset.pairId;

    // Check whether both cards contain the same picture.
    if (firstPair === secondPair) {
        // Correct match.
        currentScore += 10;

        matchedPairs++;

        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        firstCard.disabled = true;
        secondCard.disabled = true;

        gameMessage.textContent = "Correct match! +10 points.";

        // Clear the selected cards.
        resetSelectedCards();

        updateStatistics();

        // Check whether every pair has been matched.
        if (matchedPairs === Number(pairCountSelect.value)) {
            endGame(true);
        }
    } else {
        // Incorrect match.
        currentScore -= 5;

        lockBoard = true;

        gameMessage.textContent = "Not a match. -5 points.";

        updateStatistics();

        // Hide both cards after a short delay.
        mismatchTimeout = setTimeout(function () {
            firstCard.classList.add("card-hidden");
            secondCard.classList.add("card-hidden");

            resetSelectedCards();

            lockBoard = false;
        }, 1000);
    }
}

// ------------------------------
// RESET SELECTED CARDS
// ------------------------------

function resetSelectedCards() {
    firstCard = null;
    secondCard = null;
}

// ------------------------------
// GAME COUNTDOWN AND OVERTIME
// ------------------------------

function startGameTimer() {
    gameTimer = setInterval(function () {

        // Reduce the remaining time.
        if (timeLeft > 0) {
            timeLeft--;

            if (timeLeft === 0) {
                gameMessage.textContent =
                    "Time is up! Continue matching in overtime.";
            }
        } else {
            // The player can continue after the time limit.
            // Each full overtime second costs one point.
            overtimeSeconds++;

            currentScore--;

            gameMessage.textContent =
                "Overtime! You are losing 1 point per second.";
        }

        updateStatistics();

    }, 1000);
}

// ------------------------------
// END THE GAME
// ------------------------------

function endGame(won) {
    // Prevent the game from ending more than once.
    if (gameFinished) {
        return;
    }

    gameFinished = true;
    lockBoard = true;

    // Stop all running timers.
    clearInterval(memoryTimer);
    clearInterval(gameTimer);
    clearTimeout(mismatchTimeout);

    // Enable the setup controls again.
    difficultySelect.disabled = false;
    pairCountSelect.disabled = false;

    updateStatistics();

    if (won) {
        gameMessage.textContent =
            "Congratulations! You matched every pair. Final score: " +
            currentScore +
            " points.";

        // Ask for a name only if the score qualifies.
        if (qualifiesForLeaderboard(currentScore)) {
            const playerName = prompt(
                "Congratulations! You earned a top-five score. Enter your name:"
            );

            // Do not save if the player cancels or enters a blank name.
            if (playerName === null || playerName.trim() === "") {
                gameMessage.textContent +=
                    " Your score was not saved because no name was entered.";
            } else {
                const saved = saveScore(playerName, currentScore);

                if (saved) {
                    gameMessage.textContent +=
                        " Your score was added to the leaderboard!";
                } else {
                    gameMessage.textContent +=
                        " Your score could not be saved.";
                }
            }
        } else {
            gameMessage.textContent +=
                " Your score did not qualify for the top five.";
        }

    } else {
        gameMessage.textContent =
            "Game ended. Final score: " + currentScore + " points.";
    }
}

// ------------------------------
// START BUTTON EVENT
// ------------------------------

// Clicking Start Game begins a new game.
// Clicking it again during a game restarts that game.
startButton.addEventListener("click", startGame);

// Display the saved leaderboard when the page loads.
displayLeaderboard();

// Show the initial game statistics.
updateStatistics();
