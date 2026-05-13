const express = require("express");
const { create, findAll, remove } = require("../controllers/commentController");
const authMiddleware = require("../middlewares/auth");

const commentRoutes = express.Router();

commentRoutes.use(authMiddleware);

commentRoutes.post("/tickets/:id/comments", create);
commentRoutes.get("/tickets/:id/comments", findAll);
commentRoutes.delete("/comments/:id", remove);

module.exports = commentRoutes;