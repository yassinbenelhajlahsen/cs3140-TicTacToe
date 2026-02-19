/**********************************************
 * File: app.js
 * Description: A simple Tic-Tac-Toe game
 * Author: [Yassin Benelhajlahsen]
 **********************************************/

// Select the status display element from the DOM.
// We'll use this to display messages to the user.
const statusDisplay = document.querySelector(".game--status");
const gameContainer = document.querySelector(".game--container");

// Set initial game state values
let gameActive = true; // This keeps track of whether the game is active or has ended
let currentPlayer = "X"; // This tracks whose turn it currently is
let gameState = ["", "", "", "", "", "", "", "", ""]; // Represents the 9 cells in the game board

// A function to return the current player's turn message
const currentPlayerTurn = () => `It's ${currentPlayer}'s turn`;

// Display the initial status message in the DOM
setStatusMessage(currentPlayerTurn(), "status-x-turn");

// Define the possible winning conditions for Tic-Tac-Toe
// Each array within this array represents a set of indices in 'gameState'
// that forms a winning line
const winningConditions = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const cells = document.querySelectorAll(".cell");
const winningLine = document.createElement("div");
winningLine.className = "win-line";
gameContainer.appendChild(winningLine);
let currentWinningCondition = null;

function drawWinningLine(winCondition) {
  const [startIndex, , endIndex] = winCondition;
  const startCell = cells[startIndex];
  const endCell = cells[endIndex];

  if (!startCell || !endCell) {
    return;
  }

  const containerRect = gameContainer.getBoundingClientRect();
  const startRect = startCell.getBoundingClientRect();
  const endRect = endCell.getBoundingClientRect();

  const x1 = startRect.left - containerRect.left + startRect.width / 2;
  const y1 = startRect.top - containerRect.top + startRect.height / 2;
  const x2 = endRect.left - containerRect.left + endRect.width / 2;
  const y2 = endRect.top - containerRect.top + endRect.height / 2;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const extension = 64;
  const baseLength = Math.hypot(dx, dy);
  if (baseLength === 0) {
    return;
  }
  const length = baseLength + extension;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const unitX = dx / baseLength;
  const unitY = dy / baseLength;
  const lineStartX = x1 - unitX * (extension / 2);
  const lineStartY = y1 - unitY * (extension / 2);

  winningLine.style.width = `${length}px`;
  winningLine.style.transform = `translate(${lineStartX}px, ${lineStartY}px) rotate(${angle}deg)`;
  winningLine.classList.add("show");
}

function clearWinningLine() {
  winningLine.classList.remove("show");
  winningLine.style.width = "0";
  winningLine.style.transform = "translate(0, 0) rotate(0deg)";
}

function setStatusMessage(message, statusClass = "") {
  statusDisplay.textContent = message;
  statusDisplay.classList.remove(
    "status-x-win",
    "status-o-win",
    "status-x-turn",
    "status-o-turn"
  );
  if (statusClass) {
    statusDisplay.classList.add(statusClass);
  }
}

/**
 * handleCellPlayed
 * ----------------
 * Updates the gameState array and the clicked cell with the current player's symbol.
 * @param {HTMLElement} clickedCell - The cell that was clicked in the UI.
 * @param {number} clickedCellIndex - The index of the clicked cell in the gameState.
 */
function handleCellPlayed(clickedCell, clickedCellIndex) {
  // Update the game state to reflect the move
  gameState[clickedCellIndex] = currentPlayer;
  // Display the current player's symbol in the clicked cell
  clickedCell.innerHTML = currentPlayer;
  clickedCell.classList.remove("player-x", "player-o");
  clickedCell.classList.add(currentPlayer === "X" ? "player-x" : "player-o");
}

/**
 * handlePlayerChange
 * ------------------
 * Switches the active player from X to O or O to X.
 * Also updates the UI text to notify whose turn it is.
 */
function handlePlayerChange() {
  // Toggle the current player
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  // Update the status text to reflect the new player's turn
  setStatusMessage(
    currentPlayerTurn(),
    currentPlayer === "X" ? "status-x-turn" : "status-o-turn"
  );
}

/**
 * handleResultValidation
 * ----------------------
 * Checks if the current move caused a win or a draw.
 * If a win, display a win message and end the game.
 * If a draw, display a draw message and end the game.
 * Otherwise, switch players.
 */
function handleResultValidation() {
  let roundWon = false;
  let winningCondition = null;

  // Iterate through each winning condition
  for (let i = 0; i < winningConditions.length; i++) {
    // Destructure the three cell indices that form a potential win
    const [a, b, c] = winningConditions[i];

    // If any cell is empty, skip this iteration
    if (gameState[a] === "" || gameState[b] === "" || gameState[c] === "") {
      continue;
    }

    // Check if these three positions match, indicating a win
    if (gameState[a] === gameState[b] && gameState[b] === gameState[c]) {
      roundWon = true;
      winningCondition = winningConditions[i];
      break;
    }
  }

  // If the round is won, display the winner and end the game
  if (roundWon) {
    currentWinningCondition = winningCondition;
    drawWinningLine(currentWinningCondition);
    setStatusMessage(
      `Player ${currentPlayer} has won!`,
      currentPlayer === "X" ? "status-x-win" : "status-o-win"
    );
    gameActive = false;
    return;
  }

  // If there are no empty cells in 'gameState', it's a draw
  const roundDraw = !gameState.includes("");
  if (roundDraw) {
    setStatusMessage("Game ended in a draw!");
    gameActive = false;
    return;
  }

  // If the game is neither won nor drawn, switch to the next player
  handlePlayerChange();
}

/**
 * handleCellClick
 * ---------------
 * This function is triggered whenever a cell in the board is clicked.
 * It determines which cell was clicked, checks if that cell is already used
 * or if the game is inactive, and if valid, calls the functions to update the game state.
 * @param {Event} clickedCellEvent - The click event on one of the cells.
 */
function handleCellClick(clickedCellEvent) {
  // The clicked cell element
  const clickedCell = clickedCellEvent.target;

  // The index of the cell based on its data attribute
  const clickedCellIndex = parseInt(
    clickedCell.getAttribute("data-cell-index")
  );

  // If the cell is already filled or the game is not active, don't do anything
  if (gameState[clickedCellIndex] !== "" || !gameActive) {
    return;
  }

  // Otherwise, handle the cell being played and validate results
  handleCellPlayed(clickedCell, clickedCellIndex);

  handleResultValidation();
}

/**
 * handleRestartGame
 * -----------------
 * Resets the game to its initial state:
 *  - Clears the board
 *  - Resets the 'gameState' array
 *  - Reactivates the game
 *  - Sets the current player to X
 *  - Updates the status display
 */
function handleRestartGame() {
  gameActive = true;
  currentPlayer = "X";
  currentWinningCondition = null;
  gameState = ["", "", "", "", "", "", "", "", ""];
  setStatusMessage(currentPlayerTurn(), "status-x-turn");
  clearWinningLine();

  // Clear each cell in the UI
  cells.forEach((cell) => {
    cell.innerHTML = "";
    cell.classList.remove("player-x", "player-o");
  });
}

// Add event listeners to each cell for a click event
cells.forEach((cell) => cell.addEventListener("click", handleCellClick));

// Add event listener to the restart button
document
  .querySelector(".game--restart")
  .addEventListener("click", handleRestartGame);

window.addEventListener("resize", () => {
  if (currentWinningCondition) {
    drawWinningLine(currentWinningCondition);
  }
});
