import type { Memo, MemoInput, MemoPatch } from '@react-lab/shared';
import { notFound } from '../lib/errors';
import type { MemoRepository } from '../repositories/memoRepository';

const MAX_MEMOS = 30;

export class MemoService {
  constructor(private readonly memos: MemoRepository) {}

  list(): Memo[] {
    return this.memos.list();
  }

  create(input: MemoInput): Memo {
    const id = this.memos.insert(input.text);
    this.memos.trim(MAX_MEMOS);
    return this.get(id);
  }

  patch(id: number, patch: MemoPatch): Memo {
    this.get(id);
    this.memos.patch(id, patch);
    return this.get(id);
  }

  remove(id: number): void {
    if (!this.memos.remove(id)) throw notFound('메모');
  }

  private get(id: number): Memo {
    const memo = this.memos.find(id);
    if (!memo) throw notFound('메모');
    return memo;
  }
}
