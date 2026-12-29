"use client";

import { useRef, useState, useSyncExternalStore } from "react";

/** Distance from the right and bottom edges of the viewport, in px. */
interface Position {
  right: number;
  bottom: number;
}

const STORAGE_KEY = "dotskills-ai-button-position";
const BUTTON_SIZE = 64;
const EDGE = 16;
const GAP = 12;
/** Pointer movement below this is still a click, not a drag. */
const DRAG_THRESHOLD = 5;
const PANEL_WIDTH = 400;
const PANEL_HEIGHT = 620;
const PANEL_MIN_HEIGHT = 420;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

const readPosition = (): Position | null => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return Number.isFinite(saved?.right) && Number.isFinite(saved?.bottom) ? saved : null;
  } catch {
    return null;
  }
};

const savePosition = (position: Position) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(position));
  } catch {
    // storage unavailable: keep the position for this session only
  }
};

const subscribeViewport = (onChange: () => void) => {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
};
// A string, so the snapshot stays equal until the size really changes
const getViewport = () =>
  `${document.documentElement.clientWidth}x${document.documentElement.clientHeight}`;
const getServerViewport = () => "";

const clampToViewport = (p: Position, width: number, height: number): Position => ({
  right: clamp(p.right, EDGE, width - BUTTON_SIZE - EDGE),
  bottom: clamp(p.bottom, EDGE, height - BUTTON_SIZE - EDGE),
});

/** Places the chat panel next to the button without leaving the viewport. */
const getPanelStyle = (button: Position, width: number, height: number) => {
  const panelWidth = Math.min(PANEL_WIDTH, width - EDGE * 2);
  const maxHeight = Math.min(PANEL_HEIGHT, height - EDGE * 2);
  const buttonLeft = width - button.right - BUTTON_SIZE;
  const spaceAbove = height - button.bottom - BUTTON_SIZE - GAP - EDGE;
  const spaceBelow = button.bottom - GAP - EDGE;
  const space = Math.max(spaceAbove, spaceBelow);
  const spaceLeft = buttonLeft - GAP - EDGE;
  const spaceRight = button.right - GAP - EDGE;

  // Button near the middle of the screen: put the panel beside it
  if (space < Math.min(PANEL_MIN_HEIGHT, maxHeight) && Math.max(spaceLeft, spaceRight) >= panelWidth) {
    return {
      width: panelWidth,
      height: maxHeight,
      right:
        spaceLeft >= panelWidth
          ? button.right + BUTTON_SIZE + GAP
          : button.right - GAP - panelWidth,
      bottom: clamp(button.bottom, EDGE, height - maxHeight - EDGE),
    };
  }

  const panelHeight = Math.min(maxHeight, space);
  const isOnLeftHalf = buttonLeft + BUTTON_SIZE / 2 < width / 2;
  return {
    width: panelWidth,
    height: panelHeight,
    right: clamp(
      isOnLeftHalf ? width - buttonLeft - panelWidth : button.right,
      EDGE,
      width - panelWidth - EDGE,
    ),
    bottom:
      spaceAbove >= spaceBelow
        ? button.bottom + BUTTON_SIZE + GAP
        : button.bottom - GAP - panelHeight,
  };
};

/**
 * Lets the floating AI button be dragged anywhere on screen (mouse or touch) so it never
 * blocks the page behind it. The position is remembered in this browser.
 */
export function useDraggableButton() {
  const [position, setPosition] = useState<Position | null>(readPosition);
  const viewport = useSyncExternalStore(subscribeViewport, getViewport, getServerViewport);
  const drag = useRef<{ x: number; y: number; start: Position; last: Position | null } | null>(null);
  const dragged = useRef(false);

  // Until the button has been moved (and during SSR) the default CSS classes apply
  const [width, height] = viewport.split("x").map(Number);
  const current = position && viewport ? clampToViewport(position, width, height) : null;

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const [w, h] = getViewport().split("x").map(Number);
    dragged.current = false;
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      start: current ?? { right: w - rect.right, bottom: h - rect.bottom },
      last: null,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    if (!state) return;
    const dx = e.clientX - state.x;
    const dy = e.clientY - state.y;
    if (!dragged.current && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    dragged.current = true;
    const [w, h] = getViewport().split("x").map(Number);
    state.last = clampToViewport(
      { right: state.start.right - dx, bottom: state.start.bottom - dy },
      w,
      h,
    );
    setPosition(state.last);
  };

  const endDrag = () => {
    if (drag.current?.last) savePosition(drag.current.last);
    drag.current = null;
  };

  return {
    buttonStyle: current ?? undefined,
    panelStyle: current ? getPanelStyle(current, width, height) : undefined,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
    /** True if this click only ended a drag. Keyboard clicks (detail 0) always count. */
    wasDragged: (e: React.MouseEvent) => e.detail !== 0 && dragged.current,
  };
}
