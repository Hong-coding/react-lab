import { create } from 'zustand';
import { RenderBadge } from '@/devtools/RenderBadge';

const useProfile = create(() => ({ name: '하늘', visits: 0 }));
const visit = () => useProfile.setState((s) => ({ visits: s.visits + 1 }));

export default function Profile() {
  return (
    <div className="stack">
      <button type="button" className="btn" onClick={visit}>
        방문 횟수만 늘리기
      </button>
      <Name />
    </div>
  );
}

function Name() {
  // name이 그대로면 다시 그려지지 않습니다.
  const name = useProfile((s) => s.name);
  return (
    <div>
      {name} 님 <RenderBadge name="Name" watch={{ name }} />
    </div>
  );
}
