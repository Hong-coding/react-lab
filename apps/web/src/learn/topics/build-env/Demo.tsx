export default function Demo() {
  const rows: [name: string, value: string, meaning: string][] = [
    ['import.meta.env.MODE', import.meta.env.MODE, '실행 모드 이름'],
    ['import.meta.env.DEV', String(import.meta.env.DEV), '개발 서버인지'],
    ['import.meta.env.PROD', String(import.meta.env.PROD), '빌드한 결과인지'],
    // VITE_로 시작하지 않는 값은 여기까지 오지 못합니다. 실수로 새는 것을 Vite가 막아 줍니다.
    ['import.meta.env.API_PORT', String(import.meta.env.API_PORT), '서버 설정이라 안 보임'],
  ];
  return (
    <div className="table-wrap">
      <table>
        <tbody>
          {rows.map(([name, value, meaning]) => (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td>{value}</td>
              <td>{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
