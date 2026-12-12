# HelpDesk – Customer Support Management System

A full-stack support-ticket workspace built with React, Java Spring Boot, and PostgreSQL. It supports ticket creation, assignment, prioritization, status tracking, search, filtering, and dashboard statistics.

## Features
- Create, view, update, and delete support tickets
- Status workflow: OPEN, IN_PROGRESS, RESOLVED, CLOSED
- Priority levels: LOW, MEDIUM, HIGH, URGENT
- Customer details, issue description, and assignee
- Search by customer, email, subject, or assignee
- Filter by status and priority
- Dashboard statistics
- REST API, request validation, and centralized exception handling
- PostgreSQL persistence

> Scope: This portfolio version does not include production authentication, role-based authorization, email notifications, or immutable audit history. Do not list those as completed features.

## Technology stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend language |
| Spring Boot 3.5 | Backend framework and application configuration |
| Spring Web | REST endpoints and JSON |
| Spring Data JPA | Repository and persistence abstraction |
| Hibernate | ORM implementation mapping Java entities to SQL tables |
| Jakarta Bean Validation | Validates incoming API requests |
| PostgreSQL | Relational database |
| React 18 | Component-based frontend |
| Vite | Frontend dev server and build tool |
| JavaScript, HTML, CSS | Frontend logic, structure, and styling |
| Maven | Backend build and dependency management |
| Docker Compose | Optional local PostgreSQL container |
| Postman | Manual API testing |

## Architecture

```text
React + Vite (localhost:5173)
        | HTTP / JSON
        v
Spring Boot REST API (localhost:8080)
        | Spring Data JPA / Hibernate
        v
PostgreSQL (localhost:5432)
```

## Project structure

```text
helpdesk-customer-support/
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/example/helpdesk/
│       │   ├── HelpdeskApplication.java
│       │   ├── config/CorsConfig.java
│       │   ├── controller/TicketController.java
│       │   ├── dto/TicketRequest.java
│       │   ├── dto/TicketResponse.java
│       │   ├── entity/Ticket.java
│       │   ├── entity/TicketPriority.java
│       │   ├── entity/TicketStatus.java
│       │   ├── exception/GlobalExceptionHandler.java
│       │   ├── exception/ResourceNotFoundException.java
│       │   ├── repository/TicketRepository.java
│       │   └── service/TicketService.java
│       └── resources/application.properties
├── frontend/
│   ├── package.json
│   ├── index.html
│   └── src/
│       ├── App.jsx
│       ├── api.js
│       ├── main.jsx
│       └── styles.css
├── docker-compose.yml
└── .gitignore
```

## Requirements
- JDK 21+
- Maven 3.9+
- Node.js 20+
- npm
- PostgreSQL 15+ or Docker Desktop

## Start PostgreSQL with Docker

From the project root:

```bash
docker compose up -d
```

Development database settings:
- Database: `helpdesk_db`
- Username: `helpdesk_user`
- Password: `helpdesk_pass`
- Port: `5432`

These are local development credentials only. Use environment variables/secrets for deployment.

## Run backend

```bash
cd backend
mvn spring-boot:run
```

API base URL: `http://localhost:8080`

The demo uses Hibernate `ddl-auto=update` to create/update the schema. For production, use a migration tool such as Flyway or Liquibase.

## Run frontend (second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

If using an existing PostgreSQL installation, create a database named `helpdesk_db`, then optionally set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

## REST API

Base URL: `http://localhost:8080/api/tickets`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tickets` | List tickets; optional `search`, `status`, `priority` |
| GET | `/api/tickets/{id}` | Get a ticket |
| POST | `/api/tickets` | Create a ticket |
| PUT | `/api/tickets/{id}` | Update a ticket |
| DELETE | `/api/tickets/{id}` | Delete a ticket |
| GET | `/api/tickets/stats` | Dashboard counts |

### Example POST body

```json
{
  "customerName": "Aarav Sharma",
  "customerEmail": "aarav@example.com",
  "subject": "Unable to access my account",
  "description": "The password reset link is not working.",
  "priority": "HIGH",
  "status": "OPEN",
  "assignee": "Support Team"
}
```

### Example filters

```text
GET /api/tickets?status=OPEN
GET /api/tickets?priority=URGENT
GET /api/tickets?search=account
GET /api/tickets?status=IN_PROGRESS&priority=HIGH
```

## Postman test checklist
1. POST a valid ticket (expect `201 Created`).
2. POST a blank subject or invalid email (expect `400 Bad Request`).
3. GET all tickets (expect `200 OK`).
4. Filter by status and priority.
5. PUT a ticket to change its status.
6. GET a non-existent ID (expect `404 Not Found`).
7. DELETE a ticket and verify it is gone.

## CV project description

**HelpDesk – Customer Support Management System** | React, Java, Spring Boot, PostgreSQL

- Built a full-stack customer support ticket management application using React and Spring Boot REST APIs.
- Implemented ticket lifecycle management, priority classification, search, filtering, and dashboard statistics.
- Integrated PostgreSQL through Spring Data JPA and Hibernate for persistent storage.
- Added request validation and centralized exception handling for more reliable API behavior.

Only claim features you have personally run and verified. Add genuine screenshots of the running application to the GitHub repository.

## Future enhancements
- JWT authentication and role-based access (CUSTOMER, AGENT, ADMIN)
- Ticket comments and status history
- Pagination and sorting
- Email notifications
- Unit and integration tests
- Dockerize backend and frontend
- CI pipeline and cloud deployment


## Authentication (added)
- Register a new account from the sign-in screen. Public registration creates a `SUPPORT_AGENT` account.
- Sign in with the registered email and password. Passwords are stored using BCrypt and API requests use JWT bearer tokens.
- The ticket API now requires authentication.
- An administrator account is not created by public registration. Admin provisioning should be performed securely by an operator before deployment.
- Set `JWT_SECRET` to a private, random value of at least 32 characters before production deployment. Do not use the development fallback secret in production.
- The browser stores the JWT in local storage for this local-development starter. For production, consider secure, HttpOnly cookies and HTTPS.
