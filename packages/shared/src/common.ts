/** 오류 응답은 모양을 하나로 고정합니다. 화면이 API마다 다르게 해석하지 않아도 되기 때문입니다. */
export type ApiErrorCode =
  | 'VALIDATION'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'TOO_MANY_REQUESTS'
  | 'LAB_FAILURE'
  | 'INTERNAL';

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode;
    message: string;
    /** 폼의 어느 칸이 잘못됐는지. 화면이 해당 입력 옆에 메시지를 붙일 때 씁니다. */
    fields?: Record<string, string>;
  };
}

/** 페이지 번호 방식. 전체 개수를 알아야 "3 / 7쪽"을 그릴 수 있습니다. */
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** 커서 방식. 무한 스크롤 도중 새 주문이 끼어들어도 같은 줄이 두 번 나오지 않습니다. */
export interface CursorPage<T> {
  items: T[];
  nextCursor: number | null;
}
