import { loginSchema, type LoginInput } from '@react-lab/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Navigate, useSearchParams } from 'react-router';
import { Field } from '@/shared/ui/Field';
import { useCurrentUser, useLogin } from './authQueries';
import { safeNext } from './safeNext';

export function LoginPage() {
  const [params] = useSearchParams();
  const user = useCurrentUser();
  const login = useLogin();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // 로그인에 성공하면 user가 채워지고, 다시 그려지면서 원래 가려던 화면으로 갑니다.
  if (user) return <Navigate to={safeNext(params.get('next'))} replace />;

  return (
    <form
      className="card stack"
      style={{ maxWidth: 420, margin: '24px auto' }}
      onSubmit={handleSubmit((input) => login.mutate(input))}
      noValidate
    >
      <title>로그인 · 한빛 카페</title>
      <h1>로그인</h1>
      <Field label="이메일" error={errors.email?.message}>
        {(control) => (
          <input {...control} type="email" autoComplete="username" {...register('email')} />
        )}
      </Field>
      <Field label="비밀번호" error={errors.password?.message}>
        {(control) => (
          <input
            {...control}
            type="password"
            autoComplete="current-password"
            {...register('password')}
          />
        )}
      </Field>
      {login.isError && (
        <p className="notice notice-error" role="alert" style={{ margin: 0 }}>
          {login.error.message}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={login.isPending}>
        {login.isPending ? '로그인하는 중' : '로그인'}
      </button>
      <small className="soft">
        연습용 계정은 <code>apps/api/src/main/resources/seed-accounts.json</code>에 있습니다. 직원과
        관리자로 번갈아 로그인해 보세요.
      </small>
    </form>
  );
}
