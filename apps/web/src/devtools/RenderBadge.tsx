import { useEffect, useRef } from 'react';
import { useLabStore } from './labStore';
import styles from './RenderBadge.module.css';

interface Props {
  name: string;
  /** 지켜볼 값들입니다. 지난번과 달라진 것을 골라 "왜 다시 그렸는지"로 보여 줍니다. */
  watch?: Record<string, unknown>;
}

/**
 * 이 배지를 넣은 컴포넌트가 몇 번 그려졌는지, 무엇이 바뀌어 다시 그렸는지 보여 줍니다.
 *
 * 화면 글자를 state가 아니라 DOM에 직접 쓰는 이유: 숫자를 state로 두면
 * "센 결과를 보여 주려고 또 그리는" 일이 생겨 측정이 틀어집니다.
 */
export function RenderBadge({ name, watch = {} }: Props) {
  const element = useRef<HTMLSpanElement>(null);
  const memory = useRef<{ count: number; watch: Props['watch']; token: object | null }>({
    count: 0,
    watch: undefined,
    token: null,
  });
  // 그릴 때마다 새로 생기는 표식입니다. StrictMode는 effect를 두 번 실행하는데,
  // 그때는 표식이 같으므로 한 번만 셀 수 있습니다.
  const token = {};

  useEffect(() => {
    const m = memory.current;
    if (m.token === token) return;
    const reason = m.watch ? describeChange(m.watch, watch) : '처음 그림';
    m.token = token;
    m.watch = watch;
    m.count += 1;
    if (!element.current) return;
    element.current.textContent = `${name} ${m.count}회 · ${reason}`;
    element.current.animate?.([{ opacity: 0.25 }, { opacity: 1 }], 400);
  });

  return <span ref={element} className={styles.badge} data-render-badge={name} />;
}

function describeChange(before: Record<string, unknown>, after: Record<string, unknown>): string {
  const changed = Object.keys(after).filter((key) => !Object.is(before[key], after[key]));
  if (changed.length === 0) return '부모가 다시 그려져서';
  return changed
    .map((key) => (sameContent(before[key], after[key]) ? `${key}(내용은 같고 참조만 바뀜)` : key))
    .join(', ');
}

function sameContent(a: unknown, b: unknown): boolean {
  if (typeof a === 'function' && typeof b === 'function') return true;
  if (typeof a !== 'object' || typeof b !== 'object') return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/** 서비스 화면에서는 학습 도구 스위치를 켰을 때만 보입니다. */
export function AppRenderBadge(props: Props) {
  const show = useLabStore((s) => s.showRenders);
  return show ? <RenderBadge {...props} /> : null;
}
