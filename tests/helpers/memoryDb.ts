/** node:sqlite로 D1과 같은 모양의 메모리 DB (타입 선언이 없어 동적 import) */
import schema from '../../migrations/0001_accounts.sql?raw';
import type { Db, DbStatement } from '../../worker/api';

export interface SqliteStmt {
  get(...p: unknown[]): unknown;
  run(...p: unknown[]): unknown;
}
export interface SqliteDb {
  exec(sql: string): void;
  prepare(sql: string): SqliteStmt;
}
const sqliteModule = 'node:sqlite';
const { DatabaseSync } = (await import(/* @vite-ignore */ sqliteModule)) as { DatabaseSync: new (path: string) => SqliteDb };

export function memoryDb(): { db: Db; raw: SqliteDb } {
  const raw = new DatabaseSync(':memory:');
  raw.exec(schema);
  const stmt = (sql: string, params: unknown[] = []): DbStatement => ({
    bind: (...v) => stmt(sql, v),
    first: async <T,>() => ((raw.prepare(sql).get(...params) as T | undefined) ?? null),
    run: async () => raw.prepare(sql).run(...params),
  });
  return { db: { prepare: (sql) => stmt(sql) }, raw };
}
