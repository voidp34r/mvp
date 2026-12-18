# ADR-001: Recomendacao de Stack de Tecnologia

## Status
Aceito (recomendacao para Fase 1)

## Contexto
O Command Center precisa de uma stack moderna, de baixo custo inicial, facil manutencao e preparada para crescimento. O desenvolvedor usa VS Code e NVIDIA NIM.

## Decisao
Adotar monolito modular com as seguintes tecnologias:

- Frontend: Next.js, React, TypeScript
- UI: Tailwind CSS, shadcn/ui, Radix UI, Lucide Icons
- Backend: NestJS, TypeScript, REST API, OpenAPI
- Persistencia: PostgreSQL, Prisma ORM
- Cache e filas: Redis, BullMQ
- Testes: Vitest, Jest, Playwright, Supertest
- Infraestrutura: Docker, Docker Compose
- Observabilidade: OpenTelemetry, logs estruturados, metricas, health checks
- Linguagem unica: TypeScript em todo o repositorio

## Justificativa
- Next.js + NestJS + TypeScript: mesma linguagem em full stack, ecossistema maduro, boa DX.
- PostgreSQL + Prisma: relacional maduro, ORM com type safety, migrações versionadas.
- Redis + BullMQ: filas e cache simples, open source, baixo custo.
- Docker Compose: ambiente local reproduzivel, sem nuvem no MVP.
- Monolito modular: evita complexidade de microservicos prematuros; facil de particionar depois.
- Ferramentas gratuitas/open source: alinha ao requisito de baixo custo operacional.

## Vantagens
- Velocidade de desenvolvimento inicial alta.
- Curva de aprendizado baixa (uma linguagem).
- Fácil hospedagem local e futura migração para nuvem.

## Desvantagens
- Monolito pode atingir limites de escalabilidade no futuro (mitigacao: modularizacao interna prepara para extração).
- NVIDIA NIM Free Tier tem limites de requisicoes/tokens (controlado por abstracao de provedor).

## Consequencias
- Todo codigo em TypeScript.
- Banco relacional unico no MVP.
- Deploy inicial via Docker Compose; nuvem na Fase 7.

## Alternativas avaliadas
- Microservicos: rejeitado (complexidade prematura, custo operacional alto).
- Python/Django: rejeitado (quebra a unica linguagem TypeScript).
- MongoDB: rejeitado (dados relacionais predominam; Prisma funciona melhor com SQL).
