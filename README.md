<div align="center">

# ⚡ FRC API

**Backend platform for FRC — built on NestJS 11**

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1000&color=00C7B7&center=true&vCenter=true&width=650&lines=Node.js+%2B+NestJS+11+%2B+TypeScript;MongoDB+%C2%B7+Redis+%C2%B7+RabbitMQ;JWT+%2B+Google%2FFacebook%2FLinkedIn+OAuth;Stripe+Payments+%C2%B7+Swagger+Docs" alt="Typing SVG" />

<p>
  <img src="https://img.shields.io/badge/status-active-2ea44f?style=flat-square" alt="status" />
  <img src="https://img.shields.io/badge/license-UNLICENSED-lightgrey?style=flat-square" alt="license" />
  <img src="https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white" alt="node" />
</p>

</div>

---

## 📚 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Testing](#-testing)
- [API Documentation](#-api-documentation)
- [License](#-license)

---

## 🔎 Overview

FRC is a modular REST API built with **NestJS 11**. It handles authentication, user
management, content, contact submissions, and payments behind a single versioned
API surface (`/${API}/${API_VERSION}`), backed by **MongoDB**, **Redis**, and **RabbitMQ**.

| Capability | Details |
|---|---|
| 🔐 Auth | JWT-based auth guard + Google, Facebook, LinkedIn OAuth (Passport) |
| 🛡️ Authorization | Dedicated admin guard + per-provider social guards |
| 👤 Users | Registration & profile management via repository pattern |
| 📰 News | Content module for articles/updates |
| 📬 Contact Us | Form submissions processed asynchronously via a queue consumer |
| 💳 Payments | Stripe integration under `Modules/Utils` |
| ✉️ Mail | Transactional email via Nodemailer |
| 🌍 i18n | Localized API responses via `nestjs-i18n` |
| 📊 Logging | Structured logging with Winston + response interceptors |
| 📑 Docs | Live OpenAPI/Swagger UI at `/api-docs` |

## 🧰 Tech Stack

<div align="center">

![NestJS](https://img.shields.io/badge/-NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/-MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/-Redis-DC382D?style=flat-square&logo=redis&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/-RabbitMQ-FF6600?style=flat-square&logo=rabbitmq&logoColor=white)
![Stripe](https://img.shields.io/badge/-Stripe-635BFF?style=flat-square&logo=stripe&logoColor=white)
![Passport](https://img.shields.io/badge/-Passport.js-34E27A?style=flat-square&logo=passport&logoColor=white)
![Docker](https://img.shields.io/badge/-Docker-2496ED?style=flat-square&logo=docker&logoColor=white)
![Jest](https://img.shields.io/badge/-Jest-C21325?style=flat-square&logo=jest&logoColor=white)
![Swagger](https://img.shields.io/badge/-Swagger-85EA2D?style=flat-square&logo=swagger&logoColor=black)

</div>

## 🗂️ Project Structure

```text
src/
├── Core/                  # Cross-cutting concerns
│   ├── Constant/           # Typed process.env accessors
│   ├── Exceptions/         # Global ValidationExceptionFilter
│   ├── Error/              # CustomExceptionFilter (HttpException wrapper)
│   ├── Interceptors/       # Response formatting, logging
│   └── validation/         # Custom class-validator decorators
├── Guards/
│   ├── auth/               # JWT auth guard
│   ├── admin/              # Role-based admin guard
│   └── social/             # Google, Facebook, LinkedIn guards
└── Modules/
    ├── user/                # Auth + profile (controller → service → repository)
    ├── news/                # Content module
    ├── contact-us/          # Contact form + queue consumer
    ├── mock-data/           # Seed/mock data
    └── Utils/               # Crypto, mail, payment, redis, token helpers
```

Every module follows the same layout: `*.controller.ts` → `*.service.ts` → `repository/*.repository.ts`,
plus `dto/`, `entities/` (Mongoose schemas), and `Messages/` (success/error constants).

> Classes are exported as `export default class X {}` — keep new code consistent with this style.

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# fill in required values — see src/Core/Constant/constant.constant.ts

# 3. Start local infrastructure
docker-compose up redis mongo
# redis-commander → http://localhost:8081
# mongo-express   → http://localhost:8082

# 4. Run the app
npm run start:dev
```

The API is served at `http://localhost:${PORT}/${API}/${API_VERSION}`.

## 🔑 Environment Variables

| Group | Key variables |
|---|---|
| Server | `PORT`, `API`, `API_VERSION`, `APP_NAME`, `DOMAIN` |
| Database | `DB_URI` |
| Auth | `BEARER_SECRET`, `JWT_SECRET`, `EXPIRATION_DATE_PER_MINUTES` |
| Redis | `REDIS_HOST`, `REDIS_PORT` |
| RabbitMQ | `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USER`, `RABBITMQ_PASSWORD`, `RABBITMQ_QUEUE` |
| Stripe | `STRIPE_SECRET_KEY` |
| Mail | `SERVICE`, `MAIL_PORT`, `SENDER_EMAIL`, `SENDER_PASSWORD` |
| OAuth | `GOOGLE_*`, `FACEBOOK_*`, `LINKEDIN_*` client IDs/secrets/callbacks |

See `.env.example` for the full list.

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run start:dev` | Start in watch mode |
| `npm run build` | Compile with `nest build` |
| `npm run lint` | ESLint `--fix` over `src`, `test` |
| `npm run format` | Format with Prettier |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run test:cov` | Generate coverage report |

## 🧪 Testing

```bash
npm run test        # unit tests
npm run test:e2e     # e2e tests
npm run test:cov     # coverage
```

## 📑 API Documentation

Interactive Swagger UI is available at **`/api-docs`** once the server is running.

## 📄 License

`UNLICENSED` — private/internal project.

---

<div align="center">Built with NestJS ⚡</div>
