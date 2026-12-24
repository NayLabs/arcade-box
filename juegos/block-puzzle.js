
(() => {
    const SIZE = 30;
    const GRID = 10;

    const COLORS = [
        "#38bdf8",
        "#c084fc",
        "#facc15",
        "#4ade80",
        "#fb923c",
        "#f87171"
    ];

    const SHAPES = [
        [[1]],
        [[1, 1]],
        [[1], [1]],
        [[1, 1, 1]],
        [[1], [1], [1]],
        [[1, 1], [1, 1]],
        [[1, 1, 1, 1]],
        [[1], [1], [1], [1]],
        [[1, 1, 0], [0, 1, 1]],
        [[0, 1, 0], [1, 1, 1]],
        [[1, 1, 1], [1, 0, 0]],
        [[1, 1, 1], [0, 0, 1]],
        [[1, 1, 1], [1, 1, 1]]
    ];

    let board;
    let pieces;
    let selected = null;
    let score = 0;
    let best = 0;
    let gameOver = false;
    let canvas;
    let ctx;
    let boardClickHandler;

    function randomPiece() {
        const shape = SHAPES[
            Math.floor(Math.random() * SHAPES.length)
        ];

        return {
            shape: shape.map(row => [...row]),
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            used: false
        };
    }

    function newPieces() {
        pieces = [randomPiece(), randomPiece(), randomPiece()];
        selected = null;
        renderPieces();
    }

    function canPlace(shape, row, col) {
        return shape.every((line, y) =>
            line.every((value, x) => {
                if (!value) return true;

                const r = row + y;
                const c = col + x;

                return (
                    r >= 0 &&
                    r < GRID &&
                    c >= 0 &&
                    c < GRID &&
                    !board[r][c]
                );
            })
        );
    }

    function placePiece(piece, row, col) {
        if (!canPlace(piece.shape, row, col)) return false;

        piece.shape.forEach((line, y) => {
            line.forEach((value, x) => {
                if (value) {
                    board[row + y][col + x] = piece.color;
                }
            });
        });

        piece.used = true;

        score += piece.shape.flat().filter(v => v).length;

        clearLines();
        updateStats();

        if (pieces.every(p => p.used)) {
            newPieces();
        }

        checkGameOver();
        renderPieces();
        drawBoard();

        return true;
    }

    function clearLines() {
        const fullRows = [];
        const fullCols = [];

        for (let r = 0; r < GRID; r++) {
            if (board[r].every(cell => cell !== null)) {
                fullRows.push(r);
            }
        }

        for (let c = 0; c < GRID; c++) {
            if (board.every(row => row[c] !== null)) {
                fullCols.push(c);
            }
        }

        const cellsToClear = new Set();

        fullRows.forEach(r => {
            for (let c = 0; c < GRID; c++) {
                cellsToClear.add(`${r},${c}`);
            }
        });

        fullCols.forEach(c => {
            for (let r = 0; r < GRID; r++) {
                cellsToClear.add(`${r},${c}`);
            }
        });

        cellsToClear.forEach(position => {
            const [r, c] = position.split(",").map(Number);
            board[r][c] = null;
        });

        const cleared = cellsToClear.size;

        if (cleared > 0) {
            score += cleared * 5;
        }
    }

    function checkGameOver() {
        const remaining = pieces.filter(p => !p.used);

        gameOver = remaining.every(piece => {
            for (let r = 0; r < GRID; r++) {
                for (let c = 0; c < GRID; c++) {
                    if (canPlace(piece.shape, r, c)) {
                        return false;
                    }
                }
            }
            return true;
        });

        if (gameOver) {
            drawBoard();
        }
    }

    function updateStats() {
        best = Math.max(
            score,
            Number(localStorage.getItem("blockPuzzleBest") || 0)
        );

        localStorage.setItem("blockPuzzleBest", best);

        document.getElementById("bp-score").textContent = score;
        document.getElementById("bp-best").textContent = best;
    }

    function drawBoard() {
        if (!ctx) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#100e20";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let r = 0; r < GRID; r++) {
            for (let c = 0; c < GRID; c++) {
                const x = c * SIZE;
                const y = r * SIZE;

                ctx.fillStyle = board[r][c] || "#28233d";
                ctx.fillRect(x + 1, y + 1, SIZE - 2, SIZE - 2);

                if (board[r][c]) {
                    ctx.fillStyle = "rgba(255,255,255,0.18)";
                    ctx.fillRect(x + 3, y + 3, SIZE - 6, 3);
                }
            }
        }

        if (gameOver) {
            ctx.fillStyle = "rgba(0,0,0,0.8)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.font = "bold 23px monospace";
            ctx.fillText("GAME OVER", 150, 140);

            ctx.font = "14px monospace";
            ctx.fillText("Puntos: " + score, 150, 175);
            ctx.fillText("¡Volvé a intentarlo!", 150, 205);
        }
    }

    function renderPieces() {
        const container = document.getElementById("bp-pieces");
        if (!container) return;

        container.innerHTML = "";

        pieces.forEach((piece, index) => {
            const button = document.createElement("button");
            button.className = "bp-piece";

            if (piece.used) button.classList.add("used");
            if (selected === index) button.classList.add("selected");

            button.disabled = piece.used || gameOver;

            const preview = document.createElement("div");
            preview.className = "bp-shape";

            preview.style.gridTemplateColumns =
                `repeat(${piece.shape[0].length}, 22px)`;

            piece.shape.forEach(row => {
                row.forEach(value => {
                    const cell = document.createElement("span");

                    if (value) {
                        cell.style.background = piece.color;
                    }

                    preview.appendChild(cell);
                });
            });

            button.appendChild(preview);

            button.addEventListener("click", () => {
                if (piece.used || gameOver) return;

                selected = index;
                renderPieces();
            });

            container.appendChild(button);
        });
    }

    function handleBoardClick(event) {
        if (gameOver || selected === null) return;

        const rect = canvas.getBoundingClientRect();

        const col = Math.floor(
            (event.clientX - rect.left) * canvas.width / rect.width / SIZE
        );

        const row = Math.floor(
            (event.clientY - rect.top) * canvas.height / rect.height / SIZE
        );

        const piece = pieces[selected];

        if (placePiece(piece, row, col)) {
            selected = null;
            renderPieces();
        }
    }

    function restart() {
        board = Array.from({ length: GRID }, () =>
            Array(GRID).fill(null)
        );

        score = 0;
        gameOver = false;
        selected = null;

        updateStats();
        newPieces();
        drawBoard();
    }

    window.startBlockPuzzle = function () {
        window.stopBlockPuzzle();

        const container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="bp-layout">

                <div class="bp-stats">
                    <div>
                        <span>PUNTOS</span>
                        <strong id="bp-score">0</strong>
                    </div>
                    <div>
                        <span>RÉCORD</span>
                        <strong id="bp-best">0</strong>
                    </div>
                </div>

                <canvas id="bp-board"
                    width="300" height="300"></canvas>

                <h3>SELECCIONÁ UNA PIEZA</h3>

                <div id="bp-pieces"></div>

                <p class="bp-help">
                    Seleccioná una pieza y tocá el tablero
                    para colocarla.
                    Completá filas o columnas para eliminarlas.
                </p>

                <button id="bp-restart">REINICIAR PARTIDA</button>

            </div>
        `;

        canvas = document.getElementById("bp-board");
        ctx = canvas.getContext("2d");

        boardClickHandler = handleBoardClick;
        canvas.addEventListener("click", boardClickHandler);

        restart();
    };

    window.stopBlockPuzzle = function () {
        if (canvas && boardClickHandler) {
            canvas.removeEventListener("click", boardClickHandler);
        }

        canvas = null;
        ctx = null;
        boardClickHandler = null;
    };

    document.addEventListener("click", event => {
        if (event.target.id === "bp-restart") {
            restart();
        }
    });
})();
