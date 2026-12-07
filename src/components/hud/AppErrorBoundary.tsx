import { RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../../ui/Button';
import { OrtiumMark } from '../../ui/OrtiumMark';
import { Surface } from '../../ui/Surface';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled via recovery fallback UI
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    const isFr = typeof document !== 'undefined' && document.documentElement.lang === 'fr';

    return (
      <div className="flex h-dvh w-screen items-center justify-center bg-[var(--mr-bg-canvas)] p-6 text-[var(--mr-text-primary)]">
        <Surface elevation="raised" className="w-full max-w-md space-y-4 p-6">
          <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[var(--mr-accent-solid)]">
            <OrtiumMark className="h-4 w-4" />
            <span>ORTIUM</span>
          </div>
          <h1 className="text-base font-semibold tracking-tight">
            {isFr ? 'L’observatoire a rencontré une erreur inattendue' : 'The observatory encountered an unexpected error'}
          </h1>
          <p className="text-xs leading-relaxed text-[var(--mr-text-secondary)]">
            {isFr
              ? 'La session 3D a été interrompue pour préserver la stabilité. Rechargez l’application pour relancer l’instrument optique.'
              : 'The 3D session paused to preserve stability. Reload the application to reinitialize the optical viewport.'}
          </p>
          <div className="flex justify-end pt-1">
            <Button variant="primary" size="sm" onClick={this.handleReload}>
              <RotateCcw className="h-3.5 w-3.5" />
              {isFr ? 'Recharger ORTIUM' : 'Reload ORTIUM'}
            </Button>
          </div>
        </Surface>
      </div>
    );
  }
}
