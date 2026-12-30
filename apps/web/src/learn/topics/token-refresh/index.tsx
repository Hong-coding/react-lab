import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Each.bad';
import Good from './Each.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '만료된 순간을 눈으로 보기',
      guide:
        '버튼을 누르면 실제 토큰을 만료시킨 뒤 요청 세 개를 보냅니다. 401이 여러 건이어도 refresh는 한 건인지 확인하세요. 개발 모드에서만 동작합니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '요청마다 따로 갱신하기',
      why: '두 예제의 갱신 횟수를 비교하세요. 로그인이 실제로 풀리지 않게 작은 가짜 서버로 만들었습니다.',
      bad: { file: 'Each.bad.tsx', Component: Bad },
      good: { file: 'Each.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    ['apps/web/src/shared/api/client.ts', 'refreshOnce가 갱신을 하나로 모읍니다'],
    ['apps/api/src/main/java/lab/cafe/auth/AuthService.java', '토큰 만들기, 회전, 해시 저장'],
    ['apps/api/src/main/java/lab/cafe/auth/TokenCookies.java', '쿠키 옵션과 그 이유'],
  ],
};
export default topic;
