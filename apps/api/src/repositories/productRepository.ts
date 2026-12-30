import type {
  Category,
  Product,
  ProductInput,
  ProductListQuery,
  ProductSort,
} from '@react-lab/shared';
import type { SQLInputValue } from 'node:sqlite';
import type { Db } from '../db/database';

/** SQLite에는 boolean이 없어 0과 1로 옵니다. 화면까지 새어 나가지 않게 여기서 바꿉니다. */
type ProductRow = Omit<Product, 'soldOut' | 'liked'> & { soldOut: number; liked: number };

const SELECT_PRODUCT = `
  SELECT p.id, p.name, p.category_id AS categoryId, c.slug AS categorySlug, c.name AS categoryName,
         p.price, p.description, p.image_url AS imageUrl, p.sold_out AS soldOut, p.version,
         p.updated_at AS updatedAt, (l.user_id IS NOT NULL) AS liked
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN product_likes l ON l.product_id = p.id AND l.user_id = ?`;

/**
 * ORDER BY에는 ?를 쓸 수 없습니다. 받은 문자열을 그대로 붙이는 대신 정해 둔 것 중에서 고릅니다.
 * 마지막에 id를 넣어야 값이 같은 상품의 순서가 쪽마다 흔들리지 않습니다.
 */
const ORDER_BY: Record<ProductSort, string> = {
  newest: 'p.id DESC',
  name: 'p.name ASC, p.id ASC',
  'price-asc': 'p.price ASC, p.id ASC',
  'price-desc': 'p.price DESC, p.id ASC',
};

export class ProductRepository {
  constructor(private readonly db: Db) {}

  categories(): Category[] {
    return this.db.all('SELECT id, slug, name FROM categories ORDER BY id');
  }

  hasCategory(id: number): boolean {
    return this.db.get('SELECT 1 FROM categories WHERE id = ?', id) !== undefined;
  }

  list(query: ProductListQuery, userId: number): { items: Product[]; total: number } {
    const where = ['p.deleted = 0'];
    const params: SQLInputValue[] = [];
    if (query.q) {
      // 사용자가 넣은 %와 _가 와일드카드로 쓰이지 않게 막습니다.
      where.push("p.name LIKE ? ESCAPE '\\'");
      params.push(`%${query.q.replace(/[\\%_]/g, '\\$&')}%`);
    }
    if (query.category) {
      where.push('c.slug = ?');
      params.push(query.category);
    }
    if (query.available) where.push('p.sold_out = 0');
    const condition = where.join(' AND ');

    const total =
      this.db.get<{ n: number }>(
        `SELECT COUNT(*) AS n FROM products p JOIN categories c ON c.id = p.category_id WHERE ${condition}`,
        ...params,
      )?.n ?? 0;
    const rows = this.db.all<ProductRow>(
      `${SELECT_PRODUCT} WHERE ${condition} ORDER BY ${ORDER_BY[query.sort]} LIMIT ? OFFSET ?`,
      userId,
      ...params,
      query.pageSize,
      (query.page - 1) * query.pageSize,
    );
    return { items: rows.map(toProduct), total };
  }

  find(id: number, userId = 0): Product | undefined {
    const row = this.db.get<ProductRow>(
      `${SELECT_PRODUCT} WHERE p.id = ? AND p.deleted = 0`,
      userId,
      id,
    );
    return row && toProduct(row);
  }

  insert(input: ProductInput): number {
    return this.db.run(
      `INSERT INTO products (category_id, name, price, description, image_url, sold_out, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ...toParams(input),
      new Date().toISOString(),
    ).lastId;
  }

  /** version이 같을 때만 고칩니다. 0건이면 그사이 다른 사람이 먼저 고친 것입니다. */
  update(id: number, version: number, input: ProductInput): boolean {
    return (
      this.db.run(
        `UPDATE products SET category_id = ?, name = ?, price = ?, description = ?, image_url = ?,
           sold_out = ?, updated_at = ?, version = version + 1
         WHERE id = ? AND version = ? AND deleted = 0`,
        ...toParams(input),
        new Date().toISOString(),
        id,
        version,
      ).changes > 0
    );
  }

  softDelete(id: number): boolean {
    return (
      this.db.run('UPDATE products SET deleted = 1 WHERE id = ? AND deleted = 0', id).changes > 0
    );
  }

  setLike(userId: number, productId: number, liked: boolean): void {
    // 두 번 눌려도 결과가 같습니다(멱등). 재시도해도 안전한 API가 됩니다.
    this.db.run(
      liked
        ? 'INSERT OR IGNORE INTO product_likes (user_id, product_id) VALUES (?, ?)'
        : 'DELETE FROM product_likes WHERE user_id = ? AND product_id = ?',
      userId,
      productId,
    );
  }
}

function toProduct(row: ProductRow): Product {
  return { ...row, soldOut: row.soldOut === 1, liked: row.liked === 1 };
}

function toParams(input: ProductInput): SQLInputValue[] {
  return [
    input.categoryId,
    input.name,
    input.price,
    input.description,
    input.imageUrl,
    input.soldOut ? 1 : 0,
  ];
}
