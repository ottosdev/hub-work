---
module: shell
name: Shell
updated: 2026-11-28
read_at: d9bf204
---

# Shell: como está

## Resumo
Estrutura comum: sidebar recolhível, paleta de comandos, atalhos globais, tema claro/escuro e providers (TanStack Query, tema, toasts). [confirmed] (src/components/shell/*; README.md)

## Telas e rotas
- `AppShell` e `AppSidebar` envolvem todas as rotas. [inferred] (nomes dos arquivos; src/app/layout.tsx não lido)
- Paleta `Ctrl/⌘+K` com navegação e "Usar tema escuro/claro". [confirmed] (README.md; src/features/palette/CommandPalette.tsx)

## Regras encontradas no código
- Atalhos: `Ctrl/⌘+K` paleta, `Ctrl/⌘+B` sidebar, `Ctrl/⌘+Shift+K` Copilot, `N` nova atividade, `/` filtro, `Esc` fecha camada, `Ctrl+Enter` salva o sheet; atalhos de uma letra ignorados em campos. [confirmed] (README.md)
- Sem escolha salva, o tema segue o sistema (next-themes). [confirmed] (README.md)
- Estado de UI (sidebar, Copilot, filtros) no Zustand com `persist`. [confirmed] (README.md; src/stores/ui.ts)

## Testes
- Nenhum teste automatizado; há checklist manual dos dois temas no README. [confirmed] (README.md)

## Dúvidas
- [ ] Quer testes de interface (ex.: Playwright) ou o checklist manual basta por enquanto?
