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
async function main() {
    try {
        await gameManager.start();

        loop();
    } catch (error) {
        console.error("Failed to start game:", error);
    }
}

main();