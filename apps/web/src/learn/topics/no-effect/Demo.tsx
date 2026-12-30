import { useState } from 'react';

const GUESTS = ['하늘', '바다', '구름'];

export default function Demo() {
  const [guest, setGuest] = useState('하늘');
  return (
    <div className="stack">
      <div className="row" role="group" aria-label="손님">
        {GUESTS.map((name) => (
          <button
            key={name}
            type="button"
            className="btn"
            aria-pressed={name === guest}
            onClick={() => setGuest(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {/* 손님이 바뀌면 key도 바뀌어 메모 칸이 새로 시작합니다. 초기화용 effect가 필요 없습니다. */}
      <GuestNote key={guest} guest={guest} />
    </div>
  );
}

function GuestNote({ guest }: { guest: string }) {
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState('');
  // 계산하면 나오는 값이라 state도 effect도 쓰지 않습니다.
  const changed = note !== saved;

  // 저장은 "버튼을 눌렀기 때문에" 일어나는 일이라 이벤트 핸들러에 둡니다.
  const save = () => setSaved(note);

  return (
    <div className="row">
      <input
        className="input"
        style={{ width: 'min(320px, 100%)' }}
        aria-label={`${guest} 님 메모`}
        placeholder={`${guest} 님 메모`}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <button type="button" className="btn" disabled={!changed} onClick={save}>
        저장
      </button>
      <span>{changed ? '저장하지 않은 내용이 있습니다' : '저장됨'}</span>
    </div>
  );
}
