import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const apiDir = path.join(root, 'apps/api');
const windows = process.platform === 'win32';

/** 이미 있는 환경 변수를 덮지 않으므로, 먼저 읽은 쪽(.env.local)이 이깁니다. JAVA_HOME만 예외입니다. */
export function loadEnv() {
  const system = process.env.JAVA_HOME;
  delete process.env.JAVA_HOME;
  for (const name of ['.env.local', '.env']) {
    const file = path.join(root, name);
    if (existsSync(file)) process.loadEnvFile(file);
  }
  process.env.JAVA_HOME ||= system ?? '';
}

/** Java 21을 찾습니다. 아니면 무엇을 해야 하는지 알려 주고 멈춥니다. 시스템 설정은 바꾸지 않습니다. */
export function findJava() {
  loadEnv();
  const home = process.env.JAVA_HOME;
  const bin = (name) => (home ? path.join(home, 'bin', windows ? `${name}.exe` : name) : name);
  // -version은 결과를 표준 오류로 냅니다.
  const { stderr = '' } = spawnSync(bin('java'), ['-version'], { encoding: 'utf8' });
  const version = /version "(\d+)/.exec(stderr ?? '')?.[1];
  const hasCompiler = spawnSync(bin('javac'), ['-version']).status === 0;
  if (version === '21' && hasCompiler) return bin('java');

  const found = !version
    ? 'Java를 찾지 못했습니다.'
    : version === '21'
      ? '실행만 되는 Java(JRE)입니다. 컴파일러가 든 JDK가 필요합니다.'
      : `지금 잡힌 Java는 ${version}입니다.`;
  console.error(`
API 서버를 켜려면 JDK 21이 필요합니다. ${found}

  1. JDK 21을 설치합니다. 예: https://adoptium.net (Temurin 21)
     이미 설치돼 있다면 이 단계는 건너뜁니다.
  2. 저장소 맨 위에 .env.local 파일을 만들고 설치한 위치를 적습니다.

     JAVA_HOME=${windows ? 'C:\\Program Files\\Eclipse Adoptium\\jdk-21' : '/usr/lib/jvm/temurin-21-jdk'}

이 프로젝트를 실행할 때만 쓰이므로 다른 프로젝트의 Java에는 영향이 없습니다.
`);
  process.exit(1);
}

/** 저장소에 든 Maven Wrapper를 부릅니다. Maven이 설치돼 있지 않아도 됩니다(처음 한 번 내려받습니다). */
export function maven(args) {
  const [command, first] = windows ? ['cmd.exe', ['/d', '/c', '.\\mvnw.cmd']] : ['sh', ['mvnw']];
  return new Promise((resolve) => {
    const child = spawn(command, [...first, '-q', '-B', ...args], {
      cwd: apiDir,
      stdio: 'inherit',
    });
    child.on('exit', (code) => resolve(code ?? 1));
  });
}
