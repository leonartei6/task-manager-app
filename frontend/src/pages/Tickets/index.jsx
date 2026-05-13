import { useState, useEffect } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import TicketModal from "../../components/TicketModal";
import TicketDetail from "../../components/TicketDetail";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  Loader,
  Filter
} from "lucide-react";
import "./styles.css";

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");

  // Modal criar/editar
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);

  // Painel de detalhes
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  useEffect(() => {
    loadTickets();
  }, []);

  async function loadTickets() {
    try {
      setLoading(true);
      const response = await api.get("/tickets");
      setTickets(response.data.tickets);
    } catch (error) {
      toast.error("Erro ao carregar chamados.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(data) {
    try {
      await api.post("/tickets", data);
      toast.success("Chamado criado com sucesso!");
      setModalOpen(false);
      loadTickets();
    } catch (error) {
      toast.error("Erro ao criar chamado.");
    }
  }

  async function handleUpdate(data) {
    try {
      await api.put(`/tickets/${editingTicket.id}`, data);
      toast.success("Chamado atualizado!");
      setModalOpen(false);
      setEditingTicket(null);
      loadTickets();
    } catch (error) {
      toast.error("Erro ao atualizar chamado.");
    }
  }

  async function handleDelete(id) {
    if (!confirm("Tem certeza que deseja excluir este chamado?")) return;

    try {
      await api.delete(`/tickets/${id}`);
      toast.success("Chamado excluído!");
      loadTickets();
    } catch (error) {
      toast.error("Erro ao excluir chamado.");
    }
  }

  function openCreate() {
    setEditingTicket(null);
    setModalOpen(true);
  }

  function openEdit(ticket) {
    setEditingTicket(ticket);
    setModalOpen(true);
  }

  function openDetail(id) {
    setSelectedTicketId(id);
    setDetailOpen(true);
  }

  function getStatusColor(status) {
    const colors = {
      aberto: "#0984e3",
      "em andamento": "#fdcb6e",
      "aguardando retorno": "#e17055",
      concluido: "#00b894",
      cancelado: "#d63031"
    };
    return colors[status] || "#636e72";
  }

  function getStatusLabel(status) {
    const labels = {
      aberto: "Aberto",
      "em andamento": "Em andamento",
      "aguardando retorno": "Aguardando",
      concluido: "Concluído",
      cancelado: "Cancelado"
    };
    return labels[status] || status;
  }

  function getPriorityLabel(priority) {
    const labels = {
      baixa: "Baixa",
      media: "Média",
      alta: "Alta",
      urgente: "Urgente"
    };
    return labels[priority] || priority;
  }

  function getPriorityColor(priority) {
    const colors = {
      baixa: "#00b894",
      media: "#0984e3",
      alta: "#fdcb6e",
      urgente: "#d63031"
    };
    return colors[priority] || "#636e72";
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }

  // Filtros no front
  const filteredTickets = tickets.filter((ticket) => {
    const matchSearch =
      !search ||
      ticket.title.toLowerCase().includes(search.toLowerCase()) ||
      ticket.description.toLowerCase().includes(search.toLowerCase());

    const matchStatus = !filterStatus || ticket.status === filterStatus;
    const matchPriority = !filterPriority || ticket.priority === filterPriority;

    return matchSearch && matchStatus && matchPriority;
  });

  return (
    <div className="tickets-page">
      <div className="tickets-header">
        <div>
          <h1>Chamados</h1>
          <p>{filteredTickets.length} chamado(s) encontrado(s)</p>
        </div>
        <button className="btn-new" onClick={openCreate}>
          <Plus size={18} />
          Novo Chamado
        </button>
      </div>

      {/* Filtros */}
      <div className="tickets-filters">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por título ou descrição..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={16} />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">Todos os status</option>
            <option value="aberto">Aberto</option>
            <option value="em andamento">Em andamento</option>
            <option value="aguardando retorno">Aguardando retorno</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
          >
            <option value="">Todas as prioridades</option>
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
            <option value="urgente">Urgente</option>
          </select>
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="tickets-loading">
          <Loader size={32} className="spin" />
          <p>Carregando chamados...</p>
        </div>
      ) : filteredTickets.length > 0 ? (
        <div className="tickets-list">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Título</th>
                <th>Status</th>
                <th>Prioridade</th>
                <th>Categoria</th>
                <th>Criado em</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id}>
                  <td className="td-id">#{ticket.id}</td>
                  <td className="td-title">
                    <span
                      className="title-link"
                      onClick={() => openDetail(ticket.id)}
                    >
                      {ticket.title}
                    </span>
                    {ticket._count?.comments > 0 && (
                      <span className="comment-count">
                        💬 {ticket._count.comments}
                      </span>
                    )}
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{ background: getStatusColor(ticket.status) }}
                    >
                      {getStatusLabel(ticket.status)}
                    </span>
                  </td>
                  <td>
                    <span
                      className="badge-outline"
                      style={{
                        color: getPriorityColor(ticket.priority),
                        borderColor: getPriorityColor(ticket.priority)
                      }}
                    >
                      {getPriorityLabel(ticket.priority)}
                    </span>
                  </td>
                  <td className="td-category">{ticket.category}</td>
                  <td className="td-date">{formatDate(ticket.createdAt)}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="action-btn view"
                        onClick={() => openDetail(ticket.id)}
                        title="Ver detalhes"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="action-btn edit"
                        onClick={() => openEdit(ticket)}
                        title="Editar"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => handleDelete(ticket.id)}
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="tickets-empty">
          <p>Nenhum chamado encontrado.</p>
          <button className="btn-new-empty" onClick={openCreate}>
            <Plus size={18} />
            Criar primeiro chamado
          </button>
        </div>
      )}

      {/* Modal criar/editar */}
      <TicketModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTicket(null);
        }}
        onSave={editingTicket ? handleUpdate : handleCreate}
        ticket={editingTicket}
      />

      {/* Painel de detalhes */}
      <TicketDetail
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        ticketId={selectedTicketId}
        onUpdate={loadTickets}
      />
    </div>
  );
}