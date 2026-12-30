import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import CupCounter from './Demo';

// 문제: 태그 모양과 순서에 기댑니다. 버튼을 하나 끼우거나 strong을 span으로 바꾸면
// 기능은 멀쩡한데 테스트가 깨집니다. 무엇을 확인하는지도 읽히지 않습니다.
export const example = () =>
  it('동작한다', () => {
    const { container } = render(<CupCounter />);
    container.querySelectorAll('button')[1]?.click();
    expect(container.querySelector('div > strong')?.innerHTML).toBe('2잔');
  });
