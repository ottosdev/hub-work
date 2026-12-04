---
demand: 0004-task-people-blocked-column
from: architect
to: orchestrator
mode: prototype
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: []
verdict: approved
---

# Handoff 05 · architect → orchestrator

## O que foi feito
- Protótipo revisado: [prototype/index.html](../prototype/index.html), com as 8 respostas do usuário ("Aceito todas", 2026-12-02, request.md "Mensagens posteriores").
- Cada sugestão respondida agora aparece como `sugestão confirmada`; a seção de perguntas virou "Respostas do gate do protótipo", com as 8 marcadas.
- Q1: Bloqueada em ocre. Q2: removida a alternativa "nomes curtos"; card só com iniciais de 2 letras, nome completo no hover (inclusive no "+2"). Q3: campo "Pessoas" depois de "Prazo", antes de "Tags". Q4: placeholder e opção "+ Adicionar "Nome" (nova pessoa)" confirmados. Q5: ordem de inclusão (anotada na legenda da Tela 1 e no campo).
- Q6: campos com `maxlength="60"`; com 10 pessoas o campo fica desabilitado; contador "N/10" removido das Telas 2 e 3.
- Q7: o texto "já está na atividade" foi removido; o estado virou ""ana" adicionada de novo (ignorada)": o campo limpa, "Ana" continua uma vez só, sem aviso e sem "Alterações não salvas".
- Q8: nenhum destaque extra na Bloqueada.

## O que não foi feito
- MSG-01 continua fora da UI (só API). AC-03, 07, 08, 09, 20, 22 sem mudança de tela; ficam para o plano.

## Perguntas em aberto
- Nenhuma.
- Nota para o gate: a sugestão Q6 original incluía o contador "N/10"; seguindo a instrução do orquestrador, ele saiu (é texto que a spec não tem). Se o usuário quiser o contador, volta como texto novo para a spec.

## Riscos e pedidos fora da pasta da demanda
- Respostas que fixam comportamento fora do PRD (cor padrão ocre, limites travados na tela, repetida ignorada em silêncio, ordem de inclusão) viram rascunhos de decisão no modo plano.
- Nenhum arquivo fora da pasta da demanda foi alterado; request.md não foi tocado.

## Veredito
- approved: protótipo pronto para o gate do usuário, sem perguntas abertas.
