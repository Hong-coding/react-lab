import type { Topic } from '../../types';
import Bad from './Cleanup.bad';
import Good from './Cleanup.good';
import content from './content.md?raw';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '타이머가 켜지고 정리되는 순서',
      guide: '시작한 뒤 "10씩 더하기로"를 눌러 보세요. 기록에 옛 타이머를 끄는 줄이 먼저 나옵니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '정리 함수를 빠뜨리기',
      why: '두 예제를 실행하고 음량 버튼을 다섯 번 눌러 보세요. 잘못된 예의 숫자가 점점 빨리 올라갑니다. 예제를 꺼도 타이머는 남으니 다 본 뒤에는 새로고침하는 것이 좋습니다.',
      bad: { file: 'Cleanup.bad.tsx', Component: Bad },
      good: { file: 'Cleanup.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/orders/useOrderStream.ts', '서버와의 실시간 연결을 열고 닫습니다'],
    ['apps/web/src/features/theme/ThemeProvider.tsx', '운영체제의 다크 모드 설정을 구독합니다'],
  ],
};
export default topic;
