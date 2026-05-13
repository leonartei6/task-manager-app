const express = require("express");
const { findAll, findOne, update, remove } = require("../controllers/userController");
const authMiddleware = require("../middlewares/auth");

const userRoutes = express.Router();

userRoutes.use(authMiddleware);

userRoutes.get("/", findAll);
userRoutes.get("/:id", findOne);
userRoutes.put("/:id", update);
userRoutes.delete("/:id", remove);

module.exports = userRoutes;