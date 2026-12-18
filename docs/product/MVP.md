# Definicao do MVP - Command Center

## Objetivo do MVP
Entregar a fundacao da plataforma com autenticacao, usuarios, configuracoes, dashboard basico e gestao de tarefas/projetos. Tudo rodando localmente com Docker Compose, pronto para evolucao.

## Escopo (P0 - essencial para o MVP)

### 1. Autenticacao e usuarios
- Cadastro, login, logout
- Verificacao de e-mail
- Redefinicao de senha
- Perfil do usuario e alteracao de senha
- Gerenciamento e encerramento of sessions (sessoes)
- RBAC basico (admin / usuario)
- Protecao contra forca bruta e rate limiting
- Auditoria de autenticacao

Decisao confirmada: provedor gerenciado/OpenID Connect (ex: Auth0, Clerk ou Keycloak auto-hospedado) - nao implementar criptografia/protocolos de auth manualmente.

### 2. Configuracoes do usuario
- Dados pessoais, idioma, tema claro/escuro, fuso horario, formato de datas
- Preferencas de notificacoes e dashboard

### 3. Dashboard principal (basico)
- Visao geral do dia, tarefas prioritarias e atrasadas
- Proximas reunioes, projetos ativos, notificacoes
- Ultima sincronizacao, estados de carregamento/erro

### 4. Gestao de tarefas
- CRUD de tarefas, prioridades, status, categorias, tags
- Datas de vencimento, subtarefas, checklist
- Visualizacao Kanban e lista
- Filtros e ordenacao

### 5. Gestao de projetos
- Cadastro de projetos, descricao, status, prioridades, marcos
- Tarefas vinculadas, indicadores de progresso
- Visualizacao Kanban

## Fora do escopo do MVP (P1/P2)
- IA com NVIDIA NIM (Fase 5)
- Integracao com e-mail, GitHub, calendario (Fase 4)
- Pesquisa global semantica (Fase 4)
- Documentos e catalogo de conhecimento (Fase 4/P2)
- Notificacoes avancadas, exportacao de dados, exclusao de conta
- Login social, MFA, deploy em nuvem

## Criterios de aceitacao do MVP
- Ambiente local sobe com docker compose up -d
- Cadastro/login/logout funcionam com verificacao de e-mail
- Usuario pode criar, editar, excluir e listar tarefas (Kanban + lista)
- Usuario pode criar projetos e vincular tarefas
- Dashboard exibe tarefas prioritarias/atrasadas e notificacoes
- Testes unitarios e de integracao passam
- Lint, typecheck e build passam no CI

## Dependencias
- Fase 0 concluida (arquitetura e stack definidas)
- Docker e Docker Compose instalados localmente
- Conta em provedor de autenticacao (ou Keycloak local)

## Riscos
- Escolha do provedor de auth pode gerar lock-in cedo - mitigacao: abstrair porta de auth no backend.
- Baixo custo operacional inicial - evitar servicos pagos no MVP.

## Definition of Done (DoD)
Todos os criterios de aceitacao atendidos, documentacao atualizada e PR mergeado na main.
