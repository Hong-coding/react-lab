export default function TwoAgreements() {
  return (
    <div className="stack">
      <Agreement label="약관에 동의합니다" />
      <Agreement label="소식을 받겠습니다" />
    </div>
  );
}

function Agreement({ label }: { label: string }) {
  // 문제: 두 번 그리면 id가 겹칩니다. 둘째 라벨을 눌러도 첫째 칸이 켜집니다.
  return (
    <div>
      <input type="checkbox" id="agree" /> <label htmlFor="agree">{label}</label>
    </div>
  );
}
