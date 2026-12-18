# ADR-002: Estrategia de Autenticacao

## Status
Aceito (recomendacao)

## Contexto
O produto requer login, logout, cadastro, recuperacao de senha, MFA, login social, RBAC, protecao contra forca bruta, rate limiting e auditoria. A diretriz e evitar implementar criptografia e protocolos de autenticacao manualmente.

## Decisao
Usar um provedor gerenciado de identidade ou OpenID Connect (ex: Auth0, Clerk ou Keycloak auto-hospedado), abstraindo a porta de autenticacao no backend via interface de dominio.

- Provedor gerenciado (Auth0/Clerk) para rapidez e menor custo operacional inicial.
- Keycloak auto-hospedado como alternativa para controle total de dados (auto-hospedado com Docker Compose).
- Backend expõe apenas uma interface de auth; implementacao concreta esta por tras de um adaptador.

## Justificativa
- Nao reinventar criptografia/protocolos de auth (requisito explicitado).
- Provedor gerenciado reduz tempo de mercado e carga de seguranca.
- Abstracao permite trocar de provedor sem afetar o dominio.
- Permissoes minimas e conformidade com politicas organizacionais.

## Vantagens
- Seguranca delegada a especialistas.
- MFA, login social, recuperacao de senha prontos.
- Auditoria de autenticacao via provedor.

## Desvantagens
- Custo do provedor em escalacao (avaliar Free Tier).
- Dependencia de terceiro (mitigacao: abstraçao de porta).

## Consequencias
- Nenhuma senha armazenada no banco da aplicacao.
- Tokens de sessão gerenciados pelo provedor.
- A aplicacao armazena apenas identificador de usuario e perfil.

## Alternativas avaliadas
- Auth propriado: rejeitado (risco de seguranca, criptografia manual proibida).
