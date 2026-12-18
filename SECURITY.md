# Politica de Seguranca - Command Center

## Versoes suportadas
| Versao | Suportada |
|--------|-----------|
| 0.1.x (dev) | Sim |

## Reportar uma vulneracao
Nao abra issues publicas para vulneracoes de seguranca.
Envie um e-mail privado para o mantenedor com:
- Descricao da vulneracao
- Passos para reproduzir
- Impacto e versao afetada
- Possivel mitigacao (se souber)

Resposta prevista em ate 5 dias uteis.

## Padroes adotados
- OWASP ASVS e OWASP Top 10.
- Secure by Default e Defense in Depth.
- Autenticacao via provedor gerenciado/OpenID Connect (sem senhas no banco).
- Autorizacao por recurso (RBAC).
- Criptografia em transito (TLS).
- Segredos apenas em variaveis de ambiente / .env (nunca no repositorio).
- Tokens de integracao criptografados em repouso quando aplicavel.
- Rate limiting e protecao contra forca bruta.
- Protecao contra XSS, CSRF, SSRF, SQL Injection.
- Auditoria de acoes sensiveis.
- Politica de retencao, exclusao e minimizacao de dados.
- Conteudos externos tratados como entradas nao confiaveis.

## Analise de dependencias
- Dependabot habilitado (atualizacoes semanais de npm, Docker e GitHub Actions).
- Secret scanning e Code scanning habilitados no GitHub.
- `npm audit` no CI com nivel `high`.

## Agradecimentos
Agradecemos pesquisadores de seguranca pela divulgacao responsavel.
