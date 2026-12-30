import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { SCHEMA_SQL } from './schema';

/**
 * Node에 들어 있는 SQLite를 얇게 감쌉니다.
 * better-sqlite3 같은 패키지는 PC마다 컴파일된 파일이 필요해 설치가 실패하는 일이 있어,
 * "npm install만 하면 돈다"를 지키려고 내장 모듈을 골랐습니다.
 */
export class Db {
  private readonly raw: DatabaseSync;

  constructor(file: string) {
    if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
    this.raw = new DatabaseSync(file);
    // SQLite는 외래 키 검사가 기본으로 꺼져 있을 수 있어 분명히 켭니다.
    this.raw.exec('PRAGMA foreign_keys = ON;');
    if (file !== ':memory:') this.raw.exec('PRAGMA journal_mode = WAL;');
    this.raw.exec(SCHEMA_SQL);
  }

  /** 값은 반드시 params로 넘깁니다. SQL 문자열에 이어 붙이면 인젝션이 됩니다. */
  all<T>(sql: string, ...params: SQLInputValue[]): T[] {
    return this.raw.prepare(sql).all(...params) as T[];
  }

  get<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
    return this.raw.prepare(sql).get(...params) as T | undefined;
  }

  run(sql: string, ...params: SQLInputValue[]): { changes: number; lastId: number } {
    const result = this.raw.prepare(sql).run(...params);
    return { changes: Number(result.changes), lastId: Number(result.lastInsertRowid) };
  }

  /** 안에서 오류가 나면 전부 없던 일로 되돌립니다. 주문만 있고 품목이 없는 상태를 막습니다. */
  transaction<T>(work: () => T): T {
    this.raw.exec('BEGIN IMMEDIATE');
    try {
      const result = work();
      this.raw.exec('COMMIT');
      return result;
    } catch (error) {
      this.raw.exec('ROLLBACK');
      throw error;
    }
  }

  close(): void {
    this.raw.close();
  }
}
