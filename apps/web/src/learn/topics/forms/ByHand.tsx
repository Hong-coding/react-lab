import { useState, type SubmitEvent } from 'react';
import { RenderBadge } from '@/devtools/RenderBadge';

/** 칸이 둘뿐인데도 값·오류·검사·연결을 모두 손으로 적어야 합니다. */
export default function ByHand() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState({ name: false, email: false });
  const [saved, setSaved] = useState('');

  const errors = {
    name: name.trim() ? '' : '이름을 입력해 주세요.',
    email: /^\S+@\S+\.\S+$/.test(email) ? '' : '이메일 형식이 아닙니다.',
  };

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    setTouched({ name: true, email: true });
    if (errors.name || errors.email) return;
    setSaved(name);
  };

  return (
    <form className="stack" noValidate onSubmit={submit}>
      <label>
        이름{' '}
        <input
          className="input"
          value={name}
          aria-invalid={touched.name && Boolean(errors.name)}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched({ ...touched, name: true })}
        />
      </label>
      {touched.name && errors.name && <small role="alert">{errors.name}</small>}
      <label>
        이메일{' '}
        <input
          className="input"
          value={email}
          aria-invalid={touched.email && Boolean(errors.email)}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched({ ...touched, email: true })}
        />
      </label>
      {touched.email && errors.email && <small role="alert">{errors.email}</small>}
      <div className="row">
        <button type="submit" className="btn">
          예약하기
        </button>
        {saved && <span role="status">{saved} 님 예약했습니다.</span>}
        <RenderBadge name="직접 만든 폼" watch={{ name, email }} />
      </div>
    </form>
  );
}
