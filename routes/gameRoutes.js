const express = require("express");
//this will not be our main app. it will just be used for routes. so we need a router.
const router = express.Router();
//import our gameController
const gameController = require("../controllers/gameController");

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
router.get("/", gameController.getAllGames); //pass the request to our controller

/**
 * @swagger
 * /games/{id}:
 *   get:
 *     tags:
 *       - Games
 *     summary: retrieves the game with the given id
 *     parameters:
 *         - in: path
 *           name: id
 *     responses:
 *       200:
 *         description: the game with the given id
 */
router.get("/:id", gameController.getGameById);

module.exports = router;
