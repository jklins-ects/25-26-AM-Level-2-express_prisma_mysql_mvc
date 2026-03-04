const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger/swaggerConfig");
const app = express();

const gameRoutes = require("./routes/gameRoutes");

//tell express about our game routes, have it use /games:
app.use("/games", gameRoutes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server API running on http://localhost:${PORT}/`);
    console.log(`Swagger docs available at http://localhost:${PORT}/docs`);
});
