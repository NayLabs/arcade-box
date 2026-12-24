
function playGame(game) {
    document.querySelector(".games").classList.add("hidden");

    const screen = document.getElementById("game-screen");
    screen.classList.remove("hidden");

    document.getElementById("game-title").textContent =
        game.toUpperCase();

    if (game === "tetris") {
        startTetris();
    }
}

function goHome() {
    if (typeof stopTetris === "function") {
        stopTetris();
    }

    document.querySelector(".games").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
}
