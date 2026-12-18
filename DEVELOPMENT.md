# Guia de Desenvolvimento - Command Center

## Visão geral
Este guia explica como configurar e rodar o ambiente de desenvolvimento local do Command Center.

## Pré-requisitos
- Node.js >= 20
- npm >= 10
- Docker + Docker Compose
- Docker Desktop com Kubernetes ativado
- Git
- Visual Studio Code (recomendado)
- kubectl (opcional, incluído no Docker Desktop)

## Configuração inicial

### 1. Clone o repositório
```bash
git clone https://github.com/voidp34r/mvp.git
cd mvp
```

### 2. Copie os arquivos de ambiente
```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/worker/.env.example apps/worker/.env
cp apps/web/.env.example apps/web/.env
```

3. Preencha os valores de segurança (AUTH_SECRET, NVIDIA_NIM_API_KEY, GHCR_TOKEN, etc.)

### 4. Instale dependências
```bash
npm install
```

### 5. Suba a infraestrutura local
```bash
docker compose -f infra/docker-compose.yml up -d
```

6. Verifique que Postgres (5432) e Redis (6379) estão rodando.

## Autenticação local (desenvolvimento)
Para testes locais, o sistema suporta autenticação básica via variáveis de ambiente:

- Usuário: `void`
- Senha: `admin`

Essas credenciais já estão configuradas nos arquivos `.env.example`.

**IMPORTANTE:** Esta autenticação básica é APENAS para desenvolvimento local. Em produção, use um provedor OIDC (Auth0, Clerk, Keycloak) conforme definido na ADR-002.

## Scripts disponíveis (raiz)
| Script | Descrição |
|--------|-----------|
| `npm run dev:web` | Roda o frontend Next.js (porta 3000) |
| `npm run dev:api` | Roda a API NestJS (porta 3001) |
| `npm run dev:worker` | Roda o worker BullMQ |
| `npm run lint` | Executa ESLint em todos os workspaces |
| `npm run typecheck` | Executa TypeScript em todos os workspaces |
| `npm run test` | Executa testes em todos os workspaces |
| `npm run build` | Faz build de todos os workspaces |
| `npm run test:all` | Roda todos os testes em todos os workspaces |

## Scripts VS Code Tasks
| Task | Descrição |
|------|-----------|
| `infra:up` | Sobe Docker Compose (Postgres + Redis) |
| `infra:down` | Para Docker Compose |
| `lint:all` | Executa ESLint em todos os workspaces |
| `typecheck:all` | Executa TypeScript em todos os workspaces |
| `test:all` | Executa testes em todos os workspaces |
| `build:all` | Faz build de todos os workspaces |
| `k8s:apply-dev` | Aplica manifests Kubernetes (ambiente dev) |
| `k8s:apply-prod` | Aplica manifests Kubernetes (ambiente prod) |
| `k8s:rollout-status` | Verifica status do rollout no Kubernetes |

## Estrutura de pastas
- `apps/web` - Frontend Next.js
- `apps/api` - API NestJS
- `apps/worker` - Worker BullMQ
- `packages/shared` - Tipos e contratos compartilhados
- `packages/ui` - Design system (shadcn/ui)
- `packages/config` - Configurações compartilhadas (tsconfig base)
- `infra/` - Docker Compose
- `k8s/` - Manifes Kubernetes (base, overlays/dev, overlays/prod)
- `docs/` - Documentação técnica e de produto
- `scripts/` - Scripts de automação
- `tests/` - Testes de integração/E2E compartilhados
- `.github/workflows/` - CI/CD pipelines (lint, typecheck, test, build, deploy, release)

## Convenções de código
- TypeScript em todo o repositório
- ESLint + Prettier (formatação automática ao salvar no VS Code)
- Conventional Commits para mensagens de commit
- Nomes de arquivos em kebab-case, classes/interfaces em PascalCase
- Segredos somente em `.env` (nunca commitar)

## Fluxo de trabalho (GitFlow)
- `main`: versão estável
- `develop`: branch de integração
- `feature/*`: novas funcionalidades
- PR obrigatório, revisão e CI verde antes do merge

## Testes
- Unitários: Vitest/Jest
- Integração: Supertest (API) + banco de teste isolado
- E2E: Playwright (fluxos críticos do frontend)

## Segurança
- Nunca commitar `.env` ou credenciais
- Variáveis sensíveis somente no ambiente de execução
- Reportar vulnerabilidades por e-mail privado (SECURITY.md)

## IA (NVIDIA NIM)
- Configure `NVIDIA_NIM_API_KEY` em `apps/api/.env`
- O Free Tier tem limites de requisições/tokens; use com controle
- Chave já configurada em `.env.example` para testes

