import { useCallback, useState, type UIEvent } from "react";

/** The rows worth drawing: those in view, plus a few either side. `end` is not included. */
export function visibleRange(scrollTop: number, height: number, rowHeight: number, count: number, overscan: number) {
  const first = Math.min(Math.floor(scrollTop / rowHeight), Math.max(0, count - 1));
  return {
    start: Math.max(0, first - overscan),
    end: Math.min(count, Math.ceil((scrollTop + height) / rowHeight) + overscan),
  };
}

/** Measures a scrolling box, so a long list can draw only the rows that are in view. */
export function useVirtualRows(overscan = 3) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [scrollTop, setScrollTop] = useState(0);

  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => setBox({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return {
    ref,
    width: box.width,
    onScroll: (event: UIEvent<HTMLElement>) => setScrollTop(event.currentTarget.scrollTop),
    range: (count: number, rowHeight: number) => visibleRange(scrollTop, box.height, rowHeight, count, overscan),
  };
}
