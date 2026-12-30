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
  flow: {
    title:
      '상품 화면에서 "라떼"를 검색하면 아래 파일을 차례로 지나갑니다. 돌아올 때는 거꾸로입니다.',
    files: [
      [
        'apps/web/src/features/products/ProductListPage.tsx',
        '주소의 검색 조건으로 쿼리를 부릅니다',
      ],
      ['apps/web/src/features/products/productQueries.ts', '어떤 주소로 무엇을 보낼지 정합니다'],
      ['apps/web/src/shared/api/client.ts', '실제로 fetch를 부르고 오류를 한 모양으로 바꿉니다'],
      [
        'apps/api/src/main/java/lab/cafe/product/ProductController.java',
        '주소와 자바 메서드를 잇습니다',
      ],
      ['apps/api/src/main/java/lab/cafe/product/ProductService.java', '업무 규칙을 판단합니다'],
      [
        'apps/api/src/main/java/lab/cafe/product/ProductMapper.java',
        '자바 메서드 이름과 SQL의 이름표를 잇습니다',
      ],
      ['apps/api/src/main/resources/mapper/ProductMapper.xml', 'DB에 보내는 SQL입니다'],
      ['apps/api/src/main/resources/db/migration/V1__schema.sql', 'SQL이 읽는 테이블의 모양입니다'],
    ],
  },
  appFiles: [
    [
      'apps/web/src/shared/api/client.ts',
      '모든 요청이 지나는 한 곳. fetch의 빈틈을 여기서 메웁니다',
    ],
    [
      'apps/api/src/main/java/lab/cafe/common/ApiExceptionHandler.java',
      '서버가 모든 오류를 한 모양으로 바꿉니다',
    ],
  ],
};
export default topic;
