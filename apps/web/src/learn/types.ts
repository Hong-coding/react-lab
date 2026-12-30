import type { ComponentType } from 'react';

/** 파일 경로는 저장소 맨 위에서부터 적습니다. 화면에 보이는 경로 그대로 편집기에서 찾을 수 있습니다. */
export interface Example {
  /** 이 주제 폴더 안의 파일 이름. 화면에 실제 소스로 보여 줍니다. */
  file: string;
  /** 없으면 소스만 보여 줍니다(테스트 파일처럼 실행할 화면이 없는 경우). */
  Component?: ComponentType;
}

export interface Topic {
  /** content.md의 내용. 용어·해설·과제가 들어 있습니다. */
  content: string;
  demos: (Example & { title: string; guide: string; more?: string[] })[];
  mistakes: { title: string; why: string; bad: Example; good: Example }[];
  /** 화면의 버튼 하나가 DB까지 가는 길. 위에서부터 차례로 읽습니다. */
  flow?: { title: string; files: [path: string, note: string][] };
  /** 이 개념이 실제 서비스 코드에서 쓰인 곳 */
  appFiles: [path: string, note: string][];
}
