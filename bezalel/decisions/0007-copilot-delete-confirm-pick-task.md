---
decision: 0007-copilot-delete-confirm-pick-task
date: 2026-11-28
demand: 0003-copilot-edit-delete-prd
recorded_in: 0003-copilot-edit-delete-prd
modules: [copilot, kanban]
status: proposed
superseded_by:
---

# 0007 · Apagar pelo Copilot pede confirmação; título ambíguo faz o Copilot pedir a escolha

## Contexto
Apagar pelo chat é irreversível, e um título pode servir para mais de uma atividade. A triagem da demanda 0003 perguntou se apagar pede confirmação e como o Copilot escolhe a atividade quando o título é ambíguo. [confirmed] (work/0003-copilot-edit-delete-prd/request.md "Riscos vistos na triagem")

## Decisão
Antes de apagar, o Copilot pede confirmação e só apaga depois dela. Para editar ou apagar, o usuário indica a atividade pela chave (ex.: API-12) ou pelo título; se o título servir para mais de uma, o Copilot lista as opções e pergunta qual. A confirmação usa o texto "Apagar API-12 «título»? Responda sim para confirmar."; só "sim" apaga, qualquer outra resposta cancela. Quando nada corresponde, o Copilot responde "Não encontrei essa atividade." e nada muda.

> "Aceito todas" (2026-11-28, 0003-copilot-edit-delete-prd, aceita as sugestões 1 e 2 da spec v1: texto da confirmação e resposta sem correspondência)

> "O copilot ele pode editar e apagar atividades, pode ler." (2026-11-28, 0003-copilot-edit-delete-prd, pedido)

> "Eu aceito as sugestões. O que você quer que eu" (2026-11-28, 0003-copilot-edit-delete-prd, aceita as sugestões 1 e 4: apagar pede confirmação; ambíguo → lista as opções e pergunta, ou o usuário indica a chave)

## Alternativas consideradas
- Apagar direto, sem confirmação: recusada ao aceitar a sugestão 1.
- Escolher sozinho a primeira atividade que casar: recusada ao aceitar a sugestão 4.

## Consequências
- O apagar passa por duas mensagens: pedido e confirmação. (COP-R11, COP-RL11)
- Duas mensagens novas no PRD. (COP-MSG04, COP-MSG05, COP-RL13)

## Onde se aplica
- modules/copilot/prd.md, COP-R11, COP-RL10, COP-RL11, COP-RL13, COP-MSG04, COP-MSG05
