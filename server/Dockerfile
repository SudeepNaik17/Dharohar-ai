FROM node:22-alpine AS builder
WORKDIR /app
COPY server/package*.json ./server/
COPY prisma ./prisma
RUN npm --prefix server ci
COPY server ./server
RUN npm --prefix server run prisma:generate:pg && npm --prefix server run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/server/package*.json ./server/
COPY --from=builder /app/server/node_modules ./server/node_modules
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/prisma ./prisma
RUN mkdir -p /app/server/uploads
EXPOSE 5000
CMD ["sh", "-c", "cd /app/server && npx prisma migrate deploy --schema=../prisma/schema.prisma && node dist/index.js"]
