import { startTransition, useOptimistic, useState } from 'react';
import { wait } from '../../ui/helpers';

export default function Like() {
  const [liked, setLiked] = useState(false);
  const [shown, setShown] = useOptimistic(liked);

  const toggle = () =>
    // 액션이 끝날 때까지 낙관적인 값이 유지됩니다.
    startTransition(async () => {
      setShown(!liked);
      await wait(1000);
      startTransition(() => setLiked(!liked));
    });

  return (
    <button type="button" className="btn" aria-pressed={shown} onClick={toggle}>
      {shown ? '♥ 좋아요' : '♡ 좋아요'}
    </button>
  );
}
