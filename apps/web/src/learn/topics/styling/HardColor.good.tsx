export default function Notice() {
  return (
    <div
      style={{
        padding: 12,
        borderRadius: 8,
        // 쓰임새로 이름 지은 변수라 테마가 바뀌면 값도 함께 바뀝니다.
        border: '1px solid var(--line)',
        color: 'var(--text)',
      }}
    >
      오늘은 저녁 여덟 시에 문을 닫습니다.
    </div>
  );
}
