# Guia de Desenvolvimento - Command Center

## Visao geral
Este guia explica como configurar e rodar o ambiente de desenvolvimento local do Command Center.

## Pré-requisitos
- Node.js >= 20
- npm >= 10
- Docker + Docker Compose
- Git
- Visual Studio Code (recomendado)

## Configuracao inicial
1. Clone o repositorio
2. Copie os arquivos de ambiente:
   ```
   cp .env.example .env
   cp apps/web/.env.example apps/web/.env
   cp apps/api/.env.example apps/api/.env
   cp apps/worker/.env.example apps/worker/.env
   ```
3. Preencha os valores de seguranca (AUTH_SECRET, NVIDIA_NIM_API_KEY, etc.)
4. Instale dependencias:
   ```
   npm install
   ```
5. Suba a infraestrutura local:
   ```
   docker compose -f infra/docker-compose.yml up -d
   ```
6. Verifique que Postgres (5432) e Redis (6379) estao rodando.

## Autenticacao local (desenvolvimento)
Para testes locais, o sistema suporta autenticacao basica via variaveis de ambiente:

- Usuario: `void`
- Senha: `admin`

Essas credenciais ja estao configuradas nos arquivos `.env.example`.

**IMPORTANTE:** Esta autenticacao basica e APENAS para desenvolvimento local. Em producao, use um provedor OIDC (Auth0, Clerk, Keycloak) conforme definido na ADR-002.

## Scripts disponiveis (raiz)
| Script | Descricao |
|--------|-----------|
| `npm run dev:web` | Roda o frontend Next.js (porta 3000) |
| `npm run dev:api` | Roda a API NestJS (porta 3001) |
| `npm run dev:worker` | Roda o worker BullMQ |
| `npm run lint` | Executa ESLint em todos os workspaces |
| `npm run typecheck` | Executa TypeScript no todos os workspaces |
| `npm run test` | Executa testes em todos os workspaces |
| `npm run build` | Faz build de todos os workspaces |

## Estrutura de pastas
- `apps/web` - Frontend Next.js
- `apps/api` - API NestJS
- `apps/worker` - Worker BullMQ
- `packages/shared` - Tipos e contratos compartilhados
- `packages/ui` - Design system (shadcn/ui)
- `packages/config` - Configuracoes compartilhadas (tsconfig base)
- `infra` - Docker Compose
- `docs` - Documentacao tecnica e de produto
- `scripts` - Scripts de automatizacao
- `tests` - Testes de integracao/E2E compartilhados

## Convenções de codigo
- TypeScript em todo o repositorio
- ESLint + Prettier (formatacao automática ao salvar no VS Code)
- Conventional Commits para mensagens de commit
- Nomes de arquivos em kebab-case, classes/interfaces em PascalCase
- Segredos somente em `.env` (nunca commitar)

## Fluxo de trabalho (GitFlow)
- `main`: versao estavel
- `develop`: branch de integracao
- `feature/*`: novas funcionalidades
- PR obrigatorio, revisao e CI verde antes do merge

## Testes
- Unitarios: Vitest/Jest
- Integracao: Supertest (API) + banco de teste isolado
- E2E: Playwright (fluxos críticos do frontend)

## Segurança
- Nunca commitar `.env` ou credenciais
- Variáveis sensíveis somente no ambiente de execução
- Reportar vulnerabilidades por e-mail privado (SECURITY.md)

## IA (NVIDIA NIM)
- Configure `NVIDIA_NIM_API_KEY` em `apps/api/.env`
- O Free Tier tem limites de requisicoes/tokens; use com controle
- Chave ja configurada em `.env.example` para testes

## Solucao de problemas
- `docker compose -f infra/docker-compose.yml logs` para logs da infra
- `npm run typecheck` para erros de tipo
- `npm run lint --fix` para corrigir formatacao automaticamente
- Para testar login local: usuario `void`, senha `admin`
