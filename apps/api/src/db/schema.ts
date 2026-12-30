/**
 * IF NOT EXISTS라서 서버가 뜰 때마다 실행해도 안전합니다.
 * 테이블 모양을 바꾼 뒤에는 `npm run db:reset`으로 다시 만듭니다.
 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('staff','admin')),
  password_hash TEXT NOT NULL
);

-- 토큰 원문이 아니라 해시만 둡니다. DB가 유출돼도 그 값으로 로그인할 수 없습니다.
CREATE TABLE IF NOT EXISTS sessions (
  id                 INTEGER PRIMARY KEY,
  user_id            INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  access_hash        TEXT NOT NULL UNIQUE,
  access_expires_at  INTEGER NOT NULL,
  refresh_hash       TEXT NOT NULL UNIQUE,
  refresh_expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS categories (
  id   INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  name        TEXT NOT NULL,
  price       INTEGER NOT NULL CHECK (price >= 0),
  description TEXT NOT NULL DEFAULT '',
  image_url   TEXT,
  sold_out    INTEGER NOT NULL DEFAULT 0,
  -- 지난 주문이 상품을 가리키고 있으므로 행을 지우지 않고 숨깁니다.
  deleted     INTEGER NOT NULL DEFAULT 0,
  version     INTEGER NOT NULL DEFAULT 1,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_products_category ON products(category_id, deleted);

CREATE TABLE IF NOT EXISTS product_likes (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id                INTEGER PRIMARY KEY,
  order_no          TEXT NOT NULL UNIQUE,
  -- 같은 요청이 두 번 와도 UNIQUE가 두 번째 저장을 막습니다.
  client_request_id TEXT NOT NULL UNIQUE,
  status            TEXT NOT NULL,
  customer_name     TEXT NOT NULL,
  memo              TEXT NOT NULL DEFAULT '',
  total             INTEGER NOT NULL,
  created_by        INTEGER NOT NULL REFERENCES users(id),
  created_at        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_orders_status ON orders(status, id);
CREATE INDEX IF NOT EXISTS ix_orders_created ON orders(created_at);

CREATE TABLE IF NOT EXISTS order_items (
  id           INTEGER PRIMARY KEY,
  order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   INTEGER NOT NULL REFERENCES products(id),
  -- 주문 당시의 이름과 가격을 복사합니다. 상품을 고쳐도 지난 주문은 그대로여야 합니다.
  product_name TEXT NOT NULL,
  unit_price   INTEGER NOT NULL,
  quantity     INTEGER NOT NULL CHECK (quantity > 0)
);
CREATE INDEX IF NOT EXISTS ix_order_items_order ON order_items(order_id);

CREATE TABLE IF NOT EXISTS order_status_logs (
  id          INTEGER PRIMARY KEY,
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status   TEXT NOT NULL,
  changed_by  INTEGER NOT NULL REFERENCES users(id),
  changed_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_order_logs_order ON order_status_logs(order_id);

CREATE TABLE IF NOT EXISTS memos (
  id         INTEGER PRIMARY KEY,
  text       TEXT NOT NULL,
  done       INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);
`;
