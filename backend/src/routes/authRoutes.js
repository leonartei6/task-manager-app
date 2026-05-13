const express = require("express");
const { register, login, me } = require("../controllers/authController");
const authMiddleware = require("../middlewares/auth");

const authRoutes = express.Router();

authRoutes.post("/register", register);
authRoutes.post("/login", login);
authRoutes.get("/me", authMiddleware, me);

module.exports = authRoutes;