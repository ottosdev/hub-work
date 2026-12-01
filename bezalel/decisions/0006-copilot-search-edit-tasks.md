---
decision: 0006-copilot-search-edit-tasks
date: 2026-11-28
demand: 0003-copilot-edit-delete-prd
recorded_in: 0003-copilot-edit-delete-prd
modules: [copilot, kanban]
status: proposed
superseded_by:
---

# 0006 · O Copilot busca atividades e edita título, prazo, prioridade, coluna e tags

## Contexto
O PRD aprovado do copilot punha "Editar ou apagar atividades pelo Copilot" fora do escopo, com evidência [inferred]. O usuário pediu que o Copilot possa ler, editar e apagar atividades. A triagem perguntou o que "ler" acrescenta ao resumo do dia e quais campos podem ser editados. [confirmed] (work/0003-copilot-edit-delete-prd/request.md; modules/copilot/prd.md "Fora do escopo")

## Decisão
O Copilot busca atividades por quadro, título ou prazo, além do resumo do dia. O Copilot edita só estes campos de uma atividade: título, prazo, prioridade, coluna e tags. A busca traz só atividades abertas, salvo quando o usuário pede as concluídas.

> "Aceito todas" (2026-11-28, 0003-copilot-edit-delete-prd, aceita a sugestão 3 da spec v1: busca só abertas, salvo pedido)

> "O copilot ele pode editar e apagar atividades, pode ler." (2026-11-28, 0003-copilot-edit-delete-prd, pedido)

> "Eu aceito as sugestões. O que você quer que eu" (2026-11-28, 0003-copilot-edit-delete-prd, aceita as sugestões 2 e 3: ler = buscar por quadro, título ou prazo; editar título, prazo, prioridade, coluna e tags)

## Alternativas consideradas
- Manter o Copilot só criando e resumindo: recusada pelo pedido do usuário.
- Editar também o quadro (sugestão da triagem): a lista aceita traz "coluna", não "quadro".

## Consequências
- Sai do "Fora do escopo" a linha "Editar ou apagar atividades pelo Copilot". (COP-R09, COP-R10)
- A edição segue as validações da tarefa do Kanban. (COP-RL12)

## Onde se aplica
- modules/copilot/prd.md, COP-R09, COP-R10, COP-RL12, COP-RL14
