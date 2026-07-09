// ==UserScript==
// @name         Google Snake Official Tetris Mod
// @version      1.0
// @description  Mod real estilo Llama/Yarmin Play para cambiar el juego oficial
// @match        https://google.com
// @match        https://googlesnakemods.com
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function() {
    'use strict';
    console.log("🧱 [Mod Tetris] Buscando el motor de Google Snake oficial...");

    // Bucle para capturar el juego oficial en cuanto arranca en memoria
    let buscarJuegoOficial = setInterval(() => {
        let snakeInstance = window.snake || window.snake_instance || (window.google && window.google.snake);
        
        if (snakeInstance) {
            clearInterval(buscarJuegoOficial);
            console.log("🎯 ¡Juego oficial detectado! Inyectando mecánicas de Tetris...");
            activarModTetris(snakeInstance);
        }
    }, 150);

    function activarModTetris(joc) {
        // HACK 1: Anulamos las reglas clásicas de Sokoban
        // Al vaciar esta función, las cajas ya no se bloquean en los cuadrados del suelo
        if (joc.checkSokobanGoals) {
            joc.checkSokobanGoals = function() { return false; };
            console.log("✅ Cuadrados de Sokoban desactivados. Modo libre activado.");
        }

        // HACK 2: Bucle en tiempo real que aplica las físicas de Tetris
        setInterval(() => {
            // Buscamos el mapa (grid) real donde se mueven las cajas
            let graella = joc.grid || (joc.game && joc.game.grid) || (joc.stage && joc.stage.grid);
            if (!graella) return;

            let ancho = graella.width;
            let alto = graella.height;

            // Escaneamos el mapa fila por fila, de arriba a abajo
            for (let y = 0; y < alto; y++) {
                let bloquesEnFila = 0;

                // Contamos cuántas cajas hay alineadas en esta fila horizontal
                for (let x = 0; x < ancho; x++) {
                    let casilla = graella.getAt(x, y);
                    // Comprobamos si la casilla está ocupada por una caja
                    if (casilla && (casilla.type === 'sokoban_box' || casilla.isBox || casilla.id === 3)) {
                        bloquesEnFila++;
                    }
                }

                // 💥 ¡LÍNEA! Si la fila horizontal está llena de pared a pared
                if (bloquesEnFila === ancho) {
                    console.log("🎯 ¡Línea de Tetris completada en la fila " + y + "! Limpiando bloques...");

                    // 1. Borramos los bloques de esa fila en la memoria del juego
                    for (let x = 0; x < ancho; x++) {
                        graella.removeAt(x, y);
                    }

                    // 2. Bajamos una posición todas las cajas que estaban arriba (Efecto gravedad Tetris)
                    for (let tempY = y - 1; tempY >= 0; tempY--) {
                        for (let x = 0; x < ancho; x++) {
                            let cajaArriba = graella.getAt(x, tempY);
                            if (cajaArriba) {
                                graella.removeAt(x, tempY);
                                graella.addAt(x, tempY + 1, cajaArriba);
                            }
                        }
                    }

                    // 3. Lanzamos el premio: Manzanas según la configuración del menú de Google
                    let manzanasPremio = joc.settings ? joc.settings.appleCount : 1;
                    for (let i = 0; i < manzanasPremio; i++) {
                        if (typeof joc.spawnApple === 'function') joc.spawnApple();
                        else if (joc.game && typeof joc.game.spawnApple === 'function') joc.game.spawnApple();
                    }
                    console.log("🍎 ¡Premio entregado! " + manzanasPremio + " manzanas añadidas.");
                }
            }
        }, 200); // Revisa el mapa 5 veces por segundo
    }
})();
