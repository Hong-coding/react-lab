import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import CupCounter from './Demo';

// 사람이 알아보는 이름으로 찾고, 실제로 누르듯 누릅니다. 구현을 바꿔도 깨지지 않습니다.
export const example = () =>
  it('더하기를 누르면 한 잔 늘어난다', async () => {
    const user = userEvent.setup();
    render(<CupCounter />);
    await user.click(screen.getByRole('button', { name: '더하기' }));
    expect(screen.getByRole('status')).toHaveTextContent('2잔');
  });
