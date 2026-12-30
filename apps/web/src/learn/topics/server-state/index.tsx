import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Copy.bad';
import Good from './Copy.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '한 번 받아 두 곳에서 쓰기',
      guide:
        'API 확인 패널을 열고 추가해 보세요. 컴포넌트는 둘이지만 조회 요청은 한 번씩만 나갑니다. 메모는 최근 30개까지만 보관합니다.',
      file: 'Demo.tsx',
      more: ['memosQuery.ts'],
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '서버 데이터를 useState에 복사하기',
      why: '"추가"를 눌러 두 숫자를 비교하세요. 잘못된 예는 위의 개수가 따라오지 않습니다. 메모가 이미 30개라면 오래된 것이 지워져 숫자가 다르게 움직일 수 있습니다.',
      bad: { file: 'Copy.bad.tsx', Component: Bad },
      good: { file: 'Copy.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/cart/CartPage.tsx', '두 종류의 상태를 화면에서 합칩니다'],
    ['apps/web/src/features/auth/authQueries.ts', '로그인한 사용자도 서버 상태입니다'],
  ],
};
export default topic;
