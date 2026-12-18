#!/bin/bash
set -e

echo "=============================================="
echo "  COMMAND CENTER - Setup Completo"
echo "=============================================="
echo ""

echo "[1/7] Verificando pré-requisitos..."
command -v node >/dev/null 2>&1 || { echo "ERRO: Node.js não encontrado. Instale o Node.js >= 20."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "ERRO: npm não encontrado."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "ERRO: Docker não encontrado."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "ERRO: Docker Compose não encontrado."; exit 1; }
echo "   OK: Node.js $(node --version), npm $(npm --version), Docker, Docker Compose"

echo "[2/7] Copiando arquivos de ambiente..."
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/worker/.env.example apps/worker/.env
cp apps/web/.env.example apps/web/.env 2>/dev/null || true
echo "   OK: Arquivos .env criados"

echo "[3/7] Instalando dependências (npm install)..."
npm install
echo "   OK: Dependências instaladas"

echo "[4/7] Subindo infraestrutura local (Docker Compose)..."
docker compose -f infra/docker-compose.yml up -d
echo "   Aguardando PostgreSQL e Redis ficarem prontos..."
sleep 5
for i in $(seq 1 30); do
  if docker compose -f infra/docker-compose exec -T postgres pg_isready -U commandcenter -d commandcenter >/dev/null 2>&1; then
    echo "   OK: PostgreSQL está pronto"
    break
  fi
  echo "   Aguardando PostgreSQL... ($i/30)"
  sleep 2
done
for i in $(seq 1 30); do
  if docker compose -f infra/docker-compose exec -T redis redis-cli ping >/dev/null 2>&1; then
    echo "   OK: Redis está pronto"
    break
  fi
  echo "   Aguardando Redis... ($i/30)"
  sleep 2
done

echo "[5/7] Rodando typecheck..."
npm run typecheck
echo "   OK: Typecheck passou sem erros"

echo "[6/7] Rodando lint..."
npm run lint
echo "   OK: Lint passou sem erros"

echo ""
echo "=============================================="
echo "  SETUP CONCLUÍDO COM SUCESSO!"
echo "=============================================="
echo ""
echo "=== Credenciais de teste (desenvolvimento local) ==="
echo "  Usuário: void"
echo "  Senha:   admin"
echo ""
echo "=== URLs ==="
echo "  Frontend (Next.js):    http://localhost:3000"
echo "  API (NestJS):          http://localhost:3001"
echo "  API Docs (Swagger):    http://localhost:3001/api/docs"
echo "  PostgreSQL:            localhost:5432"
echo "  Redis:                 localhost:6379"
echo ""
echo "=== Comandos úteis ==="
echo "  npm run dev:web    # Rodar frontend"
echo "  npm run dev:api    # Rodar API"
echo "  npm run dev:worker # Rodar worker"
echo "  docker compose -f infra/docker-compose.yml logs  # Ver logs"
echo "  docker compose -f infra/docker-compose.yml down  # Parar infra"
echo ""
echo "=== Segredos do GitHub (para CI/CD) ==="
echo "  Adicione em Settings > Secrets and variables > Actions:"
echo "  - GHCR_TOKEN"
echo "  - NVIDIA_NIM_API_KEY (já configurado no .env.example)"
echo "  - INTEGRATION_ENCRYPTION_KEY (gere com: openssl rand -base64 32)"
echo "  - AUTH_SECRET (gere com: openssl rand -hex 32)"
echo "  - SESSION_SECRET (gere com: openssl rand -hex 32)"
echo ""
echo "Documentação: docs/deployment/DEPLOY.md"
echo "Segredos:     docs/deployment/GITHUB_SECRETS.md"
echo ""
