
function playGame(game) {
    document.querySelector(".games").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");

    const titles = {
        "tetris": "TETRIS",
        "block-puzzle": "BLOCK PUZZLE",
        "2048": "2048",
        "snake": "SNAKE",
        "pacman": "PAC-MAN",
        "breakout": "BREAKOUT"
    };

    document.getElementById("game-title").textContent =
        titles[game] || game.toUpperCase();

    if (game === "tetris") startTetris();
    if (game === "block-puzzle") startBlockPuzzle();
    if (game === "2048") start2048();
    if (game === "snake") startSnake();
    if (game === "pacman") startPacman();
    if (game === "breakout") startBreakout();
}

function goHome() {
    if (typeof stopTetris === "function") stopTetris();
    if (typeof stopBlockPuzzle === "function") stopBlockPuzzle();
    if (typeof stop2048 === "function") stop2048();
    if (typeof stopSnake === "function") stopSnake();
    if (typeof stopPacman === "function") stopPacman();
    if (typeof stopBreakout === "function") stopBreakout();

    document.querySelector(".games").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
}
