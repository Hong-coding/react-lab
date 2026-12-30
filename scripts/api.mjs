import { spawn } from 'node:child_process';
import {
  cpSync,
  existsSync,
  globSync,
  readFileSync,
  rmSync,
  statSync,
  watch,
  writeFileSync,
} from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import process from 'node:process';
import { apiDir, findJava, loadEnv, maven, root } from './java.mjs';

/**
 * API 서버를 다루는 명령을 모았습니다. Java를 고르고, 컴파일하고, 켜고, 함께 끄는 일을 합니다.
 * 사용: node scripts/api.mjs dev | build | start | test | wait | reset
 */
const [command = '', ...rest] = process.argv.slice(2);
const target = path.join(apiDir, 'target');
const jar = path.join(target, 'react-lab-api.jar');
const classpathFile = path.join(target, 'classpath.txt');

const commands = {
  async dev() {
    const java = findJava();
    await failIfPortUsed();
    // 의존성 목록은 pom.xml이 바뀐 때만 다시 만듭니다.
    if (!isNewer(classpathFile, path.join(apiDir, 'pom.xml'))) {
      console.log('API 서버를 준비합니다. 처음에는 라이브러리를 내려받아 몇 분 걸릴 수 있습니다.');
      await must(
        maven([
          'compile',
          'dependency:build-classpath',
          `-Dmdep.outputFile=${classpathFile}`,
          '-Dmdep.includeScope=runtime',
        ]),
      );
    } else {
      await must(maven(['compile']));
    }
    const libraries = readFileSync(classpathFile, 'utf8').trim();
    const classpath = [path.join(target, 'classes'), libraries];
    const args = [
      // 개발할 때는 최고 속도보다 빨리 켜지는 쪽이 낫습니다.
      '-XX:TieredStopAtLevel=1',
      '-cp',
      classpath.join(path.delimiter),
      'lab.cafe.CafeApplication',
      '--spring.profiles.active=dev',
    ];

    let server = run(java, args);
    let working = false;
    let changed = false;
    let compiled = fingerprint();
    const restart = async () => {
      if (working) {
        changed = true;
        return;
      }
      working = true;
      do {
        changed = false;
        // 편집기의 임시 파일이나 읽기만 한 경우에도 알림이 옵니다. 진짜 바뀐 것이 없으면 넘어갑니다.
        const now = fingerprint();
        if (now === compiled) continue;
        compiled = now;
        console.log('Java 코드가 바뀌어 다시 컴파일합니다.');
        // 컴파일이 실패하면 돌던 서버를 그대로 둡니다. 고쳐서 저장하면 다시 시도합니다.
        if (await recompile(java, libraries)) {
          await server.stop();
          server = run(java, args);
        }
      } while (changed);
      working = false;
    };
    let timer;
    watch(path.join(apiDir, 'src/main'), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(restart, 300);
    });
  },

  async build() {
    findJava();
    await must(maven(['package', '-DskipTests']));
  },

  async start() {
    const java = findJava();
    if (!existsSync(jar)) fail('먼저 npm run build를 실행해 주세요.');
    await failIfPortUsed();
    run(java, ['-jar', jar], { exitTogether: true });
  },

  async test() {
    findJava();
    const reports = path.join(target, 'surefire-reports');
    rmSync(reports, { recursive: true, force: true });
    const code = await maven(['test', ...rest]);
    // Maven을 조용히(-q) 부르면 통과했을 때 아무 말이 없습니다. 몇 개가 돌았는지 알려 줍니다.
    const count = globSync('*.xml', { cwd: reports })
      .map((file) =>
        /<testsuite [^>]*\btests="(\d+)"/.exec(readFileSync(path.join(reports, file), 'utf8')),
      )
      .reduce((sum, match) => sum + Number(match?.[1] ?? 0), 0);
    if (code === 0) console.log(`API 테스트 ${count}개가 통과했습니다.`);
    process.exit(code);
  },

  /** API가 켜질 때까지 기다립니다. 화면이 먼저 뜨면 첫 요청이 모두 실패하기 때문입니다. */
  async wait() {
    loadEnv();
    while (!(await portOpen())) await new Promise((resolve) => setTimeout(resolve, 300));
  },

  /** 예시 데이터를 처음 상태로 되돌립니다. 다음에 서버를 켤 때 Flyway가 다시 만듭니다. */
  async reset() {
    findJava();
    const dir = path.resolve(apiDir, process.env.DATA_DIR || './data');
    try {
      for (const name of ['lab.mv.db', 'lab.trace.db'])
        rmSync(path.join(dir, name), { force: true });
    } catch {
      fail('DB 파일을 지우지 못했습니다. 실행 중인 서버(npm run dev)를 먼저 꺼 주세요.');
    }
    console.log('예시 데이터를 비웠습니다. 서버를 켜면 새로 만들어집니다.');
  },
};

