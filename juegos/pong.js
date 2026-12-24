(() => {
    const W = 480;
    const H = 360;
    const KEY = "arcadePongBest";

    let canvas, ctx, container;
    let ball, playerY, computerY;
    let playerScore = 0;
    let computerScore = 0;
    let best = Number(localStorage.getItem(KEY) || 0);

    let active = false;
    let paused = false;
    let raf = null;
    let keys = {};

    function resetBall(direction = 1) {
        ball = {
            x: W / 2,
            y: H / 2,
            dx: 4 * direction,
            dy: (Math.random() - 0.5) * 4
        };
    }

    function updateStats() {
        best = Math.max(best, playerScore);
        localStorage.setItem(KEY, best);

        document.getElementById("pg-player-score").textContent = playerScore;
        document.getElementById("pg-computer-score").textContent = computerScore;
        document.getElementById("pg-best").textContent = best;
    }

    function draw() {
        ctx.fillStyle = "#080818";
        ctx.fillRect(0, 0, W, H);

        // Línea central
        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = "#64748b";
        ctx.beginPath();
        ctx.moveTo(W / 2, 0);
        ctx.lineTo(W / 2, H);
        ctx.stroke();
        ctx.setLineDash([]);

        // Paleta del jugador
        ctx.fillStyle = "#a78bfa";
        ctx.fillRect(15, playerY, 10, 75);

        // Paleta de la computadora
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(W - 25, computerY, 10, 75);

        // Pelota
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2);
        ctx.fill();

        if (paused) {
            ctx.fillStyle = "rgba(0,0,0,.65)";
            ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = "white";
            ctx.textAlign = "center";
            ctx.font = "bold 28px Arial";
            ctx.fillText("PAUSA", W / 2, H / 2);
        }
    }

    function update() {
        if (!active || paused) return;

        // Movimiento del jugador
        if (keys.ArrowUp || keys.w || keys.W) {
            playerY -= 5;
        }

        if (keys.ArrowDown || keys.s || keys.S) {
            playerY += 5;
        }

        playerY = Math.max(0, Math.min(H - 75, playerY));

        // Movimiento de la computadora
        computerY += (ball.y - 37.5 - computerY) * 0.055;
        computerY = Math.max(0, Math.min(H - 75, computerY));

        // Movimiento de pelota
        ball.x += ball.dx;
        ball.y += ball.dy;

        // Rebote superior e inferior
        if (ball.y < 8 || ball.y > H - 8) {
            ball.dy *= -1;
        }

        // Rebote contra jugador
        if (
            ball.dx < 0 &&
            ball.x < 25 &&
            ball.x > 12 &&
            ball.y > playerY &&
            ball.y < playerY + 75
        ) {
            ball.dx = Math.abs(ball.dx) * 1.04;
            ball.dy += (ball.y - playerY - 37.5) / 20;
        }

        // Rebote contra computadora
        if (
            ball.dx > 0 &&
            ball.x > W - 25 &&
            ball.x < W - 12 &&
            ball.y > computerY &&
            ball.y < computerY + 75
        ) {
            ball.dx = -Math.abs(ball.dx) * 1.04;
        }

        // Punto
        // Si la pelota sale por la izquierda, anota la computadora.
        if (ball.x < 0) {
            computerScore++;
            updateStats();
            resetBall(1);
        }

        // Si la pelota sale por la derecha, anota el jugador.
        if (ball.x > W) {
            playerScore++;
            updateStats();
            resetBall(-1);
        }

        draw();

        raf = requestAnimationFrame(update);
    }

    function stopLoop() {
        if (raf !== null) {
            cancelAnimationFrame(raf);
        }

        raf = null;
    }

    function startLoop() {
        stopLoop();

        if (active && !paused) {
            raf = requestAnimationFrame(update);
        }
    }

    function keyDown(e) {
        keys[e.key] = true;

        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
            e.preventDefault();
        }

        if (e.code === "Space") {
            e.preventDefault();
            togglePause();
        }
    }

    function keyUp(e) {
        keys[e.key] = false;
    }

    function togglePause() {
        paused = !paused;

        document.getElementById("pg-pause").textContent =
            paused ? "REANUDAR" : "PAUSAR";

        if (paused) stopLoop();
        else startLoop();

        draw();
    }

    function restart() {
        playerScore = 0;
        computerScore = 0;
        playerY = H / 2 - 37;
        computerY = H / 2 - 37;
        paused = false;

        resetBall();
        updateStats();

        document.getElementById("pg-pause").textContent = "PAUSAR";

        draw();
        startLoop();
    }

    function handleTouchMove(e) {
        if (!active || paused) return;
        const rect = canvas.getBoundingClientRect();
        const scaleY = H / rect.height;
        playerY = (e.clientY - rect.top) * scaleY - 37.5;
        playerY = Math.max(0, Math.min(H - 75, playerY));
        draw();
    }

    function handleClick(e) {
        if (e.target.closest("#pg-pause")) {
            togglePause();
        }

        if (e.target.closest("#pg-restart")) {
            restart();
        }
    }

    function cleanup() {
        stopLoop();

        window.removeEventListener("keydown", keyDown);
        window.removeEventListener("keyup", keyUp);

        if (container) {
            container.removeEventListener("click", handleClick);
        }
        if (canvas) {
            canvas.removeEventListener("pointerdown", handleTouchMove);
            canvas.removeEventListener("pointermove", handleTouchMove);
        }

        active = false;
        container = null;
        canvas = null;
        ctx = null;
    }

    window.startPong = function () {
        window.stopPong();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="arcade-extra">
                <div class="extra-stats pong-scoreboard">
                    <div>JUGADOR<strong id="pg-player-score">0</strong></div>
                    <div>COMPUTADORA<strong id="pg-computer-score">0</strong></div>
                    <div>RÉCORD<strong id="pg-best">${best}</strong></div>
                </div>

                <canvas id="pg-board" width="${W}" height="${H}"></canvas>

                <div class="extra-actions">
                    <button id="pg-pause">PAUSAR</button>
                    <button id="pg-restart">REINICIAR</button>
                </div>

                <p class="extra-help">
                    PC: mové con ↑ y ↓ o W y S. Celular: deslizá el dedo verticalmente sobre el tablero para mover tu paleta izquierda. La computadora controla la derecha.
                </p>
            </div>
        `;

        canvas = document.getElementById("pg-board");
        ctx = canvas.getContext("2d");

        active = true;

        playerY = H / 2 - 37;
        computerY = H / 2 - 37;
        playerScore = 0;
        computerScore = 0;

        resetBall();
        updateStats();

        window.addEventListener("keydown", keyDown);
        window.addEventListener("keyup", keyUp);

        canvas.style.touchAction = "none";
        canvas.addEventListener("pointerdown", handleTouchMove);
        canvas.addEventListener("pointermove", handleTouchMove);
        container.addEventListener("click", handleClick);

        draw();
        startLoop();
    };

    window.pausePong = function () { if (!paused) { paused = true; stopLoop(); draw(); } };
    window.resumePong = function () { if (paused) { paused = false; startLoop(); draw(); } };
    window.stopPong = cleanup;
})();
