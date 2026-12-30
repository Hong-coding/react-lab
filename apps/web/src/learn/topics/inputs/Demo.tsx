import { useState, type SubmitEvent } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

export default function Demo() {
  return (
    <div className="stack">
      <Controlled />
      <Uncontrolled />
    </div>
  );
}

function Controlled() {
  const [name, setName] = useState('');
  return (
    <div className="stack" style={{ gap: 6 }}>
      <label htmlFor="controlled-name">제어: 부를 이름</label>
      <input
        id="controlled-name"
        className="input"
        value={name}
        // 화면에 보일 값을 우리가 정하므로, 들어가기 전에 다듬을 수 있습니다.
        onChange={(e) => setName(e.target.value.replaceAll(' ', '').slice(0, 10))}
      />
      <span>
        {name.length}/10자 <RenderBadge name="제어" watch={{ name }} />
      </span>
    </div>
  );
}

function Uncontrolled() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    // 막지 않으면 브라우저가 페이지를 새로 불러옵니다.
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitted(String(form.get('memo')));
  };

  return (
    <form className="stack" style={{ gap: 6 }} onSubmit={submit}>
      <label htmlFor="uncontrolled-memo">비제어: 요청 사항</label>
      <input id="uncontrolled-memo" className="input" name="memo" defaultValue="덜 달게" />
      <div className="row">
        <button type="submit" className="btn">
          보내기
        </button>
        {submitted !== null && <span>보낸 값: {submitted}</span>}
        <RenderBadge name="비제어" watch={{ submitted }} />
      </div>
    </form>
  );
}
