# ⚡ TaskFlow

Sistema fullstack para gerenciamento de chamados e tarefas, com autenticação de usuários, controle de status, prioridades, comentários e dashboard administrativo.

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

---

## 📋 Funcionalidades

### Autenticação
- Cadastro de usuário
- Login com JWT
- Rotas protegidas
- Perfis: Usuário e Administrador

### Chamados (Tickets)
- Criar, editar e excluir chamados
- Controle de status: Aberto, Em andamento, Aguardando retorno, Concluído, Cancelado
- Prioridades: Baixa, Média, Alta, Urgente
- Categorias: Geral, Bug, Melhoria, Suporte, Dúvida
- Filtros por status, prioridade e busca por texto
- Comentários em cada chamado

### Dashboard
- Cards com totais (chamados, usuários, comentários)
- Resumo por status e prioridade
- Chamados por categoria
- Meus chamados (criados e atribuídos)
- Últimos chamados criados

### Gerenciamento de Usuários
- Listagem de todos os usuários
- Alterar perfil (usuário/admin)
- Excluir usuário
- Estatísticas por usuário

---

## 🛠️ Tecnologias

### Backend
- **Node.js** — Runtime JavaScript
- **Express** — Framework web
- **Prisma** — ORM para banco de dados
- **SQLite** — Banco de dados
- **JWT** — Autenticação por token
- **bcryptjs** — Criptografia de senhas
- **CORS** — Compartilhamento de recursos
- **dotenv** — Variáveis de ambiente

### Frontend
- **React** — Biblioteca de interfaces
- **Vite** — Bundler e dev server
- **React Router DOM** — Navegação SPA
- **Axios** — Requisições HTTP
- **Lucide React** — Ícones
- **React Hot Toast** — Notificações

---

## 🚀 Como rodar o projeto

### Pré-requisitos
- Node.js instalado (v18+)
- npm ou yarn

### 1. Clonar o repositório

```bash
git clone https://github.com/leonartei/taskflow-fullstack.git
cd taskflow-fullstack