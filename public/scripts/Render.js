// Handle Rendering of the game
class Render {

    constructor(canvas, scale) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.scale = scale;
        this.columnHeightScale = 1.6;
        this.columnWeightScale = 6;
        this.ceilingHeightScale = 1.1;
        this.ceilingWeightScale = 1.2;
        this.explosiveHeightScale = 1.6;
        this.explosiveWeightScale = 1.3;
        this.pigScale = 2.4;
        this.birdScale = 2.6;

        // Turn this true to see the hit box
        this.showHitbox = false;
        this.colors = {
            block: "#7e3e11",
            column: "#c48c63",
            ceiling: "#c6a7f3",
            pig: "#85ee79",
            explosive: "#ff0000",
            catapult: "#000000",
            bird: "#f44336"
        };


        // this.catapultImage = new Image();
        // this.catapultImage.src = "./assets/images/catapult.png";
        this.images = {};
        const imageNames = [
            "background",
            "bird",
            "pig",
            "block",
            "column",
            "ceiling",
            "explosive",
            "catapult"
        ];

        for (const name of imageNames) {
            const image = new Image();
            image.src = `./assets/images/${name}.png`;
            this.images[name] = image;
        }

        this.catapultScale = 3;
        this.catapultOffsetY = 70;
        this.catapultOffsetX = 7;

        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
    }

    // resizing window
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight - document.querySelector("header").offsetHeight - document.querySelector("footer").offsetHeight;
        this.ctx.imageSmoothingEnabled = false;
    }

    // Render everything
    draw(game) {

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawBackground();
        this.drawGround();


        game.boxes.forEach(box => this.drawPolygon(box));

        game.pigs.forEach(pig => this.drawPig(pig));

        if (game.bird) {
            this.drawBird(game.bird);
        }

        if (game.catapult) {
            this.drawCatapult(game.catapult);
        }

        if (game.isMouseDown && game.bird) {
            this.drawAimLine(game.bird, game.mousePos);
        }
    }

    // Draw the ground
    drawGround() {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(0, this.canvas.height);
        ctx.lineTo(this.canvas.width, this.canvas.height);
        ctx.strokeStyle = '#004d40';
        ctx.lineWidth = 10;
        ctx.stroke();
    }


    drawPolygon(body) {
        const position = body.getPosition();
        const angle = body.getAngle();
        const shape = body.getFixtureList().getShape();
        const vertices = shape.m_vertices;

        const ctx = this.ctx;
        const scale = this.scale;

        const image = this.images[body.objectType];

        ctx.save();
        ctx.translate(position.x * scale, this.canvas.height - position.y * scale);
        ctx.rotate(-angle);
        if (this.isImageLoaded(image)) {

            const xValues = vertices.map(v => v.x);
            const yValues = vertices.map(v => v.y);

            let width = (Math.max(...xValues) - Math.min(...xValues)) * scale;
            let height = (Math.max(...yValues) - Math.min(...yValues)) * scale;

            if (body.objectType === "column") {
                width *= (this.columnWeightScale);
                height *= (this.columnHeightScale);
            }
            if (body.objectType === "ceiling") {
                width *= (this.ceilingWeightScale);
                height *= (this.ceilingHeightScale);
            }
            if (body.objectType === "explosive") {
                width *= (this.explosiveWeightScale);
                height *= (this.explosiveHeightScale);
            }
            // debug use, show the hit box. try to match the image with the hit box.
            if (this.showHitbox) {
                ctx.beginPath();

                ctx.moveTo(
                    vertices[0].x * scale,
                    -vertices[0].y * scale
                );

                for (let i = 1; i < vertices.length; i++) {
                    ctx.lineTo(
                        vertices[i].x * scale,
                        -vertices[i].y * scale
                    );
                }

                ctx.closePath();

                ctx.strokeStyle = "red";
                ctx.lineWidth = 2;
                ctx.stroke();
            }

            ctx.drawImage(
                image,
                -width / 2,
                -height / 2,
                width,
                height
            );

        } else {
            // Fallback
            ctx.beginPath();

            ctx.moveTo(vertices[0].x * scale, -vertices[0].y * scale);

            for (let i = 1; i < vertices.length; i++) {
                ctx.lineTo(vertices[i].x * scale, -vertices[i].y * scale);
            }

            ctx.closePath();
            ctx.fillStyle = this.colors[body.objectType];
            ctx.fill();
        }

        ctx.restore();
    }

    drawPig(pig) {
        // const radius = pig.getFixtureList().getShape().getRadius();
        // this.drawCircle(pig, radius, this.colors.pig);

        this.drawCircle(pig, "pig");
    }

    drawBird(bird) {
        // const radius = bird.getFixtureList().getShape().getRadius();
        // this.drawCircle(bird, radius, this.colors.bird);

        this.drawCircle(bird, "bird");
    }

    // Draw Circle for bigs and bird
    drawCircle(body, type) {
        const position = body.getPosition();
        const ctx = this.ctx;
        const scale = this.scale;

        const angle = body.getAngle();
        const radius = body.getFixtureList().getShape().getRadius() * scale;

        const image = this.images[type];

        ctx.save();
        ctx.translate(
            position.x * scale,
            this.canvas.height - position.y * scale
        );

        ctx.rotate(-angle);

        // -radius or both coordinates to center it on the physics body
        if (this.isImageLoaded(image)) {
            let imageRadius = radius;

            if (type === "pig") {
                imageRadius *= this.pigScale;
            } else if (type === "bird") {
                imageRadius *= this.birdScale;
            }

            ctx.drawImage(
                image,
                -imageRadius,
                -imageRadius,
                imageRadius * 2,
                imageRadius * 2
            );
        } else {
            // Fallback
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, 2 * Math.PI);
            ctx.fillStyle = this.colors[type];
            ctx.fill();
        }

        // Debug hitbox
        if (this.showHitbox) {
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, 2 * Math.PI);

            ctx.strokeStyle = "red";
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.restore();

    }


    drawAimLine(bird, mousePos) {
        const birdPos = bird.getPosition();
        const ctx = this.ctx;
        const scale = this.scale;

        ctx.beginPath();

        ctx.moveTo(birdPos.x * scale, this.canvas.height - birdPos.y * scale);
        ctx.lineTo(mousePos.x * scale, this.canvas.height - mousePos.y * scale);

        ctx.strokeStyle = "#9e9e9e";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    drawCatapult(catapult) {
        const image = this.images.catapult;

        if (!this.isImageLoaded(image)) {
            return;
        }
        const ctx = this.ctx;
        const scale = this.scale;

        const width = catapult.width * scale * this.catapultScale;
        const height = catapult.height * scale * this.catapultScale;

        const x = catapult.x * scale - width / 2 + this.catapultOffsetX;
        const y = this.canvas.height - height + this.catapultOffsetY;

        ctx.drawImage(image, x, y, width, height);
    }

    isImageLoaded(image) {
        return image && image.complete && image.naturalWidth > 0;
    }

    drawBackground() {
        const image = this.images.background;

        if (!this.isImageLoaded(image)) {
            return;
        }

        this.ctx.drawImage(
            image,
            0,
            0,
            this.canvas.width,
            this.canvas.height
        );
    }

}