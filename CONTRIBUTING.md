# Contribuindo - Command Center

## Como contribuir
O Command Center e desenvolvido inicialmente por um unico desenvolvedor com assistencia de agentes de IA. Todas as mudancas devem passar por Pull Request e revisao.

## Fluxo de trabalho (GitFlow)
- `main`: versao estavel em producao.
- `develop`: branch de integracao.
- `feature/*`: novas funcionalidades.
- `fix/*`: correcoes de bugs.
- `release/*`: preparacao de versao.
- `hotfix/*`: correcoes urgentes em producao.

## Padroes de commit
Usar [Conventional Commits](https://www.conventionalcommits.org/):
- `feat: nova funcionalidade`
- `fix: correcao de bug`
- `docs: documentacao`
- `style: formatacao`
- `refactor: refatoracao`
- `test: testes`
- `chore: build / ci / dependencias`

Exemplo: `feat(tasks): adiciona CRUD de tarefas`

## Antes de abrir um Pull Request
1. Crie uma issue no GitHub Projects e vincule ao PR.
2. Crie uma branch a partir de `develop`.
3. Implemente seguindo os padroes de codigo (ESLint + Prettier + TypeScript).
4. Adicione ou atualize testes.
5. Rode `lint`, `typecheck` e `test` localmente.
6. Atualizacao de documentacao quando aplicavel.
7. Abra o PR para `develop` (ou `main` para hotfixes).
8. Aguarde revisao e aprovacao dos status checks do CI.

## Revisao e aprovacao
- PRs obrigatorios para qualquer mudanca.
- Pelo menos uma aprovacao antes do merge.
- Status checks do CI devem estar verdes.
- Nao fazer merge direto na `main` ou `develop`.

## Padroes de codigo
- TypeScript em todo o repositorio.
- ESLint + Prettier para formatacao.
- Nomes em ingles para codigo; portugues permitido em documentacao e mensagens de commit (opcional).
- Sem segredos ou tokens no repositorio (use `.env`).

## Testes
- Testes unitarios (Vitest/Jest), de integracao (Supertest) e E2E (Playwright).
- Cobertura minima alvo: 80% no codigo de dominio.
- Nao afirmar que testes passaram sem executa-los.

## Seguranca
- Reportar vulneracoes por e-mail privado (veja SECURITY.md).
- Nunca commitar credenciais.
- Seguir OWASP ASVS / Top 10.

## Duvidas
Abra uma issue com a label `pergunta` ou use o GitHub Discussions (quando disponivel).