/** 파일마다 마지막으로 고친 시각을 이어 붙인 글입니다. 달라졌으면 무언가 바뀐 것입니다. */
function fingerprint() {
  const cwd = path.join(apiDir, 'src/main');
  return globSync('**/*.*', { cwd })
    .map((file) => `${file}:${statSync(path.join(cwd, file), { throwIfNoEntry: false })?.mtimeMs}`)
    .join();
}

/** 고칠 때마다 Maven을 부르면 준비에만 몇 초가 걸려, 컴파일러를 바로 부릅니다. */
async function recompile(java, libraries) {
  const main = path.join(apiDir, 'src/main');
  const classes = path.join(target, 'classes');
  cpSync(path.join(main, 'resources'), classes, { recursive: true });
  const quote = (text) => `"${text.replaceAll('\\', '/')}"`;
  const options = path.join(target, 'javac-args.txt');
  // 라이브러리 목록이 아주 길어 명령줄 대신 파일로 넘깁니다.
  writeFileSync(
    options,
    [
      '-encoding UTF-8 -parameters -proc:none --release 21',
      `-d ${quote(classes)} -cp ${quote(libraries)}`,
      ...globSync('**/*.java', { cwd: path.join(main, 'java') }).map((file) =>
        quote(path.join(main, 'java', file)),
      ),
    ].join('\n'),
  );
  const javac = java.replace(/java(\.exe)?$/, 'javac$1');
  const child = spawn(javac, [`@${options}`], { cwd: apiDir, stdio: 'inherit' });
  return (await new Promise((resolve) => child.on('exit', resolve))) === 0;
}

/** 표준 입력을 파이프로 이어 두면, 이 스크립트가 어떻게 끝나든 Java가 알아채고 스스로 꺼집니다(ExitWithParent). */
function run(java, args, { exitTogether = false } = {}) {
  const child = spawn(java, [...args, '--lab.exit-with-parent=true'], {
    cwd: apiDir,
    stdio: ['pipe', 'inherit', 'inherit'],
  });
  let stopping = false;
  const exited = new Promise((resolve) => child.on('exit', resolve));
  void exited.then((code) => {
    if (stopping) return;
    if (exitTogether) process.exit(code ?? 1);
    console.error('API 서버가 멈췄습니다. 위의 오류를 고쳐 저장하면 다시 켭니다.');
  });
  return {
    async stop() {
      stopping = true;
      child.stdin.end();
      await exited;
    },
  };
}

const apiPort = () => Number(process.env.API_PORT || 4190);

function portOpen() {
  return new Promise((resolve) => {
    const socket = net.connect(apiPort(), '127.0.0.1');
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

async function failIfPortUsed() {
  if (await portOpen()) {
    fail(
      `${apiPort()} 포트를 다른 프로그램이 쓰고 있습니다. 켜 둔 서버를 끄거나 .env의 API_PORT를 바꿔 주세요.`,
    );
  }
}

const isNewer = (file, than) => existsSync(file) && statSync(file).mtimeMs > statSync(than).mtimeMs;

async function must(result) {
  if ((await result) !== 0) fail('Java 코드를 컴파일하지 못했습니다. 위의 오류를 확인해 주세요.');
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

// Ctrl+C는 자식에게도 전달됩니다. 여기서는 바로 끝내면 되고, Java는 연결이 끊긴 것을 보고 꺼집니다.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit(0));

const action = Object.hasOwn(commands, command) ? commands[command] : undefined;
if (!action) fail(`쓸 수 있는 명령: ${Object.keys(commands).join(', ')} (저장소: ${root})`);
await action();
