import { type IressProgressProps } from '@/components/Progress';
import { useEffect, useState } from 'react';

/**
 * This hook is used to calculate the estimated progress of a loading component, allowing you to show an animated progress bar even when real progress is not available.
 *
 * @param estimatedFinishTime - The estimated time in milliseconds for the loading to finish.
 * @param isLoaded - A boolean value that determines if the component waiting to be loaded has finished loading.
 * @param progress - If provided, will use this as the progress value. If not provided, will use the `estimatedFinishTime` to calculate the progress.
 * @param latestMessageTimecode - The latest timecode of the message list. When it is later than `estimatedFinishTime`, the elapsed time keeps counting until this timecode, so messages scheduled after the estimate still finish and advance.
 * @returns The elapsed time in milliseconds. It is not capped at `estimatedFinishTime`, so cap it yourself (for example `Math.min(value, estimatedFinishTime)`) when rendering a progress bar. Returns `estimatedFinishTime` once `isLoaded` is true, or `progress` when it is provided.
 */
export const useEstimatedProgressValue = (
  estimatedFinishTime: number,
  isLoaded = false,
  progress?: IressProgressProps<undefined>['value'],
  latestMessageTimecode = 0,
) => {
  const [progressValue, setProgressValue] = useState(progress ?? 0);

  useEffect(() => {
    // Skip animation if already loaded or using explicit progress value
    if (isLoaded || progress !== undefined) {
      return;
    }

    const startTime = performance.now();
    const updateInterval = 50; // Update every 50ms for smoother rendering
    let lastUpdate = 0;
    let animationFrameId: number;

    const animate = () => {
      const elapsed = Math.max(performance.now() - startTime, 0);

      // Throttle updates to prevent too frequent re-renders
      if (elapsed - lastUpdate >= updateInterval) {
        setProgressValue(elapsed);
        lastUpdate = elapsed;
      }

      if (isProgressing(elapsed, estimatedFinishTime, latestMessageTimecode)) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [estimatedFinishTime, isLoaded, latestMessageTimecode, progress]);

  if (progress !== undefined) {
    return isLoaded ? estimatedFinishTime : progress;
  }

  if (isLoaded) {
    return estimatedFinishTime;
  }

  return progressValue;
};

/**
 * This function checks if the loading process is still in progress.
 * It compares the current progress value with the estimated finish time and the latest message timecode.
 * If the progress value is less than either of these values, it returns true, indicating that the loading is still in progress.
 * Otherwise, it returns false.
 */
const isProgressing = (
  progressValue: number,
  estimatedFinishTime: number,
  latestMessageTimecode: number,
) => {
  return (
    progressValue < estimatedFinishTime || progressValue < latestMessageTimecode
  );
};
