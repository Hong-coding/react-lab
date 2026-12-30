import { useEffect, useState } from 'react';
import { createChannel } from './channel';

const channel = createChannel();

export default function Room() {
  const [room, setRoom] = useState(1);
  const [heard, setHeard] = useState(0);

  useEffect(() => {
    // 문제: 구독을 끊지 않습니다. 방을 옮길 때마다 듣는 귀가 하나씩 늘어납니다.
    channel.subscribe(() => setHeard((n) => n + 1));
  }, [room]);

  return (
    <div className="row">
      <button type="button" className="btn" onClick={() => setRoom(room + 1)}>
        {room}번 방에서 옮기기
      </button>
      <button type="button" className="btn" onClick={channel.send}>
        소식 하나 보내기
      </button>
      <span className="num">들은 횟수 {heard}</span>
    </div>
  );
}
