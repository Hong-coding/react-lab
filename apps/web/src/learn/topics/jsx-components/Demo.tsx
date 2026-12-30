import type { ReactNode } from 'react';
import { formatWon } from '@/shared/lib/format';

export default function Demo() {
  return (
    <Card title="커피">
      <MenuItem name="아메리카노" price={4000} />
      <MenuItem name="카페라떼" price={4800} isNew />
    </Card>
  );
}

/** 안에 무엇이 들어올지 모르는 틀입니다. 내용은 children으로 받습니다. */
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card">
      <h4 style={{ margin: 0 }}>{title}</h4>
      <ul>{children}</ul>
    </section>
  );
}

interface MenuItemProps {
  name: string;
  price: number;
  // 물음표는 "안 넘겨도 된다"는 뜻입니다. 안 넘기면 아래의 기본값을 씁니다.
  isNew?: boolean;
}

function MenuItem({ name, price, isNew = false }: MenuItemProps) {
  return (
    <li>
      {name} {formatWon(price)} {isNew && <strong>새 메뉴</strong>}
    </li>
  );
}
