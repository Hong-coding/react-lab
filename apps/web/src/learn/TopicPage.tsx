import { useState, type ComponentType } from 'react';
import { data, Link, useLoaderData, type LoaderFunctionArgs } from 'react-router';
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary';
import { TOPICS } from './catalog';
import { parseContent } from './content';
import { useProgressStore } from './progressStore';
import styles from './TopicPage.module.css';
import type { Example, Topic } from './types';
import { Markdown } from './ui/Markdown';
import { SourceView } from './ui/SourceView';

/** 화면을 그리기 전에 주제 파일을 내려받습니다. 없는 주제면 여기서 404를 던져 오류 화면으로 보냅니다. */
export async function topicLoader({ params }: LoaderFunctionArgs) {
  const index = TOPICS.findIndex((t) => t.slug === params.slug);
  const entry = TOPICS[index];
  if (!entry) throw data(null, { status: 404 });
  return { index, topic: (await entry.load()).default };
}

export function TopicPage() {
  const { index } = useLoaderData<typeof topicLoader>();
  // 주제가 바뀌면 통째로 새로 만듭니다. 앞 주제에서 펼친 소스나 예제 상태가 남지 않습니다.
  return <TopicView key={index} />;
}

function TopicView() {
  const { index, topic } = useLoaderData<typeof topicLoader>();
  const entry = TOPICS[index];
  const content = parseContent(topic.content);
  if (!entry) return null;
  const folder = `apps/web/src/learn/topics/${entry.slug}`;

  return (
    <article className={styles.topic}>
      <title>{`${entry.title} · React Lab`}</title>
      <header>
        <h1>{entry.title}</h1>
        <p className="soft">{entry.summary}</p>
      </header>

      <section>
        <h2>먼저 알아 둘 말</h2>
        <Markdown text={content.terms} />
      </section>

      <section>
        <h2>눌러 보기</h2>
        {topic.demos.map((demo) => (
          <div key={demo.file} className={styles.demo}>
            <h3>{demo.title}</h3>
            <Markdown text={demo.guide} />
            {demo.Component && <Stage Component={demo.Component} />}
            <SourceView path={`${folder}/${demo.file}`} defaultOpen />
            {demo.more?.map((file) => (
              <SourceView key={file} path={`${folder}/${file}`} />
            ))}
          </div>
        ))}
      </section>

      <section className={styles.body}>
        <h2>왜 이렇게 될까요</h2>
        <Markdown text={content.body} />
      </section>

      <section>
        <h2>자주 하는 실수</h2>
        {topic.mistakes.map((m) => (
          <Mistake key={m.title} mistake={m} folder={folder} />
        ))}
      </section>

      {topic.flow && (
        <section>
          <h2>화면에서 DB까지 따라가기</h2>
          <p>{topic.flow.title}</p>
          <ol className="stack" style={{ gap: 8, margin: 0, paddingLeft: 24 }}>
            {topic.flow.files.map(([path, note]) => (
              <li key={path}>
                <SourceView path={path} note={note} />
              </li>
            ))}
          </ol>
        </section>
      )}

      <section>
        <h2>서비스 코드에서 찾기</h2>
        <p>한빛 카페에서 이 개념이 실제로 쓰인 파일입니다.</p>
        <div className="stack" style={{ gap: 8 }}>
          {topic.appFiles.map(([path, note]) => (
            <SourceView key={path} path={path} note={note} />
          ))}
        </div>
      </section>

      <section>
        <h2>직접 고쳐 보기</h2>
        <p>편집기에서 파일을 고치고 저장하면 이 화면이 바로 바뀝니다.</p>
        <ol className={styles.tasks}>
          {content.tasks.map((task) => (
            <li key={task.question}>
              <strong>{task.question}</strong>
              <Markdown text={task.body} />
              <details>
                <summary>정답 보기</summary>
                <Markdown text={task.answer} />
              </details>
            </li>
          ))}
        </ol>
      </section>

      <TopicFooter index={index} slug={entry.slug} />
    </article>
  );
}

/** 예제가 오류를 던져도 학습 화면 전체가 사라지지 않게 울타리를 칩니다. */
function Stage({ Component }: { Component: ComponentType }) {
  return (
    <div className={styles.stage}>
      <ErrorBoundary
        fallback={(error, reset) => (
          <div role="alert" className="notice notice-error">
            예제가 멈췄습니다: {error.message}{' '}
            <button type="button" className="btn" onClick={reset}>
              다시 켜기
            </button>
          </div>
        )}
      >
        <Component />
      </ErrorBoundary>
    </div>
  );
}

function Mistake({ mistake, folder }: { mistake: Topic['mistakes'][number]; folder: string }) {
  // 잘못된 예는 콘솔 경고나 불필요한 요청을 일으키므로, 눌렀을 때만 실행합니다.
  const [running, setRunning] = useState(false);
  const runnable = Boolean(mistake.bad.Component ?? mistake.good.Component);
  return (
    <div className={styles.demo}>
      <h3>{mistake.title}</h3>
      <Markdown text={mistake.why} />
      {runnable && (
        <div>
          <button type="button" className="btn" onClick={() => setRunning(!running)}>
            {running ? '두 예제 끄기' : '두 예제 실행하기'}
          </button>
        </div>
      )}
      <div className={styles.compare}>
        <Side label="잘못된 예" example={mistake.bad} running={running} folder={folder} />
        <Side label="고친 예" example={mistake.good} running={running} folder={folder} good />
      </div>
    </div>
  );
}

interface SideProps {
  label: string;
  example: Example;
  running: boolean;
  folder: string;
  good?: boolean;
}

function Side({ label, example, running, folder, good }: SideProps) {
  return (
    <div className={styles.side} data-good={good}>
      <strong>{label}</strong>
      {running && example.Component && <Stage Component={example.Component} />}
      <SourceView path={`${folder}/${example.file}`} defaultOpen />
    </div>
  );
}

function TopicFooter({ index, slug }: { index: number; slug: string }) {
  const done = useProgressStore((s) => Boolean(s.done[slug]));
  const toggle = useProgressStore((s) => s.toggle);
  const previous = TOPICS[index - 1];
  const next = TOPICS[index + 1];
  return (
    <footer className="stack">
      <label>
        <input type="checkbox" checked={done} onChange={() => toggle(slug)} /> 이 주제를 다 봤습니다
      </label>
      <div className="row between">
        {previous ? (
          <Link className="btn" to={`/learn/${previous.slug}`}>
            이전: {previous.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link className="btn btn-primary" to={`/learn/${next.slug}`}>
            다음: {next.title}
          </Link>
        )}
      </div>
    </footer>
  );
}
