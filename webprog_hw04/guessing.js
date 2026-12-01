/*
    CSC 4370 - Assignment 04
    Description: JavaScript functionality for the Number Guessing Game.
*/

// ------------------
// 1. Game variables
// ------------------

// Generate a random whole number between 1 and 100.
let secretNumber = Math.floor(Math.random() * 100) + 1;

// Maximum number of guesses allowed per round.
const MAX_GUESSES = 10;

// Track the number of guesses remaining.
let guessesLeft = MAX_GUESSES;

// Track wins and completed rounds.
let wins = 0;
let rounds = 0;

// Track whether the current round is active.
let gameActive = true;


// --------------------------------------
// 2. Connect JavaScript to HTML elements
// --------------------------------------

const guessForm = document.getElementById("guess-form");
const guessInput = document.getElementById("guess-input");

const feedback = document.getElementById("feedback");

const guessesDisplay = document.getElementById("guesses-left");
const winsDisplay = document.getElementById("wins");
const roundsDisplay = document.getElementById("rounds");

const clockDisplay = document.getElementById("clock");

const newGameButton = document.getElementById("new-game-button");

const soundToggle = document.getElementById("sound-toggle");
const soundStatus = document.getElementById("sound-status");


// ----------------
// 3. Sound effects
// ----------------

// Create sound objects.
// These files are optional; the game still works without them.

const correctSound = new Audio("sounds/correct.mp3");
const incorrectSound = new Audio("sounds/incorrect.mp3");

// Play a sound only when sound effects are enabled.
function playSound(sound) {

    if (soundToggle.checked) {

        sound.currentTime = 0;

        sound.play().catch(function () {
            // Ignore playback errors if the browser blocks audio.
        });

    }
}


// -------------------------
// 4. Update game statistics
// -------------------------

function updateStatistics() {

    guessesDisplay.textContent = guessesLeft;
    winsDisplay.textContent = wins;
    roundsDisplay.textContent = rounds;

}


// -------------------------
// 5. Start a new game round
// -------------------------

function startNewRound() {

    // Generate a different random number.
    secretNumber = Math.floor(Math.random() * 100) + 1;

    // Reset the number of guesses.
    guessesLeft = MAX_GUESSES;

    // Allow guesses again.
    gameActive = true;

    // Clear the previous input and feedback.
    guessInput.value = "";
    guessInput.disabled = false;

    // Display the new round information.
    feedback.textContent = "New round started! Make your guess.";

    // Update the displayed statistics.
    updateStatistics();

    // Place the cursor back in the input.
    guessInput.focus();

}


// ---------------------------
// 6. Check the player's guess
// ---------------------------

function checkGuess(event) {

    // Prevent the form from refreshing the page.
    event.preventDefault();

    // Do not accept guesses after the round ends.
    if (!gameActive) {
        return;
    }

    // Get the value entered by the player.
    const guess = Number(guessInput.value);

    // Validate the input.
    if (
        guessInput.value.trim() === "" ||
        !Number.isInteger(guess) ||
        guess < 1 ||
        guess > 100
    ) {

        feedback.textContent =
            "Invalid guess! Enter a whole number between 1 and 100.";

        playSound(incorrectSound);

        guessInput.value = "";
        guessInput.focus();

        // Invalid guesses do not consume an attempt.
        return;
    }


    // Every valid guess consumes one attempt.
    guessesLeft--;

    // Check whether the guess is correct.
    if (guess === secretNumber) {

        wins++;
        rounds++;

        feedback.textContent =
            "Correct! You guessed the secret number!";

        playSound(correctSound);

        updateStatistics();

        // End the current round.
        gameActive = false;
        guessInput.disabled = true;

        // Start another round after a short delay.
        setTimeout(function () {
            startNewRound();
        }, 2000);

    }

    // Check whether the guess is too low.
    else if (guess < secretNumber) {

        feedback.textContent =
            "Too Low! Try a higher number.";

        playSound(incorrectSound);

    }

    // Otherwise, the guess must be too high.
    else {

        feedback.textContent =
            "Too High! Try a lower number.";

        playSound(incorrectSound);

    }


    // Update the number of remaining guesses.
    updateStatistics();


    // Check whether the player ran out of guesses.
    if (guessesLeft === 0 && gameActive) {

        feedback.textContent =
            "Game Over! The secret number was " + secretNumber + ".";

        // Count this completed round.
        rounds++;

        // End the current round.
        gameActive = false;
        guessInput.disabled = true;

        updateStatistics();

        // Automatically start a new round.
        setTimeout(function () {
            startNewRound();
        }, 3000);

    }

    // Clear the input for the next guess.
    else if (gameActive) {

        guessInput.value = "";
        guessInput.focus();

    }

}


// ----------------------
// 7. Live digital clock
// ----------------------

function updateClock() {

    // Get the current time.
    const currentTime = new Date();

    // Format hours, minutes, and seconds.
    const hours = String(currentTime.getHours()).padStart(2, "0");

    const minutes = String(currentTime.getMinutes()).padStart(2, "0");

    const seconds = String(currentTime.getSeconds()).padStart(2, "0");

    // Display the formatted time.
    clockDisplay.textContent =
        hours + ":" + minutes + ":" + seconds;

}

// Update the clock every second.
updateClock();

setInterval(updateClock, 1000);


// ----------------
// 8. Sound toggle
// ----------------

soundToggle.addEventListener("change", function () {

    if (soundToggle.checked) {
        soundStatus.textContent = "On";
    }

    else {
        soundStatus.textContent = "Off";
    }

});


// -----------------
// 9. Restart button
// -----------------

newGameButton.addEventListener("click", function () {

    // Restart the game with a new secret number.
    startNewRound();

});


// --------------------------------
// 10. Event listener for guessing
// --------------------------------

// Listen for the player submitting the form.
guessForm.addEventListener("submit", checkGuess);


// ----------------------
// 11. Initial game setup
// -----------------------

updateStatistics();
