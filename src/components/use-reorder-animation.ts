import { useLayoutEffect, useRef } from "react";

/** Slides list items from their old position to their new one when `order` changes. */
export function useReorderAnimation(order: string) {
  const listRef = useRef<HTMLOListElement>(null);
  const previousTops = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [])];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const tops = new Map<string, number>();
    for (const item of items) {
      const id = item.dataset.id!;
      const top = item.offsetTop;
      const before = previousTops.current.get(id);
      tops.set(id, top);
      if (reduceMotion || before === undefined || before === top) continue;
      item.animate([{ transform: `translateY(${before - top}px)` }, { transform: "none" }], {
        duration: 280,
        easing: "cubic-bezier(0.2, 0, 0, 1)",
      });
    }
    previousTops.current = tops;
  }, [order]);

  return listRef;
}
