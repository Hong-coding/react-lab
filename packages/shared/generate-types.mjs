import { readFile, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';

const spec = new URL('./openapi.json', import.meta.url);
const output = new URL('./src/api-types.gen.ts', import.meta.url);

/** 서버가 만든 API 명세(openapi.json)를 TypeScript 타입으로 바꿉니다. */
export async function generate() {
  const ast = await openapiTS(JSON.parse(await readFile(spec, 'utf8')), {
    alphabetize: true,
    defaultNonNullable: false,
  });
  return `// 자동으로 만든 파일입니다. 고치지 마세요. Java 쪽을 고친 뒤 \`npm run api:types\`를 실행합니다.\n${astToString(ast)}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await writeFile(output, await generate());
  console.log('packages/shared/src/api-types.gen.ts를 만들었습니다.');
}
