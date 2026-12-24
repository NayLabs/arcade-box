(() => {
    const W = 420, H = 560;
    const KEY = "arcadeFlappyBest";

    let canvas, ctx, container;
    let bird, pipes;
    let score = 0;
    let best = Number(localStorage.getItem(KEY) || 0);
    let active = false, paused = false, over = false;
    let raf = null, frame = 0;

    function updateStats() {
        best = Math.max(best, score);
        localStorage.setItem(KEY, best);

        document.getElementById("fb-score").textContent = score;
        document.getElementById("fb-best").textContent = best;
    }

    function reset() {
        bird = { y: 260, velocity: 0 };
        pipes = [];
        score = 0;
        frame = 0;
        paused = false;
        over = false;

        updateStats();
        draw();
    }

    function createPipe() {
        const top = 45 + Math.random() * 220;

        pipes.push({
            x: W,
            top: top,
            bottom: top + 145,
            passed: false
        });
    }

    function draw() {
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(0, 0, W, H);

        // Obstáculos
        ctx.fillStyle = "#16a34a";

        pipes.forEach(p => {
            ctx.fillRect(p.x, 0, 58, p.top);
            ctx.fillRect(p.x, p.bottom, 58, H - p.bottom);
        });

        // Pájaro
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(95, bird.y, 13, 0, Math.PI * 2);
        ctx.fill();

        // Ojo
        ctx.fillStyle = "#111827";
        ctx.beginPath();
        ctx.arc(100, bird.y - 3, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Suelo
        ctx.fillStyle = "#854d0e";
        ctx.fillRect(0, H - 20, W, 20);

        if (over || paused) {
            ctx.fillStyle = "rgba(0,0,0,.65)";
            ctx.fillRect(0, 0, W, H);

            ctx.fillStyle = "white";
            ctx.textAlign = "center";
            ctx.font = "bold 30px Arial";

            ctx.fillText(
                over ? "GAME OVER" : "PAUSA",
                W / 2,
                H / 2
            );
        }
    }

    function update() {
        if (!active || paused || over) return;

        frame++;

        bird.velocity += 0.4;
        bird.y += bird.velocity;

        const spawnInterval = Math.max(62, 95 - Math.floor(score / 3) * 5);
        if (frame % spawnInterval === 1) {
            createPipe();
        }

        const difficulty = Math.min(2.2, Math.floor(score / 4) * 0.22);
        const pipeSpeed = 2.5 + difficulty;
        pipes.forEach(p => p.x -= pipeSpeed);
        pipes = pipes.filter(p => p.x > -60);

        pipes.forEach(p => {
            const hit =
                105 > p.x &&
                85 < p.x + 58 &&
                (bird.y - 10 < p.top || bird.y + 10 > p.bottom);

            if (hit) over = true;

            if (!p.passed && p.x + 58 < 95) {
                p.passed = true;
                score++;
                updateStats();
            }
        });

        if (bird.y < 0 || bird.y > H - 30) {
            over = true;
        }

        draw();

        if (!over) {
            raf = requestAnimationFrame(update);
        }
    }

    function stopLoop() {
        if (raf !== null) cancelAnimationFrame(raf);
        raf = null;
    }

    function startLoop() {
        stopLoop();

        if (active && !paused && !over) {
            raf = requestAnimationFrame(update);
        }
    }

    function flap() {
        if (!active || paused) return;

        if (over) {
            reset();
            startLoop();
            return;
        }

        bird.velocity = -6.5;
        draw();
    }

    function keyDown(e) {
        if (e.code === "Space" || e.key === "ArrowUp") {
            e.preventDefault();
            flap();
        }
    }

    function handleClick(e) {
        if (e.target.closest("#fb-pause")) {
            if (over) return;

            paused = !paused;

            document.getElementById("fb-pause").textContent =
                paused ? "REANUDAR" : "PAUSAR";

            if (paused) stopLoop();
            else startLoop();

            draw();
        }

        if (e.target.closest("#fb-restart")) {
            reset();
            startLoop();
        }
    }

    function cleanup() {
        stopLoop();

        window.removeEventListener("keydown", keyDown);

        if (canvas) canvas.removeEventListener("pointerdown", flap);
        if (container) container.removeEventListener("click", handleClick);

        active = false;
        canvas = null;
        ctx = null;
        container = null;
    }

    window.startFlappyBird = function () {
        window.stopFlappyBird();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="arcade-extra">
                <div class="extra-stats">
                    <div>PUNTOS<strong id="fb-score">0</strong></div>
                    <div>RÉCORD<strong id="fb-best">${best}</strong></div>
                </div>

                <canvas id="fb-board" width="${W}" height="${H}"></canvas>

                <div class="extra-actions">
                    <button id="fb-pause">PAUSAR</button>
                    <button id="fb-restart">REINICIAR</button>
                </div>

                <p class="extra-help">
                    Tocá la pantalla, hacé clic o presioná ESPACIO
                    / ↑ para volar. Si perdés, tocá la pantalla
                    para volver a intentar.
                </p>
            </div>
        `;

        canvas = document.getElementById("fb-board");
        ctx = canvas.getContext("2d");

        active = true;

        canvas.addEventListener("pointerdown", flap);
        window.addEventListener("keydown", keyDown);
        container.addEventListener("click", handleClick);

        reset();
        startLoop();
    };

    window.pauseFlappyBird = function () { if (!paused && !over) { paused = true; stopLoop(); draw(); } };
    window.resumeFlappyBird = function () { if (paused && !over) { paused = false; startLoop(); draw(); } };
    window.stopFlappyBird = cleanup;
})();
