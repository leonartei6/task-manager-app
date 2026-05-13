const express = require("express");
const { create, findAll, findOne, update, remove } = require("../controllers/ticketController");
const authMiddleware = require("../middlewares/auth");

const ticketRoutes = express.Router();

// Todas as rotas de tickets exigem autenticação
ticketRoutes.use(authMiddleware);

ticketRoutes.post("/", create);
ticketRoutes.get("/", findAll);
ticketRoutes.get("/:id", findOne);
ticketRoutes.put("/:id", update);
ticketRoutes.delete("/:id", remove);

module.exports = ticketRoutes;