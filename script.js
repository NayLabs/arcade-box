
function playGame(game) {
    document.querySelector(".games").classList.add("hidden");

    document.getElementById("game-screen").classList.remove("hidden");

    document.getElementById("game-title").textContent =
        game === "block-puzzle" ? "BLOCK PUZZLE" : "TETRIS";

    if (game === "tetris") {
        startTetris();
    }

    if (game === "block-puzzle") {
        startBlockPuzzle();
    }
}

function goHome() {
    if (typeof stopTetris === "function") {
        stopTetris();
    }

    if (typeof stopBlockPuzzle === "function") {
        stopBlockPuzzle();
    }

    document.querySelector(".games").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
}
