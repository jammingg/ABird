class LevelManager {
    constructor() {
        this.levels = [];
        this.currentLevel = 0;
    }

    loadLevels() {  // TODO: This function should read the jsons saved by the editor assignment.
        
        this.levels = [
            {
                pigs: [{ x: 2, y: 1 }],
                boxes: [
                    { x: 15, y: 1, width: 1, height: 2 },
                    { x: 17, y: 1, width: 1, height: 2 },
                    { x: 16, y: 3, width: 3, height: 0.5 }
                ]
            },
            {
                pigs: [
                    { x: 22, y: 1 },
                    { x: 24, y: 1 }
                ],
                boxes: [
                    { x: 20, y: 1, width: 1, height: 2 },
                    { x: 22, y: 1, width: 1, height: 2 },
                    { x: 24, y: 1, width: 1, height: 2 },
                    { x: 21, y: 3, width: 3, height: 0.5 },
                    { x: 23, y: 3, width: 3, height: 0.5 }
                ]
            }
        ];
    }

    getCurrentLevel() {
        return this.levels[this.currentLevel];
    }

    hasNextLevel() {
        return this.currentLevel < this.levels.length - 1;
    }

    nextLevel() {
        if (this.hasNextLevel()) {
            this.currentLevel++;
            return true;
        }

        return false;
    }

    reset() {
        this.currentLevel = 0;
    }
}