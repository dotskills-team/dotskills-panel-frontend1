"use client";

import * as React from "react";

const SELECTOR = 'svg[class*="lucide-"]';
const LOAD_CLASS = "icon-load";
const LOAD_MS = 1200;

/**
 * Plays each icon's animation once when it first appears on screen (page load,
 * route change, data arriving). It only adds the temporary `icon-load` class;
 * the animations themselves live in globals.css ("Global icon animations").
 */
export function IconLoadAnimator() {
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timers = new Set<number>();

    const play = (svg: Element) => {
      if (svg.classList.contains(LOAD_CLASS)) return;
      svg.classList.add(LOAD_CLASS);
      const id = window.setTimeout(() => {
        svg.classList.remove(LOAD_CLASS);
        timers.delete(id);
      }, LOAD_MS);
      timers.add(id);
    };

    const scan = (root: ParentNode) => {
      if (root instanceof Element && root.matches(SELECTOR)) play(root);
      root.querySelectorAll(SELECTOR).forEach(play);
    };

    scan(document.body);

    const observer = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((node) => {
          if (node instanceof Element) scan(node);
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  return null;
}
