// Handle Rendering of the game
class Render { 

    constructor(canvas, scale) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.scale = scale;

        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
    }

    // resizing window
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight - document.querySelector("header").offsetHeight - document.querySelector("footer").offsetHeight;
    }

    // Render everything
    draw(game) {
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawGround();

        game.boxes.forEach(box => this.drawBox(box));

        game.pigs.forEach(pig => this.drawPig(pig));

        if (game.bird) {
            this.drawBird(game.bird, game.birdRadius);
        }

        if (game.isMouseDown && game.bird) {
            this.drawAimLine(game.bird, game.mousePos);
        }
    }

    // Draw the ground
    drawGround() {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height);
        ctx.lineTo(canvas.width, canvas.height + 10);
        ctx.strokeStyle = '#004d40';
        ctx.lineWidth = 10;
        ctx.stroke();
    }

    // Draw a box
    drawBox(box) {
        const position = box.getPosition();
        const angle = box.getAngle();
        const shape = box.getFixtureList().getShape();
        const vertices = shape.m_vertices;

        const ctx = this.ctx;
        const scale = this.scale;

        ctx.save();
        ctx.translate(position.x * scale, canvas.height - position.y * scale);
        ctx.rotate(-angle);
        ctx.beginPath();
        ctx.moveTo(vertices[0].x * scale, -vertices[0].y * scale);
        for (let i = 1; i < vertices.length; i++) {
            ctx.lineTo(vertices[i].x * scale, -vertices[i].y * scale);
        }
        ctx.closePath();
        ctx.fillStyle = "#795548";
        ctx.fill();
        ctx.restore();
    }

    drawPig(pig) {
        this.drawCircle(pig, 0.3, "#8bc34a");
    }

    drawBird(bird, radius) {
        this.drawCircle(bird, radius, "#f44336");
    }

    // Draw Circle for bigs and bird
    drawCircle(body, radius, color) {
        const position = body.getPosition();
        const ctx = this.ctx;
        const scale = this.scale;

        ctx.beginPath();

        ctx.arc(position.x * scale, canvas.height - position.y * scale, radius * scale, 0, 2 * Math.PI);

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

    // TODO: Add UI! Simple stuff, birds left, score, level number...
}