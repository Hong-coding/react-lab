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
        {guests.map((guest) => (
          // id는 순서가 바뀌어도 그 손님을 따라다닙니다.
          <li key={guest.id}>
            {guest.name} <input aria-label={`${guest.name} 메모`} placeholder="메모" />
          </li>
        ))}
      </ul>
    </div>
  );
}
