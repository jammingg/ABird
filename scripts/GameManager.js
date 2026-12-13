// Game Manager
// Manage the game state, pyhsics, levels

class GameManager {


    constructor(canvas, scale) {
        this.canvas = canvas;
        this.scale = scale;

        // Physics world
        this.world = new planck.World({
            gravity: planck.Vec2(0, -10)
        });

        
        // Physics settings
        this.timeStep = 1 / 60;
        this.velocityIterations = 8;
        this.positionIterations = 3;

        // Managers
        this.physicsFactory = new PhysicsFactory(this.world);
        this.levelManager = new LevelManager();

        // Game state
        this.score = 0;
        this.birdsRemaining = 3;
        this.isLevelComplete = false;
        this.isGameOver = false;

        // Game settings
        this.pigScore = 100;
        this.birdStopThreshold = 0.2;
        this.maxBirdX = 50;
        this.minBirdY = -10;

        // Game objects
        this.ground = this.physicsFactory.createGround();
        this.pigs = [];
        this.boxes = [];
        this.bird = null;

        // Bird settings
        this.birdRadius = 0.5;
        this.birdStartPos = planck.Vec2(5, 5);
        this.birdLaunched = false;
        this.launchPower = 5;

        // Mouse input
        this.isMouseDown = false;
        this.mousePos = planck.Vec2(0, 0);
        this.launchVector = planck.Vec2(0, 0);

        // Collision settings
        this.pigDestroyThreshold = 1.0;
    }

    start() {
        this.levelManager.loadLevels();

        this.setupInput();
        this.setupCollision();
        this.initLevel();
    }

    update() {
        if (this.isGameOver || this.isLevelComplete) {
            return;
        }

        this.world.step(this.timeStep, this.velocityIterations, this.positionIterations);

        this.removeDestroyedPigs();

        this.checkLevelComplete();

        if (!this.isLevelComplete) {
            this.updateBird();
        }
    }


    // Level Management
    initLevel() {
        this.clearLevel();
        this.resetLevelState();

        const level = this.levelManager.getCurrentLevel();

        level.boxes.forEach(boxData => {
            const box = this.physicsFactory.createBox(boxData.x, boxData.y, boxData.width, boxData.height, true);
            this.boxes.push(box);
        });

        level.pigs.forEach(pigData => {
            const pig = this.physicsFactory.createPig(pigData.x, pigData.y);
            this.pigs.push(pig);
        });

        this.bird = this.physicsFactory.createBird(this.birdStartPos, this.birdRadius);
    }

    clearLevel() {
        let body = this.world.getBodyList();

        while (body) {
            const nextBody = body.getNext();

            if (body !== this.ground) {
                this.world.destroyBody(body);
            }

            body = nextBody;
        }

        this.pigs = [];
        this.boxes = [];
        this.bird = null;
    }

    resetLevelState() {
        this.isLevelComplete = false;
        this.birdLaunched = false;
        this.birdsRemaining = 3;
        this.isGameOver = false;

        this.isMouseDown = false;
        this.mousePos = planck.Vec2(0, 0);
        this.launchVector = planck.Vec2(0, 0);
    }



    // INPUTS
    setupInput() {
        this.canvas.addEventListener("mousedown", e => this.onMouseDown(e));

        window.addEventListener("mousemove", e => this.onMouseMove(e));

        window.addEventListener("mouseup", () => this.onMouseUp());
    }

    getMousePosition(e) {
        const rect = this.canvas.getBoundingClientRect();

        const mouseX = (e.clientX - rect.left) / this.scale;
        const mouseY = (this.canvas.height - (e.clientY - rect.top)) / this.scale;

        return planck.Vec2(mouseX, mouseY);
    }

    onMouseDown(e) {
        if (this.isGameOver || this.isLevelComplete) {
            return;
        }
        if (this.birdsRemaining <= 0 || this.birdLaunched || !this.bird) {
            return;
        }
        //if (birdsRemaining > 0 && !birdLaunched) {
        const mousePos = this.getMousePosition(e);
        const birdPos = this.bird.getPosition();

        const distance = planck.Vec2.distance(birdPos, mousePos);

        if (distance < this.birdRadius) {
            this.isMouseDown = true;
            this.mousePos = mousePos;
            this.launchVector = planck.Vec2(0, 0);
        }
    }

    onMouseMove(e) {
        if (!this.isMouseDown) {
            return;
        }

        this.mousePos = this.getMousePosition(e);

        this.launchVector = planck.Vec2.sub(this.bird.getPosition(), this.mousePos);
    }

    onMouseUp() {
        if (!this.isMouseDown) {
            return;
        }

        this.isMouseDown = false;

        this.bird.setLinearVelocity(planck.Vec2(0, 0));
        this.bird.setAngularVelocity(0);

        this.bird.applyLinearImpulse(this.launchVector.mul(this.launchPower), this.bird.getWorldCenter(), true);

        this.birdLaunched = true;
        this.birdsRemaining--;
    }


    //Game Logic
    setupCollision() {
        this.world.on("post-solve", (contact, impulse) => {
            this.onCollision(contact, impulse);
        });
    }
    onCollision(contact, impulse) {
        if (!impulse) {
            return;
        }

        const bodyA = contact.getFixtureA().getBody();
        const bodyB = contact.getFixtureB().getBody();

        // Ignore collisions without pigs
        if (!bodyA.isPig && !bodyB.isPig) {
            return;
        }

        const pigBody = bodyA.isPig ? bodyA : bodyB;
        const otherBody = bodyA.isPig ? bodyB : bodyA;

        // // Ignore collisions with the ground
        // if (otherBody === this.ground) {
        //     return;
        // }

        const normalImpulse = impulse.normalImpulses[0];

        if (normalImpulse > this.pigDestroyThreshold) {
            pigBody.isDestroyed = true;
        }
    }

    removeDestroyedPigs() {
        this.pigs = this.pigs.filter(pig => {
            if (pig.isDestroyed) {
                this.world.destroyBody(pig);
                this.score += this.pigScore;

                return false;
            }

            return true;
        });
    }

    checkLevelComplete() {
        if (this.pigs.length === 0) {
            this.isLevelComplete = true;

            setTimeout(() => {
                alert("Level Complete!");

                // TODO: Load the next level
            }, 500);
        }
    }

    updateBird() {
        if (!this.birdLaunched) {
            return;
        }

        const birdPos = this.bird.getPosition();
        const birdSpeed = this.bird.getLinearVelocity().length();

        const isOutOfBounds = birdPos.x > this.maxBirdX || birdPos.y < this.minBirdY;
        const isStopped = birdSpeed < this.birdStopThreshold && !this.isMouseDown;

        if (!isOutOfBounds && !isStopped) {
            return;
        }

        if (this.birdsRemaining > 0) {
            this.world.destroyBody(this.bird);
            this.bird = this.physicsFactory.createBird(this.birdStartPos, this.birdRadius);
            this.birdLaunched = false;
        } else {

            this.gameOver();
        }
    }

    gameOver() {
        this.isGameOver = true;

        setTimeout(() => {
            alert("Game Over!");

            // TODO: Reset the level
        }, 500);
    }

    

}