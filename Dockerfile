# Etapa 1 — build da aplicação
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Copia apenas os arquivos necessários para instalar dependências
COPY package*.json ./

RUN npm install

# Copia o restante do código
COPY . .

# Gera o client do Prisma
RUN npx prisma generate

# Etapa 2 — container final
FROM node:20-alpine

WORKDIR /usr/src/app

# Copia apenas o build do builder
COPY --from=builder /usr/src/app ./

EXPOSE 3000

# Usa o modo de desenvolvimento (com watch)
CMD ["npm", "run", "start:dev"]