import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useShallow } from 'zustand/shallow';
import { RenderBadge } from '@/devtools/RenderBadge';

interface Settings {
  size: '작게' | '크게';
  cups: number;
  toggleSize: () => void;
  addCup: () => void;
}

const useSettings = create<Settings>()(
  persist(
    (set) => ({
      size: '작게',
      cups: 0,
      toggleSize: () => set((s) => ({ size: s.size === '작게' ? '크게' : '작게' })),
      addCup: () => set((s) => ({ cups: s.cups + 1 })),
    }),
    { name: 'react-lab:demo-settings', version: 1 },
  ),
);

/** 컴포넌트가 아닌 보통 함수에서도 스토어를 바꿀 수 있습니다. */
function resetFromOutside() {
  useSettings.setState({ cups: 0, size: '작게' });
}

export default function Demo() {
  return (
    <div className="stack">
      <Controls />
      <SizeOnly />
      <CupsOnly />
      <Both />
    </div>
  );
}

function Controls() {
  const toggleSize = useSettings((s) => s.toggleSize);
  const addCup = useSettings((s) => s.addCup);
  return (
    <div className="row">
      <button type="button" className="btn" onClick={toggleSize}>
        크기 바꾸기
      </button>
      <button type="button" className="btn" onClick={addCup}>
        한 잔 더
      </button>
      <button type="button" className="btn" onClick={resetFromOutside}>
        React 밖에서 되돌리기
      </button>
    </div>
  );
}

function SizeOnly() {
  const size = useSettings((s) => s.size);
  return (
    <div>
      크기 {size} <RenderBadge name="크기만" watch={{ size }} />
    </div>
  );
}

function CupsOnly() {
  const cups = useSettings((s) => s.cups);
  return (
    <div className="num">
      {cups}잔 <RenderBadge name="잔만" watch={{ cups }} />
    </div>
  );
}

function Both() {
  // 객체로 여러 값을 고를 때는 useShallow로 안쪽 값끼리 비교하게 합니다.
  const { size, cups } = useSettings(useShallow((s) => ({ size: s.size, cups: s.cups })));
  return (
    <div className="num">
      {size} {cups}잔 <RenderBadge name="둘 다" watch={{ size, cups }} />
    </div>
  );
}
