
(() => {
    const COLS = 10;
    const ROWS = 20;
    const SIZE = 30;

    const SHAPES = [
        [[1, 1, 1, 1]],
        [[1, 1], [1, 1]],
        [[0, 1, 0], [1, 1, 1]],
        [[1, 0, 0], [1, 1, 1]],
        [[0, 0, 1], [1, 1, 1]],
        [[0, 1, 1], [1, 1, 0]],
        [[1, 1, 0], [0, 1, 1]]
    ];

    const COLORS = [
        "#38bdf8", "#facc15", "#c084fc",
        "#fb923c", "#818cf8", "#4ade80", "#f87171"
    ];

    let canvas, ctx, board, piece, nextPiece;
    let score, lines, level, gameOver, paused;
    let lastTime, dropCounter, animation;
    let keyHandler;
    let touchStart = null;

    function randomPiece() {
        const index = Math.floor(Math.random() * SHAPES.length);
        return {
            shape: SHAPES[index].map(row => [...row]),
            color: COLORS[index],
            x: 3,
            y: 0
        };
    }

    function createBoard() {
        return Array.from({ length: ROWS }, () =>
            Array(COLS).fill(null)
        );
    }

    function collision(p, offsetX = 0, offsetY = 0, shape = p.shape) {
        return shape.some((row, y) =>
            row.some((value, x) => {
                if (!value) return false;

                const newX = p.x + x + offsetX;
                const newY = p.y + y + offsetY;

                return (
                    newX < 0 ||
                    newX >= COLS ||
                    newY >= ROWS ||
                    (newY >= 0 && board[newY][newX])
                );
            })
        );
    }

    function mergePiece() {
        piece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value && piece.y + y >= 0) {
                    board[piece.y + y][piece.x + x] = piece.color;
                }
            });
        });
    }

    function clearLines() {
        let cleared = 0;

        for (let y = ROWS - 1; y >= 0; y--) {
            if (board[y].every(cell => cell !== null)) {
                board.splice(y, 1);
                board.unshift(Array(COLS).fill(null));
                cleared++;
                y++;
            }
        }

        if (cleared > 0) {
            const points = [0, 100, 300, 500, 800];
            score += points[cleared] * level;
            lines += cleared;
            level = Math.floor(lines / 10) + 1;
            updateStats();
        }
    }

    function spawnPiece() {
        piece = nextPiece || randomPiece();
        piece.x = 3;
        piece.y = 0;
        nextPiece = randomPiece();

        drawNext();

        if (collision(piece)) {
            gameOver = true;
        }
    }

    function move(dx) {
        if (!collision(piece, dx, 0)) {
            piece.x += dx;
        }
    }

    function rotate() {
        const rotated = piece.shape[0].map((_, i) =>
            piece.shape.map(row => row[i]).reverse()
        );

        for (const offset of [0, -1, 1, -2, 2]) {
            if (!collision(piece, offset, 0, rotated)) {
                piece.x += offset;
                piece.shape = rotated;
                break;
            }
        }
    }

    function drop() {
        if (!collision(piece, 0, 1)) {
            piece.y++;
        } else {
            mergePiece();
            clearLines();
            spawnPiece();
        }
    }

    function updateStats() {
        document.getElementById("tetris-score").textContent = score;
        document.getElementById("tetris-lines").textContent = lines;
        document.getElementById("tetris-level").textContent = level;

        const best = Math.max(
            score,
            Number(localStorage.getItem("arcadeTetrisBest") || 0)
        );

        localStorage.setItem("arcadeTetrisBest", best);
        document.getElementById("tetris-best").textContent = best;
    }

    function drawCell(x, y, color, context = ctx) {
        context.fillStyle = color;
        context.fillRect(x * SIZE + 1, y * SIZE + 1, SIZE - 2, SIZE - 2);

        context.fillStyle = "rgba(255,255,255,0.2)";
        context.fillRect(x * SIZE + 3, y * SIZE + 3, SIZE - 6, 3);

        context.strokeStyle = "rgba(0,0,0,0.35)";
        context.strokeRect(x * SIZE + 1, y * SIZE + 1, SIZE - 2, SIZE - 2);
    }

    function drawNext() {
        const preview = document.getElementById("tetris-next");
        const pctx = preview.getContext("2d");

        pctx.clearRect(0, 0, preview.width, preview.height);

        const shape = nextPiece.shape;
        const offsetX = (4 - shape[0].length) / 2;
        const offsetY = (4 - shape.length) / 2;

        shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    drawCell(x + offsetX, y + offsetY, nextPiece.color, pctx);
                }
            });
        });
    }

    function draw() {
        ctx.fillStyle = "#100e20";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "#29243d";
        for (let x = 0; x <= COLS; x++) {
            ctx.beginPath();
            ctx.moveTo(x * SIZE, 0);
            ctx.lineTo(x * SIZE, ROWS * SIZE);
            ctx.stroke();
        }

        for (let y = 0; y <= ROWS; y++) {
            ctx.beginPath();
            ctx.moveTo(0, y * SIZE);
            ctx.lineTo(COLS * SIZE, y * SIZE);
            ctx.stroke();
        }

        board.forEach((row, y) => {
            row.forEach((color, x) => {
                if (color) drawCell(x, y, color);
            });
        });

        if (piece) {
            piece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value && piece.y + y >= 0) {
                        drawCell(piece.x + x, piece.y + y, piece.color);
                    }
                });
            });
        }

        if (gameOver || paused) {
            ctx.fillStyle = "rgba(0,0,0,0.75)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.font = "bold 24px monospace";
            ctx.fillText(gameOver ? "GAME OVER" : "PAUSA", 150, 285);

            ctx.font = "13px monospace";
            ctx.fillText(
                gameOver ? "¡Intentalo otra vez!" : "Presioná P para continuar",
                150, 320
            );
        }
    }

    function loop(time = 0) {
        if (!canvas || gameOver) {
            draw();
            return;
        }

        const delta = time - lastTime;
        lastTime = time;

        if (!paused) {
            dropCounter += delta;

            if (dropCounter > Math.max(100, 800 - (level - 1) * 65)) {
                drop();
                dropCounter = 0;
            }
        }

        draw();
        animation = requestAnimationFrame(loop);
    }

    function restart() {
        board = createBoard();
        score = 0;
        lines = 0;
        level = 1;
        gameOver = false;
        paused = false;
        dropCounter = 0;
        lastTime = 0;

        nextPiece = randomPiece();
        spawnPiece();
        updateStats();

        cancelAnimationFrame(animation);
        animation = requestAnimationFrame(loop);
    }

    function touchStartHandler(e) {
        if (paused || gameOver) return;
        const rect = canvas.getBoundingClientRect();
        touchStart = {
            x: (e.clientX - rect.left) * canvas.width / rect.width,
            y: (e.clientY - rect.top) * canvas.height / rect.height,
            time: Date.now()
        };
        canvas.setPointerCapture?.(e.pointerId);
    }

    function touchEndHandler(e) {
        if (!touchStart || paused || gameOver) return;
        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) * canvas.width / rect.width;
        const y = (e.clientY - rect.top) * canvas.height / rect.height;
        const dx = x - touchStart.x;
        const dy = y - touchStart.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 22) {
            rotate();
        } else if (Math.abs(dx) > Math.abs(dy)) {
            const cells = Math.max(1, Math.round(Math.abs(dx) / SIZE));
            for (let i = 0; i < cells; i++) move(dx > 0 ? 1 : -1);
        } else if (dy > 25) {
            const cells = Math.max(1, Math.round(dy / SIZE));
            for (let i = 0; i < cells; i++) drop();
        } else if (dy < -25) {
            rotate();
        }

        touchStart = null;
        draw();
    }

    function handleKeys(event) {
        const keys = [
            "ArrowLeft", "ArrowRight", "ArrowDown",
            "ArrowUp", " ", "p", "P"
        ];

        if (!keys.includes(event.key)) return;

        event.preventDefault();

        if (gameOver) return;

        if (event.key === "p" || event.key === "P") {
            paused = !paused;
            draw();
            return;
        }

        if (paused) return;

        if (event.key === "ArrowLeft") move(-1);
        if (event.key === "ArrowRight") move(1);
        if (event.key === "ArrowDown") drop();
        if (event.key === "ArrowUp" || event.key === " ") rotate();

        draw();
    }

    window.startTetris = function () {
        window.stopTetris();

        const container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="tetris-layout">
                <div>
                    <canvas id="tetris-board"
                        width="300" height="600"></canvas>
                </div>

                <aside class="tetris-info">
                    <h3>PRÓXIMA PIEZA</h3>
                    <canvas id="tetris-next"
                        width="120" height="120"></canvas>

                    <p>PUNTOS: <strong id="tetris-score">0</strong></p>
                    <p>RÉCORD: <strong id="tetris-best">0</strong></p>
                    <p>LÍNEAS: <strong id="tetris-lines">0</strong></p>
                    <p>NIVEL: <strong id="tetris-level">1</strong></p>

                    <button id="tetris-pause">PAUSAR</button>
                    <button id="tetris-restart">REINICIAR</button>

                    <p class="tetris-help">
                        PC: ← → mover, ↑ rotar, ↓ bajar, P pausar.
                        <br>Celular: deslizá a los lados para mover, tocá para rotar y deslizá hacia abajo para bajar.
                    </p>
                </aside>
            </div>
        `;

        canvas = document.getElementById("tetris-board");
        ctx = canvas.getContext("2d");

        document.getElementById("tetris-restart")
            .addEventListener("click", restart);

        document.getElementById("tetris-pause")
            .addEventListener("click", () => {
                if (!gameOver) {
                    paused = !paused;
                    draw();
                }
            });

        keyHandler = handleKeys;
        window.addEventListener("keydown", keyHandler);

        canvas.style.touchAction = "none";
        canvas.addEventListener("pointerdown", touchStartHandler);
        canvas.addEventListener("pointerup", touchEndHandler);

        restart();
    };

    window.pauseTetris = function () {
        if (!gameOver) { paused = true; draw(); }
    };
    window.resumeTetris = function () {
        if (!gameOver) { paused = false; draw(); }
    };

    window.stopTetris = function () {
        cancelAnimationFrame(animation);

        if (keyHandler) {
            window.removeEventListener("keydown", keyHandler);
        }

        canvas = null;
        ctx = null;
    };
})();
