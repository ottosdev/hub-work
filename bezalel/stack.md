---
updated: 2026-11-28
---

# Stack

## Camadas

| Camada | Escolha | Por quê | Evidência |
|---|---|---|---|
| Linguagem e framework | TypeScript 5, Next.js 16.4.6 (App Router, rotas `src/app/api/**`), React 19.3 | App web local com API no mesmo projeto | [confirmed] (package.json; usuário aprovou no init) |
| Interface | Tailwind 4.3.3, shadcn new-york (Radix), lucide-react, sonner, cmdk, @dnd-kit, next-themes | Design system próprio, temas claro/escuro, paleta e arrastar no Kanban | [confirmed] (package.json; components.json) |
| Estado | TanStack Query 5 (servidor, com updates otimistas); Zustand 5 com `persist` (UI) | Separar dado do servidor de estado de tela | [confirmed] (README.md; src/lib/queries.ts; src/stores/ui.ts) |
| Validação | zod 4, mensagens em pt (`z.locales.pt()`) | Validar corpo das rotas; erro padrão `{error, code}` | [confirmed] (src/server/http.ts:4) |
| Banco de dados | Kysely 0.29; SQLite (better-sqlite3) padrão, Postgres 16 opcional via `DB_DRIVER` | Local simples hoje, Postgres pronto para multiusuário | [confirmed] (src/server/db/client.ts; .env.example; docker-compose.yml) |
| Autenticação | Nenhuma hoje; o cofre tem senha mestra própria. Futuro: login de usuário único | Uso pessoal local | [confirmed] (código: sem rota de login; usuário no init). Método [gap] |
| Hospedagem | Local (`npm run dev`, http://localhost:3000) | Uso pessoal; hospedagem externa talvez no futuro | [confirmed] (README.md; usuário no init) |
| IA (Copilot) | `CopilotProvider`: `mock` padrão; alvo: `github` (GitHub Models gratuito), já no código | Escolhido por `COPILOT_PROVIDER`; precisa `GITHUB_TOKEN` | [confirmed] (src/server/copilot/index.ts:13; usuário no init). Plano Business/Enterprise [gap] |
| Testes | Vitest 5, SQLite em memória; a mesma suíte roda em Postgres | Garantir portabilidade | [confirmed] (vitest.config.ts; package.json) |

## Comandos
- Instalar: `npm install`
- Banco: `npm run db:migrate` · `npm run db:seed` · `npm run db:reset` (apaga tudo)
- Rodar: `npm run dev`
- Build: `npm run build`
- Checagens: `npm run lint` · `npm run typecheck`
- Testar: `npm test` · `npm run test:pg` (precisa de Docker)

## Restrições em detalhe
- Portabilidade SQLite ↔ Postgres: schema só com `text` (UUID, datas `YYYY-MM-DD`, timestamps ISO UTC), `integer` 0/1 para booleanos, `double precision` para `position`; sem JSON, enums nativos ou SQL cru; escritas em várias tabelas em `db.transaction()`. Motivo: a versão multiusuário provavelmente vai pedir Postgres, e a troca fica só nas variáveis de ambiente. [confirmed] (README.md; usuário aprovou no init)
- Chave do cofre só em memória: scrypt + AES-256-GCM; só salt e verificador (HMAC) gravados; sessão ligada a cookie httpOnly com 10 min de inatividade. Motivo: copiar o arquivo do banco não revela segredos. Efeito: reiniciar o servidor bloqueia o cofre. [confirmed] (src/server/vault/*; usuário aprovou no init)
- Next.js 16 tem mudanças incompatíveis: ler `node_modules/next/dist/docs/` antes de escrever código. [confirmed] (AGENTS.md)

## Skills candidatas
- Nova rota de API: `handle()` + `body(req, schema)` + `getRepositories()` + `notFound()`.
- Novo repositório Kysely portável (interface em `repositories/types.ts`, implementação em `kysely/`, teste em `tests/repositories.test.ts`).
- Nova migration portável (só tipos permitidos).
- Nova tela de feature em `src/features/<feature>` com TanStack Query e tokens do tema.
