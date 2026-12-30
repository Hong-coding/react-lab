import { createContext, memo, use, useState } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

// 따로 바뀌는 값은 따로 둡니다. 입력 중인 글자는 멀리 보낼 필요가 없어 Context에서 뺐습니다.
const UserContext = createContext('');

export default function App() {
  const [typing, setTyping] = useState('');
  return (
    <UserContext value="하늘">
      <input
        className="input"
        aria-label="메모"
        placeholder="글자를 쳐 보세요"
        value={typing}
        onChange={(e) => setTyping(e.target.value)}
      />
      <UserName />
    </UserContext>
  );
}

const UserName = memo(function UserName() {
  const user = use(UserContext);
  return (
    <p>
      {user} 님 <RenderBadge name="UserName" watch={{ user }} />
    </p>
  );
});
