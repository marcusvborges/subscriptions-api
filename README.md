# Subscription Management API

![Node](https://img.shields.io/badge/node-20-green)
![NestJS](https://img.shields.io/badge/nestjs-backend-red)
![TypeScript](https://img.shields.io/badge/typescript-blue)
![PostgreSQL](https://img.shields.io/badge/postgresql-db-blue)
![Docker](https://img.shields.io/badge/docker-blue)
![License](https://img.shields.io/github/license/marcusvborges/subscriptions-api)

A backend API built with NestJS to explore scalable architectures, event-driven communication, authentication, and subscription lifecycle management.

---

## About the Project

This project is a **Subscription Management API** built to explore modern backend engineering practices through a realistic SaaS-oriented domain.

The system implements user authentication, subscription plans, pricing, and subscription lifecycle management, while exploring architectural patterns commonly found in production backend systems.

The project also includes domain events, asynchronous messaging with RabbitMQ, background scheduling, idempotent event consumers, automated expiration workflows, caching infrastructure, and automated testing.

The implementation remains intentionally independent from any payment provider, allowing the core domain to evolve without external vendor coupling.

---

## Features

### Authentication & Security
- Login & registration with hashed passwords
- JWT authentication (access & refresh tokens)
- Refresh token rotation
- Route protection using Passport guards
- Role-based Access Control (USER, ADMIN, SUPERADMIN)
- Cookie-based authentication support
- Secure logout with refresh token invalidation

### User Module
- User CRUD operations with soft delete
- Role management
- Secure password handling
- One-to-many relationship between users and subscriptions

### Plan Module
- CRUD operations for subscription plans
- Multiple billing intervals
- Monthly and yearly pricing
- Multiple prices per plan
- Flexible attributes using JSON-based fields
- DTO validation
- Domain events for plan creation, update, and deletion

### Subscription Module
- Subscription creation and cancellation
- Pending payment state
- Payment confirmation flow
- Subscription activation after payment confirmation
- Monthly and yearly billing intervals
- Prevention of duplicate active subscriptions
- Subscription lifecycle management
- Automatic expiration of unpaid subscriptions
- Automatic expiration of active subscriptions
- Payment deadline tracking
- Historical data preservation
- Domain events for subscription lifecycle changes

### Messaging

- Domain Events
- RabbitMQ Topic Exchange
- Event Publisher abstraction
- RabbitMQ consumers
- Decoupled event processing
- Event routing using routing keys
- Idempotent event consumption
- Audit event consumer
- Subscription and plan domain events

### Additional Features
- Global validation pipes
- Centralized configuration module
- Structured seed system
- OpenAPI (Swagger) documentation
- Dockerized infrastructure
- Type-safe environment validation
- Database migrations
- Unit tests for core business services

---

## Tech Stack
| Technology | Purpose |
|-----------|----------|
| **NestJS (Node.js)** | Backend framework |
| **TypeScript** | Type-safe development |
| **PostgreSQL** | Relational database |
| **TypeORM** | ORM & migrations |
| **Passport + JWT** | Authentication |
| **Jest** | Testing |
| **Docker** | Containerization |
| **Swagger** | API documentation |
| **RabbitMQ** | Messaging |
| **NestJS Schedule** | Background scheduled tasks |

---

## Architecture Overview

The project follows a modular layered architecture inspired by clean architecture principles.

```text
Controller
    ↓
Service
    ├── Repository → PostgreSQL
    └── Domain Events
              ↓
      DomainEventPublisher
              ↓
      RabbitMQ Exchange
              ↓
          Consumers
              ↓
      Background Processing
```

The application is organized using a modular, domain-oriented structure.

```
src/modules
├── auth/            # Authentication & authorization
├── cache/           # Redis caching abstraction
├── config/          # Environment & app configuration
├── database/        # Database configuration & migrations
├── hash/            # Password hashing abstraction
├── messaging/       # RabbitMQ integration, publishers and consumers
├── plan/            # Subscription plans & pricing
├── subscription/    # Subscription lifecycle
└── user/            # User management

```

Each module encapsulates its own controllers, services, DTOs, entities, and business rules, helping maintain separation of concerns, scalability, and maintainability.

## Prerequisites

- Node.js v20+
- pnpm
- Docker
- Docker Compose

## Quick start

1. **Clone and install the dependencies**
```bash
git clone https://github.com/marcusvborges/subscriptions-api.git
cd subscriptions-api
pnpm install
```

2. **Define the environment variables**
```bash
cp .env.example .env
```

3. **Initialize the dependencies with Docker**
```bash
docker-compose up -d
```

4. **Execute the database migrations**
```bash
pnpm run migration:run
```

5. **Run database seeders**
```bash
pnpm run seed:all
```

6. **Start the development server**
```bash
pnpm run start:dev
```

---

## Environment Variables

Running `cp .env.example .env` will generate a local .env file.

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=subscription_db

JWT_SECRET=your_jwt_secret
JWT_EXPIRATION=3600

REDIS_URL=redis://localhost:6379

RABBITMQ_URL=amqp://admin:admin@localhost:5672
RABBITMQ_EXCHANGE=domain.events

RABBITMQ_AUDIT_QUEUE=audit.queue
```

---

## API Documentation

Swagger UI is available at:

http://localhost:3000/api/docs

---

## Database Seeding
The project includes structured database seeders for development and testing purpose.

### Available Seeders
- Plans
- Plan Prices

### Execute Seeders

```bash
pnpm run seed:all
```

---

## Available Scripts

```bash

# Development
pnpm run start:dev
pnpm run start:debug

# Production
pnpm run build
pnpm run start:prod

# Tests
pnpm run test

# Database & Migrations
pnpm run migration:generate
pnpm run migration:run
pnpm run migration:revert

# Seeders
pnpm run seed:all
```

---

## Testing

The project includes unit tests for core business services using:

- Jest
- NestJS Testing Module
- Mocked TypeORM repositories

### Run Tests

```bash
pnpm run test
```

### Run Test Coverage

```bash
pnpm run test:cov
```

### Current Coverage Focus

- AuthService
- UserService
- PlanService
- SubscriptionService
- Business rule validation
- Subscription lifecycle scenarios
- Payment confirmation
- Subscription expiration
- Edge cases and failure handling

The testing strategy avoids direct database access during unit tests to ensure fast and deterministic execution.

---

## Current Messaging Flow

The application currently uses RabbitMQ to asynchronously process domain events generated by the application services.

### Implemented Events

Subscription:
- subscription.created
- subscription.activated
- subscription.cancelled
- subscription.expired
- subscription.payment_expired

Plan:
- plan.created
- plan.updated
- plan.deleted

### Implemented Consumer

- AuditConsumer

The AuditConsumer listens to the domain event exchange using a wildcard routing key and records received events.

The consumer also implements idempotent event processing, preventing the same eventId from being processed more than once.

### Planned Events

The following events are intentionally left for future business rules:

- subscription.renewed
- subscription.payment_failed
- user.created
- user.email_verified
- user.password_reset_requested

---

## Scheduled Subscription Processing

Subscription expiration is handled through NestJS Scheduler.

Two scheduled workflows are currently implemented:

- Find PENDING_PAYMENT subscriptions whose paymentDueAt has expired

- Find ACTIVE subscriptions whose expiresAt has expired

The expiration logic remains inside SubscriptionService, while SubscriptionScheduler is responsible only for triggering the scheduled workflows.

---

## Folder Structure

```
src/
├── common/
│   ├── decorators/
│   ├── guards/
│   ├── interceptors/
│   └── utils/
├── modules/
│   ├── auth/
│   ├── cache/
│   ├── config/
│   ├── database/
│   ├── hash/
│   ├── messaging/
│   ├── plan/
│   ├── subscription/
│   ├── user/
└── main.ts
```

---

## Roadmap

### Completed
- Project setup
- Docker infrastructure
- PostgreSQL integration
- Redis integration
- Typed configuration module
- User module
- Plan module
- Subscription module
- JWT authentication
- Refresh token rotation
- RBAC authorization
- Structured seed system
- Swagger documentation
- TypeORM migrations
- Unit tests for core business services
- RabbitMQ integration
- Domain Events
- Event Publisher
- RabbitMQ Audit Consumer
- Subscription state-based lifecycle
- Pending payment expiration
- Active subscription expiration
- Subscription expiration scheduler
- Subscription activation after payment confirmation
- Plan domain events
- Event idempotency


### In Progress
- Additional event consumers
- Email notifications
- Retry strategy
- Dead Letter Queue
- Outbox Pattern
- Full E2E tests
- Cache abstraction improvements

### Planned
- Billing provider integration
- Subscription renewal flow
- Payment failure handling
- Multi-tenant architecture
- Admin dashboard

---

## License

This project is licensed under the MIT License.