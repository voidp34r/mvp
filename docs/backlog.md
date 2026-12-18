# Backlog Inicial de Issues - Command Center

## Fase 0 - Descoberta e definicao de arquitetura (em andamento)

| Issue | Titulo | Prio | Descricao |
|-------|--------|------|-----------|
| #1 | Definir visao do produto e MVP | P0 | Documentar visao, escopo MVP, criterios de aceitacao (README, docs/product/MVP.md) |
| #2 | Matriz de funcionalidades P0/P1/P2 | P0 | Documentar funcionalidades por prioridade e fase (docs/product/feature-matrix.md) |
| #3 | Recomendacao de stack (ADR-001) | P0 | Next.js, NestJS, TypeScript, PostgreSQL, Prisma, Redis, BullMQ, Docker |
| #4 | Arquitetura de software | P0 | Monolito modular, modulos, comunicacao, observabilidade (docs/architecture/ARCHITECTURE.md) |
| #5 | Estrategia de autenticacao (ADR-002) | P0 | Provedor gerenciado/OIDC, RBAC, rate limiting, auditoria |
| #6 | Arquitetura de integracaoes (ADR-003) | P1 | Conectores, credenciais seguras, sincronizacao leitura primeiro |
| #7 | Estrategia IA com NVIDIA NIM (ADR-004) | P2 | Abstraca de provedor, controle de tokens, prompt injection |
| #8 | Estrategia de seguranca (ADR-005) | P0 | OWASP ASVS/Top 10, segredos, criptografia, auditoria |
| #9 | Estrutura do repositorio (ADR-006) | P0 | Monorepo apps/, packages/, infra/, docs/ |
| #10 | Configuracao VS Code | P1 | settings, extensions, launch, tasks |
| #11 | Configuracao GitHub | P1 | Workflows, issue templates, PR template, CODEOWNERS, Dependabot |
| #12 | Estrategia de testes | P0 | Unitario, integracao, E2E (Vitest, Supertest, Playwright) |
| #13 | Roadmap de implementacao | P0 | 7 fases, objetivos, entregaveis, DoD (docs/roadmap/ROADMAP.md) |

## Fase 1 - Fundacao do repositorio e ambiente de desenvolvimento

| Issue | Titulo | Prio | Descricao |
|-------|--------|------|-----------|
| #14 | Estruturar monorepo e package.json raiz | P0 | apps/web, apps/api, apps/worker, packages/ui, packages/shared, packages/config |
| #15 | Docker Compose local (Postgres + Redis) | P0 | infra/docker-compose.yml com healthchecks |
| #16 | Variaveis de ambiente (.env.example) | P0 | DATABASE_URL, REDIS_URL, auth, NVIDIA NIM |
| #17 | CI workflow (lint, typecheck, test, build, security) | P0 | .github/workflows/ci.yml |
| #18 | CONTRIBUTING.md e SECURITY.md | P1 | Guias de contribuicao e seguranca |

## Criticos (bloqueadores para Fase 2)
- #14 (estrutura do repo) bloqueia #15, #16.
- #15 e #16 bloqueiam desenvolvimento local.
- #17 bloqueia merge de PRs.

## Como usar
Crie essas issues no GitHub Projects do repositorio, associe ao marco correspondente e vincule PRs via Conventional Commits (feat:, fix:, docs:, ci:, build:).
