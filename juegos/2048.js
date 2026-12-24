
(() => {
    const SIZE = 4;
    const BEST_KEY = "arcade2048Best";

    let board = [];
    let score = 0;
    let best = Number(localStorage.getItem(BEST_KEY) || 0);
    let gameOver = false;
    let won = false;
    let keepPlaying = false;

    let container;
    let boardElement;
    let touchStart = null;
    let active = false;

    function emptyBoard() {
        return Array.from({ length: SIZE }, () =>
            Array(SIZE).fill(0)
        );
    }

    function addRandomTile() {
        const empty = [];

        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (board[r][c] === 0) {
                    empty.push({ r, c });
                }
            }
        }

        if (empty.length === 0) return;

        const spot = empty[Math.floor(Math.random() * empty.length)];
        board[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;
    }

    function updateScore(points = 0) {
        score += points;
        best = Math.max(best, score);

        localStorage.setItem(BEST_KEY, best);

        const scoreElement = document.getElementById("g2048-score");
        const bestElement = document.getElementById("g2048-best");

        if (scoreElement) scoreElement.textContent = score;
        if (bestElement) bestElement.textContent = best;
    }

    function render() {
        if (!boardElement) return;

        boardElement.innerHTML = "";

        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                const value = board[r][c];
                const cell = document.createElement("div");

                cell.className = "g2048-cell";
                cell.dataset.value = value || 0;

                if (value) {
                    cell.textContent = value;
                    cell.setAttribute("aria-label", String(value));
                } else {
                    cell.setAttribute("aria-label", "Vacío");
                }

                boardElement.appendChild(cell);
            }
        }

        updateScoreDisplay();
        renderMessage();
    }

    function updateScoreDisplay() {
        const scoreElement = document.getElementById("g2048-score");
        const bestElement = document.getElementById("g2048-best");

        if (scoreElement) scoreElement.textContent = score;
        if (bestElement) bestElement.textContent = best;
    }

