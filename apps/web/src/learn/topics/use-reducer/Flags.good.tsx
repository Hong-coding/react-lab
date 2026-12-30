import { useReducer } from 'react';

type State = { step: 'idle' | 'paying' | 'paid' } | { step: 'failed'; message: string };
type Action = { type: 'pay' } | { type: 'succeed' } | { type: 'fail'; message: string };

// 상태가 하나뿐이라 "결제 중이면서 실패"는 적을 방법이 없습니다.
function reducer(state: State, action: Action): State {
  if (action.type === 'pay') return state.step === 'paid' ? state : { step: 'paying' };
  if (state.step !== 'paying') return state;
  return action.type === 'fail' ? { step: 'failed', message: action.message } : { step: 'paid' };
}

export default function Payment() {
  const [state, dispatch] = useReducer(reducer, { step: 'idle' });
  return (
    <div className="stack">
      <div className="row">
        <button type="button" className="btn" onClick={() => dispatch({ type: 'pay' })}>
          결제
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => dispatch({ type: 'fail', message: '카드를 읽지 못했습니다.' })}
        >
          실패
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: 'succeed' })}>
          성공
        </button>
      </div>
      {state.step === 'paying' && <p>결제하는 중입니다</p>}
      {state.step === 'failed' && <p>{state.message}</p>}
      {state.step === 'paid' && <p>결제했습니다</p>}
    </div>
  );
}
