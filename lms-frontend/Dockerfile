# ==============================================================================
# LMS Enterprise Frontend - Production Dockerfile (Next.js Multi-Stage)
# ==============================================================================

# Stage 1: Dependencies & Compilation
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN npm run build

# Stage 2: Production Runner
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup -S lms && adduser -S lms -G lms

COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public

USER lms

EXPOSE 3000

CMD ["npm", "run", "start"]
