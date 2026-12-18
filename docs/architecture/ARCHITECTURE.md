ARQUITETURA DE SOFTWARE - COMMAND CENTER

Visao geral: Monolito modular, pragmático e preparado para crescimento. Sem microservicos prematuros.

Principios: Separacao de preocupacoes por dominio, baixo acoplamento, contratos claros (OpenAPI), seguro por padrao, observabilidade integrada.

Camadas:
1. Apresentacao (Frontend) - Next.js + React + TypeScript, Tailwind CSS + shadcn/ui + Radix UI + Lucide Icons.
2. API (Backend) - NestJS + TypeScript, REST + OpenAPI, autenticacao, autorizacao (RBAC), validacao de entrada.
3. Persistencia - PostgreSQL + Prisma ORM.
4. Cache e filas - Redis + BullMQ.
5. Infraestrutura - Docker + Docker Compose local.

Modulos (dominios): auth, users, tasks, projects, documents, integrations, ai, notifications, search.

Comunicacao:
- Frontend <-> API: REST/JSON sobre HTTPS
- API <-> Banco: Prisma (PostgreSQL)
- API <-> Redis: BullMQ filas
- API <-> Provedores externos: APIs oficiais (leitura primeiro)
- API <-> NVIDIA NIM: API de inferencia (com abstracao de provedor)

Observabilidade: OpenTelemetry (traces/metricas), logs estruturados, health checks (/health), metricas de uso de IA (tokens, custo, latencia).

Seguranca: OWASP ASVS / Top 10, criptografia em transito (TLS), segredos nunca no repositorio, validacao de entradas, autorizacao por recurso, rate limiting, protecao CSRF/XSS/SSRF/SQL Injection.

Custo operacional: Baixo inicial, tudo rodando localmente com Docker Compose e ferramentas open source. NVIDIA NIM Free Tier com controle de tokens e rate limits.

Diagrama (texto):
[Usuario] <--> [Next.js Frontend] <--> [NestJS API] <--> [PostgreSQL]
                                  |--> [Redis/BullMQ]
                                  |--> [NVIDIA NIM API]
                                  |--> [APIs externas (leitura)]

Decisoes de arquitetura:
- ADR-001: Stack de tecnologia
- ADR-002: Estrategia de autenticacao
- ADR-003: Arquitetura de integracaoes
- ADR-004: Estrategia de IA com NVIDIA NIM
- ADR-005: Estrategia de seguranca
- ADR-006: Estrutura do repositorio
