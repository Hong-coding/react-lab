import type { Role } from '@react-lab/shared';

/**
 * 내 PC에서만 쓰는 연습용 계정입니다. 실제 서비스에서는 이렇게 비밀번호를 파일에 두지 않습니다.
 * 직원 계정은 상품 관리와 대시보드에 들어갈 수 없으므로, 두 계정으로 번갈아 로그인해 보세요.
 */
export const SEED_ACCOUNTS: { email: string; name: string; role: Role; password: string }[] = [
  { email: 'admin@hanbit.test', name: '김관리', role: 'admin', password: 'admin-lab-1234' },
  { email: 'staff@hanbit.test', name: '이직원', role: 'staff', password: 'staff-lab-1234' },
];
