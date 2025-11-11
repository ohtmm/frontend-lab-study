import './App.css';
import bannerListData from '../../banner.json';
import { SliderButton } from './components/SliderButton';
import { SlidesTrack } from './components/SlidesTrack';
import { useActiveSlides } from './hooks/useActiveSlides';
import { useAutoplayControl } from './hooks/useAutoplayControl';
import { useSliderStructure } from './hooks/useSliderStructure';
import { useTrackController } from './hooks/useTrackController';
import { IMAGE_COUNT_PER_SLIDE } from './shared/constants';
import type { Banner } from './types';

// 임의 외부 데이터
const formattedBanners = bannerListData.data.modules[0].items
  .slice()
  .sort((a: any, b: any) => Number(a.id) - Number(b.id));

function App({ banners = formattedBanners }: { banners?: Banner[] }) {
  const { slider, slideCount } = useSliderStructure(
    banners,
    IMAGE_COUNT_PER_SLIDE
  );
  const { activeSlides, setPrevIndex, setNextIndex } = useActiveSlides(
    slider,
    slideCount
  );

  const {
    sliderViewportRef,
    pointerHandlers,
    handleTransitionEnd,
    trackStyle,
    isDragging,
    isSnapping,
    moveToPrev,
    moveToNext,
  } = useTrackController({
    setPrevIndex,
    setNextIndex,
  });

  useAutoplayControl({
    isDragging,
    isSnapping,
    moveToNext,
  });

  return (
    <div className='slider w-full h-full' ref={sliderViewportRef}>
      <SlidesTrack
        slidesGroups={activeSlides}
        trackStyle={trackStyle}
        pointerHandlers={pointerHandlers}
        onTransitionEnd={handleTransitionEnd}
      />

      <SliderButton className='prev_button' onClick={moveToPrev} label='﹤' />
      <SliderButton className='next_button' onClick={moveToNext} label='﹥' />
    </div>
  );
}

export default App;
