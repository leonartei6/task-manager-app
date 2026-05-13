const prisma = require("../config/prisma");

const summary = async (req, res) => {
  try {
    // Total geral
    const totalTickets = await prisma.ticket.count();
    const totalUsers = await prisma.user.count();
    const totalComments = await prisma.comment.count();

    // Por status
    const abertos = await prisma.ticket.count({ where: { status: "aberto" } });
    const emAndamento = await prisma.ticket.count({ where: { status: "em andamento" } });
    const aguardando = await prisma.ticket.count({ where: { status: "aguardando retorno" } });
    const concluidos = await prisma.ticket.count({ where: { status: "concluido" } });
    const cancelados = await prisma.ticket.count({ where: { status: "cancelado" } });

    // Por prioridade
    const baixa = await prisma.ticket.count({ where: { priority: "baixa" } });
    const media = await prisma.ticket.count({ where: { priority: "media" } });
    const alta = await prisma.ticket.count({ where: { priority: "alta" } });
    const urgente = await prisma.ticket.count({ where: { priority: "urgente" } });

    // Por categoria
    const categorias = await prisma.ticket.groupBy({
      by: ["category"],
      _count: { id: true }
    });

    // Últimos 5 chamados
    const ultimosChamados = await prisma.ticket.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: { id: true, name: true }
        },
        assignedTo: {
          select: { id: true, name: true }
        }
      }
    });

    // Chamados do usuário logado
    const meusChamados = await prisma.ticket.count({
      where: { createdById: req.userId }
    });

    const meusAtribuidos = await prisma.ticket.count({
      where: { assignedToId: req.userId }
    });

    return res.json({
      totais: {
        chamados: totalTickets,
        usuarios: totalUsers,
        comentarios: totalComments
      },
      porStatus: {
        abertos,
        emAndamento,
        aguardando,
        concluidos,
        cancelados
      },
      porPrioridade: {
        baixa,
        media,
        alta,
        urgente
      },
      porCategoria: categorias.map((c) => ({
        categoria: c.category,
        total: c._count.id
      })),
      meus: {
        criados: meusChamados,
        atribuidos: meusAtribuidos
      },
      ultimosChamados
    });
  } catch (error) {
    return res.status(500).json({ error: "Erro ao carregar dashboard." });
  }
};

module.exports = { summary };