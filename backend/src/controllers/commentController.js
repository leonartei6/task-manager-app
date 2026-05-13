const prisma = require("../config/prisma");

// Adicionar comentário
const create = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ error: "O conteúdo do comentário é obrigatório." });
    }

    // Verifica se o chamado existe
    const ticketExists = await prisma.ticket.findUnique({
      where: { id: Number(id) }
    });

    if (!ticketExists) {
      return res.status(404).json({ error: "Chamado não encontrado." });
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        ticketId: Number(id),
        userId: req.userId
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    return res.status(201).json({
      message: "Comentário adicionado com sucesso!",
      comment
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao adicionar comentário." });
  }
};

// Listar comentários de um chamado
const findAll = async (req, res) => {
  try {
    const { id } = req.params;

    const ticketExists = await prisma.ticket.findUnique({
      where: { id: Number(id) }
    });

    if (!ticketExists) {
      return res.status(404).json({ error: "Chamado não encontrado." });
    }

    const comments = await prisma.comment.findMany({
      where: { ticketId: Number(id) },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        }
      },
      orderBy: { createdAt: "asc" }
    });

    return res.json({
      total: comments.length,
      comments
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao listar comentários." });
  }
};

// Excluir comentário
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const comment = await prisma.comment.findUnique({
      where: { id: Number(id) }
    });

    if (!comment) {
      return res.status(404).json({ error: "Comentário não encontrado." });
    }

    // Só admin ou quem criou pode excluir
    if (req.userRole !== "admin" && comment.userId !== req.userId) {
      return res.status(403).json({ error: "Você não tem permissão para excluir este comentário." });
    }

    await prisma.comment.delete({
      where: { id: Number(id) }
    });

    return res.json({ message: "Comentário excluído com sucesso!" });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao excluir comentário." });
  }
};

module.exports = { create, findAll, remove };