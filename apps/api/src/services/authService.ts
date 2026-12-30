import { createHash, randomBytes } from 'node:crypto';
import type { LoginInput, User } from '@react-lab/shared';
import { AppError, unauthenticated } from '../lib/errors';
import { LoginThrottle } from '../lib/loginThrottle';
import { hashPassword, verifyPassword } from '../lib/password';
import type { SessionTokens, UserRepository } from '../repositories/userRepository';

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * 토큰은 뜻이 없는 무작위 문자열입니다. 서명 비밀키가 필요 없어 관리할 시크릿이 하나 줄고,
 * 로그아웃하면 DB에서 지워져 바로 무효가 됩니다. 대신 요청마다 DB를 한 번 읽습니다.
 */
export class AuthService {
  private readonly throttle = new LoginThrottle();
  private readonly dummyHash = hashPassword(randomBytes(16).toString('hex'));

  constructor(
    private readonly users: UserRepository,
    private readonly ttl: { accessSeconds: number; refreshSeconds: number },
  ) {}

  async login(input: LoginInput, ip: string): Promise<{ user: User; tokens: IssuedTokens }> {
    const key = `${ip}|${input.email.toLowerCase()}`;
    this.throttle.check(key);
    const found = this.users.findForLogin(input.email.toLowerCase());
    // 없는 계정이어도 똑같이 계산합니다. 응답이 빠르면 "가입 안 된 이메일"임이 드러납니다.
    const ok = await verifyPassword(input.password, found?.passwordHash ?? (await this.dummyHash));
    if (!found || !ok) {
      this.throttle.fail(key);
      throw new AppError(401, 'UNAUTHENTICATED', '이메일 또는 비밀번호가 맞지 않습니다.');
    }
    this.throttle.success(key);
    this.users.deleteExpiredSessions(Date.now());
    const { tokens, stored } = this.issue();
    this.users.createSession(found.id, stored);
    return {
      user: { id: found.id, email: found.email, name: found.name, role: found.role },
      tokens,
    };
  }

  /** 갱신할 때마다 갱신 토큰도 새로 줍니다. 훔친 옛 토큰은 더 이상 통하지 않습니다. */
  refresh(refreshToken: string | undefined): IssuedTokens {
    const session =
      refreshToken && this.users.findSessionByRefreshHash(sha256(refreshToken), Date.now());
    if (!session) throw unauthenticated('로그인이 만료됐습니다. 다시 로그인해 주세요.');
    const { tokens, stored } = this.issue();
    this.users.rotateSession(session.id, stored);
    return tokens;
  }

  logout(refreshToken: string | undefined): void {
    if (refreshToken) this.users.deleteSession(sha256(refreshToken));
  }

  findUserByAccessToken(token: string): User | undefined {
    return this.users.findByAccessHash(sha256(token), Date.now());
  }

  expireAccess(token: string): void {
    this.users.expireAccess(sha256(token));
  }

  private issue(): { tokens: IssuedTokens; stored: SessionTokens } {
    const tokens = { accessToken: newToken(), refreshToken: newToken() };
    const now = Date.now();
    return {
      tokens,
      stored: {
        accessHash: sha256(tokens.accessToken),
        accessExpiresAt: now + this.ttl.accessSeconds * 1000,
        refreshHash: sha256(tokens.refreshToken),
        refreshExpiresAt: now + this.ttl.refreshSeconds * 1000,
      },
    };
  }
}

const newToken = () => randomBytes(32).toString('base64url');
/** 토큰은 이미 충분히 긴 난수라 비밀번호처럼 느린 해시를 쓸 필요가 없습니다. */
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
