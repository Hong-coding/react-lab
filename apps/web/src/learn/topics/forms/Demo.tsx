import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { RenderBadge } from '@/devtools/RenderBadge';
import { Field } from '@/shared/ui/Field';

const schema = z.object({
  name: z.string().trim().min(1, '이름을 입력해 주세요.').max(10, '10자까지 쓸 수 있습니다.'),
  email: z.email('이메일 형식이 아닙니다.'),
  people: z
    .number({ error: '숫자로 입력해 주세요.' })
    .int()
    .min(1, '한 명 이상이어야 합니다.')
    .max(8, '여덟 명까지 받습니다.'),
});
type Reservation = z.infer<typeof schema>;

export default function Demo() {
  const [saved, setSaved] = useState<Reservation>();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Reservation>({
    resolver: zodResolver(schema),
    mode: 'onTouched', // 칸을 떠날 때 처음 검사하고, 그 뒤로는 치는 즉시 다시 검사합니다.
    defaultValues: { name: '', email: '', people: 2 },
  });

  return (
    <form
      className="stack"
      noValidate
      onSubmit={handleSubmit((value) => {
        // 여기까지 왔다면 value는 규칙을 모두 통과한 값입니다.
        setSaved(value);
        reset();
      })}
    >
      <Field label="이름" error={errors.name?.message}>
        {(c) => <input {...c} {...register('name')} />}
      </Field>
      <Field label="이메일" error={errors.email?.message}>
        {(c) => <input {...c} type="email" {...register('email')} />}
      </Field>
      <Field label="인원" error={errors.people?.message}>
        {(c) => <input {...c} type="number" {...register('people', { valueAsNumber: true })} />}
      </Field>
      <div className="row">
        <button type="submit" className="btn btn-primary">
          예약하기
        </button>
        {saved && (
          <span role="status">
            {saved.name} 님 {saved.people}명 예약했습니다.
          </span>
        )}
        <RenderBadge name="RHF 폼" watch={{ 오류: errors }} />
      </div>
    </form>
  );
}
