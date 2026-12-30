import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './TooHigh.bad';
import Good from './TooHigh.good';
import Demo from './Demo';
import Measure from './Measure';

const topic: Topic = {
  content,
  demos: [
    {
      title: '표시 한 줄의 차이',
      guide:
        '양쪽에서 "상관없는 숫자"를 여러 번 눌러 계산 횟수를 비교하세요. 개발 모드에서는 StrictMode 때문에 횟수가 두 번씩 오릅니다.',
      file: 'Demo.tsx',
      more: ['heavyList.ts'],
      Component: Demo,
    },
    {
      title: 'Profiler로 재기',
      guide:
        '줄 수를 바꾸며 그리는 데 걸린 시간을 보세요. 빌드한 결과에서는 재는 기능이 꺼져 있어 숫자가 나오지 않습니다.',
      file: 'Measure.tsx',
      Component: Measure,
    },
  ],
  mistakes: [
    {
      title: 'state를 너무 높은 곳에 두기',
      why: '메모를 빠르게 쳐 보세요. 잘못된 예는 글자마다 보고서를 다시 그려 버벅입니다.',
      bad: { file: 'TooHigh.bad.tsx', Component: Bad },
      good: { file: 'TooHigh.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/vite.config.ts', 'React Compiler를 표시한 곳에만 켠 설정'],
    [
      'apps/web/src/features/products/SearchBox.tsx',
      '입력 중인 글자를 목록 화면이 아니라 입력칸 안에 둡니다',
    ],
  ],
};
export default topic;
