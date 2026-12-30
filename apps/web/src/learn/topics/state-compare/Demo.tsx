import type { ComponentType } from 'react';
import Lifted from './Lifted';
import Local from './Local';
import WithContext from './WithContext';
import WithReducer from './WithReducer';
import WithRedux from './WithRedux';
import WithZustand from './WithZustand';

const WAYS: [title: string, Component: ComponentType][] = [
  ['1. 지역 상태(함께 볼 수 없음)', Local],
  ['2. 끌어올리기', Lifted],
  ['3. Context', WithContext],
  ['4. useReducer + Context', WithReducer],
  ['5. zustand', WithZustand],
  ['6. Redux Toolkit', WithRedux],
];

export default function Demo() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
        gap: 12,
      }}
    >
      {WAYS.map(([title, Component]) => (
        <section key={title} className="card" aria-label={title}>
          <strong>{title}</strong>
          <Component />
        </section>
      ))}
    </div>
  );
}
