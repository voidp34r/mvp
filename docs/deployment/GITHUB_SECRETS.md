# Segredos do GitHub (GitHub Secrets)

Este documento lista os segredos necessarios no GitHub para o CI/CD do Command Center.

## Como adicionar segredos no GitHub

1. Acesse o repositorio no GitHub
2. Vaya em Settings > Secrets and variables > Actions
3. Clique em New repository secret
4. Adicione cada segredo listado abaixo

## Secrets obrigatorios

| Nome do Secret | Descricao | Exemplo | Como obter |
|----------------|-----------|---------|------------|
| GHCR_TOKEN | Token de acesso ao GitHub Container Registry (ghcr.io) | ghp_xxxxxxxxxxxx | GitHub > Settings > Developer settings > Personal access tokens > Fine-grained token com permissao de escrever pacotes |
| NVIDIA_NIM_API_KEY | Chave de API da NVIDIA NIM | nvapi-xxxxxxxxxxxx | https://build.nvidia.com/ > API Keys > Create API Key |
| INTEGRATION_ENCRYPTION_KEY | Chave de criptografia para credenciais de integracao (32 bytes base64) | base64encoded32byteskey | Gere com: openssl rand -base64 32 |
| AUTH_SECRET | Segredo para sessao de autenticacao | aleatorio-seguro-aqui | Gere com: openssl rand -hex 32 |
| SESSION_SECRET | Segredo de sessao | aleatorio-seguro-aqui | Gere com: openssl rand -hex 32 |

## Secrets opcionais (producao)

| Nome do Secret | Descricao |
|----------------|-----------|
| DATABASE_URL | String de conexao PostgreSQL de producao |
| REDIS_URL | String de conexao Redis de producao |
| API_BASE_URL | URL base da API em producao |
| FRONTEND_URL | URL do frontend em producao |

## Como gerar cada segredo

### GHCR_TOKEN (GitHub Container Registry)
1. Acesse https://github.com/settings/tokens
2. Clique em Generate new token (classic) ou Fine-grained tokens
3. Para fine-grained: selecione seu repositorio, permissoes de pacotes (write)
4. Copie o token gerado
5. Adicione como secret GHCR_TOKEN no repositorio

### NVIDIA_NIM_API_KEY
1. Acesse https://build.nvidia.com/
2. Faça login com sua conta NVIDIA
3. Vaya em API Keys > Create API Key
4. Copie a chave gerada (comeca com nvapi-)
5. Adicione como secret NVIDIA_NIM_API_KEY no repositorio

### INTEGRATION_ENCRYPTION_KEY
Execute no terminal:
```bash
openssl rand -base64 32
```
Copie o resultado e adicione como secret INTEGRATION_ENCRYPTION_KEY.

### AUTH_SECRET e SESSION_SECRET
Execute no terminal:
```bash
openssl rand -hex 32
```
Copie o resultado e adicione como secret AUTH_SECRET e SESSION_SECRET.

## Variaveis de ambiente do GitHub Actions

Além dos secrets, algumas variaveis podem ser configuradas como Actions Variables (Settings > Secrets and variables > Actions > Variables):

| Nome da Variavel | Descricao | Valor exemplo |
|------------------|-----------|---------------|
| REGISTRY_URL | URL do registry de imagens | ghcr.io |
| REGISTRY_USER | Usuario do registry | seu-usuario-github |
| NVIDIA_NIM_BASE_URL | URL base da API NIM | https://integrate.api.nvidia.com/v1 |
| NVIDIA_NIM_MODEL | Modelo da NIM | nvidia/nemotron-3.5-super-vl-120b-a12b |

## Exemplo de fluxo completo

1. Crie todos os secrets listados acima
2. Faça um push para a branch main
3. O CI rodara automaticamente (lint, typecheck, testes, build)
4. Para deploy manual, use o workflow Deploy com workflow_dispatch
5. Selecione o ambiente (staging ou production) e a tag da imagem

## Seguranca
- Nunca commite segredos no repositorio
- Use .gitignore para ignorar arquivos .env
- Rotacione segredos periodicamente
- Revise quem tem acesso aos secrets nas Settings do repositorio
