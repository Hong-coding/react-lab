import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Key.bad';
import Good from './Key.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '상자 셋, 요청 하나',
      guide:
        'API 확인 패널을 열고 상자를 끄고 켜 보세요. 10초 안에는 요청이 나가지 않고, 지난 뒤에 켜면 옛 값을 보여 준 채 새로 받습니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '이름표에 조건을 빠뜨리기',
      why: '"빵"을 눌러 보세요. 잘못된 예는 계속 커피를 보여 줍니다.',
      bad: { file: 'Key.bad.tsx', Component: Bad },
      good: { file: 'Key.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/products/productQueries.ts', '이름표를 짓는 규칙과 쿼리 모음'],
    ['apps/web/src/shared/api/queryClient.ts', '앱 전체의 기본값과 재시도 판단'],
    ['apps/web/src/features/products/ProductListPage.tsx', '이전 목록을 흐리게 남겨 둡니다'],
  ],
};
export default topic;
