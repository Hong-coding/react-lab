import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Pending.bad';
import Good from './Pending.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '로그인해야 들어가는 화면',
      guide:
        '로그인하지 않은 채 "쿠폰"을 눌러 보세요. 로그인 화면으로 갔다가, 로그인하면 쿠폰으로 돌아옵니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '"아직 모름"을 "로그인 안 함"으로 보기',
      why: '두 예제 모두 이미 로그인한 사람의 화면입니다. 실행하고 처음 1.5초를 보세요.',
      bad: { file: 'Pending.bad.tsx', Component: Bad },
      good: { file: 'Pending.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/features/auth/RequireAuth.tsx', '실제 문지기. 세 가지 상태를 나눠 다룹니다'],
    ['apps/web/src/features/auth/safeNext.ts', '돌아갈 주소가 우리 사이트인지 확인합니다'],
    [
      'apps/api/src/main/java/lab/cafe/config/SecurityConfig.java',
      '진짜 검사는 서버에 있는 이 표입니다',
    ],
  ],
};
export default topic;
