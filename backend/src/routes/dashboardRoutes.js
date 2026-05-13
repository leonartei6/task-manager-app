const express = require("express");
const { summary } = require("../controllers/dashboardController");
const authMiddleware = require("../middlewares/auth");

const dashboardRoutes = express.Router();

dashboardRoutes.use(authMiddleware);

dashboardRoutes.get("/summary", summary);

module.exports = dashboardRoutes;