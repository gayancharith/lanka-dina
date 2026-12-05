import type { ReactNode } from 'react';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';

const ACTIVATION_DISTANCE = 20;
const VERTICAL_SCROLL_DISTANCE = 15;
const PAGE_DISTANCE = 60;
const PAGE_VELOCITY = 500;

type MonthSwipeAreaProps = {
  children: ReactNode;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
};

export function MonthSwipeArea({ children, onPreviousMonth, onNextMonth }: MonthSwipeAreaProps) {
  const swipe = usePanGesture({
    testID: 'month-swipe',
    runOnJS: true,
    activeOffsetX: [-ACTIVATION_DISTANCE, ACTIVATION_DISTANCE],
    failOffsetY: [-VERTICAL_SCROLL_DISTANCE, VERTICAL_SCROLL_DISTANCE],
    onDeactivate: ({ canceled, translationX, velocityX }) => {
      if (canceled) return;
      if (translationX <= -PAGE_DISTANCE || velocityX <= -PAGE_VELOCITY) onNextMonth();
      else if (translationX >= PAGE_DISTANCE || velocityX >= PAGE_VELOCITY) onPreviousMonth();
    },
  });

  return <GestureDetector gesture={swipe}>{children}</GestureDetector>;
}
