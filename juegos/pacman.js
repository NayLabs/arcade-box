
(() => {
    const TILE = 24;
    const COLS = 19;
    const ROWS = 19;
    const SPEED = 140;
    const BEST_KEY = "arcadePacmanBest";

    let canvas, ctx, container;
    let board = [];
    let player = { x: 9, y: 17 };
    let ghosts = [];
    let direction = "left";
    let nextDirection = "left";
    let score = 0;
    let best = Number(localStorage.getItem(BEST_KEY) || 0);
    let lives = 3;
    let powered = 0;
    let active = false;
    let paused = false;
    let gameOver = false;
    let won = false;
    let timer = null;

    const ghostColors = ["#f87171", "#f472b6", "#38bdf8", "#fb923c"];

    const directions = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
    };

    function createBoard() {
        board = Array.from({ length: ROWS }, (_, y) =>
            Array.from({ length: COLS }, (_, x) => {
                if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) {
                    return "#";
                }
                return ".";
            })
        );

        // Paredes verticales
        [4, 9, 14].forEach(x => {
            for (let y = 2; y < 17; y++) {
                if (![5, 9, 13].includes(y)) board[y][x] = "#";
            }
        });

        // Paredes horizontales
        [4, 9, 14].forEach(y => {
            for (let x = 2; x < 17; x++) {
                if (![4, 9, 14].includes(x)) board[y][x] = "#";
            }
        });

        // Súper bolitas
        [[1, 1], [17, 1], [1, 17], [17, 17]].forEach(([x, y]) => {
            board[y][x] = "o";
        });

        // Zona inicial del jugador
        board[17][9] = " ";

        // Zona inicial de los fantasmas
        [[9, 1], [8, 1], [10, 1], [9, 2]].forEach(([x, y]) => {
            board[y][x] = " ";
        });
    }

    function resetPositions() {
        player = { x: 9, y: 17 };
        direction = "left";
        nextDirection = "left";

        ghosts = [
            { x: 9, y: 1, color: ghostColors[0], startX: 9, startY: 1 },
            { x: 8, y: 1, color: ghostColors[1], startX: 8, startY: 1 },
            { x: 10, y: 1, color: ghostColors[2], startX: 10, startY: 1 },
            { x: 9, y: 2, color: ghostColors[3], startX: 9, startY: 2 }
        ];
    }

    function updateStats() {
        best = Math.max(score, best);
        localStorage.setItem(BEST_KEY, best);

        document.getElementById("pac-score").textContent = score;
        document.getElementById("pac-best").textContent = best;
        document.getElementById("pac-lives").textContent = lives;
    }

    function canMove(x, y) {
        return board[y] && board[y][x] !== "#";
    }

    function movePlayer() {
        const next = directions[nextDirection];
        const nx = player.x + next.x;
        const ny = player.y + next.y;

        if (canMove(nx, ny)) {
            direction = nextDirection;
        }

        const move = directions[direction];
        const x = player.x + move.x;
        const y = player.y + move.y;

        if (!canMove(x, y)) return;

        player.x = x;
        player.y = y;

        if (board[y][x] === ".") {
            score += 10;
            board[y][x] = " ";
        } else if (board[y][x] === "o") {
            score += 50;
            powered = 45;
            board[y][x] = " ";
        }

        updateStats();

        if (!board.some(row => row.some(cell => cell === "." || cell === "o"))) {
            won = true;
            gameOver = true;
        }
    }

    function moveGhost(ghost) {
        const options = [];

        for (const [name, move] of Object.entries(directions)) {
            const nx = ghost.x + move.x;
            const ny = ghost.y + move.y;

            if (canMove(nx, ny)) {
                options.push({ name, x: nx, y: ny });
            }
        }

        if (!options.length) return;

        let chosen;

        if (powered > 0) {
            // Los fantasmas escapan del jugador
            chosen = options.sort((a, b) => {
                const da = Math.abs(a.x - player.x) + Math.abs(a.y - player.y);
                const db = Math.abs(b.x - player.x) + Math.abs(b.y - player.y);
                return db - da;
            })[0];
        } else if (Math.random() < 0.65) {
            // Intentan acercarse al jugador
            chosen = options.sort((a, b) => {
                const da = Math.abs(a.x - player.x) + Math.abs(a.y - player.y);
                const db = Math.abs(b.x - player.x) + Math.abs(b.y - player.y);
                return da - db;
            })[0];
        } else {
            chosen = options[Math.floor(Math.random() * options.length)];
        }

        ghost.x = chosen.x;
        ghost.y = chosen.y;
    }

    function checkCollisions() {
        for (const ghost of ghosts) {
            if (ghost.x === player.x && ghost.y === player.y) {
                if (powered > 0) {
                    score += 200;
                    ghost.x = ghost.startX;
                    ghost.y = ghost.startY;
                    updateStats();
                } else {
                    lives--;

                    if (lives <= 0) {
                        gameOver = true;
                    } else {
                        resetPositions();
                    }

                    updateStats();
                }

                break;
            }
        }
    }

    function drawPlayer() {
        const cx = player.x * TILE + TILE / 2;
        const cy = player.y * TILE + TILE / 2;

        const angles = {
            right: 0,
            down: Math.PI / 2,
            left: Math.PI,
            up: -Math.PI / 2
        };

        const angle = angles[direction];
        const mouth = 0.28 + Math.abs(Math.sin(Date.now() / 100)) * 0.22;

        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(
            cx, cy, TILE * 0.43,
            angle + mouth,
            angle + Math.PI * 2 - mouth
        );
        ctx.closePath();
        ctx.fill();
    }

    function drawGhost(ghost) {
        const cx = ghost.x * TILE + TILE / 2;
        const cy = ghost.y * TILE + TILE / 2;

        ctx.fillStyle = powered > 0 ? "#2563eb" : ghost.color;

        ctx.beginPath();
        ctx.arc(cx, cy - 2, TILE * 0.42, Math.PI, 0);
        ctx.lineTo(cx + TILE * 0.42, cy + TILE * 0.4);
        ctx.lineTo(cx + TILE * 0.2, cy + TILE * 0.25);
        ctx.lineTo(cx, cy + TILE * 0.4);
        ctx.lineTo(cx - TILE * 0.2, cy + TILE * 0.25);
        ctx.lineTo(cx - TILE * 0.42, cy + TILE * 0.4);
        ctx.closePath();
        ctx.fill();

        // Ojos
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(cx - 5, cy - 2, 4, 0, Math.PI * 2);
        ctx.arc(cx + 5, cy - 2, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#172554";
        ctx.beginPath();
        ctx.arc(cx - 5, cy - 2, 2, 0, Math.PI * 2);
        ctx.arc(cx + 5, cy - 2, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    function draw() {
        ctx.fillStyle = "#080818";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                const cell = board[y][x];
                const cx = x * TILE + TILE / 2;
                const cy = y * TILE + TILE / 2;

                if (cell === "#") {
                    ctx.fillStyle = "#172554";
                    ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
                    ctx.strokeStyle = "#3b82f6";
                    ctx.strokeRect(x * TILE + 2, y * TILE + 2, TILE - 4, TILE - 4);
                } else if (cell === ".") {
                    ctx.fillStyle = "#fde68a";
                    ctx.beginPath();
                    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
                    ctx.fill();
                } else if (cell === "o") {
                    ctx.fillStyle = "#fef08a";
                    ctx.beginPath();
                    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        ghosts.forEach(drawGhost);
        drawPlayer();

        if (paused || gameOver) {
            ctx.fillStyle = "rgba(0,0,0,0.78)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = won ? "#86efac" : "#ffffff";
            ctx.font = "bold 27px monospace";
            ctx.textAlign = "center";
            ctx.fillText(
                won ? "¡GANASTE!" : gameOver ? "GAME OVER" : "PAUSA",
                canvas.width / 2,
                canvas.height / 2 - 10
            );

            ctx.font = "15px monospace";
            ctx.fillStyle = "white";
            ctx.fillText(
                "Puntos: " + score,
                canvas.width / 2,
                canvas.height / 2 + 23
            );
        }
    }

    function step() {
        if (!active || paused || gameOver) return;

        movePlayer();

        if (!gameOver) {
            ghosts.forEach(moveGhost);
            checkCollisions();
        }

        if (powered > 0) powered--;

        draw();

        if (gameOver) {
            clearInterval(timer);
            timer = null;
            document.getElementById("pac-pause").textContent =
                won ? "¡GANASTE!" : "FIN DEL JUEGO";
        }
    }

    function startTimer() {
        clearInterval(timer);
        if (active && !paused && !gameOver) {
            timer = setInterval(step, SPEED);
        }
    }

    function restart() {
        clearInterval(timer);

        createBoard();
        resetPositions();

        score = 0;
        lives = 3;
        powered = 0;
        paused = false;
        gameOver = false;
        won = false;

        document.getElementById("pac-pause").textContent = "PAUSAR";

        updateStats();
        draw();
        startTimer();
    }

    function togglePause() {
        if (!active || gameOver) return;

        paused = !paused;

        document.getElementById("pac-pause").textContent =
            paused ? "REANUDAR" : "PAUSAR";

        if (paused) {
            clearInterval(timer);
            timer = null;
        } else {
            startTimer();
        }

        draw();
    }

    function handleKey(event) {
        const keys = {
            ArrowUp: "up",
            ArrowDown: "down",
            ArrowLeft: "left",
            ArrowRight: "right",
            w: "up", W: "up",
            s: "down", S: "down",
            a: "left", A: "left",
            d: "right", D: "right"
        };

        if (event.code === "Space") {
            event.preventDefault();
            togglePause();
            return;
        }

        if (keys[event.key]) {
            event.preventDefault();
            nextDirection = keys[event.key];
        }
    }

    function handleClick(event) {
        const directionButton = event.target.closest("[data-pac-direction]");

        if (directionButton) {
            nextDirection = directionButton.dataset.pacDirection;
        }

        if (event.target.closest("#pac-pause")) togglePause();
        if (event.target.closest("#pac-restart")) restart();
    }

    function cleanup() {
        clearInterval(timer);
        timer = null;

        window.removeEventListener("keydown", handleKey);

        if (container) {
            container.removeEventListener("click", handleClick);
        }

        active = false;
        canvas = null;
        ctx = null;
        container = null;
    }

    window.startPacman = function () {
        window.stopPacman();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="pac-layout">

                <div class="pac-stats">
                    <div><span>PUNTOS</span><strong id="pac-score">0</strong></div>
                    <div><span>RÉCORD</span><strong id="pac-best">${best}</strong></div>
                    <div><span>VIDAS</span><strong id="pac-lives">3</strong></div>
                </div>

                <canvas id="pac-board"
                    width="${COLS * TILE}"
                    height="${ROWS * TILE}">
                </canvas>

                <div class="pac-controls">
                    <button data-pac-direction="up">▲</button>
                    <div>
                        <button data-pac-direction="left">◀</button>
                        <button data-pac-direction="down">▼</button>
                        <button data-pac-direction="right">▶</button>
                    </div>
                </div>

                <div class="pac-actions">
                    <button id="pac-pause">PAUSAR</button>
                    <button id="pac-restart">REINICIAR</button>
                </div>

                <p class="pac-help">
                    PC: usá flechas o WASD. Celular: tocá las flechas de dirección.
                    Comé las bolitas y evitá los fantasmas. Las bolitas grandes te permiten comerlos.
                </p>
            </div>
        `;

        canvas = document.getElementById("pac-board");
        ctx = canvas.getContext("2d");

        active = true;

        window.addEventListener("keydown", handleKey);
        container.addEventListener("click", handleClick);

        restart();
    };

    window.pausePacman = function () { if (!paused && !gameOver) togglePause(); };
    window.resumePacman = function () { if (paused && !gameOver) togglePause(); };
    window.stopPacman = cleanup;
})();
