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

async function getGameById(id) {
    const game = await prisma.games.findFirst({
        where: {
            game_id: id,
        },
    });
    return game;
}

module.exports = { getAllGames, getGameById };
