import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify<string, Buffer, number, Buffer>(scrypt);
const KEY_LENGTH = 64;

/** 소금(salt)을 사람마다 다르게 섞어, 비밀번호가 같아도 저장된 값은 다르게 만듭니다. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltHex = '', keyHex = ''] = stored.split(':');
  const expected = Buffer.from(keyHex, 'hex');
  const actual = await scryptAsync(password, Buffer.from(saltHex, 'hex'), KEY_LENGTH);
  // ===로 비교하면 틀린 위치에 따라 걸리는 시간이 달라져 힌트가 됩니다.
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