## Solução de problemas
- `docker compose -f infra/docker-compose.yml logs` para logs da infra
- `npm run typecheck` para erros de tipo
- `npm run lint --fix` para corrigir formatação automaticamente
- Para testar login local: usuário `void`, senha `admin`
- `kubectl get pods -n command-center` para verificar pods no Kubernetes
- `kubectl logs -n command-center deployment/command-center-api` para logs da API no k8s

## Debug com VS Code (F5)

O arquivo `.vscode/launch.json` configura depuração para:

- **Web (Next.js)**: Debug do frontend na porta 3000
- **API (NestJS)**: Debug do backend na porta 3001
- **Worker**: Debug do worker BullMQ
- **Tests (Vitest)**: Debug de testes unitários
- **Attach to API (Docker)**: Anexar debug a container rodando

### Para usar:
1. Abra o VS Code na pasta do projeto
2. Vá na aba de Debug (ícone de borboleta)
3. Selecione a configuração desejada (ex: "Debug API (NestJS)")
4. Pressione F5

### Para depurar no Kubernetes:
1. Instale a extensão Kubernetes no VS Code
2. Conecte ao cluster do Docker Desktop
3. Use `kubectl port-forward` para acessar serviços locais:
   ```bash
   kubectl port-forward deployment/command-center-api 3001:3001 -n command-center
   kubectl port-forward deployment/command-center-web 3000:3000 -n command-center
   ```
4. Configure o launch.json para apontar para localhost com port forwarding

## Deploy no Kubernetes (Docker Desktop)

### Ambiente de desenvolvimento (local)
```bash
kubectl apply -k k8s/overlays/dev
```

### Ambiente de produção
```bash
kubectl apply -k k8s/overlays/prod
```

### Verificar deploy
```bash
kubectl get all -n command-center
kubectl rollout status deployment/command-center-api -n command-center
kubectl rollout status deployment/command-center-web -n command-center
kubectl rollout status deployment/command-center-worker -n command-center
```

### Acessar serviços localmente
```bash
kubectl port-forward deployment/command-center-api 3001:3001 -n command-center
kubectl port-forward deployment/command-center-web 3000:3000 -n command-center
```

### Ver logs
```bash
kubectl logs -n command-center deployment/command-center-api
kubectl logs -n command-center deployment/command-center-web
kubectl logs -n command-center deployment/command-center-worker
```

## CI/CD (GitHub Actions)

### Workflows disponíveis:
- `.github/workflows/ci.yml` - Lint, typecheck, testes, build, segurança
- `.github/workflows/cd.yml` - Deploy para Kubernetes (dev/produção)
- `.github/workflows/release.yml` - Release automática com tag

### Secrets necessários no GitHub:
- `GHCR_TOKEN` - Token para GitHub Container Registry
- `NVIDIA_NIM_API_KEY` - Chave da API NVIDIA NIM
- `INTEGRATION_ENCRYPTION_KEY` - Chave de criptografia
- `AUTH_SECRET` - Segredo de autenticação
- `SESSION_SECRET` - Segredo de sessão
- `KUBE_CONFIG` - Configuração do cluster Kubernetes (base64)

## Docker Compose (infraestrutura local)

Arquivo: `infra/docker-compose.yml`

Serviços:
- `postgres` - Banco de dados PostgreSQL (porta 5432)
- `redis` - Cache e filas (porta 6379)

### Comandos úteis:
```bash
docker compose -f infra/docker-compose.yml up -d      # Subir
docker compose -f infra/docker-compose.yml down       # Parar
docker compose -f infra/docker-compose.yml logs       # Ver logs
docker compose -f infra/docker-compose.yml ps         # Ver status
```

## Documentação adicional
- `docs/deployment/DEPLOY.md` - Guia de deploy
- `docs/deployment/GITHUB_SECRETS.md` - Segredos do GitHub
- `docs/architecture/ARCHITECTURE.md` - Arquitetura de software
- `docs/decisions/ADR-001-stack.md` - Decisão de stack
- `docs/decisions/ADR-002-auth.md` - Decisão de autenticação
- `docs/decisions/ADR-003-integrations.md` - Decisão de integrações
- `docs/decisions/ADR-004-ai-nim.md` - Decisão de IA com NVIDIA NIM
- `docs/decisions/ADR-005-security.md` - Decisão de segurança
- `docs/decisions/ADR-006-repo-structure.md` - Decisão de estrutura do repositório

## Suporte
Para dúvidas, abra uma issue no repositório GitHub.
