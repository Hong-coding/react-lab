import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { generate } from '../generate-types.mjs';
import spec from '../openapi.json';
import * as shared from '../src';

type Rule = Record<string, unknown>;
const schemas = spec.components.schemas as Record<string, { properties?: Rule; enum?: string[] }>;

/** 두 쪽에서 비교할 규칙만 뽑습니다. "빈칸 금지"처럼 표현이 다른 것은 각자의 테스트가 확인합니다. */
function limits(rule: Rule): Rule {
  const value = (rule.anyOf as Rule[] | undefined)?.find((r) => r.type !== 'null') ?? rule;
  return {
    maxLength: value.maxLength,
    maxItems: value.maxItems,
    maximum: value.maximum === Number.MAX_SAFE_INTEGER ? undefined : value.maximum,
    // 자바스크립트는 /를 \/로 적습니다. 같은 뜻이므로 표기를 맞춘 뒤 비교합니다.
    pattern:
      value.format || !value.pattern ? undefined : String(value.pattern).replaceAll('\\/', '/'),
  };
}

describe('화면과 서버의 약속', () => {
  it('TypeScript 타입이 명세와 같다 (다르면 npm run api:types)', async () => {
    const saved = readFileSync(new URL('../src/api-types.gen.ts', import.meta.url), 'utf8');
    expect(saved.replaceAll('\r\n', '\n')).toBe(await generate());
  });

  it.each([
    ['LoginInput', shared.loginSchema],
    ['ProductInput', shared.productInputSchema],
    ['OrderCreateInput', shared.orderCreateSchema],
    ['OrderLine', shared.orderCreateSchema.shape.items.element],
    ['MemoInput', shared.memoInputSchema],
  ])('%s: 화면의 zod 규칙과 서버의 Bean Validation 한계가 같다', (name, schema) => {
    const server = schemas[name]?.properties ?? {};
    const screen = z.toJSONSchema(schema, { io: 'input' }).properties as Rule;
    expect(Object.keys(screen).length).toBeGreaterThan(0);
    for (const [field, rule] of Object.entries(screen)) {
      expect({ field, ...limits(rule as Rule) }).toEqual({
        field,
        ...limits((server[field] ?? {}) as Rule),
      });
    }
  });

  it('고르는 값의 목록에 빠진 것이 없다', () => {
    expect([...shared.ORDER_STATUSES]).toEqual(schemas.OrderStatus?.enum);
    expect([...shared.PRODUCT_SORTS]).toEqual(schemas.ProductSort?.enum);
  });
});
