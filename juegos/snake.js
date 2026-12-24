
(() => {
    const GRID = 20;
    const CELL = 20;
    const SPEED = 125;
    const BEST_KEY = "arcadeSnakeBest";

    let snake = [];
    let food = null;
    let direction = "right";
    let nextDirection = "right";
    let score = 0;
    let best = Number(localStorage.getItem(BEST_KEY) || 0);

    let gameOver = false;
    let paused = false;
    let active = false;
    let timer = null;

    let canvas;
    let ctx;
    let container;
    let touchStart = null;

    function randomFood() {
        const empty = [];

        for (let r = 0; r < GRID; r++) {
            for (let c = 0; c < GRID; c++) {
                if (!snake.some(part => part.x === c && part.y === r)) {
                    empty.push({ x: c, y: r });
                }
            }
        }

        if (empty.length === 0) {
            gameOver = true;
            return;
        }

        food = empty[Math.floor(Math.random() * empty.length)];
    }

    function updateStats() {
        best = Math.max(score, best);
        localStorage.setItem(BEST_KEY, best);

        const scoreEl = document.getElementById("snake-score");
        const bestEl = document.getElementById("snake-best");

        if (scoreEl) scoreEl.textContent = score;
        if (bestEl) bestEl.textContent = best;
    }

    function draw() {
        if (!ctx) return;

        ctx.fillStyle = "#100e20";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Cuadrícula
        ctx.strokeStyle = "#242039";
        ctx.lineWidth = 1;

        for (let i = 0; i <= GRID; i++) {
            ctx.beginPath();
            ctx.moveTo(i * CELL, 0);
            ctx.lineTo(i * CELL, canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, i * CELL);
            ctx.lineTo(canvas.width, i * CELL);
            ctx.stroke();
        }

        // Comida
        if (food) {
            ctx.fillStyle = "#fb7185";
            ctx.beginPath();
            ctx.arc(
                food.x * CELL + CELL / 2,
                food.y * CELL + CELL / 2,
                CELL * 0.38,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }

        // Serpiente
        snake.forEach((part, index) => {
            ctx.fillStyle = index === 0 ? "#86efac" : "#22c55e";

            ctx.fillRect(
                part.x * CELL + 1,
                part.y * CELL + 1,
                CELL - 2,
                CELL - 2
            );

            if (index === 0) {
                ctx.fillStyle = "#14532d";

                const eyeSize = 3;

                if (direction === "right" || direction === "left") {
                    const eyeX = part.x * CELL +
                        (direction === "right" ? 14 : 4);

                    ctx.fillRect(eyeX, part.y * CELL + 5, eyeSize, eyeSize);
                    ctx.fillRect(eyeX, part.y * CELL + 12, eyeSize, eyeSize);
                } else {
                    const eyeY = part.y * CELL +
                        (direction === "down" ? 14 : 4);

                    ctx.fillRect(part.x * CELL + 5, eyeY, eyeSize, eyeSize);
                    ctx.fillRect(part.x * CELL + 12, eyeY, eyeSize, eyeSize);
                }
            }
        });

        // Superposición de pausa o fin
        if (paused || gameOver) {
            ctx.fillStyle = "rgba(0,0,0,0.75)";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.textAlign = "center";
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 30px monospace";

            ctx.fillText(
                gameOver ? "GAME OVER" : "PAUSA",
                canvas.width / 2,
                canvas.height / 2 - 10
            );

            ctx.font = "16px monospace";
            ctx.fillText(
                "Puntos: " + score,
                canvas.width / 2,
                canvas.height / 2 + 25
            );
        }
    }

    function setDirection(newDirection) {
        if (!active || gameOver || paused) return;

        const opposite = {
            up: "down",
            down: "up",
            left: "right",
            right: "left"
        };

        if (newDirection === opposite[direction]) return;

        nextDirection = newDirection;
    }

    function step() {
        if (!active || paused || gameOver) return;

        direction = nextDirection;

        const head = { ...snake[0] };

        if (direction === "up") head.y--;
        if (direction === "down") head.y++;
        if (direction === "left") head.x--;
        if (direction === "right") head.x++;

        // Colisión con paredes
        if (
            head.x < 0 ||
            head.x >= GRID ||
            head.y < 0 ||
            head.y >= GRID
        ) {
            endGame();
            return;
        }

        const eating = food &&
            head.x === food.x &&
            head.y === food.y;

        // Permitir avanzar a la posición de la cola si no se está comiendo
        const bodyToCheck = eating ? snake : snake.slice(0, -1);

        if (bodyToCheck.some(part =>
            part.x === head.x && part.y === head.y
        )) {
            endGame();
            return;
        }

        snake.unshift(head);

        if (eating) {
            score += 10;
            updateStats();
            randomFood();
        } else {
            snake.pop();
        }

        if (gameOver) {
            endGame();
            return;
        }

        draw();
    }

    function endGame() {
        gameOver = true;
        clearInterval(timer);
        timer = null;
        updateStats();
        draw();

        const pauseButton = document.getElementById("snake-pause");
        if (pauseButton) pauseButton.textContent = "PARTIDA TERMINADA";
    }

    function startTimer() {
        clearInterval(timer);

        if (active && !paused && !gameOver) {
            timer = setInterval(step, SPEED);
        }
    }

    function togglePause() {
        if (!active || gameOver) return;

        paused = !paused;

        const button = document.getElementById("snake-pause");

        if (button) {
            button.textContent = paused ? "REANUDAR" : "PAUSAR";
        }

        if (paused) {
            clearInterval(timer);
            timer = null;
        } else {
            startTimer();
        }

        draw();
    }

    function restart() {
        clearInterval(timer);

        snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];

        direction = "right";
        nextDirection = "right";
        score = 0;
        gameOver = false;
        paused = false;

        randomFood();
        updateStats();

        const pauseButton = document.getElementById("snake-pause");
        if (pauseButton) pauseButton.textContent = "PAUSAR";

        draw();
        startTimer();
    }

    function handleKeyDown(event) {
        const keys = {
            ArrowUp: "up",
            ArrowDown: "down",
            ArrowLeft: "left",
            ArrowRight: "right",
            w: "up",
            W: "up",
            s: "down",
            S: "down",
            a: "left",
            A: "left",
            d: "right",
            D: "right"
        };

        if (event.code === "Space") {
            event.preventDefault();
            togglePause();
            return;
        }

        const dir = keys[event.key];

        if (dir) {
            event.preventDefault();
            setDirection(dir);
        }
    }

    function handleTouchStart(event) {
        const touch = event.changedTouches[0];

        touchStart = {
            x: touch.clientX,
            y: touch.clientY
        };
    }

    function handleTouchEnd(event) {
        if (!touchStart) return;

        const touch = event.changedTouches[0];
        const dx = touch.clientX - touchStart.x;
        const dy = touch.clientY - touchStart.y;

        touchStart = null;

        if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;

        if (Math.abs(dx) > Math.abs(dy)) {
            setDirection(dx > 0 ? "right" : "left");
        } else {
            setDirection(dy > 0 ? "down" : "up");
        }
    }

    function handleTouchCancel() {
        touchStart = null;
    }

    function handleControls(event) {
        const button = event.target.closest("[data-snake-direction]");

        if (!button) return;

        setDirection(button.dataset.snakeDirection);
    }

    function handleButtons(event) {
        if (event.target.closest("#snake-restart")) {
            restart();
        }

        if (event.target.closest("#snake-pause")) {
            togglePause();
        }
    }

    function cleanup() {
        if (!active) return;

        clearInterval(timer);
        timer = null;

        window.removeEventListener("keydown", handleKeyDown);

        if (canvas) {
            canvas.removeEventListener("touchstart", handleTouchStart);
            canvas.removeEventListener("touchend", handleTouchEnd);
            canvas.removeEventListener("touchcancel", handleTouchCancel);
        }

        if (container) {
            container.removeEventListener("click", handleControls);
            container.removeEventListener("click", handleButtons);
        }

        active = false;
        canvas = null;
        ctx = null;
        container = null;
        touchStart = null;
    }

    window.startSnake = function () {
        window.stopSnake();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="snake-layout">

                <div class="snake-stats">
                    <div>
                        <span>PUNTOS</span>
                        <strong id="snake-score">0</strong>
                    </div>
                    <div>
                        <span>RÉCORD</span>
                        <strong id="snake-best">${best}</strong>
                    </div>
                </div>

                <canvas id="snake-board"
                    width="400"
                    height="400"></canvas>

                <div class="snake-controls">
                    <button data-snake-direction="up">▲</button>

                    <div>
                        <button data-snake-direction="left">◀</button>
                        <button data-snake-direction="down">▼</button>
                        <button data-snake-direction="right">▶</button>
                    </div>
                </div>

                <div class="snake-actions">
                    <button id="snake-pause">PAUSAR</button>
                    <button id="snake-restart">REINICIAR</button>
                </div>

                <p class="snake-help">
                    Usá las flechas, WASD o deslizá el dedo.
                    Comé la fruta y evitá chocar.
                    Espacio para pausar.
                </p>

            </div>
        `;

        canvas = document.getElementById("snake-board");
        ctx = canvas.getContext("2d");

        active = true;

        window.addEventListener("keydown", handleKeyDown);

        canvas.addEventListener("touchstart", handleTouchStart, {
            passive: true
        });

        canvas.addEventListener("touchend", handleTouchEnd, {
            passive: true
        });

        canvas.addEventListener("touchcancel", handleTouchCancel);

        container.addEventListener("click", handleControls);
        container.addEventListener("click", handleButtons);

        restart();
    };

    window.pauseSnake = function () { if (!paused && !gameOver) togglePause(); };
    window.resumeSnake = function () { if (paused && !gameOver) togglePause(); };
    window.stopSnake = cleanup;
})();
