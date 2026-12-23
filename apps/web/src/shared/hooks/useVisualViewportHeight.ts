import { useEffect, useState } from 'react';

export const useVisualViewportHeight = () => {
  const [visualViewPortHeight, setVisualViewPortHeight] = useState(
    window.visualViewport?.height,
  );

  useEffect(() => {
    const visualViewport = window.visualViewport;
    const handleResize = () => {
      setVisualViewPortHeight(visualViewport?.height);
    };
    visualViewport?.addEventListener('resize', handleResize);
    handleResize();
    return () => {
      visualViewport?.removeEventListener('resize', handleResize);
    };
  }, []);

  return visualViewPortHeight;
};
