import { Link, useParams } from 'react-router';
import { RouterSandbox } from '../../ui/RouterSandbox';

export default function Demo() {
  return <RouterSandbox start="/table/1" routes={[{ path: '/table/:no', element: <Table /> }]} />;
}

function Table() {
  const { no } = useParams();
  return (
    <div className="row">
      <Link to="/table/1">1번</Link> <Link to="/table/2">2번</Link>
      <strong>{no}번 테이블</strong>
      {/* 테이블마다 새 입력칸이 필요하므로 번호를 key로 줍니다. */}
      <input key={no} aria-label="요청" placeholder="요청 사항" />
    </div>
  );
}
