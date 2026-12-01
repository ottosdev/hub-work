---
module: copilot
name: Copilot
updated: 2026-11-28
read_at: d9bf204
---

# Copilot: como está

## Resumo
Janela de chat que cria atividades e lê o resumo do dia. Hoje usa um provedor simulado por regras (sem rede). Já existe um provedor GitHub Models com function calling. Conta tokens e custo estimado. [confirmed] (src/server/copilot/*)

## Telas e rotas
- Janela flutuante (`Ctrl/⌘+Shift+K`). [inferred] (README.md; src/features/copilot/CopilotWindow.tsx)

## Ações e endpoints
- `GET /api/copilot` (mensagens, uso, modelo) e `POST /api/copilot` (mensagem 1-2000). [confirmed] (src/app/api/copilot/route.ts)
- `/api/copilot/usage` (zerar contador). [inferred] (nome da rota; README.md)

## Dados
- `copilot_usage` (tokens_in, tokens_out, reset_at) e `copilot_messages`. [confirmed] (001_init.ts:108-115)

## Regras encontradas no código
- Provedor por `COPILOT_PROVIDER`: `mock` (padrão) ou `github`; outro valor dá erro. [confirmed] (index.ts:13-18)
- Mock: entende "criar/nova/adicionar… atividade/tarefa", "amanhã", "hoje", "próxima semana", "urgente", quadros API/WEB/OPS; "resumo/ler/agenda" lê o resumo. [confirmed] (mock.ts:5-58)
- Quadro não encontrado → usa o primeiro quadro. [confirmed] (index.ts:24)
- Tokens estimados: ~4 caracteres/token + 64 do prompt de sistema. [confirmed] (index.ts:10-11)
- GitHub Models: precisa `GITHUB_TOKEN` (permissão models:read); modelo padrão `openai/gpt-4o-mini`; timeout 30 s. [confirmed] (github.ts:38-49)

## Testes
- `tests/repositories.test.ts` › "interpreta criação com acentos", "cria atividade, lê resumo e contabiliza tokens", 2 testes. [confirmed]
- Sem cobertura: provedor GitHub. [inferred]

## Depende de
- kanban (criar tarefa) e today (`buildToday`). [confirmed] (index.ts:5,26)

## Dúvidas
- [ ] Quadros API/WEB/OPS estão fixos no mock; seus quadros reais terão outras chaves? (mock.ts:29)
- [ ] O mock declara modelo "gpt-4o-mini" só para mostrar custo. Ok? (mock.ts:45)
