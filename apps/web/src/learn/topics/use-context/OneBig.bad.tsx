import { createContext, memo, use, useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

const AppContext = createContext({ user: '', typing: '' });

export default function App() {
  const [typing, setTyping] = useState('');
  return (
    // 문제: 상관없는 값을 한 객체에 담았습니다. 글자를 칠 때마다 새 객체라
    // user만 쓰는 곳까지 다시 그려집니다.
    <AppContext value={{ user: '하늘', typing }}>
      <input
        className="input"
        aria-label="메모"
        placeholder="글자를 쳐 보세요"
        value={typing}
        onChange={(e) => setTyping(e.target.value)}
      />
      <UserName />
    </AppContext>
  );
}

const UserName = memo(function UserName() {
  const { user } = use(AppContext);
  return (
    <p>
      {user} 님 <RenderBadge name="UserName" watch={{ user }} />
    </p>
  );
});
