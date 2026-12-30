import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback: (error: Error, reset: () => void) => ReactNode;
  onReset?: () => void;
}

/**
 * 자식이 그리다가 던진 오류를 잡아 그 부분만 대신 그립니다.
 * React 19에서도 이 기능은 클래스 컴포넌트로만 만들 수 있습니다. 이 저장소의 유일한 클래스입니다.
 * 이벤트 핸들러나 setTimeout 안의 오류는 잡지 못합니다. 그리는 중에 난 오류가 아니기 때문입니다.
 */
export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  override state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  private readonly reset = () => {
    this.props.onReset?.();
    this.setState({ error: null });
  };

  override render() {
    return this.state.error
      ? this.props.fallback(this.state.error, this.reset)
      : this.props.children;
  }
}
