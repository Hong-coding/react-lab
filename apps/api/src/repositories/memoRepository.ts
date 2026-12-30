import type { Memo, MemoPatch } from '@react-lab/shared';
import type { Db } from '../db/database';

type MemoRow = Omit<Memo, 'done'> & { done: number };
const SELECT_MEMO = 'SELECT id, text, done, created_at AS createdAt FROM memos';
const toMemo = (row: MemoRow): Memo => ({ ...row, done: row.done === 1 });

export class MemoRepository {
  constructor(private readonly db: Db) {}

  list(): Memo[] {
    return this.db.all<MemoRow>(`${SELECT_MEMO} ORDER BY id`).map(toMemo);
  }

  find(id: number): Memo | undefined {
    const row = this.db.get<MemoRow>(`${SELECT_MEMO} WHERE id = ?`, id);
    return row && toMemo(row);
  }

  insert(text: string): number {
    return this.db.run(
      'INSERT INTO memos (text, created_at) VALUES (?, ?)',
      text,
      new Date().toISOString(),
    ).lastId;
  }

  /** COALESCE(?, text)는 "값을 주면 바꾸고, null이면 그대로"라는 뜻입니다. */
  patch(id: number, patch: MemoPatch): void {
    this.db.run(
      'UPDATE memos SET text = COALESCE(?, text), done = COALESCE(?, done) WHERE id = ?',
      patch.text ?? null,
      patch.done === undefined ? null : Number(patch.done),
      id,
    );
  }

  remove(id: number): boolean {
    return this.db.run('DELETE FROM memos WHERE id = ?', id).changes > 0;
  }

  /** 로그인 없이 쓸 수 있는 자리라 끝없이 쌓이지 않게 오래된 것부터 지웁니다. */
  trim(keep: number): void {
    this.db.run(
      'DELETE FROM memos WHERE id NOT IN (SELECT id FROM memos ORDER BY id DESC LIMIT ?)',
      keep,
    );
  }
}
