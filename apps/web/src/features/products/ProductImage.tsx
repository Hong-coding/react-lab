import type { Product } from '@react-lab/shared';
import styles from './ProductImage.module.css';

/** 분류마다 다른 그림입니다. 사진이 없는 예시 상품도 무엇인지 알아볼 수 있게 합니다. */
const SHAPE: Record<string, string> = {
  coffee:
    'M22 34h34v14a13 13 0 0 1-13 13h-8a13 13 0 0 1-13-13zM56 38h4a6 6 0 0 1 0 12h-4M32 27c-3-4 3-6 0-10M44 27c-3-4 3-6 0-10',
  tea: 'M20 36h36v10a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14zM16 65h44M38 30c10-1 13-7 13-14-9 0-14 5-13 14z',
  ade: 'M25 24h30l-4 40H29zM27 40h26M44 24l5-13h7',
  dessert: 'M16 46 58 28l6 18zM16 46h48v14H16zM16 53h48',
  bakery: 'M16 52c0-14 10-24 24-24s24 10 24 24c0 5-48 5-48 0zM30 32l5 11M42 29l4 12',
};

type Props = { product: Pick<Product, 'imageUrl' | 'categorySlug' | 'name'>; large?: boolean };

export function ProductImage({ product, large }: Props) {
  if (product.imageUrl) {
    // 이름이 바로 옆에 글자로 있으므로 alt를 비워 같은 말을 두 번 읽지 않게 합니다.
    return (
      <img className={styles.box} data-large={large} src={product.imageUrl} alt="" loading="lazy" />
    );
  }
  return (
    <div className={styles.box} data-large={large} data-kind={product.categorySlug}>
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <path d={SHAPE[product.categorySlug] ?? SHAPE.coffee} />
      </svg>
    </div>
  );
}
