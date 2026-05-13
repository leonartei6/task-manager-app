import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  Ticket,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  MessageSquare,
  ArrowRight,
  Loader
} from "lucide-react";
import "./styles.css";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const response = await api.get("/dashboard/summary");
      setData(response.data);
    } catch (error) {
      console.error("Erro ao carregar dashboard:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Loader size={32} className="spin" />
        <p>Carregando dashboard...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="dashboard-loading">
        <p>Erro ao carregar dados.</p>
      </div>
    );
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

  function getPriorityLabel(priority) {
    const labels = {
      baixa: "Baixa",
      media: "Média",
      alta: "Alta",
      urgente: "Urgente"
    };
    return labels[priority] || priority;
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

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Bem-vindo de volta, {user?.name}! 👋</p>
        </div>
      </div>

      {/* Cards principais */}
      <div className="dashboard-cards">
        <div className="card card-total">
          <div className="card-icon">
            <Ticket size={24} />
          </div>
          <div className="card-info">
            <span className="card-label">Total de Chamados</span>
            <strong className="card-value">{data.totais.chamados}</strong>
          </div>
        </div>

        <div className="card card-open">
          <div className="card-icon">
            <Clock size={24} />
          </div>
          <div className="card-info">
            <span className="card-label">Abertos</span>
            <strong className="card-value">{data.porStatus.abertos}</strong>
          </div>
        </div>

        <div className="card card-progress">
          <div className="card-icon">
            <AlertTriangle size={24} />
          </div>
          <div className="card-info">
            <span className="card-label">Em Andamento</span>
            <strong className="card-value">{data.porStatus.emAndamento}</strong>
          </div>
        </div>

        <div className="card card-done">
          <div className="card-icon">
            <CheckCircle size={24} />
          </div>
          <div className="card-info">
            <span className="card-label">Concluídos</span>
            <strong className="card-value">{data.porStatus.concluidos}</strong>
          </div>
        </div>

        <div className="card card-users">
          <div className="card-icon">
            <Users size={24} />
          </div>
          <div className="card-info">
            <span className="card-label">Usuários</span>
            <strong className="card-value">{data.totais.usuarios}</strong>
          </div>
        </div>

        <div className="card card-comments">
          <div className="card-icon">
            <MessageSquare size={24} />
          </div>
          <div className="card-info">
            <span className="card-label">Comentários</span>
            <strong className="card-value">{data.totais.comentarios}</strong>
          </div>
        </div>
      </div>

      {/* Seção de resumos */}
      <div className="dashboard-grid">
        {/* Por prioridade */}
        <div className="dashboard-section">
          <h2>Por Prioridade</h2>
          <div className="priority-list">
            <div className="priority-item">
              <span className="priority-dot" style={{ background: "#00b894" }}></span>
              <span className="priority-label">Baixa</span>
              <strong>{data.porPrioridade.baixa}</strong>
            </div>
            <div className="priority-item">
              <span className="priority-dot" style={{ background: "#0984e3" }}></span>
              <span className="priority-label">Média</span>
              <strong>{data.porPrioridade.media}</strong>
            </div>
            <div className="priority-item">
              <span className="priority-dot" style={{ background: "#fdcb6e" }}></span>
              <span className="priority-label">Alta</span>
              <strong>{data.porPrioridade.alta}</strong>
            </div>
            <div className="priority-item">
              <span className="priority-dot" style={{ background: "#d63031" }}></span>
              <span className="priority-label">Urgente</span>
              <strong>{data.porPrioridade.urgente}</strong>
            </div>
          </div>
        </div>

        {/* Meus chamados */}
        <div className="dashboard-section">
          <h2>Meus Chamados</h2>
          <div className="my-tickets">
            <div className="my-ticket-item">
              <span>Criados por mim</span>
              <strong>{data.meus.criados}</strong>
            </div>
            <div className="my-ticket-item">
              <span>Atribuídos a mim</span>
              <strong>{data.meus.atribuidos}</strong>
            </div>
          </div>
        </div>

        {/* Por categoria */}
        <div className="dashboard-section">
          <h2>Por Categoria</h2>
          <div className="category-list">
            {data.porCategoria.length > 0 ? (
              data.porCategoria.map((cat) => (
                <div key={cat.categoria} className="category-item">
                  <span>{cat.categoria}</span>
                  <strong>{cat.total}</strong>
                </div>
              ))
            ) : (
              <p className="empty-text">Nenhuma categoria ainda.</p>
            )}
          </div>
        </div>
      </div>

      {/* Últimos chamados */}
      <div className="dashboard-section full-width">
        <div className="section-header">
          <h2>Últimos Chamados</h2>
          <Link to="/tickets" className="section-link">
            Ver todos <ArrowRight size={16} />
          </Link>
        </div>

        {data.ultimosChamados.length > 0 ? (
          <div className="tickets-table">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Título</th>
                  <th>Status</th>
                  <th>Prioridade</th>
                  <th>Criado por</th>
                </tr>
              </thead>
              <tbody>
                {data.ultimosChamados.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>#{ticket.id}</td>
                    <td>{ticket.title}</td>
                    <td>
                      <span
                        className="badge"
                        style={{ background: getStatusColor(ticket.status) }}
                      >
                        {getStatusLabel(ticket.status)}
                      </span>
                    </td>
                    <td>{getPriorityLabel(ticket.priority)}</td>
                    <td>{ticket.createdBy?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty-text">Nenhum chamado criado ainda.</p>
        )}
      </div>
    </div>
  );
}