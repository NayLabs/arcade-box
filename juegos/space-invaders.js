(() => {
    const W = 480, H = 560;
    const KEY = "arcadeSpaceBest";

    let canvas, ctx, container;
    let ship, enemies, shots, enemyShots;
    let score = 0;
    let best = Number(localStorage.getItem(KEY) || 0);
    let lives = 3;
    let active = false, paused = false, over = false;
    let raf = null, direction = 1, lastShot = 0;
    let lastEnemyShot = 0;
    let keys = {};

    function createEnemies() {
        enemies = [];
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 8; col++) {
                enemies.push({
                    x: 42 + col * 50,
                    y: 65 + row * 38,
                    alive: true
                });
            }
        }
    }

    function updateStats() {
        best = Math.max(best, score);
        localStorage.setItem(KEY, best);

        document.getElementById("si-score").textContent = score;
        document.getElementById("si-best").textContent = best;
        document.getElementById("si-lives").textContent = lives;
    }

    function draw() {
        ctx.fillStyle = "#080818";
        ctx.fillRect(0, 0, W, H);

        // Nave
        ctx.fillStyle = "#a78bfa";
        ctx.beginPath();
        ctx.moveTo(ship, H - 40);
        ctx.lineTo(ship - 16, H - 12);
        ctx.lineTo(ship + 16, H - 12);
        ctx.fill();

        // Disparos del jugador
        ctx.fillStyle = "#facc15";
        shots.forEach(b => ctx.fillRect(b.x - 2, b.y, 4, 12));

        // Disparos enemigos
        ctx.fillStyle = "#fb7185";
        enemyShots.forEach(b => ctx.fillRect(b.x - 2, b.y, 4, 10));

        // Enemigos
        enemies.forEach(e => {
            if (e.alive) {
                ctx.fillStyle = "#4ade80";
                ctx.fillRect(e.x, e.y, 28, 20);
                ctx.fillStyle = "#080818";
                ctx.fillRect(e.x + 5, e.y + 5, 4, 4);
                ctx.fillRect(e.x + 19, e.y + 5, 4, 4);
            }
        });

        if (paused || over) {
            ctx.fillStyle = "rgba(0,0,0,.7)";
            ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = "white";
            ctx.textAlign = "center";
            ctx.font = "bold 30px Arial";
            ctx.fillText(over ? "GAME OVER" : "PAUSA", W / 2, H / 2);
        }
    }

    function update(time) {
        if (!active || paused || over) return;

        if (keys.ArrowLeft || keys.a || keys.A) ship -= 5;
        if (keys.ArrowRight || keys.d || keys.D) ship += 5;

        ship = Math.max(18, Math.min(W - 18, ship));

        if ((keys[" "] || keys.Space) && time - lastShot > 280) {
            shots.push({ x: ship, y: H - 55 });
            lastShot = time;
        }

        shots.forEach(b => b.y -= 7);
        shots = shots.filter(b => b.y > 0);

        enemies.forEach(e => {
            if (e.alive) e.x += direction * 0.65;
        });

        const alive = enemies.filter(e => e.alive);

        if (alive.some(e => e.x < 5 || e.x > W - 35)) {
            direction *= -1;
            enemies.forEach(e => {
                if (e.alive) e.y += 12;
            });
        }

        shots.forEach(b => {
            enemies.forEach(e => {
                if (
                    e.alive &&
                    b.x > e.x && b.x < e.x + 28 &&
                    b.y > e.y && b.y < e.y + 20
                ) {
                    e.alive = false;
                    b.y = -20;
                    score += 10;
                    updateStats();
                }
            });
        });

        if (time - lastEnemyShot > 950 && alive.length) {
            const enemy = alive[Math.floor(Math.random() * alive.length)];
            enemyShots.push({
                x: enemy.x + 14,
                y: enemy.y + 20
            });
            lastEnemyShot = time;
        }

        enemyShots.forEach(b => b.y += 4);

        enemyShots = enemyShots.filter(b => {
            if (
                Math.abs(b.x - ship) < 17 &&
                b.y > H - 55
            ) {
                lives--;
                updateStats();

                if (lives <= 0) over = true;
                return false;
            }

            return b.y < H;
        });

        if (enemies.every(e => !e.alive)) {
            createEnemies();
        }

        if (enemies.some(e => e.alive && e.y > H - 80)) {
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

    function keyDown(e) {
        keys[e.key] = true;

        if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) {
            e.preventDefault();
        }
    }

    function keyUp(e) {
        keys[e.key] = false;
    }

    function restart() {
        stopLoop();

        ship = W / 2;
        shots = [];
        enemyShots = [];
        score = 0;
        lives = 3;
        paused = false;
        over = false;
        direction = 1;
        lastShot = 0;
        lastEnemyShot = 0;

        createEnemies();
        updateStats();

        document.getElementById("si-pause").textContent = "PAUSAR";

        draw();
        startLoop();
    }

    function togglePause() {
        if (over) return;

        paused = !paused;

        document.getElementById("si-pause").textContent =
            paused ? "REANUDAR" : "PAUSAR";

        if (paused) stopLoop();
        else startLoop();

        draw();
    }

    function handleClick(e) {
        if (e.target.closest("#si-pause")) togglePause();

        if (e.target.closest("#si-restart")) restart();

        if (e.target.closest("#si-fire") && !paused && !over) {
            shots.push({ x: ship, y: H - 55 });
        }
    }

    function firePointer(e) {
        if (!active || paused || over) return;
        handlePointer(e);
        shots.push({ x: ship, y: H - 55 });
    }

    function handlePointer(e) {
        const rect = canvas.getBoundingClientRect();
        ship = (e.clientX - rect.left) * W / rect.width;
    }

    function cleanup() {
        stopLoop();

        window.removeEventListener("keydown", keyDown);
        window.removeEventListener("keyup", keyUp);

        if (container) container.removeEventListener("click", handleClick);
        if (canvas) {
            canvas.removeEventListener("pointermove", handlePointer);
            canvas.removeEventListener("pointerdown", firePointer);
        }

        active = false;
        container = null;
        canvas = null;
        ctx = null;
    }

    window.startSpaceInvaders = function () {
        window.stopSpaceInvaders();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="arcade-extra">
                <div class="extra-stats">
                    <div>PUNTOS<strong id="si-score">0</strong></div>
                    <div>RÉCORD<strong id="si-best">${best}</strong></div>
                    <div>VIDAS<strong id="si-lives">3</strong></div>
                </div>

                <canvas id="si-board" width="${W}" height="${H}"></canvas>

                <div class="extra-actions">
                    <button id="si-pause">PAUSAR</button>
                    <button id="si-restart">REINICIAR</button>
                    <button id="si-fire">DISPARAR</button>
                </div>

                <p class="extra-help">
                    Movete con ← → o A/D. Dispará con ESPACIO
                    o el botón DISPARAR. En celular, tocá el tablero para disparar y deslizá el dedo para mover la nave. Con mouse, hacé clic para disparar.
                </p>
            </div>
        `;

        canvas = document.getElementById("si-board");
        ctx = canvas.getContext("2d");

        active = true;

        window.addEventListener("keydown", keyDown);
        window.addEventListener("keyup", keyUp);

        canvas.style.touchAction = "none";
        canvas.addEventListener("pointermove", handlePointer);
        canvas.addEventListener("pointerdown", firePointer);
        container.addEventListener("click", handleClick);

        restart();
    };

    window.pauseSpaceInvaders = function () { if (!paused && !over) togglePause(); };
    window.resumeSpaceInvaders = function () { if (paused && !over) togglePause(); };
    window.stopSpaceInvaders = cleanup;
})();
