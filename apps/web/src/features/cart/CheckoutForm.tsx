import { orderCreateSchema } from '@react-lab/shared';
import { useActionState } from 'react';
import { useNavigate } from 'react-router';
import { useCreateOrder } from '@/features/orders/orderQueries';
import { ApiError } from '@/shared/api/client';
import { Field } from '@/shared/ui/Field';
import { showToast } from '@/shared/ui/toast';
import { useCartStore, type CartLine } from './cartStore';

interface FormState {
  message?: string;
  fields: Record<string, string>;
  /** 실패했을 때 쓰던 내용을 되돌려 주려고 들고 있습니다. action이 끝나면 React가 폼을 비웁니다. */
  values: { customerName: string; memo: string };
}

const INITIAL: FormState = { fields: {}, values: { customerName: '', memo: '' } };

/**
 * 칸이 두 개뿐이라 폼 라이브러리 없이 React 19의 useActionState로 만들었습니다.
 * 칸이 많고 입력 중 검사가 필요한 상품 등록(ProductForm)과 비교해 보세요.
 */
export function CheckoutForm({ lines, disabled }: { lines: CartLine[]; disabled: boolean }) {
  const requestId = useCartStore((s) => s.requestId);
  const clear = useCartStore((s) => s.clear);
  const createOrder = useCreateOrder();
  const navigate = useNavigate();

  const [state, submit, isPending] = useActionState(
    async (_previous: FormState, form: FormData): Promise<FormState> => {
      const values = {
        customerName: String(form.get('customerName') ?? ''),
        memo: String(form.get('memo') ?? ''),
      };
      const parsed = orderCreateSchema.safeParse({
        clientRequestId: requestId,
        ...values,
        items: lines,
      });
      if (!parsed.success) {
        const fields = Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        );
        return { fields, values };
      }
      try {
        const order = await createOrder.mutateAsync(parsed.data);
        clear();
        showToast(`${order.orderNo} 주문을 접수했습니다.`);
        await navigate(`/orders/${order.id}`);
        return INITIAL;
      } catch (error) {
        if (!(error instanceof ApiError)) throw error;
        return { fields: error.fields, message: error.message, values };
      }
    },
    INITIAL,
  );

  return (
    <form className="card stack" action={submit}>
      <h2 style={{ margin: 0 }}>주문하기</h2>
      <Field label="부를 이름" error={state.fields.customerName}>
        {(c) => (
          <input
            {...c}
            type="text"
            name="customerName"
            maxLength={20}
            defaultValue={state.values.customerName}
          />
        )}
      </Field>
      <Field label="요청 사항" error={state.fields.memo} hint="비워 둬도 됩니다.">
        {(c) => (
          <input {...c} type="text" name="memo" maxLength={100} defaultValue={state.values.memo} />
        )}
      </Field>
      {state.message && (
        <p className="notice notice-error" role="alert" style={{ margin: 0 }}>
          {state.message}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={disabled || isPending}>
        {isPending ? '주문하는 중' : '주문하기'}
      </button>
    </form>
  );
}
