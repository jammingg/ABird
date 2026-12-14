// Handle Rendering of the game
class Render {

    constructor(canvas, scale) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.scale = scale;
        this.colors = {
            block: "#7e3e11",
            column: "#c48c63",
            ceiling: "#c6a7f3",
            pig: "#85ee79",
            explosive: "#ff0000",
            catapult: "#000000",
            bird: "#f44336"
        };

        
        this.catapultImage = new Image();
        this.catapultImage.src = "./assets/images/catapult.png";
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
        ctx.lineTo(this.canvas.width, this.canvas.height + 10);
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

        ctx.save();
        ctx.translate(position.x * scale, this.canvas.height - position.y * scale);
        ctx.rotate(-angle);
        ctx.beginPath();
        ctx.moveTo(vertices[0].x * scale, -vertices[0].y * scale);
        for (let i = 1; i < vertices.length; i++) {
            ctx.lineTo(vertices[i].x * scale, -vertices[i].y * scale);
        }
        ctx.closePath();
        ctx.fillStyle = this.colors[body.objectType] ?? "#795548";
        ctx.fill();
        ctx.restore();
    }

    drawPig(pig) {
        const radius = pig.getFixtureList().getShape().getRadius();

        this.drawCircle(pig, radius, this.colors.pig);
    }

    drawBird(bird) {
        const radius = bird.getFixtureList().getShape().getRadius();

        this.drawCircle(bird, radius, this.colors.bird);
    }

    // Draw Circle for bigs and bird
    drawCircle(body, radius, color) {
        const position = body.getPosition();
        const ctx = this.ctx;
        const scale = this.scale;

        ctx.beginPath();

        ctx.arc(position.x * scale, this.canvas.height - position.y * scale, radius * scale, 0, 2 * Math.PI);

        ctx.fillStyle = color;
        ctx.fill();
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
        if (!this.catapultImage.complete || !this.catapultImage.naturalWidth) {
            return;
        }
        const ctx = this.ctx;
        const scale = this.scale;

        const width = catapult.width * scale * this.catapultScale;
        const height = catapult.height * scale * this.catapultScale;

        const x = catapult.x * scale - width / 2 + this.catapultOffsetX;
        const y = this.canvas.height - height + this.catapultOffsetY;

        ctx.drawImage(this.catapultImage, x, y, width, height);
    }
    // TODO: Add UI! Simple stuff, birds left, score, level number...
}