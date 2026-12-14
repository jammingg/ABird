class LevelManager {
    constructor(scale) {
        this.levels = [];
        this.currentLevel = 0;
        this.scale = scale;
        this.editorHeight = 600;
    }

    async loadLevels() {  // This function should read the jsons saved by the editor assignment.
        const response = await fetch("/levels");

        if (!response.ok) {
            throw new Error("Failed to retrieve level IDs");
        }

        const levelIds = await response.json();

        if (levelIds.length === 0) {
            throw new Error("No levels available");
        }

        const levels = [];

        for (const id of levelIds) {
            const levelResponse = await fetch(`/level/${id}`);

            if (!levelResponse.ok) {
                throw new Error(`Failed to load level ${id}`);
            }

            const levelData = await levelResponse.json();

            const convertedLevel = levelData.map(object =>
                this.convertObject(object)
            );

            levels.push(convertedLevel);
        }

        this.levels = levels;
        this.currentLevel = 0;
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

    convertObject(object) {

        // CSS triangle dimensions are defined by borders
        if (object.type === "ceiling") {
            object.width = 60;
            object.height = 50;
        }

        const centerX = object.x + object.width / 2;
        const centerY = object.y + object.height / 2;

        return {
            id: object.id,
            type: object.type,

            x: centerX / this.scale,
            y: (this.editorHeight - centerY) / this.scale,

            width: object.width / this.scale,
            height: object.height / this.scale
        };
    }
}