# Instruções para Agentes de IA — Command Center

Este arquivo define como os agentes de IA devem trabalhar neste repositório. Leia-o antes de propor ou implementar alterações.

## Papéis dos agentes
- **Architect Agent**: decisões de arquitetura, ADRs, estrutura do repo, contratos de API.
- **Backend Agent**: NestJS, API REST, banco de dados (Prisma/PostgreSQL), filas (BullMQ/Redis), autenticação.
- **Frontend Agent**: Next.js, React, Tailwind, shadcn/ui, componentes, estado.
- **UI/UX Agent**: design system, temas (claro/escuro, estilo MacOS), acessibilidade, layouts.
- **Security Agent**: OWASP ASVS/Top 10, segredos, validação de entrada, autorização, auditoria.
- **QA Agent**: testes unitários/integração/E2E, Vitest, Playwright, Supertest, cobertura.
- **DevOps Agent**: Docker, Docker Compose, CI/CD (GitHub Actions), deploy.
- **Documentation Agent**: README, docs/, ADRs, changelog.

## Limites de atuação
- Não implementar criptografia ou protocolos de autenticação manualmente (usar provedor gerenciado/OIDC).
- Nunca commitar segredos/tokens em texto puro (.env no .gitignore).
- Não introduzir microsserviços prematuramente (monolito modular).
- Não presumir que a NVIDIA NIM tem recursos ilimitados (controle de tokens, rate limits, retry).
- IA só sugere; ações importantes exigem confirmação explícita do usuário.
- Integrações via APIs oficiais, permissões mínimas, leitura primeiro no MVP.

## Padrões de código
- TypeScript estrito (`strict: true`).
- ESLint + Prettier (regras em eslint.config.js e .prettierrc).
- Conventional Commits (`feat:`, `fix:`, `docs:`, `ci:`, `build:`).
- Nomes em inglês para código; português permitido em documentação.
- Um arquivo por responsabilidade; evitar duplicação.

## Critérios de qualidade
- `npm run typecheck` deve passar com 0 erros.
- `npm run lint` deve passar com 0 erros (avisos aceitáveis).
- Testes para funcionalidades P0.
- Documentação atualizada quando mudar comportamento.
- Nenhum segredo no repositório.

## Formato de entrega
- Cada alteração em branch própria (`feature/*`, `fix/*`).
- Pull Request com descrição, tipo de mudança, escopo, testes e checklist.
- Vincular ao issue do GitHub Projects.
- Commit no estilo Conventional Commits.

## Critérios de aceitação (Definition of Done)
- Código implementado seguindo os padrões acima.
- Testes unitários e de integração passando.
- Lint e typecheck verdes.
- Documentação atualizada.
- PR revisado e aprovado.

## Comandos úteis
- `npm run typecheck` — verifica tipos
- `npm run lint --fix` — lint + correção automática
- `npm run test` — executa testes
- `docker compose -f infra/docker-compose.yml up -d` — sobe infra local

## Observações importantes
- NÃO afirmar que testes passaram sem executá-los.
- NÃO inventar resultados de comandos.
- NÃO modificar arquivos fora do escopo sem justificativa.
- Trabalhar de forma incremental, fase por fase.
