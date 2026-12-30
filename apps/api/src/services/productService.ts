import type {
  Category,
  Page,
  Product,
  ProductInput,
  ProductListQuery,
  ProductUpdateInput,
} from '@react-lab/shared';
import { AppError, conflict, notFound } from '../lib/errors';
import type { ProductRepository } from '../repositories/productRepository';

export class ProductService {
  constructor(private readonly products: ProductRepository) {}

  categories(): Category[] {
    return this.products.categories();
  }

  list(query: ProductListQuery, userId = 0): Page<Product> {
    const { items, total } = this.products.list(query, userId);
    return {
      items,
      total,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
    };
  }

  get(id: number, userId = 0): Product {
    const product = this.products.find(id, userId);
    if (!product) throw notFound('상품');
    return product;
  }

  create(input: ProductInput, userId: number): Product {
    this.assertCategory(input.categoryId);
    return this.get(this.products.insert(input), userId);
  }

  update(id: number, { version, ...input }: ProductUpdateInput, userId: number): Product {
    this.get(id);
    this.assertCategory(input.categoryId);
    if (!this.products.update(id, version, input)) {
      throw conflict('다른 사람이 먼저 수정했습니다. 새로 불러온 뒤 다시 고쳐 주세요.');
    }
    return this.get(id, userId);
  }

  remove(id: number): void {
    if (!this.products.softDelete(id)) throw notFound('상품');
  }

  setLike(userId: number, productId: number, liked: boolean): Product {
    this.get(productId);
    this.products.setLike(userId, productId, liked);
    return this.get(productId, userId);
  }

  private assertCategory(id: number): void {
    if (!this.products.hasCategory(id)) {
      throw new AppError(400, 'VALIDATION', '입력한 내용을 확인해 주세요.', {
        categoryId: '없는 분류입니다.',
      });
    }
  }
}
