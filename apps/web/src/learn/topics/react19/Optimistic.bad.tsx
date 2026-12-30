import { useOptimistic, useState } from 'react';
import { wait } from '../../ui/helpers';

export default function Like() {
  const [liked, setLiked] = useState(false);
  const [shown, setShown] = useOptimistic(liked);

  const toggle = async () => {
    // 문제: 액션 밖에서 불렀습니다. React는 언제까지 보여 줄지 몰라 바로 되돌리고 경고합니다.
    setShown(!liked);
    await wait(1000);
    setLiked(!liked);
  };

  return (
    <button type="button" className="btn" aria-pressed={shown} onClick={() => void toggle()}>
      {shown ? '♥ 좋아요' : '♡ 좋아요'}
    </button>
  );
}
