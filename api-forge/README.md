# Kodozen - Real-Time API Development Environment

Kodozen is a modern, web-based IDE designed to streamline the entire lifecycle of building, testing, and documenting RESTful APIs. Build, test, and document APIs all in one place.

## 🚀 Features

- **Integrated Code Editor**: VS Code-like experience powered by Monaco Editor
- **Built-in API Client**: Test your endpoints without leaving the IDE
- **Real-Time Documentation**: Auto-generated interactive API docs
- **AI-Powered Test Generation**: Automatically generate test cases for your endpoints
- **Environment Management**: Manage multiple environments and secrets
- **Real-Time Collaboration** *(Coming Soon)*

## 🛠️ Tech Stack

### Frontend
- **React** + **Vite** - Modern frontend framework and build tool
- **Shadcn/ui** - Beautiful, accessible UI components
- **Zustand** - Lightweight state management
- **Monaco Editor** - VS Code's editor in the browser
- **TanStack Query** - Data fetching and caching

### Backend
- **FastAPI** - High-performance Python API framework
- **PostgreSQL** + **SQLAlchemy** - Database and ORM
- **WebSockets** - Real-time communication
- **Alembic** - Database migrations

### AI & Deployment
- **Google Gemini API** / **OpenAI API** - AI-powered test generation
- **Docker** - Containerization
- **Render** - Backend hosting
- **Vercel** - Frontend hosting

## 📁 Project Structure

```
/api-forge/
├── /frontend/         # React Application
│   ├── /src/
│   │   ├── /components/ # Reusable UI components
│   │   ├── /features/   # Feature-specific components
│   │   ├── /lib/        # Utility functions, API clients
│   │   ├── /hooks/      # Custom React hooks
│   │   └── /stores/     # Zustand state management
│   └── package.json
│
├── /backend/          # FastAPI Application
│   ├── /app/
│   │   ├── /api/        # API endpoint routers
│   │   ├── /core/       # Core logic, config, security
│   │   ├── /db/         # Database models and schemas
│   │   ├── /services/   # Business logic services
│   │   └── main.py      # Main FastAPI app
│   ├── /alembic/        # Database migrations
│   └── requirements.txt
│
└── docker-compose.yml
```

## 🏗️ Development Setup

### Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL
- Docker (optional)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create and activate a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials and API keys
```

5. Run database migrations:
```bash
alembic upgrade head
```

6. Start the development server:
```bash
uvicorn app.main:app --reload
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

## 🐳 Docker Development

Run the entire stack with Docker Compose:

```bash
docker-compose up --build
```

## 📋 Development Phases

- [x] **Phase 1**: Project setup and backend foundation
- [ ] **Phase 2**: Frontend foundation and Monaco Editor integration
- [ ] **Phase 3**: Core features (API client, live documentation)
- [ ] **Phase 4**: AI test generation and environment management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Backend API Documentation](http://localhost:8000/docs)
- [Frontend Development Server](http://localhost:5173)

---

Built with ❤️ for developers who want to build better APIs faster.
