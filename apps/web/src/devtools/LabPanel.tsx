import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/shared/api/client';
import { showToast } from '@/shared/ui/toast';
import { useLabStore, type ApiLog } from './labStore';
import styles from './LabPanel.module.css';

const DELAYS = [0, 300, 1000, 3000];
const FAIL_RATES = [0, 0.3, 1];

/** 화면 오른쪽 아래의 학습 도구입니다. 요청이 언제 몇 번 갔는지 보고, 일부러 느리게·실패하게 합니다. */
export function LabPanel() {
  const { open, delay, failRate, showRenders, logs, set, clear } = useLabStore();
  const queryClient = useQueryClient();
  const pending = logs.filter((l) => !l.end).length;
  const altered = delay > 0 || failRate > 0;

  if (!open) {
    return (
      <button type="button" className={styles.toggle} onClick={() => set({ open: true })}>
        API 확인 {logs.length}건{pending > 0 && ` · ${pending}건 진행 중`}
        {altered && ' · 지연/오류 켜짐'}
      </button>
    );
  }

  const runDev = async (path: string, message: string) => {
    try {
      await api(path, { method: 'POST' });
      showToast(message);
    } catch {
      showToast('로그인한 뒤에 쓸 수 있습니다.', 'error');
    }
  };

  return (
    <aside className={styles.panel} aria-label="API 확인 패널">
      <div className="row between">
        <strong>API 확인</strong>
        <button type="button" className="btn" onClick={() => set({ open: false })}>
          닫기
        </button>
      </div>

      {import.meta.env.DEV && (
        <div className={styles.controls}>
          <label>
            지연{' '}
            <select value={delay} onChange={(e) => set({ delay: Number(e.target.value) })}>
              {DELAYS.map((ms) => (
                <option key={ms} value={ms}>
                  {ms === 0 ? '없음' : `${ms}ms`}
                </option>
              ))}
            </select>
          </label>
          <label>
            오류{' '}
            <select value={failRate} onChange={(e) => set({ failRate: Number(e.target.value) })}>
              {FAIL_RATES.map((rate) => (
                <option key={rate} value={rate}>
                  {rate === 0 ? '없음' : `${rate * 100}%`}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="btn"
            onClick={() => runDev('/dev/expire-access', '접근 토큰을 만료시켰습니다.')}
          >
            토큰 만료
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => runDev('/dev/simulate-order', '다른 단말의 주문을 만들었습니다.')}
          >
            주문 들어오게 하기
          </button>
        </div>
      )}
      <div className={styles.controls}>
        <label>
          <input
            type="checkbox"
            checked={showRenders}
            onChange={(e) => set({ showRenders: e.target.checked })}
          />{' '}
          렌더 횟수 보기
        </label>
        <button type="button" className="btn" onClick={() => queryClient.invalidateQueries()}>
          캐시 무효화
        </button>
        <button type="button" className="btn" onClick={clear}>
          기록 지우기
        </button>
      </div>

      <ol className={styles.logs}>
        {logs.length === 0 && <li className="soft">아직 요청이 없습니다.</li>}
        {logs.map((log) => (
          <LogRow key={log.id} log={log} count={countSame(logs, log)} />
        ))}
      </ol>
    </aside>
  );
}

/** 이 기록까지 같은 요청이 몇 번째인지 셉니다. 중복 요청을 눈으로 찾기 위한 숫자입니다. */
function countSame(logs: ApiLog[], log: ApiLog): number {
  return logs.filter((l) => l.id <= log.id && l.method === log.method && l.url === log.url).length;
}

function LogRow({ log, count }: { log: ApiLog; count: number }) {
  const status = log.end?.status;
  const tone =
    status === undefined ? 'wait' : typeof status === 'number' && status < 400 ? 'ok' : 'bad';
  return (
    <li>
      <details>
        <summary>
          <span className={styles.status} data-tone={tone}>
            {status === undefined
              ? '진행'
              : status === 'cancelled'
                ? '취소'
                : status === 'network'
                  ? '끊김'
                  : status}
          </span>
          <span className={styles.url}>
            {log.method} {decodeURI(log.url)}
          </span>
          <span className="num soft">
            {log.end ? `${log.end.ms}ms` : '…'} · {count}번째
          </span>
        </summary>
        <p className="soft">{new Date(log.startedAt).toLocaleTimeString('ko-KR')}에 보냄</p>
        {log.end?.body && <pre>{pretty(log.end.body)}</pre>}
      </details>
    </li>
  );
}

function pretty(body: string): string {
  try {
    return JSON.stringify(JSON.parse(body), null, 2);
  } catch {
    // 길어서 잘린 응답은 JSON으로 읽을 수 없으므로 그대로 보여 줍니다.
    return body;
  }
}
