(() => {
    const SIZE = 9;
    const MINES = 10;

    let container;
    let cells, firstMove, gameOver;
    let flags = 0;
    let flagMode = false;
    let opened = 0;
    let startTime = 0;
    let best = Number(localStorage.getItem("arcadeMinesBest") || 0);

    function getNeighbors(index) {
        const x = index % SIZE;
        const y = Math.floor(index / SIZE);
        const result = [];

        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                const nx = x + dx;
                const ny = y + dy;

                if (
                    (dx !== 0 || dy !== 0) &&
                    nx >= 0 && nx < SIZE &&
                    ny >= 0 && ny < SIZE
                ) {
                    result.push(ny * SIZE + nx);
                }
            }
        }

        return result;
    }

    function setStatus(message) {
        document.getElementById("ms-status").textContent = message;
    }

    function setup() {
        cells = Array.from({ length: SIZE * SIZE }, () => ({
            mine: false,
            number: 0,
            open: false,
            flag: false
        }));

        firstMove = true;
        gameOver = false;
        flagMode = false;
        const flagButton = document.getElementById("ms-flag-mode");
        if (flagButton) {
            flagButton.textContent = "MODO BANDERA: DESACTIVADO";
            flagButton.classList.remove("active");
        }
        flags = 0;
        opened = 0;
        startTime = Date.now();

        setStatus("Elegí una casilla para empezar.");
        render();
    }

    function placeMines(safeIndex) {
        const forbidden = [
            safeIndex,
            ...getNeighbors(safeIndex)
        ];

        let available = cells
            .map((_, i) => i)
            .filter(i => !forbidden.includes(i));

        for (let i = 0; i < MINES; i++) {
            const randomIndex = Math.floor(Math.random() * available.length);
            const mineIndex = available.splice(randomIndex, 1)[0];

            cells[mineIndex].mine = true;
        }

        cells.forEach((cell, i) => {
            cell.number = getNeighbors(i)
                .filter(n => cells[n].mine).length;
        });
    }

    function render() {
        const grid = document.getElementById("ms-grid");

        if (!grid) return;

        grid.innerHTML = "";

        cells.forEach((cell, i) => {
            const button = document.createElement("button");

            button.className = "ms-cell";

            if (cell.open) {
                button.classList.add("opened");
            }

            if (cell.flag) {
                button.textContent = "🚩";
            } else if (cell.open && cell.mine) {
                button.textContent = "💣";
            } else if (cell.open && cell.number > 0) {
                button.textContent = cell.number;
                button.dataset.number = cell.number;
            }

            button.addEventListener("click", () => {
                if (flagMode) toggleFlag(i);
                else reveal(i);
            });

            button.addEventListener("contextmenu", e => {
                e.preventDefault();
                toggleFlag(i);
            });

            grid.appendChild(button);
        });

        document.getElementById("ms-flags").textContent = flags;
        document.getElementById("ms-best").textContent =
            best ? best + " s" : "—";
    }

    function openEmptyArea(index) {
        if (
            cells[index].open ||
            cells[index].flag ||
            cells[index].mine
        ) {
            return;
        }

        cells[index].open = true;
        opened++;

        if (cells[index].number === 0) {
            getNeighbors(index).forEach(openEmptyArea);
        }
    }

    function reveal(index) {
        if (
            gameOver ||
            cells[index].open ||
            cells[index].flag
        ) {
            return;
        }

        if (firstMove) {
            placeMines(index);
            firstMove = false;
        }

        if (cells[index].mine) {
            gameOver = true;

            cells.forEach(cell => {
                if (cell.mine) cell.open = true;
            });

            setStatus("¡BOOM! Encontraste una mina. Probá otra vez.");
            render();
            return;
        }

        openEmptyArea(index);

        if (opened === SIZE * SIZE - MINES) {
            gameOver = true;

            const seconds = Math.floor(
                (Date.now() - startTime) / 1000
            );

            if (!best || seconds < best) {
                best = seconds;
                localStorage.setItem("arcadeMinesBest", best);
            }

            setStatus("¡GANASTE! Tiempo: " + seconds + " segundos.");
        }

        render();
    }

    function toggleFlag(index) {
        if (gameOver || cells[index].open) return;

        cells[index].flag = !cells[index].flag;
        flags += cells[index].flag ? 1 : -1;

        render();
    }

    function handleClick(e) {
        if (e.target.closest("#ms-restart")) {
            setup();
        }
        if (e.target.closest("#ms-flag-mode")) {
            flagMode = !flagMode;
            const btn = document.getElementById("ms-flag-mode");
            btn.classList.toggle("active", flagMode);
            btn.textContent = flagMode ? "MODO BANDERA: ACTIVADO" : "MODO BANDERA: DESACTIVADO";
        }
    }

    function cleanup() {
        if (container) {
            container.removeEventListener("click", handleClick);
        }

        container = null;
    }

    window.startMinesweeper = function () {
        window.stopMinesweeper();

        container = document.getElementById("game-container");

        container.innerHTML = `
            <div class="arcade-extra">
                <div class="extra-stats">
                    <div>BANDERAS<strong id="ms-flags">0</strong></div>
                    <div>MEJOR TIEMPO<strong id="ms-best">—</strong></div>
                </div>

                <p id="ms-status" class="extra-help"></p>

                <div id="ms-grid" class="ms-grid"></div>

                <div class="extra-actions">
                    <button id="ms-flag-mode" type="button">MODO BANDERA: DESACTIVADO</button>
                    <button id="ms-restart">NUEVA PARTIDA</button>
                </div>

                <p class="extra-help">
                    Los números indican cuántas minas hay alrededor.
                    PC: clic izquierdo para abrir y clic derecho para poner una bandera.
                    Celular: activá MODO BANDERA y tocá una casilla para marcarla; desactivalo para abrir casillas.
                </p>
            </div>
        `;

        container.addEventListener("click", handleClick);

        setup();
    };

    window.stopMinesweeper = cleanup;
})();
