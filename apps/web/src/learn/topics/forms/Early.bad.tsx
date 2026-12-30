import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Field } from '@/shared/ui/Field';

const schema = z.object({ email: z.email('이메일 형식이 아닙니다.') });

export default function Newsletter() {
  const {
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    // 문제: 첫 글자부터 검사합니다. 아직 다 치지도 않았는데 틀렸다고 합니다.
    mode: 'onChange',
    defaultValues: { email: '' },
  });
  return (
    <Field label="이메일" error={errors.email?.message}>
      {(c) => <input {...c} type="email" {...register('email')} />}
    </Field>
  );
}
