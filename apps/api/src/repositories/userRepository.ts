import type { User } from '@react-lab/shared';
import type { Db } from '../db/database';

const USER_COLUMNS = 'u.id, u.email, u.name, u.role';

export class UserRepository {
  constructor(private readonly db: Db) {}

  /** 비밀번호 해시는 로그인할 때만 필요하므로 이 함수에서만 꺼냅니다. */
  findForLogin(email: string): (User & { passwordHash: string }) | undefined {
    return this.db.get(
      `SELECT ${USER_COLUMNS}, u.password_hash AS passwordHash FROM users u WHERE u.email = ?`,
      email,
    );
  }

  findByAccessHash(hash: string, now: number): User | undefined {
    return this.db.get(
      `SELECT ${USER_COLUMNS} FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.access_hash = ? AND s.access_expires_at > ?`,
      hash,
      now,
    );
  }

  findSessionByRefreshHash(hash: string, now: number): { id: number } | undefined {
    return this.db.get(
      'SELECT id FROM sessions WHERE refresh_hash = ? AND refresh_expires_at > ?',
      hash,
      now,
    );
  }

  createSession(userId: number, t: SessionTokens): void {
    this.db.run(
      `INSERT INTO sessions (user_id, access_hash, access_expires_at, refresh_hash, refresh_expires_at)
       VALUES (?, ?, ?, ?, ?)`,
      userId,
      t.accessHash,
      t.accessExpiresAt,
      t.refreshHash,
      t.refreshExpiresAt,
    );
  }

  rotateSession(id: number, t: SessionTokens): void {
    this.db.run(
      `UPDATE sessions SET access_hash = ?, access_expires_at = ?, refresh_hash = ?, refresh_expires_at = ?
       WHERE id = ?`,
      t.accessHash,
      t.accessExpiresAt,
      t.refreshHash,
      t.refreshExpiresAt,
      id,
    );
  }

  expireAccess(accessHash: string): void {
    this.db.run('UPDATE sessions SET access_expires_at = 0 WHERE access_hash = ?', accessHash);
  }

  deleteSession(refreshHash: string): void {
    this.db.run('DELETE FROM sessions WHERE refresh_hash = ?', refreshHash);
  }

  deleteExpiredSessions(now: number): void {
    this.db.run('DELETE FROM sessions WHERE refresh_expires_at <= ?', now);
  }
}

export interface SessionTokens {
  accessHash: string;
  accessExpiresAt: number;
  refreshHash: string;
  refreshExpiresAt: number;
}
