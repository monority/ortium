import { useEffect, useRef } from 'react';

interface ShortcutHandlers {
  enabled: boolean;
  onOpenSearch: () => void;
  onOpenCompare: () => void;
  onToggleZen: () => void;
  onCapturePhoto: () => void;
  onResetCamera: () => void;
  onEscape: () => void;
}

export function useOrtiumShortcuts(handlers: ShortcutHandlers): void {
  const latestRef = useRef(handlers);
  latestRef.current = handlers;

  useEffect(() => {
    if (!handlers.enabled) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const current = latestRef.current;
      const tag = (event.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        current.onOpenSearch();
        return;
      }

      if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;

      const key = event.key.toLowerCase();
      if (event.key === '/') {
        event.preventDefault();
        current.onOpenSearch();
      } else if (key === 'k') {
        event.preventDefault();
        current.onOpenCompare();
      } else if (key === 'h') {
        current.onToggleZen();
      } else if (key === 'p') {
        current.onCapturePhoto();
      } else if (key === 'r') {
        current.onResetCamera();
      } else if (event.key === 'Escape') {
        current.onEscape();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers.enabled]);
}
