import { useId, useRef, useState, type KeyboardEvent } from 'react';

const TABS = [
  { name: '원두', text: '에티오피아와 콜롬비아를 섞었습니다.' },
  { name: '우유', text: '귀리 음료로 바꿀 수 있습니다.' },
  { name: '컵', text: '개인 컵을 가져오면 500원을 빼 드립니다.' },
];

export default function Demo() {
  const [selected, setSelected] = useState(0);
  const id = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (index: number) => {
    // 끝에서 오른쪽을 누르면 처음으로 돌아갑니다.
    const next = (index + TABS.length) % TABS.length;
    setSelected(next);
    buttons.current[next]?.focus();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') move(selected + 1);
    if (event.key === 'ArrowLeft') move(selected - 1);
  };

  return (
    <div className="stack">
      <div className="row" role="tablist" aria-label="재료 안내">
        {TABS.map((tab, i) => (
          <button
            key={tab.name}
            ref={(element) => {
              buttons.current[i] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            className={i === selected ? 'btn btn-primary' : 'btn'}
            aria-selected={i === selected}
            aria-controls={`${id}-panel`}
            // 묶음에는 Tab으로 한 번만 들어오고, 안에서는 화살표로 움직입니다.
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={onKeyDown}
          >
            {tab.name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${selected}`}>
        {TABS[selected]?.text}
      </div>
    </div>
  );
}
