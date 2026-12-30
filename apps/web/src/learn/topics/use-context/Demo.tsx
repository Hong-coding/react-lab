import { createContext, use, useState } from 'react';

type Size = 'normal' | 'large';
const SizeContext = createContext<Size>('normal');

export default function Demo() {
  const [size, setSize] = useState<Size>('normal');
  return (
    <SizeContext value={size}>
      <div className="stack">
        <button
          type="button"
          className="btn"
          style={{ justifySelf: 'start' }}
          onClick={() => setSize(size === 'normal' ? 'large' : 'normal')}
        >
          글자 {size === 'normal' ? '크게' : '보통으로'}
        </button>
        <Menu title="일반 메뉴" />
        {/* 안쪽에 Provider를 하나 더 두면 이 아래에서는 이 값이 이깁니다. */}
        <SizeContext value="large">
          <Menu title="어린이 메뉴(항상 크게)" />
        </SizeContext>
      </div>
    </SizeContext>
  );
}

/** 글자 크기를 전혀 모릅니다. 그런데도 안쪽의 Price까지 값이 전해집니다. */
function Menu({ title }: { title: string }) {
  return (
    <div className="card">
      {title}: <Price value="4,000원" />
    </div>
  );
}

function Price({ value }: { value: string }) {
  // use(Context)는 useContext(Context)와 같은 일을 합니다. use는 if 안에서도 쓸 수 있습니다.
  const size = use(SizeContext);
  return <strong style={{ fontSize: size === 'large' ? '1.6rem' : '1rem' }}>{value}</strong>;
}
