# ADR-005: Estrategia de Seguranca

## Status
Aceito

## Contexto
Aplicacao lida com dados de trabalho do usuario, integracaoes externas e IA. Deve seguir OWASP ASVS/Top 10, menor privilégio, secure by default, defense in depth.

## Decisao
Adotar camadas de seguranca:
- Autenticacao via provedor gerenciado/OIDC (sem senhas no banco).
- Autorizacao por recurso (RBAC + ABAC leve).
- Validacao de entradas em todas as camadas.
- Criptografia em trânsito (TLS).
- Segredos em variáveis de ambiente/.env (nunca no repositorio).
- Tokens de integracao criptografados em repouso quando aplicavel.
- Rate limiting e protecao contra forca bruta.
- Protecao contra XSS, CSRF, SSRF, SQL Injection.
- Auditoria de acoes sensiveis.
- Politica de retenção, exclusão e minimizacao de dados.
- Conteudos externos tratados como entradas nao confiáveis.

## Justificativa
- Seguranca desde o inicio (requisito).
- Baixo custo: ferramentas open source (OWASP ZAP, secret scanning, code scanning no GitHub).

## Vantagens
- Reduz superficie de ataque.
- Conformidade com politicas organizacionais e privacidade.

## Desvantagens
- Overhead de implementacao de controles de seguranca.
- Manutencao de dependencias e varreduras.

## Consequencias
- .env.example no repositorio, .env no .gitignore.
- Dependabot, secret scanning, code scanning habilitados no GitHub.
- Logs de auditoria para acoes sensiveis.
