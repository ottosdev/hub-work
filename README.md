# Work Hub

Hub de trabalho local para uma pessoa só: **Hoje**, **Projetos**, **Kanban**, **Snippets & Comandos**, **Stand-up Log**, **Cofre** e um **Copilot** (simulado por padrão, ou real via GitHub Models). Português (pt-BR), tema claro e escuro, persistência em SQLite (pronto para Postgres).

## Subir

```bash
npm install && npm run db:migrate && npm run db:seed && npm run dev
```

Abra http://localhost:3000. O `.env` já vem do `.env.example` (SQLite em `./data/workhub.db`).

| Script | O que faz |
|---|---|
| `npm run db:migrate` | aplica as migrations (Kysely `Migrator`) |
| `npm run db:reset` | desfaz todas as migrations e aplica de novo (**apaga tudo**) |
| `npm run db:seed` | apaga os dados e recria o seed (datas relativas a hoje) |
| `npm test` | testes de repositório (Vitest, SQLite em memória) |
| `npm run test:pg` | sobe o Postgres 16 do `docker-compose.yml` e roda a **mesma** suíte nele |

## Trocar para Postgres

Só variáveis de ambiente, nenhuma feature muda:

```bash
docker compose up -d postgres          # opcional: Postgres 16 em localhost:54329
```

```env
DB_DRIVER=postgres
DATABASE_URL=postgres://workhub:workhub@localhost:54329/workhub_test
```

```bash
npm run db:migrate && npm run db:seed && npm run dev
```

Como é portátil: as features usam só `getRepositories()`; o driver e o Kysely ficam em `src/server/db/client.ts`. O schema usa `text` (IDs UUID, datas `YYYY-MM-DD`, timestamps ISO UTC), `integer` 0/1 para booleanos, `double precision` para `position`, sem JSON, enums nativos ou SQL cru. Escritas em várias tabelas rodam em `db.transaction()`.

## Arquitetura

```
app/                    rotas (/, /projetos, /quadros/[id], /snippets, /standup, /cofre) e app/api/**
src/server/db           client (SQLite|Postgres), migrations, seed
src/server/repositories interfaces + implementações Kysely, getRepositories()
src/server/services     today, stand-up
src/server/vault        scrypt + AES-256-GCM, sessão em memória
src/server/copilot      CopilotProvider (mock ou github; COPILOT_PROVIDER escolhe)
src/features/*          telas por feature
src/components/{ui,common,shell}   shadcn customizado, componentes próprios, shell
src/lib                 datas pt-BR, acentos, clipboard, queries (TanStack Query)
```

Estado de servidor no TanStack Query (com updates otimistas para mover card, concluir tarefa e favoritar); estado só de UI (sidebar, Copilot, filtros) no Zustand com `persist`.

## Atalhos

| Atalho | Ação |
|---|---|
| `Ctrl/⌘ + K` | paleta de comandos |
| `Ctrl/⌘ + B` | recolher/expandir a sidebar |
| `Ctrl/⌘ + Shift + K` | Copilot |
| `N` | nova atividade (campo da tela Hoje, ou sheet no quadro aberto) |
| `/` | focar o filtro (quadro, snippets) |
| `Esc` | fecha a camada do topo / limpa o filtro |
| `Ctrl + Enter` | salva o sheet aberto |

Atalhos de uma letra são ignorados dentro de campos de texto.

## Cofre

- Senha mestra da **demo: `1234`**. Todos os valores do seed são fictícios.
- A senha mestra nunca é gravada: o servidor deriva uma chave de 32 bytes com **scrypt** + salt; `vault_meta.verifier` (HMAC da chave) só confirma a senha.
- Cada segredo é cifrado com **AES-256-GCM** (IV e tag próprios). A listagem nunca devolve segredos; `POST /api/vault/:id/reveal` decifra um item por vez, só com o cofre desbloqueado.
- `POST /api/vault/unlock` guarda a chave **apenas na memória do servidor**, ligada a um cookie `httpOnly` (SameSite=Strict) que expira após **10 min de inatividade**. `POST /api/vault/lock` descarta a chave. A UI também bloqueia sozinha por inatividade.
- Revelar mostra o segredo por 15 s (barra *drain*). Copiar limpa a área de transferência em 30 s, **só se o conteúdo ainda for o mesmo** (o navegador pode pedir permissão de leitura do clipboard; sem ela, nada é apagado).
- Como a chave fica na memória do processo, reiniciar o servidor bloqueia o cofre.

