# Guia de Deploy e Operacao - Command Center

## Visao geral
Este documento descreve o processo de deploy, configuracao de ambiente e operacao do Command Center em producao.

## Estrutura de deploy
O projeto utiliza Docker multi-stage build para cada aplicacao:
- apps/web/Dockerfile - Frontend Next.js
- apps/api/Dockerfile - API NestJS
- apps/worker/Dockerfile - Worker BullMQ

Imagens sao armazenadas no GitHub Container Registry (ghcr.io).

## Variaveis de ambiente de producao
Copie .env.example para .env e preencha todos os valores antes do deploy.

Variaveis obrigatorias em producao:
- DATABASE_URL - Conexao PostgreSQL
- REDIS_URL - Conexao Redis
- NVIDIA_NIM_API_KEY - Chave da API NVIDIA NIM
- INTEGRATION_ENCRYPTION_KEY - Chave de criptografia (32 bytes base64)
- AUTH_SECRET - Segredo de autenticacao
- SESSION_SECRET - Segredo de sessao

## Pipeline de CI/CD
O fluxo de deploy esta em .github/workflows/deploy.yml.

Etapas:
1. Build das imagens Docker (multi-stage)
2. Push para ghcr.io
3. Deploy para ambiente (staging ou produção)
4. Verificacao de health check
5. Notificacao de status

## Health checks
A API expõe endpoint de health check via TerminusModule:
GET /api/health

Retorna status dos servicos (banco, redis) e timestamp.

## Estrategia de rollback
Em caso de falha no deploy:
1. Reverter a imagem para a versao anterior no ghcr.io
2. Reexecuta o pipeline de deploy com a tag anterior
3. Verificar health checks apos o rollback
4. Investigar logs de erro

## Variaveis de ambiente (producao)
| Variavel | Descricao | Obrigatorio |
|----------|-----------|-------------|
| NODE_ENV | Ambiente (production) | Sim |
| PORT | Porta da aplicacao | Sim |
| DATABASE_URL | String de conexao PostgreSQL | Sim |
| REDIS_URL | String de conexao Redis | Sim |
| NVIDIA_NIM_API_KEY | Chave API NVIDIA NIM | Sim |
| NVIDIA_NIM_BASE_URL | URL base da API NIM | Nao |
| NVIDIA_NIM_MODEL | Modelo a ser usado | Nao |
| INTEGRATION_ENCRYPTION_KEY | Chave criptografia credenciais | Sim |
| AUTH_SECRET | Segredo de autenticacao | Sim |
| SESSION_SECRET | Segredo de sessao | Sim |

## Monitoramento
- Logs estruturados em JSON (LoggerService)
- Metricas HTTP (TelemetryInterceptor)
- Health checks (/api/health)
- Eventos de seguranca auditados

## Seguranca
- Cabecalhos de seguranca (CSP, X-Frame-Options, etc.)
- Credenciais criptografadas em repouso (AES-256-GCM)
- Nao armazenar segredos no repositorio
- Usar GitHub Secrets para variaveis sensiveis
