# ADR-004: Estrategia de IA com NVIDIA NIM

## Status
Aceito (recomendacao para Fase 5)

## Contexto
Modulo de IA integrado à NVIDIA NIM (Free Tier). Funcionalidades: chat contextual, resumo diario, resumo de documentos, extracao de tarefas, classificacao de prioridades, pesquisa semantica, respostas fundamentadas em fontes. Nao pode executar acoes importantes sem autorizacao explicita do usuario.

## Decisao
Criar abstracao de provedores de LLM no backend, com a NVIDIA NIM como provedor inicial. Controle de tokens, timeouts, retry com backoff, tratamento de rate limits, logs de uso, controle de custos, protecao contra prompt injection, validacao de saidas estruturadas e tratamento seguro de dados sensiveis.

## Justificativa
- NVIDIA NIM Free Tier tem limites de requisicoes, tokens, disponibilidade de modelos e latencia: nao presumir recursos ilimitados.
- Abstracao permite trocar de provedor/modelo.
- Controle de custos e tokens e essencial no Free Tier.
- IA sugere; usuario confirma acoes importantes.

## Vantagens
- Modelo centralizado de uso de IA.
- Controle de tokens e custos visiveis.
- Seguranca: prompt injection e validacao de saida.

## Desvantagens
- Limites do Free Tier podem restringir uso intenso.
- Latencia e disponibilidade do modelo externas.

## Consequencias
- Cada chamada a IA registra tokens, custo, latencia e modelo.
- Saídas validadas antes de usar no dominio.
- Dados sensíveis nao enviados sem consentimento.
- Nenhuma acao importante executada automaticamente.

## Alternativas avaliadas
- Chamada direta da NIM no frontend: rejeitado (expõe chave, sem controle centralizado).
- Varios provedores sem abstracao: rejeitado (acoplamento).
