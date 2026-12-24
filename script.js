
function playGame(game) {
    document.querySelector(".games").classList.add("hidden");

    const screen = document.getElementById("game-screen");
    screen.classList.remove("hidden");

    document.getElementById("game-title").textContent =
        game.toUpperCase();

    document.getElementById("game-container").textContent =
        "¡Nuestro juego " + game.toUpperCase() + " estará aquí!";
}

function goHome() {
    document.querySelector(".games").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
}
