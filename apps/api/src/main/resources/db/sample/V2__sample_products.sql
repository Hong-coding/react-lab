-- 예시 상품과 메모입니다. 계정과 최근 30일 주문은 실행한 날짜에 맞춰야 해서 Java 마이그레이션(seed 패키지)이 만듭니다.

INSERT INTO categories (slug, name) VALUES
  ('coffee', '커피'),
  ('tea', '차'),
  ('ade', '에이드·주스'),
  ('dessert', '디저트'),
  ('bakery', '빵');

-- category_id: 1 커피, 2 차, 3 에이드·주스, 4 디저트, 5 빵
INSERT INTO products (category_id, name, price, description, sold_out, updated_at) VALUES
  (1, '아메리카노', 4000, '하루에 가장 많이 나가는 기본 커피입니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '아이스 아메리카노', 4300, '얼음을 가득 채워 깔끔하게 냅니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '카페라떼', 4800, '에스프레소에 데운 우유를 부드럽게 섞었습니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '바닐라 라떼', 5300, '바닐라 시럽으로 단맛을 더한 라떼입니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '흑당 라떼', 5600, '흑당을 졸여 진한 단맛을 냅니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '카푸치노', 4900, '우유 거품을 두껍게 올렸습니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '콜드브루', 4700, '찬물로 열두 시간 천천히 내립니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '콜드브루 라떼', 5200, '콜드브루에 우유를 더해 부드럽습니다.', TRUE, CURRENT_TIMESTAMP),
  (1, '에스프레소', 3500, '원두 맛을 그대로 즐기는 작은 잔입니다.', FALSE, CURRENT_TIMESTAMP),
  (1, '카페모카', 5500, '초콜릿과 커피를 함께 담았습니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '얼그레이', 4500, '베르가못 향이 나는 홍차입니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '캐모마일', 4500, '카페인이 없어 저녁에도 편하게 마십니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '말차 라떼', 5700, '제주 말차를 우유에 풀었습니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '유자차', 5000, '유자청을 넉넉히 넣어 따뜻하게 냅니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '자몽 허니 블랙티', 5800, '자몽과 꿀을 홍차에 섞었습니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '페퍼민트', 4500, '입안이 개운해지는 허브차입니다.', FALSE, CURRENT_TIMESTAMP),
  (2, '밀크티', 5400, '홍차를 진하게 우려 우유와 섞었습니다.', FALSE, CURRENT_TIMESTAMP),
  (3, '레몬에이드', 5500, '레몬을 직접 짜서 탄산수와 섞습니다.', FALSE, CURRENT_TIMESTAMP),
  (3, '청포도에이드', 5800, '청포도 과육이 씹힙니다.', TRUE, CURRENT_TIMESTAMP),
  (3, '자몽에이드', 5800, '쌉쌀한 자몽 과육을 넣었습니다.', FALSE, CURRENT_TIMESTAMP),
  (3, '딸기 주스', 6300, '물을 넣지 않고 딸기만 갈았습니다.', FALSE, CURRENT_TIMESTAMP),
  (3, '오렌지 주스', 6000, '주문을 받고 바로 짭니다.', FALSE, CURRENT_TIMESTAMP),
  (3, '블루베리 스무디', 6500, '블루베리와 요거트를 함께 갈았습니다.', FALSE, CURRENT_TIMESTAMP),
  (4, '치즈케이크', 6500, '꾸덕한 뉴욕 스타일 치즈케이크입니다.', FALSE, CURRENT_TIMESTAMP),
  (4, '티라미수', 6800, '에스프레소를 적신 시트를 겹겹이 쌓았습니다.', FALSE, CURRENT_TIMESTAMP),
  (4, '초코 브라우니', 4500, '겉은 바삭하고 속은 촉촉합니다.', FALSE, CURRENT_TIMESTAMP),
  (4, '마카롱 세트', 7500, '그날 구운 마카롱 세 개를 담습니다.', FALSE, CURRENT_TIMESTAMP),
  (4, '당근 케이크', 6700, '크림치즈 프로스팅을 올렸습니다.', FALSE, CURRENT_TIMESTAMP),
  (4, '푸딩', 4200, '바닐라빈을 넣은 커스터드 푸딩입니다.', FALSE, CURRENT_TIMESTAMP),
  (5, '크루아상', 3900, '버터 향이 진한 겹겹의 빵입니다.', TRUE, CURRENT_TIMESTAMP),
  (5, '소금빵', 3500, '아침 여덟 시와 오후 두 시에 나옵니다.', FALSE, CURRENT_TIMESTAMP),
  (5, '바질 치아바타', 5200, '바질 페스토를 넣어 구웠습니다.', FALSE, CURRENT_TIMESTAMP),
  (5, '햄치즈 샌드위치', 6900, '주문을 받고 만들어 냅니다.', FALSE, CURRENT_TIMESTAMP),
  (5, '스콘', 3800, '딸기잼과 버터를 함께 드립니다.', FALSE, CURRENT_TIMESTAMP),
  (5, '베이글', 3700, '크림치즈를 더할 수 있습니다.', FALSE, CURRENT_TIMESTAMP),
  (5, '앙버터', 4800, '팥과 버터를 두껍게 넣었습니다.', FALSE, CURRENT_TIMESTAMP);

INSERT INTO memos (text, created_at) VALUES
  ('원두 주문하기', CURRENT_TIMESTAMP),
  ('냉장고 온도 확인하기', CURRENT_TIMESTAMP),
  ('새 메뉴 사진 찍기', CURRENT_TIMESTAMP);
