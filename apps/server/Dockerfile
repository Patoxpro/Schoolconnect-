FROM node:20-bookworm-slim AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/package.json
COPY tsconfig.base.json ./
COPY apps/server apps/server
COPY packages packages
RUN pnpm install --frozen-lockfile --allow-build=argon2 --allow-build=@prisma/client --allow-build=@prisma/engines --allow-build=prisma && pnpm --filter @schoolconnect/server build

FROM node:20-bookworm-slim AS runtime
RUN addgroup --system schoolconnect && adduser --system --ingroup schoolconnect schoolconnect
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=schoolconnect:schoolconnect /app/node_modules ./node_modules
COPY --from=build --chown=schoolconnect:schoolconnect /app/apps/server ./apps/server
USER schoolconnect
CMD ["node", "apps/server/dist/src/index.js"]
