import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Race.bad';
import Good from './Race.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: 'fetch만으로 만든 목록',
      guide:
        '분류를 바꿔 보고 "없는 주소"도 눌러 보세요. 이 예제는 fetch를 직접 부르므로 API 확인 패널에는 나오지 않습니다. 브라우저 개발자 도구의 Network 탭에서 확인하세요. 없는 주소를 누르면 콘솔에 404가 남는 것이 정상입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '늦게 온 옛 결과가 덮어쓰기',
      why: '"커피"를 누르고 곧바로 "차"를 누른 뒤 2초 기다리세요. 잘못된 예는 차를 골랐는데 커피 목록이 나옵니다.',
      bad: { file: 'Race.bad.tsx', Component: Bad },
      good: { file: 'Race.good.tsx', Component: Good },
    },
  ],
  appFiles: [
    [
      'apps/web/src/shared/api/client.ts',
      '모든 요청이 지나는 한 곳. fetch의 빈틈을 여기서 메웁니다',
    ],
    ['packages/shared/src/common.ts', '서버와 약속한 오류 모양'],
  ],
};
export default topic;
