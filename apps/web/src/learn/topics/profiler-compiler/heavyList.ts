import { burn } from '../../ui/helpers';

const calls = new Map<string, number>();

/**
 * 무거운 계산인 척합니다. 몇 번 불렸는지 세려고 바깥 값을 바꾸는데,
 * 원래 그리는 중에는 이렇게 하면 안 됩니다. 횟수를 보여 주기 위한 예외입니다.
 */
export function heavyList(owner: string, size: number) {
  burn(20);
  const count = (calls.get(owner) ?? 0) + 1;
  calls.set(owner, count);
  return { label: `${size}개를 계산한 횟수 ${count}` };
}
