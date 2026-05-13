import { useState, useEffect } from "react";
import api from "../../services/api";
import toast from "react-hot-toast";
import { useAuth } from "../../contexts/AuthContext";
import {
  Users as UsersIcon,
  Shield,
  ShieldCheck,
  Trash2,
  Loader,
  Ticket,
  MessageSquare
} from "lucide-react";
import "./styles.css";

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      setLoading(true);
      const response = await api.get("/users");
      setUsers(response.data.users);
    } catch (error) {
      toast.error("Erro ao carregar usuários.");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleRole(userId, currentRole) {
    const newRole = currentRole === "admin" ? "user" : "admin";
    const label = newRole === "admin" ? "administrador" : "usuário";

    if (!confirm(`Deseja alterar o perfil para ${label}?`)) return;

    try {
      await api.put(`/users/${userId}`, { role: newRole });
      toast.success(`Perfil alterado para ${label}!`);
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao alterar perfil.");
    }
  }

  async function handleDelete(userId, userName) {
    if (userId === currentUser?.id) {
      toast.error("Você não pode excluir sua própria conta.");
      return;
    }

    if (!confirm(`Tem certeza que deseja excluir o usuário "${userName}"? Todos os chamados e comentários dele serão removidos.`)) return;

    try {
      await api.delete(`/users/${userId}`);
      toast.success("Usuário excluído!");
      loadUsers();
    } catch (error) {
      toast.error(error.response?.data?.error || "Erro ao excluir usuário.");
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h1>Usuários</h1>
          <p>{users.length} usuário(s) cadastrado(s)</p>
        </div>
      </div>

      {loading ? (
        <div className="users-loading">
          <Loader size={32} className="spin" />
          <p>Carregando usuários...</p>
        </div>
      ) : users.length > 0 ? (
        <div className="users-grid">
          {users.map((user) => (
            <div key={user.id} className="user-card">
              <div className="user-card-top">
                <div className="user-avatar-lg">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="user-card-info">
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                  <span className={`role-badge ${user.role}`}>
                    {user.role === "admin" ? (
                      <>
                        <ShieldCheck size={12} />
                        Administrador
                      </>
                    ) : (
                      <>
                        <Shield size={12} />
                        Usuário
                      </>
                    )}
                  </span>
                </div>
              </div>

              <div className="user-card-stats">
                <div className="user-stat">
                  <Ticket size={14} />
                  <span>{user._count.tickets} chamados criados</span>
                </div>
                <div className="user-stat">
                  <UsersIcon size={14} />
                  <span>{user._count.assignedTickets} atribuídos</span>
                </div>
                <div className="user-stat">
                  <MessageSquare size={14} />
                  <span>{user._count.comments} comentários</span>
                </div>
              </div>

              <div className="user-card-footer">
                <span className="user-date">
                  Cadastrado em {formatDate(user.createdAt)}
                </span>

                <div className="user-card-actions">
                  <button
                    className="btn-role"
                    onClick={() => handleToggleRole(user.id, user.role)}
                    title={
                      user.role === "admin"
                        ? "Tornar usuário"
                        : "Tornar administrador"
                    }
                  >
                    {user.role === "admin" ? (
                      <Shield size={16} />
                    ) : (
                      <ShieldCheck size={16} />
                    )}
                  </button>

                  {user.id !== currentUser?.id && (
                    <button
                      className="btn-delete-user"
                      onClick={() => handleDelete(user.id, user.name)}
                      title="Excluir usuário"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="users-loading">
          <p>Nenhum usuário encontrado.</p>
        </div>
      )}
    </div>
  );
}