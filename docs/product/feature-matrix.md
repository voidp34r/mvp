# Matriz de funcionalidades - Command Center

Classificacao:
- P0: Essencial para o MVP
- P1: Importante apos o MVP
- P2: Evolucao futura

## 3.1 Autenticacao e usuarios
| Funcionalidade | Prio | Fase | Observacoes |
|---|---|---|---|
| Cadastro de usuario | P0 | 2 | Provedor gerenciado/OIDC |
| Login / Logout | P0 | 2 | Sessoes seguras |
| Verificacao de e-mail | P0 | 2 | |
| Recuperacao/redefinicao de senha | P0 | 2 | |
| Perfil do usuario | P0 | 2 | |
| Alteracao de senha | P0 | 2 | |
| Gerenciamento de sessoes | P0 | 2 | Encerrar sessoes ativas |
| MFA | P1 | 2/6 | |
| Login social | P2 | 6 | Quando aplicavel |
| RBAC | P0 | 2 | admin / usuario |
| Protecao forca bruta | P0 | 2 | Rate limiting |
| Auditoria de autenticacao | P0 | 2 | Logs |

## 3.2 Configuracoes do usuario
| Funcionalidade | Prio | Fase |
|---|---|---|
| Dados pessoais | P0 | 2 |
| Idioma | P1 | 2 |
| Tema claro/escuro | P0 | 2 | Padrao MacOS |
| Fuso horario / formato de datas | P1 | 2 |
| Preferencas de notificacoes | P0 | 2 |
| Preferencas do dashboard | P1 | 3 |
| Configuracao de integracoes | P1 | 4 |
| Preferencas de IA | P2 | 5 |
| Historico de atividades | P1 | 2 |
| Dispositivos e sessoes | P1 | 2 |
| Exportacao de dados | P2 | 6 |
| Exclusao de conta | P2 | 6 |

## 3.3 Dashboard principal
| Funcionalidade | Prio | Fase |
|---|---|---|
| Visao geral do dia | P0 | 3 |
| Resumo inteligente | P1 | 3/5 |
| Tarefas prioritarias e atrasadas | P0 | 3 |
| Proximas reunioes | P1 | 3 |
| Projetos ativos | P0 | 3 |
| Pendencias importantes | P0 | 3 |
| Notificacoes | P0 | 3 |
| Indicadores de produtividade | P1 | 3 |
| Acoes rapidas | P1 | 3 |
| Widgets configuraveis / reorganizacao | P2 | 3 |
| Filtros e pesquisa | P1 | 3 |
| Atualizacao automatica e manual | P1 | 3 |
| Estados de carregamento/erro | P0 | 3 |
| Ultima sincronizacao | P0 | 3 |

## 3.4 Gestao de tarefas
| Funcionalidade | Prio | Fase |
|---|---|---|
| CRUD de tarefas | P0 | 3 |
| Prioridades, status, categorias, tags | P0 | 3 |
| Datas de vencimento | P0 | 3 |
| Subtarefas, checklist | P0 | 3 |
| Comentarios, anexos | P1 | 3 |
| Historico de alteracoes | P1 | 3 |
| Tarefas recorrentes | P1 | 3 |
| Filtros e ordenacao | P0 | 3 |
| Kanban, lista, calendario | P0 / P1 | 3 | Calendario = P1 |
| Criacao a partir de fontes externas | P1 | 4 |
| IA sugere tarefas (sujeito a confirmacao) | P2 | 5 |

## 3.5 Gestao de projetos
| Funcionalidade | Prio | Fase |
|---|---|---|
| Cadastro de projetos | P0 | 3 |
| Descricao, objetivos, status, prioridades | P0 | 3 |
| Marcos | P1 | 3 |
| Tarefas vinculadas | P0 | 3 |
| Documentos associados | P1 | 4 |
| Historico de atividades | P1 | 3 |
| Indicadores de progresso | P0 | 3 |
| Kanban, Timeline | P0 / P1 | 3 |
| GitHub Issues e PRs | P1 | 4 |

## 3.6 Documentos e conhecimento
| Funcionalidade | Prio | Fase |
|---|---|---|
| Catalogo de documentos | P1 | 4 |
| Pesquisa, filtros, tags, metadados | P1 | 4 |
| Visualizacao | P1 | 4 |
| Historico de sincronizacao | P1 | 4 |
| Rastreabilidade tarefas/projetos | P1 | 4 |
| Links para documentos originais | P1 | 4 |

## 3.7 Inteligencia Artificial (NVIDIA NIM)
| Funcionalidade | Prio | Fase |
|---|---|---|
| Chat contextual | P2 | 5 |
| Resumo diario / de documentos | P2 | 5 |
| Extracao de tarefas (sujeito a confirmacao) | P2 | 5 |
| Classificacao de prioridades | P2 | 5 |
| Pesquisa semantica | P2 | 5 |
| Abstraca de provedores, controle de tokens, rate limits, retry | P2 | 5 |
| Protecao prompt injection, validacao de saida, dados sensiveis | P2 | 5 |

## 3.8 Integracoes (conectores)
| Funcionalidade | Prio | Fase |
|---|---|---|
| Arquitetura de conectores | P1 | 4 |
| Autenticacao e credenciais seguras | P1 | 4 |
| Sincronizacao inicial e incremental | P1 | 4 |
| Tratamento de falhas e rate limits | P1 | 4 |
| Registro de execucao, status, revogacao | P1 | 4 |
| Reconciliacao e prevencao de duplicidade | P1 | 4 |
| Leitura priorizada no MVP | P1 | 4 |

## 3.9 Notificacoes
| Funcionalidade | Prio | Fase |
|---|---|---|
| Central de notificacoes, nao lidas | P0 | 3 |
| Alertas de tarefas e reunioes | P1 | 3 |
| Falhas de sincronizacao | P1 | 4 |
| Preferencas por categoria | P1 | 2 |
| Marcar como lida, historico | P0 | 3 |

## 3.10 Pesquisa global
| Funcionalidade | Prio | Fase |
|---|---|---|
| Pesquisa em tarefas, projetos, documentos, e-mails, atividades | P1 | 4 |
| Textual e semantica | P2 | 4/5 |
| Permissoes antes de retornar resultados | P1 | 4 |

## Decisoes confirmadas vs. hipoteses
- Confirmado: monolito modular, Next.js + NestJS + PostgreSQL + Prisma, provedor de auth gerenciado, IA via NVIDIA NIM, integracoes de leitura primeiro.
- Hipotese: qual provedor de auth especifico (Auth0/Clerk/Keycloak) - validar na Fase 1.
