FROM node:20-alpine AS base
RUN apk add --no-cache curl
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --frozen-lockfile

# ─── DEVELOPMENT ───────────────────────────────────────────────
FROM base AS development
ENV NODE_ENV=development
EXPOSE 5000
CMD ["npm", "run", "dev"]

# ─── PRODUCTION ────────────────────────────────────────────────
FROM base AS production
ENV NODE_ENV=production
COPY . .
RUN npm ci --frozen-lockfile --omit=dev
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodeuser -u 1001 -G nodejs && \
    chown -R nodeuser:nodejs /app
USER nodeuser
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1
CMD ["node", "src/server.js"]