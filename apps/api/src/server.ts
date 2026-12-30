import path from 'node:path';
import { createApp } from './app';
import { loadConfig } from './config';
import { Db } from './db/database';
import { seedIfEmpty } from './db/seed';

const config = loadConfig();
const db = new Db(path.join(config.dataDir, 'lab.db'));
if (await seedIfEmpty(db)) console.log('DB를 만들고 예시 데이터를 넣었습니다.');

// 127.0.0.1에만 열어 같은 네트워크의 다른 PC에서는 들어올 수 없게 합니다.
const host = process.env.HOST ?? '127.0.0.1';
const server = createApp(db, config, { log: true }).listen(config.port, host, (error) => {
  if (error) {
    console.error(`API 서버를 열지 못했습니다(포트 ${config.port}): ${error.message}`);
    process.exit(1);
  }
  console.log(`API 서버: http://localhost:${config.port}`);
});

function shutdown(): void {
  // SSE처럼 계속 열린 연결이 있으면 close만으로는 끝나지 않습니다.
  server.closeAllConnections();
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
