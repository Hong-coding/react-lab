import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import CupCounter from '@/learn/topics/testing/Demo';

// 학습 화면 "테스트" 주제의 예제입니다. 준비 → 행동 → 확인 순서로 읽어 보세요.
describe('잔 수 고르기', () => {
  it('더하기를 누르면 한 잔 늘어난다', async () => {
    // 준비
    const user = userEvent.setup();
    render(<CupCounter />);
    // 행동
    await user.click(screen.getByRole('button', { name: '더하기' }));
    // 확인
    expect(screen.getByRole('status')).toHaveTextContent('2잔');
  });

  it('한 잔 아래로는 줄일 수 없다', () => {
    render(<CupCounter />);
    expect(screen.getByRole('button', { name: '빼기' })).toBeDisabled();
  });
});
