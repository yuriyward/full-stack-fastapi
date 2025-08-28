# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Architecture

This is a full-stack FastAPI template with separate backend and frontend services:

- **Backend**: FastAPI with SQLModel/Pydantic, PostgreSQL database, JWT authentication
- **Frontend**: React with TypeScript, Vite, TanStack Query/Router, Chakra UI
- **Infrastructure**: Docker Compose with Traefik proxy, Adminer for DB management
- **Testing**: Pytest for backend, Playwright for E2E frontend tests

## Development Commands

### Backend

**Environment setup (from project root):**
```bash
cd backend
uv sync                    # Install dependencies
source .venv/bin/activate  # Activate virtual environment
```

**Development server:**
```bash
cd backend
fastapi dev app/main.py    # Local development server with reload
```

**Testing and code quality:**
```bash
cd backend
bash scripts/test.sh       # Run tests with coverage
bash scripts/lint.sh       # Run mypy, ruff check, ruff format --check
bash scripts/format.sh     # Format code with ruff
```

**Database migrations:**
```bash
cd backend
alembic revision --autogenerate -m "Description"  # Create migration
alembic upgrade head                               # Apply migrations
```

### Frontend

**Development:**
```bash
cd frontend
npm install                # Install dependencies
npm run dev               # Development server (http://localhost:5173)
npm run build             # Build for production
npm run lint              # Lint with Biome
```

**Client generation:**
```bash
cd frontend
npm run generate-client   # Generate API client from OpenAPI schema
# Or from project root: ./scripts/generate-client.sh
```

**E2E Testing:**
```bash
cd frontend
npx playwright test       # Run E2E tests
npx playwright test --ui  # Run tests in UI mode
```

### Docker Compose

**Development stack:**
```bash
docker compose watch      # Start development stack with file watching
docker compose logs backend  # View specific service logs
docker compose stop frontend # Stop specific service
```

**Testing within containers:**
```bash
docker compose exec backend bash scripts/tests-start.sh    # Run backend tests
docker compose exec backend bash                           # Interactive shell
```

## Key File Locations

- **Backend API routes**: `backend/app/api/routes/`
- **Database models**: `backend/app/models.py`
- **CRUD operations**: `backend/app/crud.py`
- **Frontend components**: `frontend/src/components/`
- **Frontend routes/pages**: `frontend/src/routes/`
- **Generated API client**: `frontend/src/client/`
- **Database migrations**: `backend/app/alembic/versions/`

## Development Workflow

1. Backend changes require updating the OpenAPI client: run `scripts/generate-client.sh` from project root
2. Database model changes require migrations: create revision with alembic and upgrade
3. Pre-commit hooks handle code formatting (install with `uv run pre-commit install`)
4. Local development supports mixed Docker/local servers on standard ports (8000 for backend, 5173 for frontend)

## Environment Configuration

- Main config: `.env` file (contains secrets, DB credentials, etc.)
- Development URLs: Frontend at localhost:5173, Backend at localhost:8000, Docs at localhost:8000/docs
- Alternative domain testing: Use `localhost.tiangolo.com` in `.env` for subdomain testing

## Testing Strategy

- Backend: Pytest with coverage reporting (htmlcov/index.html)
- Frontend: Playwright E2E tests require backend stack running
- Database: Tests use separate test database configuration