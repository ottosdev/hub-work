---
module: vault
name: Cofre
state: in-progress
updated: 2026-11-28
---

# Cofre: status

## Requisitos
Sem PRD ainda.

## O que existe
- Tela `/cofre`; rotas `/api/vault/**`; scrypt + AES-256-GCM em src/server/vault; tabelas vault_items e vault_meta; 2 testes.
- Detalhes em [as-is.md](as-is.md).

## Decisões tomadas
- Nenhuma ainda.

## Problemas conhecidos
- Ver "Dúvidas" em [as-is.md](as-is.md) (ainda não confirmados como bug).

## Histórico
- 2026-11-28 · init · módulo mapeado a partir do código existente (commit d9bf204); estado in-progress.
