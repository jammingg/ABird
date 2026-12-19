// editor button
const editorButton = document.getElementById("editor-button");

editorButton.addEventListener("click", () => {
    window.location.href = "/editor/";
});

// For canvas
const canvas = document.getElementById("canvas");
const scale = 30;

// Initialization
const renderer = new Render(canvas, scale);
const gameManager = new GameManager(canvas, scale);




let gameUI;


// Game loop
function loop() {
    gameManager.update();
    renderer.draw(gameManager);
    gameUI.update();

    requestAnimationFrame(loop);
}

// Start game
async function main() {
    try {
        await gameManager.start();
        gameUI = new GameUI(gameManager);

        loop();
    } catch (error) {
        console.error("Failed to start game:", error);
    }
}

main();