import {
  IMAGE_MAX_BYTES,
  IMAGE_TYPES,
  productInputSchema,
  type Product,
  type ProductInput,
} from '@react-lab/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, type ChangeEvent } from 'react';
import { useController, useForm } from 'react-hook-form';
import { useBlocker, useNavigate } from 'react-router';
import { ApiError } from '@/shared/api/client';
import { Field } from '@/shared/ui/Field';
import { ConfirmModal } from '@/shared/ui/Modal';
import { showToast } from '@/shared/ui/toast';
import { categoriesQuery, productQuery, useSaveProduct, useUploadImage } from './productQueries';

/** 등록과 수정이 같은 폼을 씁니다. product가 있으면 수정입니다. */
export function ProductForm({ product }: { product?: Product }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const categories = useQuery(categoriesQuery);
  const save = useSaveProduct(product);
  const upload = useUploadImage();
  // 저장에 성공해 떠날 때는 "저장하지 않았습니다"를 묻지 않으려고 표시해 둡니다.
  const leaving = useRef(false);

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<ProductInput>({
    // 서버도 같은 규칙으로 다시 검사합니다. 여기서는 보내기 전에 바로 알려 주는 것이 목적입니다.
    resolver: zodResolver(productInputSchema),
    defaultValues: {
      name: product?.name ?? '',
      categoryId: product?.categoryId ?? 1,
      price: product?.price ?? 0,
      description: product?.description ?? '',
      imageUrl: product?.imageUrl ?? null,
      soldOut: product?.soldOut ?? false,
    },
  });
  const image = useController({ control, name: 'imageUrl' });

  const blocker = useBlocker(() => isDirty && !leaving.current);
  useEffect(() => {
    if (!isDirty) return;
    // 새로고침이나 탭 닫기는 React Router가 알 수 없어 브라우저 이벤트로 막습니다.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const onValid = async (input: ProductInput) => {
    try {
      const saved = await save.mutateAsync(input);
      leaving.current = true;
      showToast(`${saved.name}을(를) 저장했습니다.`);
      await navigate(`/products/${saved.id}`, { replace: true });
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      // 서버가 알려 준 칸 옆에 메시지를 붙입니다.
      for (const [name, message] of Object.entries(error.fields)) {
        if (name in input) setError(name as keyof ProductInput, { message });
      }
      setError('root', { message: error.message });
    }
  };

  const pickImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // 서버도 검사하지만, 2MB를 다 올린 뒤에 거절당하지 않게 먼저 확인합니다.
    if (!IMAGE_TYPES.some((type) => type === file.type) || file.size > IMAGE_MAX_BYTES) {
      setError('imageUrl', { message: '2MB 이하의 PNG, JPEG, WebP 이미지를 골라 주세요.' });
      event.target.value = '';
      return;
    }
    upload.mutate(file, {
      onSuccess: ({ url }) => image.field.onChange(url),
      onError: (error) => setError('imageUrl', { message: error.message }),
    });
  };

  const conflicted = save.error instanceof ApiError && save.error.code === 'CONFLICT';

  return (
    <form
      className="card stack"
      style={{ maxWidth: 620 }}
      onSubmit={(event) => void handleSubmit(onValid)(event)}
      noValidate
    >
      <Field label="이름" error={errors.name?.message}>
        {(c) => <input {...c} type="text" {...register('name')} />}
      </Field>
      <Field label="분류" error={errors.categoryId?.message}>
        {(c) => (
          // 분류를 받은 뒤에 key가 바뀌어 다시 만들어지므로, 고른 값이 목록과 맞게 표시됩니다.
          <select
            {...c}
            key={categories.data ? 'ready' : 'loading'}
            {...register('categoryId', { valueAsNumber: true })}
          >
            {categories.data?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label="가격(원)" error={errors.price?.message}>
        {(c) => (
          <input
            {...c}
            type="number"
            inputMode="numeric"
            {...register('price', { valueAsNumber: true })}
          />
        )}
      </Field>
      <Field label="설명" error={errors.description?.message} hint="500자까지 쓸 수 있습니다.">
        {(c) => <textarea {...c} rows={4} {...register('description')} />}
      </Field>
      <Field label="이미지" error={errors.imageUrl?.message} hint="PNG, JPEG, WebP · 2MB까지">
        {(c) => <input {...c} type="file" accept={IMAGE_TYPES.join(',')} onChange={pickImage} />}
      </Field>
      {upload.isPending && <span role="status">이미지를 올리는 중입니다</span>}
      {image.field.value && (
        <div className="row">
          <img src={image.field.value} alt="올린 이미지 미리보기" width={140} />
          <button type="button" className="btn" onClick={() => image.field.onChange(null)}>
            이미지 빼기
          </button>
        </div>
      )}
      <label>
        <input type="checkbox" {...register('soldOut')} /> 품절
      </label>

      {errors.root && (
        <div className="notice notice-error row between" role="alert">
          {errors.root.message}
          {conflicted && product && (
            <button
              type="button"
              className="btn"
              onClick={() => queryClient.invalidateQueries(productQuery(product.id))}
            >
              최신 내용 불러오기
            </button>
          )}
        </div>
      )}
      <div className="row">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={save.isPending || upload.isPending}
        >
          {save.isPending ? '저장하는 중' : '저장'}
        </button>
        <button type="button" className="btn" onClick={() => void navigate(-1)}>
          취소
        </button>
      </div>

      {blocker.state === 'blocked' && (
        <ConfirmModal
          title="저장하지 않고 나갈까요?"
          message="입력한 내용이 사라집니다."
          confirmLabel="나가기"
          cancelLabel="계속 쓰기"
          onCancel={() => blocker.reset()}
          onConfirm={() => blocker.proceed()}
        />
      )}
    </form>
  );
}
