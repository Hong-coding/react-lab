import type { ApiErrorBody, ApiErrorCode } from '@react-lab/shared';

/** 서버가 알려 준 오류입니다. 화면은 status나 code로 무엇을 보여 줄지 정합니다. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode | 'NETWORK',
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** 값이 빈 항목은 주소에서 뺍니다. */
  query?: object;
  /** 취소 신호. 화면을 떠났거나 검색어가 바뀌면 진행 중인 요청을 멈춥니다. */
  signal?: AbortSignal;
}

export interface ApiObserver {
  headers?: () => Record<string, string>;
  start?: (info: { method: string; url: string }) => (end: ApiEnd) => void;
  sessionLost?: () => void;
}
export interface ApiEnd {
  status: number | 'cancelled' | 'network';
  body: string;
}

let observer: ApiObserver = {};
/** 학습 도구나 인증처럼 바깥 관심사는 여기로 끼웁니다. 이 파일이 그쪽을 알 필요가 없어집니다. */
export function configureApi(next: ApiObserver): void {
  observer = { ...observer, ...next };
}

/**
 * 모든 요청이 지나는 한 곳입니다. JSON 변환, 오류 모양 통일, 토큰 갱신을 여기서만 합니다.
 * 응답이 정말 T인지는 검사하지 않습니다. 타입을 서버의 명세에서 만들었다는 약속에 기댄 것입니다.
 */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options);
  if (response.status === 401 && !path.startsWith('/auth/login') && path !== '/auth/refresh') {
    if (await refreshOnce()) response = await send(path, options);
    else observer.sessionLost?.();
  }
  if (!response.ok) throw await toApiError(response);
  // 204는 본문이 없습니다. json()을 부르면 오류가 납니다.
  return (response.status === 204 ? undefined : await response.json()) as T;
}

let refreshing: Promise<boolean> | null = null;

/**
 * 요청 다섯 개가 동시에 401을 받아도 갱신은 한 번만 합니다.
 * 갱신 토큰은 한 번 쓰면 바뀌므로, 각자 갱신하면 둘째부터는 실패해 로그아웃돼 버립니다.
 */
function refreshOnce(): Promise<boolean> {
  refreshing ??= withTabLock(async () => (await send('/auth/refresh', { method: 'POST' })).ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** 여러 탭이 함께 갱신하지 않게 줄을 세웁니다. 지원하지 않는 환경에서는 그냥 실행합니다. */
function withTabLock(work: () => Promise<boolean>): Promise<boolean> {
  return 'locks' in navigator ? navigator.locks.request('react-lab:refresh', work) : work();
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const { method = 'GET', body, query, signal } = options;
  const url = `/api${path}${toQueryString(query)}`;
  const isForm = body instanceof FormData;
  const end = observer.start?.({ method, url });
  try {
    const response = await fetch(url, {
      method,
      signal,
      credentials: 'same-origin',
      headers: {
        // FormData는 브라우저가 구분자(boundary)까지 넣어 주므로 직접 적으면 깨집니다.
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...observer.headers?.(),
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
    if (end) {
      // 응답 본문은 한 번만 읽을 수 있어, 기록용은 복사본에서 읽습니다.
      const copy = response.clone();
      void copy.text().then(
        (text) => end({ status: response.status, body: text }),
        () => end({ status: 'cancelled', body: '' }),
      );
    }
    return response;
  } catch (error) {
    const cancelled = signal?.aborted ?? false;
    end?.({ status: cancelled ? 'cancelled' : 'network', body: '' });
    // 취소는 우리가 시킨 일이므로 "오류"로 바꾸지 않고 그대로 던집니다.
    if (cancelled) throw error;
    throw new ApiError(
      0,
      'NETWORK',
      '서버에 연결하지 못했습니다. API 서버가 켜져 있는지 확인해 주세요.',
    );
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const { error } = (await response.json()) as ApiErrorBody;
    return new ApiError(response.status, error.code, error.message, error.fields);
  } catch {
    // 프록시가 낸 오류처럼 JSON이 아닌 응답도 있습니다.
    return new ApiError(response.status, 'INTERNAL', '서버 응답을 읽지 못했습니다.');
  }
}

function toQueryString(query: object | undefined): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '' && value !== false) {
      params.set(key, String(value));
    }
  }
  const text = params.toString();
  return text && `?${text}`;
}
