import type { Topic } from './types';

export interface TopicEntry {
  slug: string;
  title: string;
  summary: string;
  load: () => Promise<{ default: Topic }>;
}
export interface TopicGroup {
  name: string;
  topics: TopicEntry[];
}

const modules = import.meta.glob<{ default: Topic }>('./topics/*/index.tsx');

function entry(slug: string, title: string, summary: string): TopicEntry {
  const load = modules[`./topics/${slug}/index.tsx`];
  if (!load) throw new Error(`학습 주제 폴더가 없습니다: ${slug}`);
  return { slug, title, summary, load };
}

/** 위에서부터 차례로 보면 되는 학습 순서입니다. 내용은 주제를 열 때 내려받습니다. */
export const GROUPS: TopicGroup[] = [
  {
    name: '기초',
    topics: [
      entry(
        'jsx-components',
        'JSX와 컴포넌트',
        '화면을 함수로 나누고 props와 children으로 값을 넘깁니다.',
      ),
      entry('state-events', 'state와 이벤트', '값이 바뀌면 화면이 따라 바뀌는 원리를 봅니다.'),
      entry(
        'conditional-lists',
        '조건부·목록 렌더링과 key',
        '있을 때만 보이고, 여러 개를 반복해 그립니다.',
      ),
      entry(
        'inputs',
        '제어·비제어 입력',
        '입력값을 React가 쥐는 방식과 브라우저에 맡기는 방식을 비교합니다.',
      ),
      entry(
        'lifting-state',
        '컴포넌트 쪼개기와 상태 끌어올리기',
        '두 컴포넌트가 같은 값을 보게 만듭니다.',
      ),
    ],
  },
  {
    name: '훅',
    topics: [
      entry('use-effect', 'useEffect', 'React 바깥과 맞추고, 정리하는 법을 배웁니다.'),
      entry('no-effect', 'useEffect가 필요 없을 때', '가장 흔한 과용을 골라 고칩니다.'),
      entry('use-ref', 'useRef', '다시 그리지 않고 기억하고, DOM을 직접 만집니다.'),
      entry('use-reducer', 'useReducer', '얽힌 상태 변화를 한 함수로 모읍니다.'),
      entry('use-context', 'useContext', '중간을 거치지 않고 값을 내려보냅니다.'),
      entry('memo-callback', 'memo·useMemo·useCallback', '불필요한 계산과 렌더를 건너뜁니다.'),
      entry('use-id', 'useId', '겹치지 않는 id로 라벨과 입력을 잇습니다.'),
      entry(
        'transitions',
        'useTransition·useDeferredValue',
        '급한 일과 천천히 해도 되는 일을 나눕니다.',
      ),
      entry('custom-hooks', '커스텀 훅', '상태가 있는 로직을 떼어 내 다시 씁니다.'),
      entry(
        'react19',
        'React 19의 새 훅',
        'use, useActionState, useOptimistic을 실제 API로 씁니다.',
      ),
    ],
  },
  {
    name: '상태 관리',
    topics: [
      entry(
        'state-compare',
        '같은 장바구니, 여섯 가지 방법',
        '방식별로 나란히 돌려 보고 고르는 기준을 세웁니다.',
      ),
      entry('zustand', 'zustand 제대로 쓰기', '선택자, 저장, React 밖에서 쓰기를 다룹니다.'),
      entry(
        'server-state',
        '서버 상태는 다르다',
        '서버 데이터를 useState에 복사하면 생기는 일을 봅니다.',
      ),
      entry('url-state', 'URL도 상태다', '검색 조건을 주소에 두면 공짜로 얻는 것들입니다.'),
    ],
  },
  {
    name: '라우팅',
    topics: [
      entry('nested-routes', '중첩 라우트와 레이아웃', '틀은 두고 안쪽만 갈아 끼웁니다.'),
      entry('route-params', '동적 파라미터', '주소의 일부를 값으로 받습니다.'),
      entry('protected-routes', '보호된 라우트', '로그인과 권한을 확인하고 들여보냅니다.'),
      entry(
        'lazy-errors',
        'lazy 로딩과 오류 화면',
        '필요할 때 내려받고, 실패를 그 자리에서 막습니다.',
      ),
      entry(
        'loader-action',
        'loader·action 방식',
        '그리기 전에 가져오는 방식과 컴포넌트에서 가져오는 방식을 비교합니다.',
      ),
      entry('use-blocker', '이동 전 확인', '저장하지 않은 입력을 지켜 줍니다.'),
    ],
  },
  {
    name: '서버 통신',
    topics: [
      entry('fetch-basics', 'fetch로 직접 만들기', '로딩·오류·경쟁 상태·취소를 손으로 다룹니다.'),
      entry('query-basics', 'TanStack Query 기초', '캐시, 중복 제거, 재시도를 맡깁니다.'),
      entry('mutations', '저장과 낙관적 업데이트', '바꾼 뒤 화면을 맞추는 두 가지 방법입니다.'),
      entry('infinite-scroll', '무한 스크롤', '쪽을 이어 붙이고 바닥을 알아챕니다.'),
      entry(
        'token-refresh',
        '로그인 유지와 토큰 갱신',
        '만료된 뒤에도 사용자가 모르게 이어 갑니다.',
      ),
      entry('realtime', '실시간 알림(SSE)', '서버가 먼저 말을 거는 연결을 다룹니다.'),
    ],
  },
  {
    name: '폼과 화면 품질',
    topics: [
      entry('forms', '폼과 검증', '직접 만든 폼과 React Hook Form + zod를 비교합니다.'),
      entry('suspense', 'Suspense와 Error Boundary', '로딩과 오류를 컴포넌트 밖으로 옮깁니다.'),
      entry('portal-modal', '포털과 모달', '부모 스타일에 갇히지 않는 창을 만듭니다.'),
      entry('accessibility', '접근성', '키보드와 화면 낭독기로도 쓸 수 있게 만듭니다.'),
      entry('styling', '스타일링', 'CSS Modules와 변수로 다크 모드까지 처리합니다.'),
    ],
  },
  {
    name: '성능',
    topics: [
      entry('virtual-list', '가상 목록', '1만 줄을 스무 줄만 그려 보여 줍니다.'),
      entry(
        'profiler-compiler',
        'Profiler와 React Compiler',
        '재고 나서 고치고, 자동 최적화를 맛봅니다.',
      ),
    ],
  },
  {
    name: '내보내기',
    topics: [
      entry('testing', '테스트', '사용자가 하는 대로 확인합니다.'),
      entry('build-env', '빌드·환경 변수·배포', '개발 모드와 빌드 결과의 차이를 확인합니다.'),
    ],
  },
];

export const TOPICS = GROUPS.flatMap((g) => g.topics);
