/** content.md를 용어·해설·과제로 나눕니다. */
export interface Content {
  terms: string;
  body: string;
  tasks: { question: string; body: string; answer: string }[];
}

export function parseContent(markdown: string): Content {
  const text = markdown.replaceAll('\r\n', '\n');
  const section = (title: string) => {
    const start = text.indexOf(`## ${title}\n`);
    if (start < 0) return '';
    const from = start + title.length + 4;
    const end = text.slice(from).search(/^## /m);
    return text.slice(from, end < 0 ? undefined : from + end).trim();
  };
  const tasks = section('과제')
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [front = '', answer = ''] = block.split(/^#### 정답$/m);
      const [question = '', ...body] = front.split('\n');
      return { question: question.trim(), body: body.join('\n').trim(), answer: answer.trim() };
    });
  return { terms: section('용어'), body: section('해설'), tasks };
}
