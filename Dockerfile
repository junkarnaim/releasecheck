
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma.config.ts ./

# Prisma generate does not need a real database connection.
RUN DATABASE_URL="postgresql://placeholder:placeholder@localhost:5432/placeholder" npx prisma generate

COPY src ./src

EXPOSE 4000

# Apply migrations using Render's real DATABASE_URL before starting.
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]

