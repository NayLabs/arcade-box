
(() => {
    const WIDTH = 480;
    const HEIGHT = 600;

    const BEST_KEY = "arcadeBreakoutBest";

    let canvas, ctx, container;
    let paddle, ball, bricks;
    let score = 0;
    let best = Number(localStorage.getItem(BEST_KEY) || 0);
    let lives = 3;
    let level = 1;
    let active = false;
    let paused = false;
    let gameOver = false;
    let running = false;
    let animation = null;
    let keys = {};

    const BRICK_ROWS = 5;
    const BRICK_COLS = 8;
    const BRICK_WIDTH = 51;
    const BRICK_HEIGHT = 20;
    const BRICK_GAP = 7;

    function createBricks() {
        bricks = [];

        for (let row = 0; row < BRICK_ROWS; row++) {
            for (let col = 0; col < BRICK_COLS; col++) {
                // Cada nivel cambia la formación de los bloques.
                const pattern = (level - 1) % 4;
                const active =
                    pattern === 0 ||
                    (pattern === 1 && (row + col) % 2 === 0) ||
                    (pattern === 2 && (row === 0 || row === 4 || col === 0 || col === 7)) ||
                    (pattern === 3 && Math.abs(col - 3.5) <= row);
                if (!active) continue;
                bricks.push({
                    x: 20 + col * (BRICK_WIDTH + BRICK_GAP),
                    y: 65 + row * (BRICK_HEIGHT + BRICK_GAP),
                    width: BRICK_WIDTH,
                    height: BRICK_HEIGHT,
                    color: [
                        "#ef4444",
                        "#f97316",
                        "#eab308",
                        "#22c55e",
                        "#3b82f6"
                    ][row],
                    alive: true
                });
            }
        }
    }

    function resetBall() {
        paddle = {
            x: WIDTH / 2 - 50,
            y: HEIGHT - 45,
            width: 100,
            height: 12,
            speed: 7
        };

        ball = {
            x: WIDTH / 2,
            y: HEIGHT - 65,
            radius: 8,
            dx: 3,
            dy: -4
        };
    }

    function updateStats() {
        best = Math.max(score, best);
        localStorage.setItem(BEST_KEY, best);

        document.getElementById("bo-score").textContent = score;
        document.getElementById("bo-best").textContent = best;
        document.getElementById("bo-lives").textContent = lives;
        document.getElementById("bo-level").textContent = level;
    }

    function drawBricks() {
        bricks.forEach(brick => {
            if (!brick.alive) return;

            ctx.fillStyle = brick.color;
            ctx.fillRect(
                brick.x,
                brick.y,
                brick.width,
                brick.height
            );

            ctx.strokeStyle = "rgba(255,255,255,0.3)";
            ctx.strokeRect(
                brick.x,
                brick.y,
                brick.width,
                brick.height
            );
        });
    }

    function draw() {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);

        ctx.fillStyle = "#080818";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        drawBricks();

        // Plataforma
        ctx.fillStyle = "#a78bfa";
        ctx.fillRect(
            paddle.x,
            paddle.y,
            paddle.width,
            paddle.height
        );

        // Pelota
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();

        if (paused || gameOver) {
            ctx.fillStyle = "rgba(0,0,0,0.75)";
            ctx.fillRect(0, 0, WIDTH, HEIGHT);

            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 30px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                gameOver ? "GAME OVER" : "PAUSA",
                WIDTH / 2,
                HEIGHT / 2
            );

            ctx.font = "17px Arial";
            ctx.fillText(
                "Puntos: " + score,
                WIDTH / 2,
                HEIGHT / 2 + 35
            );
        }
    }

    function movePaddle() {
        if (keys.ArrowLeft || keys.a) {
            paddle.x -= paddle.speed;
        }

        if (keys.ArrowRight || keys.d) {
            paddle.x += paddle.speed;
        }

        paddle.x = Math.max(
            0,
            Math.min(WIDTH - paddle.width, paddle.x)
        );
    }

    function update() {
        if (!active || paused || gameOver) return;

        movePaddle();

        ball.x += ball.dx;
        ball.y += ball.dy;

        // Paredes laterales
        if (
            ball.x + ball.radius >= WIDTH ||
            ball.x - ball.radius <= 0
        ) {
            ball.dx *= -1;
        }

        // Pared superior
        if (ball.y - ball.radius <= 0) {
            ball.dy *= -1;
        }

        // Plataforma
        if (
            ball.dy > 0 &&
            ball.y + ball.radius >= paddle.y &&
            ball.y - ball.radius <= paddle.y + paddle.height &&
            ball.x >= paddle.x &&
            ball.x <= paddle.x + paddle.width
        ) {
            const hit =
                (ball.x - (paddle.x + paddle.width / 2)) /
                (paddle.width / 2);

            ball.dx = hit * 5;
            ball.dy = -Math.abs(ball.dy);
        }

        // Bloques
        bricks.forEach(brick => {
            if (!brick.alive) return;

            if (
                ball.x + ball.radius > brick.x &&
                ball.x - ball.radius < brick.x + brick.width &&
                ball.y + ball.radius > brick.y &&
                ball.y - ball.radius < brick.y + brick.height
            ) {
                brick.alive = false;
                ball.dy *= -1;
                score += 10;
                updateStats();
            }
        });

        // Pelota perdida
        if (ball.y - ball.radius > HEIGHT) {
            lives--;
            updateStats();

            if (lives <= 0) {
                gameOver = true;
                stopLoop();
            } else {
                resetBall();
            }
        }

        // Nivel completado
        if (bricks.every(brick => !brick.alive)) {
            level++;
            createBricks();
            resetBall();
            updateStats();
        }

        draw();
    }

    function loop() {
        if (!active) return;

        update();

        animation = requestAnimationFrame(loop);
    }

    function stopLoop() {
        if (animation !== null) {
            cancelAnimationFrame(animation);
            animation = null;
        }
        running = false;
    }

    function startLoop() {
        if (!active || paused || gameOver || running) return;

        running = true;
        animation = requestAnimationFrame(loop);
    }

    function handleKeyDown(event) {
        if ([
            "ArrowLeft",
            "ArrowRight",
            " "
        ].includes(event.key)) {
            event.preventDefault();
        }

        keys[event.key] = true;

        if (event.code === "Space") {
            togglePause();
        }
    }

    function handleKeyUp(event) {
        keys[event.key] = false;
    }

    function handlePointerMove(event) {
        if (!active || paused || !paddle) return;
        const rect = canvas.getBoundingClientRect();
        paddle.x = (event.clientX - rect.left) * WIDTH / rect.width - paddle.width / 2;
        paddle.x = Math.max(0, Math.min(WIDTH - paddle.width, paddle.x));
    }

    function togglePause() {
        if (!active || gameOver) return;

        paused = !paused;

        document.getElementById("bo-pause").textContent =
            paused ? "REANUDAR" : "PAUSAR";

        if (paused) {
            stopLoop();
        } else {
            startLoop();
        }

        draw();
    }

    function restart() {
        stopLoop();

        score = 0;
        lives = 3;
        level = 1;
        paused = false;
        gameOver = false;

        createBricks();
        resetBall();
        updateStats();

        document.getElementById("bo-pause").textContent = "PAUSAR";

        draw();
        startLoop();
    }

    function cleanup() {
        stopLoop();

        window.removeEventListener("keydown", handleKeyDown);
        window.removeEventListener("keyup", handleKeyUp);

        if (canvas) {
            canvas.removeEventListener("pointermove", handlePointerMove);
            canvas.removeEventListener("pointerdown", handlePointerMove);
        }

        if (container) {
            container.removeEventListener("click", handleClick);
        }

        active = false;
        canvas = null;
        ctx = null;
        container = null;
    }

    function handleClick(event) {
        if (event.target.closest("#bo-pause")) {
            togglePause();
        }

        if (event.target.closest("#bo-restart")) {
            restart();
        }
    }

    window.startBreakout = function () {
        window.stopBreakout();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="bo-layout">

                <div class="bo-stats">
                    <div><span>PUNTOS</span><strong id="bo-score">0</strong></div>
                    <div><span>RÉCORD</span><strong id="bo-best">${best}</strong></div>
                    <div><span>VIDAS</span><strong id="bo-lives">3</strong></div>
                    <div><span>NIVEL</span><strong id="bo-level">1</strong></div>
                </div>

                <canvas id="bo-board"
                    width="${WIDTH}"
                    height="${HEIGHT}">
                </canvas>

                <div class="bo-actions">
                    <button id="bo-pause">PAUSAR</button>
                    <button id="bo-restart">REINICIAR</button>
                </div>

                <p class="bo-help">
                    PC: usá ← → o A/D, o mové el mouse sobre el tablero.
                    Celular: deslizá el dedo sobre el tablero para mover la plataforma.
                </p>

            </div>
        `;

        canvas = document.getElementById("bo-board");
        ctx = canvas.getContext("2d");

        active = true;

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        canvas.style.touchAction = "none";
        canvas.addEventListener("pointermove", handlePointerMove);
        canvas.addEventListener("pointerdown", handlePointerMove);
        container.addEventListener("click", handleClick);

        restart();
    };

    window.pauseBreakout = function () { if (!gameOver) { paused = true; stopLoop(); draw(); } };
    window.resumeBreakout = function () { if (!gameOver) { paused = false; startLoop(); draw(); } };
    window.stopBreakout = cleanup;
})();
