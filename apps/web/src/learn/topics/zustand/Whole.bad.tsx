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
  // 문제: 선택자 없이 통째로 받으면 스토어의 무엇이 바뀌어도 다시 그려집니다.
  const { name } = useProfile();
  return (
    <div>
      {name} 님 <RenderBadge name="Name" watch={{ name }} />
    </div>
  );
}
