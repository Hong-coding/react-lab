import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return <RouterSandbox start="/table/1" routes={[{ path: '/table/:no', element: <Table /> }]} />;
}

function Table() {
  const params = useParams();
  // 문제: 번호가 바뀌어도 컴포넌트는 그대로라, state는 처음 값에 멈춰 있습니다.
  const [no] = useState(params.no);
  return (
    <div className="row">
      <Link to="/table/1">1번</Link> <Link to="/table/2">2번</Link>
      <strong>{no}번 테이블</strong>
      <input aria-label="요청" placeholder="요청 사항" />
    </div>
  );
}
