class GameUI {

    constructor(gameManager) {
        this.gameManager = gameManager;

        // Game information
        this.levelNumber = document.getElementById("level-number");
        this.birdsLeft = document.getElementById("birds-left");
        this.score = document.getElementById("score");

        // Buttons
        this.restartLevelButton = document.getElementById("restart-level");
        this.restartGameButton = document.getElementById("restart-game");

        // Result panel
        this.resultPanel = document.getElementById("result-panel");
        this.resultTitle = document.getElementById("result-title");
        this.resultScore = document.getElementById("result-score");
        this.resultButton = document.getElementById("result-button");

        this.setUpButtons();
    }



    setUpButtons() {
        this.restartLevelButton.addEventListener("click", () => {
            this.gameManager.restartLevel();
        });

        this.restartGameButton.addEventListener("click", () => {
            this.gameManager.restartGame();
        });

        this.resultButton.addEventListener("click", () => {

            if (this.gameManager.isGameOver) {
                this.gameManager.restartLevel();
            }
            else if (this.gameManager.levelManager.hasNextLevel()) {
                this.gameManager.nextLevel();
            }
            else {
                this.gameManager.restartGame();
            }
        });
    }

    update() {
        this.levelNumber.textContent = this.gameManager.levelManager.currentLevel + 1;
        this.birdsLeft.textContent = this.gameManager.birdsRemaining;
        this.score.textContent = this.gameManager.score;

        this.updateResultPanel();
    }

    updateResultPanel() {
        const game = this.gameManager;

        if (!game.isGameOver && !game.isLevelComplete) {
            this.resultPanel.classList.add("hidden");
            return;
        }

        this.resultPanel.classList.remove("hidden");

        this.resultScore.textContent = game.score;

        if (game.isGameOver) {
            this.resultTitle.textContent = "Game Over!";
            this.resultButton.textContent = "Try Again";
        }
        else if (game.levelManager.hasNextLevel()) {
            this.resultTitle.textContent = "Level Complete!";
            this.resultButton.textContent = "Next Level";
        }
        else {
            this.resultTitle.textContent = "You Win!";
            this.resultButton.textContent = "Play Again";
        }
    }
}