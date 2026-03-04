MVC - Model View Controller - architecture pattern

- Model: represents the data and business logic
- View: responsible for formatting output - in this case, it will just be returning our json data (we're making a rest api) (routes)
- Controller: handles the logic of processing requests and orchestrating data flow

Connect to Prisma: Prisma is library you can use to get up and running with querying a database quickly.
It uses ORM - Object Relational Mapping - so instead of writing raw SQL, you can interact with the db like an object

intialize a node project
`npm init -y`

install Prisma:
`npm install prisma@6 @prisma/client@6` the @6 means we are using v6 - there's a v7, but there's some hiccups in connecting with mysql right now.

then initialize prisma in the project:
`npx prisma init` (npx (Node Package eXecute) is a command-line tool bundled with npm (version 5.2.0+) that allows developers to run, test, and execute Node.js packages without installing them permanently. )
you should now have a prisma folder

in `prisma/schema.prisma` change datasource db, generator client to use mysql and js

```
generator client {
 provider = "prisma-client-js"
 output   = "../generated/prisma"
}

datasource db {
 provider = "mysql"
 url      = env("DATABASE_URL")
}
```

in `.env` change the connection string to use your db connection. Eg.  
`DATABASE_URL="mysql://root:password@localhost:3306/igdb"`

have prisma "introspect" you database - this connects to the database and pull the schema to understand tables and relationships.  
`npx prisma db pull`

generate the prisma client - this will be the code that allows us to interact with db as objects
`npx prisma generate`

in our config, create a db.js file that exports the prisma client for our models to use:

```
const { PrismaClient } = require("../generated/prisma/client");
const prisma = new PrismaClient();

module.exports = prisma;
```

created game model in models/game.js

```
//this file will be a module responsible for interacting with our games table.
const prisma = require("../config/db"); //pull in the prisma client

async function getAllGames(start = 0, limit = 50, where = {}) {
    //have prisma query our games table:
    const games = await prisma.games.findMany({
        where,
        skip: start,
        take: Math.min(limit, 200), //we do not want more than 200 records.
    });
    return games;
}

module.exports = {getAllGames};
```

Create a controller class (gameController.js)

```
/*
Controllers handle the business logic for each. Business logic refers to the operations
and decisions applied to the data, such as retrieving records, validating inputs, and
enforcing rules before sending responses to the client.
In this case, it manages how game data is fetched, processed, or modified based on requests. endpoint.
*/

//import our model:
const Game = require("../models/game");

async function getAllGames(req, res) {
    try {
        const { start, limit, name, category, summary, id } = req.query;
        const where = {}; //this is an object we will build to add criteria to our record selection.
        if (name) {
            where.name = {
                contains: name,
            };
        }
        if (category) {
            where.category = parseInt(category);
        }
        if (summary) {
            where.summary = {
                contains: summary,
            };
        }
        if (id) {
            where.id = parseInt(id);
        }
        const games = await Game.getAllGames(start, limit, where);
        res.status(200).json(games);
    } catch (err) {
        res.status(500).json({
            error: "failed to fetch games",
            msg: error.message,
        });
    }
}

module.exports = { getAllGames };

```

At this point, we are ready to create a view (route), so let's install express.
`npm install express`
Create the game route:

`routes/gameRoutes.js`

```
const express = require("express");
//this will not be our main app. it will just be used for routes. so we need a router.
const router = express.Router();
//import our gameController
const gameController = require("../controllers/gameController");

router.get("/", gameController.getAllGames); //pass the request to our controller

module.exports = router;
```

Bring it all together in app.js

```
const express = require("express");
const app = express();

const gameRoutes = require("./routes/gameRoutes");

//tell express about our game routes, have it use /games:
app.use("/games", gameRoutes);

app.listen(3000, () => {
    console.log(`server is listening on port 3000`);
});

```

Install swagger and swagger-ui-express for api documentation
`npm install swagger-jsdoc swagger-ui-express`

Add a swagger folder to your project

Add a `swaggerConfig.js` file and paste in the following:

```
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Node.js REST API with Swagger and MySQL",
            version: "1.0.0",
        },
    },
    apis: ["./routes/*.js"], // Points to API route files
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
```

add swagger comments above your routes in gameRoute.js (note comments are in YAML - it's picky indentation )

```
/**
 * @swagger
 * /games:
 *
 *   get:
 *     tags:
 *       - Games
 *     summary: Get all games - default limit of 200
 *     parameters:
 *         - in: query
 *           name: start
 *         - in: query
 *           name: limit
 *         - in: query
 *           name: name
 *         - in: query
 *           name: game_id
 *         - in: query
 *           name: summary
 *         - in: query
 *           name: category
 *     responses:
 *       200:
 *         description: A list of games that matches given criteria
 */
```

Update app.js to use swagger and provide a route to find api docs:

```
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swaggerConfig');

//other code until after app is declared

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//update your listener for a convenient link:
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server API running on http://localhost:${PORT}/`);
    console.log(`Swagger docs available at http://localhost:${PORT}/docs`);
});

```
