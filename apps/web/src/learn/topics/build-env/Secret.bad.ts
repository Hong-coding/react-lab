// 문제: VITE_로 시작하는 값은 빌드한 파일에 그대로 들어갑니다.
// 화면을 여는 누구나 개발자 도구로 이 키를 꺼내 쓸 수 있습니다.
export function sendSms(to: string, text: string) {
  return fetch('https://sms.example.com/send', {
    method: 'POST',
    headers: { Authorization: `Bearer ${String(import.meta.env.VITE_SMS_SECRET_KEY)}` },
    body: JSON.stringify({ to, text }),
  });
}
