import fs from 'node:fs';
import path from 'node:path';
import { loadConfig } from '../config';
import { Db } from './database';
import { seedIfEmpty } from './seed';

/** 예시 데이터를 처음 상태로 되돌립니다. 개발 서버를 끈 뒤 실행해야 파일이 잠기지 않습니다. */
const { dataDir } = loadConfig();
try {
  for (const suffix of ['', '-wal', '-shm']) {
    fs.rmSync(path.join(dataDir, `lab.db${suffix}`), { force: true });
  }
} catch (error) {
  console.error('DB 파일을 지우지 못했습니다. 실행 중인 서버(npm run dev)를 먼저 꺼 주세요.');
  throw error;
}
const db = new Db(path.join(dataDir, 'lab.db'));
await seedIfEmpty(db);
db.close();
console.log('예시 데이터를 새로 만들었습니다.');
