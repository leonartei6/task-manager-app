const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");

// Listar todos os usuários
const findAll = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            tickets: true,
            assignedTickets: true,
            comments: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return res.json({
      total: users.length,
      users
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao listar usuários." });
  }
};

// Ver detalhes de um usuário
const findOne = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            tickets: true,
            assignedTickets: true,
            comments: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar usuário." });
  }
};

// Atualizar usuário (admin pode mudar role, usuário pode mudar seus dados)
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    const userExists = await prisma.user.findUnique({
      where: { id: Number(id) }
    });

    if (!userExists) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    // Só admin pode alterar outros usuários ou mudar role
    if (req.userRole !== "admin" && req.userId !== Number(id)) {
      return res.status(403).json({ error: "Você não tem permissão." });
    }

    const data = {};
    if (name) data.name = name;
    if (email) {
      // Verifica se email já existe em outro usuário
      const emailExists = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id: Number(id) }
        }
      });
      if (emailExists) {
        return res.status(400).json({ error: "Este email já está em uso." });
      }
      data.email = email;
    }
    if (password) {
      data.password = await bcrypt.hash(password, 10);
    }
    if (role && req.userRole === "admin") {
      data.role = role;
    }

    const user = await prisma.user.update({
      where: { id: Number(id) },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return res.json({
      message: "Usuário atualizado com sucesso!",
      user
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao atualizar usuário." });
  }
};

// Excluir usuário (só admin)
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.userRole !== "admin") {
      return res.status(403).json({ error: "Apenas administradores podem excluir usuários." });
    }

    // Não pode excluir a si mesmo
    if (req.userId === Number(id)) {
      return res.status(400).json({ error: "Você não pode excluir sua própria conta." });
    }

    const userExists = await prisma.user.findUnique({
      where: { id: Number(id) }
    });

    if (!userExists) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }

    // Deleta comentários do usuário
    await prisma.comment.deleteMany({
      where: { userId: Number(id) }
    });

    // Remove atribuições de tickets
    await prisma.ticket.updateMany({
      where: { assignedToId: Number(id) },
      data: { assignedToId: null }
    });

    // Deleta comentários dos tickets criados pelo usuário
    const userTickets = await prisma.ticket.findMany({
      where: { createdById: Number(id) },
      select: { id: true }
    });

    for (const ticket of userTickets) {
      await prisma.comment.deleteMany({
        where: { ticketId: ticket.id }
      });
    }

    // Deleta tickets do usuário
    await prisma.ticket.deleteMany({
      where: { createdById: Number(id) }
    });

    // Deleta o usuário
    await prisma.user.delete({
      where: { id: Number(id) }
    });

    return res.json({ message: "Usuário excluído com sucesso!" });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao excluir usuário." });
  }
};

module.exports = { findAll, findOne, update, remove };