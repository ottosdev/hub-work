---
demand: 0004-task-people-blocked-column
from: orchestrator
to: analyst
mode:
created: 2026-12-02
updated: 2026-12-02
tasks_done: []
tasks_open: []
verdict: warning
---

# Handoff 01 · orchestrator → analyst

## O que foi feito
- Demanda aberta e triada: [request.md](../request.md). Tipo feature, módulo principal kanban.
- Pedido tem duas partes: pessoas da atividade e coluna Bloqueada.
- O usuário respondeu à triagem (2026-12-02): seguir direto para a spec sem PRD do kanban; manter numa demanda só; coluna Bloqueada em quadros novos e existentes; só no kanban (Copilot, Hoje e diário fora).

## Escopo
- Dentro: módulo kanban. Pessoas na atividade (cadastro ao criar/editar) e coluna Bloqueada (mover o card), em quadros novos e existentes.
- Fora: Copilot, Hoje, diário (standup), shell. Se a mudança quebrar algum deles, registrar como risco na spec, sem mexer no módulo.

## O que ler primeiro
- [kanban/as-is.md](../../../knowledge/modules/kanban/as-is.md): "Dados", "Regras encontradas no código", "Dúvidas". O kanban não tem chunks nem PRD.
- [copilot/prd.md](../../../knowledge/modules/copilot/prd.md): COP-R10 e COP-RL12, só para ver o que depende das colunas (leitura, sem mudar o Copilot).
- Não há ids de PRD do kanban para citar.

## Riscos
- Sem PRD aprovado do kanban: risco aceito pelo usuário. A spec deve dizer isso e propor requisitos novos nela mesma.
- Duas entregas numa demanda só (decisão do usuário): o plano deve separar as tarefas de pessoas e de coluna.
- Hoje não há criar coluna, e só quadros novos recebem as 4 colunas padrão; quadros existentes precisam de migração ou função nova (boards.ts:33).
- Regras de coluna dependem de `is_done` e `prev_column_id` (tasks.ts:59-64, 152-166): Bloqueada precisa de regra ao concluir e ao reabrir.
- Portabilidade SQLite e Postgres vale para qualquer tabela ou coluna nova.
- Pessoa da atividade não é usuário nem login (módulo auth; uso por uma pessoa só).

## Perguntas ainda abertas (para o analista levar ao usuário)
- "Cadastro de pessoas": lista própria reaproveitada entre atividades ou nomes dentro de cada atividade; quais dados (nome, papel, contato); obrigatório; aparece no card.
- Coluna Bloqueada: posição entre as colunas; pede motivo; entra ou não na contagem de abertas; como tratar `is_done`/`prev_column_id`; como aplicar aos quadros existentes.

## Próximo agente
- analyst.

## Veredito
- warning: sem PRD aprovado do kanban (risco aceito pelo usuário); pode seguir para a spec.
