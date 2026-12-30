import { RenderBadge } from '@/devtools/RenderBadge';

/** 여섯 방식이 함께 쓰는 화면 조각과 계산입니다. 상태를 어디에 두는지는 전혀 모릅니다. */
export interface Line {
  name: string;
  quantity: number;
}

export const MENU = ['아메리카노', '카페라떼', '소금빵'];

export function addLine(lines: Line[], name: string): Line[] {
  return lines.some((l) => l.name === name)
    ? lines.map((l) => (l.name === name ? { ...l, quantity: l.quantity + 1 } : l))
    : [...lines, { name, quantity: 1 }];
}

export const kinds = (lines: Line[]) => lines.length;

export function AddButtons({ onAdd }: { onAdd: (name: string) => void }) {
  return (
    <div className="row">
      {MENU.map((name) => (
        <button key={name} type="button" className="btn" onClick={() => onAdd(name)}>
          {name} 담기
        </button>
      ))}
      <RenderBadge name="버튼" />
    </div>
  );
}

export function KindCount({ count }: { count: number }) {
  return (
    <div>
      {count}종류 <RenderBadge name="종류" watch={{ count }} />
    </div>
  );
}

export function CartLines({ lines }: { lines: Line[] }) {
  return (
    <div>
      {lines.length === 0 ? '비어 있음' : lines.map((l) => `${l.name} ${l.quantity}개`).join(', ')}{' '}
      <RenderBadge name="목록" watch={{ lines }} />
    </div>
  );
}

/** 장바구니와 아무 상관이 없습니다. 이 배지의 숫자가 늘면 헛일을 한 것입니다. */
export function Banner() {
  return (
    <div className="soft">
      오늘은 소금빵이 맛있습니다 <RenderBadge name="배너" />
    </div>
  );
}
