# SchoolConnect

SchoolConnect is a private, self-hosted school communication platform for
Rwanda. It uses a pnpm monorepo with a TypeScript/Express/Prisma server,
React/Vite web app, React Native mobile package, shared positioning code,
Docker infrastructure and CI.

## Development

```sh
cp .env.example .env
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The API runs on port 3000 by default and the web app on 5173.

## Security

- Raw location coordinates are never persisted.
- Teacher sharing requires consent and is off by default.
- Access tokens are short-lived; refresh tokens are hashed and rotated.
- Production startup rejects weak secrets.

See `SECURITY.md`, `PROGRESS.md`, `DECISIONS.md`, and `AUDIT_REPORT.md`.
