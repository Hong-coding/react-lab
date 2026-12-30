import { useId } from 'react';

export default function TwoAgreements() {
  return (
    <div className="stack">
      <Agreement label="약관에 동의합니다" />
      <Agreement label="소식을 받겠습니다" />
    </div>
  );
}

function Agreement({ label }: { label: string }) {
  const id = useId();
  return (
    <div>
      <input type="checkbox" id={id} /> <label htmlFor={id}>{label}</label>
    </div>
  );
}
