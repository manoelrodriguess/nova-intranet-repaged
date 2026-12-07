FROM node:20-alpine AS base
    WORKDIR /app
    
    FROM base AS deps
    COPY package.json package-lock.json* ./
    RUN npm ci --only=production
    
    FROM base AS runner
    RUN addgroup --system --gid 1001 nodejs && \
        adduser --system --uid 1001 appuser
    
    COPY --from=deps /app/node_modules ./node_modules
    COPY . .
    
    RUN mkdir -p uploads && chown appuser:nodejs uploads
    
    USER appuser
    EXPOSE 4000
    
    ENV NODE_ENV=production
    ENV PORT=4000
    
    HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
      CMD wget --no-verbose --tries=1 --spider http://localhost:4000/api/health || exit 1
    
    CMD ["node", "src/server.js"]
    