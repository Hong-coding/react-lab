import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './OneBig.bad';
import Good from './OneBig.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '중간을 건너뛰어 전달하기',
      guide:
        '글자 크기를 바꿔 보세요. `Menu`는 크기를 모르지만 그 안의 `Price`는 바뀝니다. 어린이 메뉴는 더 가까운 Provider를 따릅니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '한 Context에 모두 담기',
      why: '메모를 쳐 보세요. 잘못된 예에서는 이름이 그대로인데도 `UserName`이 글자마다 다시 그려집니다. 배지의 이유가 "부모가 다시 그려져서"로 나오는 것은, 지켜보는 `user`는 그대로인데 Context 때문에 그려졌다는 뜻입니다.',
      bad: { file: 'OneBig.bad.tsx', Component: Bad },
      good: { file: 'OneBig.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/theme/themeContext.ts', 'Provider 밖에서 쓰면 오류를 내는 훅'],
    ['apps/web/src/features/theme/ThemeProvider.tsx', 'value를 useMemo로 고정합니다'],
  ],
};
export default topic;
