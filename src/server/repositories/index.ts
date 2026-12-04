import { getDb, type DB } from "../db/client";
import { KyselyBoardRepository } from "./kysely/boards";
import { KyselyCopilotUsageRepository } from "./kysely/copilot";
import { KyselyPersonRepository } from "./kysely/people";
import { KyselySnippetRepository } from "./kysely/snippets";
import { KyselyStandupRepository } from "./kysely/standups";
import { KyselyTaskRepository } from "./kysely/tasks";
import { KyselyVaultRepository } from "./kysely/vault";
import type { Repositories } from "./types";

export function createRepositories(db: DB): Repositories {
  return {
    boards: new KyselyBoardRepository(db),
    tasks: new KyselyTaskRepository(db),
    people: new KyselyPersonRepository(db),
    snippets: new KyselySnippetRepository(db),
    standups: new KyselyStandupRepository(db),
    vault: new KyselyVaultRepository(db),
    copilot: new KyselyCopilotUsageRepository(db),
  };
}

const g = globalThis as unknown as { __workhubRepos?: Repositories };

/** Ponto único de injeção usado pelas rotas e serviços. */
export function getRepositories(): Repositories {
  if (!g.__workhubRepos) g.__workhubRepos = createRepositories(getDb());
  return g.__workhubRepos;
}
export type { Repositories } from "./types";
