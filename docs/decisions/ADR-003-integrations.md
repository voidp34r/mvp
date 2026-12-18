# ADR-003: Arquitetura de Integracaoes (Conectores)

## Status
Aceito (recomendacao)

## Contexto
O Command Center consolida e-mails, chats, arquivos, documentos, GitHub Issues/PRs/repositorios. Cada conector precisa de autenticacao, gerenciamento seguro de credenciais, sincronizacao inicial e incremental, tratamento de falhas, controle de rate limits, registro de execucao, status, revogacao, reconciliacao e prevencao de duplicidade.

## Decisao
Arquitetura de conectores baseada em porta/adaptador no backend. Cada conector implementa uma interface comum:

- autenticar()
- sincronizarInicial()
- sincronizarIncremental()
- tratarFalha()
- registrarExecucao()
- revogarAcesso()
- reconciliarDados()

Prioridade: integracaoes de leitura primeiro no MVP.
Credenciais armazenadas criptografadas (cofre de segredos/variáveis de ambiente), nunca em texto puro.

## Justificativa
- Padroniza conectores e facilita adicao de novos servicos.
- Leitura primeiro reduz risco e escopo de permissoes.
- Respeita APIs oficiais, autenticacao apropriada e permissoes minimas.
- Nao presume acesso irrestrito a dados corporativos.

## Vantagens
- Conectores independentes e substituiveis.
- Registro de execucao e status para observabilidade.
- Prevencao de duplicidade via IDs de origem.

## Desvantagens
- Complexidade de manter adaptadores para varias APIs.
- Rate limits externos exigem controle e backoff.

## Consequencias
- Tabela de integracoes e credenciais no banco.
- Logs de execucao por conector.
- Webhooks/polling definidos por conector.

## Integracoes previstas
- GitHub (Issues, PRs, repositorios) - API oficial
- E-mail (IMAP/Grafico) - avaliar
- Calendario - avaliar
