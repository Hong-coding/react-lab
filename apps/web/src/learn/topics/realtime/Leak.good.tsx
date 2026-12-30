import { useEffect, useState } from 'react';
import { createChannel } from './channel';

const channel = createChannel();

export default function Room() {
  const [room, setRoom] = useState(1);
  const [heard, setHeard] = useState(0);

  useEffect(() => {
    // subscribe가 돌려준 "끊는 함수"를 그대로 정리 함수로 씁니다.
    return channel.subscribe(() => setHeard((n) => n + 1));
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
