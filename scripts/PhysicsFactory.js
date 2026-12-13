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

    // TODO: Functions to create the other shapes!

    // create box
    createBox(x, y, width, height, dynamic) {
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
        return body;
    }

    // create pig
    createPig(x, y) {
        const pigRadius = 0.3;
        const pig = this.world.createDynamicBody(planck.Vec2(x, y));
        pig.createFixture(planck.Circle(pigRadius), {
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

}

