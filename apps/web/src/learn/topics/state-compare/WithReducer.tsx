import { createContext, use, useReducer, type Dispatch } from 'react';
import { addLine, AddButtons, Banner, CartLines, KindCount, kinds, type Line } from './parts';

type Action = { type: 'added'; name: string } | { type: 'cleared' };

function reducer(lines: Line[], action: Action): Line[] {
  switch (action.type) {
    case 'added':
      return addLine(lines, action.name);
    case 'cleared':
      return [];
  }
}

// 읽는 통로와 바꾸는 통로를 나눴습니다. dispatch는 바뀌지 않으므로 버튼은 다시 그려지지 않습니다.
const LinesContext = createContext<Line[]>([]);
const DispatchContext = createContext<Dispatch<Action>>(() => undefined);

export default function WithReducer() {
  return (
    <Provider>
      <div className="stack" style={{ gap: 8 }}>
        <Buttons />
        <Count />
        <Lines />
        <Banner />
      </div>
    </Provider>
  );
}

function Provider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  return (
    <LinesContext value={lines}>
      <DispatchContext value={dispatch}>{children}</DispatchContext>
    </LinesContext>
  );
}

function Buttons() {
  const dispatch = use(DispatchContext);
  return <AddButtons onAdd={(name) => dispatch({ type: 'added', name })} />;
}
function Count() {
  return <KindCount count={kinds(use(LinesContext))} />;
}
function Lines() {
  return <CartLines lines={use(LinesContext)} />;
}
