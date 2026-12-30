import { useState } from 'react';
import { useDebouncedCallback } from '@/shared/hooks/useDebouncedCallback';
import { useStoredState } from './useStoredState';

export default function Demo() {
  const [nickname, setNickname] = useStoredState('react-lab:demo-nickname', '');
  const [typed, setTyped] = useState(0);
  const [searches, setSearches] = useState<string[]>([]);
  const search = useDebouncedCallback(
    (text: string) => setSearches((before) => [...before, text].slice(-5)),
    500,
  );

  return (
    <div className="stack">
      <div className="row">
        <input
          className="input"
          style={{ width: 240 }}
          aria-label="별명"
          placeholder="별명(새로고침해도 남습니다)"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />
        <span>안녕하세요, {nickname || '손님'}</span>
      </div>
      <div className="row">
        <input
          className="input"
          style={{ width: 240 }}
          aria-label="찾을 말"
          placeholder="찾을 말을 쳐 보세요"
          onChange={(e) => {
            setTyped(typed + 1);
            search(e.target.value);
          }}
        />
        <span className="num">
          입력 {typed}번 → 검색 {searches.length}번 {searches.join(' / ')}
        </span>
      </div>
    </div>
  );
}
