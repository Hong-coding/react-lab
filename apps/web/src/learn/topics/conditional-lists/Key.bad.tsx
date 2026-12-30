import { useState } from 'react';

export default function WaitingList() {
  const [guests, setGuests] = useState([
    { id: 1, name: '하늘' },
    { id: 2, name: '바다' },
  ]);

  const addFirst = () => {
    const id = guests.length + 1;
    setGuests([{ id, name: `새 손님 ${id}` }, ...guests]);
  };

  return (
    <div className="stack">
      <button type="button" className="btn" onClick={addFirst}>
        맨 앞에 손님 추가
      </button>
      <ul>
        {guests.map((guest, index) => (
          // 문제: 맨 앞에 손님이 끼어들면 순번이 모두 밀려 메모가 다른 손님에게 붙습니다.
          <li key={index}>
            {guest.name} <input aria-label={`${guest.name} 메모`} placeholder="메모" />
          </li>
        ))}
      </ul>
    </div>
  );
}
