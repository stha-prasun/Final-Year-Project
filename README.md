# Final Year Project

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22-brightgreen)](https://nodejs.org)
[![NestJS](https://img.shields.io/badge/backend-NestJS-e0234e)](https://nestjs.com)
[![React](https://img.shields.io/badge/frontend-React%2019-61dafb)](https://react.dev)
[![Vite](https://img.shields.io/badge/build-Vite-646cff)](https://vite.dev)
[![Biome](https://img.shields.io/badge/formatter-Biome-60a5fa)](https://biomejs.dev)

A full-stack web application built as a final year project at **Islington College**.

> **Status:** early development. This repository currently contains the project scaffold (NestJS backend, React/Vite frontend and dashboard) and the developer tooling around it.

## Tech stack

| Layer      | Technology                 |
| ---------- | -------------------------- |
| Frontend   | React 19, TypeScript, Vite |
| Dashboard  | React 19, TypeScript, Vite |
| Backend    | NestJS 11, TypeScript      |
| Formatting | Biome (formatter)          |
| Linting    | ESLint                     |
| Git hooks  | Lefthook                   |
| Runtime    | Node.js 22+                |

## Repository structure

```text
.
├── Backend/          # NestJS API
├── Frontend/         # React + Vite public single-page app
├── Dashboard/        # React + Vite dashboard app
├── docs/             # Architecture, API, database and setup notes
├── biome.json        # Formatter configuration
├── lefthook.yml      # Git hooks (pre-commit / pre-push)
└── package.json      # Root tooling and convenience scripts
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) 22 or newer
- npm 10 or newer
- Git

### Install

```bash
npm install
npm --prefix Backend install
npm --prefix Frontend install
npm --prefix Dashboard install
```

### Run everything

```bash
npm run dev
```

This starts all three apps together:

- Backend: <http://localhost:8000>
- Frontend: <http://localhost:5173>
- Dashboard: <http://localhost:3000>

Ports are configurable via each app's `.env` file (see `.env.example`).

### Run an app individually

```bash
npm --prefix Backend run start:dev
npm --prefix Frontend run dev
npm --prefix Dashboard run dev
```

## Scripts

| Command                | Description                      |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start all apps together          |
| `npm run build`        | Build all apps for production    |
| `npm run lint`         | Lint all apps                    |
| `npm run test`         | Run backend tests                |
| `npm run format`       | Format the repository with Biome |
| `npm run format:check` | Check formatting without writing |

Git hooks are installed automatically by `npm install` via Lefthook:

- **pre-commit** — formats staged JS/TS/JSON/CSS files.
- **pre-push** — type-checks all apps.

## Documentation

- [Architecture](docs/architecture.md)
- [API](docs/api.md)
- [Database](docs/database.md)
- [Setup](docs/setup.md)

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

Released under the [MIT License](LICENSE). See [CONTRIBUTORS.md](CONTRIBUTORS.md) for the people behind the project.
