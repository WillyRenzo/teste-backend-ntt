# Mini Loja API

API backend construída com NestJS para um projeto de loja minimalista.

## Visão geral
Projeto NestJS que expõe endpoints para gerenciamento de categorias e produtos, com persistência via Prisma e suporte a Redis. A aplicação sobe a documentação Swagger em `/api` (configurada em [`src/main.ts`](src/main.ts)).

## Tecnologias
- Node.js + NestJS
- Prisma
- Redis
- Docker

## Requisitos
- Node.js
- npm ou yarn
- Docker (opcional, para executar via containers)
- Variáveis de ambiente em `.env` (ver arquivo .env.example para rodar localmente)

## Instalação (local)
1. Instale dependências:
```sh
npm install
```

2. Configure .env conforme necessário.

3. Gere o client Prisma, aplique migrations e rode seed (Prisma):
```sh
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

4. Inicie em modo dev:
```sh
npm run start:dev
```

## Usando Docker
Suba os serviços:
```sh
docker-compose up --build
```
A API ficará disponível na porta configurada em .env ou na 3000 por padrão.

## Documentação da API
A documentação Swagger é gerada em runtime e disponível em:
    http://localhost:3000/api

## Testes
Para rodar os testes: 
```sh
# Executar todos os testes
npm run test

# Executar testes em modo watch
npm run test:watch

# Executar testes com coverage
npm run test:coverage
```

