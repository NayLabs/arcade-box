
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

    let dragging = false;
    let dragIndex = null;
    let preview = null;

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
        pieces = [
            randomPiece(),
            randomPiece(),
            randomPiece()
        ];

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
        if (!canPlace(piece.shape, row, col)) {
            return false;
        }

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

        const scoreElement = document.getElementById("bp-score");
        const bestElement = document.getElementById("bp-best");

        if (scoreElement) scoreElement.textContent = score;
        if (bestElement) bestElement.textContent = best;
    }

    function drawBoard() {
        if (!ctx || !board) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#100e20";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Dibujar bloques colocados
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

        // Sombra de previsualización
        if (preview && !gameOver) {
            const piece = pieces[preview.index];

            if (piece && !piece.used) {
                const valid = canPlace(
                    piece.shape,
                    preview.row,
                    preview.col
                );

                piece.shape.forEach((line, y) => {
                    line.forEach((value, x) => {
                        if (!value) return;

                        const r = preview.row + y;
                        const c = preview.col + x;

                        if (
                            r < 0 || r >= GRID ||
                            c < 0 || c >= GRID
                        ) return;

                        const px = c * SIZE;
                        const py = r * SIZE;

                        ctx.fillStyle = valid
                            ? "rgba(74, 222, 128, 0.38)"
                            : "rgba(248, 113, 113, 0.45)";

                        ctx.fillRect(
                            px + 2,
                            py + 2,
                            SIZE - 4,
                            SIZE - 4
                        );

                        ctx.strokeStyle = valid
                            ? "#4ade80"
                            : "#f87171";

                        ctx.lineWidth = 2;
                        ctx.strokeRect(
                            px + 2,
                            py + 2,
                            SIZE - 4,
                            SIZE - 4
                        );
                    });
                });
            }
        }

        // Pantalla de Game Over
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
            if (dragging && dragIndex === index) {
                button.classList.add("dragging");
            }

            button.disabled = piece.used || gameOver;

            const previewElement = document.createElement("div");
            previewElement.className = "bp-shape";

            previewElement.style.gridTemplateColumns =
                `repeat(${piece.shape[0].length}, 22px)`;

            piece.shape.forEach(row => {
                row.forEach(value => {
                    const cell = document.createElement("span");

                    if (value) {
                        cell.style.background = piece.color;
                    }

                    previewElement.appendChild(cell);
                });
            });

            button.appendChild(previewElement);

            // Comenzar a arrastrar
            button.addEventListener("pointerdown", event => {
                if (piece.used || gameOver) return;

                event.preventDefault();

                selected = index;
                dragging = true;
                dragIndex = index;
                preview = null;

                drawBoard();
            });

            // Selección alternativa con clic
            button.addEventListener("click", () => {
                if (piece.used || gameOver || dragging) return;

                selected = index;
                renderPieces();
            });

            container.appendChild(button);
        });
    }

    function getBoardPosition(clientX, clientY, index) {
        const rect = canvas.getBoundingClientRect();
        const piece = pieces[index];

        if (
            clientX < rect.left ||
            clientX > rect.right ||
            clientY < rect.top ||
            clientY > rect.bottom
        ) {
            return null;
        }

        const col = Math.floor(
            (clientX - rect.left) * GRID / rect.width
        );

        const row = Math.floor(
            (clientY - rect.top) * GRID / rect.height
        );

        // Centrar la pieza alrededor del dedo o mouse
        const offsetCol = Math.floor(piece.shape[0].length / 2);
        const offsetRow = Math.floor(piece.shape.length / 2);

        return {
            row: row - offsetRow,
            col: col - offsetCol
        };
    }

    function handlePointerMove(event) {
        if (!dragging || dragIndex === null) return;

        const position = getBoardPosition(
            event.clientX,
            event.clientY,
            dragIndex
        );

        if (!position) {
            preview = null;
            drawBoard();
            return;
        }

        preview = {
            index: dragIndex,
            row: position.row,
            col: position.col
        };

        drawBoard();
    }

    function handlePointerUp(event) {
        if (!dragging || dragIndex === null) return;

        const index = dragIndex;

        const position = getBoardPosition(
            event.clientX,
            event.clientY,
            index
        );

        dragging = false;
        dragIndex = null;
        preview = null;

        if (position && canPlace(
            pieces[index].shape,
            position.row,
            position.col
        )) {
            placePiece(
                pieces[index],
                position.row,
                position.col
            );

            selected = null;
        } else {
            selected = index;
        }

        renderPieces();
        drawBoard();
    }

    function handlePointerCancel() {
        if (!dragging) return;

        dragging = false;
        dragIndex = null;
        preview = null;

        renderPieces();
        drawBoard();
    }

    function handleBoardClick(event) {
        if (gameOver || selected === null || dragging) return;

        const position = getBoardPosition(
            event.clientX,
            event.clientY,
            selected
        );

        if (!position) return;

        if (placePiece(
            pieces[selected],
            position.row,
            position.col
        )) {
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
        dragging = false;
        dragIndex = null;
        preview = null;

        updateStats();
        newPieces();
        drawBoard();
    }

    function handleRestartClick(event) {
        if (event.target.id === "bp-restart") {
            restart();
        }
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
                    width="300"
                    height="300"></canvas>

                <h3>ARRASTRÁ UNA PIEZA</h3>

                <div id="bp-pieces"></div>

                <p class="bp-help">
                    Deslizá una pieza hasta el tablero.
                    La sombra verde indica dónde podés colocarla.
                    Completá filas o columnas para eliminarlas.
                </p>

                <button id="bp-restart">
                    REINICIAR PARTIDA
                </button>

            </div>
        `;

        canvas = document.getElementById("bp-board");
        ctx = canvas.getContext("2d");

        canvas.addEventListener("click", handleBoardClick);

        window.addEventListener("pointermove", handlePointerMove);
        window.addEventListener("pointerup", handlePointerUp);
        window.addEventListener("pointercancel", handlePointerCancel);

        document.addEventListener("click", handleRestartClick);

        restart();
    };

    window.stopBlockPuzzle = function () {
        if (canvas) {
            canvas.removeEventListener("click", handleBoardClick);
        }

        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        window.removeEventListener("pointercancel", handlePointerCancel);

        document.removeEventListener("click", handleRestartClick);

        canvas = null;
        ctx = null;

        dragging = false;
        dragIndex = null;
        preview = null;
    };
})();
