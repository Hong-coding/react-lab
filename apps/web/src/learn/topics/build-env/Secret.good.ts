import { api } from '@/shared/api/client';

// 화면은 우리 서버에 "보내 줘"라고 부탁만 합니다. 키는 서버의 환경 변수에만 있습니다.
// 누가, 얼마나 자주 보낼 수 있는지도 서버가 확인합니다. (주소는 설명용이며 실제로는 없습니다.)
export function sendSms(orderId: number) {
  return api<void>(`/orders/${orderId}/notify`, { method: 'POST' });
}
