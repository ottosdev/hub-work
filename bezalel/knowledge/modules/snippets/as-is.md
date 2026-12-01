---
module: snippets
name: Snippets & Comandos
updated: 2026-11-28
read_at: d9bf204
---

# Snippets & Comandos: como está

## Resumo
Lista de snippets e comandos com título, linguagem, código e tags; filtrar, ver detalhe, copiar, criar, editar e excluir. [confirmed] (src/server/repositories/kysely/snippets.ts)

## Telas e rotas
- `/snippets`: lista, detalhe e Sheet de edição; `/` foca o filtro. [inferred] (README.md)

## Ações e endpoints
- `GET/POST /api/snippets`, `PATCH/DELETE /api/snippets/[id]`. [inferred] (nomes das rotas; repositório lido)

## Dados
- `snippets` (kind, title, lang padrão "text", code), `snippet_tags`. [confirmed] (001_init.ts:63-75)

## Regras encontradas no código
- Tipo: `snippet` ou `command`; título 1-120; linguagem 1-30; código 1-50.000; ≤ 12 tags de ≤ 30, sem duplicadas. [confirmed] (src/server/schemas.ts:6-12; snippets.ts:35)
- Lista ordenada por título. [confirmed] (snippets.ts:22)

## Testes
- `tests/repositories.test.ts` › "cria, filtra, edita e remove snippets", 1 teste. [confirmed]

## Dúvidas
- [ ] Sem busca no servidor; o filtro é só na tela? (snippets.ts:19)
