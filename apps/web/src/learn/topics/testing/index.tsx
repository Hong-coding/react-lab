import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '테스트가 지켜보는 컴포넌트',
      guide:
        '눌러 본 뒤, 같은 일을 하는 테스트를 아래 "서비스 코드에서 찾기"의 `CupCounter.test.tsx`에서 읽어 보세요. `npm test`로 실행합니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '구현을 확인하는 테스트',
      why: '두 테스트는 같은 것을 확인하지만 오래 버티는 쪽은 하나입니다. 테스트 코드라 이 화면에서는 실행하지 않습니다.',
      bad: { file: 'Detail.bad.tsx' },
      good: { file: 'Detail.good.tsx' },
    },
  ],
  appFiles: [
    ['apps/web/test/CupCounter.test.tsx', '이 예제의 테스트'],
    ['apps/web/test/products.test.tsx', '검색·낙관적 업데이트를 fetch만 바꿔 확인합니다'],
    [
      'apps/api/src/test/java/lab/cafe/OrderTest.java',
      '금액, 중복 주문, 상태 순서를 진짜 DB로 확인합니다',
    ],
    ['e2e/order-flow.spec.ts', '브라우저로 주문 전체를 확인합니다'],
  ],
};
export default topic;
