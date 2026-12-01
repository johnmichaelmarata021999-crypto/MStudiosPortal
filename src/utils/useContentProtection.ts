import { useEffect, useState } from 'react';

export function useContentProtection(enabled = true) {
  const [warningMessage, setWarningMessage] = useState<string>('');
  const [isWindowObscured, setIsWindowObscured] = useState<boolean>(false);

  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    let warningTimer: number | null = null;
    const showWarning = (msg: string) => {
      setWarningMessage(msg);
      if (warningTimer) window.clearTimeout(warningTimer);
      warningTimer = window.setTimeout(() => {
        setWarningMessage('');
      }, 2600);
    };

    // 1. Prevent context menu (right click / long tap)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      showWarning('Protected Media · Screenshots, downloads, and recording are restricted.');
    };

    // 2. Prevent drag-and-drop of videos, photos, or text
    const handleDragStart = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    // 3. Intercept screenshot, print, and devtools keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const isMac = navigator.platform.toUpperCase().includes('MAC');
      const mod = isMac ? e.metaKey : e.ctrlKey;

      // PrintScreen key (Windows/Linux)
      if (key === 'PrintScreen' || e.code === 'PrintScreen') {
        e.preventDefault();
        try {
          void navigator.clipboard?.writeText('');
        } catch {
          // Ignore clipboard permission errors
        }
        setIsWindowObscured(true);
        window.setTimeout(() => setIsWindowObscured(false), 900);
        showWarning('Screen capture is restricted on this gallery.');
        return;
      }

      // Cmd+Shift+3, Cmd+Shift+4, Cmd+Shift+5 (Mac screenshots)
      // Win/Ctrl+Shift+S (Windows Snipping Tool)
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && ['3', '4', '5', 's', 'S'].includes(key)) {
        e.preventDefault();
        setIsWindowObscured(true);
        window.setTimeout(() => setIsWindowObscured(false), 1200);
        showWarning('Screen capture is restricted on this gallery.');
        return;
      }

      // Ctrl/Cmd + P (Print)
      if (mod && (key === 'p' || key === 'P')) {
        e.preventDefault();
        showWarning('Printing is disabled for protected photography.');
        return;
      }

      // Ctrl/Cmd + S (Save page)
      if (mod && (key === 's' || key === 'S')) {
        e.preventDefault();
        showWarning('Saving media is disabled for client galleries.');
        return;
      }

      // Ctrl/Cmd + Shift + I or F12 (Inspect / DevTools)
      if ((mod && e.shiftKey && (key === 'i' || key === 'I' || key === 'c' || key === 'C' || key === 'j' || key === 'J')) || key === 'F12') {
        e.preventDefault();
        showWarning('Developer tools are disabled on client galleries.');
      }
    };

    // 4. Obscure media if window loses focus to an external screen capture / snipping tool
    const handleBlur = () => {
      // Momentarily obscure to prevent window snipping tools from grabbing a clear frame
      setIsWindowObscured(true);
    };

    const handleFocus = () => {
      setIsWindowObscured(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsWindowObscured(true);
      } else {
        setIsWindowObscured(false);
      }
    };

    // Attach passive and active listeners
    window.addEventListener('contextmenu', handleContextMenu, { capture: true });
    window.addEventListener('dragstart', handleDragStart, { capture: true });
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (warningTimer) window.clearTimeout(warningTimer);
      window.removeEventListener('contextmenu', handleContextMenu, true);
      window.removeEventListener('dragstart', handleDragStart, true);
      window.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [enabled]);

  return { warningMessage, isWindowObscured };
}
