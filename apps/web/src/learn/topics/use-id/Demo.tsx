import { useId } from 'react';

export default function Demo() {
  return (
    <div className="stack">
      <LabeledInput label="주문한 사람 전화번호" />
      <LabeledInput label="받을 사람 전화번호" />
    </div>
  );
}

function LabeledInput({ label }: { label: string }) {
  const id = useId();
  return (
    <div className="row">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" style={{ width: 200 }} inputMode="tel" />
      <span className="soft">
        만들어진 id: <code>{id}</code>
      </span>
    </div>
  );
}
