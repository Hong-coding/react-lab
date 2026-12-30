import { describe, expect, it } from 'vitest';
import { GROUPS, TOPICS } from '@/learn/catalog';
import { parseContent } from '@/learn/content';
import { hasSource } from '@/learn/sources';

const loaded = await Promise.all(
  TOPICS.map(async (entry) => ({ entry, topic: (await entry.load()).default })),
);

describe.each(loaded)('학습 주제 $entry.slug', ({ entry, topic }) => {
  it('용어·해설과 정답이 있는 과제를 갖췄다', () => {
    const content = parseContent(topic.content);
    expect(content.terms).not.toBe('');
    expect(content.body).not.toBe('');
    expect(content.tasks.length).toBeGreaterThan(0);
    for (const task of content.tasks) {
      expect(task.question).not.toBe('');
      expect(task.answer, task.question).not.toBe('');
    }
    expect(topic.demos.length).toBeGreaterThan(0);
    expect(topic.mistakes.length).toBeGreaterThan(0);
  });

  it('가리키는 파일이 모두 실제로 있다', () => {
    const folder = `apps/web/src/learn/topics/${entry.slug}/`;
    const files = [
      ...topic.demos.flatMap((d) => [d.file, ...(d.more ?? [])].map((f) => folder + f)),
      ...topic.mistakes.flatMap((m) => [folder + m.bad.file, folder + m.good.file]),
      ...topic.appFiles.map(([path]) => path),
      ...(topic.flow?.files.map(([path]) => path) ?? []),
    ];
    expect(files.filter((f) => !hasSource(f))).toEqual([]);
  });

  it('본문의 링크가 있는 주제를 가리킨다', () => {
    const links = [...topic.content.matchAll(/\]\(\/learn\/([\w-]+)\)/g)].map((m) => m[1]);
    expect(links.filter((slug) => !TOPICS.some((t) => t.slug === slug))).toEqual([]);
  });
});

it('docs/03-topic-map.md가 실제 주제와 같다', async () => {
  const link = (path: string) => `[\`${path.split('/').at(-1)}\`](../${path})`;
  const table = GROUPS.map((group) =>
    [
      `## ${group.name}`,
      '',
      '| 주제 | 화면 | 예제 폴더 | 실제로 쓰인 파일 |',
      '|---|---|---|---|',
      ...group.topics.map(({ slug, title }) => {
        const topic = loaded.find((l) => l.entry.slug === slug)?.topic;
        const files = topic?.appFiles.map(([path]) => link(path)).join('<br>');
        return `| ${title} | \`/learn/${slug}\` | [${slug}](../apps/web/src/learn/topics/${slug}) | ${files} |`;
      }),
      '',
    ].join('\n'),
  ).join('\n');
  const text = `# 주제 ↔ 화면 ↔ 파일 대응표

이 문서는 손으로 고치지 않습니다. 학습 주제를 바꾼 뒤 \`npm test -w @react-lab/web -- -u\`를 실행하면 다시 만들어집니다.
주제와 문서가 어긋나면 테스트가 실패합니다.

${table}`;
  await expect(text).toMatchFileSnapshot('../../../docs/03-topic-map.md');
});
