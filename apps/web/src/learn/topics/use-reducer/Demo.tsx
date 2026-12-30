import { useReducer } from 'react';

type State =
  { step: 'waiting' } | { step: 'making'; cups: number } | { step: 'done'; cups: number };

type Action = { type: 'start' } | { type: 'add-cup' } | { type: 'finish' } | { type: 'reset' };

/** 규칙이 전부 여기 있습니다. 상황에 맞지 않는 액션이 오면 상태를 그대로 돌려줍니다. */
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'start':
      return state.step === 'waiting' ? { step: 'making', cups: 1 } : state;
    case 'add-cup':
      return state.step === 'making' ? { ...state, cups: state.cups + 1 } : state;
    case 'finish':
      return state.step === 'making' ? { step: 'done', cups: state.cups } : state;
    case 'reset':
      return { step: 'waiting' };
  }
}

export default function Demo() {
  const [state, dispatch] = useReducer(reducer, { step: 'waiting' });

  return (
    <div className="stack">
      <strong role="status">
        {state.step === 'waiting' && '주문을 기다리는 중'}
        {state.step === 'making' && `${state.cups}잔 만드는 중`}
        {state.step === 'done' && `${state.cups}잔 완성`}
      </strong>
      {/* 버튼을 일부러 모두 켜 두었습니다. 순서에 맞지 않게 눌러도 이상한 상태가 되지 않습니다. */}
      <div className="row">
        <button type="button" className="btn" onClick={() => dispatch({ type: 'start' })}>
          만들기 시작
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: 'add-cup' })}>
          한 잔 추가
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: 'finish' })}>
          완성
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: 'reset' })}>
          처음으로
        </button>
      </div>
    </div>
  );
}
