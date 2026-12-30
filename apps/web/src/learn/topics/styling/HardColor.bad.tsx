export default function Notice() {
  return (
    // 문제: 색을 직접 적었습니다. 다크 모드에서도 이 색 그대로라 글자가 묻힙니다.
    <div style={{ padding: 12, borderRadius: 8, border: '1px solid #ddd', color: '#333' }}>
      오늘은 저녁 여덟 시에 문을 닫습니다.
    </div>
  );
}
