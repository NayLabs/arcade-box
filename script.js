function playGame(game) {
    document.querySelector(".games").classList.add("hidden");
    document.getElementById("game-screen").classList.remove("hidden");

    const titles = {
        "tetris": "TETRIS",
        "block-puzzle": "BLOCK PUZZLE",
        "2048": "2048",
        "snake": "SNAKE",
        "pacman": "PAC-MAN",
        "breakout": "BREAKOUT",
        "space-invaders": "SPACE INVADERS",
        "flappy-bird": "FLAPPY BIRD",
        "buscaminas": "BUSCAMINAS",
        "pong": "PONG"
    };

    document.getElementById("game-title").textContent =
        titles[game] || game.toUpperCase();

    if (game === "tetris") startTetris();
    if (game === "block-puzzle") startBlockPuzzle();
    if (game === "2048") start2048();
    if (game === "snake") startSnake();
    if (game === "pacman") startPacman();
    if (game === "breakout") startBreakout();

    if (game === "space-invaders") startSpaceInvaders();
    if (game === "flappy-bird") startFlappyBird();
    if (game === "buscaminas") startMinesweeper();
    if (game === "pong") startPong();
}

function goHome() {
    if (typeof stopTetris === "function") stopTetris();
    if (typeof stopBlockPuzzle === "function") stopBlockPuzzle();
    if (typeof stop2048 === "function") stop2048();
    if (typeof stopSnake === "function") stopSnake();
    if (typeof stopPacman === "function") stopPacman();
    if (typeof stopBreakout === "function") stopBreakout();

    if (typeof stopSpaceInvaders === "function") stopSpaceInvaders();
    if (typeof stopFlappyBird === "function") stopFlappyBird();
    if (typeof stopMinesweeper === "function") stopMinesweeper();
    if (typeof stopPong === "function") stopPong();

    document.querySelector(".games").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
}
