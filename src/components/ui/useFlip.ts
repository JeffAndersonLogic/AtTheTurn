// AtTheTurn — FLIP animation hook: leaderboard rows glide to their new
// position on re-sort instead of jumping. Extracted verbatim from
// AtTheTurn-App-v4.jsx.

import { useLayoutEffect, useRef } from "react";

export function useFlip() {
  const nodes = useRef(new Map<string, HTMLElement>());
  const prevTops = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const current = new Map<string, number>();
    nodes.current.forEach((node, key) => {
      if (node) current.set(key, node.getBoundingClientRect().top);
    });
    current.forEach((top, key) => {
      const old = prevTops.current.get(key);
      const node = nodes.current.get(key);
      if (old != null && node && Math.abs(old - top) > 1) {
        node.style.transition = "none";
        node.style.transform = `translateY(${old - top}px)`;
        requestAnimationFrame(() => {
          node.style.transition = "transform .5s cubic-bezier(.22,.8,.36,1)";
          node.style.transform = "";
        });
      }
    });
    prevTops.current = current;
  });

  return (key: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };
}
