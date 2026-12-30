import { useState, type CSSProperties } from 'react';
import styles from './Demo.module.css';

export default function Demo() {
  const [percent, setPercent] = useState(30);
  return (
    <div className="stack">
      <label htmlFor="stamp">스탬프 {percent}%</label>
      <input
        id="stamp"
        type="range"
        step={10}
        value={percent}
        onChange={(e) => setPercent(Number(e.target.value))}
      />
      {/* CSS 변수는 CSSProperties 타입에 없어 한 번 알려 줘야 합니다. */}
      <div className={styles.track} style={{ '--percent': percent } as CSSProperties}>
        <div />
      </div>
      <span className="soft">
        실제 클래스 이름: <code>{styles.track}</code>
      </span>
    </div>
  );
}
