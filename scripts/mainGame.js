// For canvas
const canvas = document.getElementById("canvas");
const scale = 30;

// render and game manager initializion
const renderer = new Render(canvas, scale);
const gameManager = new GameManager(canvas, scale);



// Game loop
function loop() {
    gameManager.update();

    renderer.draw(gameManager);

    requestAnimationFrame(loop);
}

// Start game
gameManager.start();
loop();