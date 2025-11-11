import { useCallback, useMemo, useState } from 'react';

import type { Banner } from '../types';

function resolveActiveSlides(
  slider: Banner[][],
  slideCount: number,
  activeIndex: number
) {
  if (slideCount === 1) {
    return [slider[0], slider[0], slider[0]];
  }

  if (activeIndex === 0) {
    return [slider[slideCount - 1], slider[0], slider[1] ?? slider[0]];
  }

  if (activeIndex === slideCount - 1) {
    return [slider[slideCount - 2], slider[slideCount - 1], slider[0]];
  }

  return slider.slice(activeIndex - 1, activeIndex + 2);
}

export function useActiveSlides(slider: Banner[][], slideCount: number) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  const setPrevIndex = useCallback(() => {
    setActiveSlideIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  const setNextIndex = useCallback(() => {
    setActiveSlideIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const activeSlides = useMemo(
    () => resolveActiveSlides(slider, slideCount, activeSlideIndex),
    [slider, slideCount, activeSlideIndex]
  );

  return {
    activeSlides,
    setPrevIndex,
    setNextIndex,
  };
}
