import { useState, useEffect } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import {
  X,
  Send,
  Trash2,
  Clock,
  User,
  Tag,
  AlertTriangle,
  MessageSquare
} from "lucide-react";
import "./styles.css";

export default function TicketDetail({ isOpen, onClose, ticketId, onUpdate }) {
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (isOpen && ticketId) {
      loadTicket();
      loadComments();
    }
  }, [isOpen, ticketId]);

  async function loadTicket() {
    try {
      setLoading(true);
      const response = await api.get(`/tickets/${ticketId}`);
      setTicket(response.data.ticket);
    } catch (error) {
      toast.error("Erro ao carregar chamado.");
    } finally {
      setLoading(false);
    }
  }

  async function loadComments() {
    try {
      const response = await api.get(`/tickets/${ticketId}/comments`);
      setComments(response.data.comments);
    } catch (error) {
      console.error("Erro ao carregar comentários:", error);
    }
  }

  async function handleSendComment(e) {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSending(true);
    try {
      await api.post(`/tickets/${ticketId}/comments`, {
        content: newComment
      });
      setNewComment("");
      loadComments();
      toast.success("Comentário adicionado!");
    } catch (error) {
      toast.error("Erro ao adicionar comentário.");
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteComment(commentId) {
    if (!confirm("Tem certeza que deseja excluir este comentário?")) return;

    try {
      await api.delete(`/comments/${commentId}`);
      loadComments();
      toast.success("Comentário excluído!");
    } catch (error) {
      toast.error("Erro ao excluir comentário.");
    }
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

  function getPriorityColor(priority) {
    const colors = {
      baixa: "#00b894",
      media: "#0984e3",
      alta: "#fdcb6e",
      urgente: "#d63031"
    };
    return colors[priority] || "#636e72";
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

  function formatDate(date) {
    return new Date(date).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  if (!isOpen) return null;

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-panel" onClick={(e) => e.stopPropagation()}>
        <div className="detail-header">
          <h2>Chamado #{ticketId}</h2>
          <button className="detail-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="detail-loading">Carregando...</div>
        ) : ticket ? (
          <>
            <div className="detail-body">
              <h3 className="detail-title">{ticket.title}</h3>

              <div className="detail-badges">
                <span
                  className="detail-badge"
                  style={{ background: getStatusColor(ticket.status) }}
                >
                  {getStatusLabel(ticket.status)}
                </span>
                <span
                  className="detail-badge"
                  style={{ background: getPriorityColor(ticket.priority) }}
                >
                  {getPriorityLabel(ticket.priority)}
                </span>
                <span className="detail-badge" style={{ background: "#636e72" }}>
                  {ticket.category}
                </span>
              </div>

              <div className="detail-description">
                <p>{ticket.description}</p>
              </div>

              <div className="detail-info">
                <div className="detail-info-item">
                  <User size={14} />
                  <span>Criado por: <strong>{ticket.createdBy?.name}</strong></span>
                </div>
                <div className="detail-info-item">
                  <Tag size={14} />
                  <span>
                    Responsável:{" "}
                    <strong>{ticket.assignedTo?.name || "Não atribuído"}</strong>
                  </span>
                </div>
                <div className="detail-info-item">
                  <Clock size={14} />
                  <span>Criado em: <strong>{formatDate(ticket.createdAt)}</strong></span>
                </div>
                <div className="detail-info-item">
                  <Clock size={14} />
                  <span>Atualizado: <strong>{formatDate(ticket.updatedAt)}</strong></span>
                </div>
              </div>
            </div>

            {/* Comentários */}
            <div className="detail-comments">
              <div className="comments-header">
                <MessageSquare size={18} />
                <h3>Comentários ({comments.length})</h3>
              </div>

              <div className="comments-list">
                {comments.length > 0 ? (
                  comments.map((comment) => (
                    <div key={comment.id} className="comment-item">
                      <div className="comment-top">
                        <div className="comment-user">
                          <div className="comment-avatar">
                            {comment.user?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{comment.user?.name}</strong>
                            <span>{formatDate(comment.createdAt)}</span>
                          </div>
                        </div>
                        <button
                          className="comment-delete"
                          onClick={() => handleDeleteComment(comment.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <p className="comment-content">{comment.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="no-comments">Nenhum comentário ainda.</p>
                )}
              </div>

              <form className="comment-form" onSubmit={handleSendComment}>
                <input
                  type="text"
                  placeholder="Escreva um comentário..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  required
                />
                <button type="submit" disabled={sending}>
                  <Send size={18} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="detail-loading">Chamado não encontrado.</div>
        )}
      </div>
    </div>
  );
}