function renderMessage() {
    const message = document.getElementById("g2048-message");
    const continueButton = document.getElementById("g2048-continue");

    if (!message) return;

    if (gameOver) {
        message.textContent = "¡GAME OVER! Probá otra partida.";
    } else if (won && !keepPlaying) {
        message.textContent = "¡Llegaste al 2048! ¡Excelente!";
    } else {
        message.textContent = "";
    }

    if (continueButton) {
        continueButton.style.display =
            won && !keepPlaying && !gameOver ? "inline-block" : "none";
    }
}

    function slideLine(line) {
        const numbers = line.filter(value => value !== 0);
        const result = [];
        let gained = 0;

        for (let i = 0; i < numbers.length; i++) {
            if (
                i < numbers.length - 1 &&
                numbers[i] === numbers[i + 1]
            ) {
                const merged = numbers[i] * 2;
                result.push(merged);
                gained += merged;
                i++;
            } else {
                result.push(numbers[i]);
            }
        }

        while (result.length < SIZE) {
            result.push(0);
        }

        return { line: result, gained };
    }

    function move(direction) {
        if (!active || gameOver || (won && !keepPlaying)) return;

        let changed = false;
        let gained = 0;
        const nextBoard = emptyBoard();

        for (let i = 0; i < SIZE; i++) {
            let line = [];

            // Leer cada línea en el sentido del movimiento
            for (let j = 0; j < SIZE; j++) {
                if (direction === "left") {
                    line.push(board[i][j]);
                } else if (direction === "right") {
                    line.push(board[i][SIZE - 1 - j]);
                } else if (direction === "up") {
                    line.push(board[j][i]);
                } else {
                    line.push(board[SIZE - 1 - j][i]);
                }
            }

            const result = slideLine(line);
            gained += result.gained;

            // Comparar para saber si hubo movimiento
            if (result.line.some((value, j) => value !== line[j])) {
                changed = true;
            }

            // Escribir la línea en el tablero nuevo
            for (let j = 0; j < SIZE; j++) {
                if (direction === "left") {
                    nextBoard[i][j] = result.line[j];
                } else if (direction === "right") {
                    nextBoard[i][SIZE - 1 - j] = result.line[j];
                } else if (direction === "up") {
                    nextBoard[j][i] = result.line[j];
                } else {
                    nextBoard[SIZE - 1 - j][i] = result.line[j];
                }
            }
        }

        if (!changed) return;

        board = nextBoard;
        updateScore(gained);
        addRandomTile();

        if (!won && board.some(row => row.includes(2048))) {
            won = true;
        }

        checkGameOver();
        render();
    }

    function checkGameOver() {
        if (board.some(row => row.includes(0))) {
            gameOver = false;
            return;
        }

        for (let r = 0; r < SIZE; r++) {
            for (let c = 0; c < SIZE; c++) {
                if (
                    (r < SIZE - 1 && board[r][c] === board[r + 1][c]) ||
                    (c < SIZE - 1 && board[r][c] === board[r][c + 1])
                ) {
                    gameOver = false;
                    return;
                }
            }
        }

        gameOver = true;
    }

    function newGame() {
        board = emptyBoard();
        score = 0;
        gameOver = false;
        won = false;
        keepPlaying = false;

        addRandomTile();
        addRandomTile();

        updateScoreDisplay();
        render();
    }

    function handleKeyDown(event) {
        const directions = {
            ArrowLeft: "left",
            ArrowRight: "right",
            ArrowUp: "up",
            ArrowDown: "down",
            a: "left",
            d: "right",
            w: "up",
            s: "down"
        };

        const direction = directions[event.key];

        if (!direction) return;

        event.preventDefault();
        move(direction);
    }

    function handlePointerDown(event) {
        touchStart = {
            x: event.clientX,
            y: event.clientY
        };
    }

    function handlePointerUp(event) {
        if (!touchStart) return;

        const dx = event.clientX - touchStart.x;
        const dy = event.clientY - touchStart.y;

        touchStart = null;

        const threshold = 25;

        if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) {
            return;
        }

        if (Math.abs(dx) > Math.abs(dy)) {
            move(dx > 0 ? "right" : "left");
        } else {
            move(dy > 0 ? "down" : "up");
        }
    }

    function handlePointerCancel() {
        touchStart = null;
    }

    function handleControlClick(event) {
        const button = event.target.closest("[data-g2048-direction]");
        if (!button) return;

        move(button.dataset.g2048Direction);
    }

    function handleNewGameClick(event) {
        if (event.target.closest("#g2048-new")) {
            newGame();
        }

        if (event.target.closest("#g2048-continue")) {
            keepPlaying = true;
            render();
        }
    }

    function cleanup() {
        if (!active) return;

        window.removeEventListener("keydown", handleKeyDown);
        document.removeEventListener("pointerup", handlePointerUp);
        document.removeEventListener("pointercancel", handlePointerCancel);

        if (boardElement) {
            boardElement.removeEventListener("pointerdown", handlePointerDown);
        }

        if (container) {
            container.removeEventListener("click", handleControlClick);
            container.removeEventListener("click", handleNewGameClick);
        }

        active = false;
        touchStart = null;
        container = null;
        boardElement = null;
    }

    window.start2048 = function () {
        window.stop2048();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="g2048-layout">

                <div class="g2048-stats">
                    <div>
                        <span>PUNTOS</span>
                        <strong id="g2048-score">0</strong>
                    </div>
                    <div>
                        <span>RÉCORD</span>
                        <strong id="g2048-best">${best}</strong>
                    </div>
                </div>

                <p class="g2048-instructions">
                    Combiná los números y llegá al 2048. En celular, deslizá el dedo sobre el tablero hacia arriba, abajo, izquierda o derecha.
                </p>

                <div id="g2048-board"
                     class="g2048-board"
                     role="grid"
                     aria-label="Tablero de 2048">
                </div>

                <div class="g2048-message-area">
                    <p id="g2048-message"></p>
                    <button id="g2048-continue" type="button">
                        SEGUIR JUGANDO
                    </button>
                </div>

                <div class="g2048-controls" aria-label="Controles">
                    <button data-g2048-direction="up" aria-label="Arriba">▲</button>
                    <div>
                        <button data-g2048-direction="left" aria-label="Izquierda">◀</button>
                        <button data-g2048-direction="down" aria-label="Abajo">▼</button>
                        <button data-g2048-direction="right" aria-label="Derecha">▶</button>
                    </div>
                </div>

                <button id="g2048-new" class="g2048-new" type="button">
                    NUEVA PARTIDA
                </button>

            </div>
        `;

        boardElement = document.getElementById("g2048-board");

        active = true;

        window.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerup", handlePointerUp);
        document.addEventListener("pointercancel", handlePointerCancel);

        boardElement.addEventListener("pointerdown", handlePointerDown);

        container.addEventListener("click", handleControlClick);
        container.addEventListener("click", handleNewGameClick);

        newGame();
    };

    window.stop2048 = function () {
        cleanup();
    };
})();
