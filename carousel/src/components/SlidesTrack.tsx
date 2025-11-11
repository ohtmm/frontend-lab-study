import type { CSSProperties } from 'react';

import type { Banner, PointerHandlers } from '../types';

export function SlidesTrack({
  slidesGroups,
  trackStyle,
  pointerHandlers,
  onTransitionEnd,
}: {
  slidesGroups: Banner[][];
  trackStyle: CSSProperties;
  pointerHandlers: PointerHandlers;
  onTransitionEnd: () => void;
}) {
  return (
    <div
      className='slides_track'
      style={trackStyle}
      onPointerDown={pointerHandlers.onPointerDown}
      onPointerUp={pointerHandlers.onPointerUp}
      onPointerMove={pointerHandlers.onPointerMove}
      onPointerLeave={pointerHandlers.onPointerLeave}
      onPointerCancel={pointerHandlers.onPointerCancel}
      onTransitionEnd={onTransitionEnd}
    >
      {slidesGroups.map((slides, groupIdx) => (
        <div className='slide' key={`slide-group-${groupIdx}`}>
          {slides.map((slide: Banner, i: number) => (
            <div
              className={`banner_box ${i} no-select`}
              key={slide.id ?? `${groupIdx}-${i}`}
              data-href={slide.impressionEventLog?.ga4?.payload?.landing_url}
            >
              <img
                src={slide.image?.url}
                className='no-select'
                alt={slide.info?.title?.text ?? ''}
              />
              <div className='text_box no-select'>
                <p>{slide.info?.title?.text}</p>
                <p>{slide.info?.subTitle?.text}</p>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
