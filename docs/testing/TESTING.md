# Estrategia de Testes - Command Center

## Objetivo
Garantir qualidade, seguranca e confiabilidade com automatizacao adequada a cada camada, sem afirmar que testes passaram sem executá-los.

## Pirâmide de testes
1. Testes unitarios (Vitest/Jest) - logica de dominio, utilitarios, validadores.
2. Testes de integracao (Vitest/Jest + Supertest) - API REST, banco (PostgreSQL de teste), filas (Redis).
3. Testes E2E (Playwright) - fluxos criticos do frontend (cadastro, login, tarefas, dashboard).

## Por camada
- Frontend (Next.js): Vitest + React Testing Library + Playwright (E2E).
- Backend (NestJS): Vitest/Jest + Supertest (API), testes de repositorio Prisma com banco de teste.
- Worker: testes de jobs BullMQ.
- Shared/packages: testes unitarios de tipos e utilitarios.

## Ferramentas
- Vitest (unitario/integracao)
- Jest (alternativa)
- Supertest (testes de API HTTP)
- Playwright (E2E)
- Docker Compose para bancos de teste isolados

## Convenções
- Nomear arquivos: *.test.ts, *.spec.ts, *.e2e.ts
- Testes rodam no CI a cada PR.
- Cobertura minima alvo: 80% (codigo de dominio).
- Nao comitar codigo sem testes para funcionalidades P0.

## CI
- Workflows: lint, typecheck, testes unitarios, testes de integracao, build, testes E2E, auditoria de seguranca.
- Falha em testes bloqueia o merge (branch protection).

## Critério de qualidade
Uma funcionalidade esta pronta quando:
- Possui testes unitarios e de integracao passando.
- Lint e typecheck passam.
- Documentacao atualizada.
- Revisao de codigo aprovada.
