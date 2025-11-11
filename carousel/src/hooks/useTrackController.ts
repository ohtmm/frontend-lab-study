import { useCallback, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

import { useDragClick } from './useDragClick';
import { SWIPE_THRESHOLD } from '../shared/constants';
import type { PointerHandlers } from '../types';

export function useTrackController({
  setPrevIndex,
  setNextIndex,
}: {
  setPrevIndex: () => void;
  setNextIndex: () => void;
}) {
  const sliderViewportRef = useRef<HTMLDivElement>(null);
  const pendingDirRef = useRef<'left' | 'right' | null>(null);

  const [offset, setOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);

  const getViewportWidth = useCallback(
    () => sliderViewportRef.current?.getBoundingClientRect().width ?? 0,
    []
  );

  const moveToPrev = useCallback(() => {
    const viewportW = getViewportWidth();

    if (viewportW === 0) {
      setPrevIndex();
      return;
    }

    pendingDirRef.current = 'right';
    setIsSnapping(true);
    setOffset(viewportW);
  }, [getViewportWidth, setPrevIndex]);

  const moveToNext = useCallback(() => {
    const viewportW = getViewportWidth();

    if (viewportW === 0) {
      setNextIndex();
      return;
    }

    pendingDirRef.current = 'left';
    setIsSnapping(true);
    setOffset(-viewportW);
  }, [getViewportWidth, setNextIndex]);

  const pointerHandlers = useDragClick({
    threshold: 6,
    directionLock: 6,
    onDragMove: (dx) => {
      setIsDragging(true);
      setOffset(dx);
    },
    onDragEnd: (dir) => {
      const viewportW = getViewportWidth();
      const abs = Math.abs(offset);

      setIsDragging(false);

      if (abs >= SWIPE_THRESHOLD && dir && viewportW > 0) {
        pendingDirRef.current = dir;
        setIsSnapping(true);
        setOffset(dir === 'left' ? -viewportW : viewportW);
      } else {
        pendingDirRef.current = null;
        setIsSnapping(true);
        setOffset(0);
      }
    },
    onClick: (e) => {
      const ne = e.nativeEvent as PointerEvent | MouseEvent;
      const clientX = (ne as PointerEvent).clientX ?? 0;
      const clientY = (ne as PointerEvent).clientY ?? 0;

      const realEl = document.elementFromPoint(
        clientX,
        clientY
      ) as HTMLElement | null;
      const clickable = realEl?.closest<HTMLElement>('[data-href]');
      const href = clickable?.dataset.href;

      if (!href) return;
      alert(href + '로 이동');
    },
  }) as PointerHandlers;

  const handleTransitionEnd = useCallback(() => {
    if (!isSnapping) return;

    const dir = pendingDirRef.current;
    pendingDirRef.current = null;

    if (dir === 'left') setNextIndex();
    else if (dir === 'right') setPrevIndex();

    setIsSnapping(false);

    requestAnimationFrame(() => {
      setOffset(0);
    });
  }, [isSnapping, setNextIndex, setPrevIndex]);

  const trackStyle: CSSProperties = {
    transform: `translate3d(calc(-100% + ${offset}px), 0, 0)`,
    transition: isDragging
      ? 'none'
      : isSnapping
      ? 'transform 800ms ease'
      : 'none',
    display: 'flex',
  };

  return {
    sliderViewportRef,
    pointerHandlers,
    handleTransitionEnd,
    trackStyle,
    isDragging,
    isSnapping,
    moveToPrev,
    moveToNext,
  };
}
