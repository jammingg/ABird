// Encapsulate the creation of physics bodies. 
// Other classes can request a physics object from this class.
class PhysicsFactory {
    constructor(world) {
        this.world = world;
    }

    
    // create ground of the game
    createGround() {
        const ground = this.world.createBody();

        ground.createFixture(planck.Edge(planck.Vec2(-50, 0), planck.Vec2(50, 0)), {
            friction: 0.6
        });

        return ground;
    }

    // create box
    createBox(x, y, width, height, dynamic, type = "block") {
        const bodyDef = { 
            position: planck.Vec2(x, y) 
        };
        if (dynamic) {
            bodyDef.type = "dynamic";
        }
        const body = this.world.createBody(bodyDef);
        body.createFixture(planck.Box(width / 2, height / 2), {
            density: 1.0,
            friction: 0.5,
            restitution: 0.1
        });
        body.objectType = type; 
        return body;
    }

    // create pig
    createPig(x, y, radius) {

        const pig = this.world.createDynamicBody(planck.Vec2(x, y));
        pig.createFixture(planck.Circle(radius), {
            density: 0.5,
            friction: 0.5,
            restitution: 0.3,
            userData: 'pig'
        });
        pig.isPig = true;
        return pig;
    }

    // create bird
    createBird(birdStartPos, birdRadius) {
        const bird = this.world.createDynamicBody(birdStartPos);
        bird.createFixture(planck.Circle(birdRadius), {
            density: 1.5,
            friction: 0.5,
            restitution: 0.5
        })

        return bird;
    }

    // create Triangle for ceiling
    createTriangle(x, y, width, height) {
        const body = this.world.createDynamicBody(
            planck.Vec2(x, y)
        );

        const halfWidth = width / 2;
        const halfHeight = height / 2;

        const vertices = [
            planck.Vec2(-halfWidth, -halfHeight),
            planck.Vec2(halfWidth, -halfHeight),
            planck.Vec2(0, halfHeight)
        ];

        body.createFixture(planck.Polygon(vertices), {
            density: 1.0,
            friction: 0.5,
            restitution: 0.1
        });

        body.objectType = "ceiling";

        return body;
    }

    createExplosive(x, y, width, height) {
        const explosive = this.createBox(
            x,
            y,
            width,
            height,
            true,
            "explosive"
        );

        explosive.isExplosive = true;
        explosive.hasExploded = false;

        return explosive;
    }

}

