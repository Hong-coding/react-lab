import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { installApiObserver } from './devtools/labStore';
import './styles/global.css';

installApiObserver();

const root = document.getElementById('root');
if (!root) throw new Error('index.html에 #root가 없습니다.');

// StrictMode는 개발 중에 컴포넌트와 effect를 일부러 두 번 실행해 정리(cleanup)를 빠뜨린 곳을 드러냅니다.
// 그래서 개발 모드에서는 요청이 두 번 보일 수 있습니다. 빌드한 결과에서는 한 번입니다.
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
