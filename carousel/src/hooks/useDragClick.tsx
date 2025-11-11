import { useCallback, useRef } from 'react';

type Dir = 'left' | 'right' | null;

export function useDragClick({
  threshold = 6,
  directionLock = 6,
  onDragMove,
  onDragEnd,
  onClick,
  onDirectionLock,
}: {
  threshold?: number;
  directionLock?: number;
  onDragMove?: (
    dx: number,
    dy: number,
    dir: Dir,
    nativeEvt?: PointerEvent
  ) => void;
  onDragEnd?: (
    dir: Dir,
    lastDx?: number,
    lastDy?: number,
    nativeEvt?: PointerEvent
  ) => void;
  onClick?: (e: React.MouseEvent) => void;
  onDirectionLock?: (dir: Dir) => void;
}) {
  const active = useRef(false);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startY = useRef(0);
  const dirRef = useRef<Dir>(null);
  const lastDx = useRef(0);
  const lastDy = useRef(0);
  const pointerIdRef = useRef<number | null>(null);

  const reset = () => {
    active.current = false;
    dragging.current = false;
    dirRef.current = null;
    pointerIdRef.current = null;
    lastDx.current = 0;
    lastDy.current = 0;
  };

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    active.current = true;
    dragging.current = false;
    dirRef.current = null;
    startX.current = e.clientX;
    startY.current = e.clientY;
    pointerIdRef.current = e.pointerId;
    // 영역 밖으로 나가도 최대한 pointerup을 받기 위해 capture 시도
    try {
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    } catch {}
  }, []);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!active.current) return;

      const dx = e.clientX - startX.current;
      const dy = e.clientY - startY.current;
      lastDx.current = dx; // ⬅ 마지막 위치 저장
      lastDy.current = dy;

      // 클릭/드래그 구분 임계값
      if (!dragging.current && Math.hypot(dx, dy) >= threshold) {
        dragging.current = true;
      }

      // 방향 잠금
      if (dragging.current && dirRef.current === null) {
        if (Math.abs(dx) >= directionLock) {
          dirRef.current = dx > 0 ? 'right' : 'left';
          onDirectionLock?.(dirRef.current);
        }
      }

      if (dragging.current) {
        e.preventDefault(); // 스크롤/선택 방지
        onDragMove?.(dx, dy, dirRef.current, e.nativeEvent);
      }
    },
    [threshold, directionLock, onDragMove, onDirectionLock]
  );

  // up 정상 수신 시(캡처 덕분에 대부분 들어옴)
  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!active.current) return;

      const dx = lastDx.current;
      const dy = lastDy.current;

      // 클릭으로 간주
      if (!dragging.current) {
        onClick?.(e as unknown as React.MouseEvent);
        try {
          (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
        } catch {}
        reset();
        return;
      }

      // 드래그 종료 -> 스냅
      const dir = dirRef.current ?? (dx > 0 ? 'right' : 'left');
      onDragEnd?.(dir, dx, dy, e.nativeEvent as PointerEvent);

      try {
        (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
      } catch {}
      reset();
    },
    [onClick, onDragEnd]
  );

  // 영역을 벗어나거나 포인터가 취소될 때도 스냅 처리
  const onPointerLeave = useCallback(
    (e: React.PointerEvent) => {
      if (!active.current) return;

      const dx = lastDx.current;
      const dy = lastDy.current;

      if (dragging.current) {
        const dir = dirRef.current ?? (dx > 0 ? 'right' : 'left');
        onDragEnd?.(dir, dx, dy, e.nativeEvent as PointerEvent);
      }
      try {
        if (pointerIdRef.current != null) {
          (e.currentTarget as Element).releasePointerCapture?.(
            pointerIdRef.current
          );
        }
      } catch {}
      reset();
    },
    [onDragEnd]
  );

  const onPointerCancel = useCallback(
    (e: React.PointerEvent) => {
      if (!active.current) return;

      const dx = lastDx.current;
      const dy = lastDy.current;

      if (dragging.current) {
        const dir = dirRef.current ?? (dx > 0 ? 'right' : 'left');
        onDragEnd?.(dir, dx, dy, e.nativeEvent as PointerEvent);
      }
      try {
        if (pointerIdRef.current != null) {
          (e.currentTarget as Element).releasePointerCapture?.(
            pointerIdRef.current
          );
        }
      } catch {}
      reset();
    },
    [onDragEnd]
  );

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerLeave, // ⬅ 추가 반환
    onPointerCancel, // ⬅ 추가 반환
  };
}
