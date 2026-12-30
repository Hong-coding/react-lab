interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** 현재 쪽을 스스로 기억하지 않습니다. 값은 URL에 있고, 이 컴포넌트는 보여 주고 알리기만 합니다. */
export function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );
  return (
    <nav className="row pagination" aria-label="쪽 이동">
      <button type="button" className="btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        이전
      </button>
      {pages.map((p, i) => {
        const skipped = i > 0 && p - (pages[i - 1] ?? 0) > 1;
        return (
          <span key={p}>
            {skipped && <span aria-hidden="true">… </span>}
            <button
              type="button"
              className="btn"
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onChange(p)}
            >
              {p}
            </button>
          </span>
        );
      })}
      <button
        type="button"
        className="btn"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        다음
      </button>
    </nav>
  );
}
