const prisma = require("../config/prisma");

// Criar chamado
const create = async (req, res) => {
  try {
    const { title, description, priority, category, assignedToId } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: "Título e descrição são obrigatórios." });
    }

    const ticket = await prisma.ticket.create({
      data: {
        title,
        description,
        priority: priority || "media",
        category: category || "geral",
        createdById: req.userId,
        assignedToId: assignedToId || null
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    return res.status(201).json({
      message: "Chamado criado com sucesso!",
      ticket
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao criar chamado." });
  }
};

// Listar todos os chamados
const findAll = async (req, res) => {
  try {
    const { status, priority, category, search } = req.query;

    const where = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } }
      ];
    }

    // Se for usuário comum, mostra só os chamados dele
    if (req.userRole !== "admin") {
      where.OR = [
        { createdById: req.userId },
        { assignedToId: req.userId }
      ];
    }

    const tickets = await prisma.ticket.findMany({
      where,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: { comments: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return res.json({
      total: tickets.length,
      tickets
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao listar chamados." });
  }
};

// Ver detalhes de um chamado
const findOne = async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.ticket.findUnique({
      where: { id: Number(id) },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: "asc" }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({ error: "Chamado não encontrado." });
    }

    return res.json({ ticket });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar chamado." });
  }
};

// Editar chamado
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, category, assignedToId } = req.body;

    // Verifica se o chamado existe
    const ticketExists = await prisma.ticket.findUnique({
      where: { id: Number(id) }
    });

    if (!ticketExists) {
      return res.status(404).json({ error: "Chamado não encontrado." });
    }

    // Só admin ou quem criou pode editar
    if (req.userRole !== "admin" && ticketExists.createdById !== req.userId) {
      return res.status(403).json({ error: "Você não tem permissão para editar este chamado." });
    }

    const data = {};
    if (title) data.title = title;
    if (description) data.description = description;
    if (status) data.status = status;
    if (priority) data.priority = priority;
    if (category) data.category = category;
    if (assignedToId !== undefined) data.assignedToId = assignedToId || null;

    const ticket = await prisma.ticket.update({
      where: { id: Number(id) },
      data,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true }
        },
        assignedTo: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    return res.json({
      message: "Chamado atualizado com sucesso!",
      ticket
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao atualizar chamado." });
  }
};

// Excluir chamado
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    const ticketExists = await prisma.ticket.findUnique({
      where: { id: Number(id) }
    });

    if (!ticketExists) {
      return res.status(404).json({ error: "Chamado não encontrado." });
    }

    // Só admin ou quem criou pode excluir
    if (req.userRole !== "admin" && ticketExists.createdById !== req.userId) {
      return res.status(403).json({ error: "Você não tem permissão para excluir este chamado." });
    }

    // Primeiro deleta os comentários do chamado
    await prisma.comment.deleteMany({
      where: { ticketId: Number(id) }
    });

    // Depois deleta o chamado
    await prisma.ticket.delete({
      where: { id: Number(id) }
    });

    return res.json({ message: "Chamado excluído com sucesso!" });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao excluir chamado." });
  }
};

module.exports = { create, findAll, findOne, update, remove };