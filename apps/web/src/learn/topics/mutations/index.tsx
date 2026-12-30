import type { Topic } from '../../types';
import content from './content.md?raw';
import Bad from './Forget.bad';
import Good from './Forget.good';
import Demo from './Demo';

const topic: Topic = {
  content,
  demos: [
    {
      title: '기다렸다 바꾸기와 먼저 바꾸기',
      guide:
        '두 버튼을 번갈아 눌러 반응 속도를 비교하세요. 그다음 실패하게 해 두고 "먼저 바꾸기"를 누르면 1초 뒤 원래대로 돌아옵니다. 이때 콘솔에 남는 404는 일부러 낸 것입니다.',
      file: 'Demo.tsx',
      Component: Demo,
    },
  ],
  mistakes: [
    {
      title: '저장하고 무효화를 잊기',
      why: '"추가"를 눌러 보세요. 잘못된 예는 저장됐다고 하면서 번호가 그대로입니다.',
      bad: { file: 'Forget.bad.tsx', Component: Bad },
      good: { file: 'Forget.good.tsx', Component: Good },
    },
  ],
  flow: {
    title: '장바구니에서 "주문하기"를 누르면 아래 파일을 차례로 지나갑니다.',
    files: [
      ['apps/web/src/features/cart/CheckoutForm.tsx', '입력을 검사하고 뮤테이션을 부릅니다'],
      [
        'apps/web/src/features/orders/orderQueries.ts',
        '요청을 보내고, 성공하면 무엇을 새로 받을지 정합니다',
      ],
      [
        'apps/api/src/main/java/lab/cafe/order/OrderController.java',
        '요청 본문을 검사해 서비스로 넘깁니다',
      ],
      [
        'apps/api/src/main/java/lab/cafe/order/OrderCreateInput.java',
        '서버가 받아들이는 값의 규칙입니다',
      ],
      [
        'apps/api/src/main/java/lab/cafe/order/OrderService.java',
        '금액을 계산하고, 같은 주문이 두 번 와도 한 번만 저장합니다',
      ],
      ['apps/api/src/main/resources/mapper/OrderMapper.xml', '주문·품목·이력을 저장하는 SQL입니다'],
    ],
  },
  appFiles: [
    [
      'apps/web/src/features/products/productQueries.ts',
      'useToggleLike가 네 단계를 모두 보여 줍니다',
    ],
    [
      'apps/web/src/features/orders/orderQueries.ts',
      '주문은 낙관적으로 바꾸지 않고 응답을 기다립니다',
    ],
  ],
};
export default topic;
