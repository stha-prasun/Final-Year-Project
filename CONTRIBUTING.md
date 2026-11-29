# Contributing

Thanks for your interest in contributing to this project.

## Getting started

1. Fork the repository and clone your fork.
2. Install dependencies:

   ```bash
   npm install
   npm --prefix Backend install
   npm --prefix Frontend install
   ```

3. Create a branch for your change:

   ```bash
   git checkout -b feat/short-description
   ```

## Development workflow

- Run both apps with `npm run dev`.
- Format code with `npm run format` (or let the pre-commit hook do it).
- Lint with `npm run lint`.
- Run tests with `npm run test`.

Lefthook is installed automatically. If hooks are missing, run:

```bash
npx lefthook install
```

## Commit messages

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(optional scope): <description>
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `build`.

Examples:

```text
feat(auth): add login endpoint
fix(ui): correct button alignment
docs: update setup instructions
```

## Pull requests

1. Keep pull requests focused on a single change.
2. Make sure linting, formatting and tests pass.
3. Describe what changed and why, and link any related issues.
4. Update documentation when behaviour changes.

## Code style

- Formatting is handled by [Biome](https://biomejs.dev) (`biome.json`).
- Linting is handled by ESLint in each app.
- TypeScript is used throughout; avoid `any` where possible.
