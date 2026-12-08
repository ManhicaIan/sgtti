# SGT-TI

[![CI](https://github.com/ManhicaIan/sgt-ti/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/ManhicaIan/sgt-ti/actions/workflows/ci.yml)

Internal IT support ticketing system. Employees open tickets, free technicians pick them up, and the head of IT tracks progress and SLAs.

SGT-TI (*Sistema de Gestão de Tickets de Apoio Informático*) replaces phone calls to the IT department with a ticket queue. Every request gets a number, a priority and an owner, so nothing is forgotten and any free technician can take the next ticket without waiting for the boss.

> **Status:** in development. The project is built in versions (MVP approach); see the [roadmap](#roadmap).

## Features (planned)

- Login with role-based access: Employee, Technician, Head of IT and Administrator
- Open tickets with title, description, category, urgency and attachments
- Ticket queue: technicians can take unassigned tickets, and the head of IT can assign or reassign them
- Ticket lifecycle: Open, In progress, Waiting for employee, Resolved, Closed and Cancelled
- Comments, solution record and full history of every ticket
- In-app notifications (email is optional, because some users, such as interns, have no company email)
- SLA deadlines and alerts for tickets that are late
- Dashboard and reports for the head of IT
- User and category management, with temporary accounts that expire

## Tech stack

| Layer | Technology |
| --- | --- |
| Backend | Java 21, Spring Boot, Spring Security, Spring Data JPA, Maven |
| Database | PostgreSQL 17 (Docker), Flyway migrations |
| Frontend | React, Vite, TypeScript, React Router, TanStack Query, React Hook Form, Zod |
| UI | Tailwind CSS, shadcn/ui (Base UI) |
| Tooling | Docker Compose, GitHub Actions (CI), GitFlow |

## Project structure

```
sgt-ti/
├── backend/             Spring Boot API (modules: auth, user, ticket, notification, report)
├── frontend/            React application
├── docker-compose.yml   PostgreSQL for local development
├── .env.example         Variables for Docker Compose
└── README.md
```

## Getting started

### Prerequisites

- Java 21
- Node.js (current LTS) and npm
- Docker (Docker Desktop on Windows)
- Git, with the [git-flow](https://github.com/petervanderdoes/gitflow-avh) extension if you want to follow the branching workflow

### 1. Clone the repository

```bash
git clone https://github.com/ManhicaIan/sgt-ti.git
cd sgt-ti
```

### 2. Configure the database

Copy the example file and set your own password:

```bash
cp .env.example .env
```

| Variable | Description | Example |
| --- | --- | --- |
| `DB_NAME` | Database name | `sgt_ti` |
| `DB_USER` | Database user | `sgt_ti` |
| `DB_PASSWORD` | Database password | choose your own |
| `DB_PORT` | Port exposed on your machine | `5433` |

The `.env` file is ignored by Git. Never commit it.

### 3. Start the database

```bash
docker compose up -d
```

The container maps port `5433` on your machine to `5432` inside the container, to avoid clashing with a local PostgreSQL installation.

### 4. Run the backend

Set the same `DB_PASSWORD` as in your `.env` file as an environment variable, then start the API from the `backend` folder:

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

On startup, Flyway applies the database migrations in `backend/src/main/resources/db/migration`. The API listens on `http://localhost:8080`.

The other connection settings (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`) have development defaults in `application-dev.properties`.

### 5. Run the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The application opens at `http://localhost:5173`. The API address is set by `VITE_API_URL` in `frontend/.env`.

## Branching workflow

The project follows [GitFlow](https://nvie.com/posts/a-successful-git-branching-model/):

- `main`: stable, tagged releases (`v0.1.0`, `v0.2.0`, ...)
- `develop`: integration branch
- `feature/*`: one branch per feature, created from `develop`
- `release/*` and `hotfix/*`: release preparation and urgent fixes

Commits follow the [Conventional Commits](https://www.conventionalcommits.org/) style (`feat:`, `fix:`, `chore:`, `docs:`). Code, commits, branches and API are in English; only the user interface is in Portuguese.

## Roadmap

| Version | Scope |
| --- | --- |
| v0.1 | Authentication, users and roles |
| v0.2 | Open a ticket, "my tickets" and ticket detail |
| v0.3 (MVP) | Queue, take and assign tickets, statuses, comments and solution |
| v0.4 | In-app notifications, SLA and alerts |
| v0.5 | Head of IT dashboard, reports and audit log |

## License

See the [LICENSE](LICENSE) file.
