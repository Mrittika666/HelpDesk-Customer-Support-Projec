# HelpDesk – Customer Support Management System

A full-stack customer support ticket management application built using **React, Java Spring Boot, and PostgreSQL**. HelpDesk provides a centralized workspace for managing customer support requests, assigning tickets, tracking priorities, and monitoring ticket resolution.

## Features

### Ticket Management
- Create, view, update, and delete support tickets.
- Track ticket status: `OPEN`, `IN_PROGRESS`, `RESOLVED`, and `CLOSED`.
- Set ticket priority: `LOW`, `MEDIUM`, `HIGH`, and `URGENT`.
- Store customer name, email, issue description, and assigned support agent.
- Search tickets by customer name, email, subject, or assignee.
- Filter tickets by status and priority.

### Dashboard
- View total ticket count.
- Monitor open, in-progress, and resolved tickets.
- Track support operations through dashboard statistics.

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing using BCrypt.
- Role-based access for `ADMIN` and `SUPPORT_AGENT`.
- New public registrations receive the `SUPPORT_AGENT` role.
- Administrators have permission to delete tickets.
- Ticket management endpoints require authentication.

### Backend
- RESTful API architecture.
- Request validation using Jakarta Bean Validation.
- Centralized exception handling.
- PostgreSQL database integration.
- Persistent data storage using Spring Data JPA and Hibernate.

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend programming language |
| Spring Boot 3.5 | Backend framework |
| Spring Security | Authentication and authorization |
| Spring Web | REST API development |
| Spring Data JPA | Database access |
| Hibernate | Object-relational mapping |
| JWT | Token-based authentication |
| BCrypt | Password hashing |
| Jakarta Bean Validation | Request validation |
| PostgreSQL | Relational database |
| React 18 | Frontend development |
| Vite | Frontend development server and build tool |
| JavaScript, HTML, CSS | Frontend technologies |
| Maven | Backend build and dependency management |
| Docker Compose | Local PostgreSQL setup |
| Postman | API testing |

## Application Architecture

```text
       React + Vite
      localhost:5173
            |
            | HTTP / JSON
            v
    Spring Boot REST API
      localhost:8080
            |
      Spring Security
       JWT Authentication
            |
     Spring Data JPA
       + Hibernate
            |
            v
        PostgreSQL
      localhost:5432
```

## Project Structure

```text
helpdesk-customer-support/
│
├── backend/
│   ├── src/main/java/com/example/helpdesk/
│   │   ├── config/
│   │   │   ├── CorsConfig.java
│   │   │   ├── FilterConfig.java
│   │   │   ├── JwtAuthFilter.java
│   │   │   ├── JwtService.java
│   │   │   └── SecurityConfig.java
│   │   │
│   │   ├── controller/
│   │   │   ├── AuthController.java
│   │   │   └── TicketController.java
│   │   │
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── service/
│   │   └── HelpdeskApplication.java
│   │
│   ├── src/main/resources/
│   │   └── application.example.properties
│   │
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before running the application:

- JDK 21 or later
- Maven 3.9 or later
- Node.js 20 or later
- npm
- PostgreSQL 15 or later, or Docker Desktop
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Mrittika666/HelpDesk-Customer-Support-Projec.git
```

Navigate into the application directory:

```bash
cd HelpDesk-Customer-Support-Projec/helpdesk-customer-support
```

### 2. Start PostgreSQL

You can use Docker Compose to start the PostgreSQL database.

```bash
docker compose up -d
```

The local development database uses:

| Setting | Value |
|---|---|
| Database | `helpdesk_db` |
| Username | `helpdesk_user` |
| Password | `helpdesk_pass` (local development default) |
| Port | `5432` |

Alternatively, use an existing PostgreSQL installation and create a database named `helpdesk_db`.

### 3. Configure the backend

Navigate to:

```text
backend/src/main/resources/
```

Copy `application.example.properties` to a new file named `application.properties`.

Update the database password and JWT secret in your local configuration.

For production, use environment variables or a secrets manager. Set `JWT_SECRET` to a private, randomly generated value of at least 32 characters. Never commit real credentials or secrets to GitHub.

### 4. Run the backend

Open a terminal:

```bash
cd backend
mvn spring-boot:run
```

The Spring Boot backend will run at:

`http://localhost:8080`

API base URL:

`http://localhost:8080/api`

### 5. Run the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

Keep both frontend and backend terminals running while using the application.

## Authentication and User Roles

HelpDesk supports two application roles:

| Role | Permissions |
|---|---|
| `ADMIN` | Access ticket management and delete tickets |
| `SUPPORT_AGENT` | Access and manage support tickets |

- Register a new account through the registration screen.
- Public registration creates a Support Agent account.
- Sign in using your registered email and password.
- JWT tokens are used to authenticate protected API requests.
- Administrator accounts must be provisioned securely; public registration does not create administrator accounts.

**Security note:** This project is intended as a development and portfolio application. The browser stores JWT tokens in local storage. Production deployments should use HTTPS, secure token handling, and appropriately managed secrets.

## REST API Documentation

Base URL:

```text
http://localhost:8080/api
```

### Authentication Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a new Support Agent |
| POST | `/api/auth/login` | Authenticate and receive a JWT |

### Ticket Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/tickets` | Retrieve all tickets |
| GET | `/api/tickets/{id}` | Retrieve a ticket by ID |
| POST | `/api/tickets` | Create a ticket |
| PUT | `/api/tickets/{id}` | Update a ticket |
| DELETE | `/api/tickets/{id}` | Delete a ticket (Admin only) |
| GET | `/api/tickets/stats` | Retrieve dashboard statistics |

### Example Ticket Request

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

### Example Ticket Filters

```text
GET /api/tickets?status=OPEN

GET /api/tickets?priority=URGENT

GET /api/tickets?search=account

GET /api/tickets?status=IN_PROGRESS&priority=HIGH
```

Protected ticket endpoints require a valid JWT bearer token.

## Database

The application uses PostgreSQL for persistent storage.

Spring Data JPA and Hibernate handle database operations and entity mapping.

The current development configuration uses:

```properties
spring.jpa.hibernate.ddl-auto=update
```

This allows Hibernate to create or update the database schema during development. For production environments, consider using Flyway or Liquibase for controlled database migrations.

## Testing

The REST APIs can be tested using Postman.

Recommended test cases:

1. Register a new Support Agent.
2. Log in and obtain a JWT.
3. Create a support ticket.
4. Retrieve all tickets.
5. Search and filter tickets.
6. Update ticket priority and status.
7. Resolve a ticket.
8. Verify that unauthorized requests are rejected.
9. Verify that only an Admin can delete tickets.
10. Request a non-existent ticket and verify the `404 Not Found` response.

## Future Enhancements

- Ticket comments and conversation history.
- Pagination and sorting.
- Email notifications.
- Automated unit and integration tests.
- Dockerize the frontend and backend.
- CI/CD pipeline with GitHub Actions.
- Cloud deployment.



---

**Repository:** [HelpDesk – Customer Support Management System](https://github.com/Mrittika666/HelpDesk-Customer-Support-Projec)

**Note:** Only claim features that are implemented and tested in your current project.
