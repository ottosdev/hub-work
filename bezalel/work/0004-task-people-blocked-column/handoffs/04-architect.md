---
demand: 0004-task-people-blocked-column
from: architect
to: orchestrator
mode: prototype
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: []
verdict: warning
---

# Handoff 04 · architect → orchestrator

## O que foi feito
- Protótipo: [prototype/index.html](../prototype/index.html), um arquivo, sem rede, dados fictícios, tokens OKLCH de `src/app/globals.css`, claro/escuro, estilo seguindo KanbanView/KanbanCard/TaskSheet/ProjectsView (padrões só, sem código copiado).
- Tela 1 Quadro: 5 colunas com Bloqueada entre Revisão e Concluído; estados com card, vazia (migrado), arrastando, solto sem motivo; pessoas no card em duas formas alternáveis (AC-01, 02, 04, 05, 12, 23).
- Tela 2 Nova atividade: campo "Pessoas" vazio, pessoa nova, sugestão "An"→"Ana", preenchido, criada (AC-13, 14, 16, 10).
- Tela 3 Editar atividade: trocar Ana por Carla, "ana" repetida, coluna Bloqueada no seletor, 10 pessoas, erro do validador sem texto novo (AC-06, 15, 17, 18, 19).
- Tela 4 Projetos: 3 abertas, barra e legenda com Bloqueada, OPS aproveitada; "Novo projeto" com MSG-03 (AC-11, 21, 01).
- Textos usados: MSG-02, 03, 04, 05 literais; demais são textos atuais do código. Tudo o que a spec não define está marcado `sugestão`.

## O que não foi feito
- MSG-01 não aparece na UI (só na API; arrastar para outro quadro não é possível na tela).
- AC-03, 07, 08, 09, 20, 22: sem mudança de tela; cobertos no plano.

## Perguntas em aberto
- Q1 cor da Bloqueada, sugestão: ochre. Q2 forma no card, sugestão: iniciais 2 letras + nome no hover. Q3 posição do campo, sugestão: depois de "Prazo". Q4 placeholder "Adicionar pessoa" e opção "+ Adicionar "Nome" (nova pessoa)". Q5 ordem, sugestão: de inclusão. Q6 travar limites na tela (60 caracteres, desabilitar com 10, contador "N/10"). Q7 repetida, sugestão: ignorar em silêncio. Q8 destaque extra da Bloqueada, sugestão: nenhum.

## Riscos e pedidos fora da pasta da demanda
- Nenhum arquivo fora da pasta da demanda foi alterado.

## Veredito
- warning: protótipo pronto para o gate; 8 perguntas de forma/texto abertas, nenhuma muda regra da spec.
