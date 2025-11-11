import { useCallback, useEffect, useRef } from 'react';

import { AUTOPLAY_MS } from '../shared/constants';

export function useAutoplayControl({
  isDragging,
  isSnapping,
  moveToNext,
}: {
  isDragging: boolean;
  isSnapping: boolean;
  moveToNext: () => void;
}) {
  const autoplayTimerRef = useRef<number | null>(null);

  const clearAutoplay = useCallback(() => {
    if (autoplayTimerRef.current != null) {
      clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  const kickAutoplay = useCallback(() => {
    clearAutoplay();

    autoplayTimerRef.current = window.setTimeout(() => {
      if (!isDragging && !isSnapping) {
        moveToNext();
      }
      kickAutoplay();
    }, AUTOPLAY_MS);
  }, [clearAutoplay, isDragging, isSnapping, moveToNext]);

  useEffect(() => {
    kickAutoplay();
    return clearAutoplay;
  }, [kickAutoplay, clearAutoplay]);
}
