import { useState, useEffect } from "react";
import { X } from "lucide-react";
import "./styles.css";

export default function TicketModal({ isOpen, onClose, onSave, ticket }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("media");
  const [category, setCategory] = useState("geral");
  const [status, setStatus] = useState("aberto");
  const [isLoading, setIsLoading] = useState(false);

  const isEditing = !!ticket;

  useEffect(() => {
    if (ticket) {
      setTitle(ticket.title || "");
      setDescription(ticket.description || "");
      setPriority(ticket.priority || "media");
      setCategory(ticket.category || "geral");
      setStatus(ticket.status || "aberto");
    } else {
      setTitle("");
      setDescription("");
      setPriority("media");
      setCategory("geral");
      setStatus("aberto");
    }
  }, [ticket, isOpen]);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsLoading(true);

    const data = { title, description, priority, category };

    if (isEditing) {
      data.status = status;
    }

    await onSave(data);
    setIsLoading(false);
  }

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? "Editar Chamado" : "Novo Chamado"}</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Título</label>
            <input
              type="text"
              placeholder="Ex: Erro no login do sistema"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Descrição</label>
            <textarea
              placeholder="Descreva o chamado com detalhes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Prioridade</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="baixa">Baixa</option>
                <option value="media">Média</option>
                <option value="alta">Alta</option>
                <option value="urgente">Urgente</option>
              </select>
            </div>

            <div className="form-group">
              <label>Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="geral">Geral</option>
                <option value="bug">Bug</option>
                <option value="melhoria">Melhoria</option>
                <option value="suporte">Suporte</option>
                <option value="duvida">Dúvida</option>
              </select>
            </div>
          </div>

          {isEditing && (
            <div className="form-group">
              <label>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="aberto">Aberto</option>
                <option value="em andamento">Em andamento</option>
                <option value="aguardando retorno">Aguardando retorno</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-save" disabled={isLoading}>
              {isLoading
                ? "Salvando..."
                : isEditing
                ? "Salvar Alterações"
                : "Criar Chamado"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}