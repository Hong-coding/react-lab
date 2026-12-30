import type { Topic } from '../../types';
import content from './content.md?raw';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '지금 실행 중인 모드',
      guide: '개발 서버와 빌드한 결과에서 각각 열어 값을 비교하세요.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '비밀 키를 화면 코드에 넣기',
      why: '실행하지 않고 코드만 비교합니다.',
      bad: { file: 'Secret.bad.ts' },
      good: { file: 'Secret.good.ts' },
    },
  ],
  appFiles: [
    ['apps/web/vite.config.ts', '개발 서버, 프록시, 빌드 설정'],
    ['apps/api/src/main/resources/application.yml', '서버의 환경 변수를 한 곳에서 읽습니다'],
    [
      'apps/api/src/main/java/lab/cafe/config/WebConfig.java',
      '빌드한 화면을 함께 내보내고 새로고침을 처리합니다',
    ],
  ],
};
export default topic;
