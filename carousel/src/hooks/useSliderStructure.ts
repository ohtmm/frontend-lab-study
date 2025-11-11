import { useMemo } from 'react';

import type { Banner } from '../types';

function createSlider(banners: Banner[], per: number, slideCount: number) {
  return Array.from({ length: slideCount }, (_, index) =>
    banners.slice(index * per, index * per + per)
  );
}

export function useSliderStructure(banners: Banner[], per: number) {
  const slideCount = useMemo(
    () => Math.max(1, Math.floor(banners.length / per)),
    [banners.length, per]
  );

  const slider = useMemo(
    () => createSlider(banners, per, slideCount),
    [banners, per, slideCount]
  );

  return { slider, slideCount };
}
