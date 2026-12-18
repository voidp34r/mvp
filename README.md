# Command Center

Plataforma inteligente de produtividade e gestão do trabalho — centraliza e-mails, chats, arquivos, documentos, projetos, tarefas, reuniões, calendários, GitHub Issues, Pull Requests e repositórios GitHub em um único painel.

> Em desenvolvimento. Este repositório contém a primeira entrega: analise de visao do produto, definicao do MVP, arquitetura, estrategias e configuracoes de ambiente. Nenhuma funcionalidade de aplicacao foi implementada ainda.

## Sumario
- Visao do produto
- Definicao do MVP
- Recomendacao de stack
- Arquitetura proposta
- Estrutura do repositorio
- Estrategias
- Roadmap
- Como contribuir
- Licenca

## Visao do produto
O Command Center consolida informacoes do trabalho diario em uma plataforma web responsiva, interativa e auto-atualizavel. Prioriza integracao via APIs oficiais, autenticacao apropriada, permissoes minimas e respeito a politicas organizacionais, privacidade e autorizacao.

Veja: docs/product/MVP.md

## Definicao do MVP (Fase 1)
Entrega inicial com: autenticacao, usuarios, configuracoes, dashboard basico, gestao de tarefas (CRUD + Kanban) e projetos. IA e integracoes entram nas fases posteriores.

Veja: docs/product/MVP.md

## Matriz de funcionalidades (P0 / P1 / P2)
Veja: docs/product/feature-matrix.md

## Recomendacao de stack
Monolito modular: Next.js (frontend), NestJS (backend API), TypeScript, PostgreSQL + Prisma, Redis + BullMQ, Docker Compose. Tailwind CSS + shadcn/ui + Radix UI + Lucide. Vitest/Jest + Playwright/Supertest. OpenTelemetry.

Veja: docs/decisions/ADR-001-stack.md

## Arquitetura proposta
Monolito modular com separacao de dominios (auth, tarefas, projetos, documentos, integracoes, IA, notificacoes, pesquisa). Frontend Next.js, API REST NestJS com OpenAPI, PostgreSQL via Prisma, Redis para cache/filas.

Veja: docs/architecture/ARCHITECTURE.md

## Estrutura do repositorio
Monorepo com apps/ (web, api, worker), packages/ (ui, shared, config), infra/, docs/, scripts/, tests/.

Veja: docs/decisions/ADR-006-repo-structure.md

## Estrategias
- Autenticacao: docs/decisions/ADR-002-auth.md
- Integracoes (conectores): docs/decisions/ADR-003-integrations.md
- IA com NVIDIA NIM: docs/decisions/ADR-004-ai-nim.md
- Seguranca: docs/decisions/ADR-005-security.md
- Testes: docs/testing/TESTING.md

## Configuracoes de ambiente
- VS Code: .vscode/ (settings, extensions, launch, tasks)
- GitHub: .github/ (workflows, issue templates, PR template, CODEOWNERS, Dependabot)

## Roadmap
7 fases (Fase 0 ... Fase 7). Veja: docs/roadmap/ROADMAP.md

## Primeiro passo concreto
Configurar o ambiente de desenvolvimento local (Docker Compose + variaveis de ambiente) e criar o commit inicial da fundacao do repositorio (Fase 1).

## Como contribuir
Veja CONTRIBUTING.md (a ser criado na Fase 1).

## Seguranca
Veja SECURITY.md (a ser criado na Fase 1) e docs/security/.

## Licenca
Privado - uso interno.
