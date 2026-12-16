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
        this.levelManager = new LevelManager(this.scale);

        // Game state
        this.score = 0;
        this.birdsRemaining = 3;
        this.levelStartScore = 0;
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
        this.catapult = null;

        // Bird settings
        this.birdRadius = 0.5;
        this.birdStartPos = planck.Vec2(5, 5);
        this.birdLaunched = false;
        this.launchPower = 5;
        this.maxDragDistance = 4;

        // Mouse input
        this.isMouseDown = false;
        this.mousePos = planck.Vec2(0, 0);
        this.launchVector = planck.Vec2(0, 0);

        // Collision settings
        this.pigDestroyThreshold = 3.0;

        // Explosion settings
        this.explosionThreshold = 3.0;
        this.explosionDestroyRadius = 2.0;
        this.explosionOuterRadius = 4.0;
        this.explosionPower = 2.0;
    }

    async start() {
        await this.levelManager.loadLevels();
        // console.log(this.levelManager.levels);

        this.setupInput();
        this.setupCollision();
        this.initLevel();
    }

    update() {
        // existing from update if gameover
        if (this.isGameOver || this.isLevelComplete) {
            return;
        }

        this.world.step(this.timeStep, this.velocityIterations, this.positionIterations);

        this.processExplosions();
        this.removeDestroyedBoxes();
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

        level.forEach(object => {
            this.createLevelObject(object);
        });

        this.spawnBird();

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
        this.catapult = null;
        this.birdStartPos = planck.Vec2(5, 5);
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
        const birdPos = this.bird.getPosition();
        this.launchVector = planck.Vec2.sub(birdPos, this.mousePos);

        // Limit maximum dragging distance
        if (this.launchVector.length() > this.maxDragDistance) {

            this.launchVector.normalize();
            this.launchVector.mul(this.maxDragDistance);

            // Limit the visual aiming line
            this.mousePos = planck.Vec2.sub(birdPos, this.launchVector);
        }
    }

    onMouseUp() {
        if (!this.isMouseDown) {
            return;
        }

        this.isMouseDown = false;
        this.bird.setGravityScale(1);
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
        if (!impulse) return;

        const bodyA = contact.getFixtureA().getBody();
        const bodyB = contact.getFixtureB().getBody();

        const normalImpulse = impulse.normalImpulses[0];

        for (const body of [bodyA, bodyB]) {

            if (body.isPig && normalImpulse > this.pigDestroyThreshold) {
                body.isDestroyed = true;
            }

            if (body.isExplosive && normalImpulse > this.explosionThreshold) {
                body.hasExploded = true;
            }
        }
    }



    checkLevelComplete() {
        if (this.pigs.length === 0) {
            this.isLevelComplete = true;

            // setTimeout(() => {
            //     // next level
            //     if (this.levelManager.hasNextLevel()) {
            //         alert("Level Complete!");
            //         this.nextLevel();

            //     }
            //     // win
            //     else {
            //         alert(`You Win! Final Score: ${this.score}`);
            //         this.restartGame();
            //     }

            // }, 500);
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
            this.spawnBird();
        } else {

            this.gameOver();
        }
    }

    gameOver() {
        this.isGameOver = true;

        // setTimeout(() => {
        //     alert("Game Over!");

        //     // TODO: Reset the level
        // }, 500);
    }

    // create every game object 
    createLevelObject(object) {
        const { x, y, width, height, type } = object;

        switch (type) {
            case "block":
            case "column": {
                const box = this.physicsFactory.createBox(
                    x, y, width, height, true, type
                );

                this.boxes.push(box);
                break;
            }

            case "ceiling": {
                const triangle = this.physicsFactory.createTriangle(
                    x, y, width, height
                );

                this.boxes.push(triangle);
                break;
            }

            case "pig": {
                const pig = this.physicsFactory.createPig(
                    x, y, width / 2
                );

                this.pigs.push(pig);
                break;
            }

            case "explosive": {
                const explosive = this.physicsFactory.createExplosive(
                    x, y, width, height
                );

                this.boxes.push(explosive);
                break;
            }

            case "catapult": {
                this.catapult = object;
                this.birdStartPos = planck.Vec2(x, y);
                break;
            }

            default:
                console.warn("Unknown object type:", type);
                break;
        }
    }

    spawnBird() {
        this.bird = this.physicsFactory.createBird(
            this.birdStartPos,
            this.birdRadius
        );

        this.bird.setGravityScale(0);
        this.birdLaunched = false;
    }

    // Level Progression and Restart
    nextLevel() {

        // update score
        if (this.levelManager.nextLevel()) {
            this.levelStartScore = this.score;
            this.initLevel();
        }
    }

    restartLevel() {
        this.score = this.levelStartScore;
        this.initLevel();
    }

    restartGame() {
        this.score = 0;
        this.levelStartScore = 0;
        this.levelManager.reset();
        this.initLevel();
    }

    explode(explosive) {
        const explosionPos = explosive.getPosition();

        const objects = [...this.pigs, ...this.boxes];

        // handle objects that are affected by the exploded
        for (const object of objects) {

            if (object.hasExploded || object.isDestroyed) {
                continue;
            }

            const direction = planck.Vec2.sub(
                object.getPosition(),
                explosionPos
            );

            const distance = direction.length();

            // Inner radius: destroy objects
            if (distance <= this.explosionDestroyRadius) {

                if (object.isExplosive) {
                    object.hasExploded = true;
                } else {
                    object.isDestroyed = true;
                }

            }
            // Outer radius: push objects away
            else if (distance <= this.explosionOuterRadius) {

                direction.normalize();

                const strength = this.explosionPower *
                    (1 - distance / this.explosionOuterRadius);

                object.applyLinearImpulse(
                    direction.mul(strength),
                    object.getWorldCenter(),
                    true
                );
            }
        }
    }

    // handle the exploded boxes
    processExplosions() {
        let pending = this.boxes.filter(
            box => box.hasExploded
        );

        // actually destroying the inner objects
        while (pending.length > 0) {
            for (const explosive of pending) {
                explosive.isDestroyed = true;
                this.explode(explosive);
            }

            // Find newly triggered explosives
            pending = this.boxes.filter(
                box => box.hasExploded && !box.isDestroyed
            );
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

    removeDestroyedBoxes() {
        this.boxes = this.boxes.filter(box => {
            if (box.isDestroyed) {
                this.world.destroyBody(box);
                return false;
            }

            return true;
        });
    }
}