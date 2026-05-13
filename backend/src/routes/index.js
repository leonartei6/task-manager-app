const express = require("express");
const prisma = require("../config/prisma");
const authRoutes = require("./authRoutes");
const ticketRoutes = require("./ticketRoutes");
const commentRoutes = require("./commentRoutes");
const dashboardRoutes = require("./dashboardRoutes");
const userRoutes = require("./userRoutes");

const routes = express.Router();

routes.get("/", (req, res) => {
  return res.json({
    message: "API TaskFlow rodando com sucesso!",
    status: "online"
  });
});

routes.get("/health", async (req, res) => {
  try {
    const userCount = await prisma.user.count();
    const ticketCount = await prisma.ticket.count();
    const commentCount = await prisma.comment.count();
    return res.json({
      status: "ok",
      service: "TaskFlow API",
      database: "conectado",
      usuarios: userCount,
      chamados: ticketCount,
      comentarios: commentCount,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({
      status: "erro",
      database: "desconectado",
      error: error.message
    });
  }
});

routes.use("/auth", authRoutes);
routes.use("/tickets", ticketRoutes);
routes.use(commentRoutes);
routes.use("/dashboard", dashboardRoutes);
routes.use("/users", userRoutes);

module.exports = routes;