## Copilot

`POST /api/copilot` com dois provedores, escolhidos por `COPILOT_PROVIDER`:

- `mock` (padrão): sem rede. **Criar atividade** (grava no banco; entende acentos, “amanhã”, “urgente”, “no WEB”) e **Ler resumo** (usa o mesmo cálculo de `/api/today`).
- `github`: usa o **GitHub Models** (gratuito, com limite de uso) com o seu token. Mesmas duas ações.

O contador de tokens (`copilot_usage`) é só informativo: ~4 caracteres por token + 64 tokens de prompt de sistema. Não há botão para zerar; o limite real é renovado pelo próprio GitHub.

### Ligar o Copilot com a chave do GitHub

1. Entre em https://github.com/settings/personal-access-tokens e clique em **Generate new token** (token *fine-grained*).
2. Dê um nome (ex.: `work-hub`), escolha uma validade e deixe **Repository access** em *Public repositories (read-only)*. O Copilot não acessa repositórios.
3. Em **Account permissions**, ache **Models** e marque **Read-only** (é a permissão `models:read`). Clique em **Generate token** e copie o valor (`github_pat_...`). Ele só aparece uma vez.
4. Na raiz do projeto, crie o `.env` se ainda não existir (`cp .env.example .env`) e preencha:

   ```env
   COPILOT_PROVIDER=github
   GITHUB_TOKEN=github_pat_...
   # opcional; padrão openai/gpt-4o-mini
   # COPILOT_MODEL=openai/gpt-4o-mini
   ```

5. Reinicie o servidor (`Ctrl+C` e `npm run dev`). O `.env` só é lido na inicialização.
6. Abra o Copilot (`Ctrl/⌘ + Shift + K`) e peça, por exemplo, “criar atividade revisar logs amanhã”.

Se aparecer **GITHUB_TOKEN não configurado**, o `.env` não foi lido (confira o nome do arquivo e reinicie). Se aparecer erro de autorização, o token não tem a permissão **Models: Read** ou expirou. O `.env` está no `.gitignore`; nunca coloque o token no código nem no git.

## Checagem dos dois temas

Os tokens (OKLCH, tom quente 85°) ficam em `src/app/globals.css` em `:root, [data-theme="light"]` e `[data-theme="dark"]`, expostos via `@theme inline`. Nenhum componente usa cor fixa de um tema só; hover/seleção usam `color-mix(in oklch, var(--ink) 6%, transparent)`.

Para conferir: alterne com o botão sol/lua da sidebar, com **Usar tema escuro/claro** na paleta, ou mude o tema do sistema (sem escolha salva, o app segue o SO; `next-themes` evita o flash).

- [ ] Hoje (anel, contadores, QuickAdd, grupos, tokens vencendo, progresso)
- [ ] Projetos (cards, barra segmentada, legenda)
- [ ] Kanban (colunas, cards, filtro com 32% de opacidade, arrastar, Sheet com “Alterações não salvas”)
- [ ] Snippets & Comandos (lista, detalhe, Sheet)
- [ ] Stand-up Log (formulário, prévia, histórico com bloqueios em `signal`)
- [ ] Cofre (bloqueio, linhas alinhadas, revelar/copiar)
- [ ] Paleta (`Ctrl+K`) e Copilot (`Ctrl+Shift+K`)
- [ ] Sidebar expandida e recolhida (ícones no mesmo eixo)
- [ ] Contraste: `ink` ≥ 14:1, `ink-2` ≥ 9:1, `signal` ≥ 5,7:1 (claro) / 6,2:1 (escuro) sobre `surface`; `ink-muted` só a partir de 13px medium sobre `canvas` no claro
