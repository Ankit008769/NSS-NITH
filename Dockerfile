# syntax=docker/dockerfile:1

# Multi-stage so the runtime image carries no source, no dev dependencies and no
# build toolchain. Alpine + Node 22 to match CI.
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

# ---- dependencies -----------------------------------------------------------
FROM base AS deps
# pnpm-workspace.yaml carries the `overrides` block (security pins) and
# `allowBuilds`. Without it, pnpm inside the container sees no overrides, which
# no longer matches what the lockfile records, and `--frozen-lockfile` aborts
# with ERR_PNPM_LOCKFILE_CONFIG_MISMATCH.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY prisma ./prisma
# `--frozen-lockfile` makes a lockfile drift fail the build rather than silently
# resolving something different from what was tested.
RUN pnpm install --frozen-lockfile

# ---- build ------------------------------------------------------------------
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Prisma Client is generated into src/, which is gitignored, so it must be
# generated here rather than copied.
RUN pnpm prisma generate
# NEXT_PUBLIC_* values are inlined at build time; the real one is supplied by the
# compose file. This placeholder only has to be a valid URL for env validation.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3020
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# A dummy long enough to satisfy the AUTH_SECRET length check at build time. The
# real secret is injected at runtime and never baked into the image.
ENV AUTH_SECRET=build-time-placeholder-not-used-at-runtime-00
RUN pnpm build

# ---- runtime ----------------------------------------------------------------
FROM base AS runtime
ENV NODE_ENV=production
# Never run as root.
RUN addgroup -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public
# Migrations and the seed scripts, so the container can run them on deploy.
COPY --from=build --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=build --chown=nextjs:nodejs /app/content ./content

# Uploads live outside public/ and must be a mounted volume — anything written
# inside the container is lost on the next deploy.
RUN mkdir -p /app/var/uploads && chown -R nextjs:nodejs /app/var

USER nextjs
EXPOSE 3020
# A default, not a fixed value. Platforms that assign a port (Railway, Fly,
# Cloud Run) override PORT at runtime, and Next's standalone server reads it —
# so the app follows automatically. HOSTNAME must be 0.0.0.0 or the container
# only listens on loopback and every health probe fails.
ENV PORT=3020 HOSTNAME=0.0.0.0

# Probes $PORT rather than a literal, so this keeps working when the platform
# assigns a different one. Hardcoding 3020 here meant the app came up fine on
# Railway's port while the healthcheck failed against 3020 and the container was
# reported unhealthy.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3020)+'/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
