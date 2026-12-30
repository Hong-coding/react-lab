type Loader = () => Promise<string>;

/**
 * 소스를 문서에 베껴 두지 않고 실제 파일을 그대로 읽어 옵니다. 그래서 코드를 고치면
 * 학습 화면의 코드도 함께 바뀌고, 둘이 어긋날 수 없습니다. 파일은 펼칠 때 하나씩 내려받습니다.
 * 옵션이 되풀이되는 것은 Vite가 실행 전에 글자 그대로 읽어 바꾸는 문법이라 변수로 뺄 수 없어서입니다.
 */
const learn = import.meta.glob<string>(['./*.{ts,tsx}', './{topics,ui}/**/*.{ts,tsx,css}'], {
  query: '?raw',
  import: 'default',
});
const web = import.meta.glob<string>(
  ['../{app,features,shared,devtools,styles}/**/*.{ts,tsx,css}', '../main.tsx'],
  { query: '?raw', import: 'default' },
);
const webRoot = import.meta.glob<string>(['../../test/**/*.{ts,tsx}', '../../vite.config.ts'], {
  query: '?raw',
  import: 'default',
});
const api = import.meta.glob<string>(
  // 확장자를 적어 두었으므로 연습용 비밀번호가 든 seed-accounts.json은 화면으로 나가지 않습니다.
  '../../../api/src/**/*.{java,xml,sql,yml}',
  { query: '?raw', import: 'default' },
);
const outside = import.meta.glob<string>(
  ['../../../../packages/shared/{src,test}/*.ts', '../../../../e2e/*.ts'],
  { query: '?raw', import: 'default' },
);

const files = new Map<string, Loader>();
for (const [prefix, base, group] of [
  ['./', 'apps/web/src/learn/', learn],
  ['../../../../', '', outside],
  ['../../../', 'apps/', api],
  ['../../', 'apps/web/', webRoot],
  ['../', 'apps/web/src/', web],
] as const) {
  for (const [key, load] of Object.entries(group)) files.set(base + key.slice(prefix.length), load);
}

const cache = new Map<string, Promise<string>>();

/** 같은 파일에는 항상 같은 Promise를 줍니다. use()는 Promise가 매번 새것이면 끝없이 기다립니다. */
export function loadSource(path: string): Promise<string> {
  const cached = cache.get(path);
  if (cached) return cached;
  const load = files.get(path);
  const promise = load ? load() : Promise.reject(new Error(`소스를 찾을 수 없습니다: ${path}`));
  cache.set(path, promise);
  return promise;
}

export const hasSource = (path: string) => files.has(path);
