const GAME_STARTERS = {
    "tetris": "startTetris",
    "block-puzzle": "startBlockPuzzle",
    "2048": "start2048",
    "snake": "startSnake",
    "pacman": "startPacman",
    "breakout": "startBreakout",
    "space-invaders": "startSpaceInvaders",
    "flappy-bird": "startFlappyBird",
    "buscaminas": "startMinesweeper",
    "pong": "startPong"
};

const GAME_TITLES = {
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

let currentGame = null;
let initializedGame = null;
let countdownTimer = null;
let countdownValue = 3;

const GAME_CONTROLS = {
    "tetris": ["pauseTetris", "resumeTetris", "stopTetris"],
    "snake": ["pauseSnake", "resumeSnake", "stopSnake"],
    "pacman": ["pausePacman", "resumePacman", "stopPacman"],
    "breakout": ["pauseBreakout", "resumeBreakout", "stopBreakout"],
    "space-invaders": ["pauseSpaceInvaders", "resumeSpaceInvaders", "stopSpaceInvaders"],
    "flappy-bird": ["pauseFlappyBird", "resumeFlappyBird", "stopFlappyBird"],
    "pong": ["pausePong", "resumePong", "stopPong"],
    "buscaminas": [null, null, "stopMinesweeper"],
    "2048": [null, null, "stop2048"],
    "block-puzzle": [null, null, "stopBlockPuzzle"]
};

function callGameMethod(method) {
    if (method && typeof window[method] === "function") window[method]();
}

function stopCountdown() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = null;
    const overlay = document.getElementById("arcade-countdown");
    if (overlay) overlay.remove();
}

function showCountdown(onComplete) {
    stopCountdown();
    const screen = document.getElementById("game-screen");
    const overlay = document.createElement("div");
    overlay.id = "arcade-countdown";
    overlay.innerHTML = '<div class="countdown-card"><span>PREPARATE</span><strong id="countdown-number">3</strong><small>El juego comienza en...</small></div>';
    screen.appendChild(overlay);

    countdownValue = 3;
    countdownTimer = setInterval(() => {
        countdownValue--;
        const number = document.getElementById("countdown-number");
        if (number) number.textContent = countdownValue > 0 ? countdownValue : "¡YA!";
        if (countdownValue <= 0) {
            stopCountdown();
            onComplete();
        }
    }, 1000);
}

function playGame(game) {
    const gamesMenu = document.querySelector(".games");
    const gameScreen = document.getElementById("game-screen");
    gamesMenu.classList.add("hidden");
    gameScreen.classList.remove("hidden");
    document.getElementById("game-title").textContent = GAME_TITLES[game] || game.toUpperCase();

    if (!GAME_STARTERS[game] || typeof window[GAME_STARTERS[game]] !== "function") return;

    if (currentGame && currentGame !== game) {
        const previous = GAME_CONTROLS[currentGame];
        callGameMethod(previous?.[2]);
        initializedGame = null;
    }

    const isResume = currentGame === game && initializedGame === game;
    currentGame = game;

    showCountdown(() => {
        if (isResume) {
            const controls = GAME_CONTROLS[game];
            callGameMethod(controls?.[1]);
        } else {
            window[GAME_STARTERS[game]]();
            initializedGame = game;
        }
    });
}

function goHome() {
    stopCountdown();
    if (currentGame && initializedGame === currentGame) {
        const controls = GAME_CONTROLS[currentGame];
        callGameMethod(controls?.[0]);
    }
    document.querySelector(".games").classList.remove("hidden");
    document.getElementById("game-screen").classList.add("hidden");
}
