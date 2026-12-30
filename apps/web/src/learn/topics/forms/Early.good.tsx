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
    // 칸을 떠난 뒤부터 검사합니다. 고치기 시작하면 바로 지워집니다.
    mode: 'onTouched',
    defaultValues: { email: '' },
  });
  return (
    <Field label="이메일" error={errors.email?.message}>
      {(c) => <input {...c} type="email" {...register('email')} />}
    </Field>
  );
}
