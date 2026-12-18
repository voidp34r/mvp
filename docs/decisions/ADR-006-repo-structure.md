# ADR-006: Estrutura do Repositorio (Monorepo)

## Status
Aceito

## Contexto
O projeto e desenvolvido por um unico desenvolvedor com assistencia de IA, com preparação para crescimento. Avaliar utilizacao de monorepo.

## Decisao
Monorepo com a seguinte estrutura:

command-center/
  .vscode/
  .github/
  apps/
    web/       (Next.js frontend)
    api/       (NestJS backend)
    worker/    (BullMQ worker)
  packages/
    ui/        (design system, shadcn/ui)
    shared/    (tipos, contratos, utilitarios compartilhados)
    config/    (configuracoes compartilhadas: eslint, tsconfig, prettier)
  infra/
    docker-compose.yml, Dockerfiles
  docs/
    architecture/, decisions/, api/, security/, product/, deployment/
  scripts/
  tests/

## Responsabilidades
- apps/: aplicacoes executaveis (web, api, worker).
- packages/: bibliotecas compartilhadas entre apps.
- infra/: infraestrutura local (Docker Compose).
- docs/: documentacao tecnica e de produto.
- scripts/: scripts de automação.
- tests/: testes de integracao/E2E compartilhados.

## Justificativa
- Monorepo simplifica compartilhamento de tipos e contratos.
- Unica linguagem (TypeScript) facilita packages compartilhados.
- Facil de particionar no futuro se necessario.
- Baixo custo operacional inicial.

## Consequencias
- Configuracoes compartilhadas em packages/config.
- Tipos e contratos de API em packages/shared.
- Build/deploy por app, com orquestracao na raiz.
